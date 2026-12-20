# Contributing to SuperCalc Ultra

Thanks for taking the time to contribute. This document explains how to propose changes,
report problems and get a pull request merged.

## Ways to contribute

- **Report a bug** using the [bug report template](https://github.com/rushbyte00/advanced-tauri-react-calculator/issues/new?template=bug_report.md).
- **Suggest a feature** using the [feature request template](https://github.com/rushbyte00/advanced-tauri-react-calculator/issues/new?template=feature_request.md).
- **Improve the code or docs** by opening a pull request.
- **Ask a question** using [Discussions](https://github.com/rushbyte00/advanced-tauri-react-calculator/discussions).

## Before you start

- Search existing issues and pull requests so you do not duplicate work.
- For anything larger than a small fix, open an issue first to agree on the approach.
- Read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md); it applies to every interaction in this project.

## Development setup

**Requirements:** Node.js 20.19 or newer, npm 10+.

```bash
git clone https://github.com/rushbyte00/advanced-tauri-react-calculator.git
cd advanced-tauri-react-calculator
npm install
npm run dev
```

Useful commands:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server with hot reload |
| `npm run typecheck` | Type-level validation, no output |
| `npm run build` | Production single-file bundle in `dist/` |
| `npm run verify` | Typecheck + build (what CI runs) |
| `npm run electron:dev` | Desktop shell against the dev server |

## Coding guidelines

- **Language:** TypeScript for all application code. Do not add `.js` files to `src/`.
- **React:** function components and hooks, no class components.
- **Styling:** Tailwind CSS utility classes; reuse the existing `cn` helper for conditionals.
- **State:** keep calculation logic in `src/lib` or `src/hooks`; components stay presentational
  where practical.
- **Precision:** never introduce floating-point paths where a BigNumber or BigInt path already
  exists.
- **Comments:** explain *why*, not *what*. Match the density of the surrounding file.
- **Formatting:** follow `.editorconfig` (2-space indent, LF, UTF-8, final newline).

## Pull request process

1. Fork the repository and branch from `main`, for example
   `git switch -c fix/percent-chaining`.
2. Keep the change focused; separate unrelated refactors into their own PR.
3. Run `npm run verify` and make sure it passes.
4. For UI changes, include before/after screenshots (drop them in the PR description).
5. Write a clear title and describe the problem, the change and how you verified it.
6. A maintainer reviews and merges. CI must be green before merging.

## Commit messages

Use short, imperative subjects in the style of the existing history:

```
feat: add hyperbolic inverse functions
fix: keep Ans value after clearing entry
docs: document installer build steps
```

## Reporting security issues

Do **not** open a public issue for vulnerabilities. Follow [SECURITY.md](SECURITY.md).
