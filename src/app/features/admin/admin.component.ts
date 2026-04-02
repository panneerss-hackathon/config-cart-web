import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { Order } from '../../core/models/order.model';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'cc-admin',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, MatTableModule,
    MatTabsModule, MatBadgeModule, MatChipsModule, NavbarComponent, FooterComponent, CurrencyFormatPipe],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss'],
})
export class AdminComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly productService = inject(ProductService);

  orders = signal<Order[]>([]);
  products = signal<Product[]>([]);
  loading = signal(true);

  readonly orderColumns = ['orderNumber', 'status', 'total', 'paymentStatus', 'createdAt', 'actions'];
  readonly productColumns = ['name', 'sku', 'basePrice', 'category', 'isActive', 'actions'];

  readonly kpis = signal([
    { label: 'Total Revenue', value: '₹0', icon: 'payments', color: '#1d3557' },
    { label: 'Orders', value: '0', icon: 'receipt_long', color: '#e63946' },
    { label: 'Products', value: '0', icon: 'inventory_2', color: '#f59e0b' },
    { label: 'Users', value: '0', icon: 'people', color: '#10b981' },
  ]);

  ngOnInit(): void {
    this.orderService.getOrders(0, 20).subscribe({
      next: ({ data, meta }) => {
        this.orders.set(data);
        this.kpis.update((k) => k.map((kpi, i) => i === 1 ? { ...kpi, value: String(meta.totalElements) } : kpi));
        this.loading.set(false);
      },
    });
    this.productService.getProducts({ size: 20 }).subscribe({
      next: ({ data, meta }) => {
        this.products.set(data);
        this.kpis.update((k) => k.map((kpi, i) => i === 2 ? { ...kpi, value: String(meta.totalElements) } : kpi));
      },
    });
  }

  async updateOrderStatus(orderId: string, status: string): Promise<void> {
    const updated = await this.orderService.updateOrderStatus(orderId, status).toPromise();
    if (updated) {
      this.orders.update((orders) => orders.map((o) => o.id === orderId ? updated : o));
    }
  }
}
