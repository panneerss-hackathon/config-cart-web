import { inject } from '@angular/core';
import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';
import { computed } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { TokenService } from '../services/token.service';
import { AuthState } from '../models/auth.model';
import { LoginRequest, RegisterRequest } from '../models/auth.model';

const initialState: AuthState = {
  user: null,
  tokens: null,
  isLoggedIn: false,
  loading: false,
  error: null,
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState<AuthState>(initialState),

  withComputed(({ user }) => ({
    isAdmin: computed(() => user()?.role === 'ADMIN' || user()?.role === 'SUPERADMIN'),
    fullName: computed(() => {
      const u = user();
      return u ? `${u.firstName} ${u.lastName}` : '';
    }),
  })),

  withMethods((store, authService = inject(AuthService), tokenService = inject(TokenService)) => ({
    async login(request: LoginRequest): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const { user, tokens } = await firstValueFrom(authService.login(request));
        patchState(store, { user, tokens, isLoggedIn: true, loading: false });
      } catch (err: any) {
        patchState(store, { error: err.message, loading: false });
        throw err;
      }
    },

    async register(request: RegisterRequest): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const { user, tokens } = await firstValueFrom(authService.register(request));
        patchState(store, { user, tokens, isLoggedIn: true, loading: false });
      } catch (err: any) {
        patchState(store, { error: err.message, loading: false });
        throw err;
      }
    },

    async logout(): Promise<void> {
      try {
        await firstValueFrom(authService.logout());
      } finally {
        patchState(store, initialState);
      }
    },

    async loadCurrentUser(): Promise<void> {
      if (!tokenService.isLoggedIn()) return;
      patchState(store, { loading: true });
      try {
        const user = await firstValueFrom(authService.getMe());
        patchState(store, { user, isLoggedIn: true, loading: false });
      } catch {
        tokenService.clearTokens();
        patchState(store, initialState);
      }
    },

    clearError(): void {
      patchState(store, { error: null });
    },
  }))
);
