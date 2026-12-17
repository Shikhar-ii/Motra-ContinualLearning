# MOTRA (Motion Tracker)
Local-first behavior anomaly assistant. Experimental.

## Run (macOS, Python 3.10+)
    cd apps/desktop
    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    python -m motra setup     # then: start | status | delete
Grant Terminal Input Monitoring and Accessibility in System Settings.
Email alerts: `export MOTRA_SMTP_HOST=... MOTRA_SMTP_USER=... MOTRA_SMTP_PASSWORD=...` before setup and start (SSL, port 465).
Test: `python -m unittest discover -s tests`

## GitHub and Vercel
The web app is a dependency-free static page with an interactive, continuously rotating globe. It is an illustration, not a live satellite feed or a source of location data.

In Vercel: Add New Project, import the repo, set Root Directory to `apps/web`, preset "Other".

## Status
- Implemented: consent, passcode, 7-day learning, anomaly check, email alert, status, delete, static site.
- Experimental: thresholds (`MOTRA_THRESHOLD`, `MOTRA_STRIKES`), live capture (untested on a real Mac).
- Future: face verification, menu-bar icon, encryption at rest, Linux, Next.js/3D globe.

## Manual test
Setup, start, type and move for 2 minutes, check `status`, stop with Control-C, delete.
