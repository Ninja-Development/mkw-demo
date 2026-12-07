/** Basket, checkout and order confirmation. */
import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { Router, RouterLink } from '@angular/router';
import { CartStore } from '../core/cart.store';
import { CheckoutGateway } from '../core/gateways';
import { Address } from '../core/models';
import { PROVINCES } from '../core/site-config';
import { rand } from '../shared/shared';

@Component({
  imports: [RouterLink],
  host: { class: 'page basket' },
  template: `
    <h1 class="page-title">Cart</h1>
    @let cart = store.cart();
    @if (!cart) {
      <p class="loading">Loading…</p>
    } @else if (!cart.lines.length) {
      <p class="empty">Your basket is currently empty.</p>
      <a class="btn" routerLink="/shop">Return to shop</a>
    } @else {
      <div class="basket-layout">
        <section>
          <table class="cart-table">
            <thead>
              <tr>
                <th><span class="visually-hidden">Remove</span></th>
                <th><span class="visually-hidden">Image</span></th>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              @for (line of cart.lines; track line.key) {
                <tr>
                  <td>
                    <button
                      type="button"
                      class="remove"
                      [attr.aria-label]="'Remove ' + line.name"
                      (click)="store.remove(line.key)"
                    >
                      ×
                    </button>
                  </td>
                  <td><img [src]="line.image" alt="" /></td>
                  <td data-label="Product">
                    <a [routerLink]="['/product', line.slug]">{{ line.name }}</a>
                    <small>{{ line.options.join(', ') }}</small>
                  </td>
                  <td data-label="Price">
                    @if (line.unitPrice < line.listPrice) {
                      <del>{{ rand(line.listPrice) }}</del>
                    }
                    {{ rand(line.unitPrice) }}
                  </td>
                  <td data-label="Quantity">
                    <input
                      #qty
                      class="qty-input"
                      type="number"
                      min="0"
                      [value]="line.quantity"
                      [attr.data-key]="line.key"
                      [attr.aria-label]="line.name + ' quantity'"
                    />
                  </td>
                  <td data-label="Subtotal">{{ rand(line.subtotal) }}</td>
                </tr>
              }
            </tbody>
          </table>
          <div class="cart-tools">
            <form class="coupon" (submit)="coupon($event, code.value)">
              <input #code type="text" placeholder="Coupon code" aria-label="Coupon code" />
              <button class="btn ghost" type="submit">Apply coupon</button>
            </form>
            <button
              type="button"
              class="btn ghost"
              [disabled]="store.busy()"
              (click)="update($event)"
            >
              Update Cart
            </button>
          </div>
          <a routerLink="/shop">Continue shopping</a>
        </section>

        <aside class="totals">
          <h2>Cart Totals</h2>
          <p class="row">
            <span>Subtotal</span> <span>{{ rand(cart.subtotal) }}</span>
          </p>
          @if (cart.coupon) {
            <p class="row">
              <span
                >Coupon {{ cart.coupon }}
                <button type="button" class="link" (click)="store.removeCoupon()">
                  Remove
                </button></span
              >
              <span>−{{ rand(cart.discount) }}</span>
            </p>
          }
          <fieldset>
            <legend>Shipment</legend>
            @for (rate of cart.shippingRates; track rate.id) {
              <label class="check">
                <input
                  type="radio"
                  name="rate"
                  [checked]="rate.id === cart.shippingRateId"
                  (change)="store.selectShipping(rate.id)"
                />
                {{ rate.label }}{{ rate.cost ? ': ' + rand(rate.cost) : '' }}
              </label>
            }
          </fieldset>
          <p>Shipping to {{ cart.province }}.</p>
          <p class="row grand">
            <span>Total</span> <strong>{{ rand(cart.total) }}</strong>
          </p>
          <p class="vat">(includes {{ rand(cart.vat) }} VAT)</p>
          <a class="btn" routerLink="/checkout">Proceed to Checkout</a>
        </aside>
      </div>
    }
  `,
})
export class BasketPage {
  protected readonly store = inject(CartStore);
  protected readonly rand = rand;

  protected update(event: Event) {
    const page = (event.target as HTMLElement).closest('section')!;
    for (const field of page.querySelectorAll<HTMLInputElement>('.qty-input')) {
      const line = this.store.cart()?.lines.find((l) => l.key === field.dataset['key']);
      const quantity = field.valueAsNumber;
      if (line && quantity >= 0 && quantity !== line.quantity) {
        void this.store.setQuantity(line.key, quantity);
      }
    }
  }

  protected coupon(event: Event, code: string) {
    event.preventDefault();
    if (code.trim()) void this.store.applyCoupon(code.trim());
  }
}

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatRadioModule,
  ],
  host: { class: 'page checkout' },
  templateUrl: './checkout.html',
})
export class CheckoutPage {
  protected readonly store = inject(CartStore);
  private readonly gateway = inject(CheckoutGateway);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly rand = rand;
  protected readonly provinces = PROVINCES;

  private address() {
    return this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phone: ['', Validators.required],
      company: [''],
      address1: ['', Validators.required],
      address2: [''],
      city: ['', Validators.required],
      province: ['', Validators.required],
      postcode: ['', Validators.required],
      country: ['South Africa', Validators.required],
    });
  }

  protected readonly contact = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    newsletter: [false],
  });
  protected readonly shipping = this.fb.group({
    address: this.address(),
    pickupPoint: [''],
    notes: [''],
  });
  protected readonly billing = this.fb.group({
    same: [true],
    address: this.disabled(this.address()),
    vatNumber: [''],
  });
  protected readonly payment = this.fb.group({
    methodId: ['', Validators.required],
    coupon: [''],
    terms: [false, Validators.requiredTrue],
  });

  protected readonly methods = resource({ loader: () => this.gateway.paymentMethods() });
  protected readonly points = signal<string[]>([]);
  protected readonly placing = signal(false);
  protected readonly error = signal('');
  private readonly methodId = toSignal(this.payment.controls.methodId.valueChanges);

  protected readonly needsPickup = computed(() => {
    const cart = this.store.cart();
    return !!cart?.shippingRates.find((r) => r.id === cart.shippingRateId)?.needsPickupPoint;
  });
  protected readonly description = computed(
    () => this.methods.value()?.find((m) => m.id === this.methodId())?.description,
  );

  private disabled<T extends FormGroup>(group: T): T {
    group.disable();
    return group;
  }

  protected sameAsShipping(same: boolean) {
    if (same) this.billing.controls.address.disable();
    else this.billing.controls.address.enable();
  }

  protected async findPoints() {
    this.points.set(await this.gateway.pickupPoints(this.shipping.controls.pickupPoint.value));
  }

  protected pickupMissing() {
    return this.needsPickup() && !this.shipping.controls.pickupPoint.value.trim();
  }

  protected leaveShipping(event: Event) {
    this.shipping.markAllAsTouched();
    // Block the step until a pickup point is named for pickup delivery.
    if (this.pickupMissing()) event.stopImmediatePropagation();
    this.error.set(
      this.pickupMissing() ? 'Fill in your closest Pudo or Courier Guy location.' : '',
    );
  }

  protected applyCoupon() {
    const code = this.payment.controls.coupon.value.trim();
    if (code) void this.store.applyCoupon(code);
  }

  protected async place() {
    for (const group of [this.contact, this.shipping, this.billing, this.payment]) {
      group.markAllAsTouched();
    }
    const invalid =
      this.contact.invalid ||
      this.shipping.invalid ||
      this.billing.invalid ||
      this.payment.invalid ||
      this.pickupMissing();
    if (invalid) {
      this.error.set('Please complete all required fields and accept the terms and conditions.');
      return;
    }
    this.error.set('');
    this.placing.set(true);
    try {
      const shipping = this.shipping.getRawValue();
      const billing = this.billing.getRawValue();
      const order = await this.gateway.placeOrder({
        ...this.contact.getRawValue(),
        shipping: shipping.address as Address,
        billing: (billing.same ? shipping.address : billing.address) as Address,
        vatNumber: billing.vatNumber,
        pickupPoint: this.needsPickup() ? shipping.pickupPoint : '',
        notes: shipping.notes,
        paymentMethodId: this.payment.controls.methodId.value,
      });
      await this.store.reload();
      if (order.redirectUrl) location.assign(order.redirectUrl);
      else await this.router.navigate(['/order-received', order.number]);
    } catch (e) {
      this.error.set((e as Error).message);
    } finally {
      this.placing.set(false);
    }
  }
}

@Component({
  imports: [RouterLink],
  host: { class: 'page order-received' },
  template: `
    @if (order.value(); as o) {
      <h1 class="page-title">Order received</h1>
      <p class="demo-note">
        This is a demo. No order was sent to the shop and no payment was taken.
      </p>
      <p>
        Order <strong>{{ o.number }}</strong> · {{ rand(o.total) }} · {{ o.paymentMethod.label }}
      </p>
      <ul>
        @for (line of o.lines; track line.key) {
          <li>{{ line.quantity }} × {{ line.name }}: {{ rand(line.subtotal) }}</li>
        }
      </ul>
      @if (o.paymentMethod.id === 'bacs') {
        <p>The live shop shows its bank details here. Use your order number as the reference.</p>
      }
      <p>A confirmation would be sent to {{ o.email }}.</p>
      <a class="btn" routerLink="/shop">Continue shopping</a>
    } @else if (!order.isLoading()) {
      <p class="empty">We could not find that order.</p>
    }
  `,
})
export class OrderReceivedPage {
  readonly number = input.required<string>();
  private readonly gateway = inject(CheckoutGateway);
  protected readonly rand = rand;
  protected readonly order = resource({
    params: () => this.number(),
    loader: ({ params }) => this.gateway.order(params),
  });
}
