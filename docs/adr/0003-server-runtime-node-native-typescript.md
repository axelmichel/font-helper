# 3. Server: Express 5 on Node's native TypeScript support

- Status: Proposed
- Date: 2026-12-25

## Context

The server compiled with `tsc` to `dist/`, ran `nodemon` on the output, used Express 4 (async handler rejections are not caught, and with `--unhandled-rejections=strict` they crash the process), and used `dotenv`, `debug` and `express-winston`. Node 22.18+ runs TypeScript directly by stripping types and loads `.env` files natively.

## Decision

- Run `src/main.ts` directly with Node (`node --env-file-if-exists=.env --watch src/main.ts` for development). The TypeScript compiler is only used for type checking (`noEmit`, `erasableSyntaxOnly`, `verbatimModuleSyntax`), so only erasable syntax is allowed: no enums, namespaces or parameter properties.
- Use ESM (`"type": "module"`); `ttf2woff2` is ESM-only anyway.
- Upgrade to **Express 5**, which forwards rejected promises from async handlers to the error middleware.
- Replace `dotenv` with `--env-file-if-exists`, `debug` and `express-winston` with a small request-logging middleware on top of `winston`.
- Split into `createApp(deps)` (testable, no `listen`) and `main.ts` (wiring and config).
- Tests: Vitest + supertest.

## Consequences

- No build step or `dist/` for the server; startup is a single `node` command.
- Requires Node ≥ 22.18 (we require ^22.22.3 / ^24.15 / ≥26 for Angular anyway).
- TypeScript is pinned to 6.0.x for both apps because Angular 22 does not support TypeScript 7 yet. Revisit when it does.
