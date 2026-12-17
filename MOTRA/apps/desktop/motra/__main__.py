import getpass, json, os, secrets, select, smtplib, sys, time
from email.message import EmailMessage
from . import core

def send(to, body="MOTRA saw an unusual session and verification did not succeed. This is not proof of compromise."):
    m = EmailMessage()
    m["From"], m["To"], m["Subject"] = os.environ["MOTRA_SMTP_USER"], to, "MOTRA alert"
    m.set_content(body)
    with smtplib.SMTP_SSL(os.environ["MOTRA_SMTP_HOST"], 465, timeout=15) as s:
        s.login(os.environ["MOTRA_SMTP_USER"], os.environ["MOTRA_SMTP_PASSWORD"])
        s.send_message(m)

def setup(store):
    if store.load():
        sys.exit("Already set up. Run 'delete' first.")
    print("MOTRA records typing and pointer TIMING on this Mac, never keys or positions.")
    if input("This is my own computer and I consent (yes/no): ") != "yes":
        sys.exit("Nothing was saved.")
    code = getpass.getpass("New passcode (8+ characters): ")
    email = input("Alert email (blank to skip): ").strip()
    if email:
        token = secrets.token_hex(3)
        send(email, "Your MOTRA verification code: " + token)
        if input("Code from that email: ").strip() != token:
            sys.exit("Wrong code. Nothing was saved.")
    store.save(core.enroll(code, email))
    print("Done. Run: python -m motra start")

def ask(timeout=60):
    print("\a\nUnusual session. Monitoring paused. Type passcode (visible) within 60s:", flush=True)
    ready = select.select([sys.stdin], [], [], timeout)[0]
    return sys.stdin.readline().rstrip("\n") if ready else None

def start(store):
    profile = store.load() or sys.exit("Run setup first.")
    from pynput import keyboard, mouse
    gaps, speeds, last = [], [], {"key": None, "move": None}
    def on_press(_key):  # the key itself is deliberately ignored
        now = time.monotonic()
        if last["key"] and now - last["key"] < 2:
            gaps.append(now - last["key"])
        last["key"] = now
    def on_move(x, y, *_):
        now, prev = time.monotonic(), last["move"]
        if prev and 0.01 < now - prev[0] < 0.5:
            speeds.append(((x - prev[1]) ** 2 + (y - prev[2]) ** 2) ** 0.5 / (now - prev[0]))
        if not prev or now - prev[0] > 0.01:
            last["move"] = (now, x, y)
    def listen():
        ls = [keyboard.Listener(on_press=on_press), mouse.Listener(on_move=on_move)]
        for l in ls: l.start()
        return ls
    listeners = listen()
    print("● MOTRA is ON. Press Control-C to stop.")
    try:
        while True:
            time.sleep(60)
            sample = core.features(gaps, speeds)
            gaps.clear(); speeds.clear()
            if not sample:
                continue
            state = core.observe(profile, sample)
            print(f"● {state}  (days learned: {min(len(profile['days']), 7)}/7)")
            if state == "anomaly":
                for l in listeners: l.stop()
                result = core.respond(profile, ask(), send, time.time())
                print(result)
                store.save(profile)
                if result != "verified":
                    break
                gaps.clear(); speeds.clear(); last.update(key=None, move=None)
                listeners = listen()
            store.save(profile)
    except KeyboardInterrupt:
        pass
    print("○ MOTRA is OFF.")

def main():
    store, cmd = core.Store(), (sys.argv[1:] or ["help"])[0]
    if cmd == "setup": setup(store)
    elif cmd == "start": start(store)
    elif cmd == "status":
        p = store.load() or {}
        print(json.dumps({k: v for k, v in p.items() if k not in ("salt", "hash")}, indent=1))
    elif cmd == "delete":
        store.delete(); print("All local MOTRA data deleted.")
    else: print("Commands: setup | start | status | delete")

main()
