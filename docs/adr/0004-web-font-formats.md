# 4. Store WOFF2, WOFF and TTF; drop EOT and SVG

- Status: Proposed
- Date: 2026-12-25

## Context

The server converted every TTF to EOT, SVG, WOFF and WOFF2 via `fontmin`, and the CSS preview listed TTF first. Facts in 2026:

- **WOFF2** is supported by every current browser and is the smallest.
- **WOFF** covers older browsers that predate WOFF2.
- **EOT** was only ever used by Internet Explorer, which is end-of-life.
- **SVG fonts** were removed from all browsers except old iOS Safari.
- Browsers use the first `src` entry they support, so listing TTF first meant WOFF2 was never used. `format("ttf")` is also invalid; the correct keyword is `truetype`.
- `fontmin` pulls in unmaintained dependencies (vinyl-fs and friends) and an old `ttf2woff2`.

## Decision

- Store **TTF** (the source from Google), **WOFF2** and **WOFF**. Convert with `ttf2woff2` and `ttf2woff` directly; drop `fontmin` and `ttf2svg`.
- The generated CSS lists `woff2`, then `woff`, then `truetype`, and includes `font-weight`, `font-style` and `font-display: swap`.

## Consequences

- Fewer, smaller files and far fewer dependencies.
- Sites that still need IE support cannot use the output as-is. If that ever matters, add a converter in `font-converter.ts` and a row in the client's `FONT_FORMATS`.
- `ttf2woff2` compiles a native addon through `node-gyp` at install time and falls back to a WebAssembly build if that fails. Its `node-gyp` is overridden to a current major (root `package.json` → `overrides`) because the pinned one pulled in vulnerable build-time dependencies.
