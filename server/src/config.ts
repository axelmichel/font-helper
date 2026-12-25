import path from 'node:path';

export interface Config {
    port: number;
    host: string;
    corsOrigins: string[];
    googleApiKey: string | undefined;
    fontStoreDir: string;
    /** How long the Google font catalogue is cached in memory (ms). */
    catalogueTtlMs: number;
}

const repoRoot = path.resolve(import.meta.dirname, '../..');

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
    return {
        port: Number(env.PORT ?? 3000),
        // Local tool: bind to loopback unless explicitly told otherwise.
        host: env.HOST ?? '127.0.0.1',
        corsOrigins: (env.CORS_ORIGIN ?? 'http://localhost:4200,http://127.0.0.1:4200').split(',').map(o => o.trim()),
        googleApiKey: env.GOOGLE_API_KEY || undefined,
        fontStoreDir: path.resolve(env.FONT_STORE_DIR ?? path.join(repoRoot, 'store/fonts')),
        catalogueTtlMs: 60 * 60 * 1000,
    };
}
