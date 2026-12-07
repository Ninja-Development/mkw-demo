/** Cart, checkout, account, forms and booking, all simulated in the browser. */
import { Injectable, inject } from '@angular/core';
import {
  AccountGateway,
  BookingGateway,
  CartGateway,
  CheckoutGateway,
  EngagementGateway,
} from '../../core/gateways';
import {
  AddToCart,
  Booking,
  BookingService,
  Cart,
  CheckoutDetails,
  Order,
  PaymentMethod,
  User,
} from '../../core/models';
import { MockCatalog } from './mock-catalog';
import { DEMO_COUPON, StoredCart, emptyCart, lineKey, priceCart, resolveItem } from './pricing';
import { read, write } from './storage';

const CART = 'mkw.cart';
const ORDERS = 'mkw.orders';
const USER = 'mkw.user';

@Injectable()
export class MockCart extends CartGateway {
  private readonly catalog = inject(MockCatalog);

  private async change(edit: (cart: StoredCart) => void = () => {}): Promise<Cart> {
    const { products } = await this.catalog.load();
    const stored = read<StoredCart>(CART, emptyCart());
    // Drop lines that the current catalogue can no longer sell.
    stored.lines = stored.lines.filter((line) => {
      const product = products.find((p) => p.slug === line.slug);
      try {
        return !!product && !!resolveItem(product, line);
      } catch {
        return false;
      }
    });
    edit(stored);
    const cart = priceCart(stored, products);
    stored.shippingRateId = cart.shippingRateId;
    write(CART, stored);
    return cart;
  }

  load() {
    return this.change();
  }

  async add(item: AddToCart) {
    const product = await this.catalog.product(item.slug);
    if (!product) throw new Error('That product is no longer available.');
    resolveItem(product, item);
    return this.change((cart) => {
      const key = lineKey(item);
      const existing = cart.lines.find((l) => l.key === key);
      if (existing) existing.quantity += item.quantity;
      else cart.lines.push({ ...item, key });
    });
  }

  setQuantity(key: string, quantity: number) {
    return this.change((cart) => {
      if (quantity < 1) cart.lines = cart.lines.filter((l) => l.key !== key);
      else {
        const line = cart.lines.find((l) => l.key === key);
        if (line) line.quantity = Math.floor(quantity);
      }
    });
  }

  remove(key: string) {
    return this.setQuantity(key, 0);
  }

  async applyCoupon(code: string) {
    if (code.trim().toUpperCase() !== DEMO_COUPON) {
      throw new Error(`Coupon “${code}” does not exist. In this demo, try ${DEMO_COUPON}.`);
    }
    return this.change((cart) => (cart.coupon = DEMO_COUPON));
  }

  removeCoupon() {
    return this.change((cart) => (cart.coupon = null));
  }

  selectShipping(rateId: string) {
    return this.change((cart) => (cart.shippingRateId = rateId));
  }

  setProvince(province: string) {
    return this.change((cart) => (cart.province = province));
  }

  clear() {
    write(CART, emptyCart());
  }
}

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'walletdoc',
    label: 'Card payment via Walletdoc (Recommended)',
    description: 'Pay with your credit or debit card via Walletdoc.',
  },
  { id: 'bank2bank', label: 'Bank2Bank EFT', description: 'You will be redirected to Walletdoc.' },
  {
    id: 'ozow',
    label: 'Ozow',
    description: 'PayShap | Capitec Pay | Pay by bank | Voucher. Pay with Ozow Secure Payments.',
  },
  {
    id: 'bacs',
    label: 'Direct bank transfer (EFT Payments)',
    description:
      'Pay directly into our bank account; bank details are shown after you place your order. ' +
      'Use your order number as reference and send proof of payment to verkope@mkwinkel.co.za.',
  },
];

@Injectable()
export class MockCheckout extends CheckoutGateway {
  private readonly cart = inject(MockCart);

  async paymentMethods() {
    return PAYMENT_METHODS;
  }

  async pickupPoints(search: string) {
    const place = search.trim() || 'Bloemfontein';
    // Placeholders: the live selector is provided by the courier.
    return [`Demo Pudo locker, ${place}`, `Demo Courier Guy kiosk, ${place}`];
  }

  async placeOrder(details: CheckoutDetails): Promise<Order> {
    const cart = await this.cart.load();
    const method = PAYMENT_METHODS.find((m) => m.id === details.paymentMethodId);
    if (!cart.lines.length) throw new Error('Your basket is empty.');
    if (!method) throw new Error('Choose a payment method.');
    const order: Order = {
      number: `DEMO-${Date.now().toString().slice(-6)}`,
      placedAt: new Date().toISOString(),
      email: details.email,
      paymentMethod: method,
      lines: cart.lines,
      total: cart.total,
    };
    write(ORDERS, [order, ...read<Order[]>(ORDERS, [])]);
    this.cart.clear();
    return order;
  }

  async order(number: string) {
    return read<Order[]>(ORDERS, []).find((o) => o.number === number) ?? null;
  }
}

@Injectable()
export class MockAccount extends AccountGateway {
  async current() {
    return read<User | null>(USER, null);
  }

  async login(username: string, password: string) {
    if (!username || !password) throw new Error('Enter your username and password.');
    const user = {
      email: username.includes('@') ? username : `${username}@example.com`,
      name: username.split('@')[0],
    };
    write(USER, user);
    return user;
  }

  socialLogin() {
    return this.login('google.shopper@example.com', 'demo');
  }

  async register() {}

  async lostPassword() {}

  async logout() {
    write(USER, null);
  }

  async orders() {
    const user = await this.current();
    return user ? read<Order[]>(ORDERS, []) : [];
  }
}

/** Nothing is sent anywhere. */
@Injectable()
export class MockEngagement extends EngagementGateway {
  async contact() {}
  async priceList() {}
  async subscribe() {}
  async review() {}
}

@Injectable()
export class MockBooking extends BookingGateway {
  async services(): Promise<BookingService[]> {
    return [
      'IOT Sim Card Management System',
      'Panic Button for Business',
      'Panic Button for Personal',
      'SNO 4G Solar Sim Card Camera',
      'SNO Solar Wifi Camera',
    ].map((name, index) => ({ id: index + 1, name, minutes: 30 }));
  }

  async slots(_serviceId: number, date: string) {
    const day = new Date(`${date}T12:00:00`).getDay();
    if (day === 0) return [];
    const last = day === 6 ? 12 : 18;
    return Array.from({ length: last - 8 }, (_, i) => `${String(i + 9).padStart(2, '0')}:00`);
  }

  async book(_booking: Booking) {}
}
