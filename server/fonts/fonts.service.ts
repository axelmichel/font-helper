import * as https from 'https';
import debug from 'debug';
import * as dotenv from "dotenv";
import { WebFontFamily, WebFont } from '../../dto/font.dto';

dotenv.config();

class FontsService  {
    
    fontList: WebFont[] = [];

    async getAll() {
        return new Promise(async (resolve, reject) => {
            await this.getGoogleFontsList();
            resolve(this.fontList);            
        });      
    };

    
    async getGoogleFontsList() {
        return new Promise((resolve, reject) => {
            const req = https.request({
                hostname: "www.googleapis.com",
                method: 'GET',
                port: 443,
                path: '/webfonts/v1/webfonts?sort=popularity&key=' + process.env.GOOGLE_API_KEY,
                headers: {
                    'Accept': 'application/json',
                }
            }, (res) => {
                let output = '';
                res.setEncoding('utf8');
                res.on('data', (chunk) => {
                  output += chunk;
                });
                res.on('end', () => {
                    const googleAPIFontItems = JSON.parse(output).items;
                    googleAPIFontItems.forEach((font: WebFontFamily) => {
                        const webfont = {...font, ...{
                            id: this.slug(font.family),
                            defSubset: font.subsets.includes('latin') ? 'latin' : font.subsets[0],
                            defVariant: font.variants.includes('regular') ? 'regular' : font.variants[0]
                        }};

                        this.fontList.push(webfont);
                    }); 
                    resolve(true);
                    
                });
            });
    
            req.on('error', function(e) {
                debug(e.message);
                reject(e.message);
            });
            
            req.end();
             
        });
       
    }

    private slug(string: string) {
        return string.replace(/\s/g, '_');
    }
}

export default new FontsService();