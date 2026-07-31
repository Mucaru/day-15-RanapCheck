# 🏥 RanapCheck

**Cek ketersediaan kamar rawat inap rumah sakit secara real-time — tanpa perlu telepon satu-satu.**

RanapCheck dibangun untuk menjawab masalah nyata yang sering dialami keluarga pasien di Indonesia: saat butuh kamar rawat inap darurat, mereka harus menelepon satu per satu rumah sakit tanpa tahu mana yang punya kamar kosong. RanapCheck menghimpun data ketersediaan kamar dari banyak rumah sakit sekaligus, lengkap dengan jarak, kelas kamar, dan indikator seberapa "segar" data tersebut.

**[Live Demo →](https://day-15-ranap-check.vercel.app)**

---

## 📸 Screenshot

| Landing Page | Pencarian (List) |
|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Cari List](docs/screenshots/cari-list.png) |

| Pencarian (Peta) | Detail Rumah Sakit |
|---|---|
| ![Cari Map](docs/screenshots/cari-map.png) | ![Detail RS](docs/screenshots/detail-rs.png) |

| Bandingkan Rumah Sakit | SOS Mode |
|---|---|
| ![Bandingkan](docs/screenshots/bandingkan.png) | ![SOS](docs/screenshots/sos.png) |

| Watchlist | Dashboard Admin RS |
|---|---|
| ![Watchlist](docs/screenshots/watchlist.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Approval Superadmin |
|---|
| ![Approval](docs/screenshots/approval.png) |

---

## ✨ Fitur Utama

### 🔍 Pencarian & Filter Cerdas
- Filter berdasarkan lokasi (geolocation), radius, dan tipe/kelas kamar (VIP, Kelas 1–3, BPJS, ICU, Isolasi)
- Toggle antara tampilan list dan peta interaktif (Leaflet + OpenStreetMap)
- Sorting otomatis berdasarkan jarak dari lokasi pengguna

### 🕐 Confidence Badge (Indikator Keandalan Data)
Setiap kamar menampilkan kapan terakhir kali datanya diperbarui. Kalau data belum diperbarui lebih dari 12 jam, muncul peringatan visual — supaya pengguna tahu kapan harus mengonfirmasi ulang lewat telepon, bukan asal percaya pada data yang mungkin sudah usang.

### ⚖️ Perbandingan dengan Smart-Highlight
Pilih 2–5 rumah sakit untuk dibandingkan berdampingan. Sistem otomatis menandai RS dengan harga termurah, kamar terbanyak, dan jarak terdekat — bukan sekadar tabel data mentah.

### 🚨 SOS Mode
Satu tombol besar di landing page yang langsung mencari RS terdekat dengan kamar tersedia (bukan yang penuh), full-screen, dan langsung actionable dengan tombol telepon besar. Dirancang untuk mengurangi *decision fatigue* saat pengguna dalam kondisi panik/darurat.

### 🔔 Watchlist & Notifikasi Otomatis
Pengguna bisa memantau RS tertentu (atau tipe kamar spesifik). Begitu status kamar berubah dari penuh menjadi tersedia, sistem otomatis mengirim email notifikasi — dengan mekanisme cooldown 24 jam untuk mencegah spam.

### 🏥 Dashboard Admin RS
Admin rumah sakit bisa memperbarui ketersediaan kamar secara real-time, menambah tipe kamar baru, dengan validasi ketat (kamar tersedia tidak boleh melebihi total) dan proteksi double-submit untuk mencegah notifikasi massal terkirim akibat kesalahan input.

### ✅ Alur Approval Superadmin
Rumah sakit baru harus melalui proses persetujuan superadmin sebelum tampil ke publik, mencegah data palsu/spam masuk ke sistem. Admin RS tetap bisa mengisi data kamar sambil menunggu approval (*progressive onboarding*), sehingga begitu disetujui, data sudah siap ditampilkan.

---

## 🛠️ Tech Stack

| Kategori | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Database | PostgreSQL (Neon) + Prisma 7 |
| Autentikasi | NextAuth.js v5 (JWT session, credentials provider) |
| UI | Tailwind CSS v4, shadcn/ui (Base UI — preset Maia), lucide-react |
| Peta | Leaflet + react-leaflet + OpenStreetMap |
| Email | Resend |
| Validasi | Zod |
| Notifikasi UI | Sonner (toast) |

---

## 🏗️ Keputusan Arsitektur & Trade-off

Beberapa keputusan teknis yang sengaja diambil, beserta alasan dan konsekuensinya:

- **Haversine distance di JavaScript, bukan raw SQL/PostGIS** — untuk skala data saat ini (puluhan–ratusan RS regional), perhitungan jarak di application layer cukup performant dan lebih maintainable dibanding menambah kompleksitas raw SQL. Migrasi ke PostGIS jadi langkah tepat kalau skala data naik ke level nasional/ribuan RS.
- **JWT session (bukan database session)** — lebih ringan dan scalable untuk beban baca yang tinggi (banyak pengguna publik membuka `/cari` tanpa perlu re-query session ke database tiap request). Trade-off: perubahan role/data user tidak langsung ter-refresh sampai re-login, karena data di-*bake* ke dalam token saat login.
- **Navbar butuh `auth()` di level layout `(main)`** — ini membuat semua halaman dalam grup tersebut (termasuk landing page) menjadi dynamic rendering, bukan static. Trade-off yang diterima sadar: navbar yang akurat menampilkan status login real-time dinilai lebih penting daripada static optimization penuh pada landing page.
- **Progressive Onboarding untuk RS baru** — admin RS yang baru daftar bisa langsung mengisi data kamar sebelum disetujui superadmin (statusnya tetap `PENDING`, tidak tampil ke publik). Ini mempercepat time-to-value begitu RS disetujui.

---

## 🔒 Keamanan

- **Double-layer authorization** di setiap Server Action: pengecekan role di server (bukan hanya redirect di edge/middleware) + pengecekan kepemilikan data (misal admin RS hanya bisa mengubah data RS yang ia kelola — diverifikasi lewat pengujian manual injeksi ID RS lain dan berhasil ditolak sistem).
- **Role dan status kritikal (role user, status approval RS) selalu di-hardcode di server**, tidak pernah dipercaya dari input client, mencegah eskalasi privilese lewat manipulasi form.
- **Unique constraint di level database** (bukan hanya pengecekan aplikasi) untuk mencegah race condition saat pembuatan data (misal duplikasi tipe kamar akibat klik ganda).
- **Rate-limit implisit via cooldown 24 jam** pada notifikasi watchlist untuk mencegah spam email akibat perubahan status kamar yang cepat.
- **Sanitasi nomor telepon** sebelum digunakan pada `tel:` link untuk mencegah karakter tidak valid.
- **Validasi input dengan Zod di semua Server Action yang menerima data form**, dengan pesan error generik ke pengguna (detail teknis/database tidak pernah diekspos ke client).

---

## 🚀 Menjalankan Secara Lokal

### Prasyarat
- Node.js 20+
- Akun [Neon](https://neon.tech) (PostgreSQL gratis)
- Akun [Resend](https://resend.com) (email gratis, untuk fitur notifikasi)

### Setup

```bash
git clone <repo-url>
cd ranapcheck
npm install
```

Buat file `.env` dan `.env.local` di root project:

```bash
DATABASE_URL="postgresql://user:password@host/db?sslmode=require"
AUTH_SECRET="jalankan: npx auth secret"
AUTH_URL="http://localhost:3000"
RESEND_API_KEY="re_xxxxxxxx"
RESEND_FROM_EMAIL="RanapCheck <onboarding@resend.dev>"
```

Sinkronkan schema database dan isi data demo:

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

Jalankan:

```bash
npm run dev
```

### Akun Demo

| Role | Email | Password |
|---|---|---|
| Superadmin | `superadmin@demo.ranapcheck.id` | `demo12345` |
| Admin RS | `admin@demo.ranapcheck.id` | `demo12345` |
| Pengguna | `user@demo.ranapcheck.id` | `demo12345` |

---

## 🔮 Future Improvements

Beberapa hal yang secara sadar berada di luar cakupan MVP ini, dicatat sebagai langkah pengembangan berikutnya:

- **Marker clustering** di peta untuk menangani banyak RS yang berdekatan tanpa saling menumpuk
- **Migrasi ke PostGIS/raw SQL** untuk query radius saat skala data mencapai level nasional
- **`useOptimistic`** untuk update UI instan pada aksi hapus watchlist, tanpa menunggu round-trip server
- **Notifikasi WhatsApp** sebagai kanal tambahan selain email (membutuhkan approval WhatsApp Business API)
- **Geocoding otomatis dari alamat** saat pendaftaran RS baru, menggantikan input lat/lng manual
- **Dark mode**
- **Reminder otomatis ke admin RS** yang datanya belum diperbarui lebih dari X jam

---

## 📁 Struktur Proyek

```
app/
├── (auth)/          # Login, daftar, daftar RS (tanpa navbar)
├── (main)/          # Semua halaman utama (dengan navbar)
├── sos/             # Mode darurat (full-screen, tanpa navbar)
└── api/auth/        # NextAuth route handler

actions/             # Server Actions (data mutation & fetching)
components/          # React components, terorganisir per fitur
lib/                 # Utilitas (db, auth, geo, email)
prisma/              # Schema & seed database
```

---

## 👤 Dibuat oleh

Muhammad Capy Russyon — bagian dari tantangan **150 Days of Web Projects**.

[GitHub](https://github.com/Mucaru) · Day 15/150