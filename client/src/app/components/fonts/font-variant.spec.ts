import { webFont } from '../../testing/fonts';
import { fileBaseName, FONT_FORMATS, parseVariant, previewFamily } from './font-variant';

describe('parseVariant', () => {
  it.each([
    ['regular', 400, 'normal'],
    ['italic', 400, 'italic'],
    ['700', 700, 'normal'],
    ['100italic', 100, 'italic'],
  ])('parses %s', (variant, weight, style) => {
    expect(parseVariant(variant)).toEqual({ weight, style });
  });
});

describe('font helpers', () => {
  it('namespaces the preview family', () => {
    expect(previewFamily(webFont('Test Sans'))).toBe('fh-preview-Test_Sans');
  });

  it('builds file names like the server', () => {
    expect(fileBaseName(webFont('Test Sans'), '700italic')).toBe('Test_Sans_700italic');
  });

  it('lists woff2 first so browsers prefer it', () => {
    expect(FONT_FORMATS.map(f => f.format)).toEqual(['woff2', 'woff', 'truetype']);
  });
});
