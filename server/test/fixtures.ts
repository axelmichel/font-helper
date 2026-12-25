import fonteditor from 'fonteditor-core';
import type { WebFontFamily } from '../../dto/font.dto.ts';

/** Builds a tiny, valid, made-up TrueType font in memory. */
export function syntheticTtf(family = 'Test Sans'): Uint8Array {
    const font = fonteditor.Font.create();
    const data = font.get();
    data.name.fontFamily = family;
    font.set(data);
    return new Uint8Array(font.write({ type: 'ttf', toBuffer: true }) as Buffer);
}

export function family(overrides: Partial<WebFontFamily> = {}): WebFontFamily {
    return {
        kind: 'webfonts#webfont',
        family: 'Test Sans',
        category: 'sans-serif',
        subsets: ['latin', 'latin-ext'],
        variants: ['regular', '700', 'italic'],
        version: 'v1',
        lastModified: '2026-01-01',
        files: {
            regular: 'https://fonts.gstatic.com/s/testsans/v1/regular.ttf',
            '700': 'https://fonts.gstatic.com/s/testsans/v1/700.ttf',
            italic: 'https://fonts.gstatic.com/s/testsans/v1/italic.ttf',
        },
        ...overrides,
    };
}

export function jsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}
