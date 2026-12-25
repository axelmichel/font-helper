import { describe, expect, it } from 'vitest';
import { convertTtf } from '../src/fonts/font-converter.ts';
import { syntheticTtf } from './fixtures.ts';

const signature = (data: Uint8Array) => Buffer.from(data.subarray(0, 4)).toString('latin1');

describe('convertTtf', () => {
    it('produces ttf, woff and woff2', () => {
        const ttf = syntheticTtf();
        const result = convertTtf(ttf);
        expect(result.ttf).toBe(ttf);
        expect(signature(result.woff)).toBe('wOFF');
        expect(signature(result.woff2)).toBe('wOF2');
    });

    it('throws on data that is not a font', () => {
        expect(() => convertTtf(new TextEncoder().encode('definitely not a font'))).toThrow();
    });
});
