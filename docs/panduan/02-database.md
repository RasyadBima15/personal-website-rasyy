# 2. Database

Sumber kebenaran: `src/db/schema.ts`.

## Koneksi (`src/db/index.ts`)
- `DATABASE_URL` mengandung `neon.tech`: pakai driver HTTP Neon.
- Selain itu: pakai `postgres-js` (Postgres lokal atau VPS).

## Tabel
| Tabel | Isi |
|---|---|
| `projects` | judul, slug, tagline, studi kasus Markdown, gambar arsitektur, link repo dan demo, embedding |
| `work_experiences` | perusahaan, peran, tanggal, deskripsi, highlights |
| `niche_skills` | nama, kategori, level, embedding |
| `certifications` | penerbit, tanggal, kredensial, gambar |
| `education`, `honors_awards`, `languages`, `organizations` | data profil lain |
| `site_settings` | satu baris (`id = 'default'`): foto, nama, headline, status, saklar `ai_matcher_enabled`, link CV `resume_url`, `github_url`, `linkedin_url` |
| `site_content` | teks section yang bisa diedit, satu baris per section (`expertise`) |

Kolom umum: `is_published` (tampil atau tidak), `display_order` (urutan), `created_at`, `updated_at`.

## Relasi many-to-many
```mermaid
erDiagram
  projects ||--o{ project_skills : ""
  niche_skills ||--o{ project_skills : ""
  work_experiences ||--o{ experience_skills : ""
  niche_skills ||--o{ experience_skills : ""
  certifications ||--o{ certification_skills : ""
  niche_skills ||--o{ certification_skills : ""
  projects ||--o{ project_experiences : ""
  work_experiences ||--o{ project_experiences : ""
```
Tabel penghubung menyimpan pasangan ID. Semuanya `ON DELETE CASCADE`: kalau proyek atau skill dihapus, pasangannya ikut terhapus.

## Mengubah skema
1. Edit `src/db/schema.ts`.
2. Jalankan `npm.cmd run db:push` (langsung menerapkan ke database di `.env`).
3. Sesuaikan `validations.ts`, `actions/`, dan form admin.

Catatan: migrasi di `drizzle/migrations` belum memuat `site_settings`. Untuk database baru, pakai `db:push`.

## Seed
`npm.cmd run db:seed` mengisi data CV dari `src/db/seed.ts`.
**Peringatan:** seed membersihkan data lama dulu. Kalau dijalankan setelah Anda mengedit lewat admin, hasil editan bisa hilang.
