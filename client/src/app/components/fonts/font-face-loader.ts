import { DOCUMENT, inject, Injectable } from '@angular/core';
import type { WebFont } from '@dto/font.dto';
import { parseVariant, previewFamily } from './font-variant';

/** Loads every variant of a font into the page via the CSS Font Loading API, once per font. */
@Injectable({ providedIn: 'root' })
export class FontFaceLoader {
  private readonly document = inject(DOCUMENT);
  private readonly loading = new Map<string, Promise<void>>();

  load(font: WebFont): Promise<void> {
    let pending = this.loading.get(font.id);
    if (!pending) {
      pending = this.loadVariants(font);
      this.loading.set(font.id, pending);
    }
    return pending;
  }

  private async loadVariants(font: WebFont): Promise<void> {
    const results = await Promise.allSettled(
      font.variants
        .filter(variant => font.files[variant])
        .map(async variant => {
          const { weight, style } = parseVariant(variant);
          const url = font.files[variant].replace(/^http:/, 'https:');
          const face = new FontFace(previewFamily(font), `url("${url}")`, { weight: String(weight), style });
          this.document.fonts.add(await face.load());
        }),
    );
    const failed = results.filter(r => r.status === 'rejected');
    if (failed.length) {
      // Let a later selection retry.
      this.loading.delete(font.id);
      console.warn(`Could not load ${failed.length} variant(s) of ${font.family}`, failed);
    }
  }
}
