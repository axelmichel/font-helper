# 6. In-process catalogue cache instead of cache-manager

- Status: Proposed
- Date: 2026-12-25

## Context

The font list was cached with `cache-manager` for 60 seconds, but the service also kept appending to its own arrays on every refresh. `cache-manager` v7 is now built on Keyv stores; that is a lot of machinery for caching one value in one process. The Google catalogue changes rarely, and every uncached request spends API quota.

## Decision

`GoogleFontsCatalogue` keeps the parsed catalogue in a `Map` keyed by font id, for one hour (`catalogueTtlMs`):

- concurrent callers share one in-flight request;
- failures are not cached, so the next request retries;
- `now` and `fetch` are injectable for tests.

## Consequences

- One fewer dependency, and lookups by id are O(1), which the download validation in [0005](0005-server-resolves-downloads-from-catalogue.md) relies on.
- The cache is lost on restart and not shared between processes. Both are fine for a single local server.
