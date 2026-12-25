import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { HttpError } from '../src/errors.ts';
import type { FontsService } from '../src/fonts/fonts.service.ts';
import { toWebFont } from '../src/fonts/google-fonts.catalogue.ts';
import { family } from './fixtures.ts';

vi.mock('../src/logger.ts', () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

function app(overrides: Partial<FontsService> = {}) {
    const fontsService = {
        listFonts: vi.fn(async () => [toWebFont(family())]),
        download: vi.fn(async () => ['Test_Sans_regular.woff2']),
        ...overrides,
    } as unknown as FontsService;
    return { fontsService, app: createApp({ fontsService, corsOrigins: ['http://localhost:4200'] }) };
}

describe('HTTP API', () => {
    it('GET / reports that the server is running', async () => {
        const res = await request(app().app).get('/');
        expect(res.status).toBe(200);
        expect(res.text).toContain('running');
    });

    it('GET /fonts returns the catalogue', async () => {
        const res = await request(app().app).get('/fonts');
        expect(res.status).toBe(200);
        expect(res.body[0]).toMatchObject({ id: 'Test_Sans', family: 'Test Sans' });
    });

    it('allows only the configured CORS origin', async () => {
        const res = await request(app().app).get('/fonts').set('Origin', 'http://localhost:4200');
        expect(res.headers['access-control-allow-origin']).toBe('http://localhost:4200');
        const other = await request(app().app).get('/fonts').set('Origin', 'https://evil.example');
        expect(other.headers['access-control-allow-origin']).toBeUndefined();
    });

    it('POST /download passes font id and variants to the service', async () => {
        const { app: server, fontsService } = app();
        const res = await request(server).post('/download').send({ fontId: 'Test_Sans', variants: ['regular'] });
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ files: ['Test_Sans_regular.woff2'] });
        expect(fontsService.download).toHaveBeenCalledWith('Test_Sans', ['regular']);
    });

    it.each([
        [{}],
        [{ fontId: 'Test_Sans' }],
        [{ fontId: 'Test_Sans', variants: [] }],
        [{ fontId: 'Test_Sans', variants: [1] }],
        [{ fontId: '', variants: ['regular'] }],
    ])('POST /download rejects invalid body %j with 400', async body => {
        const { app: server, fontsService } = app();
        const res = await request(server).post('/download').send(body);
        expect(res.status).toBe(400);
        expect(res.body.error.status).toBe(400);
        expect(fontsService.download).not.toHaveBeenCalled();
    });

    it('rejects malformed JSON with 400', async () => {
        const res = await request(app().app).post('/download').set('content-type', 'application/json').send('{bad');
        expect(res.status).toBe(400);
    });

    it('forwards HttpErrors from async handlers with their status', async () => {
        const res = await request(app({ listFonts: vi.fn(async () => { throw new HttpError(503, 'no key'); }) }).app).get('/fonts');
        expect(res.status).toBe(503);
        expect(res.body).toEqual({ error: { status: 503, message: 'no key' } });
    });

    it('hides details of unexpected errors', async () => {
        const res = await request(app({ listFonts: vi.fn(async () => { throw new Error('secret path /x/y'); }) }).app).get('/fonts');
        expect(res.status).toBe(500);
        expect(res.body.error.message).toBe('Internal server error');
    });

    it('responds to unknown routes with a real 404', async () => {
        const res = await request(app().app).get('/nope');
        expect(res.status).toBe(404);
        expect(res.body.error.status).toBe(404);
    });
});
