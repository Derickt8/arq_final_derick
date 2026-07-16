import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NominatimService {
  private readonly baseUrl = 'https://nominatim.openstreetmap.org/reverse';

  constructor(private http: HttpClient) {}

  /**
   * Obtiene la información de dirección a partir de coordenadas latitud/longitud
   * @param lat Latitud
   * @param lng Longitud
   */
  reverseGeocode(lat: number, lng: number): Observable<any> {
    const url = `${this.baseUrl}?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=es`;
    return this.http.get(url);
  }

  /**
   * Obtiene las coordenadas geográficas (latitud/longitud) a partir de un string de dirección
   * @param query Dirección a buscar
   * @param limit Límite de resultados (por defecto 1)
   * @param addressDetails Si se deben incluir los detalles desglosados de la dirección (por defecto false)
   */
  geocode(query: string, limit: number = 1, addressDetails: boolean = false): Observable<any> {
    let url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=${limit}&accept-language=es&countrycodes=ec`;
    if (addressDetails) {
      url += '&addressdetails=1';
    }
    return this.http.get(url);
  }
}
