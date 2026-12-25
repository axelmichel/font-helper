import { Router } from 'express';
import type { DownloadRequest, DownloadResponse } from '../../../dto/font.dto.ts';
import { HttpError } from '../errors.ts';
import type { FontsService } from './fonts.service.ts';

const MAX_VARIANTS = 50;

export function parseDownloadRequest(body: unknown): DownloadRequest {
    const { fontId, variants } = (body ?? {}) as Partial<DownloadRequest>;
    if (typeof fontId !== 'string' || !fontId) {
        throw new HttpError(400, '"fontId" must be a non-empty string');
    }
    if (
        !Array.isArray(variants) ||
        !variants.length ||
        variants.length > MAX_VARIANTS ||
        !variants.every(v => typeof v === 'string')
    ) {
        throw new HttpError(400, `"variants" must be a list of 1-${MAX_VARIANTS} strings`);
    }
    return { fontId, variants };
}

export function fontsRouter(service: FontsService): Router {
    const router = Router();

    router.get('/fonts', async (_req, res) => {
        res.json(await service.listFonts());
    });

    router.post('/download', async (req, res) => {
        const { fontId, variants } = parseDownloadRequest(req.body);
        const response: DownloadResponse = { files: await service.download(fontId, variants) };
        res.json(response);
    });

    return router;
}
