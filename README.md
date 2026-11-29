# E-Surat HIMAKOM

Aplikasi web fullstack untuk pembuatan, pengelolaan arsip, dan ekspor surat resmi **Himpunan Mahasiswa Rekayasa Sistem Komputer (HIMAKOM)** Universitas AKPRIND Indonesia secara otomatis. Dirancang dengan arsitektur modular dan 100% ramah *serverless* untuk deploy di **Vercel**.

---

## Fitur Utama

- **Autentikasi Aman Pengurus/Admin**: Login menggunakan email & password ter-hash (`bcryptjs`) dengan sesi JWT HTTP-Only (`jose`) dan proteksi rute via `src/proxy.ts` (Next.js 16) serta verifikasi server-side.
- **4 Kategori Surat Resmi**:
  1. **Surat Permohonan Izin Kegiatan** (Layout tanda tangan 3 pejabat: Kaprodi RSK, Ketua HIMAKOM, dan Mengetahui Dekan FSTI).
  2. **Surat Permohonan Peminjaman Ruangan** (Layout tanda tangan 3 pejabat: Ketua HIMAKOM, Sekretaris, dan Mengetahui Kaprodi RSK).
  3. **Surat Permohonan Peminjaman Barang** (Otomatis **2 halaman** — Halaman 1 surat utama + Halaman 2 Lampiran tabel daftar barang dengan Kop Surat lengkap).
  4. **Surat Undangan** (Mendukung sapaan dinamis, keterangan mengundang, perihal dapat diedit, dan layout tanda tangan 2 pejabat).
- **Live Preview A4 Real-time**: Pratinjau dokumen A4 dengan font serif formal (Times New Roman / Liberation Serif), tata letak *split-screen* di desktop dan tab toggle di layar mobile.
- **Export PDF & DOCX Serverless**:
  - **PDF A4 Siap Cetak** menggunakan `@react-pdf/renderer` (tanpa Puppeteer/Chromium).
  - **Microsoft Word (.docx)** menggunakan `docx` agar pengurus tetap bisa menyunting manual bila diperlukan.
- **Auto-Generator Nomor Surat & Format Tanggal Indonesia**: Penomoran otomatis `[Nomor Urut]/[Kode Pengurus atau Panitia]/HIMAKOM/[Bulan Romawi]/[Tahun]` serta format tanggal Indonesia (`Rabu, 04 November 2026` dan `Yogyakarta, 30 Oktober 2026`).
- **Riwayat Surat & Pengaturan Pejabat**: Pencarian, filter kategori, lihat detail, edit, hapus dengan modal konfirmasi, unduh ulang PDF/DOCX, serta halaman pengaturan penandatangan dan kop surat di database.

---

## Kredensial Login Default (Seed)

Setelah menjalankan perintah *seed*, gunakan akun admin awal berikut untuk masuk:

- **Email:** `admin@himakom.akprind.ac.id`
- **Password:** `Himakom2026!`

> **Penting:** Segera ubah kredensial atau `SEED_ADMIN_PASSWORD` melalui environment variable sebelum digunakan di lingkungan produksi.

---

## Daftar Environment Variables

Salin `.env.example` menjadi `.env` (untuk lokal) dan daftarkan variabel berikut di Vercel Project Settings:

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | URL koneksi PostgreSQL (gunakan *pooled connection string* jika memakai Neon/Supabase) |
| `DIRECT_URL` | Disarankan | URL koneksi langsung PostgreSQL untuk menjalankan `prisma db push` / `prisma migrate` |
| `AUTH_SECRET` | Ya | String acak minimal 32 karakter untuk signing JWT cookie sesi (`openssl rand -base64 32`) |
| `SEED_ADMIN_EMAIL` | Opsional | Email akun admin awal saat menjalankan `npm run db:seed` |
| `SEED_ADMIN_PASSWORD` | Opsional | Password akun admin awal saat menjalankan `npm run db:seed` |
| `SEED_ADMIN_NAME` | Opsional | Nama tampilan admin saat menjalankan `npm run db:seed` |

---

## Setup Database Gratis (Neon / Supabase)

### Opsi 1: Neon PostgreSQL (Gratis & Cepat untuk Vercel)
1. Daftar/masuk ke [neon.tech](https://neon.tech) dan buat *Project* baru.
2. Pada dashboard Neon, buka menu **Connection Details**.
3. Salin **Pooled connection** untuk `DATABASE_URL` dan **Direct connection** untuk `DIRECT_URL`.

### Opsi 2: Supabase PostgreSQL
1. Daftar/masuk ke [supabase.com](https://supabase.com) dan buat *Project* baru.
2. Buka **Connect** (atau **Project Settings → Database → Connection String**), lalu pilih metode **Connection Pooling**:
   - **`DATABASE_URL` (Transaction Pooler, port `6543`)**: tambahkan `?pgbouncer=true` di akhir URL.
   - **`DIRECT_URL` (Session Pooler, port `5432`)**: gunakan host `*.pooler.supabase.com:5432` dengan user `postgres.[PROJECT_REF]` (tanpa `?pgbouncer=true`) agar `prisma db push` berjalan lancar di jaringan IPv4 maupun Vercel.

---

## Menjalankan Aplikasi di Lokal

1. **Install dependensi:**
   ```bash
   npm install
   ```

2. **Siapkan environment variables:**
   ```bash
   cp .env.example .env
   ```
   Sesuaikan `DATABASE_URL`, `DIRECT_URL`, dan `AUTH_SECRET` pada file `.env`.

3. **Sinkronkan skema database & isi data awal (seed):**
   ```bash
   npm run db:push
   npm run db:seed
   ```
   Perintah `db:seed` akan membuat akun admin awal, 4 penandatangan default (Ketua HIMAKOM, Sekretaris, Ketua Prodi RSK, Dekan FSTI), serta konfigurasi Kop Surat HIMAKOM.

4. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

---

## Mengganti Logo Kop Surat

Aplikasi menyertakan logo placeholder berformat PNG agar siap langsung dijalankan tanpa *broken image*. Untuk menggantinya dengan logo resmi:

1. Siapkan logo berformat **PNG** (disarankan latar belakang transparan, rasio 1:1 persegi, minimal `256×256 px`).
2. Timpa kedua file berikut di folder `public/images/`:
   - `public/images/logo-akprind.png` → Logo Universitas AKPRIND Indonesia (posisi kiri kop surat)
   - `public/images/logo-himakom.png` → Logo HIMAKOM (posisi kanan kop surat)
3. Logo baru akan otomatis tampil pada Live Preview, PDF, dan DOCX (termasuk halaman lampiran).

---

## Langkah Deploy ke Vercel

1. **Push kode ke GitHub / GitLab / Bitbucket.**
2. **Import repository di [vercel.com](https://vercel.com/new):**
   - Framework Preset: **Next.js** (otomatis terdeteksi).
   - Build Command: biarkan default (`npm run build`, yang sudah menjalankan `prisma generate && next build`).
3. **Tambahkan Environment Variables** di Vercel (**Settings → Environment Variables**):
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `AUTH_SECRET`
4. **Deploy**, lalu jalankan *push schema* dan *seed* satu kali dari terminal lokal Anda yang mengarah ke database produksi (atau melalui Vercel CLI):
   ```bash
   npx prisma db push
   npm run db:seed
   ```
5. Buka domain Vercel Anda dan login menggunakan akun admin yang telah di-seed.

---

## Arsitektur Modular Kategori Surat

Untuk menambah kategori surat baru di masa depan:
1. Tambahkan enum baru pada `LetterCategory` di `prisma/schema.prisma`.
2. Daftarkan konfigurasi default kategori pada `LETTER_CATEGORY_REGISTRY` di `src/lib/letters/categories.ts`.
3. Tambahkan validasi payload khusus (bila ada) di `src/lib/letters/schemas.ts`.
4. Tambahkan *case* redaksi dan tata letak tanda tangan pada `buildLetterDocument()` di `src/lib/letters/content.ts` — maka Live Preview, PDF, dan DOCX akan langsung mendukung kategori baru tersebut.
