// Satu-satunya file yang bicara dengan "database".
// Mode demo: localStorage. Mode asli: Google Apps Script.
const API = (() => {
  const demo = !CONFIG.API_URL;
  const KUNCI = 'album-kenangan-demo';
  const salin = o => JSON.parse(JSON.stringify(o));
  let memori = null;
  const TABEL = ['students', 'moments', 'photos', 'pages', 'quotes', 'kiriman'];
  // Data lama (browser atau backend yang belum diperbarui) belum punya tabel baru.
  const lengkapi = db => { db.settings = db.settings || {}; TABEL.forEach(t => { db[t] = db[t] || []; }); return db; };

  const sesi = {
    ambil(k) { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } },
    simpan(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
  };

  async function server(action, data = {}) {
    // Content-Type text/plain supaya tidak kena preflight CORS di Apps Script.
    const res = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, token: sesi.ambil('token'), kode: sesi.ambil('kode'), ...data }),
    });
    const hasil = await res.json();
    if (!hasil.ok) throw Object.assign(new Error(hasil.error || 'Gagal'), { kodeError: hasil.code });
    return hasil.data;
  }

  function bacaDemo() {
    if (memori) return memori;
    try { memori = JSON.parse(localStorage.getItem(KUNCI)); } catch {}
    return memori || (memori = salin(DEMO_DATA));
  }
  function tulisDemo(db) {
    try { localStorage.setItem(KUNCI, JSON.stringify(db)); }
    catch { memori = null; throw new Error('Penyimpanan demo penuh. Sambungkan ke Google untuk simpan banyak foto.'); }
    memori = db;
  }

  return {
    demo,
    punyaSesi: () => !!sesi.ambil('token'),
    aturKode: kode => sesi.simpan('kode', kode),

    async semua() {
      return lengkapi(demo ? salin(bacaDemo()) : await server('all'));
    },
    async login(password) {
      if (demo) {
        if (password !== 'admin123') throw new Error('Password salah');
        return sesi.simpan('token', 'demo');
      }
      sesi.simpan('token', (await server('login', { password })).token);
    },
    async keluar() {
      if (!demo) await server('logout').catch(() => {});
      sesi.simpan('token', '');
    },
    async simpan(tabel, item) {
      if (!demo) return server('save', { tabel, item });
      const db = lengkapi(salin(bacaDemo()));
      if (tabel === 'settings') db.settings = { ...db.settings, ...item };
      else {
        const baris = { ...item, id: item.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
        const i = db[tabel].findIndex(x => x.id === baris.id);
        i < 0 ? db[tabel].push(baris) : (db[tabel][i] = baris);
      }
      tulisDemo(db);
    },
    // Siswa kirim pesan & kesan: masuk antrian, belum tampil di buku.
    async kirim(item) {
      if (!demo) return server('kirim', item);
      const db = lengkapi(salin(bacaDemo()));
      db.kiriman.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nama: item.nama, jenis: item.jenis, isi: item.isi, waktu: new Date().toISOString() });
      tulisDemo(db);
    },
    // Admin: setujui pesan, pindah dari antrian ke Kata-Kata.
    async setujui(id) {
      if (!demo) return server('approve', { id });
      const db = lengkapi(salin(bacaDemo()));
      const k = db.kiriman.find(x => x.id === id);
      if (!k) throw new Error('Pesan tidak ditemukan');
      db.quotes.push({ id: 'q' + Date.now().toString(36), isi: k.isi, nama: k.nama, jenis: k.jenis, urutan: '' });
      db.kiriman = db.kiriman.filter(x => x.id !== id);
      tulisDemo(db);
    },
    async hapus(tabel, id) {
      if (!demo) return server('delete', { tabel, id });
      const db = lengkapi(salin(bacaDemo()));
      db[tabel] = db[tabel].filter(x => x.id !== id);
      tulisDemo(db);
    },

    // Kecilkan foto di browser dulu, baru diunggah.
    async unggah(file) {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
        .catch(() => { throw new Error('Format foto tidak didukung. Pakai JPG atau PNG.'); });
      const maks = demo ? 800 : 1600;
      const skala = Math.min(1, maks / Math.max(bitmap.width, bitmap.height));
      const kanvas = document.createElement('canvas');
      kanvas.width = Math.round(bitmap.width * skala);
      kanvas.height = Math.round(bitmap.height * skala);
      const ctx = kanvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, kanvas.width, kanvas.height);
      ctx.drawImage(bitmap, 0, 0, kanvas.width, kanvas.height);
      const dataUrl = kanvas.toDataURL('image/jpeg', demo ? 0.72 : 0.85);
      if (demo) return dataUrl;
      return (await server('upload', { nama: file.name, base64: dataUrl.split(',')[1] })).url;
    },
  };
})();
