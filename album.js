// Menyusun halaman-halaman buku dan animasi membalik.
(() => {
  const buku = document.getElementById('buku');
  const nav = document.getElementById('pembatas');
  const nomor = document.getElementById('nomor');
  const detail = document.getElementById('detail');
  const layarKecil = matchMedia('(max-width: 760px)');
  const tanpaAnimasi = matchMedia('(prefers-reduced-motion: reduce)');

  let halaman = [];   // daftar fungsi pembuat halaman
  let bab = [];       // [{label, index}]
  let posisi = 0;     // index halaman kiri (atau satu-satunya di HP)
  let sibuk = false;

  const perLayar = () => (layarKecil.matches ? 1 : 2);
  const urut = d => [...d].sort((a, b) => (Number(a.urutan) || 999) - (Number(b.urutan) || 999));
  const lembar = (kelasCss, ...isi) => () => el('article', { class: 'halaman ' + kelasCss },
    el('div', { class: 'isi' }, ...isi.map(f => (typeof f === 'function' ? f() : f))));
  const judulHalaman = teks => el('h2', {}, teks);

  function tombolAdmin() {
    const a = el('a', { class: 'tombol-admin', href: 'admin.html' });
    a.append(ikon('kunci'), 'Admin');
    return a;
  }

  function bukaDetail(...isi) {
    document.getElementById('detail-isi').replaceChildren(...isi.filter(Boolean));
    detail.showModal();
  }
  const bisaDiklik = (node, aksi) => {
    node.tabIndex = 0;
    node.setAttribute('role', 'button');
    node.addEventListener('click', aksi);
    node.addEventListener('keydown', e => { if (e.key === 'Enter') aksi(); });
    return node;
  };

  // ---------- Kirim pesan & kesan (siswa) ----------
  const JENIS_KIRIM = ['Kesan & pesan', 'Pesan moral', 'Kata-kata'];
  const dialogKirim = document.getElementById('kirim');
  function bukaKirim() {
    const isiDialog = document.getElementById('kirim-isi');
    const nama = el('input', { id: 'k-nama', maxlength: 60, required: true, autocomplete: 'name', placeholder: 'Nama kamu' });
    const jenis = el('select', { id: 'k-jenis' }, JENIS_KIRIM.map(t => el('option', { value: t }, t)));
    const isi = el('textarea', { id: 'k-isi', rows: 6, maxlength: 600, required: true, placeholder: 'Tulis kesan dan pesanmu untuk teman-teman...' });
    const hitung = el('small', { class: 'hitung' }, '0 / 600');
    isi.addEventListener('input', () => (hitung.textContent = `${isi.value.length} / 600`));
    const jebakan = el('input', { class: 'jebakan', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    const info = el('p', { class: 'info-kirim', role: 'alert' });
    const tombol = el('button', { class: 'tombol utama' }, 'Kirim');
    const form = el('form', { class: 'form-kirim', novalidate: true, onsubmit: async e => {
      e.preventDefault();
      info.textContent = '';
      const n = nama.value.trim(), p = isi.value.trim();
      if (!n) return (info.textContent = 'Nama wajib diisi.');
      if (p.length < 5) return (info.textContent = 'Pesannya masih terlalu pendek.');
      try { if (Date.now() - Number(localStorage.getItem('kirim-terakhir') || 0) < 30000) return (info.textContent = 'Tunggu sebentar sebelum mengirim lagi.'); } catch {}
      tombol.disabled = true;
      tombol.textContent = 'Mengirim...';
      try {
        await API.kirim({ nama: n, jenis: jenis.value, isi: p, web: jebakan.value });
        try { localStorage.setItem('kirim-terakhir', String(Date.now())); } catch {}
        isiDialog.replaceChildren(
          el('h3', {}, 'Terkirim, makasih ya!'),
          el('p', { class: 'tulisan' }, 'Pesanmu akan tampil di buku setelah disetujui admin.'),
          el('button', { class: 'tombol utama', type: 'button', onclick: () => dialogKirim.close() }, 'Tutup'));
      } catch (err) {
        info.textContent = err.kodeError === 'KODE' ? 'Kode kelas belum benar. Muat ulang halaman.' : (err.message || 'Gagal mengirim.');
        tombol.disabled = false;
        tombol.textContent = 'Kirim';
      }
    } },
      el('h3', {}, 'Pesan & Kesan'),
      el('p', {}, 'Tulis apa saja untuk teman-teman. Pesanmu dicek admin dulu sebelum tampil di buku.'),
      el('label', { for: 'k-nama' }, 'Nama', nama),
      el('label', { for: 'k-jenis' }, 'Jenis', jenis),
      el('label', { for: 'k-isi' }, 'Pesan & kesanmu', isi, hitung),
      jebakan, info, tombol);
    isiDialog.replaceChildren(form);
    dialogKirim.showModal();
  }
  dialogKirim.addEventListener('click', e => { if (e.target === dialogKirim || e.target.closest('.tutup')) dialogKirim.close(); });

  const polaroid = (url, caption) => bisaDiklik(
    el('figure', { class: 'polaroid' }, gambar(url, caption), el('figcaption', {}, caption || '')),
    () => bukaDetail(gambar(url, caption), el('p', {}, caption || '')));

  function susun(data) {
    const s = data.settings || {};
    halaman = [];
    bab = [];
    const mulaiBab = label => bab.push({ label, index: halaman.length });
    document.title = [s.judul || 'Buku Kenangan', s.namaKelas].filter(Boolean).join(' — ');

    mulaiBab('Sampul');
    halaman.push(lembar('sampul',
      () => el('p', { class: 'sekolah' }, s.namaSekolah || ''),
      () => el('h1', {}, s.judul || 'Buku Kenangan'),
      () => el('div', { class: 'foto-sampul' }, gambar(s.coverUrl, 'Foto kelas')),
      () => el('div', {}, el('p', { class: 'kelas' }, s.namaKelas || ''), el('p', { class: 'angkatan' }, s.angkatan || '')),
      () => el('p', { class: 'tulisan' }, s.tagline || '')));

    mulaiBab('Profil');
    halaman.push(lembar('profil', judulHalaman('Tentang Kami'), () => el('p', { class: 'cerita' }, s.profilKelas || '')));
    halaman.push(lembar('profil',
      judulHalaman('Wali Kelas'),
      () => el('figure', { class: 'polaroid besar' }, gambar(s.waliFoto, s.waliKelas), el('figcaption', {}, s.waliKelas || '')),
      () => el('p', { class: 'tulisan' }, s.waliPesan || '')));

    mulaiBab('Siswa');
    potong(urut(data.students || []), 4).forEach(grup => {
      halaman.push(lembar('siswa', judulHalaman('Teman Sekelas'), () => el('div', { class: 'kisi' }, grup.map(m => bisaDiklik(
        el('figure', { class: 'polaroid' }, gambar(m.foto, m.nama), el('figcaption', {}, m.panggilan || m.nama)),
        () => bukaDetail(
          gambar(m.foto, m.nama),
          el('h3', {}, m.nama),
          m.citaCita && el('p', {}, 'Cita-cita: ' + m.citaCita),
          m.instagram && el('p', {}, 'Instagram: @' + String(m.instagram).replace(/^@/, '')),
          m.pesan && el('p', { class: 'tulisan' }, m.pesan)))))));
    });

    ['1', '2', '3'].forEach(k => {
      mulaiBab('Kelas ' + k);
      const momen = (data.moments || []).filter(m => String(m.kelas) === k).sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal)));
      const foto = urut((data.photos || []).filter(p => String(p.kelas) === k));
      halaman.push(lembar('pembuka',
        () => el('div', { class: 'medali' }, k),
        () => el('h2', {}, 'Kelas ' + k),
        () => el('p', { class: 'tulisan' }, `${momen.length} momen, ${foto.length} foto`)));
      momen.forEach(m => halaman.push(lembar('momen',
        () => el('p', { class: 'tanggal' }, tanggalIndo(m.tanggal)),
        judulHalaman(m.judul),
        () => polaroid(m.foto, m.judul),
        () => bisaDiklik(el('p', { class: 'cerita ringkas' }, m.cerita || ''),
          () => bukaDetail(el('h3', {}, m.judul), gambar(m.foto, m.judul), el('p', { class: 'teks' }, m.cerita || ''))))));
      potong(foto, 4).forEach(grup => halaman.push(lembar('galeri',
        judulHalaman('Galeri Kelas ' + k),
        () => el('div', { class: 'kisi' }, grup.map(p => polaroid(p.url, p.caption))))));
    });

    const tambahan = urut(data.pages || []);
    if (tambahan.length) mulaiBab('Lainnya');
    tambahan.forEach(h => halaman.push(lembar('bebas',
      judulHalaman(h.judul),
      () => (h.foto ? polaroid(h.foto, h.judul) : null) || '',
      () => bisaDiklik(el('p', { class: 'cerita ringkas' }, h.isi || ''),
        () => bukaDetail(el('h3', {}, h.judul), el('p', { class: 'teks' }, h.isi || ''))))));

    // Kata-kata dari siswa: halaman terakhir sebelum sampul belakang.
    mulaiBab('Kata-Kata');
    const kata = urut(data.quotes || []);
    if (!kata.length) halaman.push(lembar('kata',
      judulHalaman('Kata-Kata dari Kami'),
      () => el('p', { class: 'tulisan' }, 'Halaman ini masih menunggu kata-kata dari kalian.')));
    potong(kata, 3).forEach(grup => halaman.push(lembar('kata',
      judulHalaman('Kata-Kata dari Kami'),
      () => el('div', { class: 'daftar-kata' }, grup.map(k => bisaDiklik(
        el('blockquote', { class: 'kutipan' },
          el('p', {}, k.isi || ''),
          el('footer', {}, el('b', {}, k.nama ? '— ' + k.nama : ''), k.jenis && el('span', {}, k.jenis))),
        () => bukaDetail(
          el('p', { class: 'tulisan teks' }, k.isi || ''),
          k.nama && el('h3', {}, '— ' + k.nama),
          k.jenis && el('p', {}, k.jenis))))))));

    // Halaman ajakan: siswa menulis pesan & kesan sendiri (disetujui admin dulu).
    halaman.push(lembar('kata kirim',
      judulHalaman('Giliran Kamu'),
      () => el('p', { class: 'tulisan' }, 'Belum ada tulisanmu di buku ini? Tinggalkan pesan dan kesanmu untuk teman-teman.'),
      () => el('button', { class: 'tombol-kirim', type: 'button', onclick: bukaKirim }, 'Tulis pesan & kesan'),
      () => el('p', { class: 'catatan-kirim' }, 'Tampil setelah disetujui admin.')));

    // Sampul belakang harus jadi halaman paling akhir (sisi kanan buku).
    if (halaman.length % 2 === 0) halaman.push(lembar('profil',
      judulHalaman('Untuk Kita'),
      () => el('p', { class: 'tulisan' }, 'Ke mana pun nanti melangkah, kita pernah satu kelas.')));
    mulaiBab('Penutup');
    halaman.push(lembar('sampul penutup',
      () => el('p', { class: 'sekolah' }, s.namaSekolah || ''),
      () => el('div', {}, el('h2', {}, 'Sampai Jumpa'), el('p', { class: 'tulisan' }, 'Bukunya selesai, ceritanya belum.')),
      () => el('p', { class: 'angkatan' }, [s.namaKelas, s.angkatan].filter(Boolean).join(' · ')),
      tombolAdmin));

    nav.replaceChildren(...bab.map(b => el('button', { onclick: () => pindah(b.index) }, b.label)));
    posisi = 0;
    tampil();
  }

  const buat = i => (halaman[i] ? halaman[i]() : el('article', { class: 'halaman blanko' }));
  const bulatkan = i => Math.max(0, Math.min(i, halaman.length - 1)) - (Math.max(0, Math.min(i, halaman.length - 1)) % perLayar());

  function tampil() {
    const n = perLayar();
    buku.classList.toggle('tunggal', n === 1);
    buku.replaceChildren(...Array.from({ length: n }, (_, k) => buat(posisi + k)));
    const akhir = Math.min(posisi + n, halaman.length);
    nomor.textContent = `Halaman ${posisi + 1}${akhir > posisi + 1 ? '–' + akhir : ''} dari ${halaman.length}`;
    document.getElementById('mundur').disabled = posisi === 0;
    document.getElementById('maju').disabled = posisi + n >= halaman.length;
    const aktif = bab.filter(b => b.index < posisi + n).pop();
    [...nav.children].forEach((t, i) => t.setAttribute('aria-current', bab[i] === aktif));
  }

  // Lembar kertas yang berputar di punggung buku (desktop) atau geser (HP).
  function pindah(tujuan) {
    tujuan = bulatkan(tujuan);
    if (sibuk || tujuan === posisi || !halaman.length) return;
    const maju = tujuan > posisi;
    if (tanpaAnimasi.matches) { posisi = tujuan; return tampil(); }
    sibuk = true;

    if (perLayar() === 1) {
      posisi = tujuan;
      tampil();
      buku.firstChild.animate(
        [{ transform: `translateX(${maju ? 100 : -100}%)`, opacity: 0.3 }, { transform: 'none', opacity: 1 }],
        { duration: 350, easing: 'ease-out' }).onfinish = () => (sibuk = false);
      return;
    }

    const lama = posisi;
    const depan = buat(maju ? lama + 1 : lama);
    const belakang = buat(maju ? tujuan : tujuan + 1);
    const balik = el('div', { class: 'balik ' + (maju ? 'kanan' : 'kiri') },
      el('div', { class: 'muka' }, depan), el('div', { class: 'muka punggung' }, belakang));
    // Di bawah lembar yang berputar sudah terlihat halaman tujuan.
    buku.replaceChildren(buat(maju ? lama : tujuan), buat(maju ? tujuan + 1 : lama + 1), balik);
    balik.animate(
      [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${maju ? -180 : 180}deg)` }],
      { duration: 700, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' }
    ).onfinish = () => { posisi = tujuan; sibuk = false; tampil(); };
  }

  document.getElementById('maju').onclick = () => pindah(posisi + perLayar());
  document.getElementById('mundur').onclick = () => pindah(posisi - perLayar());
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowRight') pindah(posisi + perLayar());
    if (e.key === 'ArrowLeft') pindah(posisi - perLayar());
  });
  let x0 = null;
  buku.addEventListener('touchstart', e => (x0 = e.touches[0].clientX), { passive: true });
  buku.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) pindah(posisi + (dx < 0 ? 1 : -1) * perLayar());
    x0 = null;
  });
  detail.addEventListener('click', e => { if (e.target === detail || e.target.closest('.tutup')) detail.close(); });
  layarKecil.addEventListener('change', () => { posisi = bulatkan(posisi); tampil(); });

  async function muat() {
    buku.replaceChildren(el('p', { class: 'status' }, 'Membuka buku...'));
    try {
      susun(await API.semua());
    } catch (err) {
      if (err.kodeError === 'KODE') {
        const input = el('input', { type: 'password', placeholder: 'Kode kelas', required: true, 'aria-label': 'Kode kelas' });
        buku.replaceChildren(el('form', { class: 'status', onsubmit: e => { e.preventDefault(); API.aturKode(input.value); muat(); } },
          el('p', {}, 'Buku ini khusus warga kelas. Masukkan kodenya.'), input, el('button', { class: 'tombol utama' }, 'Buka')));
      } else {
        buku.replaceChildren(el('p', { class: 'status' }, 'Gagal memuat: ' + err.message));
      }
    }
  }
  muat();
})();
