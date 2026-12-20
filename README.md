# Code City

Explore T-J-DEV’s public GitHub history. Drag the skyline to rotate it, select a tower to rewind, or search the activity list for a commit. The timeline includes all contributors on default branches. The city draws up to 64 commits at once.

![City and activity list](city.png)

## Run locally

Tested on Linux with Node.js 22.22.1, npm 11.21.3 and Git 2.53.0.

```sh
npm ci
npm start
```

Open http://localhost:4200. On Windows, install [Node.js](https://nodejs.org/en/download) and [Git](https://git-scm.com/download/win), then run the same commands in PowerShell. No Python or GitHub token is needed.

## Architecture

```text
Public GitHub API  →  Feed service  →  Angular signals  →  activity and timeline
Snapshot and browser cache  ↗                  ↓
                                        canvas renderer
```

The feed checks for updates every 30 minutes while visible and online. Refresh requests a manual check. Rate limits leave the last snapshot in place. New line counts load in batches of up to six per refresh.

## Verify and build

```sh
npm run lint
npm test -- --watch=false
npm run build
```

Serve `dist/city-app/browser/` as the web root. The previous single-file version is archived in `legacy/`.
