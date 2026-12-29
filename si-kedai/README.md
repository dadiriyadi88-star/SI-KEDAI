# Warung Mozza — Point of Sale & Business Management

Aplikasi kasir digital modern, cerah, dan responsif untuk UMKM kuliner, warung makan, kedai minuman, dan kafe.

## Fitur Utama (12 Modul Lengkap)
1. **Dashboard** — Omzet hari ini, laba bersih, pengeluaran, produk aktif, peringatan stok menipis, grafik Omzet vs Pengeluaran, menu terlaris, dan transaksi terbaru.
2. **Kasir / POS** — Layout split (katalog kiri + keranjang kanan, drawer mobile responsif), filter kategori, pencarian cepat, qty stepper, catatan item, diskon nominal/% dan pajak opsional, 4 metode pembayaran (**Tunai, QRIS, Transfer, Debit**), tombol uang cepat, hitung kembalian otomatis, dan cetak **struk thermal 58mm/80mm**.
3. **Produk & Menu** — CRUD produk, modal (HPP), harga jual, margin, kategori, foto lokal/URL/emoji, dan tautan **resep bahan baku** agar stok bahan otomatis terpotong setiap transaksi.
4. **Kategori** — CRUD kategori makanan, minuman, snack, dan lainnya.
5. **Stok & Persediaan** — Pantau stok produk, filter stok menipis/habis, catat stok masuk/keluar, dan log riwayat pergerakan stok (`stock_movements`).
6. **Bahan Baku & Resep** — Persediaan bahan baku, stok minimum, supplier, nilai persediaan, serta integrasi pemakaian resep per porsi produk.
7. **Riwayat Transaksi** — Pencarian nomor nota/kasir/menu, filter metode & tanggal, cetak ulang struk, export CSV, dan **Void transaksi** (mengembalikan stok produk & bahan otomatis).
8. **Pengeluaran** — Pencatatan belanja bahan & biaya operasional per kategori.
9. **Laporan Penjualan & Keuangan** — Filter Harian, Mingguan, Bulanan, dan Semua, KPI Laba Bersih, grafik tren Omzet vs Pengeluaran, donut chart metode pembayaran, Export CSV, dan Cetak Laporan.
10. **Karyawan & Hak Akses** — Multi-user RBAC (**Owner**, **Admin**, **Kasir**) + matriks hak akses visual.
11. **Pengaturan** — Profil usaha, pengaturan printer thermal dengan live preview, dan **konfigurasi Firebase online**.
12. **Backup & Restore Data** — Download/restore database JSON, export CSV, dan reset data demo.

## Akun Demo Cepat
- **Owner**: `owner@warungmozza.id` / `owner123` (akses penuh 12 menu)
- **Admin**: `admin@warungmozza.id` / `admin123` (produk, stok, transaksi, pengeluaran, laporan, pengaturan terbatas)
- **Kasir**: `kasir@warungmozza.id` / `kasir123` (dashboard terbatas, POS, riwayat nota sendiri)

## Cara Menjalankan
- **Mode Lokal Demo (Langsung Jalan)**: Buka file `index.html` langsung di browser Chrome / Edge / Safari. Data tersimpan otomatis di `localStorage`.
- **Mode Online Multi-Perangkat (Firebase)**:
  1. Buat project di [Firebase Console](https://console.firebase.google.com).
  2. Aktifkan **Authentication** (Email/Password) & **Cloud Firestore**.
  3. Terapkan aturan keamanan dari file `firestore.rules`.
  4. Masuk sebagai **Owner** → buka menu **Pengaturan → Firebase Online Sync**.
  5. Tempel JSON `firebaseConfig` Web App Anda → klik **Simpan & Hubungkan**.
  6. Klik **Upload Data Lokal ke Cloud** untuk migrasi awal.
