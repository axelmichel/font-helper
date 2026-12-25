import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { FontsService } from './fonts/fonts.service.ts';
import { GoogleFontsCatalogue } from './fonts/google-fonts.catalogue.ts';
import { logger } from './logger.ts';

const config = loadConfig();

if (!config.googleApiKey) {
    logger.warn('GOOGLE_API_KEY is not set; /fonts and /download will respond with 503. See server/.env.example.');
}

const catalogue = new GoogleFontsCatalogue({ apiKey: config.googleApiKey, ttlMs: config.catalogueTtlMs });
const fontsService = new FontsService({ catalogue, storeDir: config.fontStoreDir });
const app = createApp({ fontsService, corsOrigins: config.corsOrigins });

app.listen(config.port, config.host, error => {
    if (error) {
        throw error;
    }
    logger.info(`Server running at http://${config.host}:${config.port}, storing fonts in ${config.fontStoreDir}`);
});
