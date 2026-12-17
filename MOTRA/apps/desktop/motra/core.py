"""Local engine. Only per-window timing summaries are ever stored."""
import datetime, hashlib, hmac, json, os, secrets, statistics
from pathlib import Path

LEARN_DAYS = 7
THRESHOLD = float(os.getenv("MOTRA_THRESHOLD", "3.5"))  # experimental
STRIKES = int(os.getenv("MOTRA_STRIKES", "3"))

class Store:
    def __init__(self, path=None):
        self.path = Path(path or Path.home() / ".motra" / "profile.json")
    def load(self):
        return json.loads(self.path.read_text()) if self.path.exists() else None
    def save(self, data):
        self.path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        tmp = self.path.with_suffix(".tmp")
        fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, "w") as f:
            json.dump(data, f)
        os.replace(tmp, self.path)
    def delete(self):
        self.path.unlink(missing_ok=True)

def _hash(code, salt):
    return hashlib.pbkdf2_hmac("sha256", code.encode(), bytes.fromhex(salt), 600_000).hex()

def enroll(passcode, email=""):
    if len(passcode) < 8:
        raise ValueError("Passcode needs at least 8 characters")
    salt = secrets.token_hex(16)
    return {"salt": salt, "hash": _hash(passcode, salt), "email": email,
            "days": [], "windows": [], "strikes": 0, "last_alert": 0, "events": []}

def verify(profile, code):
    return hmac.compare_digest(_hash(code, profile["salt"]), profile["hash"])

def features(key_gaps, speeds):
    """Return [typing gap, pointer speed], or None if too little activity."""
    f = [statistics.median(v) if len(v) >= 20 else None for v in (key_gaps, speeds)]
    return None if f == [None, None] else f

def score(windows, sample):
    zs = []
    for i, value in enumerate(sample):
        base = [w[i] for w in windows if w[i] is not None]
        if value is None or len(base) < 10:
            continue
        mid = statistics.median(base)
        mad = statistics.median(abs(x - mid) for x in base)
        zs.append(abs(value - mid) / max(1.4826 * mad, abs(mid) * 0.1, 1e-6))
    return sum(zs) / len(zs) if zs else 0.0

def observe(profile, sample, today=None):
    """Feed one window. Returns 'learning', 'normal' or 'anomaly'."""
    today = today or datetime.date.today().isoformat()
    learned = profile["days"]
    if today in learned or len(learned) < LEARN_DAYS:
        if today not in learned:
            learned.append(today)
        profile["windows"] = (profile["windows"] + [sample])[-5000:]
        if len(learned) <= LEARN_DAYS and today == learned[-1]:
            return "learning"
    unusual = score(profile["windows"], sample) > THRESHOLD
    profile["strikes"] = profile["strikes"] + 1 if unusual else 0
    if profile["strikes"] >= STRIKES:
        profile["strikes"] = 0
        return "anomaly"
    return "normal"

def log(profile, event, now):
    profile["events"] = (profile["events"] + [[int(now), event]])[-200:]

def respond(profile, code, notify, now):
    """After an anomaly. code is None on timeout."""
    if code is not None and verify(profile, code):
        log(profile, "verified", now)
        return "verified"
    result = "no_contact"
    if profile["email"]:
        if now - profile["last_alert"] < 3600:
            result = "rate_limited"
        else:
            try:
                notify(profile["email"])
                profile["last_alert"], result = now, "alert_sent"
            except Exception:
                result = "alert_failed"
    log(profile, result, now)
    return result
