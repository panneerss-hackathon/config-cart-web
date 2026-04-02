import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { ApiListResponse, ApiResponse } from '../models/api.model';
import { Product, Category, ProductFilterParams } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly api = inject(ApiService);

  getProducts(filters: ProductFilterParams = {}): Observable<ApiListResponse<Product>> {
    const params: Record<string, string | number | boolean | undefined> = {
      page: filters.page,
      size: filters.size,
      sort: filters.sort,
      search: filters.search,
      category: filters.category,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
    };
    return this.api.getList<Product>('/products', params);
  }

  getProductById(id: string): Observable<Product> {
    return this.api.get<Product>(`/products/${id}`).pipe(map(({ data }) => data));
  }

  getProductBySlug(slug: string): Observable<Product> {
    return this.api.get<Product>(`/products/slug/${slug}`).pipe(map(({ data }) => data));
  }

  searchProducts(filters: ProductFilterParams): Observable<ApiListResponse<Product>> {
    return this.api.getList<Product>('/products/search', filters as Record<string, string | number | boolean | undefined>);
  }

  getCategories(): Observable<Category[]> {
    return this.api.get<Category[]>('/products/categories').pipe(map(({ data }) => data));
  }

  createProduct(product: Partial<Product>): Observable<Product> {
    return this.api.post<Product>('/products', product).pipe(map(({ data }) => data));
  }

  updateProduct(id: string, product: Partial<Product>): Observable<Product> {
    return this.api.put<Product>(`/products/${id}`, product).pipe(map(({ data }) => data));
  }

  deleteProduct(id: string): Observable<void> {
    return this.api.delete<void>(`/products/${id}`).pipe(map(() => void 0));
  }

  uploadImages(productId: string, formData: FormData): Observable<ApiResponse<Product>> {
    return this.api.post<Product>(`/products/${productId}/images`, formData);
  }
}
