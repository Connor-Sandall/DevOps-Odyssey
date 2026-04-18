# DevOps Odyssey

Desktop courseware for learning DevOps through structured modules, hands-on projects, XP, achievements, and streaks. **Offline-first**: curriculum ships as JSON, progress lives in a local **SQLite** database. Built with **Electron**, **React**, **TypeScript**, **Tailwind**, and **electron-vite**.

---

## For developers

### Prerequisites

- **Node.js** — use a current LTS (e.g. 20.x or 22.x).
- **Native modules** — `better-sqlite3` compiles on install. On **Windows**, if `npm install` fails, install [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) (Desktop development with C++ workload) and retry.

### Setup and run

```bash
npm install
npm run dev
```

- **Dev** — hot reload for renderer; main/preload restart when those files change.
- **Production build** — `npm run build` writes to `dist/` (main, preload, renderer).

### Useful scripts

| Command | Purpose |
|--------|---------|
| `npm run dev` | Development with electron-vite |
| `npm run build` | Compile main, preload, and renderer |
| `npm run preview` | Preview production build locally |
| `npm run test` | Run Vitest once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run validate-modules` | Validate `content/modules/**` JSON (paths, tasks, completion rules) |
| `npm run package` / `package:win` / `package:mac` / `package:linux` | Package without rebuilding (expects `dist/` already) |
| `npm run release` / `release:win` / `release:mac` / `release:linux` | **Build + package**; installers land in **`release/`** (version from `package.json`) |

After editing curriculum JSON, run **`npm run validate-modules`** before committing.

### Repository layout

| Path | Role |
|------|------|
| `src/main/` | Electron main process: window, DB init, IPC handlers |
| `src/preload/` | Preload bridge (`contextIsolation` + `window.api`) |
| `src/renderer/` | React UI (pages, components, Zustand stores) |
| `content/modules/` | Curriculum: `index.json`, per-module `index.json`, per-project `project.json` |
| `resources/` | Static assets (e.g. app icon) bundled with the app |
| `scripts/` | Node utilities (e.g. `validate-modules.js`) |

### Curriculum at a glance

1. **`content/modules/index.json`** — ordered module list (ids, titles, unlock rules).
2. **`content/modules/<module-id>/index.json`** — subtopics and project references.
3. **`content/modules/.../<project-id>/project.json`** — tasks, XP, difficulty, hints.

---

## For end users

- **Windows** — installer (NSIS) or portable `.exe` from `release/` after a maintainer runs `npm run release:win`.
