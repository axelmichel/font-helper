import express from 'express';
import debug from 'debug';

import FontsService  from './fonts.service';


const log: debug.IDebugger = debug('app:fonts-controller');

class FontsController {

    async listFonts(req: express.Request, res: express.Response) {
        const availableFonts = await FontsService.getAll();
        res.status(200).send(availableFonts);
    }

}

export default new FontsController();