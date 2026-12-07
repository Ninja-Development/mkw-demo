/** The one place that decides where shop data comes from. Swap these to go live. */
import { Provider } from '@angular/core';
import {
  AccountGateway,
  BookingGateway,
  CartGateway,
  CatalogGateway,
  CheckoutGateway,
  ContentGateway,
  EngagementGateway,
} from '../core/gateways';
import { MockCatalog, MockContent } from './mock/mock-catalog';
import { MockAccount, MockBooking, MockCart, MockCheckout, MockEngagement } from './mock/mock-shop';

export const SHOP_PROVIDERS: Provider[] = [
  MockCatalog,
  MockCart,
  { provide: CatalogGateway, useExisting: MockCatalog },
  { provide: CartGateway, useExisting: MockCart },
  { provide: CheckoutGateway, useClass: MockCheckout },
  { provide: AccountGateway, useClass: MockAccount },
  { provide: ContentGateway, useClass: MockContent },
  { provide: EngagementGateway, useClass: MockEngagement },
  { provide: BookingGateway, useClass: MockBooking },
];
