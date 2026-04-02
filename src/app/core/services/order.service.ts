import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { ApiListResponse } from '../models/api.model';
import { Order, PlaceOrderRequest } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly api = inject(ApiService);

  placeOrder(request: PlaceOrderRequest): Observable<Order> {
    return this.api.post<Order>('/orders', request).pipe(map(({ data }) => data));
  }

  getOrders(page = 0, size = 10): Observable<ApiListResponse<Order>> {
    return this.api.getList<Order>('/orders', { page, size });
  }

  getOrderById(id: string): Observable<Order> {
    return this.api.get<Order>(`/orders/${id}`).pipe(map(({ data }) => data));
  }

  cancelOrder(id: string): Observable<Order> {
    return this.api.post<Order>(`/orders/${id}/cancel`, {}).pipe(map(({ data }) => data));
  }

  updateOrderStatus(id: string, status: string): Observable<Order> {
    return this.api.put<Order>(`/orders/${id}/status`, { status }).pipe(map(({ data }) => data));
  }
}
