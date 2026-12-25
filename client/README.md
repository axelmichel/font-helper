# Font-Helper client

Angular 22 application, part of the root npm workspace. See the [root readme](../readme.md) for setup.

| Command | |
|---|---|
| `npm start` | Dev server on http://localhost:4200 (expects the API on http://127.0.0.1:3000) |
| `npm run build` | Production build into `dist/client` |
| `npm test` | Unit tests (Vitest + jsdom) |
| `npm run typecheck` | Type-check app and specs |
| `npx ng extract-i18n` | Extract the `i18n` messages |

The API base URL comes from the `API_URL` injection token in `src/app/api.ts`.
