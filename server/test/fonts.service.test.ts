import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WebFont } from '../../dto/font.dto.ts';
import { FontsService } from '../src/fonts/fonts.service.ts';
import { toWebFont, type FontCatalogue } from '../src/fonts/google-fonts.catalogue.ts';
import { family, syntheticTtf } from './fixtures.ts';

function catalogueOf(...fonts: WebFont[]): FontCatalogue {
    return {
        list: async () => fonts,
        find: async id => fonts.find(f => f.id === id),
    };
}

describe('FontsService.download', () => {
    let storeDir: string;
    let fetch: ReturnType<typeof vi.fn>;

    beforeEach(async () => {
        storeDir = path.join(await mkdtemp(path.join(tmpdir(), 'font-helper-')), 'fonts');
        fetch = vi.fn(async () => new Response(syntheticTtf()));
    });

    afterEach(async () => {
        await rm(path.dirname(storeDir), { recursive: true, force: true });
    });

    function service(font: WebFont = toWebFont(family())) {
        return new FontsService({
            catalogue: catalogueOf(font),
            storeDir,
            fetch: fetch as unknown as typeof globalThis.fetch,
        });
    }

    it('stores ttf, woff and woff2 for each requested variant', async () => {
        const files = await service().download('Test_Sans', ['regular', '700']);
        expect(files).toEqual([
            'Test_Sans_regular.ttf', 'Test_Sans_regular.woff', 'Test_Sans_regular.woff2',
            'Test_Sans_700.ttf', 'Test_Sans_700.woff', 'Test_Sans_700.woff2',
        ]);
        expect((await readdir(storeDir)).sort()).toEqual([...files].sort());
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('downloads duplicate variants once', async () => {
        await service().download('Test_Sans', ['regular', 'regular']);
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('upgrades legacy http urls to https', async () => {
        const font = toWebFont(family({ files: { regular: 'http://fonts.gstatic.com/s/testsans/v1/regular.ttf' } }));
        await service(font).download('Test_Sans', ['regular']);
        expect(String(fetch.mock.calls[0][0])).toBe('https://fonts.gstatic.com/s/testsans/v1/regular.ttf');
    });

    it('rejects unknown fonts with 404', async () => {
        await expect(service().download('Nope', ['regular'])).rejects.toMatchObject({ status: 404 });
    });

    it('rejects unknown or malformed variants with 400', async () => {
        await expect(service().download('Test_Sans', ['900'])).rejects.toMatchObject({ status: 400 });
        await expect(service().download('Test_Sans', ['../x'])).rejects.toMatchObject({ status: 400 });
        await expect(service().download('Test_Sans', ['constructor'])).rejects.toMatchObject({ status: 400 });
        expect(fetch).not.toHaveBeenCalled();
    });

    it('refuses to download from hosts other than the Google font CDN', async () => {
        const font = toWebFont(family({ files: { regular: 'https://attacker.example/font.ttf' } }));
        await expect(service(font).download('Test_Sans', ['regular'])).rejects.toMatchObject({ status: 502 });
        expect(fetch).not.toHaveBeenCalled();
    });

    it('reports CDN errors as 502', async () => {
        fetch.mockResolvedValueOnce(new Response('gone', { status: 404 }));
        await expect(service().download('Test_Sans', ['regular'])).rejects.toMatchObject({ status: 502 });
    });

    it('reports conversion failures as 502', async () => {
        fetch.mockResolvedValueOnce(new Response('not a font'));
        await expect(service().download('Test_Sans', ['regular'])).rejects.toMatchObject({ status: 502 });
    });
});
