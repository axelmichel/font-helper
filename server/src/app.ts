import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import type { ApiError } from '../../dto/font.dto.ts';
import { HttpError } from './errors.ts';
import { fontsRouter } from './fonts/fonts.routes.ts';
import type { FontsService } from './fonts/fonts.service.ts';
import { logger } from './logger.ts';

export interface AppDependencies {
    fontsService: FontsService;
    corsOrigins: string[];
}

function sendError(res: express.Response, status: number, message: string) {
    const body: ApiError = { error: { status, message } };
    res.status(status).json(body);
}

export function createApp({ fontsService, corsOrigins }: AppDependencies): express.Express {
    const app = express();

    app.disable('x-powered-by');
    app.use(cors({ origin: corsOrigins }));
    app.use(express.json());
    app.use((req, res, next) => {
        const started = performance.now();
        res.on('finish', () => {
            logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${Math.round(performance.now() - started)}ms`);
        });
        next();
    });

    app.get('/', (_req, res) => {
        res.type('text').send('Font-Helper API is running');
    });
    app.use(fontsRouter(fontsService));

    app.use((_req, res) => sendError(res, 404, 'Not found'));

    const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
        // HttpErrors are ours; body-parser and friends set `status` on client errors.
        const status = err instanceof HttpError ? err.status : Number(err?.status) || 500;
        if (err instanceof HttpError && status >= 500) {
            logger.warn(err.message);
        } else if (status >= 500) {
            logger.error(err instanceof Error ? (err.stack ?? err.message) : String(err));
        }
        const expose = err instanceof HttpError || status < 500;
        sendError(res, status, expose ? err.message : 'Internal server error');
    };
    app.use(errorHandler);

    return app;
}
