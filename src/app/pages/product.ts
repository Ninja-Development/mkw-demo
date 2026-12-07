import {
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  resource,
  signal,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { Router, RouterLink } from '@angular/router';
import { CartStore } from '../core/cart.store';
import { AccountGateway, CatalogGateway, EngagementGateway } from '../core/gateways';
import { AddToCart, Product } from '../core/models';
import { ContentLinks, PriceTag, ProductCard, Stars, rand } from '../shared/shared';

@Component({
  imports: [MatDialogModule],
  template: `
    <button type="button" class="lightbox" mat-dialog-close aria-label="Close image">
      <img [src]="data.src" [alt]="data.alt" />
    </button>
  `,
})
class Lightbox {
  protected readonly data = inject<{ src: string; alt: string }>(MAT_DIALOG_DATA);
}

@Component({
  imports: [RouterLink, MatTabsModule, PriceTag, Stars, ProductCard, ContentLinks],
  host: { class: 'page product-page', '(window:scroll)': 'onScroll()' },
  template: `
    @if (resourceProduct.value(); as p) {
      <article class="pdp">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a routerLink="/">Home</a>
          @for (crumb of p.breadcrumb; track $index) {
            <span>{{ crumb }}</span>
          }
          <span aria-current="page">{{ p.name }}</span>
        </nav>

        <section class="pdp-gallery">
          <button type="button" class="pdp-main-image" title="Zoom" (click)="zoom(p)">
            <img [src]="p.images[image()]" [alt]="p.name" />
          </button>
          @if (p.images.length > 1) {
            <ul class="thumbs">
              @for (src of p.images; track src) {
                <li>
                  <button
                    type="button"
                    [class.active]="$index === image()"
                    [attr.aria-label]="'Show image ' + ($index + 1)"
                    (click)="image.set($index)"
                  >
                    <img [src]="src" alt="" loading="lazy" />
                  </button>
                </li>
              }
            </ul>
          }
        </section>

        <section class="pdp-info">
          <h1>{{ p.name }}</h1>
          @if (p.rating) {
            <p class="pdp-rating">
              <app-stars [value]="p.rating.average" />
              <span>({{ p.rating.count }} customer reviews)</span>
            </p>
          }
          <p class="guarantee">30-day money back guarantee</p>
          <p><a routerLink="/my-kleine-winkel-reviews">Our Reviews</a></p>
          <app-price
            [price]="variation()?.price ?? p.price"
            [max]="variation() ? undefined : p.priceMax"
            [regular]="variation()?.regularPrice ?? p.regularPrice"
          />

          @if (p.stock === 'outofstock') {
            <p class="out-of-stock">Out of stock</p>
          } @else {
            <form class="buy" (submit)="buy($event, p)">
              @for (attribute of p.attributes; track attribute.name) {
                <label class="field">
                  <span>{{ attribute.label }}</span>
                  <select #choice (change)="choose(attribute.name, choice.value)">
                    <option value="">Choose an option</option>
                    @for (o of attribute.options; track o.value) {
                      <option [value]="o.value" [selected]="chosen()[attribute.name] === o.value">
                        {{ o.label }}
                      </option>
                    }
                  </select>
                </label>
              }
              @if (p.attributes.length) {
                <button type="button" class="link" (click)="chosen.set({})">Clear</button>
              }
              @for (group of p.addons; track group.id) {
                @if (group.input === 'select') {
                  <label class="field">
                    <span>{{ group.label }}{{ group.required ? ' *' : '' }}</span>
                    <select #addon (change)="setAddon(group.id, addon.value ? [addon.value] : [])">
                      <option value="">{{ group.required ? 'Select an option…' : 'None' }}</option>
                      @for (o of group.options; track o.id) {
                        <option [value]="o.id">{{ o.label }} (+{{ rand(o.price) }})</option>
                      }
                    </select>
                  </label>
                } @else {
                  <fieldset class="field">
                    <legend>{{ group.label }}</legend>
                    @for (o of group.options; track o.id) {
                      <label class="check">
                        <input
                          #box
                          type="checkbox"
                          (change)="toggleAddon(group.id, o.id, box.checked)"
                        />
                        {{ o.label }} (+{{ rand(o.price) }})
                      </label>
                    }
                  </fieldset>
                }
              }
              <div class="buy-row">
                <label class="qty">
                  <span class="visually-hidden">Quantity</span>
                  <input
                    #qty
                    type="number"
                    min="1"
                    [value]="quantity()"
                    (input)="quantity.set(qty.valueAsNumber)"
                  />
                </label>
                <button class="btn" type="submit" [disabled]="!ready()">Add to Cart</button>
              </div>
            </form>
          }
        </section>

        <section class="pdp-extra">
          @if (p.bulkDiscounts.length && p.stock === 'instock') {
            <div class="bulk">
              <h2>Buy in bulk and get a discount!</h2>
              <ul>
                @for (d of p.bulkDiscounts; track d.minQty) {
                  <li>
                    <span
                      ><strong>Buy {{ d.minQty }} items get {{ d.percentOff }}% OFF</strong> on each
                      product</span
                    >
                    <button
                      type="button"
                      class="btn ghost"
                      [disabled]="!ready()"
                      (click)="add(p, d.minQty)"
                    >
                      Add to Cart
                    </button>
                  </li>
                }
              </ul>
            </div>
          }
          <ul class="trust">
            <li>No-hassle returns</li>
            <li>Satisfaction guaranteed</li>
            <li>Secure checkout</li>
          </ul>
        </section>

        <section class="pdp-tabs">
          <mat-tab-group [mat-stretch-tabs]="false">
            <mat-tab label="Description">
              <div
                class="prose"
                appContentLinks
                [innerHTML]="p.descriptionHtml || 'No description.'"
              ></div>
            </mat-tab>
            @if (p.attributes.length) {
              <mat-tab label="Additional information">
                <table class="spec">
                  <tbody>
                    @for (a of p.attributes; track a.name) {
                      <tr>
                        <th>{{ a.label }}</th>
                        <td>{{ labels(a.options) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </mat-tab>
            }
            <mat-tab [label]="'Reviews (' + (p.rating?.count ?? 0) + ')'">
              <div class="prose">
                @if (p.rating) {
                  <p>Rated {{ p.rating.average }} out of 5 by {{ p.rating.count }} customers.</p>
                } @else {
                  <p>There are no reviews yet.</p>
                }
                @if (user.value()) {
                  @if (reviewed()) {
                    <p class="form-success">Thank you. (Demo: the review was not sent.)</p>
                  } @else {
                    <form class="review-form" (submit)="review($event, p, stars.value, text.value)">
                      <label class="field">
                        <span>Your rating</span>
                        <select #stars>
                          @for (n of [5, 4, 3, 2, 1]; track n) {
                            <option [value]="n">{{ n }}</option>
                          }
                        </select>
                      </label>
                      <label class="field"
                        ><span>Your review *</span><textarea #text required></textarea>
                      </label>
                      <button class="btn" type="submit">Submit review</button>
                    </form>
                  }
                } @else {
                  <p>You must be <a routerLink="/my-account">logged in</a> to post a review.</p>
                }
              </div>
            </mat-tab>
            <mat-tab label="Delivery Fee?">
              <div class="prose">
                <p>Pudo = R49 and The Courier Guy (door-to-door) = R99.95.</p>
                <p><strong>Free Pudo/TCG Kiosk delivery above R800 spent!</strong></p>
                <p>Some of our products only have door-to-door delivery available.</p>
              </div>
            </mat-tab>
          </mat-tab-group>
        </section>

        @if (related.value()?.length) {
          <section class="pdp-related">
            <h2>You May Also Like</h2>
            <div class="product-grid">
              @for (item of related.value(); track item.id) {
                <app-product-card [product]="item" />
              }
            </div>
          </section>
        }

        @if (p.stock === 'instock' && scrolled()) {
          <div class="buy-bar">
            <img [src]="p.images[0]" alt="" />
            <span>{{ p.name }}</span>
            <app-price
              [price]="variation()?.price ?? p.price"
              [max]="variation() ? undefined : p.priceMax"
            />
            <button type="button" class="btn" [disabled]="!ready()" (click)="add(p, quantity())">
              Add to Cart
            </button>
          </div>
        }
      </article>
    } @else {
      <p class="loading">Loading…</p>
    }
  `,
})
export class ProductPage {
  readonly slug = input.required<string>();

  private readonly catalog = inject(CatalogGateway);
  private readonly engagement = inject(EngagementGateway);
  private readonly accounts = inject(AccountGateway);
  private readonly cart = inject(CartStore);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  protected readonly rand = rand;

  protected readonly resourceProduct = resource({
    params: () => this.slug(),
    loader: async ({ params }) => {
      const found = await this.catalog.product(params);
      if (!found) void this.router.navigateByUrl('/shop', { replaceUrl: true });
      return found;
    },
  });
  protected readonly related = resource({
    params: () => this.slug(),
    loader: ({ params }) => this.catalog.related(params),
  });
  protected readonly user = resource({ loader: () => this.accounts.current() });

  // Selections reset whenever another product is shown.
  protected readonly image = linkedSignal({ source: () => this.slug(), computation: () => 0 });
  protected readonly quantity = linkedSignal({ source: () => this.slug(), computation: () => 1 });
  protected readonly chosen = linkedSignal<string, Record<string, string>>({
    source: () => this.slug(),
    computation: () => ({}),
  });
  private readonly addons = linkedSignal<string, Record<string, string[]>>({
    source: () => this.slug(),
    computation: () => ({}),
  });
  protected readonly reviewed = signal(false);
  /** The compact add-to-cart bar appears once the main form is out of view. */
  protected readonly scrolled = signal(false);

  protected readonly variation = computed(() => {
    const p = this.resourceProduct.value();
    const chosen = this.chosen();
    if (!p?.attributes.length || !p.attributes.every((a) => chosen[a.name])) return undefined;
    return p.variations.find((v) =>
      p.attributes.every((a) => !v.attributes[a.name] || v.attributes[a.name] === chosen[a.name]),
    );
  });

  protected readonly ready = computed(() => {
    const p = this.resourceProduct.value();
    if (!p || p.stock !== 'instock' || !(this.quantity() >= 1)) return false;
    if (p.type === 'variable' && !this.variation()?.inStock) return false;
    return p.addons.every((g) => !g.required || this.addons()[g.id]?.length);
  });

  constructor() {
    effect(() => {
      this.slug();
      this.reviewed.set(false);
    });
  }

  protected onScroll() {
    this.scrolled.set(window.scrollY > 600);
  }

  protected labels(options: { label: string }[]) {
    return options.map((o) => o.label).join(', ');
  }

  protected choose(name: string, value: string) {
    this.chosen.update((c) => ({ ...c, [name]: value }));
  }

  protected setAddon(group: string, ids: string[]) {
    this.addons.update((a) => ({ ...a, [group]: ids }));
  }

  protected toggleAddon(group: string, id: string, on: boolean) {
    const current = this.addons()[group] ?? [];
    this.setAddon(group, on ? [...current, id] : current.filter((x) => x !== id));
  }

  protected buy(event: Event, product: Product) {
    event.preventDefault();
    void this.add(product, this.quantity());
  }

  protected add(product: Product, quantity: number) {
    const item: AddToCart = {
      slug: product.slug,
      quantity,
      attributes: this.chosen(),
      addons: this.addons(),
    };
    return this.cart.add(item, product.name);
  }

  protected zoom(p: Product) {
    this.dialog.open(Lightbox, {
      data: { src: p.images[this.image()], alt: p.name },
      maxWidth: '95vw',
    });
  }

  protected async review(event: Event, product: Product, rating: string, text: string) {
    event.preventDefault();
    if (!text.trim()) return;
    await this.engagement.review({ productId: product.id, rating: Number(rating), text });
    this.reviewed.set(true);
  }
}
