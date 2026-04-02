import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { AuthStore } from '../../../core/stores/auth.store';

@Component({
  selector: 'cc-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, MatChipsModule, NavbarComponent, FooterComponent],
  template: `
    <cc-navbar />
    <div class="profile">
      <div class="profile__inner">
        <h1>My Profile</h1>
        <div *ngIf="authStore.user() as user" class="profile__card">
          <div class="profile__avatar"><mat-icon>account_circle</mat-icon></div>
          <h2>{{ authStore.fullName() }}</h2>
          <p>{{ user.email }}</p>
          <p *ngIf="user.phone">{{ user.phone }}</p>
          <mat-chip>{{ user.role }}</mat-chip>
          <div style="margin-top:24px;">
            <a mat-stroked-button routerLink="/account/orders">View Orders</a>
          </div>
        </div>
      </div>
    </div>
    <cc-footer />
  `,
  styles: [`
    .profile { max-width:640px; margin:0 auto; padding:40px 24px; }
    h1 { font-size:1.8rem; font-weight:800; color:#1d3557; margin-bottom:24px; }
    .profile__card { background:#fff; border-radius:12px; box-shadow:0 2px 12px rgba(0,0,0,.07); padding:32px; text-align:center; }
    .profile__avatar mat-icon { font-size:64px; width:64px; height:64px; color:#1d3557; }
    h2 { font-size:1.4rem; font-weight:700; color:#1d3557; margin:12px 0 4px; }
    p { color:#6b7280; margin:4px 0; }
  `],
})
export class ProfileComponent {
  readonly authStore = inject(AuthStore);
}
