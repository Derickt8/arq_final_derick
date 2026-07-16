import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from "@angular/common/http";
import { SessionService } from "@/app/core/auth/session.service";
import { environment } from "@/environments/environment";
import { Observable } from "rxjs";
import { UsersResponse, User } from "./users.types";

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly _httpClient = inject(HttpClient);
  private readonly _sessionService = inject(SessionService);
  private readonly _apiUrl = `${environment.serviceSecurity}/users`;

  findAll(
    page = 1,
    limit = 10,
    where: Record<string, unknown> = {},
    search?: string,
    sortField = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
  ): Observable<UsersResponse> {
    let finalWhere: Record<string, unknown> = {
      ...where,
    };

    const safePage  = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(10, limit)); // clamp entre 10 y 100

    // Si el usuario pertenece a una compañía, filtramos por la misma compañía por defecto
    const companyId = this._sessionService.user?.company?.['id'];
    console.log(companyId,'companyId', companyId);
    if (companyId && !finalWhere['idCompany']) {
      finalWhere = {
        ...finalWhere,
        'idCompany': companyId,
      };
    }

    let params = new HttpParams()
      .set('page', safePage)
      .set('limit', safeLimit)
      .set('sortField', sortField)
      .set('sortOrder', sortOrder);

    if (Object.keys(finalWhere).length > 0) {
      params = params.set('where', JSON.stringify(finalWhere));
    }

    if (search?.trim()) {
      params = params.set('search', search.trim());
    }

    return this._httpClient.get<UsersResponse>(`${this._apiUrl}/findAll`, {
      params,
    });
  }

  // Creado para obtener estadísticas dinámicas de usuarios agrupados por rol
  // desde el backend, reemplazando la computación local hardcodeada en el frontend.
  getSummary(companyIdentification: string): Observable<any[]> {
    return this._httpClient.get<any[]>(`${this._apiUrl}/summary/${companyIdentification}`);
  }

  findOne(id: string): Observable<User> {
    return this._httpClient.get<User>(`${this._apiUrl}/findOne/${id}`);
  }

  delete(id: string): Observable<User> {
    return this._httpClient.delete<User>(`${this._apiUrl}/delete/${id}`);
  }

  create(user: any): Observable<User> {
    return this._httpClient.post<User>(`${this._apiUrl}/create`, user);
  }

  update(id: string, user: any, file?: File): Observable<User> {
    const formData = new FormData();

    if (file) {
      formData.append('profilePic', file);
    }

    // Mapear los campos del objeto al FormData
    Object.entries(user).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        // Formatear fechas u otros tipos especiales si fuera necesario
        if (value instanceof Date) {
          formData.append(key, value.toISOString().split('T')[0]);
        } else {
          formData.append(key, String(value));
        }
      }
    });

    return this._httpClient.put<User>(`${this._apiUrl}/update/${id}`, formData);
  }

  assignRole(idUser: string, idRole: string): Observable<any> {
    return this._httpClient.post(`${environment.serviceSecurity}/users-roles/create`, {
      idUser,
      idRole,
      status: 'A'
    });
  }

  updateRole(idUserRole: string, idRole: string): Observable<any> {
    return this._httpClient.put(`${environment.serviceSecurity}/users-roles/update/${idUserRole}`, {
      idRole,
      status: 'A'
    });
  }

  revokeRole(idUserRole: string): Observable<any> {
    return this._httpClient.put(`${environment.serviceSecurity}/users-roles/update/${idUserRole}`, {
      status: 'I'
    });
  }

  findUsersByRole(idRole: string, search?: string): Observable<any> {
    let params = new HttpParams()
      .set('where', JSON.stringify({ idRole, status: 'A' }))
      .set('limit', '100'); // Load enough users for the modal

    if (search?.trim()) {
      params = params.set('search', search.trim());
    }

    return this._httpClient.get(`${environment.serviceSecurity}/users-roles/findAll`, { params });
  }
}
