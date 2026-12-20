# Security Policy

## Supported versions

SuperCalc Ultra is developed on a rolling basis. Security fixes land on `main` and are shipped
in the next patch release.

| Version | Supported |
| --- | --- |
| 1.0.x | Yes |
| < 1.0 | No |

## Reporting a vulnerability

Please **do not** report security problems in public issues, discussions, or pull requests.

Use GitHub's private reporting flow:

1. Open <https://github.com/rushbyte00/advanced-tauri-react-calculator/security/advisories/new>.
2. Describe the issue, the impact, and the steps or proof of concept to reproduce it.
3. Include the affected version, build (web or desktop installer), and operating system.

If the form is unavailable, contact the maintainer directly on GitHub and ask for a private
channel before sharing details.

### What to expect

- Acknowledgement within **5 business days**.
- An assessment and remediation plan within **10 business days** where possible.
- Credit in the release notes once a fix ships, unless you prefer to stay anonymous.

Please allow a reasonable window for a fix before any public disclosure.

## Scope

In scope:

- The Electron shell: context isolation, sandboxing, protocol handler, navigation handling
- The web bundle and its dependencies
- The Windows installer and uninstaller
- Handling of persisted data (history and memory)

Out of scope:

- Vulnerabilities in third-party dependencies that are already publicly disclosed; report
  those upstream (we still welcome a heads-up)
- Issues that require an already-compromised machine or unlocked user session
- Social engineering

## Security design notes

- The renderer runs with `contextIsolation: true`, `sandbox: true` and
  `nodeIntegration: false`.
- New windows and external links are denied inside the app and handed to the system browser.
- The packaged app serves files from a custom `app://` protocol that resolves paths inside the
  bundle and rejects anything outside it.
- The app performs no network requests at runtime and collects no telemetry.
