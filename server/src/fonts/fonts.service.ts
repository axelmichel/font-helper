import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { HttpError } from '../errors.ts';
import { convertTtf, type WebFontFormat } from './font-converter.ts';
import type { FontCatalogue } from './google-fonts.catalogue.ts';

/** Font files are only ever fetched from Google's font CDN. */
const ALLOWED_FONT_HOSTS = new Set(['fonts.gstatic.com']);
const VARIANT_PATTERN = /^[a-z0-9]+$/;

export interface FontsServiceOptions {
    catalogue: FontCatalogue;
    storeDir: string;
    fetch?: typeof fetch;
}

export class FontsService {
    private readonly catalogue: FontCatalogue;
    private readonly storeDir: string;
    private readonly fetch: typeof fetch;

    constructor(options: FontsServiceOptions) {
        this.catalogue = options.catalogue;
        this.storeDir = options.storeDir;
        this.fetch = options.fetch ?? globalThis.fetch;
    }

    listFonts() {
        return this.catalogue.list();
    }

    /**
     * Downloads the requested variants of a catalogue font, converts them and
     * writes them to the store. Returns the written file names.
     */
    async download(fontId: string, variants: string[]): Promise<string[]> {
        const font = await this.catalogue.find(fontId);
        if (!font) {
            throw new HttpError(404, `Unknown font "${fontId}"`);
        }
        const unknown = variants.filter(v => !VARIANT_PATTERN.test(v) || !Object.hasOwn(font.files, v));
        if (unknown.length) {
            throw new HttpError(400, `Unknown variants for ${font.family}: ${unknown.join(', ')}`);
        }

        await mkdir(this.storeDir, { recursive: true });
        const written: string[] = [];
        for (const variant of new Set(variants)) {
            const ttf = await this.fetchFontFile(font.files[variant]);
            let converted: Record<WebFontFormat, Uint8Array>;
            try {
                converted = convertTtf(ttf);
            } catch (error) {
                throw new HttpError(502, `Could not convert ${font.family} ${variant}: ${(error as Error).message}`);
            }
            for (const [format, data] of Object.entries(converted)) {
                const fileName = `${font.id}_${variant}.${format}`;
                await writeFile(this.storePath(fileName), data);
                written.push(fileName);
            }
        }
        return written;
    }

    private async fetchFontFile(fileUrl: string): Promise<Uint8Array> {
        const url = new URL(fileUrl);
        // The API used to return http:// URLs; the CDN serves the same files over https.
        url.protocol = 'https:';
        if (!ALLOWED_FONT_HOSTS.has(url.hostname)) {
            throw new HttpError(502, `Refusing to download font from ${url.hostname}`);
        }
        const response = await this.fetch(url);
        if (!response.ok) {
            throw new HttpError(502, `Font CDN responded with ${response.status} for ${url.pathname}`);
        }
        return new Uint8Array(await response.arrayBuffer());
    }

    private storePath(fileName: string): string {
        const target = path.resolve(this.storeDir, fileName);
        if (path.dirname(target) !== path.resolve(this.storeDir)) {
            throw new HttpError(400, `Invalid file name ${fileName}`);
        }
        return target;
    }
}
