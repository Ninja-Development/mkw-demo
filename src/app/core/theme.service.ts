/**
 * The 10 versions. They share every component; each one is a stylesheet in
 * src/themes/ scoped to `html[data-theme='N']`.
 */
import { Injectable, signal } from '@angular/core';

export const THEMES = [
  'Storefront',
  'Tactical',
  'Studio',
  'Market',
  'Glass',
  'Midnight',
  'Boutique',
  'Cobalt',
  'Nordic',
  'Sunrise',
].map((name, index) => ({ id: index + 1, name }));

const KEY = 'mkw.theme';

export function pickTheme(search: string, stored: string | null): number {
  for (const value of [new URLSearchParams(search).get('v'), stored]) {
    const id = Number(value);
    if (THEMES.some((t) => t.id === id)) return id;
  }
  return 1;
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly current = signal(1);

  constructor() {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(KEY);
    } catch {
      // Storage blocked: fall back to the URL or the default.
    }
    this.select(pickTheme(location.search, stored));
  }

  select(id: number): void {
    this.current.set(id);
    document.documentElement.dataset['theme'] = String(id);
    try {
      localStorage.setItem(KEY, String(id));
    } catch {
      // Not remembered, still applied.
    }
  }
}
