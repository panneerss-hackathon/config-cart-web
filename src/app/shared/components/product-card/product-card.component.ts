import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Product } from '../../../core/models/product.model';
import { CartStore } from '../../../core/stores/cart.store';
import { CurrencyFormatPipe } from '../../pipes/currency-format.pipe';
import { FeatureFlagDirective } from '../../directives/feature-flag.directive';

@Component({
  selector: 'cc-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatChipsModule, CurrencyFormatPipe, FeatureFlagDirective],
  template: `
    <div class="product-card" [class.out-of-stock]="isOutOfStock">
      <a [routerLink]="['/products', product.slug]" class="product-card__image-link">
        <img
          [src]="primaryImage"
          [alt]="product.name"
          class="product-card__image"
          loading="lazy"
        />
        <div *ccFeature="'saleTag'">
          <span *ngIf="product.salePrice" class="product-card__badge product-card__badge--sale">SALE</span>
        </div>
        <span *ngIf="product.isFeatured" class="product-card__badge product-card__badge--featured">Featured</span>
        <div *ccFeature="'stockBadge'">
          <span *ngIf="isOutOfStock" class="product-card__badge product-card__badge--oos">Out of Stock</span>
        </div>
      </a>

      <div class="product-card__body">
        <p class="product-card__category">{{ product.category?.name }}</p>
        <a [routerLink]="['/products', product.slug]" class="product-card__name">{{ product.name }}</a>

        <div *ngIf="product.rating" class="product-card__rating">
          <span class="stars">{{ starsDisplay }}</span>
          <span class="count">({{ product.reviewCount }})</span>
        </div>

        <div class="product-card__pricing">
          <span class="price">{{ product.salePrice ?? product.basePrice | ccCurrency }}</span>
          <span *ngIf="product.salePrice" class="price--original">{{ product.basePrice | ccCurrency }}</span>
        </div>
      </div>

      <div class="product-card__actions">
        <button
          mat-flat-button
          color="primary"
          class="product-card__add-btn"
          [disabled]="isOutOfStock || cartStore.loading()"
          (click)="onAddToCart($event)"
        >
          {{ isOutOfStock ? 'Out of Stock' : 'Add to Cart' }}
        </button>
        <button *ccFeature="'wishlist'" mat-icon-button (click)="wishlistToggle.emit(product.id)" class="product-card__wishlist-btn">
          <mat-icon>{{ isWishlisted ? 'favorite' : 'favorite_border' }}</mat-icon>
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./product-card.component.scss'],
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Input() isWishlisted = false;
  @Output() wishlistToggle = new EventEmitter<string>();

  readonly cartStore = inject(CartStore);

  get primaryImage(): string {
    return this.product.images.find((i) => i.isPrimary)?.url ?? this.product.images[0]?.url ?? 'assets/placeholder.png';
  }

  get isOutOfStock(): boolean {
    if (!this.product.variants.length) return false;
    return this.product.variants.every((v) => v.stock === 0);
  }

  get starsDisplay(): string {
    const rating = this.product.rating ?? 0;
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  }

  async onAddToCart(event: Event): Promise<void> {
    event.preventDefault();
    const firstVariant = this.product.variants[0];
    await this.cartStore.addItem({
      productId: this.product.id,
      variantId: firstVariant?.id,
      quantity: 1,
    });
  }
}
