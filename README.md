# Personal Website Rasyy

Website portofolio pribadi Rasyad Bimasatya, lengkap dengan CMS sendiri untuk mengelola isinya tanpa mengubah kode.

## Fitur

**Halaman publik**
- Hero dengan foto, status ketersediaan, tautan sosial, dan CV (PDF)
- Expertise, Projects, Experience, Certifications, Education, serta penghargaan, bahasa, dan organisasi
- Pencarian karya berdasarkan beberapa skill sekaligus
- Halaman detail tiap proyek yang bercerita untuk pembaca umum (masalah, solusi, dampak), dilanjutkan bagian teknis
- Responsif, dengan animasi yang menghormati pengaturan *reduced motion*

**Panel admin** (`/admin`)
- Login dengan GitHub, khusus pemilik
- Tambah, ubah, hapus, urutkan, dan simpan sebagai draft: proyek, pengalaman, skill, sertifikasi, dan data lainnya
- Cerita proyek, tanda repositori privat, dan gambar dengan caption serta titik fokus
- Pratinjau Markdown untuk detail teknis proyek
- Mengatur foto dan teks hero, kartu statistik, kartu Expertise, tautan CV, GitHub, dan LinkedIn, email, serta judul dan deskripsi untuk Google
- Upload gambar ke Cloudflare R2, termasuk galeri sertifikat, pengalaman, penghargaan, dan organisasi
- Dashboard dengan status database, pemakaian R2, jumlah draft, dan pembersihan gambar yang tidak dipakai
- Server MCP lokal untuk membaca dan mengubah isi website, termasuk mengunggah gambar, lewat Claude Desktop
- Saklar untuk AI Job Matcher

> AI Job Matcher saat ini nonaktif secara default. Pencocokannya masih berbasis kata (hashing), belum memakai model embedding.

## Teknologi

| Bagian | Pilihan |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Tampilan | Tailwind CSS |
| Database | PostgreSQL (Neon), Drizzle ORM |
| Autentikasi | Auth.js v5 dengan GitHub OAuth |
| Penyimpanan file | Cloudflare R2 |
| Validasi dan tes | Zod, Vitest |

## Menjalankan di lokal

Butuh Node.js 22.12 ke atas, database PostgreSQL, GitHub OAuth App, dan bucket Cloudflare R2.

```bash
git clone https://github.com/RasyadBima15/personal-website-rasyy.git
cd personal-website-rasyy
npm install
cp .env.example .env      # lalu isi nilainya
npm run db:push           # buat tabel
npm run db:seed           # data awal, hanya untuk database kosong
npm run dev
```

Buka `http://localhost:3000`, dan `http://localhost:3000/admin` untuk panel admin.

Callback GitHub OAuth untuk lokal: `http://localhost:3000/api/auth/callback/github`

Di PowerShell, pakai `npm.cmd` dan `Copy-Item .env.example .env`.

> **Peringatan:** `db:seed` membersihkan data lama. Jangan dijalankan setelah Anda mengisi konten lewat admin.

## Variabel environment

| Variabel | Fungsi |
|---|---|
| `DATABASE_URL` | koneksi PostgreSQL |
| `AUTH_SECRET` | rahasia sesi, buat dengan `npx auth secret` |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | GitHub OAuth App |
| `ADMIN_GITHUB_ID`, `ADMIN_EMAIL` | akun yang boleh masuk admin |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` | akses bucket R2 |
| `NEXT_PUBLIC_R2_PUBLIC_URL` | URL publik bucket |
| `SITE_URL`, `REVALIDATE_SECRET` | opsional, menyegarkan website online setelah disimpan lewat MCP |

Daftar lengkap ada di `.env.example`. Jangan pernah commit file `.env`.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | mode pengembangan |
| `npm run build` lalu `npm start` | mode produksi |
| `npm test` | unit test |
| `npm run lint` | cek kode |
| `npm run db:push` | terapkan skema ke database |

## Struktur folder

```
src/
  app/          halaman dan API
  actions/      Server Actions
  components/   komponen publik dan admin
  db/           skema, koneksi, seed
  lib/          auth, R2, validasi, utilitas
mcp/            server MCP untuk Claude Desktop
tests/unit/     unit test
docs/panduan/   dokumentasi teknis
```

## Dokumentasi

- [Arsitektur](docs/panduan/01-arsitektur.md)
- [Skema database](docs/panduan/02-database.md)
- [Alur fitur](docs/panduan/03-alur-fitur.md)
- [Setup dan deploy](docs/panduan/04-setup-operasional.md)
- [Masalah yang diketahui](docs/panduan/05-masalah-diketahui.md)
- [Panduan belajar](docs/panduan/06-panduan-belajar.md)
