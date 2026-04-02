import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { AuthStore } from '../../core/stores/auth.store';
import { AuthService } from '../../core/services/auth.service';
import { firstValueFrom } from 'rxjs';

type AuthMode = 'login' | 'register' | 'forgot';

@Component({
  selector: 'cc-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatButtonModule,
    MatInputModule, MatFormFieldModule, NavbarComponent, FooterComponent],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
})
export class AuthComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authStore = inject(AuthStore);
  private readonly authService = inject(AuthService);

  mode = signal<AuthMode>('login');
  loading = signal(false);
  error = signal<string | null>(null);
  successMsg = signal<string | null>(null);
  showPassword = signal(false);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  registerForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phone: [''],
  });

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  setMode(m: AuthMode): void {
    this.mode.set(m);
    this.error.set(null);
    this.successMsg.set(null);
  }

  async onLogin(): Promise<void> {
    if (this.loginForm.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.authStore.login(this.loginForm.value as any);
      this.router.navigate(['/']);
    } catch (err: any) {
      this.error.set(err.message);
    } finally {
      this.loading.set(false);
    }
  }

  async onRegister(): Promise<void> {
    if (this.registerForm.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.authStore.register(this.registerForm.value as any);
      this.router.navigate(['/']);
    } catch (err: any) {
      this.error.set(err.message);
    } finally {
      this.loading.set(false);
    }
  }

  async onForgotPassword(): Promise<void> {
    if (this.forgotForm.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      await firstValueFrom(this.authService.forgotPassword(this.forgotForm.value as any));
      this.successMsg.set('Password reset link sent to your email.');
    } catch (err: any) {
      this.error.set(err.message);
    } finally {
      this.loading.set(false);
    }
  }
}
