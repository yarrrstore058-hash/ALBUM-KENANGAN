# Buku Kenangan Kelas 1–3

## Coba dulu (mode demo)
Buka `index.html` di browser. Tombol **Admin** ada di sampul belakang buku (menu Penutup), password `admin123`.
Di mode demo, perubahan hanya tersimpan di browser kamu. Orang lain tidak melihatnya.

## Struktur file (semua dalam 1 folder)
| File | Isi |
|---|---|
| index.html, album.css, album.js | Halaman album (halaman terakhir = Kata-Kata dari siswa) |
| admin.html, admin.css, admin.js | Dasbor admin |
| base.css | Warna dan gaya dasar |
| config.js | **URL database diisi di sini** |
| api.js, utils.js, demo-data.js | Baca/simpan data, fungsi bantu, data contoh |
| bg.svg, sampul.svg, kertas.svg, aksen.svg | Latar low poly |
| Code.gs | Backend Google (ditempel di Apps Script) |

## Sambungkan ke Google (sekitar 10 menit)
1. Buat Google Sheet baru, lalu menu **Extensions > Apps Script**.
2. Hapus isi `Code.gs`, tempel isi `Code.gs`, Save.
3. **Project Settings (ikon gerigi) > Script Properties**, tambahkan:
   - `ADMIN_PASSWORD` = password admin (buat yang panjang)
   - `KODE_KELAS` = kode untuk melihat album (opsional, disarankan)
4. Di editor, pilih fungsi `setup`, klik **Run**, izinkan akses. Tab sheet dan folder foto dibuat otomatis.
5. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**.
6. Salin URL yang berakhiran `/exec`, tempel ke `config.js` pada `API_URL`.
7. Buka album, klik Admin di sampul belakang, login, isi datanya.

Pesan & kesan dari siswa: halaman "Giliran Kamu" di akhir buku punya tombol **Tulis pesan & kesan**. Pesan yang masuk belum tampil di buku. Admin membukanya di menu **Pesan Masuk**, lalu klik **Setujui & tampilkan** (pindah ke Kata-Kata), **Edit** (rapikan dulu), atau **Tolak**. Tab `kiriman` di Sheet dibuat otomatis. Pembatasan: maksimal 40 pesan per jam, 200 pesan dalam antrian, dan isian jebakan anti-bot. Kalau `KODE_KELAS` diisi, pengirim juga harus sudah memasukkan kode itu.

Menambah kata-kata: login admin, buka menu **Kata-Kata**, klik **Tambah**. Tab `quotes` di Sheet dibuat otomatis.

**Wajib setelah update ini:** tempel ulang `Code.gs`, lalu Deploy > Manage deployments > Edit > Version: New version. Kalau tidak, tombol kirim akan gagal.

Kalau `Code.gs` diubah: **Deploy > Manage deployments > Edit > Version: New version** (URL tetap sama).

## Online-kan lewat GitHub Pages
1. Buat repository baru, lalu **Add file > Upload files**, seret semua file, **Commit changes**.
2. **Settings > Pages > Source: Deploy from a branch**, pilih `main` dan `/ (root)`, lalu Save.
3. Tunggu beberapa menit sampai alamat websitenya muncul.

## Catatan privasi
- Foto di Drive diatur "siapa saja yang punya link bisa lihat". `KODE_KELAS` melindungi daftar isi album,
  tapi tidak melindungi link foto yang sudah terlanjur dibagikan.
- Jangan isi alamat rumah atau nomor HP siswa. Minta izin dulu sebelum memasang foto orang.
- Menghapus data di admin tidak menghapus file fotonya. Hapus manual di folder "Foto Buku Kenangan".
