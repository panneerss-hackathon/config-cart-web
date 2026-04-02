import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';
import { ProductService } from '../../../core/services/product.service';
import { ConfigStore } from '../../../core/stores/config.store';
import { Product, ProductFilterParams } from '../../../core/models/product.model';
import { PageMeta } from '../../../core/models/api.model';

@Component({
  selector: 'cc-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatIconModule, MatButtonModule,
    MatSelectModule, MatSliderModule, MatCheckboxModule, MatPaginatorModule,
    NavbarComponent, FooterComponent, ProductCardComponent],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss'],
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly configStore = inject(ConfigStore);

  products = signal<Product[]>([]);
  pageMeta = signal<PageMeta | null>(null);
  loading = signal(true);
  filtersOpen = signal(false);

  filters = signal<ProductFilterParams>({
    page: 0,
    size: 12,
    sort: 'newest',
  });

  readonly sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'popularity', label: 'Most Popular' },
  ];

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.filters.update((f) => ({
        ...f,
        category: params['category'],
        search: params['search'],
        page: 0,
      }));
      this.loadProducts();
    });
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productService.getProducts(this.filters()).subscribe({
      next: ({ data, meta }) => {
        this.products.set(data);
        this.pageMeta.set(meta);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSortChange(sort: string): void {
    this.filters.update((f) => ({ ...f, sort: sort as ProductFilterParams['sort'], page: 0 }));
    this.loadProducts();
  }

  onPageChange(event: PageEvent): void {
    this.filters.update((f) => ({ ...f, page: event.pageIndex, size: event.pageSize }));
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onCategoryFilter(category: string, checked: boolean): void {
    this.filters.update((f) => ({ ...f, category: checked ? category : undefined, page: 0 }));
    this.loadProducts();
  }

  onPriceFilter(min: number, max: number): void {
    this.filters.update((f) => ({ ...f, minPrice: min, maxPrice: max, page: 0 }));
    this.loadProducts();
  }

  clearFilters(): void {
    this.filters.set({ page: 0, size: 12, sort: 'newest' });
    this.router.navigate(['/products']);
  }

  get activeCategory(): string | undefined {
    return this.filters().category;
  }

  get activeSearch(): string | undefined {
    return this.filters().search;
  }
}
