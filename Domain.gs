var HANDLER_DOMAIN = {
  dashboard: { fn: aksiDashboard_ },
  jadwal_list: { fn: aksiJadwalList_ },
  jadwal_baru: { fn: aksiJadwalBaru_, tulis: 1 },
  jadwal_status: { fn: aksiJadwalStatus_, tulis: 1 },
  tagihan_list: { fn: aksiTagihanList_ },
  pembayaran_baru: { fn: aksiPembayaranBaru_, tulis: 1 },
  laporan: { fn: aksiLaporan_ }
};

var HOOK = {};

function menit_(jam) {
  var m = String(jam || '').match(/^(\d{2}):(\d{2})$/);
  if (!m || +m[1] > 23 || +m[2] > 59) throw new Error('Jam harus menggunakan format HH:MM.');
  return +m[1] * 60 + +m[2];
}
function peta_(rows, key, val) { var o = {}; rows.forEach(function (r) { o[String(r[key])] = val ? r[val] : r; }); return o; }
function jadwalNama_(rows) {
  var S = peta_(all_('siswa'), 'id_siswa'), G = peta_(all_('guru'), 'id_guru'), M = peta_(all_('mapel'), 'id_mapel');
  return rows.map(function (r) {
    r.nama_siswa = S[r.id_siswa] ? S[r.id_siswa].nama : '(siswa dihapus)';
    r.nama_guru = G[r.id_guru] ? G[r.id_guru].nama : '(guru dihapus)';
    r.nama_mapel = M[r.id_mapel] ? M[r.id_mapel].nama : '(mapel dihapus)';
    r.biaya = num_(r.biaya); r.tarif_jam = num_(r.tarif_jam); r.durasi_jam = num_(r.durasi_jam);
    return r;
  });
}
function aksiJadwalList_(p) {
  var dari = String(p.dari || hariIni_()), sampai = String(p.sampai || tambahHari_(hariIni_(), 30));
  return jadwalNama_(all_('jadwal_les').filter(function (r) { return r.tanggal >= dari && r.tanggal <= sampai; }))
    .sort(function (a, b) { return (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai); }).slice(0, 1000);
}
function aksiJadwalBaru_(p, s) {
  var tanggal = String(p.tanggal || ''), mulai = String(p.jam_mulai || ''), selesai = String(p.jam_selesai || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || tanggal < hariIni_()) throw new Error('Pilih tanggal hari ini atau tanggal mendatang.');
  var a = menit_(mulai), b = menit_(selesai);
  if (b <= a) throw new Error('Jam selesai harus setelah jam mulai.');
  var siswa = all_('siswa').filter(function (x) { return x.id_siswa === String(p.id_siswa || '') && x.status === 'aktif'; })[0];
  var guru = all_('guru').filter(function (x) { return x.id_guru === String(p.id_guru || '') && x.status === 'aktif'; })[0];
  var mapel = all_('mapel').filter(function (x) { return x.id_mapel === String(p.id_mapel || '') && x.status === 'aktif'; })[0];
  if (!siswa) throw new Error('Pilih siswa yang aktif.');
  if (!guru) throw new Error('Pilih guru yang aktif.');
  if (!mapel) throw new Error('Pilih mata pelajaran yang aktif.');
  var bentrok = all_('jadwal_les').filter(function (j) {
    if (j.tanggal !== tanggal || j.status === 'dibatalkan') return false;
    var x = menit_(j.jam_mulai), y = menit_(j.jam_selesai);
    return a < y && x < b && (j.id_guru === guru.id_guru || j.id_siswa === siswa.id_siswa);
  })[0];
  if (bentrok) throw new Error('Jadwal bertabrakan dengan sesi ' + bentrok.jam_mulai + '–' + bentrok.jam_selesai + ' pada tanggal tersebut.');
  var durasi = (b - a) / 60, tarif = num_(guru.tarif_jam), biaya = Math.round(tarif * durasi);
  var id = nextId_('jadwal_les', 'id_jadwal', 'LES', 6).make(1);
  insert_('jadwal_les', { id_jadwal: id, tanggal: tanggal, jam_mulai: mulai, jam_selesai: selesai, id_siswa: siswa.id_siswa, id_guru: guru.id_guru,
    id_mapel: mapel.id_mapel, mode: p.mode === 'online' ? 'online' : 'tatap_muka', lokasi: String(p.lokasi || '').trim().slice(0, 160),
    tarif_jam: tarif, durasi_jam: durasi, biaya: biaya, status: 'terjadwal', kehadiran: 'belum_dicatat',
    catatan: String(p.catatan || '').trim().slice(0, 300), dibuat_oleh: s.u, dibuat_pada: sekarang_(), diubah_pada: sekarang_() });
  log_(s.u, 'jadwal_baru', id + ' · ' + siswa.nama + ' · ' + tanggal);
  return { id_jadwal: id, biaya: biaya, durasi_jam: durasi };
}
function aksiJadwalStatus_(p, s) {
  var row = all_('jadwal_les').filter(function (r) { return r.id_jadwal === String(p.id_jadwal || ''); })[0];
  if (!row) throw new Error('Jadwal tidak ditemukan.');
  if (row.status !== 'terjadwal') throw new Error('Hanya jadwal yang masih terjadwal yang dapat diubah.');
  var kehadiran = String(p.kehadiran || '');
  if (['hadir', 'tidak_hadir', 'belum_dicatat'].indexOf(kehadiran) < 0) throw new Error('Status kehadiran tidak valid.');
  if (['dibatalkan', 'selesai'].indexOf(String(p.status || '')) < 0) throw new Error('Pilih status Selesai atau Dibatalkan.');
  var status = String(p.status);
  if (status === 'selesai' && row.tanggal > hariIni_()) throw new Error('Sesi mendatang belum dapat ditandai selesai.');
  if (status === 'dibatalkan' && row.tanggal < hariIni_()) throw new Error('Sesi yang sudah lewat tidak dapat dibatalkan.');
  update_('jadwal_les', 'id_jadwal', row.id_jadwal, { status: status, kehadiran: kehadiran, diubah_pada: sekarang_() });
  log_(s.u, 'jadwal_status', row.id_jadwal + ' → ' + status + '/' + kehadiran);
  return true;
}
function rekapTagihan_(periode) {
  var siswa = peta_(all_('siswa'), 'id_siswa'), rekap = {};
  all_('jadwal_les').forEach(function (j) {
    if (j.tanggal.slice(0, 7) !== periode || j.status !== 'selesai') return;
    var r = rekap[j.id_siswa] = rekap[j.id_siswa] || { id_siswa: j.id_siswa, siswa: siswa[j.id_siswa] ? siswa[j.id_siswa].nama : '(siswa dihapus)', sesi: 0, total: 0, dibayar: 0 };
    r.sesi++; r.total += num_(j.biaya);
  });
  all_('pembayaran').forEach(function (p) {
    if (p.periode !== periode) return;
    var r = rekap[p.id_siswa] = rekap[p.id_siswa] || { id_siswa: p.id_siswa, siswa: siswa[p.id_siswa] ? siswa[p.id_siswa].nama : '(siswa dihapus)', sesi: 0, total: 0, dibayar: 0 };
    r.dibayar += num_(p.jumlah);
  });
  return Object.keys(rekap).map(function (k) { var r = rekap[k]; r.sisa = Math.max(0, r.total - r.dibayar); r.lebih_bayar = Math.max(0, r.dibayar - r.total); return r; })
    .sort(function (a, b) { return b.sisa - a.sisa || a.siswa.localeCompare(b.siswa); });
}
function aksiTagihanList_(p) {
  var periode = String(p.periode || hariIni_().slice(0, 7));
  if (!/^\d{4}-\d{2}$/.test(periode)) throw new Error('Pilih periode dalam format bulan dan tahun.');
  var siswa = all_('siswa').filter(function (r) { return r.status === 'aktif'; });
  var out = rekapTagihan_(periode), sudah = peta_(out, 'id_siswa');
  siswa.forEach(function (s) { if (!sudah[s.id_siswa]) out.push({ id_siswa: s.id_siswa, siswa: s.nama, sesi: 0, total: 0, dibayar: 0, sisa: 0, lebih_bayar: 0 }); });
  return { periode: periode, rows: out, total: { tagihan: sum_(out, function (r) { return r.total; }), dibayar: sum_(out, function (r) { return r.dibayar; }), sisa: sum_(out, function (r) { return r.sisa; }) } };
}
function aksiPembayaranBaru_(p, s) {
  var periode = String(p.periode || ''), idSiswa = String(p.id_siswa || ''), jumlah = Math.round(num_(p.jumlah));
  if (!/^\d{4}-\d{2}$/.test(periode)) throw new Error('Periode pembayaran harus berupa bulan dan tahun.');
  if (!all_('siswa').some(function (r) { return r.id_siswa === idSiswa && r.status === 'aktif'; })) throw new Error('Pilih siswa yang aktif.');
  if (jumlah <= 0) throw new Error('Jumlah pembayaran harus lebih dari nol.');
  var id = nextId_('pembayaran', 'id_pembayaran', 'BYR', 6).make(1);
  insert_('pembayaran', { id_pembayaran: id, tanggal_bayar: String(p.tanggal_bayar || hariIni_()), periode: periode, id_siswa: idSiswa, jumlah: jumlah,
    metode: ['tunai', 'transfer', 'qris'].indexOf(p.metode) >= 0 ? p.metode : 'transfer', catatan: String(p.catatan || '').slice(0, 240), dicatat_oleh: s.u, dibuat_pada: sekarang_() });
  log_(s.u, 'pembayaran_baru', id + ' · ' + jumlah);
  return { id_pembayaran: id };
}
function aksiDashboard_() {
  var today = hariIni_(), bulan = today.slice(0, 7), jad = all_('jadwal_les'), aktifSiswa = all_('siswa').filter(function (x) { return x.status === 'aktif'; }).length;
  var minggu = jadwalNama_(jad.filter(function (j) { return j.tanggal >= today && j.tanggal <= tambahHari_(today, 6) && j.status === 'terjadwal'; }))
    .sort(function (a, b) { return (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai); }).slice(0, 8);
  var sesiBulan = jad.filter(function (j) { return j.tanggal.slice(0, 7) === bulan && j.status === 'selesai'; });
  var tagihan = rekapTagihan_(bulan);
  var harian = [];
  for (var i = 13; i >= 0; i--) { var d = tambahHari_(today, -i); harian.push({ tanggal: d, selesai: 0, biaya: 0 }); }
  var H = peta_(harian, 'tanggal');
  jad.forEach(function (j) { if (H[j.tanggal] && j.status === 'selesai') { H[j.tanggal].selesai++; H[j.tanggal].biaya += num_(j.biaya); } });
  return { stats: { siswa: aktifSiswa, guru: all_('guru').filter(function (x) { return x.status === 'aktif'; }).length, jadwal_minggu: minggu.length,
    selesai_bulan: sesiBulan.length, biaya_bulan: sum_(sesiBulan, function (x) { return x.biaya; }), tunggakan: sum_(tagihan, function (x) { return x.sisa; }) },
    minggu: minggu, tren: harian, perhatian: tagihan.filter(function (x) { return x.sisa > 0; }).slice(0, 5) };
}
function aksiLaporan_(p) {
  var dari = String(p.dari || hariIni_().slice(0, 8) + '01'), sampai = String(p.sampai || hariIni_());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dari) || !/^\d{4}-\d{2}-\d{2}$/.test(sampai) || dari > sampai) throw new Error('Rentang tanggal tidak valid.');
  var rows = jadwalNama_(all_('jadwal_les').filter(function (j) { return j.tanggal >= dari && j.tanggal <= sampai; }));
  var selesai = rows.filter(function (j) { return j.status === 'selesai'; });
  return { dari: dari, sampai: sampai, rows: rows, total: { sesi: rows.length, selesai: selesai.length, batal: rows.filter(function (j) { return j.status === 'dibatalkan'; }).length,
    biaya: sum_(selesai, function (j) { return j.biaya; }) } };
}

function isiContoh() {
  var now = sekarang_(), today = hariIni_();
  var gm = nextId_('mapel', 'id_mapel', 'MP', 3), gs = nextId_('siswa', 'id_siswa', 'SW', 4), gg = nextId_('guru', 'id_guru', 'GR', 4);
  insertMany_('mapel', [
    { id_mapel: gm.make(1), nama: 'Matematika', jenjang: 'SD–SMA', keterangan: 'Numerasi, aljabar, dan persiapan ujian', status: 'aktif', dibuat_pada: now, diubah_pada: '' },
    { id_mapel: gm.make(2), nama: 'Bahasa Inggris', jenjang: 'SD–SMA', keterangan: 'Percakapan dan tata bahasa', status: 'aktif', dibuat_pada: now, diubah_pada: '' },
    { id_mapel: gm.make(3), nama: 'Fisika', jenjang: 'SMP–SMA', keterangan: 'Konsep dan latihan soal', status: 'aktif', dibuat_pada: now, diubah_pada: '' }
  ]);
  insertMany_('guru', [
    { id_guru: gg.make(1), nama: 'Dina Pratiwi', telepon: '081234567801', email: 'dina@example.com', keahlian: 'Matematika, SD–SMP', tarif_jam: 125000, status: 'aktif', catatan: '', dibuat_pada: now, diubah_pada: '' },
    { id_guru: gg.make(2), nama: 'Bima Santoso', telepon: '081234567802', email: 'bima@example.com', keahlian: 'Fisika, SMP–SMA', tarif_jam: 150000, status: 'aktif', catatan: '', dibuat_pada: now, diubah_pada: '' },
    { id_guru: gg.make(3), nama: 'Rani Kusuma', telepon: '081234567803', email: 'rani@example.com', keahlian: 'Bahasa Inggris, SD–SMA', tarif_jam: 110000, status: 'aktif', catatan: '', dibuat_pada: now, diubah_pada: '' }
  ]);
  insertMany_('siswa', [
    { id_siswa: gs.make(1), nama: 'Nadia Putri', telepon_wali: '081298765401', email_wali: '', jenjang: 'Kelas 6 SD', sekolah: 'SD Harapan', status: 'aktif', catatan: '', dibuat_pada: now, diubah_pada: '' },
    { id_siswa: gs.make(2), nama: 'Rafi Akbar', telepon_wali: '081298765402', email_wali: '', jenjang: 'Kelas 9 SMP', sekolah: 'SMP Cendekia', status: 'aktif', catatan: '', dibuat_pada: now, diubah_pada: '' },
    { id_siswa: gs.make(3), nama: 'Keisha Ananda', telepon_wali: '081298765403', email_wali: '', jenjang: 'Kelas 11 SMA', sekolah: 'SMA Pertiwi', status: 'aktif', catatan: '', dibuat_pada: now, diubah_pada: '' },
    { id_siswa: gs.make(4), nama: 'Fajar Ramadhan', telepon_wali: '081298765404', email_wali: '', jenjang: 'Kelas 5 SD', sekolah: 'SD Pusaka', status: 'aktif', catatan: '', dibuat_pada: now, diubah_pada: '' }
  ]);
  var jad = [
    { id_jadwal: 'LES000001', tanggal: tambahHari_(today, -3), jam_mulai: '15:30', jam_selesai: '17:00', id_siswa: gs.make(1), id_guru: gg.make(1), id_mapel: gm.make(1), mode: 'tatap_muka', lokasi: 'Rumah siswa', tarif_jam: 125000, durasi_jam: 1.5, biaya: 187500, status: 'selesai', kehadiran: 'hadir', catatan: '', dibuat_oleh: 'contoh', dibuat_pada: now, diubah_pada: now },
    { id_jadwal: 'LES000002', tanggal: today, jam_mulai: '16:00', jam_selesai: '17:30', id_siswa: gs.make(2), id_guru: gg.make(2), id_mapel: gm.make(3), mode: 'online', lokasi: 'Google Meet', tarif_jam: 150000, durasi_jam: 1.5, biaya: 225000, status: 'terjadwal', kehadiran: 'belum_dicatat', catatan: '', dibuat_oleh: 'contoh', dibuat_pada: now, diubah_pada: now },
    { id_jadwal: 'LES000003', tanggal: tambahHari_(today, 2), jam_mulai: '10:00', jam_selesai: '11:30', id_siswa: gs.make(3), id_guru: gg.make(3), id_mapel: gm.make(2), mode: 'tatap_muka', lokasi: 'Ruang Belajar', tarif_jam: 110000, durasi_jam: 1.5, biaya: 165000, status: 'terjadwal', kehadiran: 'belum_dicatat', catatan: '', dibuat_oleh: 'contoh', dibuat_pada: now, diubah_pada: now }
  ];
  insertMany_('jadwal_les', jad);
  insert_('pembayaran', { id_pembayaran: 'BYR000001', tanggal_bayar: today, periode: today.slice(0, 7), id_siswa: gs.make(1), jumlah: 100000, metode: 'transfer', catatan: 'Contoh pembayaran sebagian', dicatat_oleh: 'contoh', dibuat_pada: now });
}
