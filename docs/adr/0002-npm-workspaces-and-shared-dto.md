# 2. npm workspaces with a shared, type-only DTO

- Status: Proposed
- Date: 2026-12-25

## Context

The server used yarn (`yarn.lock`), the client npm (`package-lock.json`), and `.gitignore` tried to ignore the npm lockfile. Two package managers meant two install steps and two sets of resolutions. Both apps share the `dto/` interfaces via long relative imports.

## Decision

- Use **npm workspaces** from the repository root (`client`, `server`), with a single root `package-lock.json`. npm ships with Node, so no extra tool is needed.
- Keep `dto/` as plain TypeScript **interfaces only** (no runtime code). The client imports it via the `@dto/*` path alias; the server uses `import type` with a relative path, which Node erases at runtime.
- `dto/font.dto.ts` also defines the API contract: `DownloadRequest`, `DownloadResponse`, `ApiError`.
- Pin the Node version range in `engines` and `.nvmrc` to what Angular supports.

## Consequences

- `npm install` at the root installs everything; `npm test` / `npm run typecheck` run across both apps.
- The DTO must stay type-only. If runtime code is needed there, it has to become a real workspace package.
