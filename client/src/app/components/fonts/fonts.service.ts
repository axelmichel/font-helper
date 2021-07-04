import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { WebFont } from '../../../../../dto/font.dto';

@Injectable()

export class FontsService {

    constructor(private http: HttpClient) {}

    getFonts() : Observable<WebFont[]> {
        return this.http.get<WebFont[]>(`${environment.API_URL}/fonts`).pipe(
            catchError(this.handleError<WebFont[]>('getFonts', []))
          );
    }

    downloadSelected(font: WebFont | null, styles: { [variant: string]: boolean } ) : Observable<any> {
        console.log({ font: font, styles: styles });
        return this.http.post(`${environment.API_URL}/download`, { font: font, styles: styles }).pipe(
            catchError(this.handleError<any>('download', []))
        );
    }

    private handleError<T>(operation = 'operation', result?: T) {
        return (error: any): Observable<T> => {
        console.error(error); // log to console instead
            return of(result as T);
        };
    }
}