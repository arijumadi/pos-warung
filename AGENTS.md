# AGENTS.md — POS App (Warung)

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know
This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Environment

- **Node:** Must source NVM first: `export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"`
- **Package manager:** npm
- **Framework:** Next.js 16.2.4 (Turbopack), React 19, TypeScript strict
- **Database:** SQLite via `@prisma/adapter-libsql` (not default Prisma SQLite)
- **UI:** Tailwind CSS v4 (CSS-based config, no `tailwind.config.ts`), `lucide-react` icons
- **State:** Zustand with `persist` middleware → localStorage
- **Language:** Indonesian (UI text, errors, formatting)

## Commands

```bash
npm run dev        # Next.js dev server (Turbopack)
npm run build      # Production build + typecheck
npm run lint       # ESLint (flat config)
```

## Database

```bash
npx prisma generate          # Regenerate client after schema changes (IMPORTANT: output goes to src/generated/prisma)
npx prisma db push           # Push schema to SQLite without migrations
npx prisma studio            # Visual DB editor at http://localhost:5555
npx prisma migrate dev       # Create and run migrations
```

**Schema file:** `prisma/schema.prisma`
**DB file:** `prisma/dev.db` (`.env`: `DATABASE_URL="file:./dev.db"`)
**Prisma client import:** `@/generated/prisma/client` (gitignored — must run `prisma generate` after clone)

## Architecture

```
src/
  app/
    (main)/              # Authenticated route group
      layout.tsx          # Reads token from localStorage → redirects /login if missing
      dashboard/page.tsx  # Dashboard stats
      kasir/page.tsx      # POS cashier (cart + checkout)
      belanja/page.tsx    # Inbound/purchase recording
      produk/page.tsx     # Product CRUD + stock filter
      laporan/page.tsx    # Reports (Net Cash Flow, Laba Bersih)
    login/page.tsx        # Login + register (single-user model)
    api/
      auth/login/route.ts
      auth/register/route.ts
      products/route.ts
      products/[id]/route.ts
      transactions/route.ts
      dashboard/route.ts
  components/             # BottomNav, Numpad, ProductCard
  store/                  # useAuthStore, useCartStore, useProductStore
  lib/                    # api-client, prisma, auth, utils, api-helpers, mock-data
  generated/prisma/       # gitignored — generated Prisma client
```

### API Route Pattern
Every protected route: `extractToken()` → `verifyToken()` (JWT via `jose`) → `prisma` op → `json()/error()/unauthorized()/notFound()` from `@/lib/api-helpers`.

### Auth
- JWT secret: hardcoded `"pos-warung-secret-key-change-in-production"` in `@/lib/auth.ts` (no env var)
- PIN hashed with bcrypt (10 rounds), 30-day token expiry
- Single-user: login does `findMany({ take: 1 })` on User table

## Critical Gotchas

1. **Tailwind v4** — no `tailwind.config.*` file. All config in `globals.css` via `@import "tailwindcss"` and `@theme inline`. Do NOT try `@tailwind base/components/utilities` directives — they don't work.

2. **NO dark mode** — removed from `globals.css`. All backgrounds are light (`bg-zinc-50`, `bg-white`). Use `text-zinc-900`/`text-zinc-600` for high contrast. Never add dark mode classes.

3. **Mobile-first** — viewport meta: `userScalable: false, maximumScale: 1`. Use `max-w-lg` for content width. Safe-area utilities (`.safe-area-bottom`, `.safe-area-top`) defined in `globals.css`.

4. **`capitalPrice` field** — `TransactionItem` stores a snapshot of the product's buy price at transaction time. For legacy transactions (before this field existed), fallback to `product.buyPrice`. Don't rely solely on `capitalPrice` without fallback.

5. **Moving Average Cost** — when recording purchases (IN transactions), `buyPrice` on Product is recalculated as a weighted average: `(oldStock * oldBuyPrice + newStock * newBuyPrice) / (oldStock + newStock)`.

6. **`allowedDevOrigins`** in `next.config.ts` — has `@ts-ignore` because type definitions for this Next.js 16 feature may be stale. Pattern is at root level (not under `experimental:`).

7. **`onPointerDown` + `e.preventDefault()`** on buttons — used throughout to eliminate the 300ms mobile tap delay. Use this pattern for any interactive button on mobile.

8. **Modal layout** — modals that contain action buttons at the bottom need `overflow-hidden` on the outer container + `overflow-y-auto flex-1 min-h-0` on the scrollable area, OR simply put all content including buttons in a single scrollable `p-5` div. Never split into sticky footer `border-t` + `flex-1` on mobile without testing — keyboard/URL bars can obscure the footer.

9. **TypeScript target ES2017** — avoid APIs that require higher targets.

10. **No test infrastructure** — no test runner, no CI, no pre-commit hooks. Build is the only verification step.

## Style Conventions

- Indonesian text for all UI labels, placeholders, errors, and toasts
- Currency: `formatCurrency()` from `@/lib/utils` (Rp format)
- Icons: always `h-4 w-4` or `h-5 w-5`; inside buttons use `gap-1.5`
- Buttons: `rounded-xl`, `active:bg-*` for press state, `touch-manipulation` class
- Emoji for product images (no file uploads) — selectable from a pool in the product form
- Cart items use `onPointerDown` with `e.preventDefault()` for fast tap response
- Numpad: value passed as string (not number), digits filtered via `replace(/\D/g, "")`
