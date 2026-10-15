# Status migrasi AR Family Finance

Frontend React + TypeScript + Vite tersedia di frontend/. Aplikasi lama tetap menjadi versi utama di root. Belum ada commit, push, atau deployment frontend baru.

## Yang sudah tersedia

| Fitur | Mode contoh | Adapter akun asli | Verifikasi akun asli |
| --- | --- | --- | --- |
| Login/logout | Tersedia | Terhubung | Pemeriksaan koneksi berhasil; pemilik mengonfirmasi login akun asli berhasil |
| Dashboard dan grafik | Tersedia | Data initialData | Menunggu akun pemilik |
| Transaksi tambah/edit | Tersedia | addTransaction/updateTransaction | Menunggu akun pemilik |
| Akun dan saldo | Tersedia | Seluruh transaksi + saldo awal | Menunggu akun pemilik |
| Tagihan tambah/edit/bayar | Tersedia | saveRoutine/payRoutine | Menunggu akun pemilik |
| Profil dan foto | Tersedia | updateProfile tanpa password | Menunggu akun pemilik |
| Kategori | Tersedia | saveCategory, Admin | Action belum diverifikasi pada deployment aktif |
| Saving/alokasi/transfer | Tersedia | sync/saveSaving/transferSaving | Data/action belum diverifikasi pada deployment aktif |
| Hapus | Tersedia | deleteTransaction/deleteRoutine/deleteCategory/deleteSaving, Admin | Belum ada penghapusan data asli saat pengujian |
| Password | Tidak dimigrasikan | Tidak diaktifkan | Belum tersedia |
| Login persisten | Tidak diaktifkan | Token hanya dalam memori | Login ulang setelah refresh |

## Pemeriksaan yang dilakukan

- TypeScript/Vite build dan lint berhasil.
- 33 test mencakup perhitungan/filter, transaksi, tagihan, Saving, crop foto, parser respons, izin Admin, sesi kedaluwarsa, serta timeout/sinkronisasi setelah simpan/hapus.
- Alur frontend utama diperiksa di browser memakai data contoh.
- Dashboard dan enam halaman fitur diperiksa pada viewport 390×844 tanpa halaman melebar; tabel mempunyai area gulir sendiri.
- Pemilik mengonfirmasi berhasil masuk menggunakan akun asli.
- Endpoint publik merespons versi 1.5.0. Jalur POST/iframe diuji dengan sesi kosong dan menerima penolakan sesi sebagaimana mestinya.
- Tidak ada password bawaan yang dipakai dan tidak ada data asli yang dibuat, diubah, atau dihapus dalam pengujian Codex.

## Batas penting

Code.gs lokal sudah diselaraskan oleh pemilik dengan salinan Apps Script 1.5.0 dan telah dibandingkan identik. Action frontend tersedia dalam kode tersebut. Pengujian penulisan asli tetap belum dilakukan oleh Codex.

Timeout simpan/hapus tidak mengulang penulisan. Jika status tidak pasti atau refresh gagal, pengguna harus memuat ulang data dan memeriksa daftar. Sesi yang ditolak backend membersihkan token/data lokal dan meminta login ulang. Saving yang tidak kompatibel dinonaktifkan tanpa memblokir fitur lain.

## Pekerjaan berikutnya

1. Login akun asli sudah dikonfirmasi berhasil oleh pemilik. Berikutnya verifikasi data yang tampil dan perubahan yang dipilih pemilik.
2. Verifikasi data dashboard/transaksi/saldo dengan Spreadsheet; uji perubahan hanya pada catatan yang sengaja dipilih pemilik.
3. Dapatkan kode Apps Script aktif 1.5.0 agar kontrak data/action dan keamanan backend bisa diperiksa tepat.
4. Tentukan apakah login persisten dan perubahan password perlu dipindahkan setelah aturan sesi/password backend diperbaiki.
5. Setelah verifikasi selesai, siapkan proses publikasi frontend; belum ada izin deployment dalam sesi ini.

## Penyamaan UI lama

Tata letak React kini memakai kembali kelas styles.css lama: sidebar bergrup/ikon/user-chip, topbar/filter, empat KPI, Chart.js 4.4.7 (bar dan doughnut), legenda kategori, saldo akun dan transaksi terakhir, tabel transaksi, halaman akun, dana tagihan/card/tabel, Saving dengan empat KPI/rencana/doughnut, kategori/filter/warna, serta profil dua panel. Form transaksi/tagihan/kategori/Saving/crop memakai dialog modal. Ukuran, jarak, tipografi, warna, dan breakpoint berasal dari stylesheet lama. Koreksi lokal untuk selector Saving lama yang diawali literal backslash-n dan grid span-2 menjaga susunan kartu/rencana.

Sembilan halaman diperiksa di browser pada lebar 390 piksel tanpa body overflow; menu hamburger serta modal tutup/batal diperiksa. Build/lint/33 test berhasil. Screenshot verifikasi memakai data contoh; angka, foto, dan warna kategori mengikuti akun/data yang dipilih. Perubahan password masih belum diaktifkan, login tidak persisten, dan konfirmasi hapus tetap menampilkan dampak sebelum request. Backend dan publikasi tidak diubah saat penyamaan UI.
