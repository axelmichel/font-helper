# Font-Helper

Font-Helper lets you self-host Google Fonts. Pick a family and its styles in the browser, and the server downloads them and stores each style as **WOFF2, WOFF and TTF**. The client also shows the matching `@font-face` CSS for your project.

The API is a Node.js (Express 5) server; the client is Angular 22. Both live in one npm workspace.

## Table of Contents

1. [Requirements](#requirements)
1. [Setup](#setup)
1. [Running](#running)
1. [Usage](#usage)
1. [Configuration](#configuration)
1. [API](#api)
1. [Project structure](#project-structure)
1. [Checks](#checks)
1. [Troubleshooting](#troubleshooting)
1. [Architecture decisions](#architecture-decisions)
1. [License](#license)

## Requirements

- Node.js `^22.22.3`, `^24.15.0` or `>=26` (see `.nvmrc`)
- A [Google Fonts Developer API key](https://developers.google.com/fonts/docs/developer_api)

## Setup

```sh
npm install
cp server/.env.example server/.env   # then set GOOGLE_API_KEY
```

## Running

```sh
npm run dev:server     # API on http://127.0.0.1:3000, restarts on change
npm run start:client   # UI on http://localhost:4200
```

`npm run start:server` runs the API without watching. The server runs its TypeScript sources directly on Node; there is no build step.

## Usage

1. Open http://localhost:4200. The left column lists all Google Fonts by popularity; type in the filter box to narrow it down, and use the arrow keys to move through the list.
2. Select a family. Every style is previewed in its real weight and style; the preview text is editable.
3. Click **Select this style** for each style you need. The right column shows the `@font-face` CSS for your selection.
4. Click **Download selection**. The server stores `<Font_Id>_<variant>.woff2`, `.woff` and `.ttf` in `store/fonts/`.
5. Copy the files into your project at `assets/fonts/` (the path used in the generated CSS, adjust it if yours differs) and paste the CSS into your stylesheet.

Only pick the styles you use: each one is another file the browser has to load.

## Configuration

The server reads `server/.env` (see `server/.env.example`). Everything except the API key is optional.

| Variable | Default | Purpose |
|----------|---------|---------|
| `GOOGLE_API_KEY` | – | Google Fonts Developer API key (required) |
| `PORT` | `3000` | API port |
| `HOST` | `127.0.0.1` | Interface to bind to. Keep loopback unless you know why not. |
| `CORS_ORIGIN` | `http://localhost:4200,http://127.0.0.1:4200` | Comma-separated origins allowed to call the API |
| `FONT_STORE_DIR` | `<repo>/store/fonts` | Where downloaded fonts are written |
| `LOG_LEVEL` | `info` | winston log level |

The client calls the API at `http://127.0.0.1:3000`; change the `API_URL` token in `client/src/app/api.ts` if you move the server.

The Google font list is cached in memory for one hour.

## API

| Method | Path        | Body | Response |
|--------|-------------|------|----------|
| GET    | `/`         | – | plain-text health message |
| GET    | `/fonts`    | – | `WebFont[]` |
| POST   | `/download` | `{ "fontId": "Open_Sans", "variants": ["regular", "700"] }` | `{ "files": ["Open_Sans_regular.ttf", "Open_Sans_regular.woff", "Open_Sans_regular.woff2", …] }` |

`fontId` is the `id` from `/fonts`. The server only downloads fonts and variants that exist in the Google catalogue.

Errors respond with the HTTP status and `{ "error": { "status", "message" } }`. Types are in `dto/font.dto.ts`.

## Project structure

```
client/        Angular app (standalone components, signals, Vitest)
server/
  src/         Express app; main.ts wires config, catalogue and routes
  test/        Vitest + supertest
dto/           Types shared by client and server (type-only)
docs/adr/      Architecture decision records
store/fonts/   Downloaded fonts (git-ignored)
```

## Checks

```sh
npm run typecheck
npm test
npm run build          # production build of the client
```

## Troubleshooting

| Symptom | Cause |
|---------|-------|
| "Cannot reach the Font-Helper server" in the UI | The API isn't running; start it with `npm run dev:server`. |
| `/fonts` answers 503 | `GOOGLE_API_KEY` is missing from `server/.env`. |
| `/fonts` answers 502 | Google rejected the request, usually an invalid key or the Web Fonts API isn't enabled for it. |
| Browser console shows a CORS error | The UI runs on an origin that isn't in `CORS_ORIGIN`. |
| `npm install` prints `node-gyp` build errors | `ttf2woff2` falls back to its WebAssembly build; conversion still works. |

## Architecture decisions

See [`docs/adr/`](docs/adr/README.md).

## License

MIT
