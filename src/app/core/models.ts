/** Domain models. All money values are rand (not cents) and include VAT. */

export interface Product {
  id: number;
  slug: string;
  name: string;
  type: 'simple' | 'variable';
  price: number;
  priceMax?: number;
  regularPrice: number;
  stock: 'instock' | 'outofstock';
  sku: string | null;
  categories: string[];
  breadcrumb: string[];
  attributes: ProductAttribute[];
  variations: Variation[];
  addons: AddonGroup[];
  bulkDiscounts: { minQty: number; percentOff: number }[];
  rating: { average: number; count: number } | null;
  images: string[];
  descriptionHtml: string;
}

export interface ProductAttribute {
  name: string;
  label: string;
  options: { value: string; label: string }[];
}

export interface Variation {
  attributes: Record<string, string>;
  price: number;
  regularPrice: number;
  inStock: boolean;
  sku: string | null;
}

export interface AddonGroup {
  id: string;
  label: string;
  input: 'select' | 'checkbox';
  required: boolean;
  options: { id: string; label: string; price: number }[];
}

export type SortKey = 'menu_order' | 'popularity' | 'rating' | 'date' | 'price' | 'price-desc';

export interface ProductQuery {
  category?: string;
  search?: string;
  sort?: SortKey;
  page?: number;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface Category {
  path: string;
  name: string;
  image: string | null;
  count: number;
}

export interface AddToCart {
  slug: string;
  quantity: number;
  /** Chosen attribute values, keyed by attribute name. Variable products only. */
  attributes?: Record<string, string>;
  /** Chosen add-on option ids, keyed by add-on group id. */
  addons?: Record<string, string[]>;
}

export interface CartLine {
  key: string;
  productId: number;
  slug: string;
  name: string;
  image: string;
  options: string[];
  quantity: number;
  /** Unit price before bulk discount. */
  listPrice: number;
  unitPrice: number;
  subtotal: number;
}

export interface ShippingRate {
  id: string;
  label: string;
  cost: number;
  needsPickupPoint: boolean;
}

/** Totals are always computed by the gateway (the shop), never by the UI. */
export interface Cart {
  lines: CartLine[];
  count: number;
  subtotal: number;
  coupon: string | null;
  discount: number;
  shippingRates: ShippingRate[];
  shippingRateId: string;
  shipping: number;
  total: number;
  vat: number;
  province: string;
}

export interface PaymentMethod {
  id: string;
  label: string;
  description: string;
}

export interface Address {
  firstName: string;
  lastName: string;
  phone: string;
  company: string;
  address1: string;
  address2: string;
  city: string;
  province: string;
  postcode: string;
  country: string;
}

export interface CheckoutDetails {
  email: string;
  newsletter: boolean;
  shipping: Address;
  billing: Address;
  vatNumber: string;
  pickupPoint: string;
  notes: string;
  paymentMethodId: string;
}

export interface Order {
  number: string;
  placedAt: string;
  email: string;
  paymentMethod: PaymentMethod;
  lines: CartLine[];
  total: number;
  /** A real gateway returns this to send the shopper to the payment provider. */
  redirectUrl?: string;
}

export interface User {
  email: string;
  name: string;
}

export interface PostSummary {
  slug: string;
  title: string;
  date: string | null;
  image: string | null;
  excerpt: string;
}

export interface Post extends PostSummary {
  html: string;
}

export interface ContactMessage {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  questions: string[];
  message: string;
}

export interface PriceListRequest {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}

export interface Review {
  productId: number;
  rating: number;
  text: string;
}

export interface BookingService {
  id: number;
  name: string;
  minutes: number;
}

export interface Booking {
  serviceId: number;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
}
