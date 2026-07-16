import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { SessionService } from '@/app/core/auth/session.service';
import { environment } from '@/environments/environment';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class ApplicationsService {
    private readonly _httpClient = inject(HttpClient);
    private readonly _apiUrl = `${environment.serviceSecurity}/applications`;
    private readonly _sessionService = inject(SessionService);

    findAll(
        page = 1,
        limit = 10,
        where: Record<string, unknown> = {},
        search?: string,
        sortField = 'createdAt',
        sortOrder: 'ASC' | 'DESC' = 'ASC',
    ): Observable<any> {

        let finalWhere: Record<string, unknown> = {
            ...where,
        };
        const companyId = this._sessionService.user?.company?.['id'];
        if (companyId && !finalWhere['company.id']) {
            finalWhere = {
                ...finalWhere,
                'company.id': companyId,
            };
        }

        let params = new HttpParams()
            .set('page', page)
            .set('limit', limit)
            .set('sortField', sortField)
            .set('sortOrder', sortOrder);

        if (Object.keys(finalWhere).length > 0) {
            params = params.set('where', JSON.stringify(finalWhere));
        }

        if (search?.trim()) {
            params = params.set('search', search.trim());
        }

        return this._httpClient.get<any>(`${this._apiUrl}/findAll`, { params });
    }
}