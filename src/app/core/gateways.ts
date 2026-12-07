/**
 * The boundary between the UI and the shop. Pages depend only on these classes.
 * To move to WooCommerce, implement them and change `data/providers.ts`.
 * See docs/woocommerce-port.md.
 *
 * Failures are thrown as `Error` with a message fit to show the shopper.
 */
import {
  AddToCart,
  Booking,
  BookingService,
  Cart,
  Category,
  CheckoutDetails,
  ContactMessage,
  Order,
  Paged,
  PaymentMethod,
  Post,
  PostSummary,
  PriceListRequest,
  Product,
  ProductQuery,
  Review,
  User,
} from './models';

export abstract class CatalogGateway {
  abstract products(query: ProductQuery): Promise<Paged<Product>>;
  abstract product(slug: string): Promise<Product | null>;
  abstract related(slug: string): Promise<Product[]>;
  abstract category(path: string): Promise<Category | null>;
}

export abstract class CartGateway {
  abstract load(): Promise<Cart>;
  abstract add(item: AddToCart): Promise<Cart>;
  abstract setQuantity(key: string, quantity: number): Promise<Cart>;
  abstract remove(key: string): Promise<Cart>;
  abstract applyCoupon(code: string): Promise<Cart>;
  abstract removeCoupon(): Promise<Cart>;
  abstract selectShipping(rateId: string): Promise<Cart>;
  abstract setProvince(province: string): Promise<Cart>;
}

export abstract class CheckoutGateway {
  abstract paymentMethods(): Promise<PaymentMethod[]>;
  abstract pickupPoints(search: string): Promise<string[]>;
  abstract placeOrder(details: CheckoutDetails): Promise<Order>;
  abstract order(number: string): Promise<Order | null>;
}

export abstract class AccountGateway {
  abstract current(): Promise<User | null>;
  abstract login(username: string, password: string, remember: boolean): Promise<User>;
  abstract socialLogin(): Promise<User>;
  abstract register(email: string): Promise<void>;
  abstract lostPassword(username: string): Promise<void>;
  abstract logout(): Promise<void>;
  abstract orders(): Promise<Order[]>;
}

export abstract class ContentGateway {
  abstract posts(page: number, perPage: number): Promise<Paged<PostSummary>>;
  abstract post(slug: string): Promise<Post | null>;
  /** HTML body of an information page, by its old URL slug. */
  abstract page(slug: string): Promise<string>;
}

export abstract class EngagementGateway {
  abstract contact(message: ContactMessage): Promise<void>;
  abstract priceList(request: PriceListRequest): Promise<void>;
  abstract subscribe(email: string): Promise<void>;
  abstract review(review: Review): Promise<void>;
}

export abstract class BookingGateway {
  abstract services(): Promise<BookingService[]>;
  abstract slots(serviceId: number, date: string): Promise<string[]>;
  abstract book(booking: Booking): Promise<void>;
}
