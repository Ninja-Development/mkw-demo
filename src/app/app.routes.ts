/** Addresses mirror the old shop so links and search rankings carry over. */
import { Routes, UrlMatcher, UrlSegment } from '@angular/router';
import { LANDINGS } from './core/site-config';

const categoryMatcher: UrlMatcher = (segments) =>
  segments.length > 1 && segments[0].path === 'product-category'
    ? {
        consumed: segments,
        posParams: {
          path: new UrlSegment(
            segments
              .slice(1)
              .map((s) => s.path)
              .join('/'),
            {},
          ),
        },
      }
    : null;

const browse = () => import('./pages/browse');
const checkout = () => import('./pages/checkout');
const account = () => import('./pages/account-forms');
const content = () => import('./pages/content');

const info = (path: string) => ({
  path,
  data: { key: path },
  loadComponent: () => content().then((m) => m.InfoPage),
});

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => browse().then((m) => m.HomePage) },
  ...Object.keys(LANDINGS).map((path) => ({
    path,
    data: { landingKey: path },
    loadComponent: () => browse().then((m) => m.LandingPage),
  })),
  { path: 'shop-by-category', redirectTo: 'shop' },
  { path: 'home-and-living', redirectTo: 'solar-lights-other' },
  { matcher: categoryMatcher, loadComponent: () => browse().then((m) => m.ListingPage) },
  { path: 'search', loadComponent: () => browse().then((m) => m.ListingPage) },
  {
    path: 'product/:slug',
    loadComponent: () => import('./pages/product').then((m) => m.ProductPage),
  },
  { path: 'basket', loadComponent: () => checkout().then((m) => m.BasketPage) },
  { path: 'cart', redirectTo: 'basket' },
  { path: 'checkout', loadComponent: () => checkout().then((m) => m.CheckoutPage) },
  {
    path: 'order-received/:number',
    loadComponent: () => checkout().then((m) => m.OrderReceivedPage),
  },
  { path: 'my-account', loadComponent: () => account().then((m) => m.AccountPage) },
  {
    path: 'my-account/lost-password',
    loadComponent: () => account().then((m) => m.LostPasswordPage),
  },
  { path: 'contact-us', loadComponent: () => account().then((m) => m.ContactPage) },
  { path: 'have-questions', redirectTo: 'contact-us' },
  {
    path: 'product-download',
    data: { priceList: true },
    loadComponent: () => account().then((m) => m.ContactPage),
  },
  { path: 'online-booking', loadComponent: () => account().then((m) => m.BookingPage) },
  info('about-us'),
  info('terms-and-conditions'),
  info('refund_returns'),
  info('best-spotbot-solution-in-south-africa'),
  { path: 'join-us', loadComponent: () => content().then((m) => m.JoinPage) },
  { path: 'my-kleine-winkel-reviews', loadComponent: () => content().then((m) => m.ReviewsPage) },
  { path: 'our-blog', loadComponent: () => content().then((m) => m.BlogPage) },
  // Blog posts live at the top level; unknown names end up on the shop page.
  { path: ':slug', loadComponent: () => content().then((m) => m.PostPage) },
  { path: '**', redirectTo: 'shop' },
];
