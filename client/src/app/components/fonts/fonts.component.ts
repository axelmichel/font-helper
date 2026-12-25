import { KeyValuePipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { WebFont } from '@dto/font.dto';
import { FontFaceLoader } from './font-face-loader';
import { fileBaseName, FONT_FORMATS, parseVariant, previewFamily } from './font-variant';
import { apiErrorMessage, FontsService } from './fonts.service';

export type DownloadState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'done'; files: string[] }
  | { status: 'error'; message: string };

@Component({
  selector: 'font-helper-fonts',
  imports: [KeyValuePipe],
  templateUrl: './fonts.component.html',
  styleUrls: ['./fonts.component.scss'],
  host: {
    '(window:resize)': 'measureViewport()',
  },
})
export class FontsComponent {
  private readonly fontsService = inject(FontsService);
  private readonly fontLoader = inject(FontFaceLoader);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  readonly listContainer = viewChild.required<ElementRef<HTMLElement>>('listContainer');

  readonly rowHeight = 38;
  readonly formats = FONT_FORMATS;
  readonly fileBaseName = fileBaseName;
  readonly previewFamily = previewFamily;

  readonly fonts = signal<WebFont[]>([]);
  readonly loadError = signal<string | null>(null);
  readonly filterText = signal('');
  readonly selectedFont = signal<WebFont | null>(null);
  readonly selectedVariants = signal<ReadonlySet<string>>(new Set());
  readonly downloadState = signal<DownloadState>({ status: 'idle' });

  private readonly scrollTop = signal(0);
  private readonly viewportHeight = signal(0);

  readonly filteredFonts = computed(() => {
    const text = this.filterText().trim().toLowerCase();
    return text ? this.fonts().filter(font => font.family.toLowerCase().includes(text)) : this.fonts();
  });

  /** Index of the first rendered row; only the visible slice of the list is rendered. */
  readonly startIndex = computed(() => Math.floor(this.scrollTop() / this.rowHeight));
  readonly fontsInView = computed(() => {
    const end = Math.ceil((this.scrollTop() + this.viewportHeight()) / this.rowHeight) + 1;
    return this.filteredFonts().slice(this.startIndex(), end);
  });

  /** Selected variants in the order the font defines them. */
  readonly selectedList = computed(() => {
    const selected = this.selectedVariants();
    return this.selectedFont()?.variants.filter(variant => selected.has(variant)) ?? [];
  });

  constructor() {
    afterNextRender(() => this.measureViewport());

    this.fontsService
      .getFonts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: fonts => {
          this.fonts.set(fonts);
          if (fonts.length) {
            this.selectFont(fonts[0]);
          }
        },
        error: error => this.loadError.set(apiErrorMessage(error)),
      });
  }

  measureViewport(): void {
    this.viewportHeight.set(this.listContainer().nativeElement.clientHeight);
  }

  onScroll(): void {
    this.scrollTop.set(this.listContainer().nativeElement.scrollTop);
  }

  onFilter(text: string): void {
    this.filterText.set(text);
    this.scrollTo(0);
  }

  selectFont(font: WebFont): void {
    if (this.selectedFont()?.id === font.id) {
      return;
    }
    this.selectedFont.set(font);
    this.selectedVariants.set(new Set());
    this.downloadState.set({ status: 'idle' });
    void this.fontLoader.load(font);
  }

  toggleVariant(variant: string): void {
    const next = new Set(this.selectedVariants());
    if (!next.delete(variant)) {
      next.add(variant);
    }
    this.selectedVariants.set(next);
    this.downloadState.set({ status: 'idle' });
  }

  variantStyles(variant: string): VariantStyleBinding {
    const { weight, style } = parseVariant(variant);
    return { 'font-weight': String(weight), 'font-style': style };
  }

  /** Arrow keys move the selection through the (filtered) list. */
  onListKeydown(event: KeyboardEvent): void {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step) {
      return;
    }
    event.preventDefault();
    const fonts = this.filteredFonts();
    const current = fonts.findIndex(font => font.id === this.selectedFont()?.id);
    const index = Math.min(Math.max(current + step, 0), fonts.length - 1);
    if (index < 0 || index === current) {
      return;
    }
    this.selectFont(fonts[index]);
    this.scrollIntoView(index);
    afterNextRender(
      () => this.listContainer().nativeElement.querySelector<HTMLElement>(`[data-index="${index}"]`)?.focus(),
      { injector: this.injector },
    );
  }

  downloadSelected(): void {
    const font = this.selectedFont();
    const variants = this.selectedList();
    if (!font || !variants.length) {
      return;
    }
    this.downloadState.set({ status: 'pending' });
    this.fontsService
      .download({ fontId: font.id, variants })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ files }) => this.downloadState.set({ status: 'done', files }),
        error: error => this.downloadState.set({ status: 'error', message: apiErrorMessage(error) }),
      });
  }

  private scrollIntoView(index: number): void {
    const top = index * this.rowHeight;
    const bottom = top + this.rowHeight;
    const height = this.viewportHeight();
    if (top < this.scrollTop()) {
      this.scrollTo(top);
    } else if (bottom > this.scrollTop() + height) {
      this.scrollTo(bottom - height);
    }
  }

  private scrollTo(top: number): void {
    this.listContainer().nativeElement.scrollTop = top;
    this.scrollTop.set(top);
  }
}

type VariantStyleBinding = Record<'font-weight' | 'font-style', string>;
