import { inject } from '@angular/core';
import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';
import { computed } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CartService } from '../services/cart.service';
import { CartState, AddToCartRequest, UpdateCartItemRequest } from '../models/cart.model';

const initialState: CartState = {
  cart: null,
  loading: false,
  error: null,
};

export const CartStore = signalStore(
  { providedIn: 'root' },
  withState<CartState>(initialState),

  withComputed(({ cart }) => ({
    itemCount: computed(() => cart()?.itemCount ?? 0),
    subtotal: computed(() => cart()?.subtotal ?? 0),
    items: computed(() => cart()?.items ?? []),
    isEmpty: computed(() => (cart()?.items ?? []).length === 0),
  })),

  withMethods((store, cartService = inject(CartService)) => ({
    async loadCart(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const cart = await firstValueFrom(cartService.getCart());
        patchState(store, { cart, loading: false });
      } catch (err: any) {
        patchState(store, { error: err.message, loading: false });
      }
    },

    async addItem(request: AddToCartRequest): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const cart = await firstValueFrom(cartService.addItem(request));
        patchState(store, { cart, loading: false });
      } catch (err: any) {
        patchState(store, { error: err.message, loading: false });
        throw err;
      }
    },

    async updateItem(itemId: string, request: UpdateCartItemRequest): Promise<void> {
      patchState(store, { loading: true });
      try {
        const cart = await firstValueFrom(cartService.updateItem(itemId, request));
        patchState(store, { cart, loading: false });
      } catch (err: any) {
        patchState(store, { error: err.message, loading: false });
      }
    },

    async removeItem(itemId: string): Promise<void> {
      patchState(store, { loading: true });
      try {
        const cart = await firstValueFrom(cartService.removeItem(itemId));
        patchState(store, { cart, loading: false });
      } catch (err: any) {
        patchState(store, { error: err.message, loading: false });
      }
    },

    async clearCart(): Promise<void> {
      patchState(store, { loading: true });
      try {
        await firstValueFrom(cartService.clearCart());
        patchState(store, { cart: null, loading: false });
      } catch (err: any) {
        patchState(store, { error: err.message, loading: false });
      }
    },

    clearError(): void {
      patchState(store, { error: null });
    },
  }))
);
