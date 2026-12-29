# Undangan Halal Bihalal — Sketchbook Edition

Website undangan digital **Halal Bihalal** bergaya buku sketsa botani (*sketchbook*) interaktif yang dibangun dengan Next.js App Router dan halaman *renderer* HTML/CSS/ES Modules mandiri tanpa ketergantungan jaringan eksternal.

## Fitur Utama

- **4 Lembar Ilustrasi Cat Air (Plate I – IV)**
  - **Plate I — Sampul**: Ilustrasi gerbang botani Syawal (lentera, ketupat, melati & zaitun), sapaan personal nama tamu (`?to=Nama+Tamu`), jadwal, tempat acara, serta hitung mundur *realtime* (Hari · Jam · Menit · Detik).
  - **Plate II — Catatan Silaturahmi**: Narasi sambutan dan makna kebersamaan Halal Bihalal (Bagian 01–04) dalam format *folio timeline*.
  - **Plate III — Rangkaian Acara & Lokasi**: Susunan acara, palet *dress code*, alamat lengkap, tombol langsung ke **Google Maps**, dan tombol **Salin Alamat**.
  - **Plate IV — Konfirmasi Kehadiran**: Form konfirmasi tamu (Nama, Status Kehadiran, Ucapan & Pesan Silaturahmi) beserta buku tamu *live* tersimpan di `localStorage`.
- **Interaksi & Animasi Khas Sketchbook Halal Bihalal**
  - Efek balik halaman 3D (*curled page turn*) dengan kilau tepian keemasan hangat — mendukung klik sudut kertas, tombol navigasi, *swipe* layar sentuh, serta pintasan keyboard (`←` / `→`, `1`–`4`, `M`, `I`, `Esc`).
  - **Kaca Pembesar Optik (Loupe)** berbingkai kuningan (`2.3×`) yang dapat digeser di atas ilustrasi.
  - Atmosfer meja kertas katun dengan siluet lentera Syawal (*fanoos*) berayun lembut, bayangan daun zaitun, dan partikel kilau emas tipis (*mendukung `prefers-reduced-motion`*).
  - **Skala Responsif Otomatis**: Otomatis **100%** di layar desktop (`> 1024px`) dan **85%** di layar tablet/mobile (`<= 1024px`) tanpa perlu atur zoom manual.
- **100% Aset Lokal**: Seluruh ilustrasi cat air, tekstur kertas katun, dan font lokal (`Instrument Serif` & `Newsreader` `.woff2`) tersimpan di proyek.

## Struktur Folder Konten (Mudah Diedit)

Untuk mengubah kata-kata, jadwal, alamat, atau link Google Maps, cukup edit file-file di bawah `public/landing-pages/meng-to-sketchbook/content/`:

```text
public/landing-pages/
├── meng-to-sketchbook.html            # Kerangka HTML utama
└── meng-to-sketchbook/
    ├── styles.css                     # Tampilan, warna, layout & animasi Halal Bihalal
    ├── content/
    │   ├── config.js                  # Header, tanggal, jam, tempat, alamat & link Google Maps
    │   ├── plate-1-sampul.js          # Teks Plate I (Sampul)
    │   ├── plate-2-folio.js           # Teks Plate II (Catatan Silaturahmi)
    │   ├── plate-3-acara.js           # Teks Plate III (Rangkaian Acara & Dress Code)
    │   └── plate-4-konfirmasi.js      # Teks Plate IV (Form Konfirmasi & Ucapan Awal)
    ├── js/
    │   ├── renderers.js               # Template HTML tiap plate
    │   └── sketchbook.js              # Engine interaksi (balik halaman 3D, loupe, tilt, RSVP)
    ├── fonts/                         # Font lokal Instrument Serif & Newsreader (.woff2)
    └── *.jpg                          # Ilustrasi cat air & tekstur kertas katun
```

Komponen host React *lazy-loaded* berada di `effects/meng-to-sketchbook-landing-page/` dan dipasang di `app/page.tsx`.

## Personalisasi Nama Tamu

Tambahkan parameter `?to=` pada URL untuk menampilkan nama tamu secara otomatis di halaman Sampul dan form Konfirmasi:

```text
https://domain-anda.com/?to=Bpk.+Dimas+%26+Keluarga
```

## Setup Database RSVP di Vercel (Upstash Redis — Gratis)

Agar konfirmasi kehadiran & ucapan dari setiap perwakilan keluarga tersimpan bersama dan bisa dilihat semua tamu secara *live*:

1. Buka proyek Anda di **Vercel Dashboard** → tab **Storage** → klik **Create Database** → pilih **Upstash Redis** (paket gratis / *Free Tier*).
2. Hubungkan database tersebut ke proyek Vercel Anda (**Connect Project**) — Vercel otomatis mengisi environment variables `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN`.
3. Lakukan **Redeploy** satu kali. Endpoint `/api/rsvp` akan otomatis aktif dan indikator **Live** akan muncul pada daftar konfirmasi di Plate IV.

> Tanpa environment variable (misalnya saat mencoba secara lokal), form RSVP tetap berjalan mulus menggunakan *fallback* `localStorage`. Lihat `.env.example` untuk pengujian lokal dengan Upstash Redis.

## Menjalankan Secara Lokal

Proyek ini menggunakan **Bun** dan **Next.js 16**.

```bash
# Install dependensi
bun install

# Jalankan server pengembangan
bun run dev
```

Buka `http://localhost:3000` di browser.

### Build Produksi & Pemeriksaan

```bash
bunx tsc --noEmit
bun run lint
bun run build
bun run start
```

## Teknologi

- [Next.js 16](https://nextjs.org/) (App Router + Turbopack)
- React 19 & TypeScript
- Tailwind CSS 4
- Vanilla HTML5, CSS3 3D Transforms & Native ES Modules
- Local Fonts (`Instrument Serif` & `Newsreader`)
