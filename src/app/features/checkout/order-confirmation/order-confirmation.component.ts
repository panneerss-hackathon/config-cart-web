import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { CurrencyFormatPipe } from '../../../shared/pipes/currency-format.pipe';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models/order.model';

@Component({
  selector: 'cc-order-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, NavbarComponent, FooterComponent, CurrencyFormatPipe],
  template: `
    <cc-navbar />
    <div class="confirmation">
      <div class="confirmation__card" *ngIf="order(); else loading">
        <div class="confirmation__icon"><mat-icon>check_circle</mat-icon></div>
        <h1 class="confirmation__title">Order Placed Successfully!</h1>
        <p class="confirmation__sub">Thank you for your order. We'll send you a confirmation email shortly.</p>
        <div class="confirmation__details">
          <div class="confirmation__detail">
            <span>Order Number</span>
            <strong>#{{ order()!.orderNumber }}</strong>
          </div>
          <div class="confirmation__detail">
            <span>Total</span>
            <strong>{{ order()!.total | ccCurrency }}</strong>
          </div>
          <div class="confirmation__detail">
            <span>Payment</span>
            <strong>{{ order()!.paymentStatus }}</strong>
          </div>
        </div>
        <a mat-flat-button color="warn" routerLink="/products">Continue Shopping</a>
        <a mat-stroked-button routerLink="/account/orders" style="margin-left:12px">View Orders</a>
      </div>
      <ng-template #loading><p>Loading order details...</p></ng-template>
    </div>
    <cc-footer />
  `,
  styles: [`
    .confirmation { display:flex; justify-content:center; align-items:center; min-height:60vh; padding:40px 24px; background:#f8f9fa; }
    .confirmation__card { background:#fff; border-radius:12px; box-shadow:0 4px 24px rgba(0,0,0,.08); padding:48px 40px; text-align:center; max-width:480px; width:100%; }
    .confirmation__icon { font-size:64px; color:#16a34a; margin-bottom:16px; mat-icon { font-size:64px; width:64px; height:64px; } }
    .confirmation__title { font-size:1.8rem; font-weight:800; color:#1d3557; margin:0 0 12px; }
    .confirmation__sub { color:#6b7280; margin:0 0 28px; }
    .confirmation__details { background:#f8f9fa; border-radius:8px; padding:20px; margin-bottom:28px; }
    .confirmation__detail { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #e5e7eb; font-size:.875rem; color:#374151; &:last-child { border:none; } }
  `],
})
export class OrderConfirmationComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  order = signal<Order | null>(null);

  ngOnInit(): void {
    const orderId = this.route.snapshot.queryParamMap.get('orderId');
    if (orderId) {
      this.orderService.getOrderById(orderId).subscribe((o) => this.order.set(o));
    }
  }
}
