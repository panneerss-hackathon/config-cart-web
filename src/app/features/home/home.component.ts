import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { ProductService } from '../../core/services/product.service';
import { ConfigStore } from '../../core/stores/config.store';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'cc-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, NavbarComponent, FooterComponent, ProductCardComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);
  readonly configStore = inject(ConfigStore);

  featuredProducts = signal<Product[]>([]);
  bestSellers = signal<Product[]>([]);
  loading = signal(true);

  readonly trustBadges = [
    { icon: 'local_shipping', label: 'Free Delivery', sub: 'On orders above ₹499' },
    { icon: 'shield', label: 'Secure Payment', sub: '100% secure transactions' },
    { icon: 'autorenew', label: 'Easy Returns', sub: '30-day return policy' },
    { icon: 'headset_mic', label: '24/7 Support', sub: 'Dedicated support team' },
  ];

  readonly stats = [
    { value: '50,000+', label: 'Products' },
    { value: '2M+', label: 'Happy Customers' },
    { value: '500+', label: 'Brands' },
    { value: '1000+', label: 'Cities Covered' },
  ];

  readonly promoCards = [
    {
      tag: 'Summer Sale',
      title: 'Up to 50% Off\non Electronics',
      btnLabel: 'Shop Electronics',
      category: 'Electronics',
      gradient: 'linear-gradient(135deg, #1D3557 0%, #2d4a7a 100%)',
      btnStyle: 'accent',
      emoji: '📱',
    },
    {
      tag: 'New Collection',
      title: 'Trending Fashion\n2026 Styles',
      btnLabel: 'Explore Fashion',
      category: 'Fashion',
      gradient: 'linear-gradient(135deg, #E63946 0%, #c02030 100%)',
      btnStyle: 'white',
      emoji: '👗',
    },
  ];

  ngOnInit(): void {
    this.loadProducts();
  }

  private loadProducts(): void {
    this.productService.getProducts({ size: 8, sort: 'newest' }).subscribe({
      next: ({ data }) => {
        this.featuredProducts.set(data);
        this.loading.set(false);
      },
    });
    this.productService.getProducts({ size: 8, sort: 'popularity' }).subscribe({
      next: ({ data }) => this.bestSellers.set(data),
    });
  }

  navigateTo(path: string, category?: string): void {
    this.router.navigate([path], category ? { queryParams: { category } } : {});
  }

  get heroBanners() {
    return this.configStore.homepage()?.heroBanners ?? [];
  }

  get showFeatured(): boolean {
    return this.configStore.homepage()?.showFeaturedProducts ?? true;
  }

  get showCategories(): boolean {
    return this.configStore.homepage()?.showCategoryGrid ?? true;
  }
}
