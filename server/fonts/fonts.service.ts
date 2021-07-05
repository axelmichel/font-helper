import * as https from 'https';
import * as http from 'http';
import debug from 'debug';
import * as dotenv from "dotenv";
import { WebFontFamily, WebFont } from '../../dto/font.dto';
import * as fs from 'fs';
import Fontmin from 'fontmin';

dotenv.config();

class FontsService  {
    
    fontList: WebFont[] = [];
    pushedFonts: string[] = [];

    async getAll() {
        return new Promise(async (resolve, reject) => {
            await this.getGoogleFontsList();
            resolve(this.fontList);            
        });      
    };

    async downloadFont(font: WebFont, selectedStyles: any) {
        return new Promise( async (resolve, reject) => {
           const toDownload = Object.values(font.files);
           const identifier = Object.keys(font.files);
           const basePath = '../store/fonts';
           const fetchedFiles = [];

           if (!fs.existsSync(basePath)) {
            fs.mkdirSync(basePath, { recursive: true });   
           }
           for(let i = 0; i < toDownload.length; i++) {
                const fileUrl = toDownload[i];
                const styleId = identifier[i];
                if (selectedStyles[styleId]) {
                    const destination = basePath + '/' +[font.id, styleId].join('_') + '.ttf';
                    const downloaded = await this.downloadUrl(fileUrl, destination);
                    fetchedFiles.push(downloaded);
                    try {
                        const variants = this.convertTTF(downloaded, basePath);
                        fetchedFiles.push(...variants);
                    } catch(error) {
                        reject(error);
                    }          
                }
           }
           resolve(fetchedFiles);
        });
    }

    convertTTF(filePath: any, dest: string) {
        const converter = new Fontmin()
            .src(filePath)
            .dest(dest)
            .use(Fontmin.ttf2eot())
            .use(Fontmin.ttf2woff())
            .use(Fontmin.ttf2woff2())
            .use(Fontmin.ttf2svg());
        
       converter.run((err, files) => {
            if (err) {throw err;}
        });

        return [
            filePath.replace('.ttf', '.eot'),
            filePath.replace('.ttf', '.svg'),
            filePath.replace('.ttf', '.woff'),
            filePath.replace('.ttf', '.woff2'),
        ];
    }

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
                        const identifier = this.slug(font.family);
                        const webfont = {...font, ...{
                            id: identifier,
                            defSubset: font.subsets.includes('latin') ? 'latin' : font.subsets[0],
                            defVariant: font.variants.includes('regular') ? 'regular' : font.variants[0]
                        }};
                        
                        if (!this.pushedFonts.includes(identifier)) {
                            this.fontList.push(webfont);
                            this.pushedFonts.push(identifier);
                        }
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

    async downloadUrl(url: string, dest: string) {
        return new Promise((resolve, reject) => {
            const request = http.get(url, response => {
                if (response.statusCode === 200) {
                const file = fs.createWriteStream(dest, { flags: 'w' });
                file.on('finish', () => resolve(dest));
                file.on('error', err => {
                    file.close();
                    fs.unlink(dest, () => reject(err.message));
                });
                response.pipe(file);
                }  else {
                reject(`Server responded with ${response.statusCode}: ${response.statusMessage}`);
                }
            });
        
            request.on('error', err => {
                reject(err.message);
            });
        
        });
      }
}

export default new FontsService();