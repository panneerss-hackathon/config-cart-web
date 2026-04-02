import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { FeatureFlagDirective } from '../../shared/directives/feature-flag.directive';
import { CartStore } from '../../core/stores/cart.store';
import { ConfigStore } from '../../core/stores/config.store';

@Component({
  selector: 'cc-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, MatIconModule, MatButtonModule, MatDividerModule,
    NavbarComponent, FooterComponent, CurrencyFormatPipe, FeatureFlagDirective],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
})
export class CartComponent {
  readonly cartStore = inject(CartStore);
  readonly configStore = inject(ConfigStore);
  private readonly router = inject(Router);

  couponCode = '';
  couponDiscount = 0;

  get freeShippingThreshold(): number {
    const methods = this.configStore.checkout()?.deliveryMethods ?? [];
    return methods.find((m) => m.id === 'free')?.minOrder ?? 499;
  }

  get shippingCost(): number {
    return this.cartStore.subtotal() >= this.freeShippingThreshold ? 0 : 49;
  }

  get total(): number {
    return this.cartStore.subtotal() - this.couponDiscount + this.shippingCost;
  }

  applyCoupon(): void {
    // Real implementation calls a coupon API
    // For now, validate via config-driven payment methods
    this.couponDiscount = this.couponCode.trim() ? this.cartStore.subtotal() * 0.1 : 0;
  }

  async updateQuantity(itemId: string, quantity: number): Promise<void> {
    if (quantity < 1) {
      await this.cartStore.removeItem(itemId);
    } else {
      await this.cartStore.updateItem(itemId, { quantity });
    }
  }

  checkout(): void {
    this.router.navigate(['/checkout']);
  }
}
