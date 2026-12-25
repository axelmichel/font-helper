import type { WebFont } from '@dto/font.dto';

/** Made-up catalogue entries for tests. */
export function webFont(family: string, overrides: Partial<WebFont> = {}): WebFont {
  const id = family.replace(/[^A-Za-z0-9]+/g, '_');
  return {
    kind: 'webfonts#webfont',
    family,
    id,
    category: 'sans-serif',
    subsets: ['latin'],
    variants: ['regular', '700', 'italic'],
    version: 'v1',
    lastModified: '2026-01-01',
    defSubset: 'latin',
    defVariant: 'regular',
    files: {
      regular: `https://fonts.gstatic.com/s/${id}/regular.ttf`,
      '700': `https://fonts.gstatic.com/s/${id}/700.ttf`,
      italic: `https://fonts.gstatic.com/s/${id}/italic.ttf`,
    },
    ...overrides,
  };
}
