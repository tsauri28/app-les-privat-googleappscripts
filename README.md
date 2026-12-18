# Ruang Belajar — Manajemen Bimbingan Belajar Privat

Aplikasi web untuk lembaga bimbingan belajar yang menyediakan les privat oleh beberapa guru. Aplikasi berjalan di Google Apps Script dan menyimpan data pada Google Spreadsheet milik lembaga.

## 1. Menu aplikasi

| Menu | Kegunaan |
|---|---|
| **Beranda** | Ringkasan siswa/guru aktif, jadwal 7 hari, sesi selesai, biaya sesi, tunggakan bulan ini, dan grafik 14 hari. |
| **Jadwal Les** | Membuat sesi privat, menetapkan siswa, guru, mata pelajaran, waktu, mode/lokasi, serta menandai sesi selesai atau batal. Jadwal guru dan siswa diperiksa agar tidak bentrok. |
| **Siswa** | Data siswa, jenjang, sekolah, nomor orang tua/wali, dan catatan belajar. |
| **Guru** | Data guru, kontak, keahlian, status, dan tarif per jam. Tarif disalin ke setiap jadwal saat sesi dibuat. |
| **Mata Pelajaran** | Daftar mata pelajaran dan jenjang. |
| **Tagihan** | Rekap biaya berdasarkan sesi selesai per bulan, pembayaran parsial/lunas, dan sisa tagihan per siswa. |
| **Laporan** | Jadwal dan status per rentang tanggal; CSV dan cetak. |
| **Pengguna / Pengaturan** | Akun aplikasi dan pengaturan lembaga, tema, backup, serta spreadsheet. Tersedia bagi admin. |

### Tabel spreadsheet

| Sheet | Isi |
|---|---|
| `siswa` | Identitas siswa, jenjang, sekolah, kontak wali, status, dan catatan. |
| `guru` | Identitas/kontak guru, keahlian, tarif per jam, status. |
| `mapel` | Mata pelajaran, jenjang, keterangan. |
| `jadwal_les` | Jadwal, guru/siswa/mapel, durasi, salinan tarif, biaya, status, dan kehadiran. |
| `pembayaran` | Pembayaran siswa per periode bulanan. |
| `pengguna`, `pengaturan`, `media`, `log` | Akun, preferensi aplikasi, media/logo, dan log aktivitas bawaan. |

> Tambah dan ubah data melalui aplikasi. Jangan mengubah nama sheet atau judul kolom secara manual.

### Aturan perhitungan

- Biaya jadwal = tarif guru per jam × lama sesi. Tarif disimpan sebagai snapshot supaya perubahan tarif guru tidak mengubah jadwal lama.
- Sesi terjadwal masuk tagihan setelah statusnya diubah menjadi **Selesai**. Sesi yang dibatalkan tidak ditagihkan.
- Tagihan bulanan mengakumulasi seluruh sesi selesai pada bulan yang dipilih. Pembayaran dapat dicatat beberapa kali.
- Bentrok waktu ditolak jika guru atau siswa yang sama sudah memiliki sesi pada rentang waktu yang beririsan.
- Sesi yang tanggalnya sudah lewat tidak dapat dibatalkan. Sesi mendatang tidak dapat ditandai selesai.

## 2. Instalasi di Google Apps Script

1. Buka [script.google.com](https://script.google.com) dan pilih **Proyek baru**.
2. Di editor, buat atau ganti file berikut. Ketik nama tanpa ekstensi; Apps Script menambah `.gs` atau `.html` sendiri.

| File di folder ini | Nama di editor Apps Script |
|---|---|
| `Konfigurasi.gs` | `Konfigurasi` (boleh mengganti `Code.gs`) |
| `Inti.gs` | `Inti` |
| `Domain.gs` | `Domain` |
| `Index.html` | `Index` |
| `Style.html` | `Style` |
| `JsInti.html` | `JsInti` |
| `JsHalaman.html` | `JsHalaman` |

3. Salin isi setiap file ke file dengan nama yang sama di editor.
4. Buka **Setelan proyek**, aktifkan tampilan file manifes `appsscript.json`, lalu tempel isi file `appsscript.json` dari folder ini.
5. Simpan proyek, lalu pilih **Terapkan → Deployment baru → Aplikasi web**.
6. Pilih **Jalankan sebagai: Saya**. Atur akses sesuai kebijakan lembaga. Jika memilih akses publik, siapa pun tetap dapat melihat halaman login, tetapi perlu akun aplikasi untuk mengakses data.
7. Izinkan akses yang diminta (Spreadsheet, Drive untuk backup, dan pemicu untuk backup otomatis), lalu salin URL deployment `/exec`.
8. Buka URL tersebut dan selesaikan wizard: nama lembaga, spreadsheet baru, warna/logo, akun admin, aturan, dan data contoh jika ingin mencoba. Selesaikan wizard segera setelah deployment.

## 3. Pemakaian sehari-hari

1. Masukkan data guru dan tarif per jam, siswa, serta mata pelajaran.
2. Buka **Jadwal Les → Jadwal Baru**. Pilih peserta, tanggal, jam, mode dan lokasi. Periksa estimasi biaya, lalu simpan. Jika guru atau siswa memiliki sesi yang bentrok, aplikasi menolak jadwal dan menampilkan jam sesi yang bertabrakan.
3. Setelah sesi berlangsung, pilih **Hadir & selesai** atau **Tidak hadir** pada jadwal. Sesi yang ditandai selesai akan masuk ke tagihan bulan tersebut, termasuk sesi tidak hadir sesuai kebijakan lembaga.
4. Di **Tagihan**, pilih periode, lalu catat jumlah pembayaran, tanggal, dan metode. Pembayaran parsial diperbolehkan.
5. Gunakan **Laporan** untuk melihat jadwal dan status pada rentang tanggal tertentu, mengunduh CSV, atau mencetak.

## 4. Pengaturan, tampilan, dan akun

Menu Pengaturan admin menyediakan identitas aplikasi, aturan durasi sesi bawaan, jam operasional sebagai informasi, tema, mode gelap, logo/sampul, backup dan pemulihan spreadsheet, serta log. Tarif aktual diambil dari tarif guru dan durasi jadwal; durasi bawaan hanya menjadi panduan awal tampilan form.

Admin dapat membuat akun petugas melalui menu **Pengguna**. Pengguna non-admin hanya dapat menjalankan fitur sesuai kontrol akses aplikasi. Data siswa dan nomor wali adalah informasi pribadi; batasi akses deployment dan akun kepada staf yang memerlukannya.

## 5. Backup dan spreadsheet

Di **Pengaturan → Data & Backup**, admin dapat membuat backup ke Google Drive, menjadwalkan backup otomatis, memulihkan/mengganti spreadsheet, atau membuat database baru. File lama tidak dihapus ketika database diganti. Buat backup sebelum mengganti spreadsheet atau memperbarui kode.

## 6. Memperbarui aplikasi

Tempel versi kode baru pada file Apps Script yang sesuai, simpan, kemudian pilih **Terapkan → Kelola deployment → Edit → Versi baru → Terapkan**. Sheet dan kolom baru ditambahkan oleh inti aplikasi saat digunakan. Buat backup terlebih dahulu sebelum perubahan besar.

## 7. Batasan dan catatan

- Aplikasi dirancang untuk operasional lembaga kecil atau menengah dengan beberapa staf dan satu spreadsheet.
- Versi ini mengelola sesi privat satu kali; penjadwalan berulang, kalender eksternal, notifikasi otomatis WhatsApp/email, absensi mandiri guru/siswa, dan tarif khusus per mata pelajaran belum disediakan.
- Pembayaran dicatat per siswa dan periode, tanpa integrasi payment gateway. Kelebihan bayar ditampilkan sebagai saldo lebih bayar pada data rekap, bukan otomatis dipindah ke periode selanjutnya.
- Jam operasional adalah informasi pengaturan dan belum membatasi penyimpanan jadwal.
- Data contoh hanya untuk latihan; hapus atau ganti setelah instalasi sebelum dipakai operasional.

## 8. Pemecahan masalah

| Gejala | Yang perlu dicek |
|---|---|
| Halaman gagal dimuat | Pastikan ketujuh file `.gs`/`.html` di atas sudah ada dengan nama yang tepat dan `appsscript.json` valid. |
| Tidak bisa membuat jadwal | Pastikan siswa, guru, dan mata pelajaran berstatus aktif; waktu selesai harus setelah waktu mulai; cek kemungkinan bentrok. |
| Tagihan masih nol | Tagihan dihitung dari sesi yang berstatus **Selesai** pada bulan yang dipilih. Jadwal mendatang/terjadwal belum masuk hitungan. |
| Login gagal setelah mengganti database | Akun yang berlaku berasal dari database baru. Gunakan opsi salin akun saat pemulihan bila tersedia. |
| Backup gagal | Pastikan otorisasi Google Drive telah diberikan dan proyek menggunakan deployment terbaru. |

