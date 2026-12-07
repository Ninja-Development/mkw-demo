# MKW: Project Context

## Aim

Take an existing website and build new versions of it: **10 designs that look completely different from each other but have the same functionality** as the original.

The user switches between the designs from the **top navigation**, by selecting a number from **1 to 10**.

## Old site

https://mkwinkel.co.za/shop/ (My Kleine Winkel, a WooCommerce shop).

- **Site map: `docs/site-map.md`.** Read it before building anything.
- Product data: `docs/catalog.json`. Blog and page text: `docs/content.json`.
- **Never complete a payment, place an order or submit a form on the live site.**

## Plan

1. **Map the old site.** Record all existing functionality (pages, navigation, features, forms, content, integrations).
2. **Build the 10 versions** on top of that map, with the theme selector in the top nav.

The map defines what every version must do.

## Status (2026-12-07)

| Step | State |
| --- | --- |
| Angular app created, Angular Material added | Done |
| Map the old site | Done, gaps listed in section 9 of the site map |
| Build the 10 versions and the theme selector | Done |
| First design feedback: user likes 1, 2, 5, 8; rework the rest to be modern | Done (3, 4, 6, 7, 9, 10 replaced) |
| Second feedback: rework 7, 8, 10; the rest are fine | Done, awaiting feedback |
| GitHub Pages hosting | Set up; the user uploads the repository themselves |
| Connect to WooCommerce | Not started, see `docs/woocommerce-port.md` |

## Requirements

- Every version offers the same functionality as the old site. Nothing is dropped or added in one version only.
- The versions must look completely different: layout and visual style, not only colours and fonts.
- The version selector (1 to 10) is in the top nav.
- **Decided by the user:** build on captured data without affecting the live shop, but keep porting to WooCommerce easy.

## Architecture

- `src/app/core/`: models, `gateways.ts` (the only boundary to the shop), cart store, theme service, `site-config.ts` (menu and fixed facts).
- `src/app/data/`: `providers.ts` picks the implementation; `mock/` simulates the shop from `docs/*.json`.
- `src/app/pages/`, `src/app/app.{ts,html}`: **one set of components for all versions.**
- `src/themes/`: `_base.scss` plus one file per version, scoped to `html[data-theme='N']`. A version differs **only by CSS**, which is what keeps functionality identical. Change markup only if the change applies to all 10.

Versions: 1 Storefront, 2 Tactical, 3 Studio, 4 Market, 5 Glass, 6 Midnight, 7 Boutique, 8 Cobalt, 9 Nordic, 10 Sunrise.

**The user is happy with 1, 2, 3, 4, 5, 6 and 9: do not change how they look.** This includes edits to `_base.scss` that would affect them. 7, 8 and 10 are on their latest rework. The brief for reworks is a "modern look, feel and layout". The previous 7 (Showcase), 8 (Neon, liked at first) and 10 (Pulse) are kept in `docs/retired-themes/`.

The chosen version is remembered in the browser; `?v=N` selects one by link.

## Rules

- Pages depend on gateway classes, never on `data/mock`.
- Prices and totals come from the cart gateway, never computed in the UI.
- Product and category pictures load from the live site's `/wp-content/uploads/`. No other requests go to the shop.

## Differences from the old site (deliberate, confirm with the owner)

- Popup graphics are shown as text.
- Review widgets are replaced by links and counts; the "people viewed this today" counter is left out.
- "Huyandai" and "Batton" are spelled Hyundai and Baton in menus.
- Footer SEO credit link and the broken communication preferences page are left out.
- Simulated, because they were never observed: logged-in account, pickup point selector, order confirmation, booking times. Demo coupon: `DEMO10`.
- "Open/Closed" ignores public holidays. "Some products only deliver door-to-door" is stated but not enforced.

## Open questions

- Do the new versions 7, 8 and 10 meet the brief, and is there an overall favourite?
- Should the conflicting payment and courier names (site map section 8) be corrected?
- Are there brand elements (logo, colours) every version must keep?

## Codebase

- Angular 22, standalone components, signals, SCSS, Angular Material 22, Vitest. No server-side rendering.
- A local Git repository exists.

## Hosting (GitHub Pages)

- `.github/workflows/deploy-pages.yml` tests, builds and publishes on every push to `main` or `master`. Repository setting needed once: Settings, Pages, Source: GitHub Actions.
- The site is served from a sub-path. Use relative asset paths, `routerLink`, and `Location.prepareExternalUrl` for any address built by hand.
- `src/index.html` has `noindex` so the demo does not appear in search results. Remove it if this becomes the real shop.

## Commands

- `npm start`: dev server at http://localhost:3000
- `npm run build`: production build to `dist/mkw`
- `npm test`: unit tests

## Keeping this file current

Update the status table and open questions as work progresses, so the next agent can continue from here.
