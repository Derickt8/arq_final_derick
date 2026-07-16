import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-history.component.html',
  styleUrls: ['./order-history.component.css']
})
export class OrderHistoryComponent implements OnInit {
  orders: any[] = [];
  dispatches: any[] = [];
  isLoading = false;

  constructor(private apiService: ApiService) {}

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    this.isLoading = true;
    try {
      this.orders = await this.apiService.getOrders();
      this.dispatches = await this.apiService.getDispatches();
    } catch (e) {
      console.error('Error loading history:', e);
    }
    this.isLoading = false;
  }

  isDispatched(orderId: number): boolean {
    return this.dispatches.some(d => d.order_id === orderId);
  }
}
