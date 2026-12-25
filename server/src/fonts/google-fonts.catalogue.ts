import type { WebFont, WebFontFamily } from '../../../dto/font.dto.ts';
import { HttpError } from '../errors.ts';

const GOOGLE_FONTS_API = 'https://www.googleapis.com/webfonts/v1/webfonts';

export interface FontCatalogue {
    list(): Promise<WebFont[]>;
    find(id: string): Promise<WebFont | undefined>;
}

export interface GoogleFontsCatalogueOptions {
    apiKey: string | undefined;
    ttlMs: number;
    fetch?: typeof fetch;
    now?: () => number;
}

/** Turns a family name into an id that is safe to use in file names and CSS. */
export function fontId(family: string): string {
    return family.trim().replace(/[^A-Za-z0-9]+/g, '_');
}

export function toWebFont(font: WebFontFamily): WebFont {
    return {
        ...font,
        id: fontId(font.family),
        defSubset: font.subsets.includes('latin') ? 'latin' : font.subsets[0],
        defVariant: font.variants.includes('regular') ? 'regular' : font.variants[0],
    };
}

/**
 * Fetches the Google Fonts catalogue and keeps it in memory for `ttlMs`.
 * Concurrent callers share one in-flight request; a failed request is not cached.
 */
export class GoogleFontsCatalogue implements FontCatalogue {
    private readonly options: Required<GoogleFontsCatalogueOptions>;
    private cached: { expiresAt: number; fonts: Map<string, WebFont> } | undefined;
    private inFlight: Promise<Map<string, WebFont>> | undefined;

    constructor(options: GoogleFontsCatalogueOptions) {
        this.options = { fetch: globalThis.fetch, now: Date.now, ...options };
    }

    async list(): Promise<WebFont[]> {
        return [...(await this.load()).values()];
    }

    async find(id: string): Promise<WebFont | undefined> {
        return (await this.load()).get(id);
    }

    private async load(): Promise<Map<string, WebFont>> {
        if (this.cached && this.cached.expiresAt > this.options.now()) {
            return this.cached.fonts;
        }
        this.inFlight ??= this.fetchCatalogue()
            .then(fonts => {
                this.cached = { fonts, expiresAt: this.options.now() + this.options.ttlMs };
                return fonts;
            })
            .finally(() => {
                this.inFlight = undefined;
            });
        return this.inFlight;
    }

    private async fetchCatalogue(): Promise<Map<string, WebFont>> {
        if (!this.options.apiKey) {
            throw new HttpError(503, 'GOOGLE_API_KEY is not configured on the server');
        }
        const url = new URL(GOOGLE_FONTS_API);
        url.searchParams.set('sort', 'popularity');
        url.searchParams.set('key', this.options.apiKey);

        const response = await this.options.fetch(url, { headers: { Accept: 'application/json' } });
        if (!response.ok) {
            throw new HttpError(502, `Google Fonts API responded with ${response.status}`);
        }
        const body = (await response.json()) as { items?: WebFontFamily[] };
        if (!Array.isArray(body.items)) {
            throw new HttpError(502, 'Google Fonts API returned an unexpected payload');
        }

        const fonts = new Map<string, WebFont>();
        for (const family of body.items) {
            const font = toWebFont(family);
            if (!fonts.has(font.id)) {
                fonts.set(font.id, font);
            }
        }
        return fonts;
    }
}
