# MOTRA: my Terminal test

December 19, 2026 · macOS · Python 3.14.2

## Commands I ran

```bash
mkdir -p ~/Projects
cd ~/Projects
git clone https://github.com/Shikhar-ii/Motra-ContinualLearning.git
cd Motra-ContinualLearning
python3 --version
cd ~/Projects/Motra-ContinualLearning/apps/desktop
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
python -m motra setup
```

At setup, I answered `yes` to consent, entered a passcode, and entered an alert email. The passcode is omitted from this record.

## What Terminal showed

- The repository cloned successfully: 72 objects received.
- `python3 --version` returned `Python 3.14.2`.
- Pip installed the desktop requirements successfully, including `pynput 1.8.1`.
- The four tests (`test_alerts`, `test_enroll_and_delete`, `test_learning_and_sparse`, `test_states`) all returned `ok`. Terminal reported `Ran 4 tests in 0.623s` and `OK`.
- `python -m motra setup` stopped with `KeyError: 'MOTRA_SMTP_USER'` while attempting email verification.

**Result:** Download, installation, and automated tests worked on my Mac. Setup with an alert email failed, so this run provides no measured result for live monitoring or anomaly detection.

## Screenshot proof

This single image combines all three Terminal screenshots from this run, in their original order. The screenshots overlap in places; no additional test output is claimed.

![Combined Terminal screenshots](MOTRA-terminal-proof.png)

[Open the combined proof image](https://chatgpt.com/library?file_id=libfile_94a2b02af2948191bacb9cc2e9b5b64a&account_id=0d0e5f03-5d20-473a-ae29-fdf27fc5a720)
