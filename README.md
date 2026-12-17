# MOTRA

**A local-first motion assistant for macOS.** MOTRA learns broad timing patterns from your own activity and can ask you to verify when a session feels unusual. It does not record typed text, key identities, pointer paths, or screenshots.

> **Experimental software:** An unusual session is not proof that an account has been compromised. Use MOTRA only on a computer you own and understand its limitations before enabling system permissions.

The project lives in [`MOTRA/`](./MOTRA/). Start with the [setup and usage guide](./MOTRA/README.md).

## Project at a glance

| Component | Purpose | Where it runs |
| --- | --- | --- |
| [macOS monitor](./MOTRA/apps/desktop/) | Learns and checks local activity timing | Locally on your Mac |
| [Web experience](./MOTRA/apps/web/) | Interactive Earth visualization and product guide | Vercel or locally |

Vercel hosts the Next.js website only. The desktop monitor needs macOS input permissions and runs locally; this project does not include a remotely hosted backend or API.

## Quick links

- [Installation, enrollment, and daily use](./MOTRA/README.md#macos-app)
- [Local web development](./MOTRA/README.md#web-experience)
- [Deploy the website to Vercel](./MOTRA/README.md#deploy-to-vercel)
- [Privacy notes](./MOTRA/PRIVACY.md)
- [Security policy](./MOTRA/SECURITY.md)

## Project status

MOTRA is an experimental project. Live activity capture has not been validated across real-world Mac configurations. See the [limitations and safety notes](./MOTRA/README.md#limitations) before use.
