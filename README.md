# 🏪 POS Warung

Aplikasi Point of Sale untuk warung dan toko kelontong. Ringan, cepat, dan mobile-first — berjalan di browser HP tanpa perlu install.

![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06b6d4?logo=tailwindcss)
![Prisma](https://img.shields.io/badge/Prisma-7.8-2d3748?logo=prisma)
![Turso](https://img.shields.io/badge/Turso-Cloud-4ff8d2?logo=turso)

---

## ✨ Fitur

- **💰 Kasir** — Input penjualan cepat, numpad virtual + keyboard support, hitung kembalian otomatis
- **📦 Pembelian** — Catat barang masuk (kulakan) dengan harga rata-rata (moving average cost)
- **📋 Produk** — CRUD produk, filter stok habis & menipis, icon emoji
- **📊 Laporan** — Net Cash Flow, Laba Bersih, riwayat transaksi per hari/minggu/bulan
- **📱 PWA** — Bisa dipasang di homescreen HP, offline-first cart (Zustand persist)
- **🔐 Auth PIN** — Login dengan PIN, single-user untuk pemilik warung

---

## 🚀 Quick Start

### Prasyarat
- Node.js 18+ 
- npm

### Setup

```bash
# Clone repo
git clone https://github.com/arijumadi/pos-warung.git
cd pos-warung

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Jalankan dev server
npm run dev
```

Buka **http://localhost:3000** di browser HP atau laptop.

### Database

Aplikasi ini menggunakan **Turso** (libsql cloud). Untuk development dengan database lokal:

```bash
# Ubah .env ke SQLite lokal
DATABASE_URL="file:./dev.db"

# Push schema
npx prisma db push

# Seed data awal
npx tsx prisma/seed.ts
```

---

## 🛠 Tech Stack

| Kategori | Teknologi |
|---|---|
| Framework | Next.js 16 (Turbopack) |
| UI | React 19, Tailwind CSS v4 |
| State | Zustand (persist ke localStorage) |
| Database | Turso (libsql) via Prisma + @prisma/adapter-libsql |
| Auth | JWT (jose) + bcrypt PIN hashing |
| Icons | lucide-react |
| Deploy | Vercel |

---

## 📁 Struktur Project

```
src/
  app/
    (main)/              # Halaman yang butuh login
      dashboard/         # Statistik & ringkasan
      kasir/             # POS kasir (cart + checkout)
      belanja/           # Input pembelian/kulakan
      produk/            # CRUD produk + filter stok
      laporan/           # Net Cash Flow + Laba Bersih
    api/                 # REST API routes
    login/               # Login & register PIN
  components/            # BottomNav, Numpad, ProductCard
  store/                 # Zustand stores (auth, cart, products)
  lib/                   # api-client, prisma, auth, utils
prisma/
  schema.prisma          # Database schema
  seed.ts               # Data dummy
```

---

## 🔑 Lingkungan

Copy `.env.example` (atau buat `.env`):

```env
DATABASE_URL="file:./dev.db"     # Lokal: SQLite
# atau
DATABASE_URL="libsql://..."       # Production: Turso
```

**Jangan commit `.env` ke GitHub!** (sudah di `.gitignore`)

---

## 📦 Deploy

### Vercel + Turso (Production)

1. Buat database di [Turso](https://turso.tech)
2. Atur `DATABASE_URL` di Vercel Environment Variables
3. Deploy via `npx vercel`

---

Dibuat dengan ❤️ untuk warung Indonesia.
