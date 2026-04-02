import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { TokenService } from './token.service';
import {
  AuthTokens, LoginRequest, RegisterRequest,
  ForgotPasswordRequest, ResetPasswordRequest, User
} from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly tokenService = inject(TokenService);

  login(request: LoginRequest): Observable<{ user: User; tokens: AuthTokens }> {
    return this.api.post<{ user: User; tokens: AuthTokens }>('/auth/login', request).pipe(
      tap(({ data }) => this.tokenService.saveTokens(data.tokens)),
      map(({ data }) => data)
    );
  }

  register(request: RegisterRequest): Observable<{ user: User; tokens: AuthTokens }> {
    return this.api.post<{ user: User; tokens: AuthTokens }>('/auth/register', request).pipe(
      tap(({ data }) => this.tokenService.saveTokens(data.tokens)),
      map(({ data }) => data)
    );
  }

  refreshToken(): Observable<AuthTokens> {
    const refreshToken = this.tokenService.getRefreshToken();
    return this.api.post<AuthTokens>('/auth/refresh', { refreshToken }).pipe(
      map(({ data }) => data)
    );
  }

  logout(): Observable<void> {
    return this.api.post<void>('/auth/logout', {}).pipe(
      tap(() => this.tokenService.clearTokens()),
      map(() => void 0)
    );
  }

  getMe(): Observable<User> {
    return this.api.get<User>('/auth/me').pipe(map(({ data }) => data));
  }

  forgotPassword(request: ForgotPasswordRequest): Observable<void> {
    return this.api.post<void>('/auth/forgot-password', request).pipe(map(() => void 0));
  }

  resetPassword(request: ResetPasswordRequest): Observable<void> {
    return this.api.post<void>('/auth/reset-password', request).pipe(map(() => void 0));
  }
}
