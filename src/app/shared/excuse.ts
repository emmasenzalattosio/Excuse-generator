import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ExcuseRequest, ExcuseResponse } from './excuse.model';

@Injectable ({
    providedIn: 'root',
})

export class ExcuseService {
    private http = inject(HttpClient);

    generate(request: ExcuseRequest): Observable<ExcuseResponse> {
        return this.http.post<ExcuseResponse>('/api/excuse', request);
    }
}