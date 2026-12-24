# 5. Masalah yang Diketahui

Ditemukan dari membaca kode, belum diuji dengan menjalankan aplikasi. Centang kalau sudah beres.

## Sebaiknya sebelum deploy
- [ ] **AI Matcher belum memakai model AI** (saat ini dinonaktifkan lewat Settings). Masih hash kata. Pasang `all-MiniLM-L6-v2`, lalu buat ulang semua embedding.
- [ ] **Header `X-Edge-Cache: HIT` di `resume.json` ditulis tangan**, bukan hasil pengukuran. Panel telemetri sudah tidak dipasang, file `telemetry-drawer.tsx` bisa dihapus.
- [ ] **Nomor telepon dan email terbuka** di `/api/v1/resume.json`. Pastikan memang mau dipublikasikan.
- [ ] **Proyek draft tetap bisa dibuka** lewat URL langsung, karena halaman detail tidak memeriksa `is_published`.
- [ ] **File upload tetap di folder `staging/`.** Fungsi pemindahan `promoteStagingAsset` tidak pernah dipanggil. Jangan pasang aturan hapus otomatis 24 jam untuk `staging/`, karena gambar yang sedang dipakai akan hilang.
- [ ] **Form tambah/edit di `/admin/[entity]` masih bergaya tema gelap**, kemungkinan sulit dibaca. Belum diuji.
- [ ] **Link repo di data seed** masih mengarah ke `github.com/rasyad`. Periksa di admin.

## Kalau mau pakai Docker
- [ ] `Dockerfile` menyalin folder `public/` yang tidak ada, jadi build kemungkinan gagal.
- [ ] Tidak ada `.dockerignore`, sehingga `.env` bisa ikut masuk ke image.
- [ ] Service `app` di compose belum punya variabel auth dan R2, dan tidak membuat tabel otomatis.

## Perbaikan berikutnya
- [ ] Simpan relasi belum dalam transaksi. Kalau gagal di tengah, relasi bisa hilang. Driver `neon-http` juga terbatas untuk transaksi interaktif.
- [ ] Gambar lama di R2 dihapus sebelum update database berhasil.
- [ ] Angka di halaman depan (3.97, 4+, 84%, 1,200+) ditulis di `page.tsx`, tidak bisa diubah dari CMS.
- [ ] `ADMIN_DEV_BYPASS_SECRET` biarkan kosong kalau tidak dipakai.
