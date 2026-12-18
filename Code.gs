/**
 * Backend Buku Kenangan: Google Sheets (data) + Google Drive (foto).
 * Cara pasang ada di README.md.
 */
const KOLOM = {
  settings: ['judul', 'namaSekolah', 'namaKelas', 'angkatan', 'tagline', 'coverUrl', 'profilKelas', 'waliKelas', 'waliFoto', 'waliPesan'],
  students: ['id', 'nama', 'panggilan', 'foto', 'citaCita', 'instagram', 'pesan', 'urutan'],
  moments:  ['id', 'kelas', 'judul', 'tanggal', 'foto', 'cerita'],
  photos:   ['id', 'kelas', 'url', 'caption', 'urutan'],
  pages:    ['id', 'judul', 'foto', 'isi', 'urutan'],
  quotes:   ['id', 'isi', 'nama', 'jenis', 'urutan'],
  kiriman:  ['id', 'nama', 'jenis', 'isi', 'waktu'], // pesan & kesan dari siswa, menunggu disetujui admin
};
const JENIS_KIRIMAN = ['Pesan moral', 'Kata-kata', 'Kesan & pesan'];
const BATAS_KIRIM_PER_JAM = 40;
const BATAS_ANTRIAN = 200;
const NAMA_FOLDER = 'Foto Buku Kenangan';

/** Jalankan SEKALI dari editor Apps Script. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(KOLOM).forEach(nama => {
    const sheet = ss.getSheetByName(nama) || ss.insertSheet(nama);
    sheet.getRange(1, 1, 1, KOLOM[nama].length).setValues([KOLOM[nama]]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  });
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('FOLDER_ID')) props.setProperty('FOLDER_ID', DriveApp.createFolder(NAMA_FOLDER).getId());
}

function doGet() {
  return balas({ ok: true, data: 'API Buku Kenangan aktif' });
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const props = PropertiesService.getScriptProperties();
    const cache = CacheService.getScriptCache();
    const admin = !!req.token && cache.get('token:' + req.token) === '1';

    if (req.action === 'all') {
      const kode = props.getProperty('KODE_KELAS');
      if (kode && !admin && req.kode !== kode) return balas({ ok: false, code: 'KODE', error: 'Kode kelas salah' });
      return balas({ ok: true, data: semua(admin) });
    }
    // Siswa mengirim pesan & kesan (tanpa login). Baru tampil di buku setelah admin menyetujui.
    if (req.action === 'kirim') {
      const kode = props.getProperty('KODE_KELAS');
      if (kode && !admin && req.kode !== kode) return balas({ ok: false, code: 'KODE', error: 'Kode kelas salah' });
      const kunciKirim = LockService.getScriptLock();
      kunciKirim.waitLock(20000);
      try { return balas({ ok: true, data: kirim(req, cache) }); } finally { kunciKirim.releaseLock(); }
    }
    if (req.action === 'login') return balas({ ok: true, data: login(req.password, props, cache) });

    // Semua aksi di bawah ini wajib sudah login.
    if (!admin) return balas({ ok: false, code: 'AUTH', error: 'Sesi habis, silakan login lagi' });
    if (req.action === 'logout') { cache.remove('token:' + req.token); return balas({ ok: true }); }

    const kunci = LockService.getScriptLock();
    kunci.waitLock(20000);
    try {
      if (req.action === 'save') return balas({ ok: true, data: simpan(req.tabel, req.item) });
      if (req.action === 'delete') return balas({ ok: true, data: hapus(req.tabel, req.id) });
      if (req.action === 'upload') return balas({ ok: true, data: unggah(req.nama, req.base64, props) });
      if (req.action === 'approve') return balas({ ok: true, data: setujui(req.id) });
    } finally {
      kunci.releaseLock();
    }
    throw new Error('Aksi tidak dikenal');
  } catch (err) {
    return balas({ ok: false, error: String(err.message || err) });
  }
}

function balas(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function login(password, props, cache) {
  const gagal = Number(cache.get('gagal') || 0);
  if (gagal >= 10) throw new Error('Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  const benar = props.getProperty('ADMIN_PASSWORD');
  if (!benar) throw new Error('ADMIN_PASSWORD belum diatur di Script Properties');
  if (password !== benar) {
    cache.put('gagal', String(gagal + 1), 900);
    throw new Error('Password salah');
  }
  const token = Utilities.getUuid();
  cache.put('token:' + token, '1', 21600); // 6 jam
  return { token: token };
}

function lembar(tabel) {
  if (!Object.prototype.hasOwnProperty.call(KOLOM, tabel)) throw new Error('Tabel tidak dikenal');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(tabel);
  if (!sheet) { // tabel baru (misal quotes) dibuat otomatis kalau belum ada
    sheet = ss.insertSheet(tabel);
    sheet.getRange(1, 1, 1, KOLOM[tabel].length).setValues([KOLOM[tabel]]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function baca(tabel) {
  if (!SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabel)) return [];
  const nilai = lembar(tabel).getDataRange().getValues();
  const kepala = nilai.shift();
  return nilai.map(baris => {
    const obj = {};
    kepala.forEach((k, i) => {
      const v = baris[i];
      obj[k] = v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(v);
    });
    return obj;
  });
}

function semua(admin) {
  return {
    kiriman: admin ? baca('kiriman') : [], // antrian hanya dikirim ke admin
    settings: baca('settings')[0] || {},
    students: baca('students'),
    moments: baca('moments'),
    photos: baca('photos'),
    pages: baca('pages'),
    quotes: baca('quotes'),
  };
}

// Awalan ' membuat Sheets menyimpan sebagai teks (mencegah rumus disisipkan).
function sel(v) {
  return v === undefined || v === null || v === '' ? '' : "'" + String(v).slice(0, 5000);
}

function simpan(tabel, item) {
  const sheet = lembar(tabel);
  const kolom = KOLOM[tabel];
  if (tabel === 'settings') {
    const gabung = Object.assign({}, baca('settings')[0], item);
    sheet.getRange(2, 1, 1, kolom.length).setValues([kolom.map(k => sel(gabung[k]))]);
    return true;
  }
  const data = Object.assign({}, item, { id: item.id || Utilities.getUuid() });
  const i = baca(tabel).findIndex(x => x.id === data.id);
  const nomorBaris = i < 0 ? sheet.getLastRow() + 1 : i + 2;
  sheet.getRange(nomorBaris, 1, 1, kolom.length).setValues([kolom.map(k => sel(data[k]))]);
  return { id: data.id };
}

function hapus(tabel, id) {
  if (tabel === 'settings') throw new Error('Pengaturan tidak bisa dihapus');
  const i = baca(tabel).findIndex(x => x.id === id);
  if (i < 0) throw new Error('Data tidak ditemukan');
  lembar(tabel).deleteRow(i + 2);
  return true;
}

function unggah(nama, base64, props) {
  if (!base64 || base64.length > 7000000) throw new Error('Foto kosong atau terlalu besar');
  const blob = Utilities.newBlob(Utilities.base64Decode(base64), 'image/jpeg', String(nama || 'foto').slice(0, 80) + '.jpg');
  const file = DriveApp.getFolderById(props.getProperty('FOLDER_ID')).createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { url: 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1600' };
}

// Pesan dari siswa. Semua isian dibersihkan dan dibatasi panjangnya di sini (bukan hanya di browser).
function kirim(req, cache) {
  if (req.web) return true; // kolom jebakan terisi: kemungkinan bot, diam-diam diabaikan
  const nama = String(req.nama || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const isi = String(req.isi || '').replace(/\r/g, '').trim().slice(0, 600);
  const jenis = JENIS_KIRIMAN.indexOf(req.jenis) >= 0 ? req.jenis : 'Kesan & pesan';
  if (!nama) throw new Error('Nama wajib diisi');
  if (isi.length < 5) throw new Error('Pesan terlalu pendek');
  const jam = 'kirim:' + Math.floor(Date.now() / 3600000);
  const jumlah = Number(cache.get(jam) || 0);
  if (jumlah >= BATAS_KIRIM_PER_JAM) throw new Error('Terlalu banyak pesan masuk. Coba lagi nanti.');
  const antrian = baca('kiriman');
  if (antrian.length >= BATAS_ANTRIAN) throw new Error('Antrian pesan penuh. Hubungi admin.');
  if (antrian.some(x => x.nama === nama && x.isi === isi)) return true; // kirim ganda
  cache.put(jam, String(jumlah + 1), 3700);
  simpan('kiriman', { nama: nama, jenis: jenis, isi: isi, waktu: new Date().toISOString() });
  return true;
}

// Setujui: pindahkan dari antrian (kiriman) ke halaman Kata-Kata (quotes).
function setujui(id) {
  const k = baca('kiriman').find(x => x.id === id);
  if (!k) throw new Error('Pesan tidak ditemukan (mungkin sudah diproses)');
  simpan('quotes', { isi: k.isi, nama: k.nama, jenis: k.jenis, urutan: '' });
  hapus('kiriman', id);
  return true;
}
