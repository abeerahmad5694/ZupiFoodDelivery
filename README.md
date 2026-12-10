# Zupi — Food Ordering & Delivery Platform

A production-ready, mobile-first food ordering and delivery web app for a single food stall / fast-food business. Customers scan a QR code, pick their food, enter a phone number, and place an order in seconds — no registration, no OTP, no account.

**Free delivery on every order. Rs. 0. Ever.**

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Icons | lucide-react |
| Database | Turso / libSQL (SQLite-compatible) via Drizzle ORM |
| Auth | JWT session cookies (jose) + bcryptjs password hashing |
| QR | qrcode (client-generated PNG) |
| Hosting | Vercel |

All free / open-source. No paid APIs, no paid auth providers, no paid notification services.

---

## Quick Start (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local — for local dev the defaults work out of the box
# (DATABASE_URL=file:./local.db is used automatically when unset)

# 3. Initialize database with seed data
npm run db:init

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Default Admin Credentials

| Field | Value |
|---|---|
| URL | `/admin/login` |
| Username | `zupi` |
| Password | `zupi1122` |

**On first login the admin is forced to change this password.** The default password cannot be used past the first session.

---

## Environment Variables

Create `.env.local` (local) or set in Vercel Project Settings (production):

```env
# Database — Turso/libSQL (required for production)
DATABASE_URL=libsql://your-db-name.turso.io
DATABASE_AUTH_TOKEN=your-turso-auth-token

# Admin seed credentials (used only when seeding an empty database)
ADMIN_USERNAME=zupi
ADMIN_PASSWORD=zupi1122

# Public site URL (used for QR code generation)
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
```

> **Local development:** if `DATABASE_URL` is not set, the app falls back to a local SQLite file `./local.db` (gitignored). This is fine for development only — **never use a local file database on Vercel**.

---

## Deploying to Vercel

### 1. Create a Turso database (free tier)

```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Login and create a database
turso auth login
turso db create zupi

# Get connection credentials
turso db show zupi --url        # → DATABASE_URL
turso db tokens create zupi     # → DATABASE_AUTH_TOKEN
```

Turso's free tier includes a hosted SQLite-compatible database suitable for this app. See [turso.tech/pricing](https://turso.tech/pricing) for current free-tier limits — do not assume it is unlimited.

### 2. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Link and deploy
vercel link
vercel --prod
```

Or push to a GitHub repo and import it in the Vercel dashboard.

### 3. Set environment variables in Vercel

Project → Settings → Environment Variables:

- `DATABASE_URL`
- `DATABASE_AUTH_TOKEN`
- `ADMIN_USERNAME` (optional, defaults to `zupi`)
- `ADMIN_PASSWORD` (optional, defaults to `zupi1122`)
- `NEXT_PUBLIC_SITE_URL` (your production URL, e.g. `https://zupi.vercel.app`)

### 4. Initialize the database

After the first deploy, run the seed once against production:

```bash
DATABASE_URL=libsql://... DATABASE_AUTH_TOKEN=... npx tsx scripts/init.ts
```

Or simply visit any page — the app auto-seeds an empty database on first request (idempotent: existing data is never overwritten).

---

## Database Commands

```bash
npm run db:init    # Create tables + seed sample data (idempotent)
npm run db:seed    # Seed only (safe to re-run; never overwrites existing rows)
npm run db:studio  # Open Drizzle Studio (visual DB browser)
npm run db:generate # Generate SQL migrations from schema changes
npm run db:migrate  # Push schema to the database
```

The seed process is **idempotent**: it checks for existing records before inserting and never overwrites menu items, deals, or settings you have edited.

---

## Project Structure

```
app/
  page.tsx                    # Customer homepage (hero, search, categories, deals, menu)
  menu/                       # Full menu with search + category filter
  category/[slug]/            # Category listing
  product/[slug]/             # Product detail (sizes, extras, quantity)
  cart/                       # Cart (localStorage)
  checkout/                   # Fast checkout (phone required, GPS optional)
  order-success/[ref]/        # Order confirmation
  track/                      # Order tracking by reference/order number
  orders/                     # Order history by phone number
  deals/                      # Deals & combos
  admin/
    login/                    # Admin login (public)
    (protected)/              # All protected admin pages (auth-guarded layout)
      page.tsx                # Dashboard
      orders/                 # Order management
      menu/                   # Product CRUD
      categories/             # Category CRUD
      deals/                  # Deal CRUD
      customers/              # Customer list from orders
      reports/                # Sales reports + CSV export
      design/                 # Homepage layout & banner editor
      schedule/               # Opening hours & availability
      settings/               # Business settings + password change
      qr-code/                # QR code generator / poster printer
  api/
    menu/                     # Public menu payload
    orders/                   # Order creation + lookup
    orders/[ref]/             # Order tracking
    qr/                       # QR code generation
    auth/                     # Login, logout, change-password
    admin/                    # Protected admin CRUD endpoints
components/
  customer/                   # Header, bottom nav, product card, product detail
  admin/                      # Sidebar, order poller (notifications)
  ui/                         # Button, card, input, badge
lib/
  db/schema.ts                # Drizzle schema (products, orders, settings, …)
  db/index.ts                 # libSQL client + idempotent ensureTables()
  auth.ts                     # Hashing, JWT sessions, requireAdmin()
  cart.tsx                    # Cart context (localStorage)
  settings.ts                 # Settings helpers + defaults
  seed.ts                     # Idempotent seed data
  utils.ts                    # PKR formatting, slugs, WhatsApp helpers
scripts/
  init.ts                     # db:init entry point
  seed.ts                     # db:seed entry point
```

---

## Key Features

### Customer
- **QR-friendly**: scan → homepage → menu, no login required
- **FREE DELIVERY** prominently marketed everywhere; server always charges Rs. 0
- Search, category browsing, product detail with sizes/extras/quantity
- Cart persisted in localStorage; edit quantities and remove items
- **Fast checkout**: phone number is the only required field
- GPS location capture (optional) with manual address fallback
- Customer details remembered in localStorage (`zupi_customer_v1`) with clear-saved option
- Order tracking by tracking reference or order number
- Order history lookup by phone number
- **Contact Us → WhatsApp** (`wa.me/923367804302`) as floating button, header, cart, checkout, and tracking pages

### Admin
- Secure login with hashed passwords (bcrypt) + JWT httpOnly cookies
- **Forced password change on first login**
- Dashboard with live stats, best sellers, recent orders (5s refresh)
- Full product/category/deal CRUD with image upload and duplicate
- Order management: status pipeline, search, filters, date range, receipt printing, WhatsApp customer link, GPS map link
- **New-order notifications**: polling every 5s, sound (with enable/volume/test controls), browser notifications, alert banner, pending badge
- Homepage design editor: layout presets, column counts, section toggles, banners, promotional text
- Opening hours / open-closed toggle / per-product availability windows
- Reports with daily/weekly/monthly ranges and CSV export
- QR code page: generate, download PNG, print branded poster ("SCAN TO ORDER ZUPI FREE DELIVERY")

### Security
- Server-side price recalculation — never trusts frontend totals
- Order snapshots (product names, options, prices stored on the order)
- Input validation on all API routes
- Rate limiting on order creation and login
- Phone-based order lookup (no predictable-ID enumeration)
- Admin APIs protected by `requireAdmin()`
- No credentials in frontend code

---

## Testing Checklist

**Customer flow:**
1. Open `/` → see FREE DELIVERY banner, categories, deals, menu
2. Search / browse categories → open a product → pick size/extras → add to cart
3. Cart → edit quantities → checkout → enter phone (required) + optional name/address
4. Optional: allow GPS → location saved; or deny → manual address
5. Place order → confirmation with order number + tracking ref
6. Track order at `/track` using the reference
7. Look up order history at `/orders` using phone number
8. Tap any **Contact Us / WhatsApp** button → opens WhatsApp chat with `03367804302`

**Admin flow:**
1. Go to `/admin/login` → login `zupi` / `zupi1122`
2. Forced password change → set a new password
3. Dashboard shows live stats; place a customer order → sound + alert + pending badge
4. Update order status → customer sees it on `/track`
5. Menu → create/edit/duplicate/delete products, sizes, add-ons
6. Deals → create a combo with items and price
7. Design → change layout preset / toggle sections → preview homepage
8. Schedule → toggle open/closed → customer sees closed message
9. Reports → switch ranges → export CSV
10. QR → download PNG / print poster
11. Print a receipt from an order

---

## Image Storage Note

Product/banner images are stored as URLs (or data URLs validated by the upload endpoint). For permanent storage compatible with Vercel's ephemeral filesystem, use one of these **free** options:

- **External free image host** (e.g. Imgur, Cloudinary free tier) — paste the direct image URL into the product image field
- **Data URLs** — small images stored directly in the database (works for logos/QR but keep files small)
- **Turso/libSQL blob storage** — store small images as base64 in the database

Do **not** save images to the Vercel filesystem — it is ephemeral and files disappear on redeploy.

---

## License

Private / all rights reserved.
