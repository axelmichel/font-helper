import { InjectionToken } from '@angular/core';

/** Base URL of the Font-Helper API (see server/). */
export const API_URL = new InjectionToken<string>('API_URL', {
  factory: () => 'http://127.0.0.1:3000',
});
