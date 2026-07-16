import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from "@angular/common/http";
import {SessionService} from "@/app/core/auth/session.service";
import {environment} from "@/environments/environment";
import {Observable} from "rxjs";
import {RolesResponse} from "@/app/core/administration/roles-service/roles.types";

@Injectable({
    providedIn: 'root',
})
export class RolesService {
    private readonly _httpClient = inject(HttpClient);
    private readonly _apiUrl = `${environment.serviceSecurity}/roles`;
    private readonly _sessionService = inject(SessionService);
    findAll(
        page = 1,
        limit = 10,
        where: Record<string, unknown> = {},
        search?: string,
        sortField = 'createdAt',
        sortOrder: 'ASC' | 'DESC' = 'DESC',
    ): Observable<RolesResponse> {
        let finalWhere: Record<string, unknown> = {
            ...where,
        };
        const applicationAlias = this._sessionService.application?.alias;
        if (applicationAlias && !finalWhere['application.alias']) {
            finalWhere = {
                ...finalWhere,
                'application.alias': applicationAlias,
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
        return this._httpClient.get<RolesResponse>(
            `${this._apiUrl}/findAll`,
            {
                params,
            },
        );
    }
}
