# Product Requirements Document (PRD) - Aplikasi POS Warung

## 1. Overview
Aplikasi POS (Point of Sale) ini dirancang khusus untuk memenuhi kebutuhan warung skala kecil hingga menengah. Fokus utama aplikasi ini adalah untuk mempermudah pemilik warung dalam melakukan **tracking pengeluaran (kulakan/belanja modal)** serta **memonitor ketersediaan stok barang** secara real-time. Aplikasi didesain sesederhana mungkin agar dapat digunakan dengan cepat di tengah kesibukan melayani pelanggan.

## 2. Requirements
*   **Kemudahan Penggunaan (Usability):** Antarmuka pengguna (UI) harus intuitif, sederhana, dan ramah untuk pengguna yang tidak terlalu melek teknologi (pemilik warung). Harus didesain secara *Mobile-First* agar mudah dibuka lewat HP.
*   **Pencatatan Cepat:** Proses input barang keluar (terjual) dan barang masuk (kulakan) harus bisa dilakukan dengan sangat cepat (minimal klik).
*   **Keamanan Data:** Data keuangan dan stok harus tersimpan dengan aman, memerlukan autentikasi login (PIN atau Password) untuk akses, serta memiliki backup data yang baik.
*   **Otomatisasi Peringatan:** Sistem secara proaktif memberikan peringatan kepada pemilik jika ada barang yang stoknya sudah mendekati habis.
*   **Aksesibilitas:** Dapat diakses kapan saja dan di mana saja. Lebih disukai jika berbentuk Progressive Web App (PWA) agar bisa di-install di HP tanpa harus lewat Play Store, atau aplikasi Android ringan.
*   **Reliabilitas (Offline-first / Autosave):** Data input tidak hilang saat koneksi internet terputus secara tiba-tiba (autosave caching sementara).

## 3. Core Features
*   **Dashboard Utama:** Menampilkan ringkasan hari ini (Total Pengeluaran, Total Pemasukan, dan Daftar Barang dengan stok kritis).
*   **Manajemen Produk & Monitor Stok:** Menambah, mengedit, dan menghapus data barang (nama, modal, harga jual, jumlah stok awal, dan batas minimum stok).
*   **Catat Belanja Harian (Inbound):** Fitur untuk mencatat pengeluaran saat kulakan. Otomatis akan menambah kuantitas stok barang terkait dan mencatat arus kas keluar.
*   **Modul Kasir / POS (Outbound):** Mencatat penjualan harian. Fitur ini akan otomatis mengurangi stok barang dan mencatat arus kas masuk. Mendukung scan barcode menggunakan kamera HP (opsional).
*   **Notifikasi Stok Menipis:** Alert (peringatan visual di aplikasi atau push notification) untuk barang-barang yang jumlah stoknya sudah di bawah batas minimum.
*   **Laporan Keuangan Sederhana:** Rekapitulasi pergerakan kas (pemasukan vs pengeluaran) harian, mingguan, dan bulanan.

## 4. User Flow
**A. Flow Pencatatan Penjualan (Kasir)**
1. User membuka aplikasi dan login.
2. Masuk ke halaman **Kasir**.
3. User memilih barang yang dibeli pelanggan (bisa lewat pencarian, klik gambar/nama, atau scan barcode).
4. Klik **Bayar** -> Masukkan uang yang diterima -> Muncul kembalian.
5. Klik **Selesai**. (Sistem otomatis mencatat pemasukan dan mengurangi stok barang).

**B. Flow Catat Belanja Harian (Kulakan)**
1. Di halaman utama, user memilih menu **Belanja / Kulakan**.
2. User memilih barang apa saja yang baru dibeli dari agen/grosir.
3. User memasukkan jumlah barang (Qty) dan harga beli (modal) saat itu.
4. Klik **Simpan**. (Sistem mencatat sebagai pengeluaran dan otomatis menambah stok barang).

**C. Flow Cek Peringatan Stok**
1. Saat user membuka aplikasi, di Dashboard akan muncul kotak **"Perhatian: 5 Barang Hampir Habis!"**.
2. User mengklik peringatan tersebut.
3. Sistem menampilkan daftar barang yang perlu segera dibeli (kulakan).

## 5. Architecture
Aplikasi akan menggunakan arsitektur **Client-Server** standar:
*   **Client (Frontend):** Berupa Single Page Application (SPA) / Progressive Web App (PWA) yang diakses melalui browser HP/Tablet. Bertugas menangani UI/UX dan State management.
*   **Server (Backend):** RESTful API yang berfungsi menjembatani Frontend dengan Database, menangani logika bisnis (perhitungan stok, rekapitulasi keuangan), dan autentikasi.
*   **Database:** Relational Database untuk memastikan konsistensi (ACID) pada transaksi keuangan dan perubahan stok.

## 6. Database Schema
Berikut adalah gambaran tabel utama (Entity-Relationship):

*   **Users**
    *   `id` (UUID, PK)
    *   `name` (String)
    *   `pin_password` (String, Hashed)
*   **Products (Barang)**
    *   `id` (UUID, PK)
    *   `barcode` (String, Nullable, Unique)
    *   `name` (String)
    *   `buy_price` (Decimal - harga modal)
    *   `sell_price` (Decimal - harga jual)
    *   `current_stock` (Integer)
    *   `min_stock_alert` (Integer - batas peringatan stok menipis)
*   **Transactions (Transaksi Utama)**
    *   `id` (UUID, PK)
    *   `transaction_type` (Enum: 'IN' [Kulakan], 'OUT' [Penjualan])
    *   `total_amount` (Decimal)
    *   `created_at` (Timestamp)
*   **Transaction_Items (Detail Transaksi)**
    *   `id` (UUID, PK)
    *   `transaction_id` (UUID, FK to Transactions)
    *   `product_id` (UUID, FK to Products)
    *   `quantity` (Integer)
    *   `price_per_unit` (Decimal)
    *   `subtotal` (Decimal)

## 7. Tech Stack
Disarankan menggunakan stack modern yang mudah di-maintain dan dideploy:
*   **Frontend:** Next.js (React) dipadukan dengan Tailwind CSS. Next.js sangat powerful dan mudah dikonfigurasi menjadi PWA sehingga terasa seperti aplikasi *native* di HP.
*   **Backend:** Node.js dengan framework Express.js atau bisa juga menggunakan kapabilitas *API Routes* bawaan dari Next.js untuk mempercepat development (Fullstack Next.js).
*   **Database:** PostgreSQL. Sangat handal untuk menangani relasi data dan konsistensi transaksi (uang & stok).
*   **ORM (Object-Relational Mapping):** Prisma ORM. Sangat memudahkan interaksi antara Node.js dengan PostgreSQL secara type-safe.
*   **Hosting / Deployment:** Vercel (untuk Frontend/Next.js) dan Supabase (untuk PostgreSQL Database). Kombinasi ini sangat murah (bahkan gratis untuk tier awal) dan mudah di-setup.
