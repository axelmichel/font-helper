import {CommonRoutesConfig} from '../common/common.routes.config';
import express from 'express';

export class FontsRoutes extends CommonRoutesConfig {
    constructor(app: express.Application) {
        super(app, 'FontsRoutes');
    }

    configureRoutes() {
        this.app.route(`/fonts`)
            .get((req: express.Request, res: express.Response) => {
                res.status(200).send(`All available fonts requested`);
            });
         
        
        return this.app;
    }

}