import { Component, OnInit,ViewChild } from '@angular/core';
import { FontsService } from './fonts.service';
import { WebFont } from '../../../../../dto/font.dto';

declare let FontFace: any;

@Component({
  selector: 'font-helper-fonts',
  templateUrl: './fonts.component.html',
  styleUrls: ['./fonts.component.scss']
})
export class FontsComponent implements OnInit {
  @ViewChild('styleContainer', { static: true }) public styleContainer: any;
  fontList: WebFont[] = [];
  selectedFont: WebFont | null = null;
  fontStyle = 'WU';


  constructor(
    private fontsService: FontsService,
  ) { }

  ngOnInit(): void {
     this.getFonts();
  }

  getFonts(): void {
    this.fontsService.getFonts().subscribe(webfonts => this.fontList = webfonts);
  }

  loadFont (font: WebFont) {
    const currentFont = new FontFace( font.family, `url(${font.files[font.defVariant]})`);
    if ((document as any).fonts.check( `12px ${font.family}`)) {
      this.selectedFont = font;
      return;
    }
    currentFont.load().then((res: any) => {
      console.log('loaded font!', res);
      (document as any).fonts.add(res);
      this.addRules(font);
      this.selectedFont = font;
    }).catch((error: any) => {
      console.log(error);
    });
  }

  addRules(font: WebFont) {
    let styleSheet = document.createElement('style');
    const styleRules = `.${font.id} {font-family: '${font.family}';}`;
    styleSheet.type = "text/css"
    styleSheet.innerText =  styleRules;
    this.styleContainer.nativeElement.appendChild(styleSheet);
  }
}
