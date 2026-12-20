# Support

Need help with SuperCalc Ultra? Here is where to look.

## Read the documentation first

- [README](README.md) — features, installation, scripting and project layout
- [CHANGELOG](CHANGELOG.md) — what changed between versions
- [Troubleshooting](#troubleshooting) — common problems below

## Ask a question

Use [GitHub Discussions](https://github.com/rushbyte00/advanced-tauri-react-calculator/discussions)
for usage questions, "how do I" prompts and general feedback. Discussions keep issues focused on
confirmed bugs and planned work.

## Report a bug

Open an issue with the [bug report template](https://github.com/rushbyte00/advanced-tauri-react-calculator/issues/new?template=bug_report.md).
Include your version, OS, which mode you were using and clear reproduction steps.

## Request a feature

Open an issue with the [feature request template](https://github.com/rushbyte00/advanced-tauri-react-calculator/issues/new?template=feature_request.md).

## Report a security issue

Follow [SECURITY.md](SECURITY.md). Never disclose vulnerabilities in public threads.

## Troubleshooting

**Windows SmartScreen warns when installing.**
The installer is not code-signed yet. Choose *More info → Run anyway*, or verify the download
against the published SHA-256 in the release notes.

**History disappears after restarting the desktop app.**
History is stored per origin under `%APPDATA%\SuperCalc Ultra`. Make sure the app was not started
with a temporary profile or a `SUPERCALC_USER_DATA` override pointing at a scratch folder.

**`npm run app:setup` cannot find Inno Setup.**
Install Inno Setup 6 from <https://jrsoftware.org/isdl.php>, or add `ISCC.exe` to `PATH`. The
script also accepts an existing `release/win-unpacked` build via `-SkipAppBuild`.

**The build fails on an old Node.js.**
Node.js 20.19 or newer is required (see `engines` in `package.json`).

## Response expectations

This is a volunteer-run project. Bug reports and pull requests are usually reviewed within a
few business days; complex features may take longer.
