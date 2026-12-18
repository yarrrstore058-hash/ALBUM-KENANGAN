// Dasbor admin. Mau nambah kolom baru? Cukup tambah di SKEMA di bawah
// (dan di KOLOM pada Code.gs).
(() => {
  const KELAS = [['1', 'Kelas 1'], ['2', 'Kelas 2'], ['3', 'Kelas 3']];
  const JENIS = ['Pesan moral', 'Kata-kata', 'Kesan & pesan'];

  // [nama kolom, label, tipe, wajib]
  const SKEMA = {
    settings: { label: 'Sampul & Profil', ikon: 'sampul', ket: 'Judul, sampul, profil kelas, dan wali kelas', kolom: [
      ['judul', 'Judul buku', 'text'], ['namaSekolah', 'Nama sekolah', 'text'], ['namaKelas', 'Nama kelas', 'text'],
      ['angkatan', 'Angkatan / tahun', 'text'], ['tagline', 'Tagline sampul', 'text'], ['coverUrl', 'Foto sampul', 'foto'],
      ['profilKelas', 'Profil kelas', 'panjang'], ['waliKelas', 'Nama wali kelas', 'text'],
      ['waliFoto', 'Foto wali kelas', 'foto'], ['waliPesan', 'Pesan wali kelas', 'panjang'],
    ] },
    students: { label: 'Siswa', ikon: 'siswa', ket: 'Profil dan foto teman sekelas', judul: 'nama', foto: 'foto', kolom: [
      ['nama', 'Nama lengkap', 'text', true], ['panggilan', 'Nama panggilan', 'text'], ['foto', 'Foto', 'foto'],
      ['citaCita', 'Cita-cita', 'text'], ['instagram', 'Instagram', 'text'], ['pesan', 'Pesan & kesan', 'panjang'], ['urutan', 'Nomor urut', 'angka'],
    ] },
    moments: { label: 'Momen', ikon: 'momen', ket: 'Cerita kebersamaan per tingkat', judul: 'judul', foto: 'foto', kolom: [
      ['kelas', 'Kelas', 'kelas', true], ['judul', 'Judul momen', 'text', true], ['tanggal', 'Tanggal', 'tanggal'],
      ['foto', 'Foto', 'foto'], ['cerita', 'Cerita', 'panjang'],
    ] },
    photos: { label: 'Galeri Foto', ikon: 'foto', ket: 'Foto-foto Kelas 1 sampai 3', judul: 'caption', foto: 'url', massal: true, kolom: [
      ['kelas', 'Kelas', 'kelas', true], ['url', 'Foto', 'foto', true], ['caption', 'Keterangan', 'text'], ['urutan', 'Nomor urut', 'angka'],
    ] },
    quotes: { label: 'Kata-Kata', ikon: 'kutip', ket: 'Pesan moral dan kata-kata dari siswa, tampil di halaman terakhir buku', judul: 'isi', subjudul: 'nama', kolom: [
      ['isi', 'Kata-kata', 'panjang', true], ['nama', 'Dari siapa (nama siswa)', 'text'], ['jenis', 'Jenis', 'jenis'], ['urutan', 'Nomor urut', 'angka'],
    ] },
    kiriman: { label: 'Pesan Masuk', ikon: 'kutip', ket: 'Pesan & kesan dari siswa. Setujui supaya tampil di halaman Kata-Kata', judul: 'isi', subjudul: 'nama', kolom: [
      ['isi', 'Pesan & kesan', 'panjang', true], ['nama', 'Nama pengirim', 'text', true], ['jenis', 'Jenis', 'jenis'],
    ] },
    pages: { label: 'Halaman Lain', ikon: 'halaman', ket: 'Halaman bebas di bagian belakang buku', judul: 'judul', foto: 'foto', kolom: [
      ['judul', 'Judul halaman', 'text', true], ['foto', 'Foto (opsional)', 'foto'], ['isi', 'Isi', 'panjang'], ['urutan', 'Nomor urut', 'angka'],
    ] },
  };

  const $ = id => document.getElementById(id);
  const konten = $('konten');
  const editor = $('editor');
  const form = $('form-editor');
  let data = null;
  let aktif = 'settings';
  let saring = '';   // filter kelas
  let cari = '';

  function tombol(teks, namaIkon, atr = {}) {
    const b = el('button', { type: 'button', ...atr, class: 'tombol ' + (atr.class || '') });
    if (namaIkon) b.append(ikon(namaIkon));
    b.append(teks);
    return b;
  }

  function toast(pesan, gagal) {
    const t = $('toast');
    (editor.open ? editor : document.body).append(t); // agar tetap terlihat di atas dialog
    t.textContent = pesan;
    t.className = 'toast tampil' + (gagal ? ' gagal' : '');
    clearTimeout(t.timer);
    t.timer = setTimeout(() => (t.className = 'toast'), 4000);
  }

  async function jalankan(tugas, sukses) {
    try {
      await tugas();
      if (sukses) toast(sukses);
      return true;
    } catch (err) {
      toast(err.message, true);
      if (err.kodeError === 'AUTH') { await API.keluar(); layar(false); }
      return false;
    }
  }

  function layar(masuk) {
    $('layar-login').hidden = masuk;
    $('layar-admin').hidden = !masuk;
    if (!masuk && editor.open) editor.close();
  }

  async function muatUlang() {
    data = await API.semua();
    gambarkan();
  }

  // ---------- Input form ----------
  function input([nama, label, tipe, wajib], nilai = '') {
    const atr = { name: nama, id: 'f-' + nama, required: wajib && tipe !== 'foto' };
    let kendali;
    if (tipe === 'panjang') kendali = el('textarea', { ...atr, rows: 5, maxlength: 5000 }, String(nilai));
    else if (tipe === 'kelas') {
      kendali = el('select', atr, KELAS.map(([v, t]) => el('option', { value: v }, t)));
      kendali.value = String(nilai || '1');
    } else if (tipe === 'jenis') {
      kendali = el('select', atr, JENIS.map(t => el('option', { value: t }, t)));
      kendali.value = JENIS.includes(nilai) ? nilai : JENIS[0];
    } else if (tipe === 'foto') {
      const tersembunyi = el('input', { type: 'hidden', name: nama, value: nilai });
      const pratinjau = el('div', { class: 'pratinjau' }, gambar(nilai));
      const pilih = el('input', { type: 'file', accept: 'image/*', id: atr.id, onchange: async () => {
        if (!pilih.files[0]) return;
        const tombol = pilih.closest('form').querySelector('.utama');
        tombol.disabled = true;
        toast('Mengunggah foto...');
        await jalankan(async () => {
          tersembunyi.value = await API.unggah(pilih.files[0]);
          pratinjau.replaceChildren(gambar(tersembunyi.value));
        }, 'Foto siap. Jangan lupa Simpan.');
        tombol.disabled = false;
      } });
      return el('div', { class: 'isian' }, el('label', { for: atr.id }, label), pratinjau, pilih, tersembunyi);
    } else {
      kendali = el('input', { ...atr, type: { angka: 'number', tanggal: 'date' }[tipe] || 'text', maxlength: 200, value: String(nilai).slice(0, tipe === 'tanggal' ? 10 : 200) });
    }
    return el('div', { class: 'isian' }, el('label', { for: atr.id }, label), kendali);
  }

  const nilaiForm = f => Object.fromEntries([...new FormData(f)].filter(([, v]) => typeof v === 'string'));

  // ---------- Editor ----------
  editor.addEventListener('close', () => document.body.append($('toast')));

  function bukaEditor(tabel, item = {}) {
    const skema = SKEMA[tabel];
    const simpan = el('button', { class: 'tombol utama' }, 'Simpan');
    const batal = () => editor.close();
    form.replaceChildren(
      el('h2', {}, (item.id ? 'Edit ' : 'Tambah ') + skema.label),
      el('div', { class: 'badan' }, skema.kolom.map(k => input(k, item[k[0]]))),
      el('div', { class: 'aksi' }, tombol('Batal', '', { onclick: batal }), simpan));
    form.onsubmit = async e => {
      e.preventDefault();
      const nilai = { ...item, ...nilaiForm(form) };
      const kurang = skema.kolom.find(k => k[3] && !String(nilai[k[0]] || '').trim());
      if (kurang) return toast(kurang[1] + ' wajib diisi', true);
      simpan.disabled = true;
      if (await jalankan(() => API.simpan(tabel, nilai), 'Tersimpan')) {
        editor.close();
        await jalankan(muatUlang);
      }
      simpan.disabled = false;
    };
    editor.showModal();
  }

  function unggahMassal() {
    const kelas = el('select', { 'aria-label': 'Kelas untuk unggah banyak' }, KELAS.map(([v, t]) => el('option', { value: v }, t)));
    const pilih = el('input', { type: 'file', accept: 'image/*', multiple: true, 'aria-label': 'Pilih banyak foto', onchange: async () => {
      const files = [...pilih.files];
      const tujuan = kelas.value;
      pilih.disabled = true;
      let jadi = 0;
      for (const f of files) {
        toast(`Mengunggah ${jadi + 1} dari ${files.length}...`);
        const ok = await jalankan(async () => API.simpan('photos', { kelas: tujuan, url: await API.unggah(f), caption: '', urutan: '' }));
        if (!ok) break;
        jadi++;
      }
      await jalankan(muatUlang);
      toast(`${jadi} dari ${files.length} foto tersimpan`, jadi < files.length);
    } });
    const kotak = el('label', { class: 'kotak-unggah' });
    kotak.append(ikon('unggah'), el('span', {}, el('b', {}, 'Unggah banyak foto sekaligus'), el('small', {}, 'Pilih kelas, lalu klik di sini')), pilih);
    return el('div', { class: 'massal' }, kotak, el('div', { class: 'isian' }, el('label', {}, 'Masuk ke'), kelas));
  }

  // ---------- Daftar ----------
  async function hapus(tabel, item, nama) {
    const tanya = $('tanya');
    $('tanya-teks').textContent = tabel === 'kiriman' ? `Pesan "${nama}" akan ditolak dan dihapus.` : `"${nama}" akan dihapus dari album.`;
    tanya.returnValue = '';
    tanya.showModal();
    await new Promise(selesai => tanya.addEventListener('close', selesai, { once: true }));
    if (tanya.returnValue !== 'ya') return;
    if (await jalankan(() => API.hapus(tabel, item.id), 'Terhapus')) await jalankan(muatUlang);
  }

  function formPengaturan(skema) {
    const bagian = [
      ['Sampul depan', ['judul', 'namaSekolah', 'namaKelas', 'angkatan', 'tagline', 'coverUrl']],
      ['Profil kelas', ['profilKelas']],
      ['Wali kelas', ['waliKelas', 'waliFoto', 'waliPesan']],
    ];
    const f = el('form', { class: 'pengaturan' },
      bagian.map(([judul, nama]) => el('fieldset', {}, el('h2', {}, judul),
        el('div', { class: 'kisi-isian' }, skema.kolom.filter(k => nama.includes(k[0])).map(k => input(k, data.settings[k[0]]))))),
      el('div', { class: 'batang-simpan' }, el('button', { class: 'tombol utama' }, 'Simpan perubahan')));
    f.onsubmit = async e => {
      e.preventDefault();
      if (await jalankan(() => API.simpan('settings', nilaiForm(f)), 'Tersimpan')) await jalankan(muatUlang);
    };
    return f;
  }

  function kartu(tabel, skema, item) {
    const nama = String(item[skema.judul] || 'Tanpa keterangan').slice(0, 80);
    const bingkai = skema.foto
      ? el('div', { class: 'bingkai' }, gambar(item[skema.foto]), item.kelas && el('span', { class: 'lencana' }, 'Kelas ' + item.kelas))
      : el('div', { class: 'bingkai kutipan' }, item.jenis && el('span', { class: 'lencana' }, item.jenis), el('p', {}, item.isi || ''));
    const judul = skema.subjudul ? item[skema.subjudul] || 'Tanpa nama' : nama;
    return el('article', { class: 'item' },
      bingkai,
      el('h3', { title: judul }, judul),
      tabel === 'kiriman' && el('p', { class: 'waktu' }, item.waktu ? 'Dikirim ' + new Date(item.waktu).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : ''),
      tabel === 'kiriman' && tombol('Setujui & tampilkan', 'tambah', { class: 'utama lebar', onclick: async () => {
        if (await jalankan(() => API.setujui(item.id), 'Disetujui, sudah tampil di Kata-Kata')) await jalankan(muatUlang);
      } }),
      el('div', { class: 'aksi' },
        tombol('Edit', 'ubah', { onclick: () => bukaEditor(tabel, item) }),
        tombol(tabel === 'kiriman' ? 'Tolak' : 'Hapus', 'hapus', { class: 'bahaya', onclick: () => hapus(tabel, item, nama) })));
  }

  function gambarkan() {
    $('tab').replaceChildren(...Object.entries(SKEMA).map(([k, s]) => {
      const b = el('button', { class: 'menu', 'aria-current': String(k === aktif), onclick: () => { aktif = k; saring = cari = ''; gambarkan(); } });
      b.append(ikon(s.ikon), el('span', {}, s.label));
      if (k !== 'settings') b.append(el('i', { class: k === 'kiriman' && data[k].length ? 'baru' : null }, String(data[k].length)));
      return b;
    }));
    const skema = SKEMA[aktif];
    const tabel = aktif;
    $('judul').textContent = skema.label;
    $('keterangan').textContent = skema.ket;

    if (tabel === 'settings') {
      $('aksi-atas').replaceChildren();
      return konten.replaceChildren(formPengaturan(skema));
    }
    $('aksi-atas').replaceChildren(tombol('Tambah', 'tambah', { class: 'utama', onclick: () => bukaEditor(tabel, saring ? { kelas: saring } : {}) }));

    const daftar = el('div');
    const isiDaftar = () => {
      const items = data[tabel]
        .filter(x => (!saring || String(x.kelas) === saring) && String(x[skema.judul] || '').toLowerCase().includes(cari.toLowerCase()))
        .sort((a, b) => String(a.kelas || '').localeCompare(String(b.kelas || '')) || (Number(a.urutan) || 999) - (Number(b.urutan) || 999));
      daftar.className = items.length ? 'daftar' : 'hampa';
      daftar.replaceChildren(...(items.length ? items.map(x => kartu(tabel, skema, x))
        : [el('p', {}, data[tabel].length ? 'Tidak ada yang cocok.' : 'Belum ada data. Klik Tambah untuk mengisi.')]));
    };
    const chip = skema.kolom.some(k => k[2] === 'kelas') && el('div', { class: 'chip' }, [['', 'Semua'], ...KELAS].map(([v, t]) =>
      el('button', { type: 'button', 'aria-pressed': String(v === saring), onclick: () => { saring = v; gambarkan(); } }, t)));
    const kotakCari = el('input', { type: 'search', class: 'cari', placeholder: 'Cari...', 'aria-label': 'Cari', value: cari, oninput: e => { cari = e.target.value; isiDaftar(); } });

    isiDaftar();
    konten.replaceChildren(skema.massal ? unggahMassal() : '', el('div', { class: 'alat' }, chip || '', kotakCari), daftar);
  }

  // ---------- Masuk / keluar ----------
  async function masuk() {
    layar(true);
    konten.replaceChildren(el('p', { class: 'hampa' }, 'Memuat...'));
    await jalankan(muatUlang);
  }

  document.querySelectorAll('[data-ikon]').forEach(n => n.prepend(ikon(n.dataset.ikon)));
  $('info-demo').hidden = !API.demo;
  $('form-login').onsubmit = async e => {
    e.preventDefault();
    const tombol = e.target.querySelector('button');
    tombol.disabled = true;
    if (await jalankan(() => API.login($('password').value))) {
      $('password').value = '';
      await masuk();
    }
    tombol.disabled = false;
  };
  $('keluar').onclick = async () => { await API.keluar(); layar(false); };
  $('cadangkan').onclick = () => {
    if (!data) return;
    const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })), download: 'cadangan-album.json' });
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (API.punyaSesi()) masuk();
})();
