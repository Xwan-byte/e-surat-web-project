# E-Surat HIMAKOM

Aplikasi web fullstack untuk pembuatan, pengelolaan arsip, dan ekspor surat resmi **Himpunan Mahasiswa Rekayasa Sistem Komputer (HIMAKOM)** Universitas AKPRIND Indonesia secara otomatis. Dirancang dengan arsitektur modular dan 100% ramah *serverless* untuk deploy di **Vercel**.

---

## Fitur Utama

- **Dual Dashboard & Autentikasi Berbasis Username**:
  - Login menggunakan **username** & password ter-hash (`bcryptjs`) dengan sesi JWT HTTP-Only (`jose`) dan proteksi rute via `src/proxy.ts` (Next.js 16) serta verifikasi server-side.
  - **Dashboard Sekretaris Umum (`ADMIN`)**: Mengelola arsip surat resmi HIMAKOM, manajemen akun pengguna (tambah, edit, nonaktifkan, reset password, hapus), pengaturan pejabat penandatangan, kop surat, serta **logo aplikasi** (Login & Navbar).
  - **Dashboard Sekretaris Panitia (`PANITIA` / `USER`)**: Mendukung pendaftaran mandiri yang langsung aktif, riwayat & penomoran surat terpisah dari Sekretaris Umum, serta opsi ubah **Kop Surat**, **header sebelum TTD**, dan identitas `Ketua Panitia` / `Sekretaris Panitia`.
- **5 Kategori Surat Resmi**:
  1. **Surat Permohonan Izin Kegiatan** (mendukung rentang tanggal multi-hari & layout TTD sesuai lingkup HIMAKOM/Panitia).
  2. **Surat Permohonan Peminjaman Ruangan** (dilengkapi opsi **lampiran custom** halaman 2 yang dapat diedit).
  3. **Surat Permohonan Peminjaman Barang** (otomatis **2 halaman** — surat utama + lampiran tabel daftar barang).
  4. **Surat Undangan** (sapaan dinamis, perihal dapat diedit, serta opsi **lampiran custom** halaman 2).
  5. **Surat Permohonan Pencairan Dana** (dilengkapi lampiran **Rencana Anggaran Dana / RAB** multi-halaman dengan subtotal seksi, ringkasan pengeluaran, dan pemasukan).
- **Live Preview A4 Real-time**: Pratinjau dokumen A4 dengan font serif formal (Times New Roman / Liberation Serif), tata letak *split-screen* di desktop dan tab toggle di layar mobile.
- **Export PDF, DOCX, dan Excel (.xlsx)**:
  - **PDF A4 Siap Cetak** menggunakan `@react-pdf/renderer` (tanpa Puppeteer/Chromium).
  - **Microsoft Word (.docx)** menggunakan `docx`.
  - **Rekap Excel (`.xlsx`)** menggunakan `exceljs` dengan kolom `No`, `No Surat`, `Perihal`, `Agenda`, dan `Tanggal Buat`.
- **Ringkasan Dashboard & Riwayat Terpisah**:
  - Halaman depan Dashboard menampilkan ringkasan daftar surat (tanpa tombol aksi) beserta tombol export Excel.
  - Halaman **Riwayat** menyediakan pencarian, filter kategori, modal detail preview, edit, hapus dengan konfirmasi, serta unduh ulang PDF/DOCX sesuai lingkup masing-masing akun.
- **Interaksi & Animasi Halus**: Menggunakan `motion` untuk transisi/hover dan `lenis` untuk *smooth scrolling*.

---

## Keamanan Kredensial

Demi keamanan repositori publik, **tidak ada username/password admin produksi atau nomor identitas pribadi (NIM/NIK) yang disimpan di dalam kode maupun README**.

- Atur kredensial admin awal Anda melalui environment variable (`SEED_ADMIN_USERNAME` dan `SEED_ADMIN_PASSWORD`) di file `.env` lokal sebelum menjalankan `npm run db:seed`.
- Setelah login pertama kali, segera sesuaikan data pejabat penandatangan, kop surat, dan logo melalui menu **Pejabat & Logo** di dashboard admin.

---

## Daftar Environment Variables

Salin `.env.example` menjadi `.env` (untuk lokal) dan daftarkan variabel wajib di **Vercel Project Settings → Environment Variables**:

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | URL koneksi PostgreSQL (gunakan *pooled connection string* untuk Neon/Supabase) |
| `DIRECT_URL` | Disarankan | URL koneksi langsung PostgreSQL untuk menjalankan `prisma db push` / `prisma migrate` |
| `AUTH_SECRET` | Ya | String acak minimal 32 karakter untuk signing JWT cookie sesi (`openssl rand -base64 32`) |
| `SEED_ADMIN_USERNAME` | Saat seed | Username akun admin awal (default: `admin`) |
| `SEED_ADMIN_EMAIL` | Opsional | Email opsional akun admin awal saat menjalankan `npm run db:seed` |
| `SEED_ADMIN_PASSWORD` | Saat seed | Password kuat minimal 8 karakter untuk akun admin awal (**wajib diisi saat seed**) |
| `SEED_ADMIN_NAME` | Opsional | Nama tampilan admin saat menjalankan `npm run db:seed` |

---

## Setup Database (Neon / Supabase)

### Opsi 1: Neon PostgreSQL
1. Buat project baru di [neon.tech](https://neon.tech).
2. Pada menu **Connection Details**, salin **Pooled connection** ke `DATABASE_URL` dan **Direct connection** ke `DIRECT_URL`.

### Opsi 2: Supabase PostgreSQL
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **Connect** (atau **Project Settings → Database → Connection String**), pilih **Connection Pooling**:
   - **`DATABASE_URL` (Transaction Pooler, port `6543`)**: tambahkan `?pgbouncer=true` di akhir URL.
   - **`DIRECT_URL` (Session Pooler, port `5432`)**: gunakan host `*.pooler.supabase.com:5432` tanpa `?pgbouncer=true`.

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
   Lengkapi `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, serta `SEED_ADMIN_USERNAME` dan `SEED_ADMIN_PASSWORD` pada file `.env`.

3. **Sinkronkan skema database & isi data awal (seed):**
   ```bash
   npm run db:push
   npm run db:seed
   ```
   Perintah `db:seed` membuat akun admin awal (dari `.env`), 4 data placeholder penandatangan, dan konfigurasi awal Kop Surat.

4. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

---

## Mengganti Logo Aplikasi & Kop Surat

- **Logo Aplikasi (Halaman Login, Register & Navbar):** Dapat langsung diunggah/diganti dari menu **Pejabat & Logo** oleh akun `ADMIN` (disimpan sebagai Data URL di database sehingga kompatibel dengan Vercel).
- **Logo Kop Surat (PDF/DOCX/Preview):** Timpa file berikut di `public/images/` (format PNG, rasio 1:1, minimal `256×256 px`):
  - `public/images/logo-akprind.png` (logo kiri)
  - `public/images/logo-himakom.png` (logo kanan)

---

## Langkah Deploy ke Vercel

1. Push kode ke GitHub / GitLab / Bitbucket.
2. Import repository di [vercel.com/new](https://vercel.com/new) (Framework Preset: **Next.js**, Build Command default: `npm run build`).
3. Tambahkan environment variables di **Settings → Environment Variables**:
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `AUTH_SECRET`
4. Deploy aplikasi, lalu jalankan sinkronisasi skema dan seed satu kali dari lokal menuju database produksi:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
5. Login menggunakan akun admin yang telah dibuat dari `.env` Anda, lalu perbarui nama pejabat penandatangan & kop surat di menu **Pejabat & Logo**.

---

## Arsitektur Modular Kategori Surat

Untuk menambah kategori surat baru:
1. Tambahkan enum pada `LetterCategory` di `prisma/schema.prisma`.
2. Daftarkan konfigurasi default pada `LETTER_CATEGORY_REGISTRY` di `src/lib/letters/categories.ts`.
3. Tambahkan validasi payload (bila ada) di `src/lib/letters/schemas.ts`.
4. Tambahkan *case* redaksi dan tata letak tanda tangan pada `buildLetterDocument()` di `src/lib/letters/content.ts` — maka Live Preview, PDF, dan DOCX akan langsung mendukung kategori baru tersebut.
