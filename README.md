# Eunik's Hub💫

Fashion e-commerce storefront with WhatsApp checkout and a protected admin dashboard.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Neon PostgreSQL · Drizzle ORM · Cloudflare R2 · Zod · jose (JWT sessions) · bcryptjs

## Credentials you must supply

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` | Cloudflare R2 API access |
| `R2_PUBLIC_URL` | Public base URL of the R2 bucket (used for image links) |
| `SESSION_SECRET` | 32+ random characters, signs admin cookies |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (metadata, sitemap) |

No store details live in environment variables. Store name, email, WhatsApp number, bank details, pickup address, delivery fee, delivery coverage and announcements are stored in the `store_settings` table and edited at `/admin/settings`. Initial values are in `src/lib/settings-defaults.ts`.

## Commands

```
npm install
npm run db:setup                              # apply migrations + seed default categories/settings
npm run admin:create -- you@example.com "a-long-password"
npm run dev
npm run typecheck && npm run lint && npm run build
```

`db:migrate` applies `drizzle/0000_init.sql`; `db:seed` is idempotent. For later schema changes, edit `src/lib/db/schema.ts` and use `npm run db:push`.

## Architecture

```
src/
  app/
    (shop)/            Storefront: home, /shop (search, category, sort, deals), /product/[slug], /cart
    admin/(auth)/      /admin/login
    admin/(panel)/     Dashboard, products, categories, orders, settings (session-checked layout)
    api/orders         Public: validates cart server-side, saves pending order, returns WhatsApp link
    api/admin/*        Protected JSON API (login, logout, products, categories, orders, settings, upload)
  components/shop      Storefront UI + client cart (localStorage)
  components/admin     Admin forms and managers
  lib/
    db/                Drizzle schema + lazy Neon client
    queries.ts         Product, category, settings, order and dashboard queries
    orders.ts          Order creation: re-prices from DB, checks stock/colour/size, builds message
    whatsapp.ts        Order message + wa.me link, Nigerian number normalisation
    auth.ts, session-token.ts   JWT session cookie, requireAdmin (session + same-origin check)
    r2.ts              R2 upload (magic-byte image validation) and delete
    validation.ts      All Zod schemas
    api.ts, errors.ts  Route wrapper, uniform error responses
  middleware.ts        Blocks /admin/* and /api/admin/* without a valid session
scripts/               migrate, seed, create-admin
drizzle/               SQL migration
```

### Data model
`products` hold sizes, colours (each with its own images) and general images as JSON columns, plus original/discount price (percentage is computed), stock, product ID and flags. `categories` support one level of nesting. `orders` store an item snapshot (ID, name, colour, size, qty, price, image URL) and totals. `store_settings` is a single row. `admins` stores bcrypt hashes.

### Checkout flow
Cart lives in the browser. On "Reach Out on WhatsApp" the server re-reads prices, stock, delivery fee and WhatsApp number from the database (client totals are never trusted), saves a `pending` order, and returns a `wa.me` link with the full order message. Stock is not decremented automatically; adjust it in the admin when you confirm an order.

### Security
httpOnly + SameSite=Lax signed session cookie, middleware and per-route auth, same-origin check on admin writes, bcrypt (cost 12) with timing-equalised login and rate limits, Zod validation on every input, server-side upload validation (type sniffing, 5MB cap), security headers. Rate limiting is in-memory per server instance; use a shared store if you scale to many instances.
