# 5. Masalah yang Diketahui

Ditemukan dari membaca kode, belum diuji dengan menjalankan aplikasi. Centang kalau sudah beres.

## Sebaiknya sebelum deploy
- [ ] **AI Matcher belum memakai model AI** (saat ini dinonaktifkan lewat Settings). Masih hash kata. Pasang `all-MiniLM-L6-v2`, lalu buat ulang semua embedding.
- [ ] Panel telemetri sudah tidak dipasang, file `telemetry-drawer.tsx` bisa dihapus.
- [ ] **Nomor telepon masih ada di riwayat Git** (dulu di `resume.json`, sekarang sudah dihapus). Terlihat kalau repo publik.
- [ ] **File upload tetap di folder `staging/`.** Fungsi pemindahan `promoteStagingAsset` tidak pernah dipanggil. Jangan pasang aturan hapus otomatis 24 jam untuk `staging/`, karena gambar yang sedang dipakai akan hilang.
- [ ] **Data seed** masih memakai link repo `github.com/rasyad` dan foto stok Unsplash sebagai Cover. Ganti lewat admin.

## Kalau mau pakai Docker
- [ ] `Dockerfile` menyalin folder `public/` yang tidak ada, jadi build kemungkinan gagal.
- [ ] Tidak ada `.dockerignore`, sehingga `.env` bisa ikut masuk ke image.
- [ ] Service `app` di compose belum punya variabel auth dan R2, dan tidak membuat tabel otomatis.

## Perbaikan berikutnya
- [ ] Simpan relasi belum dalam transaksi. Kalau gagal di tengah, relasi bisa hilang. Driver `neon-http` juga terbatas untuk transaksi interaktif.
- [ ] Gambar lama di R2 dihapus sebelum update database berhasil.
- [ ] `ADMIN_DEV_BYPASS_SECRET` biarkan kosong kalau tidak dipakai.
