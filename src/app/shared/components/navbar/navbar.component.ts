import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { CartStore } from '../../../core/stores/cart.store';
import { AuthStore } from '../../../core/stores/auth.store';
import { ConfigStore } from '../../../core/stores/config.store';

@Component({
  selector: 'cc-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule, MatIconModule, MatButtonModule, MatMenuModule, MatBadgeModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  readonly cartStore = inject(CartStore);
  readonly authStore = inject(AuthStore);
  readonly configStore = inject(ConfigStore);
  private readonly router = inject(Router);

  searchQuery = signal('');
  mobileMenuOpen = signal(false);

  get categories(): string[] {
    return this.configStore.catalog()?.filterableAttributes?.length
      ? ['Fashion', 'Electronics', 'Home', 'Sports', 'Beauty', 'Books']
      : [];
  }

  onSearch(): void {
    const q = this.searchQuery().trim();
    if (q) {
      this.router.navigate(['/products'], { queryParams: { search: q } });
      this.searchQuery.set('');
      this.mobileMenuOpen.set(false);
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  async onLogout(): Promise<void> {
    await this.authStore.logout();
    this.router.navigate(['/']);
  }
}
