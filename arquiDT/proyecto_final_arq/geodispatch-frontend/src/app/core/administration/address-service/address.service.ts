import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {environment} from '@/environments/environment';
import {Observable} from 'rxjs';
import {
    Address,
    AddressResponse,
    CreateAddressPayload,
    UpdateAddressPayload,
} from '@/app/core/administration/address-service/address.types';

@Injectable({
    providedIn: 'root',
})
export class AddressService {
    private readonly _httpClient = inject(HttpClient);
    private readonly _apiUrl = `${environment.serviceCustomer}/address`;

    /**
     * GET /api/v1/address
     * Soporta: page, limit (min 10), search, sortField, sortOrder ('asc'|'desc'), where (JSON)
     */
    findAll(
        page = 1,
        limit = 10,
        where: Record<string, unknown> = {},
        search?: string,
        sortField = 'createdAt',
        sortOrder: 'asc' | 'desc' = 'desc',
    ): Observable<AddressResponse> {
        let params = new HttpParams()
            .set('page', page)
            .set('limit', limit)
            .set('sortField', sortField)
            .set('sortOrder', sortOrder);
        if (Object.keys(where).length > 0) {
            params = params.set('where', JSON.stringify(where));
        }
        if (search?.trim()) {
            params = params.set('search', search.trim());
        }
        return this._httpClient.get<AddressResponse>(`${this._apiUrl}`, {params});
    }


    /**
     * POST /api/v1/address
     */
    create(payload: CreateAddressPayload): Observable<Address> {
        return this._httpClient.post<Address>(`${this._apiUrl}`, payload);
    }

    /**
     * PUT /api/v1/address/:id
     */
    update(id: string, payload: UpdateAddressPayload): Observable<Address> {
        return this._httpClient.put<Address>(`${this._apiUrl}/${id}`, payload);
    }

    /**
     * DELETE /api/v1/address/:id
     * Soft-delete: el backend cambia status a 'I'
     */
    delete(id: string): Observable<Address> {
        return this._httpClient.delete<Address>(`${this._apiUrl}/${id}`);
    }
}
