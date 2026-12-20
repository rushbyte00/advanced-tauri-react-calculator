# SuperCalc Ultra

**An engineering-grade calculator with 64-digit precision, five calculation modes, and a native desktop build.**

<p>
  <img alt="Version" src="https://img.shields.io/badge/version-1.0.0-8b5cf6" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-4f46e5" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61dafb" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178c6" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-7-646cff" />
  <img alt="Electron" src="https://img.shields.io/badge/Electron-45-2b2e3a" />
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20Web-0ea5e9" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-4-38bdf8" />
  <img alt="Inno Setup" src="https://img.shields.io/badge/Inno%20Setup-6-f97316" />
  <img alt="PowerShell" src="https://img.shields.io/badge/PowerShell-5.1-5391fe" />
</p>

<p>
  <a href="https://github.com/rushbyte00/advanced-tauri-react-calculator/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/rushbyte00/advanced-tauri-react-calculator?color=8b5cf6" /></a>
  <a href="https://github.com/rushbyte00/advanced-tauri-react-calculator/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/rushbyte00/advanced-tauri-react-calculator/actions/workflows/ci.yml/badge.svg" /></a>
  <img alt="Last commit" src="https://img.shields.io/github/last-commit/rushbyte00/advanced-tauri-react-calculator" />
  <img alt="Repo size" src="https://img.shields.io/github/repo-size/rushbyte00/advanced-tauri-react-calculator" />
</p>

SuperCalc Ultra is a fast, offline-first calculator that does more than four-function math.
It combines an arbitrary-precision expression engine with a programmer's toolset, a unit
converter, a multi-function graph plotter, and a matrix solver — all behind a single,
keyboard-friendly interface.

<p align="center">
  <img src="docs/screenshots/01-scientific-dark.png" alt="SuperCalc Ultra scientific mode" width="880" />
</p>

---

## Table of contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Download](#download)
- [Quick start](#quick-start)
- [Desktop app (Electron)](#desktop-app-electron)
- [Windows installer (Inno Setup)](#windows-installer-inno-setup)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Project structure](#project-structure)
- [Scripts](#scripts)
- [Verification and continuous integration](#verification-and-continuous-integration)
- [Data and privacy](#data-and-privacy)
- [Contributing](#contributing)
- [Community and support](#community-and-support)
- [Changelog](#changelog)
- [License](#license)

## Features

### Scientific and standard calculator

- 64-digit arbitrary-precision arithmetic built on `mathjs` BigNumber, with automatic
  scientific-notation formatting for very large or very small values.
- Live preview of the result while you type, chained calculations after `=`, and a
  reusable `Ans` value.
- Trigonometric, hyperbolic and inverse functions, logarithms, powers, roots, factorial,
  modulus and absolute value.
- Angle mode switching between **DEG**, **RAD** and **GRAD**.
- Memory register with **MC / MR / M+ / M- / MS**.
- Percent handling, sign toggle and a full desktop keyboard binding set.

### Programmer calculator

- Exact 64-bit integer arithmetic using native `BigInt` (no floating-point drift).
- Simultaneous **HEX / DEC / OCT / BIN** readout with grouped binary digits.
- Bitwise **AND, OR, XOR, NAND, NOR, NOT** and logical shifts.
- Selectable 8, 16, 32 or 64-bit word size with two's-complement signed decimal display.

### Unit converter

Length, mass, temperature, area, volume, speed, time, data (decimal and binary prefixes),
pressure, energy and angle — with live conversion as you type.

### Graphing calculator

Plot multiple functions at once on a canvas with smooth pan and zoom, per-function colour
coding and visibility toggles.

### Matrix calculator

Add, subtract, multiply, invert and transpose matrices up to 4×4, and compute determinants.

### Shared history

Every calculator mode writes to one persisted history list. Entries survive app restarts and
can be recalled into the current expression.

## Screenshots

| Scientific mode | Standard mode |
| :---: | :---: |
| <img src="docs/screenshots/01-scientific-dark.png" alt="Scientific mode" width="420" /> | <img src="docs/screenshots/02-standard-dark.png" alt="Standard mode" width="420" /> |

| Programmer mode | Unit converter |
| :---: | :---: |
| <img src="docs/screenshots/03-programmer.png" alt="Programmer mode" width="420" /> | <img src="docs/screenshots/04-unit-converter.png" alt="Unit converter" width="420" /> |

| Graphing | Matrix |
| :---: | :---: |
| <img src="docs/screenshots/05-graphing.png" alt="Graphing calculator" width="420" /> | <img src="docs/screenshots/06-matrix.png" alt="Matrix calculator" width="420" /> |

| History drawer | Narrow layout |
| :---: | :---: |
| <img src="docs/screenshots/07-history.png" alt="History panel" width="420" /> | <img src="docs/screenshots/08-mobile.png" alt="Responsive narrow layout" width="200" /> |

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19, TypeScript 5.9, Tailwind CSS 4 |
| Build | Vite 7 with `vite-plugin-singlefile` (one self-contained HTML bundle) |
| Math | `mathjs` (BigNumber + expression parser), native `BigInt` for bitwise math |
| Motion | Framer Motion |
| Icons | Lucide React |
| Desktop shell | Electron 45 |
| Packaging | electron-builder (unpacked app) + Inno Setup 6 (installer) |

## Download

**[Download the Windows installer (v1.0.0)](https://github.com/rushbyte00/advanced-tauri-react-calculator/releases/latest/download/SuperCalc-Ultra-Setup-1.0.0.exe)**

- Windows 10 or newer, x64 — installer is about 107 MB and needs administrator rights.
- The setup is not code-signed yet, so SmartScreen may warn: choose **More info → Run anyway**.
- SHA-256: `6CC547B146E83C072EC736539986927544D02BBA44B88577469E93C9B487152D`

```powershell
Get-FileHash .\SuperCalc-Ultra-Setup-1.0.0.exe -Algorithm SHA256
```

## Quick start

**Requirements:** Node.js 20.19 or newer and npm 10+.

```bash
git clone https://github.com/rushbyte00/advanced-tauri-react-calculator.git
cd advanced-tauri-react-calculator
npm install
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`). Open it in a browser — no backend
is required, and everything runs offline.

Create a production build:

```bash
npm run build     # writes a single self-contained dist/index.html
npm run preview   # serves the production build locally
```

## Desktop app (Electron)

The desktop shell loads the built `dist/index.html` from a secure custom
`app://calculator/` origin, which is what allows history and memory to be persisted on disk.

```bash
npm run electron:dev    # Vite dev server + Electron window with hot reload
npm run electron:start  # Electron for an already-running dev server
npm run app:build       # production bundle + release/win-unpacked
```

`app:build` writes the unpacked application to `release/win-unpacked/`; the executable is
`SuperCalc Ultra.exe` and already carries `build/icon.ico`.

The Electron configuration is hardened for packaging:

- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`
- External navigation is handed to the system browser instead of the app window
- A custom protocol handler for serving the bundle with correct MIME types

A headless launch check is included for smoke testing the packaged build:

```powershell
$env:SUPERCALC_SMOKE_TEST = "1"
& ".\release\win-unpacked\SuperCalc Ultra.exe"
```

It prints `SMOKE_STORAGE {…}` followed by `SMOKE_TEST_OK`. Running it twice shows
`countBefore` growing, which proves that the saved history survives an app restart.

## Windows installer (Inno Setup)

The setup program is compiled from `installer/supercalc-ultra.iss`. It packs
`release/win-unpacked`, adds Start Menu and optional desktop shortcuts, registers an
uninstaller, and reuses `build/icon.ico`.

**One command (Windows):**

```powershell
npm run app:setup
```

The helper script builds the app, locates Inno Setup 6, and compiles the installer. To compile
it manually:

```powershell
npm run app:build
& "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe" installer\supercalc-ultra.iss
```

The result is `installer/output/SuperCalc-Ultra-Setup-1.0.0.exe`. The installer targets
`C:\Program Files\SuperCalc Ultra`, requires administrator rights, and needs Windows 10 or
newer. Uninstalling keeps the user data folder, so a reinstall finds the old history again.
The setup program is not code-signed; Windows SmartScreen will warn until a certificate is
added.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9`, `.` | Enter digits |
| `+` `-` `*` `/` `^` `%` | Insert operator |
| `(` `)` | Insert parentheses |
| `Enter` / `=` | Evaluate |
| `Backspace` | Delete last character |
| `Esc` | Clear all |

## Project structure

```
src/                       React frontend
  components/              Mode views (Calculator, Programmer, Converter, Graphing, Matrix, History)
  context/                 Shared history provider
  hooks/                   useCalculator (expression engine), useHistory (persistence)
  lib/                     mathEngine.ts, programmer.ts, mathjs.ts (precision configuration)
  utils/                   Class-name helper
build/                     Logo source and generated app icons
public/                    Static assets (logo.svg)
electron/                  Electron main process
installer/                 Inno Setup script
scripts/                   Icon generation, Electron dev runner, installer helper
docs/screenshots/          README screenshots
.github/                   CI workflow, issue and PR templates
CHANGELOG.md               Version history
CONTRIBUTING.md            Contribution workflow and coding guidelines
CODE_OF_CONDUCT.md         Community standards
SECURITY.md                Vulnerability reporting policy
SUPPORT.md                 Where to get help and troubleshooting
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production web build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Run the TypeScript compiler without emitting |
| `npm run verify` | Typecheck and build, the same checks CI runs |
| `npm run icons` | Regenerate PNG/ICO/BMP icons from `build/icon.svg` |
| `npm run electron:dev` | Dev server plus Electron with hot reload |
| `npm run electron:start` | Launch Electron against the running dev server |
| `npm run app:build` | Build the unpacked Windows app in `release/` |
| `npm run app:setup` | Build the app and compile the Inno Setup installer |

## Verification and continuous integration

```bash
npm run verify
```

The GitHub Actions workflow in `.github/workflows/ci.yml` runs `npm run typecheck` and
`npm run build` on every push and pull request to `main`, and uploads the web bundle as an
artifact.

## Data and privacy

SuperCalc Ultra has no telemetry, no analytics and no network calls. History and memory live
in local storage only.

- Web build: your browser's local storage for the site origin.
- Desktop build: `%APPDATA%\SuperCalc Ultra\Local Storage\leveldb`.

## Contributing

Bug reports and feature requests are welcome through the issue templates. Before opening a
pull request:

1. Fork the repository and create a topic branch.
2. Keep changes focused and match the existing code style (TypeScript, functional React,
   Tailwind utility classes).
3. Run `npm run verify`.
4. Describe the change and attach before/after screenshots for UI work.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full workflow and coding guidelines. Everyone
taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Community and support

- **Questions and ideas:** [GitHub Discussions](https://github.com/rushbyte00/advanced-tauri-react-calculator/discussions)
- **Bugs and feature requests:** the issue templates above
- **Help and troubleshooting:** [SUPPORT.md](SUPPORT.md)
- **Security reports:** [SECURITY.md](SECURITY.md) — never in public issues
- **Release downloads:** [Releases](https://github.com/rushbyte00/advanced-tauri-react-calculator/releases)

## Changelog

Version history is documented in [CHANGELOG.md](CHANGELOG.md).

## License

Released under the [MIT License](LICENSE). Copyright © 2026 rushbyte00.
