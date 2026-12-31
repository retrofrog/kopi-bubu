// Semua angka yang menentukan keseimbangan game ada di sini.
// Setelah mengubahnya, jalankan: node alat/simulasi.js
const DATA = {
  modalAwal: 200000,
  harum: 4,               // batas rating harian yang dihitung untuk Misi 6; harinya tidak harus berurutan
  target: 2500000,        // tabungan untuk membuka kios
  lamaHari: 60,           // detik pada kecepatan 1x
  pinjamanDudu: 100000,
  antreMaks: 6,
  pembeliDasar: 29,       // orang yang tertarik per hari pada rating 3, sebelum pengali lokasi
  dadakan: 1.5,           // pengali harga bahan yang dibeli saat gerobak buka

  namaHari: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],

  bahan: {
    kopi: { nama: 'Kopi', harga: 1500, awet: true },
    susu: { nama: 'Susu', harga: 1000, awet: true, basi: true },
    es:   { nama: 'Es',   harga: 500,  awet: false },
  },

  // Pemasok biji kopi. kali: pengali harga kopi. mutu: 1 sampai 5, memengaruhi rating dan harga yang diterima pembeli.
  biji: {
    hemat:   { nama: 'Hemat',   kali: .65, mutu: 2,   info: 'Murah, tetapi rating mudah turun.' },
    standar: { nama: 'Standar', kali: 1,   mutu: 3,   info: 'Mutu dan harganya seimbang.' },
    premium: { nama: 'Premium', kali: 1.8, mutu: 4.8, info: 'Mahal, tetapi pembeli lebih puas.' },
  },
  pasar: { goyang: .5, pulih: .25, min: .7, maks: 1.55 }, // harga bahan berubah setiap hari di sekitar harga biasa
  gudang: 160,            // porsi bahan yang dapat disimpan
  tebakCuaca: .75,        // ketepatan perkiraan cuaca besok

  // Cicilan gerobak dibayar setiap Minggu malam dan terus naik sampai lunas setelah 3 kali. Dua kali berturut-turut gagal membayar berarti gerobak ditarik.
  cicilan: { awal: 190000, naik: 175000, denda: .2, kali: 3 },

  // Gerobak aus setiap hari. Kondisi buruk memperlambat kerja dan dapat membuat gerobak rusak.
  rawat: { harian: 7, perGelas: .07, hujan: 4, jelek: 50, parah: 25, lambatJelek: 1.3, lambatParah: 1.7, biaya: 700 },

  // Pesaing berpindah tempat setiap hari dan membagi pembeli di lokasi yang sama.
  lawan: { nama: 'Kopi Senin', ikut: .55, murah: .71, rentang: .32 },

  latih: { harga: 40000, maks: 3, cepat: .9, ramah: .7, gaji: .12 }, // setiap pelatihan juga menaikkan gaji

  acak: .3,               // jumlah pembeli sebenarnya dapat meleset sejauh ini dari perkiraan

  // lama: pengali waktu membuat
  menu: {
    hitam:  { nama: 'Kopi hitam',   resep: ['kopi'],               wajar: 5000, lama: .8 },
    kosu:   { nama: 'Kopi susu',    resep: ['kopi', 'susu'],       wajar: 7000, lama: 1 },
    eskosu: { nama: 'Es kopi susu', resep: ['kopi', 'susu', 'es'], wajar: 8000, lama: 1.15, butuh: 'boks' },
  },

  // tahan: toleransi terhadap harga. peka: seberapa besar pengaruh mutu kopi. sabar: detik menunggu.
  pembeli: {
    kancil: { nama: 'Pengemudi ojek',      tahan: 1,    peka: .035, sabar: 9,  suka: { hitam: 1.4, kosu: 1, eskosu: 1.2 } },
    kelinci: { nama: 'Mahasiswa', tahan: .88,  peka: .015, sabar: 16, suka: { hitam: .8, kosu: 1.2, eskosu: 1.4 } },
    kucing: { nama: 'Pekerja kantoran', tahan: 1.2, peka: .06, sabar: 11, suka: { hitam: 1.2, kosu: 1.2, eskosu: 1 } },
  },

  // kerja dan libur: keramaian pada Senin-Jumat dan Sabtu-Minggu
  lokasi: {
    kampus:  { nama: 'Depan kampus', sewa: 10000, kerja: 1,    libur: .55, hujan: .8,  siapa: { kelinci: 3, kancil: 1, kucing: .3 },  info: 'Tempat ini ramai pada hari kerja. Mahasiswa mudah pergi jika harganya mahal.' },
    kantor:  { nama: 'Perkantoran',  sewa: 30000, kerja: 1.15, libur: .3,  hujan: .85, siapa: { kucing: 3, kancil: 1.2, kelinci: .3 }, info: 'Pekerja kantoran bersedia membayar lebih mahal, tetapi tempat ini sepi pada Sabtu dan Minggu.' },
    taman:   { nama: 'Taman kota',   sewa: 20000, kerja: .75,  libur: 1.6, hujan: .4,  siapa: { kelinci: 1.4, kancil: 1, kucing: 1 },  info: 'Tempat ini ramai pada akhir pekan, tetapi sepi saat hujan.' },
    stasiun: { nama: 'Stasiun',      sewa: 55000, kerja: 1.6,  libur: 1.3, hujan: 1,   siapa: { kancil: 2, kucing: 2, kelinci: 1 }, sabar: .8, rating: 4, info: 'Tempat ini selalu ramai, tetapi pembelinya terburu-buru.' },
  },
  langganan: { naik: .06, turun: .02, maks: .3 }, // tambahan pembeli kalau sering jualan di tempat yang sama

  cuaca: {
    cerah: { nama: 'Cerah', peluang: .52, ramai: 1,   suka: { hitam: 1,   kosu: 1,   eskosu: 1 } },
    panas: { nama: 'Panas', peluang: .28, ramai: 1.1, suka: { hitam: .5,  kosu: .7,  eskosu: 2.6 } },
    hujan: { nama: 'Hujan', peluang: .2,  ramai: 1,   suka: { hitam: 1.6, kosu: 1.5, eskosu: .25 } },
  },

  bubu: { lama: 3, ramah: 3 }, // detik per gelas
  tim: {
    gembul: { nama: 'Gembul', lama: 4, ramah: 3, gaji: 20000, info: 'Kerjanya lambat, tetapi gajinya rendah.' },
    melati: { nama: 'Melati', lama: 3.4, ramah: 5, gaji: 30000, info: 'Pembeli menyukainya sehingga rating cepat naik.' },
    dudu:   { nama: 'Dudu',   lama: 2.6, ramah: 4, gaji: 45000, info: 'Dia cepat, ramah, dan dapat diandalkan.' },
    berang: { nama: 'Berang', lama: 1.9, ramah: 1, gaji: 50000, info: 'Dia paling cepat, tetapi kurang ramah kepada pembeli.' },
  },
  tenaga: { kerja: 24, istirahat: 45, lelah: 35, lambat: 1.6 },

  promo: {
    brosur: { nama: 'Bagikan brosur',  harga: 12000, naik: 1.25, lama: 1, info: 'Jumlah pembeli bertambah 25% hari ini.' },
    iklan:  { nama: 'Iklan media sosial', harga: 45000, naik: 1.25, lama: 4, info: 'Jumlah pembeli bertambah 25% selama 4 hari.' },
  },

  upgrade: {
    boks:    { nama: 'Kotak es',        harga: 40000,  ramai: 1.2, efek: 'Kamu dapat menjual es kopi susu. Jumlah pembeli bertambah 20%.' },
    teko:    { nama: 'Teko leher angsa', harga: 70000, cepat: .78, efek: 'Seluruh tim membuat kopi lebih cepat.' },
    spanduk: { nama: 'Spanduk',        harga: 90000,  ramai: 1.25, efek: 'Jumlah pembeli bertambah 25%.' },
    bangku:  { nama: 'Bangku plastik', harga: 100000, sabar: 1.4, efek: 'Pembeli menunggu dengan lebih sabar.' },
    meja:    { nama: 'Meja tambahan',  harga: 120000, efek: 'Dua karyawan dapat bekerja pada hari yang sama.' },
    gudang:  { nama: 'Gudang kecil',   harga: 110000, muat: 140, efek: 'Tempat penyimpanan bahan bertambah 140 porsi.' },
  },

  // Misi membuka fitur satu per satu. Misi 1 adalah tutorial (lihat tutorial.js).
  buka: { lokasi: 1, stok: 1, harga: 1, tim: 2, alat: 3, biji: 4, promo: 5, lawan: 5, latih: 6 },
  misi: [
    { nama: 'Hari pertama', tugas: 'Selesaikan hari pertama bersama Dudu.', hadiah: 25000, tab: 'lokasi', ukur: 'hari', target: 1 },
    { nama: 'Bantuan pertama', tugas: 'Pekerjakan satu karyawan selama satu hari.', hadiah: 20000, tab: 'tim', ukur: 'karyawan', target: 1 },
    { nama: 'Menu dingin', tugas: 'Beli kotak es, lalu jual 10 es kopi susu.', hadiah: 30000, tab: 'alat', ukur: 'eskosu', target: 10 },
    { nama: 'Tanggal jatuh tempo', tugas: 'Bayar cicilan gerobak pada Minggu malam.', hadiah: 30000, tab: 'stok', ukur: 'cicilan', target: 1 },
    { nama: 'Pesaing datang', tugas: 'Jual lebih banyak daripada Kopi Senin di tempat yang sama, dua kali.', hadiah: 50000, tab: 'harga', ukur: 'unggul', target: 2 },
    { nama: 'Disukai pembeli', tugas: 'Tutup empat hari dengan rating 4 atau lebih.', hadiah: 60000, tab: 'tim', ukur: 'harum', target: 4, baru: true },
    { nama: 'Hari yang ramai', tugas: 'Raih untung bersih Rp200.000 dalam satu hari.', hadiah: 80000, tab: 'lokasi', ukur: 'untung', target: 200000, rupiah: true, baru: true },
    { nama: 'Ratusan gelas', tugas: 'Jual 900 gelas kopi sejak hari pertama.', hadiah: 100000, tab: 'stok', ukur: 'gelas', target: 900 },
    { nama: 'Milik sendiri', tugas: 'Lunasi cicilan gerobak.', hadiah: 120000, tab: 'harga', ukur: 'lunas', target: 3 },
    { nama: 'Kios pertama', tugas: 'Kumpulkan Rp2.500.000 untuk membuka kios.', hadiah: 0, tab: 'harga', ukur: 'uang', target: 2500000, rupiah: true },
  ],

  // Kejadian di tengah hari. Akibat tiap pilihan diterapkan oleh mesin.js.
  peluangKejadian: .75,
  kejadian: {
    rombongan: { judul: 'Pesanan rombongan', cerita: 'Sebuah kantor ingin memesan 10 kopi susu sekaligus, tetapi meminta diskon 20%.', pilih: [
      { teks: 'Terima', butuh: { kopi: 10, susu: 10 }, rombongan: { n: 10, diskon: .2 }, hasil: 'Pesanan rombongan sudah dibayar.' }, { teks: 'Tolak', hasil: 'Kamu kembali melayani antrean.' }] },
    pemasok: { judul: 'Kopi murah', cerita: 'Seorang pemasok memiliki sisa 30 porsi kopi. Dia menjualnya seharga Rp30.000, padahal harga biasanya Rp45.000.', pilih: [
      { teks: 'Beli', uang: -30000, stok: { kopi: 30 }, hasil: 'Stok kopi bertambah 30.' }, { teks: 'Tolak', hasil: 'Pemasok itu menawarkannya kepada pedagang lain.' }] },
    selebgram: { judul: 'Selebgram datang', cerita: 'Seorang selebgram meminta satu kopi susu gratis. Dia berjanji mengunggah foto gerobakmu, tetapi janjinya belum tentu ditepati.', pilih: [
      { teks: 'Beri gratis', butuh: { kopi: 1, susu: 1 }, stok: { kopi: -1, susu: -1 }, peluang: .6, ramai: 1.35, hasil: 'Banyak orang melihat unggahannya. Pembeli bertambah!', gagal: 'Dia tidak mengunggah apa pun.' }, { teks: 'Minta dia membayar', hasil: 'Dia batal membeli.' }] },
    gerimis: { judul: 'Hujan mendadak', cuaca: ['cerah', 'panas'], cerita: 'Hujan turun tiba-tiba dan orang-orang mulai berteduh.', pilih: [
      { teks: 'Sewa tenda Rp20.000', uang: -20000, hasil: 'Orang-orang berteduh di tendamu sambil minum kopi.', ramai: 1.1 }, { teks: 'Tidak perlu', ramai: .5, hasil: 'Jalanan menjadi sepi.' }] },
    iuran: { judul: 'Iuran kebersihan', cerita: 'Pengurus lingkungan menagih iuran kebersihan Rp15.000.', pilih: [
      { teks: 'Bayar', uang: -15000, rating: .05, hasil: 'Tempat di sekitar gerobakmu menjadi lebih bersih.' }, { teks: 'Tolak', rating: -.2, hasil: 'Sampah menumpuk dan para pembeli mengeluh.' }] },
    keluhan: { judul: 'Keluhan pembeli', cerita: 'Kopi seorang pembeli tumpah karena tutup gelasnya longgar.', pilih: [
      { teks: 'Ganti kopinya', butuh: { kopi: 1, susu: 1 }, stok: { kopi: -1, susu: -1 }, rating: .08, hasil: 'Dia senang dan memberikan ulasan yang bagus.' }, { teks: 'Hanya minta maaf', rating: -.12, hasil: 'Dia pergi dengan kecewa.' }] },
    acara: { judul: 'Acara di dekat gerobak', cerita: 'Panitia sebuah acara menawarkan tempat berjualan di dekat panggung dengan sewa Rp35.000.', pilih: [
      { teks: 'Ikut', uang: -35000, ramai: 1.8, hasil: 'Banyak pengunjung acara mendatangi gerobakmu.' }, { teks: 'Lewatkan', hasil: 'Kamu tetap berjualan di tempat semula.' }] },
    sakit: { judul: 'Karyawan kurang sehat', syarat: 'kru', cerita: 'Seorang karyawan merasa pusing, tetapi antrean masih panjang.', pilih: [
      { teks: 'Suruh pulang', pulang: true, rating: .04, hasil: 'Dia pulang untuk beristirahat. Tim bekerja dengan satu orang lebih sedikit.' }, { teks: 'Minta bertahan', tenaga: -45, rating: -.08, hasil: 'Dia tetap bekerja, tetapi tenaganya terkuras.' }] },
    wisata: { judul: 'Bus wisata berhenti', cerita: 'Rombongan wisatawan turun dari bus. Mereka terburu-buru dan ingin segera dilayani.', pilih: [
      { teks: 'Layani mereka', ramai: 2, rating: -.03, hasil: 'Para wisatawan mulai mengantre. Bersiaplah!' }, { teks: 'Tolak dengan sopan', rating: .02, hasil: 'Pelanggan tetapmu senang karena antreannya tidak panjang.' }] },
    rusak: { judul: 'Roda gerobak rusak', syarat: 'rusak', cerita: 'Gerobak yang jarang dirawat akhirnya rusak. Tukang meminta Rp60.000 untuk memperbaikinya sekarang.', pilih: [
      { teks: 'Perbaiki', uang: -60000, kondisi: 45, hasil: 'Gerobak kembali berfungsi.' }, { teks: 'Tutup hari ini', tutup: true, hasil: 'Gerobak terpaksa tutup lebih cepat.' }] },
  },
};
if (typeof module !== 'undefined') module.exports = DATA;
