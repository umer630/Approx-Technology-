# Approx Technology — Website & Admin Panel

Corporate website for **Approx Technology** (AI • Software • Automation • Custom Technology Solutions) with a secure admin panel, so products, slides, videos, pricing and customer requests can be managed without a developer.

- **Public site:** product hero carousel, product showcase (Approx AI, Aevora, Smart Food), video showcase, facilities, solutions, process timeline, case studies, a **custom package builder** with a configurable pricing engine, and a contact form.
- **Admin panel (`/admin`):** dashboard, products, hero slides, videos, facilities, solutions, packages & pricing, case studies, customer requests, contact messages, leads, media library, homepage control and website settings.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Zod and Supabase (Postgres + Storage).

---

## Quick start (local)

```bash
npm install
cp .env.example .env.local
# Put a password in .env.local for local use:
#   ADMIN_PASSWORD=choose-a-local-password
#   SESSION_SECRET=<32+ random characters>   (e.g. `openssl rand -hex 32`)
npm run dev
```

Open http://localhost:3000 and http://localhost:3000/admin.

Without Supabase configured, content is stored in `./.data/db.json` and uploads in `./.data/uploads` (git-ignored). On first run the database is seeded with the starter content (products, slides, facilities, sample pricing…). After that, **all content is edited from `/admin`**, not from code.

## Production deployment (Vercel + Supabase)

1. **Create a Supabase project.** In the SQL editor, run [`supabase/schema.sql`](supabase/schema.sql). It creates all tables, enables Row Level Security with no public policies (the public/anon key cannot read anything), and creates a public `media` storage bucket.
2. **Generate the admin password hash** (never put the plain password in code):
   ```bash
   npm run hash-password
   ```
   It prints `ADMIN_PASSWORD_HASH=…` and a random `SESSION_SECRET=…`.
3. **Set environment variables in Vercel** (Project → Settings → Environment Variables):

   | Variable | Required | Notes |
   | --- | --- | --- |
   | `ADMIN_PASSWORD_HASH` | yes | From `npm run hash-password`. To change the password later, generate a new hash and redeploy. |
   | `SESSION_SECRET` | yes | 32+ random characters. Changing it signs out every admin session. |
   | `SUPABASE_URL` | yes | Supabase project URL. |
   | `SUPABASE_SERVICE_ROLE_KEY` | yes | **Server-only** service role key. Never prefix with `NEXT_PUBLIC_`. |
   | `SUPABASE_STORAGE_BUCKET` | no | Defaults to `media`. |
   | `NEXT_PUBLIC_SITE_URL` | no | Used for canonical/OG URLs if “Website URL” isn’t set in admin settings. |

4. **Deploy** (import the repo in Vercel; no extra build settings needed). The first request seeds the database once.
5. Sign in at `/admin`, then go to **Website Settings** to add your email, WhatsApp, address, social links and website URL, and **Packages & Pricing** to set real prices (the seeded prices are samples).

> If Supabase variables are missing on Vercel, the site still runs but uses a temporary store: the admin dashboard shows a warning that changes will not persist.

## Managing content (no code changes needed)

| Task | Where |
| --- | --- |
| Launch a new product | Admin → Products → **Add Product** → fill in, upload image → **Save & publish**. New products start as *Draft* and are hidden until published. It gets a page at `/products/<slug>`. |
| Change homepage carousel | Admin → Hero Slides (add, edit, enable/disable, reorder) |
| Replace the promo video | Admin → Videos → edit the video, upload MP4 or paste a YouTube/Vimeo link. The bundled reel is marked *placeholder*. |
| Show/hide homepage sections or products | Admin → Homepage Control |
| Change prices / builder options | Admin → Packages & Pricing (rules, package tiers, currency, disclaimer, business types, budget ranges) |
| Follow up customers | Admin → Customer Requests / Contact Messages / Leads (status, internal notes, archive) |
| Company info, SEO, social links | Admin → Website Settings |

### How the package estimate works

`estimate = base rules + selected options (platforms, AI, automation, integrations, design, maintenance) × company-size multiplier − active discounts`, rounded to the configured step. The recommended package is the highest active tier whose “Recommend when estimate is at least” value the estimate reaches. The server recomputes the estimate on submission (client values are never trusted) and stores a snapshot with the request. It is always shown as an estimated starting range, not a binding quotation.

## Security

- Admin password verified server-side with scrypt (`ADMIN_PASSWORD_HASH`); nothing auth-related is shipped to the browser or stored in `localStorage`.
- Sessions: random ID in an `httpOnly`, `SameSite=Strict`, `Secure` (production) cookie, HMAC-signed, 8-hour expiry, stored hashed server-side so **logout revokes it immediately**.
- Every admin page and API route checks the session server-side; a request proxy (`src/proxy.ts`) adds a first layer of protection.
- CSRF: mutating admin and public endpoints require a same-origin `Origin`/`Referer` and JSON bodies.
- Brute force: 5 failed logins per IP per 15 min, plus a global cap; form submissions are rate limited and have a honeypot.
- Input validation with Zod everywhere; links are restricted to `https://`, `/` or `#` (no `javascript:`).
- Uploads: type detected from file contents (PNG/JPG/WebP/GIF/AVIF/MP4/WebM; SVG rejected), size-limited.
- Security headers (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy). `/admin` and `/api` are `noindex` and disallowed in `robots.txt`.
- Customer submissions are only readable through authenticated admin APIs (Supabase RLS blocks public access).

Rate limiting uses the `X-Forwarded-For` header, which Vercel sets reliably. If you self-host, put the app behind a reverse proxy that sets it.

## Scripts

```bash
npm run dev            # development server
npm run lint           # ESLint
npm run typecheck      # generate route types + tsc
npm test               # unit tests (Vitest): pricing engine, sessions, validation, file store
npm run build          # production build
npm run hash-password  # generate ADMIN_PASSWORD_HASH + SESSION_SECRET
```

End-to-end smoke test (Playwright; run against a local production build with a throwaway `DATA_DIR`, **never against production**):

```bash
npm run build
DATA_DIR=/tmp/approx-e2e ADMIN_PASSWORD_HASH='<hash>' SESSION_SECRET='<secret>' npm start
E2E_BASE_URL=http://localhost:3000 E2E_PASSWORD='<password>' node scripts/e2e.cjs
```

It covers: homepage rendering, security headers, admin protection, login, product create → edit → publish (and that drafts stay hidden), homepage section toggles, pricing changes reaching the builder, package request and contact submissions (and that they appear in admin/leads), uploads, CSRF rejection, logout revocation and login rate limiting.

## Project structure

```
src/
  app/(site)/            public pages (home, product, case study, privacy, terms)
  app/admin/             login + admin panel pages
  app/api/admin/         authenticated admin APIs (CRUD, settings, upload, login/logout)
  app/api/public/        package request + contact submission endpoints
  components/site/       public sections (hero, products, builder, contact…)
  components/mockups/    built-in product interface visuals (used when no image is uploaded)
  components/admin/      admin UI (generic ResourceManager, forms, media library…)
  lib/content/schemas.ts single source of truth for all content models (Zod)
  lib/content/seed.ts    starter content written once to an empty database
  lib/admin/modules.ts   declarative admin module definitions
  lib/pricing.ts         pricing engine (shared by browser preview and server)
  lib/db/                storage adapters: Supabase (production) / JSON file (local)
  lib/server/            auth, sessions, rate limiting, CRUD helpers
supabase/schema.sql      database schema
```

### Adding a future module (blog, careers, FAQs, testimonials…)

1. Add a Zod schema in `src/lib/content/schemas.ts` and register it in `COLLECTION_SCHEMAS`.
2. Add a table to `supabase/schema.sql`.
3. Add a module entry in `src/lib/admin/modules.ts` and a sidebar link in `AdminShell.tsx`; the generic admin list/form, search, filters, publish and delete flows work automatically.
4. Read it in `src/lib/data.ts` and render it on the site.

## Visual assets

Product visuals are coded interface mockups (`src/components/mockups`) so the site looks like real products without stock photos. Upload real product images/screenshots in admin to replace them. Suggested prompts for generating premium marketing images are in [`docs/visual-prompts.md`](docs/visual-prompts.md). The homepage video (`public/videos/approx-showcase.mp4`) is a placeholder recorded from the site itself and is labelled as such.
