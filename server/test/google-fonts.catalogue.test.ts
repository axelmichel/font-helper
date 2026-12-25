import { describe, expect, it, vi } from 'vitest';
import { fontId, GoogleFontsCatalogue, toWebFont } from '../src/fonts/google-fonts.catalogue.ts';
import { family, jsonResponse } from './fixtures.ts';

describe('fontId', () => {
    it('replaces whitespace and punctuation with underscores', () => {
        expect(fontId('Open Sans')).toBe('Open_Sans');
        expect(fontId(' M PLUS 1p ')).toBe('M_PLUS_1p');
        expect(fontId('../../etc/passwd')).toBe('_etc_passwd');
    });
});

describe('toWebFont', () => {
    it('prefers latin and regular as defaults', () => {
        const font = toWebFont(family());
        expect(font).toMatchObject({ id: 'Test_Sans', defSubset: 'latin', defVariant: 'regular' });
    });

    it('falls back to the first subset and variant', () => {
        const font = toWebFont(family({ subsets: ['greek'], variants: ['300', '700'] }));
        expect(font).toMatchObject({ defSubset: 'greek', defVariant: '300' });
    });
});

describe('GoogleFontsCatalogue', () => {
    function setup(responses: Response[] = [jsonResponse({ items: [family()] })]) {
        let now = 0;
        const fetch = vi.fn(async (_url: URL) => responses.shift() ?? jsonResponse({ items: [family()] }));
        const catalogue = new GoogleFontsCatalogue({
            apiKey: 'test-key',
            ttlMs: 1000,
            fetch: fetch as unknown as typeof globalThis.fetch,
            now: () => now,
        });
        return { catalogue, fetch, advance: (ms: number) => (now += ms) };
    }

    it('requests the catalogue sorted by popularity with the api key', async () => {
        const { catalogue, fetch } = setup();
        await catalogue.list();
        const url = fetch.mock.calls[0][0];
        expect(url.searchParams.get('sort')).toBe('popularity');
        expect(url.searchParams.get('key')).toBe('test-key');
    });

    it('drops duplicate families', async () => {
        const { catalogue } = setup([jsonResponse({ items: [family(), family()] })]);
        expect(await catalogue.list()).toHaveLength(1);
    });

    it('finds fonts by id', async () => {
        const { catalogue } = setup();
        expect((await catalogue.find('Test_Sans'))?.family).toBe('Test Sans');
        expect(await catalogue.find('Nope')).toBeUndefined();
    });

    it('caches until the ttl expires and shares in-flight requests', async () => {
        const { catalogue, fetch, advance } = setup();
        await Promise.all([catalogue.list(), catalogue.list()]);
        advance(999);
        await catalogue.list();
        expect(fetch).toHaveBeenCalledTimes(1);
        advance(1);
        await catalogue.list();
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('does not cache failures', async () => {
        const { catalogue, fetch } = setup([jsonResponse({ error: {} }, 500)]);
        await expect(catalogue.list()).rejects.toMatchObject({ status: 502 });
        expect(await catalogue.list()).toHaveLength(1);
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('rejects unexpected payloads with 502', async () => {
        const { catalogue } = setup([jsonResponse({ kind: 'nope' })]);
        await expect(catalogue.list()).rejects.toMatchObject({ status: 502 });
    });

    it('responds with 503 when no api key is configured', async () => {
        const fetch = vi.fn();
        const catalogue = new GoogleFontsCatalogue({ apiKey: undefined, ttlMs: 1000, fetch });
        await expect(catalogue.list()).rejects.toMatchObject({ status: 503 });
        expect(fetch).not.toHaveBeenCalled();
    });
});
