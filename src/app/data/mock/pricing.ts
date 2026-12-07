/**
 * Imitates the shop's pricing rules (docs/site-map.md §5.1). Used by the mock only:
 * with WooCommerce the server does all of this.
 */
import { AddToCart, Cart, CartLine, Product, ShippingRate } from '../../core/models';

export const FREE_DELIVERY_FROM = 800;
export const DEMO_COUPON = 'DEMO10';

export interface StoredLine extends AddToCart {
  key: string;
}

export interface StoredCart {
  lines: StoredLine[];
  coupon: string | null;
  shippingRateId: string;
  province: string;
}

export const emptyCart = (): StoredCart => ({
  lines: [],
  coupon: null,
  shippingRateId: '',
  province: 'Free State',
});

const cents = (n: number) => Math.round(n * 100) / 100;

export function lineKey(item: AddToCart): string {
  const sorted = (o: Record<string, unknown> = {}) =>
    Object.keys(o)
      .sort()
      .map((k) => `${k}=${String(o[k])}`)
      .join('&');
  return `${item.slug}|${sorted(item.attributes)}|${sorted(item.addons)}`;
}

/** Throws when the choice cannot be bought. */
export function resolveItem(product: Product, item: AddToCart) {
  if (product.stock !== 'instock') throw new Error(`“${product.name}” is out of stock.`);
  if (!Number.isInteger(item.quantity) || item.quantity < 1) {
    throw new Error('Choose a quantity of 1 or more.');
  }
  const options: string[] = [];
  let base = product.price;
  let regular = product.regularPrice;

  if (product.type === 'variable') {
    const variation = product.variations.find((v) =>
      product.attributes.every((a) => {
        const wanted = v.attributes[a.name];
        const chosen = item.attributes?.[a.name];
        return !!chosen && (!wanted || wanted === chosen);
      }),
    );
    if (!variation) throw new Error('Please choose the product options first.');
    if (!variation.inStock) throw new Error('That option is out of stock.');
    base = variation.price;
    regular = variation.regularPrice;
    for (const attribute of product.attributes) {
      const chosen = item.attributes![attribute.name];
      options.push(
        `${attribute.label}: ${attribute.options.find((o) => o.value === chosen)?.label ?? chosen}`,
      );
    }
  }

  let extras = 0;
  for (const group of product.addons) {
    const chosen = group.options.filter((o) => item.addons?.[group.id]?.includes(o.id));
    if (group.required && !chosen.length) throw new Error(`Please choose: ${group.label}`);
    for (const option of chosen) {
      extras += option.price;
      options.push(option.label);
    }
  }
  return { base, extras, options, onSale: base < regular };
}

export function bulkPercent(product: Product, quantity: number): number {
  return product.bulkDiscounts
    .filter((d) => quantity >= d.minQty)
    .reduce((best, d) => Math.max(best, d.percentOff), 0);
}

export function shippingRates(subtotal: number): ShippingRate[] {
  const free = subtotal >= FREE_DELIVERY_FROM;
  return [
    {
      id: free ? 'free_shipping:9' : 'flat_rate:16',
      label: `${free ? 'Free ' : ''}Pudo Pickup Point Delivery (3 to 5 Bus days)`,
      cost: free ? 0 : 49,
      needsPickupPoint: true,
    },
    {
      id: 'flat_rate:11',
      label: 'Fastest Door-to-Door via The Courier Guy (2 to 4 Bus. days)',
      cost: 99.95,
      needsPickupPoint: false,
    },
  ];
}

export function priceCart(stored: StoredCart, products: Product[]): Cart {
  const lines: CartLine[] = [];
  let couponBase = 0;
  for (const line of stored.lines) {
    const product = products.find((p) => p.slug === line.slug);
    if (!product) continue;
    const { base, extras, options, onSale } = resolveItem(product, line);
    const unitPrice = cents(base * (1 - bulkPercent(product, line.quantity) / 100) + extras);
    const subtotal = cents(unitPrice * line.quantity);
    if (!onSale) couponBase += subtotal;
    lines.push({
      key: line.key,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      options,
      quantity: line.quantity,
      listPrice: cents(base + extras),
      unitPrice,
      subtotal,
    });
  }

  const subtotal = cents(lines.reduce((sum, l) => sum + l.subtotal, 0));
  // Vouchers do not apply to sale items.
  const discount = stored.coupon === DEMO_COUPON ? cents(couponBase * 0.1) : 0;
  const rates = shippingRates(subtotal);
  const rate = rates.find((r) => r.id === stored.shippingRateId) ?? rates[0];
  const shipping = lines.length ? rate.cost : 0;
  const total = cents(subtotal - discount + shipping);

  return {
    lines,
    count: lines.reduce((sum, l) => sum + l.quantity, 0),
    subtotal,
    coupon: stored.coupon,
    discount,
    shippingRates: rates,
    shippingRateId: rate.id,
    shipping,
    total,
    vat: cents((total * 15) / 115),
    province: stored.province,
  };
}
