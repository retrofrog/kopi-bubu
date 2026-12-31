// Angka untuk Babak 5: jaringan nasional. Satu giliran adalah satu bulan, dan semua uang dalam juta rupiah.
// Setelah mengubahnya, jalankan: node alat/simulasi5.js
const DATA5 = {
  modal: 900, target: 18000,
  lamaMinggu: 3,          // detik per minggu pada kecepatan 1x; satu bulan berisi empat minggu
  acak: .08,
  bulan: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],

  // pasar: jumlah gerai yang dapat ditampung sebelum jenuh. daya: daya beli. selera: racikan yang paling disukai, lalu yang cukup disukai.
  // x, z: letak pada peta. rute: wilayah yang terhubung, lewat darat atau laut.
  wilayah: {
    sumut:      { nama: 'Sumatra Utara', x: 2.2, z: 7.2, pasar: 12, daya: .95, selera: ['kuat', 'seimbang'], rute: { sumsel: 'darat' } },
    sumsel:     { nama: 'Sumatra Selatan', x: 5.3, z: 3.9, pasar: 9, daya: .86, selera: ['kuat', 'manis'], rute: { sumut: 'darat', jakarta: 'laut' } },
    jakarta:    { nama: 'Jakarta', x: 7.4, z: 1.45, pasar: 22, daya: 1.2, selera: ['seimbang', 'manis'], rute: { sumsel: 'laut', jateng: 'darat', kalimantan: 'laut' } },
    jateng:     { nama: 'Jawa Tengah', x: 9.9, z: 1.35, pasar: 14, daya: .86, selera: ['manis', 'seimbang'], rute: { jakarta: 'darat', jatim: 'darat' } },
    jatim:      { nama: 'Jawa Timur', x: 12.4, z: 1.1, pasar: 16, daya: .98, selera: ['seimbang', 'kuat'], rute: { jateng: 'darat', bali: 'laut', kalimantan: 'laut', sulawesi: 'laut' } },
    bali:       { nama: 'Bali', x: 14.9, z: .95, pasar: 8, daya: 1.28, selera: ['seimbang', 'kuat'], rute: { jatim: 'laut' } },
    kalimantan: { nama: 'Kalimantan', x: 11.1, z: 6.2, pasar: 10, daya: 1.05, selera: ['manis', 'kuat'], rute: { jakarta: 'laut', jatim: 'laut', sulawesi: 'laut' } },
    sulawesi:   { nama: 'Sulawesi', x: 16.2, z: 6.6, pasar: 10, daya: .92, selera: ['kuat', 'manis'], rute: { jatim: 'laut', kalimantan: 'laut', papua: 'laut' } },
    papua:      { nama: 'Papua', x: 24.5, z: 4.6, pasar: 6, daya: 1.08, selera: ['kuat', 'seimbang'], rute: { sulawesi: 'laut' } },
  },
  racikan: { manis: { nama: 'Manis', info: 'Ringan dan mudah disukai.' }, seimbang: { nama: 'Seimbang', info: 'Aman untuk sebagian besar wilayah.' }, kuat: { nama: 'Kuat', info: 'Pekat dan berani.' } },
  cocok: [1.22, 1, .72],  // pengaruh racikan yang paling disukai, cukup disukai, dan kurang disukai

  selera: { jeda: 4 },     // setiap sekian bulan selera satu wilayah berubah
  tanpaDirektur: { maks: 1, mutu: -8, omzet: .7 }, // wilayah tanpa direktur tidak dapat membuka gerai melebihi jumlah ini

  gerai: { biaya: 110, omzet: 48, tetap: 35, biji: .8 },   // gerai milik sendiri; biji: ton per bulan
  waralaba: { gabung: 15, tetap: 2.5, royalti: .1, mutu: -24 }, // mutu: penurunan sasaran mutu jika semua gerai di wilayah itu waralaba

  // Kebun mitra. ton: panen rata-rata per bulan. puncak: bulan panen raya (1 sampai 12).
  kebun: {
    lampung:    { nama: 'Kebun Lampung', wilayah: 'sumsel', ton: 11, mutu: 52, harga: 2.1, puncak: 7, kontrak: 70 },
    temanggung: { nama: 'Kebun Temanggung', wilayah: 'jateng', ton: 8, mutu: 66, harga: 2.7, puncak: 8, kontrak: 80 },
    gayo:       { nama: 'Kebun Gayo', wilayah: 'sumut', ton: 10, mutu: 80, harga: 3.3, puncak: 11, kontrak: 130 },
    kintamani:  { nama: 'Kebun Kintamani', wilayah: 'bali', ton: 6, mutu: 84, harga: 3.6, puncak: 6, kontrak: 95 },
    toraja:     { nama: 'Kebun Toraja', wilayah: 'sulawesi', ton: 8, mutu: 88, harga: 3.8, puncak: 5, kontrak: 135 },
    wamena:     { nama: 'Kebun Wamena', wilayah: 'papua', ton: 5, mutu: 93, harga: 4.4, puncak: 4, kontrak: 100 },
  },
  lahan: { kali: [0, 1, 1.7, 2.5], harga: [1, .9, 1.3] }, // hasil panen pada tiap tingkat lahan, dan harganya dalam kelipatan kontrak
  musim: .6,              // seberapa jauh panen naik turun sepanjang tahun
  dunia: { harga: 6, mutu: 50, min: 4.2, maks: 9, borong: 60 }, // biji dari pasar dunia dibeli otomatis saat persediaan kurang
  gudang: { awal: 22, tambah: 25 },
  roastery: { harga: [160, 220, 340], ton: [0, 14, 30, 55] }, // tingkat 0 berarti belum ada
  ongkos: { darat: .9, laut: 2 },                              // juta per ton untuk setiap rute

  direktur: {
    melati: { nama: 'Melati', mutu: 4, tumbuh: 2, hemat: 2, gaul: 4, gaji: 9 }, gembul: { nama: 'Gembul', mutu: 3, tumbuh: 2, hemat: 5, gaul: 2, gaji: 8 }, koko: { nama: 'Koko', mutu: 3, tumbuh: 3, hemat: 3, gaul: 3, gaji: 8 },
    berang: { nama: 'Berang', mutu: 2, tumbuh: 5, hemat: 3, gaul: 1, gaji: 10 }, lala: { nama: 'Lala', mutu: 2, tumbuh: 3, hemat: 1, gaul: 5, gaji: 10 }, oyen: { nama: 'Oyen', mutu: 5, tumbuh: 1, hemat: 3, gaul: 2, gaji: 10 },
    mimi: { nama: 'Mimi', mutu: 4, tumbuh: 3, hemat: 3, gaul: 5, gaji: 14 }, bimo: { nama: 'Bimo', mutu: 5, tumbuh: 4, hemat: 3, gaul: 2, gaji: 14 }, tupai: { nama: 'Tupai', mutu: 3, tumbuh: 5, hemat: 5, gaul: 3, gaji: 14 },
  },
  direkturAwal: ['melati', 'gembul', 'koko'], rekrut: 5, // biaya merekrut dalam kelipatan gaji

  promosi: { biaya: 16, pangsa: 12, lemah: 6 },
  // Si Senin menambah kekuatan di wilayah incarannya. Jika pangsa pasar kita terlalu kecil, gerai kita mulai tutup.
  senin: { nama: 'Senin Group', kuat: 40, tambah: 11, alami: 2.3, tutup: 34, jeda: 3, perang: { gerai: 25, lama: 3, tekan: 9 } },

  // Setiap bulan direksi memilih satu dari tiga program.
  program: {
    audit:     { nama: 'Audit waralaba', ikon: 'i-menu', info: 'Mutu di semua wilayah yang memiliki waralaba naik 12.' },
    latih:     { nama: 'Akademi barista', ikon: 'i-tim', info: 'Sasaran mutu semua wilayah naik 4 untuk seterusnya.' },
    kampanye:  { nama: 'Kampanye nasional', ikon: 'i-promo', info: 'Kekuatan merek naik 9.' },
    riset:     { nama: 'Riset racikan', ikon: 'hitam', info: 'Satu racikan tambahan dapat dijual. Paling banyak tiga racikan.' },
    logistik:  { nama: 'Efisiensi logistik', ikon: 'van', info: 'Ongkos kirim turun 20% untuk seterusnya.' },
    gudang:    { nama: 'Gudang nasional', ikon: 'i-stok', info: 'Gudang dapat menyimpan 25 ton biji lebih banyak.' },
    lobi:      { nama: 'Lobi pemilik gedung', ikon: 'i-kantor', info: 'Kekuatan Senin Group turun 16 di tiga wilayah terkuatnya.' },
    pameran:   { nama: 'Pameran waralaba', ikon: 'cab-keluarga', info: 'Enam mitra waralaba tambahan mendaftar bulan ini.' },
    kontrak:   { nama: 'Kontrak biji dunia', ikon: 'e-pemasok', info: 'Harga biji pasar dunia terkunci di Rp4,2 juta per ton selama enam bulan.' },
    beasiswa:  { nama: 'Beasiswa direktur', ikon: 'w-dudu', info: 'Satu keahlian setiap direktur naik.' },
    digital:   { nama: 'Aplikasi nasional', ikon: 'e-selebgram', info: 'Penjualan semua gerai naik 5% untuk seterusnya.' },
    hibah:     { nama: 'Dana pengembangan', ikon: 'i-uang', info: 'Menerima Rp180 juta dari program pemerintah.' },
  },

  tab: { wilayah: 1, pasokan: 1, direksi: 2, program: 1, pesaing: 3 },
  misi: [
    { nama: 'Bulan pertama', tugas: 'Selesaikan bulan pertama sebagai pemimpin nasional.', hadiah: 60, tab: 'wilayah', ukur: 'bulan', target: 1 },
    { nama: 'Menyeberang', tugas: 'Buka gerai di tiga wilayah.', hadiah: 80, tab: 'wilayah', ukur: 'wilayah', target: 3 },
    { nama: 'Dari kebun sendiri', tugas: 'Penuhi seluruh kebutuhan biji dari kebun mitra selama satu bulan dengan 15 gerai atau lebih.', hadiah: 120, tab: 'pasokan', ukur: 'mandiri', target: 1 },
    { nama: 'Mitra tepercaya', tugas: 'Miliki 10 gerai waralaba dengan mutu rata-rata 55 atau lebih.', hadiah: 120, tab: 'wilayah', ukur: 'mitra', target: 10 },
    { nama: 'Tuan rumah', tugas: 'Kuasai pangsa pasar 60% di tiga wilayah.', hadiah: 150, tab: 'pesaing', ukur: 'kuasa', target: 3 },
    { nama: 'Lima puluh gerai', tugas: 'Miliki 50 gerai di seluruh Indonesia.', hadiah: 250, tab: 'wilayah', ukur: 'gerai', target: 50 },
    { nama: 'Dari Sumatra sampai Papua', tugas: 'Buka gerai di kesembilan wilayah.', hadiah: 300, tab: 'wilayah', ukur: 'wilayah', target: 9 },
    { nama: 'Kebun yang luas', tugas: 'Penuhi seluruh kebutuhan biji dari kebun mitra selama satu bulan dengan 80 gerai atau lebih.', hadiah: 400, tab: 'pasokan', ukur: 'luas', target: 1 },
    { nama: 'Perusahaan raksasa', tugas: 'Kumpulkan Rp18 miliar untuk membangun kantor pusat.', hadiah: 0, tab: 'program', ukur: 'uang', target: 18000, rupiah: true },
  ],

  peluangKejadian: .6,
  kejadian: {
    badai:   { judul: 'Badai di laut', ikon: 'e-badai', cerita: 'Kapal tidak dapat berlayar selama beberapa hari. Pengiriman melalui laut akan terlambat.', pilih: [{ teks: 'Kirim melalui udara Rp35 juta', uang: -35, hasil: 'Biji kopi tetap tiba tepat waktu.' }, { teks: 'Tunggu badai reda', laut: .55, hasil: 'Wilayah seberang laut kekurangan biji bulan ini.' }] },
    beku:    { judul: 'Harga biji dunia melonjak', ikon: 'e-naik', cerita: 'Gagal panen di luar negeri membuat harga biji di pasar dunia melonjak.', pilih: [{ teks: 'Borong sekarang Rp60 juta', uang: -60, biji: 14, dunia: 1.8, hasil: 'Gudang terisi 14 ton sebelum harganya makin tinggi.' }, { teks: 'Andalkan kebun mitra', dunia: 1.8, hasil: 'Semoga panen kebun mitra mencukupi.' }] },
    skandal: { judul: 'Video dapur kotor', ikon: 'e-selebgram', syarat: 'waralaba', cerita: 'Video dapur sebuah gerai waralaba di {wilayah} menyebar luas.', pilih: [{ teks: 'Perbaiki semuanya Rp50 juta', uang: -50, mutu: 10, hasil: 'Tindakan cepat kita dipuji pelanggan.' }, { teks: 'Minta maaf di media', merek: -6, mutu: -6, hasil: 'Permintaan maaf diterima, tetapi kepercayaan pelanggan menurun.' }] },
    artis:   { judul: 'Artis menyukai kopi kita', ikon: 'bintang', cerita: 'Seorang artis terkenal bersedia menjadi wajah Kopi Bubu selama sebulan.', pilih: [{ teks: 'Kontrak Rp70 juta', uang: -70, merek: 9, hasil: 'Iklannya ditonton jutaan orang.' }, { teks: 'Kirim ucapan terima kasih', merek: 1, hasil: 'Dia tetap membeli kopi kita sesekali.' }] },
    buruh:   { judul: 'Upah minimum naik', ikon: 'i-tim', cerita: 'Pemerintah menaikkan upah minimum. Gerai milik sendiri harus menyesuaikan.', pilih: [{ teks: 'Naikkan upah semua', perGerai: -3, mutuSemua: 4, hasil: 'Karyawan bekerja dengan lebih bersemangat.' }, { teks: 'Ikuti batas terendah', perGerai: -1, mutuSemua: -3, hasil: 'Sebagian karyawan merasa kecewa.' }] },
    festival: { judul: 'Festival kopi Nusantara', ikon: 'e-acara', cerita: 'Festival kopi terbesar diadakan di {wilayah}. Semua mata tertuju ke sana.', pilih: [{ teks: 'Menjadi sponsor utama Rp45 juta', uang: -45, pangsa: 14, merek: 3, hasil: 'Nama Kopi Bubu terpampang di mana-mana.' }, { teks: 'Buka stan kecil', pangsa: 4, hasil: 'Stan kita cukup ramai.' }] },
  },
};
if (typeof module !== 'undefined') module.exports = DATA5;
