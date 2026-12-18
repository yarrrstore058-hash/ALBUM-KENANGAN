// Fungsi kecil yang dipakai album dan admin.

// Membuat elemen HTML dengan aman (teks tidak pernah dibaca sebagai HTML).
function el(tag, attr = {}, ...anak) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...anak.flat().filter(a => a != null && a !== false && a !== ''));
  return node;
}

// Hanya izinkan gambar dari https atau data gambar.
function urlAman(url) {
  return /^(https:\/\/|data:image\/)/i.test(url || '') ? url : '';
}

function gambar(url, alt = '') {
  const src = urlAman(url);
  if (!src) return el('div', { class: 'kosong' }, 'belum ada foto');
  return el('img', { src, alt, loading: 'lazy', referrerpolicy: 'no-referrer' });
}

function tanggalIndo(iso) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso || '')) return iso || '';
  return new Date(iso.slice(0, 10) + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function potong(daftar, ukuran) {
  const hasil = [];
  for (let i = 0; i < daftar.length; i += ukuran) hasil.push(daftar.slice(i, i + ukuran));
  return hasil;
}

// Ikon garis. Isinya tetap (bukan dari data), jadi aman dipakai lewat innerHTML.
const IKON = {
  kunci: '<rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  sampul: '<path d="M5 3h14v18H5zM9 3v18"/>',
  siswa: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3.5 3.5 0 0 1 0 7M18 14c2 1 3 3 3 6"/>',
  momen: '<path d="m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.6 3 1.3-6.2L3 9.5l6.3-.7z"/>',
  foto: '<rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 5-5 4 4 3-3 4 4"/>',
  halaman: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>',
  kutip: '<path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5"/>',
  tambah: '<path d="M12 5v14M5 12h14"/>',
  ubah: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  hapus: '<path d="M4 7h16M10 7V4h4v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  lihat: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  unduh: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
  unggah: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  keluar: '<path d="M10 4H4v16h6M15 8l5 4-5 4M20 12H9"/>',
};
function ikon(nama) {
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${IKON[nama] || ''}</svg>`;
  return t.content.firstChild;
}
