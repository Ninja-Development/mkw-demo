# Site map: My Kleine Winkel (old site)

Source: https://mkwinkel.co.za/shop/, mapped 2026-12-07. This is the functional specification for all 10 versions.

South African online shop (security, solar lighting, connectivity) run on WordPress + WooCommerce. Currency ZAR, prices include 15% VAT, delivery within South Africa only. English.

Product data: [catalog.json](catalog.json) holds 128 products (price, stock, variations, add-ons, bulk discounts, rating, images, description text), 35 category listings and 23 blog posts. Image URLs point at the live site.

**Rules for working with the live site:** never place an order, and never submit the contact, price list, subscribe, register, review or booking forms. All of these create real records.

## 1. Screen inventory

| # | Screen | Old URL | Notes |
| --- | --- | --- | --- |
| 1 | Home | `/` | |
| 2 | Shop landing | `/shop/` | 4 category tiles, not a product grid |
| 3 | Category group landing | see §3.3 | Image tiles that link deeper |
| 4 | Product listing (category) | `/product-category/{path}/` | |
| 5 | Product search results | `/?s={q}&post_type=product` | |
| 6 | Site search results | `/?s={q}` | Header search |
| 7 | Product detail | `/product/{slug}/` | |
| 8 | Basket (cart) | `/basket/` | |
| 9 | Checkout | `/checkout/` | 4 steps |
| 10 | Account: login / register | `/my-account/` | |
| 11 | Account: lost password | `/my-account/lost-password/` | |
| 12 | About Us | `/about-us/` | |
| 13 | Contact Us | `/contact-us/` | `/have-questions/` redirects here |
| 14 | Join Us | `/join-us/` | |
| 15 | Reviews | `/my-kleine-winkel-reviews/` | |
| 16 | Blog list | `/our-blog/` | |
| 17 | Blog post | `/{post-slug}/` | |
| 18 | Spotbot Explained | `/best-spotbot-solution-in-south-africa/` | Long marketing page |
| 19 | Price list request | `/product-download/` | |
| 20 | Online demo booking | `/online-booking/` | Not in the menu or sitemap |
| 21 | Terms and Conditions | `/terms-and-conditions/` | |
| 22 | Refund and Returns Policy | `/refund_returns/` | |
| 23 | Communication preferences | `/communication-preferences/` | Broken on the old site (§8) |

Unknown URLs redirect to `/shop/`. There is no 404 screen, wishlist or product comparison.

## 2. Global elements (every screen)

### 2.1 Header, top to bottom
1. **Top bar:** phone `(061) 939 0148` (tel link) and mini cart (total and item count). The mini cart opens a panel with thumbnail, name, quantity × price, remove, subtotal, and links to basket and checkout.
2. **Announcement bar**, rotating messages:
   - "We are Open / Closed (Buss and Support Hours)", opens the Support Hours popup
   - "Free delivery above R800 (via Pudo/TCG Kiosk)", opens the Delivery popup
   - "Download our complete pricelist", links to screen 19
   - Some templates also show "Vouchers cannot be applied to on sale items" and a promo link to multiplugs
3. **Main nav:** logo (home), menu (§2.2), shop icon, account icon, search icon that opens a search field.

Mobile uses a "MENU" toggle.

### 2.2 Main menu
- **About Us:** About Us, Contact Us, Join Us, Reviews, Our Blog
- **Connectivity:** Network & Wi-Fi Equipment (Range Extenders and Access Points), Sim Card Deal
- **Solar Lights & Other:**
  - Battery Backup Globes
  - Solar Lights & Lighting: Easton (Indoor, Motion, Floodlights), HoSelect, "Huyandai" (Hyundai)
  - Extension Cables, Plugs, Batteries: Batteries, Multiplugs, Protection Plugs, Extension Cables
- **Safety & Security:**
  - CCTV Cameras: Discreet, Ezviz, GuardME (empty), Hikvision Kits, Hilook Kits, Solar, Tenda
  - Personal Protection Gear: Air Horns, Bullet Proof Vests, Baton, Fire Extinguisher, Gun Cleaners, Panic Button, Pepper Spray, Riot Gear, Taser
  - Guard Monitoring System
  - Spotbot Explained, SPOTBOT Range
  - Solar Alarms, Solar Alarms Bundled Deals
- **Monthly Specials**
- **Our Blog**

### 2.3 Footer
- Links: Home, About Us, How to Order*, Payment Method*, Delivery Method*, Support Hours*, Company Details*, Our Address*, Terms & Conditions, Returns & Refund Policy, Price List. Items marked * open an **image popup** (content in §6).
- "Verified Business" badge linking to businessgradingcouncilsa.com
- Newsletter signup: email (required), button "Subscribe for unique specials"
- Copyright; Facebook `web.facebook.com/mkwinkel`, Instagram `@mkwinkel.co.za`, YouTube channel `UCRkrX4Rz4p8z0nx6WHaX1yQ`, TikTok `@mkwinkel.co.za`; "SEO by Nurtajmohammed" credit link

### 2.4 Floating
- **WhatsApp button** (+27 61 939 0148): appears after 3 s with a badge, greeting "Hello, How may we help you?", opens a chat with a prefilled message containing the page URL.
- Back-to-top button.

## 3. Browsing screens

### 3.1 Home
1. Hero carousel with arrows. Slides link to: Portable Panic Button, SPOTBOT range, Solar Alarms, Solar Lights, CCTV Cameras.
2. "Shop by Category" carousel of image tiles: Bundled Deals, CCTV, Guard Monitoring, Monthly Specials, Network, Personal Protection, Spotbot, Solar Alarms, Sim Card, Extension Cables, Solar Lights, Battery Backup Globes.
3. "Read Our Reviews": Google, Hellopeter, Facebook logo carousel, links to Reviews.
4. "Explore What's New": 4 cards (Monthly Specials, Solar Lights, CCTV, Personal Protection) with "Shop Now".
5. "Who are we?" intro, badges (Affordable, 100% Original, Great Quality), "Read More" to About.
6. Price list call to action.
7. Info cards: Nationwide Delivery, Secure Payments, WhatsApp, Help and operating hours; "View Our Products".
8. "Not comfortable with online shopping?" with "Contact Me" to Contact.

### 3.2 Shop landing (`/shop/`)
Title "Shop by Category" and 4 tiles: Connectivity, Solar Lights & Other, Safety & Security, Monthly Specials.

### 3.3 Group landings (image tiles only)
| Page | Tiles |
| --- | --- |
| `/connectivity/` | Network & Wi-Fi, Sim Card |
| `/safety-security/` | Bundled Deals, CCTV, Guard Monitoring, Personal Protection, Spotbot, Solar Alarms |
| `/solar-lights-other/` (also `/home-and-living/`) | Battery Backup Globes, Extension Cables group, Solar Lights group |
| `/solar-lights-and-lighting/` | Indoor, Motion, Floodlights, Hyundai, HoSelect, Telescopic Light |
| `/cctv-cameras/` | Discreet, Ezviz, Hikvision Kits, Hilook, Solar, Tenda |
| `/personal-protection-gear-2/` | Panic Button, Pepper Spray, Taser, Baton, Air Horns, Fire Extinguisher, Vests, Gun Cleaners, Riot Gear |
| `/network-and-wi-fi-equipment-sub-category/` | Range Extenders |
| `/extension-cables-multiplugs-batteries/` | Batteries, Extension Cables, Multiplugs, Protection Plugs |

### 3.4 Product listing
- Banner image, result count, **sort**: Default, Popularity, Average rating, Latest, Price low to high, Price high to low
- Grid (4 columns on desktop). Card: image, name, price or price range, sale badge with was/now and "Save R x", star rating if rated, "In Stock", "Read More", "Add to Basket" (variable products need an option chosen on the product page)
- **Out-of-stock products are hidden** from listings and search; their product pages still open
- Parent categories include their children's products
- No filters. Pagination at 48 per page

### 3.5 Search
Header search shows a search box and matching product cards; no match shows "Products not found". Product search adds count, sort and pagination.

## 4. Product detail

- Breadcrumb: Home / category / subcategory / name
- Image gallery with thumbnails, zoom and lightbox
- Name; star rating and review count if any; "N people viewed this product today!"; "30-day money back guarantee"; "Our Reviews" link
- Price: single, range (variable) or was/now (sale, 16 products)
- **Variations** (12 products): one dropdown (Size, Options, Plates or Spotbot collection) with "Clear". Add to Cart is disabled until chosen
- **Add-ons** (22 products): memory card dropdown (None, 64GB +R169, 128GB +R295; required on one product) and/or SIM card checkboxes (free, or +R20)
- Quantity and **Add to Cart**; a compact add-to-cart bar repeats this lower down
- **Out of stock** (16 products): shows "Out of stock", no add-to-cart form
- **Bulk discount box** (125 products): buy 2 get 3% off each, buy 5 get 5% off each, each tier with its own Add to Cart. Portable Panic Button uses 5% and 10%. Three products have none
- Trust badges: No-hassle returns, Satisfaction guaranteed, Secure checkout
- Tabs: Description; Additional information (attributes, when present); Reviews (n); "Delivery Fee?" (Pudo R49, Courier Guy door-to-door R99.95, free kiosk delivery above R800, some products door-to-door only, courier procedure image)
- Reviews: **login required** to post
- "You May Also Like": 4 related products

## 5. Buying flow

### 5.1 Pricing rules (observed with a test cart)
- Bulk discount reduces the unit price of that line and shows old and new price (5 × R235.00 becomes 5 × R223.25)
- Pudo pickup point: R49.00, **free once the subtotal passes R800** (3 to 5 business days)
- Courier Guy door-to-door: R99.95, never free (2 to 4 business days)
- Total = subtotal + shipping; VAT shown as included (total × 15/115)
- Coupons accepted; not valid on sale items

### 5.2 Basket
- Empty: "Your basket is currently empty." and "Return to shop"
- Table: remove ×, thumbnail, name, price, quantity, line subtotal; "Update Cart"; coupon field and "Apply coupon"
- Totals: subtotal, shipping choice, "Shipping to {province}", total with VAT, "Proceed to Checkout"
- Adding items shows a notice with "Continue shopping"

### 5.3 Checkout
An empty cart redirects to the basket. Guest checkout is allowed. One page with a progress bar (Contact, Shipping, Billing, Payment), each step collapsing to a summary with "Change". `*` = required.

1. **Contact:** email*, newsletter opt-in checkbox, social login
2. **Shipping:** first name*, last name*, phone*, company, country* (South Africa only), street*, apartment/unit, town/city*, province* (the 9 SA provinces), postcode*
   - Method: Pudo pickup point (with "closest Pudo or Courier Guy location"* and a pickup point button) or door-to-door
   - Order notes (optional)
3. **Billing:** "Same as shipping address", else phone*, names*, company, address*, city*, province*, postcode*, country*; VAT number (optional)
4. **Payment:** coupon code; method:
   - Card via Walletdoc (recommended)
   - Bank2Bank EFT (redirects to Walletdoc)
   - Ozow (PayShap, Capitec Pay, Pay by bank, Voucher)
   - Direct bank transfer (bank details shown after ordering; order number as reference; proof to verkope@mkwinkel.co.za)
   - Full terms text, **required** "I agree to the terms" checkbox, "Place order"

Side panel: order summary (items, subtotal, shipping, total, VAT), "Edit cart"; money-back guarantee, trust points and 2 customer testimonials.

### 5.4 After "Place order" (NOT mapped, payment was not completed)
Not observed: gateway redirect pages, order confirmation, payment failure, emails. The site's "How to Order" and delivery graphics say: purchase confirmation by WhatsApp, packed within one business day, tracking link by WhatsApp, courier notifies by SMS or email.

## 6. Other screens and popup content

### Account
- Login: username or email, password, remember me, Google login, "Lost your password?"
- Register: email only; a set-password link is emailed
- Lost password: username or email, "Reset password"
- Logged-in area **not observed** (no account was created). A standard WooCommerce account has: dashboard, orders, downloads, addresses, account details, logout

### Forms
| Form | Fields (all required) |
| --- | --- |
| Contact | first name, last name, WhatsApp number, email, confirm email, message; optional FAQ checkboxes: "Where are you located?", "Can I do an EFT Payment?", "Do you have a physical store?" |
| Price list | first name, last name, WhatsApp number, email, confirm email. The catalogue is **emailed** |
| Newsletter (footer, blog posts) | email |

Success and error messages were not observed because nothing was submitted.

### Online demo booking
Three steps: **Service** then **Date & Time** then **Your Information**. Free 30-minute Google Meet demos: IOT Sim Card Management System, Panic Button for Business, Panic Button for Personal, SNO 4G Solar Sim Card Camera, SNO Solar Wifi Camera. Confirmation by email. The date picker and information fields were not stepped through.

### Content pages
- **About:** founder's story, team, press link (landbou.com), badge, category shortcuts, "Contact Me"
- **Contact:** the form, mobile number and address
- **Join Us:** only an embedded YouTube video, "Join our Mailing List"
- **Reviews:** links to Hellopeter, Google and Facebook; Google review widget (15 reviews) and Facebook widget (24 recommendations)
- **Blog list:** "Our Recent Blogs", 6 cards per page (image, title), numbered pagination, category carousel
- **Blog post:** title, article, view counts, "More Posts" (4), newsletter signup. No comments
- **Spotbot Explained:** what it is, use cases, features, testimonials, video, FAQ, installation manual link (`/spotbot-installation-manual/`, a blog post), "Shop Now" buttons

### Popup content (images on the old site)
- **How to order:** browse or search, add to cart, checkout, customer and delivery details, payment method, complete purchase, WhatsApp confirmation
- **Delivery:** order placed, packed within 1 business day, collected by The Courier Guy or Pargo, 2 to 7 business days, tracking link via WhatsApp, SMS/email on delivery day
- **Payment methods:** logo strip (PayGate, Visa, Mastercard, Verified by Visa, EFT, Yoco)
- **Support hours:** Mon to Fri 09:00 to 19:00; Sat 09:00 to 13:00; Sun and public holidays closed
- **Company:** MKW Distribution SA (PTY) Ltd t/a My Kleine Winkel; reg. 2020/024805/07; VAT 4530292947
- **Address:** online shop in Bloemfontein; 17 Abraham Greyling Str., Wilgehof, 9301; cell 061 939 0148; verkope@mkwinkel.co.za; self-collection by appointment

Image files are under `/wp-content/uploads/`: `2022/11/How-to-Order.png`, `2024/03/Courier-Procedures-07.jpg`, `2023/01/Payment-Gateways-Correct-1.png`, `2022/11/Support-Hours.png`, `2022/11/Company-details.png`, `2022/11/Our-Address.png`.

## 7. Integrations

| Service | Used for |
| --- | --- |
| Walletdoc, Ozow, bank transfer | Payment |
| The Courier Guy, Pudo | Delivery and pickup points |
| Omnisend | Email marketing, checkout opt-in |
| Contact Form 7 | Contact, price list, newsletter forms |
| Amelia | Demo booking (Google Meet) |
| Joinchat | WhatsApp button |
| Google Tag Manager `GTM-5Q63GBHB`, Facebook for WooCommerce | Tracking |
| Social login (Google) | Account and checkout |
| Google and Facebook review widgets | Reviews page |

## 8. Problems on the old site

Do not copy these without asking the owner.

- `/communication-preferences/` shows a raw shortcode, `[automatewoo_communication_preferences]`
- GuardME Camera menu item leads to an empty category
- Many internal links in content point to removed products or categories and silently redirect to `/shop/`
- **Payment providers disagree:** checkout offers Walletdoc and Ozow; terms, home page and popup mention PayGate and Yoco
- **Couriers disagree:** Pudo and Courier Guy (checkout, terms), Pargo (delivery popup), Dawn Wing and Courier-IT (a home page card)
- Return window differs between texts (7 working days to log a return, 30 days for unwanted items); cancellation or handling fee is 15%
- Spelling: "Huyandai", "Batton", "Public Hollidays", "Buss and Support Hours"
- The footer SEO credit links to an unrelated third-party store (`services.warriorsofsport.co.uk`)

## 9. Not verified

- Anything after "Place order" (§5.4) and the logged-in account area
- Form submissions, coupon behaviour with a real code, review posting, booking steps 2 and 3
- Whether exactly R800.00 gets free delivery, and whether bulk quantity counts across variations of one product
- The pickup point selector
- Mobile layout (mapped from desktop and HTML)
