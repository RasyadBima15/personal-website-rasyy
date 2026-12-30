# 2. Database

Sumber kebenaran: `src/db/schema.ts`. PostgreSQL, 14 tabel: 10 tabel isi dan 4 tabel penghubung.

## Koneksi (`src/db/index.ts`)
- `DATABASE_URL` mengandung `neon.tech`: pakai driver HTTP Neon.
- Selain itu: pakai `postgres-js` (Postgres lokal atau VPS).

## Diagram relasi
```mermaid
erDiagram
  projects ||--o{ project_skills : "punya"
  niche_skills ||--o{ project_skills : "dipakai"
  work_experiences ||--o{ experience_skills : "punya"
  niche_skills ||--o{ experience_skills : "dipakai"
  certifications ||--o{ certification_skills : "punya"
  niche_skills ||--o{ certification_skills : "dipakai"
  projects ||--o{ project_experiences : "terkait"
  work_experiences ||--o{ project_experiences : "terkait"
  education
  honors_awards
  languages
  organizations
  site_settings
  site_content
```

Hanya skill, proyek, pengalaman, dan sertifikasi yang saling berelasi. Tabel lain berdiri sendiri.

## Rincian tabel

Tipe `timestamp` tanpa zona waktu. "PK" = primary key, "FK" = foreign key.

### `projects`
Studi kasus proyek. Tampil di seksi Projects dan halaman `/projects/[slug]`.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `id` | uuid | PK | acak | Pengenal unik |
| `title` | varchar(200) | wajib |  | Judul proyek |
| `slug` | varchar(200) | wajib, unik |  | Bagian URL halaman detail |
| `tagline` | varchar(300) | wajib |  | Ringkasan satu kalimat |
| `deep_dive_markdown` | text | wajib |  | Bagian "How It Works" dalam Markdown |
| `architecture_image_url` | varchar(500) | opsional |  | Gambar **Cover** (`/api/media/...`). Namanya peninggalan versi lama; diagram arsitektur ada di `story.architecture` |
| `story` | jsonb | wajib | `{}` | Cerita proyek, lihat bentuknya di bawah tabel |
| `repo_url` | varchar(500) | opsional |  | Link repositori. Kosong berarti privat, tampil sebagai "Private code" |
| `demo_url` | varchar(500) | opsional |  | Link demo |
| `embedding` | jsonb (array angka) | opsional |  | Vektor 384 dimensi untuk AI Matcher, dibuat otomatis saat disimpan |
| `is_featured` | boolean | wajib | `false` | Penanda proyek unggulan di halaman detail |
| `completion_date` | date | opsional |  | Tanggal selesai |
| `display_order` | integer | wajib | `0` | Urutan tampil, kecil lebih dulu |
| `is_published` | boolean | wajib | `true` | Tampil di halaman publik atau tidak |
| `created_at` | timestamp | wajib | `now()` | Waktu dibuat |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah (diisi oleh Server Action) |

Isi `story` (diatur di `lib/project-story.ts`, semuanya opsional):

| Isian | Batas | Fungsi |
|---|---|---|
| `role`, `team` | 100 karakter | Fakta singkat |
| `year` | 20 karakter | Tahun. Kalau kosong, dipakai tahun dari `completion_date` |
| `privateReason` | 160 karakter | Alasan kode privat |
| `problem`, `solution` | 1.500 karakter | "The Problem" (di proyek riset: "Why This Research") dan "What I Built". Setiap baris di `solution` tampil sebagai satu poin |
| `impact`, `learned` | 8 poin, 300 karakter per poin | "Impact" (tidak tampil di proyek riset) dan "What I Learned" |
| `researchTitle` | 300 karakter | Judul resmi paper atau skripsi. Kalau diisi, proyek tampil di Research |
| `researchContext` | 150 karakter | Keterangan, misalnya "Undergraduate Thesis" dan nama kampus |
| `researchQuestion` | 300 karakter | Pertanyaan riset |
| `researchScope`, `researchMethod`, `researchFinding` | 400 karakter | Batasan, metode, dan temuan. Setiap baris tampil sebagai satu poin di halaman proyek |
| `mainScreen`, `result`, `architecture` | 1 gambar | Gambar utama, bukti hasil, diagram |
| `features` | 3 gambar, atau 8 kalau `isMobileApp` | Gambar fitur |
| `isMobileApp` | ya atau tidak | Menampilkan gambar dalam satu deretan di bawah teks. Bawaannya tidak |

Tiap gambar berisi `url`, `caption` (160 karakter), `width`, `height`, dan `focus` (`x` dan `y` dalam persen, bagian yang tetap terlihat saat dipotong).

### `work_experiences`
Riwayat kerja. Tampil di seksi Experience.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `id` | uuid | PK | acak | Pengenal unik |
| `company` | varchar(150) | wajib |  | Nama perusahaan atau instansi |
| `role` | varchar(150) | wajib |  | Jabatan |
| `employment_type` | varchar(50) | wajib |  | `Full-time`, `Part-time`, `Internship`, `Contract` |
| `location` | varchar(100) | wajib |  | Lokasi |
| `start_date` | date | wajib |  | Tanggal mulai |
| `end_date` | date | opsional |  | Tanggal selesai |
| `is_current` | boolean | wajib | `false` | Masih bekerja di sini |
| `description` | text | wajib |  | Deskripsi peran |
| `highlights` | jsonb (array teks) | wajib | `[]` | Poin pencapaian |
| `image_urls` | jsonb (array teks) | wajib | `[]` | Gambar (`/api/media/...`), maksimal 5 |
| `display_order` | integer | wajib | `0` | Dipakai hanya kalau tanggalnya sama. Urutan tampil mengikuti tanggal terbaru |
| `is_published` | boolean | wajib | `true` | Tampil di halaman publik atau tidak |
| `created_at` | timestamp | wajib | `now()` | Waktu dibuat |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah (diisi oleh Server Action) |

### `niche_skills`
Daftar skill. Dipakai sebagai tag di proyek, pengalaman, sertifikasi, dan untuk pencarian.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `id` | uuid | PK | acak | Pengenal unik |
| `name` | varchar(100) | wajib, unik |  | Nama skill |
| `slug` | varchar(100) | wajib, unik |  | Versi nama untuk URL atau kunci |
| `category` | varchar(50) | wajib |  | `AI & Machine Learning`, `Backend & APIs`, `Data Engineering`, `DevOps & Cloud`, `Languages` |
| `proficiency_level` | varchar(30) | wajib |  | `Expert`, `Proficient`, `Familiar` |
| `embedding` | jsonb (array angka) | opsional |  | Vektor 384 dimensi, dibuat otomatis saat disimpan |
| `display_order` | integer | wajib | `0` | Urutan tampil, kecil lebih dulu |
| `is_published` | boolean | wajib | `true` | Tampil di halaman publik atau tidak |
| `created_at` | timestamp | wajib | `now()` | Waktu dibuat |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah (diisi oleh Server Action) |

### `certifications`
Sertifikat dan lisensi. Tampil di seksi Certifications.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `id` | uuid | PK | acak | Pengenal unik |
| `name` | varchar(200) | wajib |  | Nama sertifikat |
| `issuer` | varchar(150) | wajib |  | Penerbit |
| `issue_date` | date | wajib |  | Tanggal terbit |
| `expiry_date` | date | opsional |  | Tanggal kedaluwarsa |
| `credential_id` | varchar(150) | opsional |  | Nomor kredensial |
| `credential_url` | varchar(500) | opsional |  | Link verifikasi |
| `certificate_image_url` | varchar(500) | opsional |  | Gambar sertifikat |
| `display_order` | integer | wajib | `0` | Dipakai hanya kalau tanggalnya sama. Urutan tampil mengikuti tanggal terbaru |
| `is_published` | boolean | wajib | `true` | Tampil di halaman publik atau tidak |
| `created_at` | timestamp | wajib | `now()` | Waktu dibuat |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah (diisi oleh Server Action) |

### `education`
Riwayat pendidikan. Tampil di seksi Education.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `id` | uuid | PK | acak | Pengenal unik |
| `institution` | varchar(200) | wajib |  | Nama kampus atau sekolah |
| `degree` | varchar(150) | wajib |  | Gelar atau jenjang |
| `field_of_study` | varchar(150) | wajib |  | Jurusan |
| `start_date` | date | wajib |  | Tanggal mulai |
| `end_date` | date | opsional |  | Tanggal lulus |
| `gpa` | varchar(20) | opsional |  | IPK, disimpan sebagai teks |
| `activities` | text | opsional |  | Kegiatan selama studi |
| `display_order` | integer | wajib | `0` | Urutan tampil, kecil lebih dulu |
| `is_published` | boolean | wajib | `true` | Tampil di halaman publik atau tidak |
| `created_at` | timestamp | wajib | `now()` | Waktu dibuat |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah (diisi oleh Server Action) |

### `honors_awards`
Penghargaan dan prestasi.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `id` | uuid | PK | acak | Pengenal unik |
| `title` | varchar(200) | wajib |  | Nama penghargaan |
| `issuer` | varchar(150) | wajib |  | Pemberi |
| `date_awarded` | date | wajib |  | Tanggal diterima |
| `description` | text | opsional |  | Keterangan |
| `image_urls` | jsonb (array teks) | wajib | `[]` | Gambar (`/api/media/...`), maksimal 5 |
| `display_order` | integer | wajib | `0` | Dipakai hanya kalau tanggalnya sama. Urutan tampil mengikuti tanggal terbaru |
| `is_published` | boolean | wajib | `true` | Tampil di halaman publik atau tidak |
| `created_at` | timestamp | wajib | `now()` | Waktu dibuat |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah (diisi oleh Server Action) |

### `languages`
Bahasa yang dikuasai.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `id` | uuid | PK | acak | Pengenal unik |
| `language` | varchar(100) | wajib |  | Nama bahasa |
| `proficiency` | varchar(50) | wajib |  | Tingkat, teks bebas (misal `Native`) |
| `display_order` | integer | wajib | `0` | Urutan tampil, kecil lebih dulu |
| `is_published` | boolean | wajib | `true` | Tampil di halaman publik atau tidak |
| `created_at` | timestamp | wajib | `now()` | Waktu dibuat |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah (diisi oleh Server Action) |

### `organizations`
Organisasi dan kegiatan sukarela.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `id` | uuid | PK | acak | Pengenal unik |
| `organization` | varchar(200) | wajib |  | Nama organisasi |
| `role` | varchar(150) | wajib |  | Peran |
| `start_date` | date | wajib |  | Tanggal mulai |
| `end_date` | date | opsional |  | Tanggal selesai |
| `description` | text | opsional |  | Keterangan |
| `image_urls` | jsonb (array teks) | wajib | `[]` | Gambar (`/api/media/...`), maksimal 5 |
| `display_order` | integer | wajib | `0` | Dipakai hanya kalau tanggalnya sama. Urutan tampil mengikuti tanggal terbaru |
| `is_published` | boolean | wajib | `true` | Tampil di halaman publik atau tidak |
| `created_at` | timestamp | wajib | `now()` | Waktu dibuat |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah (diisi oleh Server Action) |

### `site_settings`
Profil hero dan pengaturan situs. **Hanya satu baris**, `id = 'default'`.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `id` | varchar(50) | PK | `default` | Kunci baris tunggal |
| `profile_image_url` | varchar(500) | opsional |  | Foto hero |
| `full_name` | varchar(150) | opsional | `Rasyad Bimasatya` | Nama lengkap |
| `headline` | varchar(200) | opsional | `Backend & AI Engineer` | Jabatan besar di hero |
| `subheadline` | text | opsional |  | Deskripsi di hero |
| `availability_status` | varchar(100) | opsional | `Available for new opportunities` | Teks badge status |
| `ai_matcher_enabled` | boolean | wajib | `false` | Saklar AI Matcher |
| `resume_url` | varchar(500) | opsional | link CV di Drive | Tombol View CV |
| `github_url` | varchar(500) | opsional | profil GitHub | Link GitHub |
| `linkedin_url` | varchar(500) | opsional | profil LinkedIn | Link LinkedIn |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah |

Link yang dikosongkan di admin disimpan `null` dan tidak ditampilkan.

### `site_content`
Teks seksi yang bisa diedit. Satu baris per seksi, yaitu `expertise`, `stats`, dan `contact`.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `key` | varchar(50) | PK |  | Nama seksi |
| `value` | jsonb | wajib |  | Isi seksi |
| `updated_at` | timestamp | wajib | `now()` | Waktu terakhir diubah |

Bentuk `value` untuk `expertise` (diatur di `lib/expertise.ts`):
```json
{ "title": "...", "intro": "...", "cards": [ { "title": "...", "description": "..." } ] }
```
Bentuk `value` untuk `stats` (diatur di `lib/stats.ts`): `{ "cards": [ { "value": "5", "label": "...", "description": "..." } ] }`, maksimal 4 kartu.

Bentuk `value` untuk `contact` (diatur di `lib/contact.ts`): `{ "email": "...", "seoTitle": "...", "seoDescription": "..." }`. Email boleh kosong. Batas `seoTitle` 100 karakter, `seoDescription` 300.

Batas `expertise`: `title` 100 karakter, `intro` 300, maksimal 8 kartu (judul 80, deskripsi 300).

### `project_skills`
Skill yang dipakai sebuah proyek.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `project_id` | uuid | PK, FK ke `projects.id`, wajib |  | Sisi `projects` |
| `skill_id` | uuid | PK, FK ke `niche_skills.id`, wajib |  | Sisi `niche_skills` |

Primary key gabungan (`project_id`, `skill_id`), jadi pasangan yang sama tidak bisa dobel. `ON DELETE CASCADE` di kedua sisi.

### `experience_skills`
Skill yang dipakai di sebuah pekerjaan.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `experience_id` | uuid | PK, FK ke `work_experiences.id`, wajib |  | Sisi `work_experiences` |
| `skill_id` | uuid | PK, FK ke `niche_skills.id`, wajib |  | Sisi `niche_skills` |

Primary key gabungan (`experience_id`, `skill_id`), jadi pasangan yang sama tidak bisa dobel. `ON DELETE CASCADE` di kedua sisi.

### `certification_skills`
Skill yang dibuktikan sebuah sertifikat.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `certification_id` | uuid | PK, FK ke `certifications.id`, wajib |  | Sisi `certifications` |
| `skill_id` | uuid | PK, FK ke `niche_skills.id`, wajib |  | Sisi `niche_skills` |

Primary key gabungan (`certification_id`, `skill_id`), jadi pasangan yang sama tidak bisa dobel. `ON DELETE CASCADE` di kedua sisi.

### `project_experiences`
Proyek yang dikerjakan dalam sebuah pekerjaan. Diisi lewat admin (satu pekerjaan per proyek), ditampilkan di halaman detail proyek.

| Kolom | Tipe | Aturan | Default | Fungsi |
|---|---|---|---|---|
| `project_id` | uuid | PK, FK ke `projects.id`, wajib |  | Sisi `projects` |
| `experience_id` | uuid | PK, FK ke `work_experiences.id`, wajib |  | Sisi `work_experiences` |

Primary key gabungan (`project_id`, `experience_id`), jadi pasangan yang sama tidak bisa dobel. `ON DELETE CASCADE` di kedua sisi.

## Siapa membaca dan menulis
| Tabel | Ditulis dari | Dibaca oleh |
|---|---|---|
| `projects` | `/admin/projects` | halaman utama, detail proyek |
| `work_experiences` | `/admin/experiences` | halaman utama, detail proyek |
| `niche_skills` | `/admin/skills` | halaman utama, detail proyek |
| `certifications` | `/admin/certifications` | halaman utama |
| `education` | `/admin/education` | halaman utama |
| `honors_awards`, `languages`, `organizations` | `/admin/awards`, `/admin/languages`, `/admin/organizations` | halaman utama |
| `site_settings` | `/admin/profile`, `/admin/settings` | halaman utama, navbar, footer |
| `site_content` | `/admin/expertise`, `/admin/statistics`, `/admin/settings` | halaman utama, navbar, footer, metadata |
| `project_skills` | `/admin/projects` | halaman utama, detail proyek |
| `experience_skills`, `certification_skills` | `/admin/experiences`, `/admin/certifications` | halaman utama |
| `project_experiences` | `/admin/projects` | detail proyek |

## Hal yang perlu diingat
- Aturan seperti pilihan `category`, format slug, dan panjang minimal dijaga oleh Zod (`lib/validations.ts`), **bukan** oleh database. Data yang dimasukkan langsung lewat SQL tidak ikut diperiksa.
- Selain primary key dan kolom unik, skema belum menambahkan indeks lain.
- `updated_at` tidak diperbarui otomatis oleh database.

## Mengubah skema
1. Edit `src/db/schema.ts`.
2. Jalankan `npm.cmd run db:push` (langsung menerapkan ke database di `.env`).
3. Sesuaikan `validations.ts`, `actions/`, dan form admin.

Catatan: migrasi di `drizzle/migrations` belum memuat `site_settings` dan `site_content`. Untuk database baru, pakai `db:push`.

## Seed
`npm.cmd run db:seed` mengisi data CV dari `src/db/seed.ts`.
**Peringatan:** seed membersihkan data lama dulu. Kalau dijalankan setelah Anda mengedit lewat admin, hasil editan bisa hilang.
