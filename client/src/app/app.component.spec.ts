import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { FontsManagementPageComponent } from './pages';

describe('App routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('redirects unknown urls to the font management page', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/whatever', FontsManagementPageComponent);
    expect(page).toBeInstanceOf(FontsManagementPageComponent);
    expect(TestBed.inject(Router).url).toBe('/fonts');
    expect(harness.routeNativeElement?.textContent).toContain('Management');
  });
});
