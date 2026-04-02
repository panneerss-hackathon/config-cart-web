import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { CurrencyFormatPipe } from '../../../shared/pipes/currency-format.pipe';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models/order.model';

@Component({
  selector: 'cc-order-history',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, NavbarComponent, FooterComponent, CurrencyFormatPipe],
  template: `
    <cc-navbar />
    <div class="orders">
      <div class="orders__inner">
        <h1>My Orders</h1>
        <div *ngFor="let order of orders()" class="order-card" [routerLink]="['/account/orders', order.id]">
          <div class="order-card__header">
            <span class="order-card__number">#{{ order.orderNumber }}</span>
            <span class="order-card__status" [class]="'status--' + order.status.toLowerCase()">{{ order.status }}</span>
          </div>
          <div class="order-card__meta">
            <span>{{ order.createdAt | date:'mediumDate' }}</span>
            <strong>{{ order.total | ccCurrency }}</strong>
          </div>
          <div class="order-card__items">{{ order.items.length }} item(s)</div>
        </div>
        <p *ngIf="orders().length === 0 && !loading()" class="orders__empty">No orders yet.</p>
      </div>
    </div>
    <cc-footer />
  `,
  styles: [`
    .orders { max-width:800px; margin:0 auto; padding:40px 24px; }
    h1 { font-size:1.8rem; font-weight:800; color:#1d3557; margin-bottom:24px; }
    .order-card { background:#fff; border:1px solid #e5e7eb; border-radius:8px; padding:20px; margin-bottom:16px; }
    .order-card__header { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }
    .order-card__number { font-weight:700; color:#1d3557; }
    .order-card__status { padding:4px 10px; border-radius:20px; font-size:.75rem; font-weight:600; }
    .status--pending { background:#fef9c3; color:#ca8a04; }
    .status--delivered { background:#dcfce7; color:#16a34a; }
    .status--cancelled { background:#fee2e2; color:#dc2626; }
    .order-card__meta { display:flex; justify-content:space-between; color:#6b7280; font-size:.875rem; }
    .order-card__items { color:#9ca3af; font-size:.78rem; margin-top:4px; }
    .orders__empty { color:#6b7280; text-align:center; padding:48px 0; }
  `],
})
export class OrderHistoryComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  orders = signal<Order[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.orderService.getOrders().subscribe({
      next: ({ data }) => { this.orders.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
