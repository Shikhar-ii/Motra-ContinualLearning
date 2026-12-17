# MOTRA — Motion Assistant

MOTRA is an experimental, local-first behavior anomaly assistant for macOS. It learns broad typing and pointer timing patterns on your Mac and can ask you to verify when a later session looks unusual.

> **Important:** MOTRA is an experimental local alert, not proof that an account was hacked. Use it only on a computer you own. It is not a replacement for account security features or incident response.

## What is included

| Component | Purpose | Where it runs |
| --- | --- | --- |
| **Desktop monitor** | Learns and checks local activity timing | Locally on your Mac |
| **Web experience** | Interactive Earth visualization and usage guide | Vercel or locally |

**Deployment model:** Vercel hosts the Next.js website only. The desktop monitor is a local macOS process, not a web server: it needs macOS input access and user-granted system permissions, so it cannot run as a Vercel backend. This repository does not include a hosted API or remote monitoring service.

## macOS app

### Requirements

- macOS
- Python 3.10 or later
- Input Monitoring and Accessibility permissions for your terminal app

### Install and enroll

From the repository root:

```bash
cd apps/desktop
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

Email is optional. SMTP credentials belong on the local Mac, not in this repository or Vercel settings. The root [`.env.example`](./.env.example) contains placeholders only; never commit real credentials.

## Web experience

The website is in [`apps/web/`](./apps/web/). It is independent of the desktop monitor and does not receive activity data from it.

Run locally:

```bash
cd apps/web
npm ci
npm run dev
```

Open the local URL printed by Next.js. The first section contains the interactive Earth scene; scroll to the second section for the usage guide. The Earth and its orbital connections are illustrative and do not show live satellite data, users, locations, or threats. Reduced-motion preferences are respected, with a 2D fallback if WebGL is unavailable.

### Deploy to Vercel

The root [`vercel.json`](./vercel.json) configures one Vercel service named `web`, rooted at `apps/web`, with all public paths routed to it. The desktop monitor is not a Vercel service; it stays local on macOS and is not exposed publicly.

1. Import this GitHub repository into Vercel.
2. Keep the Vercel project root at the repository root so Vercel can read `vercel.json`.
3. Vercel builds the `web` service from `apps/web` using the Next.js framework.
4. Deploy. The website does not require desktop-monitor permissions or SMTP environment variables.

The Earth texture is NASA's *Blue Marble: Next Generation* (August 2004); see the [asset attribution](./apps/web/public/earth/ATTRIBUTION.txt).

## Privacy and permissions

The desktop app stores its profile locally under `~/.motra`. It is designed to store timing summaries, learning dates, event records, an alert email if supplied, and a salted passcode hash—not typed text, key identities, pointer paths, screenshots, or browsing history. Email alerts are sent only when configured.

Review the [privacy notes](./PRIVACY.md) before enabling permissions. Grant only the permissions needed to run the app, and revoke them in macOS System Settings when you stop using MOTRA.

## Development and tests

Run the desktop tests:

```bash
cd apps/desktop
python -m unittest discover -s tests -v
```

Run the web checks:

```bash
cd apps/web
npm ci
npm run typecheck
npm run build
```

## Limitations

- The desktop app currently supports macOS only.
- Live capture has not been validated on a real Mac across different hardware and usage patterns.
- Learning and anomaly thresholds are experimental.
- An unusual activity pattern can have benign causes; it is not evidence of unauthorized access.
- The Earth scene is a visual illustration, not a live data feed.

## Project structure

```text
.
├── .github/workflows/ci.yml
├── .env.example
├── CONTENT.md
├── CONTRIBUTING.md
├── LICENSE
├── apps/
│   ├── desktop/   # Local macOS monitor and Python tests
│   └── web/       # Next.js website and Earth visualization
├── PRIVACY.md
├── SECURITY.md
└── README.md
```
