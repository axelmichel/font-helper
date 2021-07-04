import express from 'express';
import debug from 'debug';

import FontsService  from './fonts.service';


const log: debug.IDebugger = debug('app:fonts-controller');

class FontsController {

    async listFonts(req: express.Request, res: express.Response) {
        console.log("I AM HERE");
        const availableFonts = await FontsService.getAll();
        res.status(200).send(availableFonts);
    }

    async downloadFont(req: express.Request, res: express.Response) {
       const downloadedList = await FontsService.downloadFont(req.body.font, req.body.styles);
       res.status(200).send({files: downloadedList});
    }

}

export default new FontsController();