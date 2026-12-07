import { Location } from '@angular/common';
import {
  Component,
  Directive,
  ElementRef,
  HostListener,
  Injectable,
  OnDestroy,
  computed,
  inject,
  input,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { CartStore } from '../core/cart.store';
import { CatalogGateway } from '../core/gateways';
import { Product } from '../core/models';
import { INFO, InfoTopic } from '../core/site-config';

const money = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export const rand = (value: number) => `R ${money.format(value)}`;

@Component({
  selector: 'app-price',
  template: `
    @if (max() && max() !== price()) {
      <span class="price">{{ rand(price()) }} – {{ rand(max()!) }}</span>
    } @else if (regular() && regular()! > price()) {
      <span class="price sale">
        <span class="sale-badge">Sale!</span>
        <del>{{ rand(regular()!) }}</del> <ins>{{ rand(price()) }}</ins>
        <span class="save">Save: {{ rand(regular()! - price()) }}</span>
      </span>
    } @else {
      <span class="price">{{ rand(price()) }}</span>
    }
  `,
})
export class PriceTag {
  readonly price = input.required<number>();
  readonly max = input<number>();
  readonly regular = input<number>();
  protected readonly rand = rand;
}

@Component({
  selector: 'app-stars',
  template: `<span class="stars" role="img" [attr.aria-label]="'Rated ' + value() + ' out of 5'">{{
    stars()
  }}</span>`,
})
export class Stars {
  readonly value = input.required<number>();
  protected readonly stars = computed(() => {
    const full = Math.round(this.value());
    return '★'.repeat(full) + '☆'.repeat(5 - full);
  });
}

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, PriceTag, Stars],
  host: { class: 'card' },
  template: `
    @let p = product();
    <a class="card-media" [routerLink]="['/product', p.slug]" tabindex="-1" aria-hidden="true">
      <img [src]="p.images[0]" [alt]="p.name" loading="lazy" />
    </a>
    <div class="card-body">
      <h3 class="card-title">
        <a [routerLink]="['/product', p.slug]">{{ p.name }}</a>
      </h3>
      @if (p.rating) {
        <app-stars [value]="p.rating.average" />
      }
      <app-price [price]="p.price" [max]="p.priceMax" [regular]="p.regularPrice" />
      <span class="stock">In Stock</span>
    </div>
    <div class="card-actions">
      <a class="more" [routerLink]="['/product', p.slug]">Read More</a>
      @if (needsChoice()) {
        <a class="btn" [routerLink]="['/product', p.slug]">Select options</a>
      } @else {
        <button class="btn" type="button" (click)="add()">Add to Basket</button>
      }
    </div>
  `,
})
export class ProductCard {
  readonly product = input.required<Product>();
  private readonly cart = inject(CartStore);
  protected readonly needsChoice = computed(
    () => this.product().type === 'variable' || this.product().addons.some((a) => a.required),
  );

  protected add() {
    void this.cart.add({ slug: this.product().slug, quantity: 1 }, this.product().name);
  }
}

/** Routes clicks on internal links inside rendered HTML content. */
@Directive({ selector: '[appContentLinks]' })
export class ContentLinks implements OnDestroy {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly observer = new MutationObserver(() => this.addBasePath());

  constructor() {
    this.observer.observe(this.host, { childList: true, subtree: true });
  }

  ngOnDestroy() {
    this.observer.disconnect();
  }

  /** So that "open in new tab" works when the app is served from a sub-path. */
  private addBasePath() {
    for (const anchor of this.host.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')) {
      if (anchor.dataset['route']) continue;
      const route = anchor.getAttribute('href')!;
      anchor.dataset['route'] = route;
      anchor.setAttribute('href', this.location.prepareExternalUrl(route));
    }
  }

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    const route = (event.target as HTMLElement).closest('a')?.dataset['route'];
    if (!route || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    // The old site's links end in "/", which the router would not match.
    void this.router.navigateByUrl(route.replace(/(?<=.)\/(?=$|[?#])/, ''));
  }
}

@Component({
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ topic.title }}</h2>
    <mat-dialog-content>
      <ul class="info-list">
        @for (line of topic.lines; track line) {
          <li>{{ line }}</li>
        }
      </ul>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton mat-dialog-close>Close</button>
    </mat-dialog-actions>
  `,
})
export class InfoDialog {
  protected readonly topic = inject<InfoTopic>(MAT_DIALOG_DATA);
}

@Injectable({ providedIn: 'root' })
export class InfoPopups {
  private readonly dialog = inject(MatDialog);

  open(key: keyof typeof INFO) {
    this.dialog.open(InfoDialog, { data: INFO[key], width: '460px' });
  }
}

/** Category pictures come from the catalogue so no extra artwork is needed. */
export function categoryImage(catalog: CatalogGateway, path: string) {
  return catalog.category(path).then((c) => c?.image ?? null);
}
