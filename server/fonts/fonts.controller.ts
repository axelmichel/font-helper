import express from 'express';
import debug from 'debug';

import FontsService  from './fonts.service';
import cacheManager from 'cache-manager';

const memoryCache = cacheManager.caching({store: 'memory', max: 100, ttl: 60/*seconds*/});


const log: debug.IDebugger = debug('app:fonts-controller');

class FontsController {

    async listFonts(req: express.Request, res: express.Response) {
        const availableFonts = await memoryCache.wrap('fonts.listFonts', () => { return FontsService.getAll(); });
        res.status(200).send(availableFonts);
    }

    async downloadFont(req: express.Request, res: express.Response) {
       const downloadedList = await FontsService.downloadFont(req.body.font, req.body.styles);
       res.status(200).send({files: downloadedList});
    }

}

export default new FontsController();