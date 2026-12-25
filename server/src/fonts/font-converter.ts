import ttf2woff from 'ttf2woff';
import ttf2woff2Untyped from 'ttf2woff2';

// ttf2woff2 ships `any` typings.
const ttf2woff2 = ttf2woff2Untyped as (input: Uint8Array) => Buffer;

export type WebFontFormat = 'ttf' | 'woff' | 'woff2';

/** Converts a TrueType font into every format we store. Throws on invalid input. */
export function convertTtf(ttf: Uint8Array): Record<WebFontFormat, Uint8Array> {
    return {
        ttf,
        woff: ttf2woff(ttf),
        woff2: ttf2woff2(ttf),
    };
}
