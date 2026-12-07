/** Rules observed on the old shop (docs/site-map.md §3.4 and §5.1), against the real snapshot. */
import catalog from '../../../../docs/catalog.json';
import { CATEGORY_NAMES, LANDINGS, MENU, MenuLink, isOpen } from '../../core/site-config';
import { CatalogFile, queryProducts } from './mock-catalog';
import { DEMO_COUPON, StoredCart, emptyCart, lineKey, priceCart } from './pricing';
import { AddToCart } from '../../core/models';

const file = catalog as unknown as CatalogFile;
const cart = (...items: AddToCart[]): StoredCart => ({
  ...emptyCart(),
  lines: items.map((i) => ({ ...i, key: lineKey(i) })),
});
const fogger = (quantity: number) => ({ slug: 'grenade-pepper-fogger', quantity });

describe('pricing', () => {
  it('matches the totals seen on the live basket for 1 item', () => {
    const result = priceCart(cart(fogger(1)), file.products);
    expect(result.shippingRateId).toBe('flat_rate:16');
    expect(result.total).toBe(284);
    expect(result.vat).toBe(37.04);
  });

  it('applies the bulk discount and free pickup delivery for 5 items', () => {
    const result = priceCart(cart(fogger(5)), file.products);
    expect(result.lines[0].unitPrice).toBe(223.25);
    expect(result.total).toBe(1116.25);
    expect(result.shippingRateId).toBe('free_shipping:9');
    expect(result.vat).toBe(145.6);
  });

  it('never makes door-to-door free', () => {
    const stored = { ...cart(fogger(5)), shippingRateId: 'flat_rate:11' };
    expect(priceCart(stored, file.products).shipping).toBe(99.95);
  });

  it('keeps vouchers off sale items', () => {
    const sale = file.products.find(
      (p) => p.type === 'simple' && p.stock === 'instock' && p.price < p.regularPrice,
    )!;
    const stored = { ...cart({ slug: sale.slug, quantity: 1 }), coupon: DEMO_COUPON };
    expect(priceCart(stored, file.products).discount).toBe(0);
  });

  it('requires an option on variable products and prices the chosen one', () => {
    const slug = 'direct-jet-pepper-spray';
    expect(() => priceCart(cart({ slug, quantity: 1 }), file.products)).toThrow();
    const product = file.products.find((p) => p.slug === slug)!;
    const attributes = product.variations[0].attributes;
    const result = priceCart(cart({ slug, quantity: 1, attributes }), file.products);
    expect(result.subtotal).toBe(product.variations[0].price);
  });

  it('adds the price of add-ons', () => {
    const product = file.products.find(
      (p) => p.slug === 'ezviz-eb8-4g-pt-battery-powered-camera-with-solar-panel',
    )!;
    const [memory] = product.addons;
    const addons = { [memory.id]: [memory.options[0].id] };
    const result = priceCart(cart({ slug: product.slug, quantity: 1, addons }), file.products);
    expect(result.subtotal).toBe(product.price + 169);
  });
});

describe('catalogue', () => {
  it('hides out-of-stock products', () => {
    expect(queryProducts(file, {}).total).toBe(112);
  });

  it('includes child categories in a parent', () => {
    expect(queryProducts(file, { category: 'personal-protection-gear' }).total).toBe(25);
    expect(queryProducts(file, { category: 'cctv-cameras' }).total).toBe(33);
  });

  it('pages at 48 and sorts by price', () => {
    const page = queryProducts(file, { sort: 'price', page: 2 });
    expect(page.items.length).toBe(48);
    expect(page.pages).toBe(3);
    expect(page.items[0].price).toBeLessThanOrEqual(page.items[47].price);
  });

  it('has a name for every category the menu and landings link to', () => {
    const links = (items: MenuLink[]): string[] =>
      items.flatMap((i) => [i.url ?? '', ...links(i.children ?? [])]);
    const urls = [
      ...links(MENU),
      ...Object.values(LANDINGS).flatMap((l) => l.tiles.map((t) => t.url)),
    ].filter((u) => u.startsWith('/product-category/'));
    for (const url of urls) expect(CATEGORY_NAMES[url.split('/').slice(2).join('/')]).toBeTruthy();
  });
});

describe('support hours (South African time)', () => {
  it('is open on a weekday morning and closed on Sunday', () => {
    expect(isOpen(new Date('2026-12-07T09:30:00+02:00'))).toBe(true);
    expect(isOpen(new Date('2026-12-06T12:00:00+02:00'))).toBe(false);
    expect(isOpen(new Date('2026-12-05T13:30:00+02:00'))).toBe(false);
  });
});
