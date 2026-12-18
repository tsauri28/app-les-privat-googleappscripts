var APP = {
  kode: 'lesprivat', nama: 'Ruang Belajar', tagline: 'Manajemen Bimbingan Belajar Privat', versi: '1.0.0', ikon: 'book',
  tema: { primer: '#386b63', latar: '#dce9e4', mode: 'terang' },
  hero: { judul: 'Atur les privat dengan lebih rapi', lead: 'Kelola guru, siswa, jadwal, kehadiran, dan pembayaran dari satu tempat.' },
  fitur: [
    ['Guru & siswa', 'Simpan kontak, jenjang, mata pelajaran, dan tarif guru.'],
    ['Jadwal privat', 'Buat sesi les dan cegah jadwal guru atau siswa bertabrakan.'],
    ['Tagihan bulanan', 'Rekap biaya sesi selesai dan catat pembayaran siswa.'],
    ['Siap dipakai', 'Pilih data contoh untuk mencoba alur aplikasi.']
  ],
  contoh: 'Isi data contoh (3 guru, 4 siswa, 3 mata pelajaran, dan jadwal les)'
};

var MODUL = {
  guru: {
    label: 'Guru', tunggal: 'Guru', idKolom: 'id_guru', idPrefix: 'GR', idPad: 4, judul: 'nama', sub: 'keahlian', tampilan: 'tabel',
    field: [
      { k: 'nama', l: 'Nama guru', t: 'teks', wajib: 1, maks: 100 },
      { k: 'telepon', l: 'Nomor WhatsApp', t: 'telepon', wajib: 1, maks: 24 },
      { k: 'email', l: 'Email', t: 'email', maks: 120 },
      { k: 'keahlian', l: 'Keahlian / mata pelajaran', t: 'teks', wajib: 1, maks: 160 },
      { k: 'tarif_jam', l: 'Tarif per jam (Rp)', t: 'uang', wajib: 1, min: 0 },
      { k: 'status', l: 'Status', t: 'pilihan', opsi: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif']], awal: 'aktif' },
      { k: 'catatan', l: 'Catatan', t: 'paragraf', penuh: 1 }
    ], kolomDaftar: ['nama', 'keahlian', 'telepon', 'tarif_jam', 'status'], cari: ['nama', 'keahlian', 'telepon'], filter: ['status'],
    dipakai: [{ tabel: 'jadwal_les', kolom: 'id_guru', pesan: 'Guru masih memiliki riwayat jadwal. Ubah status menjadi Nonaktif.' }]
  },
  siswa: {
    label: 'Siswa', tunggal: 'Siswa', idKolom: 'id_siswa', idPrefix: 'SW', idPad: 4, judul: 'nama', sub: 'jenjang', tampilan: 'tabel',
    field: [
      { k: 'nama', l: 'Nama siswa', t: 'teks', wajib: 1, maks: 100 },
      { k: 'telepon_wali', l: 'Nomor WhatsApp orang tua/wali', t: 'telepon', wajib: 1, maks: 24 },
      { k: 'email_wali', l: 'Email orang tua/wali', t: 'email', maks: 120 },
      { k: 'jenjang', l: 'Jenjang / kelas', t: 'teks', wajib: 1, maks: 80 },
      { k: 'sekolah', l: 'Sekolah', t: 'teks', maks: 120 },
      { k: 'status', l: 'Status', t: 'pilihan', opsi: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif']], awal: 'aktif' },
      { k: 'catatan', l: 'Catatan belajar', t: 'paragraf', penuh: 1 }
    ], kolomDaftar: ['nama', 'jenjang', 'sekolah', 'telepon_wali', 'status'], cari: ['nama', 'jenjang', 'sekolah', 'telepon_wali'], filter: ['status'],
    dipakai: [{ tabel: 'jadwal_les', kolom: 'id_siswa', pesan: 'Siswa masih memiliki riwayat jadwal. Ubah status menjadi Nonaktif.' }]
  },
  mapel: {
    label: 'Mata Pelajaran', tunggal: 'Mata Pelajaran', idKolom: 'id_mapel', idPrefix: 'MP', idPad: 3, judul: 'nama', tampilan: 'tabel',
    field: [
      { k: 'nama', l: 'Nama mata pelajaran', t: 'teks', wajib: 1, unik: 1, maks: 80 },
      { k: 'jenjang', l: 'Jenjang', t: 'teks', maks: 80 },
      { k: 'keterangan', l: 'Keterangan', t: 'paragraf', penuh: 1 },
      { k: 'status', l: 'Status', t: 'pilihan', opsi: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif']], awal: 'aktif' }
    ], kolomDaftar: ['nama', 'jenjang', 'status'], cari: ['nama', 'jenjang'], filter: ['status'],
    dipakai: [{ tabel: 'jadwal_les', kolom: 'id_mapel', pesan: 'Mata pelajaran tercantum pada jadwal. Ubah status menjadi Nonaktif.' }]
  }
};

var SKEMA_EXTRA = {
  jadwal_les: ['id_jadwal*', 'tanggal*', 'jam_mulai*', 'jam_selesai*', 'id_siswa*', 'id_guru*', 'id_mapel*', 'mode', 'lokasi', 'tarif_jam', 'durasi_jam', 'biaya', 'status', 'kehadiran', 'catatan', 'dibuat_oleh*', 'dibuat_pada*', 'diubah_pada*'],
  pembayaran: ['id_pembayaran*', 'tanggal_bayar*', 'periode*', 'id_siswa*', 'jumlah', 'metode', 'catatan', 'dicatat_oleh*', 'dibuat_pada*']
};

var PENGATURAN_APP = [
  { k: 'satuan_uang', l: 'Awalan mata uang', t: 'teks', awal: 'Rp', maks: 6 },
  { k: 'durasi_default', l: 'Durasi sesi bawaan (jam)', t: 'angka', awal: '1.5', min: 0.5, max: 8, ket: 'Tarif sesi dihitung dari tarif guru per jam × durasi.' },
  { k: 'jam_operasional', l: 'Jam operasional', t: 'teks', awal: '07:00–21:00', maks: 40 }
];

var MENU = [
  ['beranda', 'Beranda', 'home'], ['jadwal', 'Jadwal Les', 'calendar'], ['siswa', 'Siswa', 'users'], ['guru', 'Guru', 'users'],
  ['mapel', 'Mata Pelajaran', 'book'], ['tagihan', 'Tagihan', 'wallet'], ['laporan', 'Laporan', 'chart'],
  ['pengguna', 'Pengguna', 'users', 'admin'], ['pengaturan', 'Pengaturan', 'gear', 'admin']
];
