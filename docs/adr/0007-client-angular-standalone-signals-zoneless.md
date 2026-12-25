# 7. Client: standalone Angular with signals, zoneless, Vitest

- Status: Proposed
- Date: 2026-12-25

## Context

The client was Angular 12 with NgModules, zone.js, Karma/Jasmine (the specs no longer matched the code), TSLint, and environment files (the production one lacked `API_URL`, so production builds failed). Angular 22 is current: standalone components, signals, built-in control flow and zoneless change detection are the defaults; `ng test` runs Vitest.

## Decision

- Upgrade by regenerating the project configuration with Angular CLI 22 and porting the code, instead of stepping through ten `ng update` majors.
- Standalone components, lazy-loaded route, `provideHttpClient(withFetch())`, no zone.js.
- Component state in signals (`computed` for filtering, list virtualisation and the selection); `@if` / `@for` / `@let` templates.
- Configure the API base URL with an `API_URL` injection token (default `http://127.0.0.1:3000`, matching the server's loopback bind) instead of environment files.
- Load every variant for previews through the CSS Font Loading API under a namespaced family (`fh-preview-<id>`), so previews show real weights and styles and never pick up a locally installed copy. This replaces injected `<style>` tags and `document.fonts.check()`, which returns `true` for unknown families.
- Keep the `i18n` markers; `@angular/localize` is loaded as a polyfill and `ng extract-i18n` works.
- Tests: Vitest through `@angular/build:unit-test` with jsdom. Browser APIs jsdom lacks (`FontFace`) sit behind `FontFaceLoader`, so tests can replace it.

## Consequences

- Much less boilerplate. The `filterBySelectedKey` pipe and both NgModules are gone.
- Code style: Angular's 2025 style guide drops the `.component` suffix, but the existing file names are kept to limit churn.
- TSLint has no replacement yet. Adding `angular-eslint` is a possible follow-up.
