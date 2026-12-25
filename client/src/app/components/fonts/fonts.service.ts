import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { ApiError, DownloadRequest, DownloadResponse, WebFont } from '@dto/font.dto';
import { Observable } from 'rxjs';
import { API_URL } from '../../api';

@Injectable({ providedIn: 'root' })
export class FontsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  getFonts(): Observable<WebFont[]> {
    return this.http.get<WebFont[]>(`${this.apiUrl}/fonts`);
  }

  download(request: DownloadRequest): Observable<DownloadResponse> {
    return this.http.post<DownloadResponse>(`${this.apiUrl}/download`, request);
  }
}

/** Turns an HTTP failure into a message that can be shown to the user. */
export function apiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Cannot reach the Font-Helper server. Is it running?';
    }
    const message = (error.error as Partial<ApiError> | null)?.error?.message;
    return message ?? `Request failed with status ${error.status}`;
  }
  return error instanceof Error ? error.message : 'Unknown error';
}
