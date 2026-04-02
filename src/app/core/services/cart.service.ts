import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Cart, AddToCartRequest, UpdateCartItemRequest } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly api = inject(ApiService);

  getCart(): Observable<Cart> {
    return this.api.get<Cart>('/cart').pipe(map(({ data }) => data));
  }

  addItem(request: AddToCartRequest): Observable<Cart> {
    return this.api.post<Cart>('/cart/items', request).pipe(map(({ data }) => data));
  }

  updateItem(itemId: string, request: UpdateCartItemRequest): Observable<Cart> {
    return this.api.put<Cart>(`/cart/items/${itemId}`, request).pipe(map(({ data }) => data));
  }

  removeItem(itemId: string): Observable<Cart> {
    return this.api.delete<Cart>(`/cart/items/${itemId}`).pipe(map(({ data }) => data));
  }

  clearCart(): Observable<void> {
    return this.api.delete<void>('/cart').pipe(map(() => void 0));
  }

  mergeGuestCart(): Observable<Cart> {
    return this.api.post<Cart>('/cart/merge', {}).pipe(map(({ data }) => data));
  }
}
