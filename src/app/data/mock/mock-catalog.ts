/** Catalogue and content served from the snapshot in docs/. No calls to the live shop. */
import { Injectable } from '@angular/core';
import { CatalogGateway, ContentGateway } from '../../core/gateways';
import {
  Category,
  Paged,
  Post,
  PostSummary,
  Product,
  ProductQuery,
  SortKey,
} from '../../core/models';
import { CATEGORY_ALIASES, CATEGORY_NAMES } from '../../core/site-config';

export const PER_PAGE = 48;

export interface CatalogFile {
  products: Product[];
  categories: { path: string; productSlugs: string[] }[];
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('The shop data could not be loaded.');
  return (await response.json()) as T;
}

const SORTS: Record<SortKey, (a: Product, b: Product) => number> = {
  menu_order: (a, b) => a.name.localeCompare(b.name),
  popularity: (a, b) => (b.rating?.count ?? 0) - (a.rating?.count ?? 0),
  rating: (a, b) => (b.rating?.average ?? 0) - (a.rating?.average ?? 0),
  date: (a, b) => b.id - a.id,
  price: (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

export function queryProducts(file: CatalogFile, query: ProductQuery): Paged<Product> {
  // Out-of-stock products are hidden from listings and search, as on the old shop.
  let items = file.products.filter((p) => p.stock === 'instock');
  if (query.category !== undefined) {
    const slugs = categorySlugs(file, query.category);
    items = items.filter((p) => slugs.has(p.slug));
  }
  const terms = (query.search ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length) {
    items = items.filter((p) => {
      const text = `${p.name} ${p.sku ?? ''} ${p.descriptionHtml.replace(/<[^>]+>/g, ' ')}`;
      const haystack = text.toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }
  items.sort(SORTS[query.sort ?? 'menu_order'] ?? SORTS.menu_order);
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const page = Math.min(Math.max(1, query.page ?? 1), pages);
  return {
    items: items.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    total: items.length,
    page,
    pages,
  };
}

/** A parent category holds everything its children hold. */
function categorySlugs(file: CatalogFile, path: string): Set<string> {
  const real = CATEGORY_ALIASES[path] ?? path;
  return new Set(
    file.categories
      .filter((c) => c.path === real || c.path.startsWith(`${real}/`))
      .flatMap((c) => c.productSlugs),
  );
}

@Injectable()
export class MockCatalog extends CatalogGateway {
  private file?: Promise<CatalogFile>;

  load(): Promise<CatalogFile> {
    return (this.file ??= getJson<CatalogFile>('data/catalog.json').catch((error) => {
      this.file = undefined;
      throw error;
    }));
  }

  async products(query: ProductQuery) {
    return queryProducts(await this.load(), query);
  }

  async product(slug: string) {
    return (await this.load()).products.find((p) => p.slug === slug) ?? null;
  }

  async related(slug: string) {
    const { products } = await this.load();
    const current = products.find((p) => p.slug === slug);
    if (!current) return [];
    return products
      .filter(
        (p) =>
          p.slug !== slug &&
          p.stock === 'instock' &&
          p.categories.some((c) => current.categories.includes(c)),
      )
      .slice(0, 4);
  }

  async category(path: string): Promise<Category | null> {
    const file = await this.load();
    const real = CATEGORY_ALIASES[path] ?? path;
    const name = CATEGORY_NAMES[real];
    if (!name) return null;
    const slugs = categorySlugs(file, real);
    const stocked = file.products.filter((p) => slugs.has(p.slug) && p.stock === 'instock');
    return { path: real, name, image: stocked[0]?.images[0] ?? null, count: stocked.length };
  }
}

@Injectable()
export class MockContent extends ContentGateway {
  private file?: Promise<{ posts: Post[]; pages: Record<string, { html: string }> }>;

  private load() {
    return (this.file ??= getJson<{ posts: Post[]; pages: Record<string, { html: string }> }>(
      'data/content.json',
    ).catch((error) => {
      this.file = undefined;
      throw error;
    }));
  }

  async posts(page: number, perPage: number): Promise<Paged<PostSummary>> {
    const { posts } = await this.load();
    const pages = Math.max(1, Math.ceil(posts.length / perPage));
    const current = Math.min(Math.max(1, page), pages);
    return {
      items: posts.slice((current - 1) * perPage, current * perPage),
      total: posts.length,
      page: current,
      pages,
    };
  }

  async post(slug: string) {
    return (await this.load()).posts.find((p) => p.slug === slug) ?? null;
  }

  async page(slug: string) {
    return (await this.load()).pages[slug]?.html ?? '';
  }
}
