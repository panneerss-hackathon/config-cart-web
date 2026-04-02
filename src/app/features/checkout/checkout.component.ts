import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';
import { MatStepperModule } from '@angular/material/stepper';
import { MatDividerModule } from '@angular/material/divider';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { OrderService } from '../../core/services/order.service';
import { CartStore } from '../../core/stores/cart.store';
import { ConfigStore } from '../../core/stores/config.store';
import { DeliveryMethodConfig } from '../../core/models/tenant-config.model';

@Component({
  selector: 'cc-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatButtonModule,
    MatInputModule, MatFormFieldModule, MatRadioModule, MatStepperModule, MatDividerModule,
    NavbarComponent, FooterComponent, CurrencyFormatPipe],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss'],
})
export class CheckoutComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);
  readonly cartStore = inject(CartStore);
  readonly configStore = inject(ConfigStore);

  placing = signal(false);
  error = signal<string | null>(null);
  selectedDelivery = signal<DeliveryMethodConfig | null>(null);
  selectedPayment = signal<string>('mock');

  addressForm!: FormGroup;

  get deliveryMethods(): DeliveryMethodConfig[] {
    return this.configStore.checkout()?.deliveryMethods ?? [];
  }

  get paymentMethods(): string[] {
    return this.configStore.checkout()?.paymentMethods ?? ['mock'];
  }

  get total(): number {
    const subtotal = this.cartStore.subtotal();
    const shipping = this.selectedDelivery()?.price ?? 0;
    return subtotal + shipping;
  }

  ngOnInit(): void {
    const requirePhone = this.configStore.checkout()?.requirePhone ?? false;
    this.addressForm = this.fb.group({
      line1: ['', Validators.required],
      line2: [''],
      city: ['', Validators.required],
      state: ['', Validators.required],
      postalCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      country: ['IN', Validators.required],
      ...(requirePhone ? { phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]] } : {}),
    });
    if (this.deliveryMethods.length) {
      this.selectedDelivery.set(this.deliveryMethods[0]);
    }
  }

  async placeOrder(): Promise<void> {
    if (this.addressForm.invalid) return;
    this.placing.set(true);
    this.error.set(null);
    try {
      const order = await this.orderService.placeOrder({
        shippingAddress: this.addressForm.value,
        deliveryMethodId: this.selectedDelivery()?.id ?? 'standard',
        paymentMethod: this.selectedPayment(),
      }).toPromise();
      await this.cartStore.clearCart();
      this.router.navigate(['/order-confirmation'], { queryParams: { orderId: order?.id } });
    } catch (err: any) {
      this.error.set(err.message);
      this.placing.set(false);
    }
  }
}
