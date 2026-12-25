import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { DownloadRequest, DownloadResponse, WebFont } from '@dto/font.dto';
import { Observable, of, Subject, throwError } from 'rxjs';
import { webFont } from '../../testing/fonts';
import { FontFaceLoader } from './font-face-loader';
import { FontsComponent } from './fonts.component';
import { FontsService } from './fonts.service';

describe('FontsComponent', () => {
  const fonts = [webFont('Alpha Sans'), webFont('Beta Serif'), webFont('Gamma Mono')];
  let fixture: ComponentFixture<FontsComponent>;
  let component: FontsComponent;
  let element: HTMLElement;
  let fontsService: { getFonts: ReturnType<typeof vi.fn>; download: ReturnType<typeof vi.fn> };
  let fontLoader: { load: ReturnType<typeof vi.fn> };

  async function render(getFonts: Observable<WebFont[]> = of(fonts)) {
    fontsService = { getFonts: vi.fn(() => getFonts), download: vi.fn() };
    fontLoader = { load: vi.fn(async () => {}) };
    TestBed.configureTestingModule({
      imports: [FontsComponent],
      providers: [
        { provide: FontsService, useValue: fontsService },
        { provide: FontFaceLoader, useValue: fontLoader },
      ],
    });
    fixture = TestBed.createComponent(FontsComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    // jsdom does not lay out; pretend the list is 10 rows high.
    Object.defineProperty(component.listContainer().nativeElement, 'clientHeight', { value: 380 });
    await fixture.whenStable();
  }

  function listedFamilies() {
    return [...element.querySelectorAll('.available-fonts li span')].map(e => e.textContent);
  }

  function click(selector: string, index = 0) {
    (element.querySelectorAll(selector)[index] as HTMLElement).click();
    return fixture.whenStable();
  }

  it('lists fonts and selects the first one', async () => {
    await render();
    expect(listedFamilies()).toEqual(['Alpha Sans', 'Beta Serif', 'Gamma Mono']);
    expect(element.querySelector('h1')?.textContent).toContain('Alpha Sans');
    expect(fontLoader.load).toHaveBeenCalledWith(fonts[0]);
  });

  it('only renders the rows in view', async () => {
    const many = Array.from({ length: 100 }, (_, i) => webFont(`Font ${i}`));
    await render(of(many));
    expect(listedFamilies().length).toBeLessThan(15);
    expect(element.querySelector<HTMLElement>('.list-filler')?.style.height).toBe('3800px');
  });

  it('filters case-insensitively', async () => {
    await render();
    const input = element.querySelector('input')!;
    input.value = 'serif';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(listedFamilies()).toEqual(['Beta Serif']);
    expect(element.querySelector('.toolbar')?.textContent).toContain('Font Families: 1');
  });

  it('shows a load error', async () => {
    await render(throwError(() => new HttpErrorResponse({ status: 0 })));
    expect(element.querySelector('.list-error')?.textContent).toContain('Cannot reach');
  });

  it('moves the selection with the arrow keys', async () => {
    await render();
    const list = component.listContainer().nativeElement;
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await fixture.whenStable();
    expect(component.selectedFont()?.family).toBe('Beta Serif');
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    await fixture.whenStable();
    expect(component.selectedFont()?.family).toBe('Alpha Sans');
  });

  it('previews each variant with its weight and style', async () => {
    await render();
    const previews = [...element.querySelectorAll<HTMLElement>('.preview')];
    expect(previews.map(p => [p.style.fontWeight, p.style.fontStyle])).toEqual([
      ['400', 'normal'],
      ['700', 'normal'],
      ['400', 'italic'],
    ]);
    expect(previews[0].style.fontFamily).toContain('fh-preview-Alpha_Sans');
  });

  it('shows the CSS for selected variants, woff2 first', async () => {
    await render();
    expect(element.querySelector('.code-preview')).toBeNull();
    await click('.font-variants button', 1);
    // Spacing comes from CSS margins, so compare without whitespace.
    const css = element.querySelector('.code-preview')?.textContent?.replace(/\s+/g, '');
    expect(css).toContain('@font-face{font-family:"AlphaSans";');
    expect(css).toMatch(/Alpha_Sans_700\.woff2.*Alpha_Sans_700\.woff".*Alpha_Sans_700\.ttf"\)format\("truetype"\);/);
    expect(css).toContain('font-weight:700;');
    expect(css).toContain('font-display:swap;}');
  });

  it('downloads the selected variants and reports the result', async () => {
    await render();
    const response = new Subject<DownloadResponse>();
    fontsService.download.mockReturnValue(response);
    await click('.font-variants button', 2);
    await click('.font-variants button', 0);
    await click('button.download');

    expect(fontsService.download).toHaveBeenCalledWith({ fontId: 'Alpha_Sans', variants: ['regular', 'italic'] } satisfies DownloadRequest);
    expect(element.querySelector<HTMLButtonElement>('button.download')?.disabled).toBe(true);

    response.next({ files: ['a.ttf', 'a.woff', 'a.woff2'] });
    await fixture.whenStable();
    expect(element.querySelector('.download-status')?.textContent).toContain('Stored 3 files');
  });

  it('reports download errors', async () => {
    await render();
    fontsService.download.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 404, error: { error: { status: 404, message: 'Unknown font' } } })),
    );
    await click('.font-variants button');
    await click('button.download');
    expect(element.querySelector('.download-status.error')?.textContent).toContain('Unknown font');
  });

  it('clears the selection when another font is chosen', async () => {
    await render();
    await click('.font-variants button');
    expect(component.selectedList()).toEqual(['regular']);
    await click('.available-fonts button', 1);
    expect(component.selectedFont()?.family).toBe('Beta Serif');
    expect(component.selectedList()).toEqual([]);
  });
});
