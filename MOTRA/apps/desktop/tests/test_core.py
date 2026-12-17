import tempfile, unittest
from motra import core

def trained():
    p = core.enroll("correct-horse", "a@example.com")
    for day in range(1, 8):
        for i in range(5):
            core.observe(p, [0.2 + i / 500, 500 + i], f"2026-01-0{day}")
    return p

class T(unittest.TestCase):
    def test_states(self):
        p = trained()
        self.assertEqual(core.observe(p, [0.2, 500], "2026-01-08"), "normal")
        got = [core.observe(p, [0.9, 3000], "2026-01-08") for _ in range(3)]
        self.assertEqual(got, ["normal", "normal", "anomaly"])
    def test_learning_and_sparse(self):
        p = core.enroll("correct-horse")
        self.assertEqual(core.observe(p, [0.2, None], "2026-01-01"), "learning")
        self.assertIsNone(core.features([0.1], []))
    def test_alerts(self):
        p, sent = trained(), []
        def fail(_): raise OSError
        self.assertEqual(core.respond(p, "correct-horse", sent.append, 9000), "verified")
        self.assertEqual(core.respond(p, None, fail, 9000), "alert_failed")
        self.assertEqual(core.respond(p, "bad", sent.append, 9000), "alert_sent")
        self.assertEqual(core.respond(p, None, sent.append, 9001), "rate_limited")
    def test_enroll_and_delete(self):
        self.assertRaises(ValueError, core.enroll, "short")
        with tempfile.TemporaryDirectory() as d:
            s = core.Store(d + "/p.json"); s.save({"a": 1}); s.delete()
            self.assertIsNone(s.load())
