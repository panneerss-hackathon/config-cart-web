import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { CurrencyFormatPipe } from '../../../shared/pipes/currency-format.pipe';
import { FeatureFlagDirective } from '../../../shared/directives/feature-flag.directive';
import { ProductService } from '../../../core/services/product.service';
import { CartStore } from '../../../core/stores/cart.store';
import { Product, ProductVariant } from '../../../core/models/product.model';

@Component({
  selector: 'cc-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, MatChipsModule,
    MatTabsModule, MatSnackBarModule, NavbarComponent, FooterComponent,
    CurrencyFormatPipe, FeatureFlagDirective],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss'],
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly snackBar = inject(MatSnackBar);
  readonly cartStore = inject(CartStore);

  product = signal<Product | null>(null);
  loading = signal(true);
  selectedImageIndex = signal(0);
  selectedVariant = signal<ProductVariant | null>(null);
  selectedAttributes = signal<Record<string, string>>({});
  quantity = signal(1);

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    this.productService.getProductBySlug(slug).subscribe({
      next: (product) => {
        this.product.set(product);
        if (product.variants.length > 0) {
          this.selectedVariant.set(product.variants[0]);
          this.selectedAttributes.set({ ...product.variants[0].attributes });
        }
        this.loading.set(false);
      },
      error: () => this.router.navigate(['/products']),
    });
  }

  get currentPrice(): number {
    const p = this.product();
    if (!p) return 0;
    return this.selectedVariant()?.price ?? p.salePrice ?? p.basePrice;
  }

  get primaryImage(): string {
    const images = this.product()?.images ?? [];
    return images[this.selectedImageIndex()]?.url ?? images[0]?.url ?? 'assets/placeholder.png';
  }

  get variantTypes(): string[] {
    const config = this.product()?.variants[0]?.attributes ?? {};
    return Object.keys(config);
  }

  getAttributeValues(type: string): string[] {
    const variants = this.product()?.variants ?? [];
    return [...new Set(variants.map((v) => v.attributes[type]).filter(Boolean))];
  }

  isAttributeSelected(type: string, value: string): boolean {
    return this.selectedAttributes()[type] === value;
  }

  selectAttribute(type: string, value: string): void {
    this.selectedAttributes.update((attrs) => ({ ...attrs, [type]: value }));
    const matched = this.product()?.variants.find((v) =>
      Object.entries(this.selectedAttributes()).every(([k, val]) => v.attributes[k] === val)
    );
    if (matched) this.selectedVariant.set(matched);
  }

  adjustQuantity(delta: number): void {
    this.quantity.update((q) => Math.max(1, q + delta));
  }

  async addToCart(): Promise<void> {
    const p = this.product();
    if (!p) return;
    await this.cartStore.addItem({
      productId: p.id,
      variantId: this.selectedVariant()?.id,
      quantity: this.quantity(),
    });
    this.snackBar.open('Added to cart!', 'View Cart', { duration: 3000 })
      .onAction().subscribe(() => this.router.navigate(['/cart']));
  }
}
