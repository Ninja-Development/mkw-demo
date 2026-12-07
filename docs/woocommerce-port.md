# Porting to the live WooCommerce shop

The app runs on a snapshot and simulates the shop. Pages talk only to the classes in `src/app/core/gateways.ts`. Porting means writing `src/app/data/woocommerce/` and changing `src/app/data/providers.ts`. Gateways can be swapped one at a time.

The endpoints below are standard WooCommerce and WordPress ones. **None have been tried against this shop.** Work on a staging copy, never the live shop.

## Hosting first

Serve the Angular app from the same origin as WordPress (or proxy to it). That avoids CORS and lets cart and login cookies work. The server must:

- keep `/wp-json/`, `/wp-admin/`, `/wp-content/` and payment return addresses going to WordPress
- return `index.html` for every other path (routes match the old addresses)

For local development, add an Angular `proxy.conf.json` pointing at staging.

## Gateway mapping

`S` = `/wp-json/wc/store/v1`

| Gateway | Method | Source |
| --- | --- | --- |
| Catalog | `products` | `S/products?category=&search=&orderby=&order=&page=&per_page=48` |
| | `product` | `S/products?slug=` |
| | `related` | related ids, then `S/products?include=` |
| | `category` | `S/products/categories` |
| Cart | `load` | `GET S/cart` |
| | `add` | `POST S/cart/add-item` |
| | `setQuantity`, `remove` | `POST S/cart/update-item`, `S/cart/remove-item` |
| | `applyCoupon`, `removeCoupon` | `POST S/cart/apply-coupon`, `S/cart/remove-coupon` |
| | `selectShipping` | `POST S/cart/select-shipping-rate` |
| | `setProvince` | `POST S/cart/update-customer` |
| Checkout | `placeOrder` | `POST S/checkout`; put `payment_result.redirect_url` in `Order.redirectUrl` |
| | `paymentMethods` | `payment_methods` on the cart, with labels kept in the adapter |
| | `pickupPoints` | the courier plugin's pickup selector |
| Content | `posts`, `post`, `page` | `/wp-json/wp/v2/posts`, `/wp-json/wp/v2/pages?slug=` |
| Engagement | `contact`, `priceList`, `subscribe` | `/wp-json/contact-form-7/v1/contact-forms/{id}/feedback`, ids 14744, 14743, 16992. Field names are in site map §6 and the old forms |
| | `review` | WordPress comment submission (the Store API only reads reviews) |
| Booking | all | Amelia: `/wp-admin/admin-ajax.php?action=wpamelia_api&call=...` |
| Account | all | no Store API login; use the WordPress cookie session through a small custom endpoint, or link to the WordPress account page |

## Things the adapter must handle

- Store API money is in **minor units** (cents). The app's models use rand.
- Cart writes need the `Nonce` or `Cart-Token` header returned by `GET S/cart`.
- `CartStore` already queues cart changes and shows thrown `Error` messages.
- Never calculate totals in the app; map what the server returns. `data/mock/pricing.ts` is deleted with the mock.
- Sanitise or restyle Elementor HTML from pages and posts, and rewrite absolute shop links to app routes.

## Verify early (biggest risks)

These come from plugins and may not work through the Store API:

1. **Payment gateways** (Walletdoc, Bank2Bank, Ozow) need Store API (block checkout) support. Without it, hand off to the WordPress checkout page instead.
2. **Product add-ons** (memory and SIM cards) in `add-item`.
3. **Bulk discounts** (SUMO Discounts) applying to Store API carts.
4. **Custom checkout fields** (pickup location `close_point`, `vat_no`, newsletter opt-in) are likely to need a small server plugin.

## Remove the demo wording

Search `src/app` for `demo` (case-insensitive): the badge in the top bar, checkout and order notices, login note, form success messages, and the `DEMO10` coupon.

## Still hard-coded

`core/site-config.ts` holds the menu, landing tiles, category names, hero slides and company facts. Review counts are in `pages/content.ts`. Decide whether these should come from WordPress.
