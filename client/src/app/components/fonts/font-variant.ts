import type { WebFont } from '@dto/font.dto';

export interface VariantStyle {
  weight: number;
  style: 'normal' | 'italic';
}

/** Formats the server stores, most efficient first: browsers use the first one they support. */
export const FONT_FORMATS = [
  { extension: 'woff2', format: 'woff2' },
  { extension: 'woff', format: 'woff' },
  { extension: 'ttf', format: 'truetype' },
] as const;

/** Parses a Google Fonts variant such as `regular`, `italic`, `700` or `700italic`. */
export function parseVariant(variant: string): VariantStyle {
  const weight = variant.match(/\d+/);
  return {
    weight: weight ? Number(weight[0]) : 400,
    style: variant.includes('italic') ? 'italic' : 'normal',
  };
}

/** Family name used for in-browser previews, namespaced so a locally installed copy is never used instead. */
export function previewFamily(font: WebFont): string {
  return `fh-preview-${font.id}`;
}

export function fileBaseName(font: WebFont, variant: string): string {
  return `${font.id}_${variant}`;
}
