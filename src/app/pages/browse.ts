/** Home, shop and group landings, product listings and search. */
import { Component, DestroyRef, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CatalogGateway } from '../core/gateways';
import { SortKey } from '../core/models';
import { HERO_SLIDES, HOME_TILES, LANDINGS, Tile } from '../core/site-config';
import { ProductCard, categoryImage } from '../shared/shared';

@Component({
  selector: 'app-tiles',
  imports: [RouterLink],
  template: `
    <ul class="tiles">
      @for (tile of withImages.value() ?? tiles(); track tile.label) {
        <li class="tile">
          <a [routerLink]="tile.url">
            @if (tile.src) {
              <img [src]="tile.src" alt="" loading="lazy" />
            }
            <span class="tile-label">{{ tile.label }}</span>
            <span class="tile-cta">Shop now</span>
          </a>
        </li>
      }
    </ul>
  `,
})
export class Tiles {
  readonly tiles = input.required<(Tile & { src?: string | null })[]>();
  private readonly catalog = inject(CatalogGateway);
  protected readonly withImages = resource({
    params: () => this.tiles(),
    loader: ({ params }) =>
      Promise.all(
        params.map(async (t) => ({ ...t, src: await categoryImage(this.catalog, t.image) })),
      ),
  });
}

@Component({
  imports: [RouterLink, Tiles],
  host: { class: 'page home' },
  template: `
    <section class="hero" aria-roledescription="carousel">
      @let slide = slides[index()];
      <div class="hero-copy">
        <h1>{{ slide.title }}</h1>
        <p>{{ slide.text }}</p>
        <a class="btn" [routerLink]="slide.url">Shop Now</a>
      </div>
      @if (images.value(); as srcs) {
        <img class="hero-image" [src]="srcs[index()]" alt="" />
      }
      <div class="hero-nav">
        <button type="button" aria-label="Previous slide" (click)="move(-1)">‹</button>
        <span>{{ index() + 1 }} / {{ slides.length }}</span>
        <button type="button" aria-label="Next slide" (click)="move(1)">›</button>
      </div>
    </section>

    <section class="home-categories">
      <h2>Shop by Category</h2>
      <p class="lead">Variety of products to choose from</p>
      <app-tiles [tiles]="categories" />
    </section>

    <section class="home-reviews">
      <h2>Read Our Reviews</h2>
      <ul class="platforms">
        @for (name of ['Google', 'Hellopeter', 'Facebook']; track name) {
          <li>
            <a routerLink="/my-kleine-winkel-reviews">{{ name }}</a>
          </li>
        }
      </ul>
    </section>

    <section class="home-new">
      <h2>Explore What's New</h2>
      <ul class="features">
        @for (f of features; track f.title) {
          <li>
            <h3>{{ f.title }}</h3>
            <p>{{ f.count }}</p>
            <a class="btn ghost" [routerLink]="f.url">Shop Now</a>
          </li>
        }
      </ul>
    </section>

    <section class="home-about">
      <h2>Who are we?</h2>
      <p><strong>Welcome to My Kleine Winkel, your go-to online store!</strong></p>
      <p>
        This is where style meets your home, safety protects your life, and Wi-Fi connects your
        world. From home and living must-haves to smart safety gadgets and networking gear, it is
        all here under one roof.
      </p>
      <ul class="badges">
        <li>Affordable Products</li>
        <li>100% Original</li>
        <li>Great Quality</li>
      </ul>
      <a class="btn ghost" routerLink="/about-us">Read More</a>
    </section>

    <section class="home-pricelist">
      <h2>Download our complete price list</h2>
      <p>100% secure, your information will not be shared.</p>
      <a class="btn" routerLink="/product-download">Download now</a>
    </section>

    <section class="home-info">
      <ul class="info-cards">
        <li>
          <h3>Nationwide Delivery</h3>
          <p>We deliver with The Courier Guy and Pudo, partners we trust with your parcel.</p>
        </li>
        <li>
          <h3>Secure Payments</h3>
          <p>Pay by card or EFT. 100% secure and safe.</p>
        </li>
        <li>
          <h3>WhatsApp</h3>
          <p>Use the WhatsApp button to connect with us.</p>
        </li>
        <li>
          <h3>Need help? Get in touch</h3>
          <p>Mon to Fri 09:00 to 19:00, Sat 09:00 to 13:00. Closed Sundays and public holidays.</p>
        </li>
      </ul>
      <a class="btn" routerLink="/shop">View Our Products</a>
    </section>

    <section class="home-help">
      <h2>Not comfortable with online shopping?</h2>
      <p>Fill in your details and we will contact you.</p>
      <a class="btn ghost" routerLink="/contact-us">Contact Me</a>
    </section>
  `,
})
export class HomePage {
  private readonly catalog = inject(CatalogGateway);
  protected readonly slides = HERO_SLIDES;
  protected readonly categories = HOME_TILES;
  protected readonly features = [
    { title: 'Monthly Specials', count: '10+ Products', url: '/product-category/monthly-specials' },
    { title: 'Solar Lights & Lighting', count: '25+ Products', url: '/solar-lights-and-lighting' },
    { title: 'CCTV Cameras', count: '29+ Products', url: '/cctv-cameras' },
    {
      title: 'Personal Protection Gear',
      count: '25+ Products',
      url: '/personal-protection-gear-2',
    },
  ];
  protected readonly index = signal(0);
  protected readonly images = resource({
    loader: () => Promise.all(HERO_SLIDES.map((s) => categoryImage(this.catalog, s.image))),
  });

  constructor() {
    const timer = setInterval(() => this.move(1), 7000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected move(step: number) {
    this.index.update((i) => (i + step + HERO_SLIDES.length) % HERO_SLIDES.length);
  }
}

@Component({
  imports: [Tiles],
  host: { class: 'page landing' },
  template: `
    <h1 class="page-title">{{ landing().title }}</h1>
    <app-tiles [tiles]="landing().tiles" />
  `,
})
export class LandingPage {
  /** Set from route data. */
  readonly landingKey = input.required<string>();
  protected readonly landing = computed(() => LANDINGS[this.landingKey()]);
}

/** One component for category listings and search results. */
@Component({
  imports: [ProductCard],
  host: { class: 'page listing' },
  template: `
    <h1 class="page-title">{{ title() }}</h1>

    @if (path() === undefined) {
      <form class="search page-search" role="search" (submit)="search($event, q.value)">
        <input #q type="search" [value]="s() ?? ''" aria-label="Search" placeholder="Search..." />
        <button type="submit">Search</button>
      </form>
    }

    @if (results.error()) {
      <p class="form-error">The products could not be loaded.</p>
    } @else if (results.value(); as page) {
      @if (page.total) {
        <div class="listing-bar">
          <p>
            Showing {{ page.items.length === page.total ? 'all' : page.items.length + ' of' }}
            {{ page.total }} result{{ page.total === 1 ? '' : 's' }}
          </p>
          <label>
            Sort
            <select #sort (change)="go({ orderby: sort.value, page: null })">
              @for (o of sorts; track o.value) {
                <option [value]="o.value" [selected]="o.value === (orderby() ?? 'menu_order')">
                  {{ o.label }}
                </option>
              }
            </select>
          </label>
        </div>
        <div class="product-grid">
          @for (product of page.items; track product.id) {
            <app-product-card [product]="product" />
          }
        </div>
        @if (page.pages > 1) {
          <nav class="pager" aria-label="Pages">
            @for (n of numbers(page.pages); track n) {
              <button type="button" [class.active]="n === page.page" (click)="go({ page: n })">
                {{ n }}
              </button>
            }
          </nav>
        }
      } @else {
        <p class="empty">Products not found. It seems we can't find what you're looking for.</p>
      }
    } @else {
      <p class="loading">Loading…</p>
    }
  `,
})
export class ListingPage {
  /** Category path; undefined for search. */
  readonly path = input<string>();
  readonly s = input<string>();
  readonly orderby = input<SortKey>();
  readonly page = input<string>();

  private readonly catalog = inject(CatalogGateway);
  private readonly router = inject(Router);

  protected readonly sorts: { value: SortKey; label: string }[] = [
    { value: 'menu_order', label: 'Default sorting' },
    { value: 'popularity', label: 'Sort by popularity' },
    { value: 'rating', label: 'Sort by average rating' },
    { value: 'date', label: 'Sort by latest' },
    { value: 'price', label: 'Sort by price: low to high' },
    { value: 'price-desc', label: 'Sort by price: high to low' },
  ];

  private readonly category = resource({
    params: () => this.path(),
    loader: async ({ params }) => {
      const found = await this.catalog.category(params);
      // The old shop sends unknown addresses to the shop page.
      if (!found) void this.router.navigateByUrl('/shop', { replaceUrl: true });
      return found;
    },
  });

  protected readonly title = computed(() => {
    if (this.path() !== undefined) return this.category.value()?.name ?? '';
    return this.s() ? `Search results for “${this.s()}”` : 'Search';
  });

  protected readonly results = resource({
    params: () => ({
      category: this.path(),
      search: this.s(),
      sort: this.orderby(),
      page: Number(this.page() ?? 1),
    }),
    loader: ({ params }) => this.catalog.products(params),
  });

  protected numbers(count: number) {
    return Array.from({ length: count }, (_, i) => i + 1);
  }

  protected go(queryParams: Record<string, unknown>) {
    void this.router.navigate([], { queryParams, queryParamsHandling: 'merge' });
  }

  protected search(event: Event, value: string) {
    event.preventDefault();
    this.go({ s: value.trim() || null, page: null });
  }
}
