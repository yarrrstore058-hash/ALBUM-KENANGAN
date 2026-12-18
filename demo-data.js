// Contoh isi untuk mode demo. Semua nama di sini fiktif.
const DEMO_DATA = (() => {
  // Gambar contoh bergaya low poly.
  const foto = (warna, teks) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450"><rect width="600" height="450" fill="${warna}"/>` +
    '<path d="M0 0H260L130 170Z" fill="#fff" opacity=".12"/><path d="M260 0H600L430 140Z" fill="#000" opacity=".08"/>' +
    '<path d="M470 55 520 85V140L470 170 420 140V85Z" fill="#ffd29a"/><path d="M470 55V170L420 140V85Z" fill="#f2a65a"/>' +
    '<path d="M0 450 190 210 250 450Z" fill="#000" opacity=".22"/><path d="M190 210 380 450H250Z" fill="#000" opacity=".36"/>' +
    '<path d="M220 450 420 260 450 450Z" fill="#000" opacity=".14"/><path d="M420 260 600 450H450Z" fill="#000" opacity=".28"/>' +
    `<text x="300" y="425" font-family="sans-serif" font-weight="bold" font-size="30" text-anchor="middle" fill="#fff">${teks}</text></svg>`);
  const warna = ['#2a9d8f', '#e76f51', '#6d6a9c', '#4f7f5f', '#b85c7a', '#457b9d'];

  const students = ['Alya Putri', 'Bagas Pratama', 'Citra Lestari', 'Dimas Saputra', 'Eka Ramadhani', 'Fajar Nugroho'].map((nama, i) => ({
    id: 's' + i, nama, panggilan: nama.split(' ')[0], foto: foto(warna[i], nama.split(' ')[0]),
    citaCita: ['Dokter', 'Programmer', 'Guru', 'Arsitek', 'Desainer', 'Pilot'][i],
    pesan: 'Jangan lupa sama kita ya. Sampai ketemu di reuni!', instagram: '', urutan: i + 1,
  }));

  const moments = [
    ['1', 'Hari Pertama Masuk', '2023-07-17', 'Masih malu-malu, duduk sama orang yang belum dikenal. Siapa sangka bakal jadi sahabat.'],
    ['1', 'Lomba 17 Agustus', '2023-08-17', 'Kalah tarik tambang, tapi menang paling berisik.'],
    ['2', 'Study Tour', '2024-05-20', 'Bus penuh nyanyian dari berangkat sampai pulang.'],
    ['3', 'Perpisahan', '2026-05-30', 'Seragam penuh tanda tangan, mata penuh air.'],
  ].map(([kelas, judul, tanggal, cerita], i) => ({ id: 'm' + i, kelas, judul, tanggal, cerita, foto: foto(warna[i], judul) }));

  const photos = ['1', '1', '2', '2', '2', '3', '3'].map((kelas, i) => ({
    id: 'p' + i, kelas, url: foto(warna[i % 6], 'Kelas ' + kelas), caption: ['Jam kosong', 'Piket bareng', 'Kantin', 'Pramuka', 'Class meeting', 'Foto angkatan', 'Gladi bersih'][i], urutan: i + 1,
  }));

  return {
    settings: {
      judul: 'Buku Kenangan', namaSekolah: 'SMA Contoh Nusantara', namaKelas: 'XII IPA 1', angkatan: '2023 – 2026',
      tagline: 'Tiga tahun, satu cerita.', coverUrl: foto('#6f8f5f', 'Foto Kelas'),
      waliKelas: 'Ibu Sari', waliFoto: foto('#b56b6f', 'Wali Kelas'), waliPesan: 'Ibu bangga pernah jadi bagian dari perjalanan kalian. Tetap rendah hati dan saling jaga.',
      profilKelas: 'Kelas yang paling ramai di lorong, tapi paling kompak kalau ada acara. Enam kepala, seribu akal.',
    },
    students, moments, photos,
    quotes: [
      ['Alya Putri', 'Pesan moral', 'Jangan takut gagal. Yang bikin menyesal itu bukan salah jawaban, tapi tidak pernah mencoba.'],
      ['Bagas Pratama', 'Kata-kata', 'Teman datang dan pergi, tapi tawa di kelas ini bakal nempel terus.'],
      ['Citra Lestari', 'Pesan moral', 'Sekecil apa pun bantuanmu ke teman, itu bisa jadi alasan dia bertahan.'],
      ['Dimas Saputra', 'Kesan & pesan', 'Makasih buat tiga tahun yang berisik. Semoga kita semua sukses di jalan masing-masing.'],
    ].map(([nama, jenis, isi], i) => ({ id: 'q' + i, nama, jenis, isi, urutan: i + 1 })),
    kiriman: [{ id: 'k0', nama: 'Eka Ramadhani', jenis: 'Kesan & pesan', isi: 'Makasih buat semuanya. Semoga kita tetap kompak walau beda jalan.', waktu: new Date().toISOString() }],
    pages: [{ id: 'h0', judul: 'Kata-Kata Legendaris', isi: '"Bu, PR-nya dikumpulin besok aja ya?"\n\n"Sinyalnya jelek, Pak."', foto: '', urutan: 1 }],
  };
})();
