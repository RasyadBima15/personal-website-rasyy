# 4. Setup dan Operasional

## Menjalankan di lokal (PowerShell)
Butuh Node.js 22.12 ke atas (cek dengan `node -v`).

```powershell
npm.cmd install
Copy-Item .env.example .env   # hanya kalau .env belum ada
npm.cmd run db:push
npm.cmd run db:seed           # hanya untuk database kosong
npm.cmd run dev
```
Buka `http://localhost:3000` dan `http://localhost:3000/admin`.

Setelah menarik kode baru yang mengubah `schema.ts`, jalankan `npm.cmd run db:push` lagi. Versi 24 Desember menambah tabel `site_content` dan beberapa kolom di `site_settings`. Setelah itu ada kolom `image_urls` di `work_experiences`, `honors_awards`, dan `organizations`; sebelum `db:push` dijalankan, halaman admin terkait akan error. Versi 25 Desember menambah kolom `story` di `projects`; sebelum `db:push`, menyimpan proyek akan gagal.

## Variabel `.env`
| Variabel | Dari mana |
|---|---|
| `DATABASE_URL` | dashboard Neon |
| `AUTH_SECRET` | `npx.cmd auth secret` |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | GitHub, Developer Settings, OAuth Apps |
| `ADMIN_GITHUB_ID`, `ADMIN_EMAIL` | akun GitHub Anda |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` | Cloudflare R2 |
| `NEXT_PUBLIC_R2_PUBLIC_URL` | URL publik bucket |
| `SITE_URL`, `REVALIDATE_SECRET` | opsional, untuk MCP setelah website online. Rahasianya dibuat sendiri dan diisi sama di hosting |

Callback OAuth lokal: `http://localhost:3000/api/auth/callback/github`

`.env` sudah diabaikan Git. Jangan dibagikan. Setelah mengubahnya, restart `dev`.

## Perintah
| Perintah | Fungsi |
|---|---|
| `npm.cmd run dev` | mode pengembangan |
| `npm.cmd run build` lalu `npm.cmd start` | uji mode produksi |
| `npm.cmd test` | unit test |
| `npm.cmd run lint` | cek kode |

Jangan menjalankan `build` saat `dev` masih aktif. Pernah membuat tombol tidak bisa diklik karena folder `.next` tertimpa. Solusinya: hentikan server, hapus `.next`, jalankan lagi.

## Memperbarui paket
Cek dengan `npm.cmd audit`. `npm.cmd audit fix` aman dijalankan. Jangan pakai `npm.cmd audit fix --force`: perintah itu bisa menurunkan atau menaikkan versi besar dan merusak website.

Bagian `overrides` di `package.json` memaksa versi aman untuk dua paket bawaan `drizzle-kit` dan `@tailwindcss/typography`. Bagian itu bisa dihapus kalau versi baru keduanya sudah tidak membawa paket lama.

Gambar dari luar hanya diizinkan dari `images.unsplash.com` (`remotePatterns` di `next.config.mjs`). Gambar hasil upload tidak terpengaruh.

## MCP untuk Claude Desktop (opsional)
1. Tutup Claude Desktop sepenuhnya: klik kanan ikonnya di dekat jam, lalu **Quit**. Menutup jendelanya saja tidak cukup.
2. Jalankan `node mcp/connect.mjs` di folder proyek. Skrip ini mencari file setelan Claude, membuat cadangan di folder yang sama, lalu menambahkan `portfolio-admin`. Setelan lain tidak berubah.
3. Buka lagi Claude Desktop.

Jalankan skrip ini lagi kalau folder proyek dipindah. MCP hanya bekerja selama komputer menyala dan Claude Desktop terbuka.

Kalau mau mengisi sendiri, file setelannya ada di salah satu tempat ini:
- `%AppData%\Claude\claude_desktop_config.json`
- `%LocalAppData%\Packages\Claude_...\LocalCache\Roaming\Claude\claude_desktop_config.json` (versi paket Windows)

Tambahkan bagian ini dan sesuaikan alamat foldernya:
```json
{
  "mcpServers": {
    "portfolio-admin": {
      "command": "node",
      "args": [
        "C:\\ALAMAT\\PROYEK\\node_modules\\tsx\\dist\\cli.mjs",
        "C:\\ALAMAT\\PROYEK\\mcp\\server.ts"
      ]
    }
  }
}
```

## Deploy ke Vercel (disarankan)
1. Import repo `RasyadBima15/personal-website-rasyy`.
2. Isi semua environment variable.
3. Tambahkan callback `https://DOMAIN-ANDA/api/auth/callback/github` di GitHub OAuth App.
4. Atur CORS bucket R2: izinkan method `PUT` dari domain Anda (dan `http://localhost:3000`).

## Docker (opsional)
`docker-compose.yml` punya service `db` (Postgres 16) dan `app`.
- Database saja: `docker compose up -d db`
- Image `app` belum siap dipakai, lihat [masalah yang diketahui](05-masalah-diketahui.md).

## Git dan rollback
Rollback fitur memakai Git atau tombol rollback di hosting.
```powershell
git tag v1.0.0
git push origin v1.0.0
```
Rollback kode tidak mengembalikan isi database.
