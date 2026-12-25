import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../../api';
import { webFont } from '../../testing/fonts';
import { apiErrorMessage, FontsService } from './fonts.service';

describe('FontsService', () => {
  let service: FontsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: API_URL, useValue: 'http://api.test' }],
    });
    service = TestBed.inject(FontsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads the font list', async () => {
    const fonts = [webFont('Test Sans')];
    const result = firstValueFrom(service.getFonts());
    http.expectOne({ method: 'GET', url: 'http://api.test/fonts' }).flush(fonts);
    expect(await result).toEqual(fonts);
  });

  it('posts only the font id and variants for download', async () => {
    const result = firstValueFrom(service.download({ fontId: 'Test_Sans', variants: ['700'] }));
    const req = http.expectOne({ method: 'POST', url: 'http://api.test/download' });
    expect(req.request.body).toEqual({ fontId: 'Test_Sans', variants: ['700'] });
    req.flush({ files: ['Test_Sans_700.woff2'] });
    expect(await result).toEqual({ files: ['Test_Sans_700.woff2'] });
  });
});

describe('apiErrorMessage', () => {
  it('uses the message from the API error body', () => {
    const error = new HttpErrorResponse({ status: 400, error: { error: { status: 400, message: 'Unknown font' } } });
    expect(apiErrorMessage(error)).toBe('Unknown font');
  });

  it('explains when the server is unreachable', () => {
    expect(apiErrorMessage(new HttpErrorResponse({ status: 0 }))).toContain('Cannot reach');
  });

  it('falls back to the status code', () => {
    expect(apiErrorMessage(new HttpErrorResponse({ status: 502, error: 'Bad gateway' }))).toBe('Request failed with status 502');
  });
});
