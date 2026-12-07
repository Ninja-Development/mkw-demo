import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { THEMES, ThemeService, pickTheme } from './core/theme.service';
import { SHOP_PROVIDERS } from './data/providers';

describe('App shell', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      json: async () => ({ products: [], categories: [] }),
    }));
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), SHOP_PROVIDERS],
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('offers versions 1 to 10 in the top nav and applies the choice', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const buttons = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
        '.util .theme-picker button',
      ),
    ];
    expect(buttons.map((b) => b.textContent?.trim())).toEqual(THEMES.map((t) => String(t.id)));

    buttons[6].click();
    expect(TestBed.inject(ThemeService).current()).toBe(7);
    expect(document.documentElement.dataset['theme']).toBe('7');
  });

  it('prefers the URL, then the remembered version, then 1', () => {
    expect(pickTheme('?v=4', '9')).toBe(4);
    expect(pickTheme('', '9')).toBe(9);
    expect(pickTheme('?v=42', 'junk')).toBe(1);
  });
});
