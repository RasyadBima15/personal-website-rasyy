# 3. Alur Fitur

## Halaman utama (`src/app/page.tsx`)
1. Server mengambil semua tabel sekaligus (`Promise.all`), hanya yang `is_published`.
2. Relasi skill digabung di JavaScript menjadi `skillIds`.
3. Data diteruskan ke `Hero`, `SkillFilter`, dan `SemanticSearch` (kalau AI Matcher aktif).
4. Kalau database gagal, halaman tetap terbit tetapi kontennya kosong. Cek log kalau halaman tiba-tiba kosong.

Urutan isi: hero, kartu statistik, Expertise, Projects, Experience, Certifications, Education (termasuk Research), Honors & Awards, lalu bahasa dan organisasi.

### Tampilan
- **Navbar** (`site-nav.tsx`): tautan ke tiap seksi, menandai seksi yang sedang dibuka. Di bawah lebar `lg` menjadi menu hamburger. Expertise disembunyikan kalau tidak ada kartu. Di layar 1024 px ruangnya hampir penuh, jadi cek lagi kalau menunya bertambah (misalnya AI Matcher diaktifkan).
- **Hero** (`hero.tsx`): foto di tengah, "Hey, there" di belakang kepala, bagian bawah foto memudar. Pakai foto PNG transparan. Bahu yang terpotong di file akan terlihat lurus. Tanpa foto, areanya kosong.
- **Footer** (`layout.tsx`): nama, Email, GitHub, LinkedIn, CV. Navbar dan footer disembunyikan di `/admin`.
- **Animasi**: teks hero pakai CSS (`globals.css`), elemen ber-`data-reveal` muncul saat digulir (`reveal-on-scroll.tsx`). Animasi mati kalau perangkat meminta *reduced motion*.

## Yang bisa diatur dari admin
| Halaman | Isi |
|---|---|
| `/admin` | status database dan R2, jumlah draft, tombol "Clean up" |
| `/admin/profile` | foto, nama (juga di navbar dan footer), headline, subheadline, status ketersediaan |
| `/admin/statistics` | kartu angka di bawah hero (angka, label, keterangan; maksimal 4) |
| `/admin/expertise` | judul, pengantar, kartu (tambah, hapus, urutkan, maksimal 8) |
| `/admin/settings` | saklar AI Matcher, link CV (PDF), GitHub, LinkedIn. Link wajib `https`, kosong berarti disembunyikan. Juga email, serta judul dan deskripsi situs untuk tab browser, Google, dan pratinjau link |
| `/admin/[entity]` | proyek, pengalaman, skill, sertifikasi, dan data lain |

Gambar di form `/admin/[entity]`: sertifikasi 1 gambar; proyek punya tempat sendiri untuk tiap jenis gambar (lihat Detail proyek); pengalaman, penghargaan, dan organisasi sampai 5 gambar (bisa digeser urutannya dan dihapus). Di halaman publik tampil sebagai gambar yang bisa diperbesar (`image-gallery.tsx`): besar untuk sertifikasi dan penghargaan, kecil untuk pengalaman dan organisasi. Kartu yang gambarnya besar menampilkan satu gambar dulu, dengan tombol panah kalau gambarnya lebih dari satu.

Pengalaman, sertifikasi, penghargaan, dan organisasi diurutkan otomatis dari yang terbaru (`lib/newest-first.ts`). Yang belum punya tanggal selesai dianggap masih berjalan dan tampil paling atas. Jenis data lain diatur dengan tombol panah di tabel `/admin/[entity]`. Urutan di admin sama dengan di halaman publik.

Pemilih skill di form (`relational-combobox.tsx`) mencari berdasarkan nama atau kategori.

Centang **Published** dilepas berarti draft: data tersimpan tetapi tidak tampil di halaman publik, dan halaman detail proyeknya tidak bisa dibuka.

Expertise, Statistics, serta email dan teks SEO disimpan di tabel `site_content`. Sebelum pernah disimpan, yang tampil isi bawaan di `lib/expertise.ts`, `lib/stats.ts`, dan `lib/contact.ts`.

## Detail proyek (`/projects/[slug]`)
`generateStaticParams` membuat daftar halaman saat build. Markdown dibersihkan dengan `rehype-sanitize` sebelum ditampilkan. Tabel Markdown belum didukung, jadi pakai daftar.

Urutan halaman: ringkasan dan fakta singkat, The Problem, What I Built, Impact, How It Works, What I Learned. Di proyek riset (`researchTitle` terisi), The Problem berjudul "Why This Research", dan Impact diganti Scope, Method, dan Findings. Bagian yang kosong tidak ditampilkan. Bagian awal ditulis untuk pembaca umum, dan tombol "Jump to technical details" langsung menuju How It Works.

**Gambar** (`story-collage.tsx`): di layar lebar, cerita ada di kiri dan gambar di kanan, tetap terlihat saat teks digulir. Di layar kecil urutannya gambar utama, teks, lalu gambar lain.
- Main Screen tampil paling besar. Kalau kosong, dipakai Cover.
- Key Features yang mendatar tampil berpasangan dan dipotong. Bagian yang terlihat dipilih di admin dengan ikon crop. Gambar tanpa pasangan tampil utuh.
- Gambar tegak, seperti layar HP, selalu tampil utuh, dua per baris.
- Result dan Architecture Diagram selalu tampil utuh.
- Kartu di halaman utama memakai Cover, atau Main Screen kalau Cover kosong.

**Aplikasi mobile** (`screenshot-row.tsx`): kalau **Mobile app: show screenshots in a row** dicentang di form proyek, gambar pindah ke bagian "Screenshots", setelah Impact dan sebelum How It Works.
- Di layar lebar, teks tampil dua kolom: The Problem dan Impact di kiri, What I Built di kanan.
- Isi deretan: Main Screen (atau Cover kalau kosong), Key Features, lalu Result. Gambar tidak dipotong. Gambar tegak tingginya sama.
- Di HP deretannya digeser dengan jari. Di layar lebar ada tombol panah kalau gambarnya tidak muat.
- Key Features bisa sampai 8 gambar. Kalau centangnya dilepas, gambar harus dikurangi menjadi 3 sebelum bisa disimpan.
- Tautan "See screenshots" muncul di sebelah "Jump to technical details".

Sebelum `db:push` menambah kolom `story`, halaman publik tetap berjalan tanpa cerita (`lib/projects.ts`).

## Login admin
1. `proxy.ts` menjaga `/admin/*`. Belum login akan diarahkan ke `/admin/login`.
2. GitHub OAuth. Callback `signIn` di `lib/auth.ts` hanya menerima username, ID, atau email yang cocok dengan `ADMIN_GITHUB_ID` / `ADMIN_EMAIL`.
3. Setiap Server Action memeriksa lagi lewat `authenticatedAction`. Ini penting karena Server Action bisa dipanggil langsung tanpa lewat halaman.

Pemeriksaan di langkah 3 mencocokkan email atau `session.user.id`. ID sesi belum tentu sama dengan ID atau username GitHub, jadi pastikan `ADMIN_EMAIL` sama dengan email akun GitHub Anda.

## Menyimpan konten
```mermaid
sequenceDiagram
  participant F as Form admin
  participant A as Server Action
  participant D as Database
  F->>A: saveEntityAction(type, data)
  A->>A: cek sesi, validasi Zod
  A->>A: buat embedding
  A->>D: insert atau update
  A->>D: hapus lalu isi ulang relasi
  A->>A: revalidatePath
```
Semua jenis konten memakai `saveEntityAction` dan `deleteEntityAction` di `actions/entities.ts`, yang meneruskan ke `lib/entity-store.ts`. Pengaturan situs lewat `lib/site-store.ts`. Urutan disimpan lewat `reorderEntitiesAction`.

Sebelum dikirim, form diperiksa dulu di browser (`lib/entity-form.ts`) dengan skema Zod yang sama. Alasannya, versi produksi Next.js menyembunyikan isi pesan error dari Server Action. Server tetap memeriksa ulang.

Kalau data sudah berubah sejak form dibuka, misalnya di tab lain, admin menolak menyimpan dan meminta halaman dimuat ulang (`isEntityCurrentAction`).

Konfirmasi hapus dan peringatan perubahan yang belum disimpan memakai `useConfirm` (`components/admin/confirm-dialog.tsx`). Peringatan saat menutup tab memakai kotak bawaan browser, yang tidak bisa diubah tampilannya.

## Upload gambar
1. `FileUploader` meminta URL ke `/api/admin/assets/sign-upload` (hanya admin).
2. Server membuat presigned URL (berlaku 5 menit) lewat `lib/r2.ts`.
3. Browser mengirim file langsung ke R2, tidak lewat server.
4. Alamat `/api/media/...` disimpan saat Anda menekan Save.

Jenis file: WEBP, PNG, JPG, SVG, maksimal 5 MB (`MAX_UPLOAD_MB` di `lib/media.ts`). Ukuran file ikut ditandatangani di presigned URL, jadi batasnya berlaku di server juga.

### Menampilkan gambar
Gambar disajikan lewat website sendiri di `/api/media/uploads/...`, yang mengambil file dari R2 di sisi server. Alasannya, `r2.dev` tidak bisa dijangkau dari sebagian jaringan. URL lama `r2.dev` di database diubah saat ditampilkan (`lib/media.ts`), jadi tidak perlu upload ulang.

Saat gambar diganti atau datanya dihapus, file lama di R2 ikut dihapus (profil, proyek, sertifikat, pengalaman, penghargaan, organisasi). URL di luar R2 tidak disentuh.

### Membersihkan gambar yang tidak dipakai
Gambar yang diunggah tetapi batal disimpan tertinggal di R2. Kartu Storage di dashboard menghitungnya, dan tombol "Clean up" menghapusnya secara permanen. Sebuah file dianggap tidak dipakai kalau namanya tidak ada di data tersimpan mana pun (termasuk link di dalam Markdown) dan umurnya lebih dari 24 jam. Gambar yang hanya dipakai di luar website ini juga dianggap tidak dipakai.

## Mengubah isi lewat Claude (MCP)
`mcp/server.ts` dijalankan oleh Claude Desktop di komputer ini dan menulis langsung ke database dengan `.env` proyek. Website tidak perlu menyala. Cara memasangnya ada di [setup](04-setup-operasional.md).

| Alat | Fungsi |
|---|---|
| `list_entries` | daftar isi, dengan status Published atau Draft |
| `get_entry` | baca satu data atau pengaturan, beserta kolom yang bisa diubah |
| `save_entry` | ubah sebagian kolom atau buat data baru |
| `list_images` | daftar gambar di folder `images-to-upload/` |
| `add_image` | unggah satu gambar ke proyek, sertifikasi, pengalaman, penghargaan, atau organisasi |

- `save_entry` tanpa `confirm` hanya menampilkan teks lama dan baru. Data baru ditulis setelah dipanggil lagi dengan `confirm: true`.
- Validasinya sama dengan form admin, dan penyimpanan ditolak kalau data sudah berubah sejak pratinjau.
- Data baru menjadi Draft. Hapus data hanya bisa lewat admin.
- **Gambar:** taruh file PNG, JPG, atau WEBP (maksimal 5 MB) di `images-to-upload/`, boleh dalam subfolder. Folder ini tidak masuk Git, dan file di luarnya ditolak. SVG dan foto profil tetap lewat admin.
- `add_image` tanpa `confirm` hanya menampilkan gambar dan tempatnya. Setelah dikonfirmasi, gambar diunggah ke R2. Gambar lama yang diganti ikut dihapus dari R2.
- Data kamera di foto, termasuk lokasi, dibuang sebelum diunggah (`mcp/images.ts`).
- Kalau `SITE_URL` dan `REVALIDATE_SECRET` diisi, website online langsung disegarkan lewat `/api/revalidate`. Kalau tidak, perubahan tampil paling lambat 1 jam.

## Daftar proyek di halaman utama
Hanya 4 proyek pertama yang tampil (`PROJECT_LIMIT` di `skill-filter.tsx`), sesuai urutan di admin. Sisanya dibuka lewat tombol "More projects". Saat pengunjung mencari, semua proyek yang cocok langsung tampil.

## Poin pengalaman di halaman utama
Tiap pengalaman menampilkan 3 poin pertama (`LIMIT` di `highlight-list.tsx`). Sisanya dibuka lewat tombol "Show more". Saat pengunjung mencari, semua poin langsung tampil supaya kata yang cocok tidak tersembunyi. Tag skill di kartu tetap dibatasi 4, dan skill lainnya tetap ikut dicari.

## Research di halaman utama
Proyek yang judul riset resminya diisi (`researchTitle`) tampil juga di Research, di bawah Education (`research-list.tsx`). Isinya keterangan, judul resmi, pertanyaan, batasan (Scope), metode, temuan (Findings), dan tombol ke halaman proyek. Urutannya mengikuti urutan proyek di admin. Kosongkan judulnya untuk menyembunyikan.

## Halaman loading
`pipeline-loader.tsx` dipakai di halaman utama, halaman detail proyek, dan `/admin`: titik oranye melompat dari data ke model ke answer. Animasinya hanya CSS (`globals.css`), baru muncul setelah 0,2 detik, dan diam kalau perangkat meminta *reduced motion*. `loading-scroll.tsx` menjaga posisi gulir: `ScrollToTop` di halaman loading menggulir ke paling atas, dan `ScrollToHash` di halaman utama menggulir ke bagian di alamat (misalnya `/#projects`) setelah halamannya ada.

## Filter skill
`skill-filter.tsx` menyaring proyek, pengalaman, dan sertifikasi di browser berdasarkan `skillIds`.

Kotak "Search my work" (`work-search-input.tsx`) menerima beberapa skill sekaligus sebagai tag, ditambah tag cepat (LLM, RAG, FastAPI, PostgreSQL). Cocok dengan **salah satu** tag sudah cukup. Kalau tidak ada yang cocok, muncul keterangan kosong dan tombol "Clear search".

## AI Job Matcher
**Saklar:** `/admin/settings` (default nonaktif). Saat nonaktif, seksi dan link menunya disembunyikan. Disimpan di `site_settings.ai_matcher_enabled`, dibaca lewat `lib/features.ts`, ditulis lewat `actions/features.ts`.

Cara kerja **sekarang** (`lib/embeddings.ts`):
1. Teks dipecah jadi kata.
2. Tiap kata di-hash ke salah satu dari 384 posisi vektor.
3. Vektor lowongan dibandingkan dengan vektor proyek memakai cosine similarity.

Ini pencocokan kata, **bukan** pemahaman makna. Model `all-MiniLM-L6-v2` belum dipasang.
