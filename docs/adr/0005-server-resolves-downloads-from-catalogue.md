# 5. The server resolves downloads from the Google catalogue

- Status: Proposed
- Date: 2026-12-25

## Context

`POST /download` used to accept the whole font object from the browser and:

- fetched whatever URLs were in `font.files`, so any caller could make the server request arbitrary URLs (SSRF);
- built file names from `font.id` and the variant keys, so values such as `../../x` could write outside the store directory;
- listened on all interfaces with CORS open to every origin.

## Decision

- The request body is only `{ fontId, variants }` (`DownloadRequest`). The server looks the font up in its own copy of the Google catalogue; unknown fonts are rejected with 404 and unknown or malformed variants with 400.
- Font files are only fetched over HTTPS from `fonts.gstatic.com`. Legacy `http://` URLs are upgraded.
- File names are built from catalogue data (`fontId()` keeps only `[A-Za-z0-9_]`), and the resolved path is checked to stay inside the store directory.
- The response lists file names relative to the store, not absolute server paths.
- By default the server binds to `127.0.0.1` and allows CORS only from the Angular dev server (`http://localhost:4200`, `http://127.0.0.1:4200`); both are configurable (`HOST`, `CORS_ORIGIN`).
- Errors have one JSON shape (`ApiError`) with real HTTP status codes; details of unexpected 5xx errors are not exposed.

## Consequences

- The client can no longer download fonts that are not in the Google catalogue. That was never an intended feature.
- A download needs the catalogue loaded (it is cached, see [0006](0006-in-memory-catalogue-cache.md)).
