/** Information pages, blog, reviews and Join Us. */
import { Component, computed, inject, input, resource } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { ContentGateway } from '../core/gateways';
import { Newsletter } from '../shared/newsletter';
import { ContentLinks } from '../shared/shared';

const TITLES: Record<string, string> = {
  'about-us': 'About Us',
  'terms-and-conditions': 'Terms and Conditions',
  refund_returns: 'Refund and Returns Policy',
  'best-spotbot-solution-in-south-africa': 'What is SPOTBOT?',
};

@Component({
  imports: [RouterLink, ContentLinks],
  host: { class: 'page narrow info-page' },
  template: `
    <h1 class="page-title">{{ title() }}</h1>
    @if (key() === 'best-spotbot-solution-in-south-africa') {
      <p class="actions">
        <a class="btn" routerLink="/product/spotbot-8-ch-human-intruder-detection-system"
          >Shop Now</a
        >
        <a class="btn ghost" routerLink="/spotbot-installation-manual"
          >Download installation manual</a
        >
      </p>
    }
    <div class="prose" appContentLinks [innerHTML]="html.value()"></div>
    @if (key() === 'about-us') {
      <p class="actions">
        <a class="btn" routerLink="/shop">Shop Now</a>
        <a class="btn ghost" routerLink="/contact-us">Contact Me</a>
      </p>
    }
  `,
})
export class InfoPage {
  /** Set from route data. */
  readonly key = input.required<string>();
  private readonly content = inject(ContentGateway);
  protected readonly title = computed(() => TITLES[this.key()]);
  protected readonly html = resource({
    params: () => this.key(),
    loader: ({ params }) => this.content.page(params),
  });
}

@Component({
  imports: [RouterLink],
  host: { class: 'page blog' },
  template: `
    <h1 class="page-title">Our Recent Blogs</h1>
    @if (posts.value(); as list) {
      <ul class="posts">
        @for (post of list.items; track post.slug) {
          <li class="post-card">
            <a [routerLink]="['/', post.slug]">
              @if (post.image) {
                <img [src]="post.image" alt="" loading="lazy" />
              }
              <h2>{{ post.title }}</h2>
            </a>
          </li>
        }
      </ul>
      <nav class="pager" aria-label="Pages">
        @for (n of numbers(list.pages); track n) {
          <a routerLink="/our-blog" [queryParams]="{ page: n }" [class.active]="n === list.page">{{
            n
          }}</a>
        }
      </nav>
    }
  `,
})
export class BlogPage {
  readonly page = input<string>();
  private readonly content = inject(ContentGateway);
  protected readonly posts = resource({
    params: () => Number(this.page() ?? 1),
    loader: ({ params }) => this.content.posts(params, 6),
  });

  protected numbers(count: number) {
    return Array.from({ length: count }, (_, i) => i + 1);
  }
}

@Component({
  imports: [RouterLink, ContentLinks, Newsletter],
  host: { class: 'page narrow post' },
  template: `
    @if (post.value(); as p) {
      <article>
        <h1 class="page-title">{{ p.title }}</h1>
        @if (p.image) {
          <img class="post-image" [src]="p.image" alt="" />
        }
        <div class="prose" appContentLinks [innerHTML]="p.html"></div>
      </article>
      <section class="more-posts">
        <h2>More Posts</h2>
        <ul>
          @for (other of more(); track other.slug) {
            <li>
              <a [routerLink]="['/', other.slug]">{{ other.title }}</a>
              <p>{{ other.excerpt }}</p>
            </li>
          }
        </ul>
      </section>
      <section>
        <h2>Join us for special discounts</h2>
        <app-newsletter />
      </section>
    }
  `,
})
export class PostPage {
  readonly slug = input.required<string>();
  private readonly content = inject(ContentGateway);
  private readonly router = inject(Router);
  protected readonly post = resource({
    params: () => this.slug(),
    loader: async ({ params }) => {
      const found = await this.content.post(params);
      if (!found) void this.router.navigateByUrl('/shop', { replaceUrl: true });
      return found;
    },
  });
  private readonly latest = resource({ loader: () => this.content.posts(1, 5) });
  protected readonly more = computed(() =>
    (this.latest.value()?.items ?? []).filter((p) => p.slug !== this.slug()).slice(0, 4),
  );
}

@Component({
  host: { class: 'page narrow reviews' },
  template: `
    <h1 class="page-title">Reviews</h1>
    <h2>Find us on your trusted platform</h2>
    <ul class="features">
      @for (p of platforms; track p.name) {
        <li>
          <h3>{{ p.name }}</h3>
          <p>{{ p.summary }}</p>
          <a class="btn ghost" [href]="p.url" target="_blank" rel="noopener">Read reviews</a>
        </li>
      }
    </ul>
  `,
})
export class ReviewsPage {
  protected readonly platforms = [
    {
      name: 'Google',
      summary: 'Rated good, based on 15 reviews.',
      url: 'https://g.page/r/CdQn_VXdLnvcEB0/review',
    },
    {
      name: 'Facebook',
      summary: 'Rated excellent, based on 24 reviews.',
      url: 'https://www.facebook.com/mkwinkel/reviews',
    },
    {
      name: 'Hellopeter',
      summary: 'Customer feedback on Hellopeter.',
      url: 'https://www.hellopeter.com/my-kleine-winkel',
    },
  ];
}

@Component({
  host: { class: 'page narrow join' },
  template: `
    <h1 class="page-title">Join Us</h1>
    <iframe class="video" [src]="video" title="Join our Mailing List" allowfullscreen></iframe>
  `,
})
export class JoinPage {
  // A fixed address, so it is safe to trust.
  protected readonly video = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    'https://www.youtube-nocookie.com/embed/3bMYL9XxddU',
  );
}
