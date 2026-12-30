# 1. Arsitektur

## Apa ini
Website portofolio dengan CMS sendiri. Pengunjung membaca konten, admin (hanya Anda) mengubahnya lewat `/admin`.

## Teknologi
| Bagian | Pilihan | Peran |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19 | halaman dan server dalam satu aplikasi |
| Bahasa | TypeScript | tipe data aman |
| Styling | Tailwind CSS | gaya warm editorial |
| Database | PostgreSQL (Neon) | semua konten |
| ORM | Drizzle | query dan skema dalam TypeScript |
| Login | Auth.js v5 + GitHub OAuth | khusus admin |
| File | Cloudflare R2 (API kompatibel S3) | foto dan gambar |
| Validasi | Zod | cek input admin |
| Tes | Vitest | unit test di `tests/unit` |

## Gambaran besar
```mermaid
flowchart LR
  V[Pengunjung] --> P[Halaman publik Next.js]
  P -->|baca, cache 1 jam| DB[(Neon Postgres)]
  P -->|gambar lewat /api/media| G[Route media]
  G --> R2
  A[Admin] --> M[Proxy /admin]
  M --> C[Halaman admin]
  C -->|Server Actions| DB
  C -->|minta URL upload| S[API sign-upload]
  A -->|PUT file langsung| R2[(Cloudflare R2)]
```

## Struktur folder
```
src/
  app/                 halaman dan API (nama folder = URL)
    page.tsx           halaman utama
    projects/[slug]/   detail proyek
    admin/             dashboard, login, profile, statistics, expertise, settings, [entity]
    api/               auth, sign-upload, media, revalidate
  actions/             Server Actions (tulis ke database)
  components/public/   hero, navbar, pencarian, skill filter, galeri gambar, lightbox, kolase cerita proyek, deretan screenshot aplikasi mobile, animasi, AI matcher
  components/admin/    sidebar, uploader, kolom gambar, kolom Markdown, kolom cerita proyek, pengatur fokus gambar, combobox, dialog konfirmasi, pesan status
  components/          markdown-content.tsx (dipakai halaman proyek dan pratinjau admin)
  db/                  schema.ts, index.ts (koneksi), seed.ts
  lib/                 auth, r2, media, content, expertise, stats, features, embeddings, validations,
                       contact, entity-form, system-status, unused-files, project-story, projects, newest-first (urutan tanggal), entity-store dan site-store (baca tulis data, dipakai admin dan MCP)
  config/entities.ts   daftar jenis konten di admin
  proxy.ts             penjaga rute /admin (nama lama di Next.js: middleware)
drizzle/               file migrasi SQL (tidak masuk Git)
mcp/                   server MCP: server.ts (alat), changes.ts (perubahan sebagian), images.ts (unggah gambar), connect.mjs (pasang ke Claude Desktop)
tests/unit/            tes auth, perubahan dan gambar MCP, urutan tanggal, embeddings, validasi, form admin, cerita proyek, gambar tidak terpakai
```

## Konsep Next.js yang dipakai
- **Server Component** (default): berjalan di server, boleh query database langsung.
- **Client Component** (`'use client'`): berjalan di browser, untuk interaksi.
- **Server Action** (`'use server'`): fungsi server yang dipanggil dari komponen browser, tanpa membuat endpoint sendiri.
- **ISR** (`revalidate = 3600`): halaman disimpan sebagai cache dan diperbarui tiap 1 jam, atau langsung saat admin menyimpan (`revalidatePath`).
