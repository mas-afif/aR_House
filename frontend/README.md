# AR Family Finance — frontend modern

React + TypeScript + Vite. Folder ini berisi frontend baru yang dijalankan terpisah dari aplikasi lama di root. Backend tetap Google Apps Script dan Google Sheets, sesuai pilihan pemilik. Belum menggantikan aplikasi utama dan belum dipublikasikan.

Lihat [MIGRATION_STATUS.md](./MIGRATION_STATUS.md) untuk status fitur, pengujian, dan pekerjaan yang belum selesai.

## Menjalankan

Gunakan Node.js 22.18+ atau versi terbaru yang kompatibel. Dari repository:

```sh
cd frontend
npm ci
npm run dev
```

Buka alamat yang ditampilkan Vite (biasanya http://127.0.0.1:5173/). Jangan membuka index.html melalui file:// karena React/TypeScript perlu diproses Vite.

| Perintah | Fungsi |
| --- | --- |
| npm run dev | Server pengembangan lokal |
| npm run typecheck | Memeriksa tipe TypeScript |
| npm run build | Memeriksa tipe dan membuat dist/ |
| npm run preview | Server lokal untuk hasil build |
| npm run lint | Memeriksa aturan kode |
| npm test | Pengujian domain, parser, payload, dan sinkronisasi |

## Struktur

- src/components/: tampilan, formulir, grafik, dan navigasi React.
- src/domain/: tipe data, perhitungan saldo, tagihan, Saving, dan validasi.
- src/services/: konfigurasi endpoint, bridge iframe, adapter data, payload, serta sinkronisasi.
- src/data/demo.ts: transaksi contoh; metadata contoh berada di financeService.ts.
- src/main.tsx: titik masuk React. styles.css lama masih digunakan sebagai gaya dasar.

## Mode contoh dan akun asli

Masuk dengan data contoh tidak menghubungi backend. Perubahan dan foto hanya berada dalam memori, hilang saat logout/refresh. Akun asli mengirim login ke endpoint di src/services/config.ts yang dipilih pemilik. Token tidak disimpan ke disk/localStorage; refresh memerlukan login ulang. Login/logout membuat/mencabut sesi backend.

Tombol Simpan dan konfirmasi Hapus pada akun asli mengirim perubahan ke Spreadsheet. Aksi Admin juga dibatasi di layanan frontend; backend tetap wajib memeriksa token/peran. Setelah perubahan, data dimuat ulang. Timeout tidak mengulang penulisan otomatis. Saving hanya diaktifkan bila respons backend kompatibel dan memakai angka target/progres dari server.

Foto JPEG/PNG/WebP maksimal 8 MB dan 40 megapiksel diproses di browser. Hasil crop 224×224 dikompres sebagai JPEG maksimal 47.000 karakter. Foto akun asli dikirim setelah Simpan profil; password/role tidak ikut dikirim.

## Catatan kompatibilitas

Backend aktif dan Code.gs lokal kini sama-sama 1.5.0; salinan lokal sudah dibandingkan identik dengan kode yang dikirim pemilik. Kategori dan Saving sudah mempunyai adapter mengikuti frontend lama, tetapi belum diuji memakai akun asli. Jangan mengganti backend aktif dengan versi lokal. Backend belum diedit/deploy selama migrasi ini.

Perhitungan demo mengikuti ringkasan lama: transfer dan prive tidak masuk pemasukan/pengeluaran, tetapi prive mengurangi saldo asal. Target Saving demo menggunakan max(0, pemasukan HOUSE − pengeluaran HOUSE); tagihan belum dibayar belum dicadangkan. Angka Saving asli berasal dari backend.

## Tampilan

UI React mengikuti aplikasi lama menggunakan styles.css yang sama. Dashboard mempunyai empat KPI, grafik bar dan donat dengan Chart.js 4.4.7, saldo akun, dan transaksi terakhir. Menu bergrup, tabel, modal, kartu tagihan/Saving, serta profil mengikuti struktur lama. Untuk membandingkan angka dan warna kategori, gunakan akun serta bulan/tahun yang sama. Mode contoh tetap dapat dibuka melalui bagian Mode contoh & pemeriksaan koneksi pada login.
