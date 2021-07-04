import { Component, OnInit, OnDestroy, ViewChild, HostListener } from '@angular/core';
import { FontsService } from './fonts.service';
import { WebFont } from '../../../../../dto/font.dto';
import { fromEvent, Subject } from "rxjs";
import { takeUntil, debounceTime, distinctUntilChanged, mergeMap, map, filter } from 'rxjs/operators';
declare let FontFace: any;

@Component({
  selector: 'font-helper-fonts',
  templateUrl: './fonts.component.html',
  styleUrls: ['./fonts.component.scss']
})
export class FontsComponent implements OnInit, OnDestroy {
  @ViewChild('styleContainer', { static: true }) public styleContainer: any;
  @ViewChild('listContainer') public listContainer: any;
  @ViewChild('filterField', { static: true }) public filterField: any;
  originalFontList: WebFont[] = [];
  fontList: WebFont[] = [];
  fontsInView: WebFont[] = [];
  selectedFont: WebFont | null = null;
  selectedStyles: { [variant: string]: boolean } = {};
  startIndex: number = 0;
  endIndex: number = 0;
  rowHeight: number = 38;
  searchTextChanged = new Subject<string>();
  private readonly destroy$ = new Subject();

  @HostListener('document:keydown', ['$event'])
    handleKeyboardEvent(event: KeyboardEvent): void {
      let element = (event.target as Element);
      let classList = element.classList;
      if (!classList.contains('navigate')) { return; }      
      if (event.keyCode === 40) {
        let nextListElement = element.parentElement?.nextSibling;
        if (nextListElement && nextListElement.childNodes.length) {
            (nextListElement.childNodes[0] as HTMLElement).dispatchEvent(new MouseEvent('click'));
            (nextListElement.childNodes[0] as HTMLElement).focus();
            event.preventDefault();
        }
      }
      if (event.keyCode === 38) {
        let prevListElement = element.parentElement?.previousSibling; 
        if (prevListElement && prevListElement.childNodes.length) {
            (prevListElement.childNodes[0] as HTMLElement).dispatchEvent(new MouseEvent('click'));
            (prevListElement.childNodes[0] as HTMLElement).focus();
            event.preventDefault();
        }
      }
    }


  constructor(
    private fontsService: FontsService,
  ) { }

  ngOnInit(): void {
     this.originalFontList = [];
     this.fontList = [];
     this.getFonts();
     fromEvent(this.filterField.nativeElement, 'keyup').pipe(
      // get value
      map((event: any) => {
          return event.target.value;
      })
      ,debounceTime(200)        
      ,distinctUntilChanged()
      ).subscribe((text: string) => {
          this.filterFonts(text);

      });
  }

  handleFontList() {
    if (!this.fontList.length) { return; }
    let scrollTop = this.listContainer.nativeElement.scrollTop;
    let height = this.listContainer.nativeElement.clientHeight;
    this.startIndex = Math.floor(scrollTop / this.rowHeight);
    this.endIndex = Math.ceil((scrollTop + height) / this.rowHeight);
    this.fontsInView = this.fontList.slice(this.startIndex, this.endIndex); 
  }

  filterFonts(text: string) {
    let clone = [...this.originalFontList];
    this.fontList = clone.filter(font => font.family.indexOf(text)!== -1);
    this.listContainer.nativeElement.scrollTop = 0;
    this.handleFontList();
  }

  getFonts(): void {
    this.fontsService.getFonts().pipe(takeUntil(this.destroy$)).subscribe(webfonts => {
      console.log(webfonts.length);
      this.fontList = [...webfonts];
      this.originalFontList = webfonts;
      if (webfonts.length) {
        this.handleFontList();
        this.loadFont(webfonts[0]);
      }
    });
  }

  selectStyle(style: string) {
      this.selectedStyles[style] = !this.selectedStyles[style];
  }

  hasSelected() {
    return Object.values(this.selectedStyles).includes(true);
  }

  getSelectedLength() {
    return Object.values(this.selectedStyles).filter( i => !!i).length;
  }

  selectFontElement(event: any) {
    console.log(event);
    if (event.keyCode === 40) {
      console.log('down');
    }
  }

  loadFont (font: WebFont) {
    this.selectedStyles = {};
    const currentFont = new FontFace( font.family, `url(${font.files[font.defVariant]})`);
    try {
      if ((document as any).fonts.check( `12px ${font.family}`)) {
        this.selectedFont = font;
        font.variants.forEach(variant => {
          this.selectedStyles[variant] = false;
        });
        return;
      }  
    } catch(e) {}
    
    currentFont.load().then((res: any) => {
      (document as any).fonts.add(res);
      this.addRules(font);
      this.selectedFont = font;
      font.variants.forEach(variant => {
        this.selectedStyles[variant] = false;
      });
    }).catch((error: any) => {
      console.log('broken font', error);
    });
  }

  addRules(font: WebFont) {
    let styleSheet = document.createElement('style');
    const styleRules = `.${font.id} {font-family: '${font.family}';}`;
    styleSheet.type = "text/css"
    styleSheet.innerText =  styleRules;
    this.styleContainer.nativeElement.appendChild(styleSheet);
  }

  setStyles(variantName: string) :  { [klass: string]: any; } {
    const styles: { [klass: string]: any; } = {};
    const fontWeight = variantName.match(/(\d+)/);
    if (fontWeight) {
      styles['font-weight'] = fontWeight[0];
    }
    if (variantName.indexOf('italic') !== -1) {
      styles['font-style'] = 'italic';
    }
    return styles;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  downloadSelected() {
    this.fontsService.downloadSelected(this.selectedFont, this.selectedStyles).subscribe(() => {});
  }

  onResize(event: any) {
    this.handleFontList();
  }
}
