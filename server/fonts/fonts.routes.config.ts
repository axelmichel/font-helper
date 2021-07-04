import {CommonRoutesConfig} from '../common/common.routes.config';
import express from 'express';

import FontsController from './fonts.controller';

export class FontsRoutes extends CommonRoutesConfig {
    constructor(app: express.Application) {
        super(app, 'FontsRoutes');
    }

    configureRoutes() {
        this.app.route(`/fonts`)
            .get(FontsController.listFonts);
        
        this.app.route(`/download`)
            .post(FontsController.downloadFont);
        
        return this.app;
    }

}