import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:3000/api';

  async getUsers(): Promise<any[]> {
    const res = await fetch(`${this.baseUrl}/users`);
    if (!res.ok) throw new Error('Error al obtener usuarios');
    return res.json();
  }

  async getOrders(): Promise<any[]> {
    const res = await fetch(`${this.baseUrl}/orders`);
    if (!res.ok) throw new Error('Error al obtener órdenes');
    return res.json();
  }

  async getDispatches(): Promise<any[]> {
    const res = await fetch(`${this.baseUrl}/dispatch`);
    if (!res.ok) throw new Error('Error al obtener despachados');
    return res.json();
  }

  async createOrder(order: { customer: string; destination: string; reference?: string }): Promise<any> {
    const res = await fetch(`${this.baseUrl}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    if (!res.ok) throw new Error('Error al crear orden');
    return res.json();
  }
}
