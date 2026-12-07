/** The shell: header, menu, mini cart, footer and floating buttons. */
import { Location } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { CartStore } from './core/cart.store';
import { COMPANY, MENU, SOCIAL, isOpen } from './core/site-config';
import { THEMES, ThemeService } from './core/theme.service';
import { Newsletter } from './shared/newsletter';
import { InfoPopups, rand } from './shared/shared';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, Newsletter],
  templateUrl: './app.html',
  host: {
    class: 'app',
    '(window:scroll)': 'onScroll()',
    '(document:keydown.escape)': 'closeAll()',
  },
})
export class App {
  protected readonly store = inject(CartStore);
  protected readonly theme = inject(ThemeService);
  protected readonly info = inject(InfoPopups);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  protected readonly themes = THEMES;
  protected readonly menu = MENU;
  protected readonly company = COMPANY;
  protected readonly social = SOCIAL;
  protected readonly rand = rand;

  protected readonly menuOpen = signal(false);
  protected readonly openItem = signal<string | null>(null);
  protected readonly searchOpen = signal(false);
  protected readonly showTop = signal(false);
  protected readonly showChat = signal(false);

  private readonly now = signal(new Date());
  private readonly tick = signal(0);
  protected readonly open = computed(() => isOpen(this.now()));
  protected readonly announcement = computed(() => this.tick() % 4);
  protected readonly url = signal('/');

  constructor() {
    const rotate = setInterval(() => {
      this.tick.update((t) => t + 1);
      this.now.set(new Date());
    }, 5000);
    const chat = setTimeout(() => this.showChat.set(true), 3000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(rotate);
      clearTimeout(chat);
    });
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.url.set(event.urlAfterRedirects);
        this.closeAll();
        // A focused menu link would otherwise hold its panel open.
        const focused = document.activeElement as HTMLElement | null;
        if (focused?.closest('.menu')) focused.blur();
      }
    });
  }

  protected whatsApp() {
    const page = window.location.origin + this.location.prepareExternalUrl(this.url());
    const text = `Hi My Kleine Winkel, I need more information regarding ${page}`;
    return `https://wa.me/${COMPANY.tel.slice(1)}?text=${encodeURIComponent(text)}`;
  }

  protected toggle(label: string) {
    this.openItem.update((current) => (current === label ? null : label));
  }

  protected closeAll() {
    this.menuOpen.set(false);
    this.openItem.set(null);
    this.searchOpen.set(false);
    this.store.miniOpen.set(false);
  }

  protected search(event: Event, value: string) {
    event.preventDefault();
    if (value.trim()) void this.router.navigate(['/search'], { queryParams: { s: value.trim() } });
  }

  protected onScroll() {
    this.showTop.set(window.scrollY > 500);
  }

  protected toTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected skip(main: HTMLElement) {
    main.focus();
  }
}
