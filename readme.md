# Font-Helper

Font-Helper lets you self-host Google Fonts. Pick a family and its styles in the browser, and the server downloads them and stores each style as **WOFF2, WOFF and TTF**. The client also shows the matching `@font-face` CSS for your project.

The API is a Node.js (Express) server; the client is Angular. Both live in one npm workspace.

## Table of Contents

1. [Requirements](#requirements)
1. [Setup](#setup)
1. [Running](#running)
1. [Checks](#checks)
1. [Architecture decisions](#architecture-decisions)

## Requirements

- Node.js `^22.22.3`, `^24.15.0` or `>=26` (see `.nvmrc`)
- A [Google Fonts Developer API key](https://developers.google.com/fonts/docs/developer_api)

## Setup

```sh
npm install
cp server/.env.example server/.env   # then set GOOGLE_API_KEY
```

Server settings (all optional except the key) are documented in `server/.env.example`. Fonts are stored in `store/fonts/` at the repository root unless `FONT_STORE_DIR` is set.

## Running

```sh
npm run dev:server     # API on http://127.0.0.1:3000, restarts on change
npm run start:client   # UI on http://localhost:4200
```

`npm run start:server` runs the API without watching. The server runs its TypeScript sources directly on Node; there is no build step.

### API

| Method | Path        | Body                                  | Response |
|--------|-------------|---------------------------------------|----------|
| GET    | `/fonts`    | –                                     | `WebFont[]` |
| POST   | `/download` | `{ "fontId": "Open_Sans", "variants": ["regular", "700"] }` | `{ "files": ["Open_Sans_regular.woff2", …] }` |

Errors respond with the HTTP status and `{ "error": { "status", "message" } }`. Types are in `dto/font.dto.ts`.

## Checks

```sh
npm run typecheck
npm test
npm run build          # production build of the client
```

## Architecture decisions

See [`docs/adr/`](docs/adr/README.md).
