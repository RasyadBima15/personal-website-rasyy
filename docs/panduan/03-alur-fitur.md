# 3. Alur Fitur

## Halaman utama (`src/app/page.tsx`)
1. Server mengambil semua tabel sekaligus (`Promise.all`), hanya yang `is_published`.
2. Relasi skill digabung di JavaScript menjadi `skillIds`.
3. Data diteruskan ke `Hero`, `SkillFilter`, dan `SemanticSearch`.
4. Kalau database gagal, halaman tetap terbit tetapi kontennya kosong. Cek log kalau halaman tiba-tiba kosong.

## Detail proyek (`/projects/[slug]`)
`generateStaticParams` membuat daftar halaman saat build. Markdown dibersihkan dengan `rehype-sanitize` sebelum ditampilkan.

## Login admin
1. `middleware.ts` menjaga `/admin/*`. Belum login akan diarahkan ke `/admin/login`.
2. GitHub OAuth. Callback `signIn` di `lib/auth.ts` hanya menerima username, ID, atau email yang cocok dengan `ADMIN_GITHUB_ID` / `ADMIN_EMAIL`.
3. Setiap Server Action memeriksa lagi lewat `authenticatedAction`. Ini penting karena Server Action bisa dipanggil langsung tanpa lewat halaman.

Pemeriksaan di langkah 3 mencocokkan email atau `session.user.id`. ID sesi belum tentu sama dengan ID atau username GitHub, jadi pastikan `ADMIN_EMAIL` sama dengan email akun GitHub Anda.

## Menyimpan konten
```mermaid
sequenceDiagram
  participant F as Form admin
  participant A as Server Action
  participant D as Database
  F->>A: saveProjectAction(data)
  A->>A: cek sesi, validasi Zod
  A->>A: buat embedding
  A->>D: insert atau update
  A->>D: hapus lalu isi ulang relasi
  A->>A: revalidatePath
```
Setiap jenis konten punya pasangan `save...Action` dan `delete...Action` di `actions/entities.ts`.

## Upload gambar
1. `FileUploader` meminta URL ke `/api/admin/assets/sign-upload` (hanya admin).
2. Server membuat presigned URL (berlaku 5 menit) lewat `lib/r2.ts`.
3. Browser mengirim file langsung ke R2, tidak lewat server.
4. URL publik disimpan saat Anda menekan Save.

Jenis file: WEBP, PNG, JPG, SVG, PDF.

### Menampilkan gambar
Gambar disajikan lewat website sendiri di `/api/media/uploads/...`, yang mengambil file dari R2 di sisi server. Alasannya, `r2.dev` tidak bisa dijangkau dari sebagian jaringan. URL lama `r2.dev` di database diubah saat ditampilkan (`lib/media.ts`), jadi tidak perlu upload ulang.

Saat gambar diganti atau datanya dihapus, file lama di R2 ikut dihapus (profil, proyek, sertifikat). URL di luar R2 tidak disentuh.

## Filter skill
`skill-filter.tsx` menyaring proyek, pengalaman, dan sertifikasi di browser berdasarkan `skillIds`.

## AI Job Matcher
**Saklar:** `/admin/settings` (default nonaktif). Saat nonaktif, seksi, link menu, dan baris "Local AI Engine" di panel telemetri disembunyikan. Disimpan di `site_settings.ai_matcher_enabled`, dibaca lewat `lib/features.ts`, ditulis lewat `actions/features.ts`.

Cara kerja **sekarang** (`lib/embeddings.ts`):
1. Teks dipecah jadi kata.
2. Tiap kata di-hash ke salah satu dari 384 posisi vektor.
3. Vektor lowongan dibandingkan dengan vektor proyek memakai cosine similarity.

Ini pencocokan kata, **bukan** pemahaman makna. Model `all-MiniLM-L6-v2` belum dipasang, walaupun paket `@xenova/transformers` sudah ada di `package.json`.

## API resume
`GET /api/v1/resume.json` mengembalikan profil dalam format JSON-LD. Publik tanpa login.
