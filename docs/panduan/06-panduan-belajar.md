# 6. Panduan Belajar

## Urutan membaca kode
1. `src/db/schema.ts`: bentuk datanya
2. `src/db/index.ts`: cara terhubung
3. `src/app/page.tsx`: data dibaca lalu ditampilkan
4. `src/components/public/`: interaksi di browser
5. `src/lib/validations.ts` dan `src/actions/entities.ts`: data ditulis
6. `src/lib/auth.ts`, `auth.config.ts`, `middleware.ts`: keamanan
7. `src/lib/r2.ts` dan `components/admin/file-uploader.tsx`: upload
8. `src/lib/embeddings.ts`: pencocokan

## Latihan bertahap
1. Ubah teks di `hero.tsx` dan lihat hasilnya langsung.
2. Ubah kartu lewat `/admin/statistics` dan `/admin/expertise`, lalu lacak Server Action-nya.
3. Tambah proyek lewat admin, lalu lacak `saveProjectAction`.
4. Tambah satu kolom (misal `videoUrl` di `projects`): schema, `db:push`, validasi, action, form, tampilan.
5. Tulis satu unit test di `tests/unit`.
6. Ganti pseudo-embedding dengan model asli. Ini latihan AI yang paling relevan untuk portofolio.

## Cek pemahaman
Coba jawab tanpa membuka dokumen:
- Kenapa middleware saja tidak cukup untuk melindungi Server Action?
- Kenapa file di-upload langsung ke R2?
- Apa beda pencocokan hash kata dengan embedding dari model?
- Apa yang terjadi pada relasi kalau sebuah skill dihapus?

## Istilah singkat
| Istilah | Arti |
|---|---|
| ORM | menulis query lewat kode, bukan SQL mentah |
| Junction table | tabel penghubung relasi many-to-many |
| Slug | bagian URL yang mudah dibaca |
| Presigned URL | izin upload sementara |
| Embedding | teks yang diubah menjadi vektor angka |
| Cosine similarity | ukuran kemiripan arah dua vektor |
