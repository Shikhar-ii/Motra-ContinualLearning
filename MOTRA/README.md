# MOTRA — Motion Assistant

MOTRA is an experimental, local-first behavior anomaly assistant for macOS. It learns broad typing and pointer timing patterns on your Mac and can ask for a passcode when a later session looks unusual.

> **Important:** MOTRA is an experimental local alert, not proof that an account was hacked. Use it only on a computer you own. It is not a replacement for account security features or incident response.

## Contents

- [What is included](#what-is-included)
- [macOS app](#macos-app)
- [Web experience](#web-experience)
- [Deploy to Vercel](#deploy-to-vercel)
- [Privacy and permissions](#privacy-and-permissions)
- [Development and tests](#development-and-tests)
- [Limitations](#limitations)
- [Project structure](#project-structure)

## What is included

| Component | Description |
| --- | --- |
| **Desktop monitor** | A Python app that observes timing summaries locally on macOS. |
| **Web experience** | A Next.js site with a draggable 3D Earth and a four-step MOTRA guide. |

### Deployment model

Vercel is for the **web experience only**. The desktop monitor is a local macOS process, not a web server: it needs access to macOS input events and user-granted system permissions, so it cannot run as a Vercel backend. This repository does not currently provide a hosted API or remote monitoring service.

## macOS app

### Requirements

- macOS
- Python 3.10 or later
- Terminal access to **Input Monitoring** and **Accessibility** permissions

### Install and enroll

From the repository root:

```bash
cd MOTRA/apps/desktop
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m motra setup
```

Setup asks for your consent and a passcode. If you provide an alert email, configure the optional SMTP settings below before setup so MOTRA can send the verification message.

In **System Settings → Privacy & Security**, grant Input Monitoring and Accessibility permissions to the terminal app you use. Then start monitoring:

```bash
python -m motra start
```

Other commands:

```bash
python -m motra status
python -m motra delete
```

`delete` removes the locally stored MOTRA profile. It does not uninstall Python or the project files.

### Optional email alerts

Configure these environment variables in the same terminal before running setup or start:

```bash
export MOTRA_SMTP_HOST="your-smtp-host"
export MOTRA_SMTP_USER="your-smtp-user"
export MOTRA_SMTP_PASSWORD="your-smtp-password"
```

Email is optional. SMTP credentials belong on the local Mac, not in this repository or the Vercel project settings. The repository's [`.env.example`](./.env.example) contains placeholders only.

## Web experience

The web app is under [`apps/web/`](./apps/web/). It is independent of the desktop monitor and does not receive activity data from it.

Run locally:

```bash
cd MOTRA/apps/web
npm ci
npm run dev
```

Open the local URL printed by Next.js. The first section contains the interactive Earth scene; scroll to the second section for the usage guide. The Earth and its orbital connections are illustrative and do not show live satellite data, users, locations, or threats. Reduced-motion preferences are respected, and the scene includes a 2D fallback if WebGL is unavailable.

### Production checks

```bash
cd MOTRA/apps/web
npm run typecheck
npm run build
```

## Deploy to Vercel

Deploy only the website:

1. Import this GitHub repository into Vercel.
2. Set **Root Directory** to `MOTRA/apps/web`.
3. Keep the detected **Next.js** framework preset and default build settings.
4. Deploy. The site does not require desktop-monitor permissions or SMTP environment variables.

The Earth texture is NASA's *Blue Marble: Next Generation* (August 2004); see the [asset attribution](./apps/web/public/earth/ATTRIBUTION.txt).

## Privacy and permissions

The desktop app stores its profile locally under `~/.motra`. It is designed to store timing summaries, learning dates, event records, an alert email if supplied, and a salted passcode hash—not typed text, key identities, pointer paths, screenshots, or browsing history. Email alerts are sent only when configured.

Review the [privacy notes](./PRIVACY.md) before enabling permissions. Grant only the permissions needed to run the app, and revoke them in macOS System Settings when you stop using MOTRA.

## Development and tests

Run the desktop tests:

```bash
cd MOTRA/apps/desktop
python -m unittest discover -s tests -v
```

Run the web checks using the commands in [Production checks](#production-checks).

## Limitations

- The desktop app currently supports macOS only.
- Live capture has not been validated on a real Mac across different hardware and usage patterns.
- Learning and anomaly thresholds are experimental.
- An unusual activity pattern can have benign causes; it is not evidence of unauthorized access.
- The Earth scene is a visual illustration, not a live data feed.

## Project structure

```text
MOTRA/
├── apps/
│   ├── desktop/   # Local macOS monitor and Python tests
│   └── web/       # Next.js website and Earth visualization
├── PRIVACY.md
└── README.md
```
