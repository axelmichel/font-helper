import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { webFont } from '../../testing/fonts';
import { FontFaceLoader } from './font-face-loader';

class FakeFontFace {
  static created: FakeFontFace[] = [];
  static failing = new Set<string>();

  constructor(
    readonly family: string,
    readonly source: string,
    readonly descriptors: FontFaceDescriptors,
  ) {
    FakeFontFace.created.push(this);
  }

  load() {
    return FakeFontFace.failing.has(this.source) ? Promise.reject(new Error('broken')) : Promise.resolve(this);
  }
}

describe('FontFaceLoader', () => {
  let loader: FontFaceLoader;
  let added: unknown[];

  beforeEach(() => {
    FakeFontFace.created = [];
    FakeFontFace.failing.clear();
    added = [];
    vi.stubGlobal('FontFace', FakeFontFace);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const document = { fonts: { add: (face: unknown) => added.push(face) } };
    TestBed.configureTestingModule({ providers: [{ provide: DOCUMENT, useValue: document }] });
    loader = TestBed.inject(FontFaceLoader);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('registers every variant under the namespaced preview family', async () => {
    await loader.load(webFont('Test Sans'));
    expect(added).toHaveLength(3);
    expect(FakeFontFace.created.map(f => [f.family, f.descriptors])).toEqual([
      ['fh-preview-Test_Sans', { weight: '400', style: 'normal' }],
      ['fh-preview-Test_Sans', { weight: '700', style: 'normal' }],
      ['fh-preview-Test_Sans', { weight: '400', style: 'italic' }],
    ]);
  });

  it('upgrades http urls to https', async () => {
    await loader.load(webFont('Test Sans', { variants: ['regular'], files: { regular: 'http://fonts.gstatic.com/x.ttf' } }));
    expect(FakeFontFace.created[0].source).toBe('url("https://fonts.gstatic.com/x.ttf")');
  });

  it('loads each font only once', async () => {
    const font = webFont('Test Sans');
    await Promise.all([loader.load(font), loader.load(font)]);
    await loader.load(font);
    expect(FakeFontFace.created).toHaveLength(3);
  });

  it('keeps working variants and retries after a failure', async () => {
    const font = webFont('Test Sans');
    FakeFontFace.failing.add(`url("${font.files['700']}")`);
    await loader.load(font);
    expect(added).toHaveLength(2);
    await loader.load(font);
    expect(FakeFontFace.created).toHaveLength(6);
  });
});
