// Angka untuk Babak 2: kios. Setelah mengubahnya, jalankan: node alat/simulasi2.js
const DATA2 = {
  modal: 1200000,         // uang awal kios: sisa tabungan ditambah pinjaman tanpa bunga dari Dudu
  target: 12000000, targetRating: 4.3,
  lamaHari: 90,           // detik pada kecepatan 1x, terbagi menjadi dua sif
  antreMaks: 7, acak: .22, tebakCuaca: .75,
  pembeliDasar: 50,

  // sewa dibayar setiap Minggu malam dan naik setiap minggu
  lokasi: {
    kampus: { nama: 'Jalan Kampus', sewa: 900000, kerja: 1.1, libur: .75, siapa: { kelinci: 3, kancil: 1, kucing: .6 }, info: 'Ramai mahasiswa. Mereka suka minuman manis dan betah duduk, tetapi peka terhadap harga.' },
    kantor: { nama: 'Jalan Perkantoran', sewa: 1600000, kerja: 1.2, libur: .5, siapa: { kucing: 3, kancil: 1, kelinci: .4 }, info: 'Pembelinya bersedia membayar mahal, tetapi terburu-buru. Akhir pekan sepi.' },
    taman:  { nama: 'Jalan Taman', sewa: 1250000, kerja: .9, libur: 1.5, siapa: { kelinci: 1.4, kucing: 1.2, kancil: 1 }, info: 'Pembelinya beragam. Tempat ini paling ramai pada akhir pekan.' },
  },
  bon: { maks: 400000, bunga: .05 }, // bahan yang boleh dibayar nanti saat uang tidak cukup
  naikSewa: .22, dendaSewa: .2,

  sif: { pagi: { nama: 'Pagi' }, sore: { nama: 'Sore' } },
  bagian: { // lama: detik per pesanan untuk karyawan dengan keahlian 3
    kasir: { nama: 'Kasir', lama: 1, info: 'menerima pesanan' }, bar: { nama: 'Bar', lama: 1.3, info: 'membuat minuman' }, dapur: { nama: 'Dapur', lama: 2, info: 'membuat makanan' },
  },

  // Keahlian 1 sampai 5. Gaji dihitung per sif. kontrak: biaya merekrut satu kali.
  orang: {
    bubu:   { nama: 'Bubu',   kasir: 3, bar: 4, dapur: 2, ramah: 4, gaji: 0 },
    dudu:   { nama: 'Dudu',   kasir: 3, bar: 4, dapur: 3, ramah: 4, gaji: 55000, kontrak: 0 },
    melati: { nama: 'Melati', kasir: 5, bar: 2, dapur: 2, ramah: 5, gaji: 45000, kontrak: 0 },
    gembul: { nama: 'Gembul', kasir: 2, bar: 2, dapur: 4, ramah: 3, gaji: 35000, kontrak: 0 },
    berang: { nama: 'Berang', kasir: 1, bar: 5, dapur: 3, ramah: 1, gaji: 55000, kontrak: 0 },
    lala:   { nama: 'Lala',   kasir: 4, bar: 3, dapur: 1, ramah: 4, gaji: 40000, kontrak: 120000 },
    oyen:   { nama: 'Oyen',   kasir: 2, bar: 3, dapur: 5, ramah: 2, gaji: 48000, kontrak: 180000 },
    koko:   { nama: 'Koko',   kasir: 3, bar: 3, dapur: 3, ramah: 3, gaji: 32000, kontrak: 100000 },
  },
  tenaga: { sif: 17, istirahat: 38, lelah: 35, lambat: 1.5 },
  latih: { harga: 100000 }, // dikali jumlah pelatihan sebelumnya ditambah satu; keahlian naik satu tingkat

  // modal: biaya bahan per porsi. lama: pengali waktu. waktu: minat pada sif pagi dan sore.
  menu: {
    hitam:   { nama: 'Kopi hitam',     bagian: 'bar',   wajar: 8000,  modal: 2000, lama: .7,  waktu: [1.5, .7], suka: { kelinci: .6, kancil: 1.4, kucing: 1.3 } },
    kosu:    { nama: 'Kopi susu',      bagian: 'bar',   wajar: 12000, modal: 3500, lama: 1,   waktu: [1.2, 1],  suka: { kelinci: 1, kancil: 1, kucing: 1.2 } },
    eskosu:  { nama: 'Es kopi susu',   bagian: 'bar',   wajar: 14000, modal: 4000, lama: 1.1, waktu: [.8, 1.3], suka: { kelinci: 1.3, kancil: 1.1, kucing: 1 }, dingin: true },
    teh:     { nama: 'Es teh lemon',   bagian: 'bar',   wajar: 8000,  modal: 1500, lama: .5,  waktu: [.6, 1.3], suka: { kelinci: 1, kancil: 1.4, kucing: .6 }, dingin: true },
    matcha:  { nama: 'Es matcha',      bagian: 'bar',   wajar: 18000, modal: 6000, lama: 1.3, waktu: [.8, 1.2], suka: { kelinci: 1.6, kancil: .4, kucing: 1.1 }, dingin: true, resep: 300000 },
    cokelat: { nama: 'Es cokelat',     bagian: 'bar',   wajar: 16000, modal: 5000, lama: 1.2, waktu: [.6, 1.3], suka: { kelinci: 1.5, kancil: .8, kucing: .7 }, dingin: true, resep: 200000 },
    roti:    { nama: 'Roti bakar',     bagian: 'dapur', wajar: 14000, modal: 4500, lama: 1,   waktu: [1.6, .7], suka: { kelinci: 1.1, kancil: 1.2, kucing: 1.1 } },
    pisang:  { nama: 'Pisang goreng',  bagian: 'dapur', wajar: 12000, modal: 3500, lama: .9,  waktu: [.5, 1.6], suka: { kelinci: 1.2, kancil: 1.4, kucing: .7 }, resep: 150000 },
    kue:     { nama: 'Kue cokelat',    bagian: 'dapur', wajar: 20000, modal: 8000, lama: .4,  waktu: [.8, 1.2], suka: { kelinci: 1.1, kancil: .4, kucing: 1.6 }, resep: 250000 },
  },
  slot: 4, slotPapan: 2,        // jumlah menu yang dapat ditawarkan
  rumit: .05,                   // setiap menu di atas empat memperlambat semua bagian
  makan: .38,                   // peluang pembeli juga memesan makanan
  sisa: .5,                     // nilai bahan sisa yang masih dapat dipakai besok

  pemasok: {
    pasar: { nama: 'Pasar',  kali: .8,   goyang: .35, mutu: 2.4, info: 'Harganya murah, tetapi berubah setiap hari.' },
    agen:  { nama: 'Agen',   kali: 1,    goyang: 0,   mutu: 3.2, info: 'Harga dan mutunya stabil.' },
    kebun: { nama: 'Kebun',  kali: 1.4,  goyang: 0,   mutu: 4.8, info: 'Mutunya terbaik, tetapi mahal.' },
  },

  // Satu siasat dapat dipakai setiap hari. lawan: siasat Kopi Senin yang paling cocok dihadapi dengannya.
  siasat: {
    tanpa:   { nama: 'Tanpa siasat',   biaya: 0,      tarik: 1,    info: 'Berjualan seperti biasa.', ikon: 'i-harga' },
    diskon:  { nama: 'Diskon 15%',     biaya: 0,      tarik: 1.25, harga: .85, lawan: 'diskon', info: 'Pembeli bertambah, tetapi untung setiap porsi berkurang.', ikon: 'i-harga' },
    paket:   { nama: 'Paket hemat',    biaya: 20000,  tarik: 1.05, makan: 1.7, hargaMakan: .85, lawan: 'menu', info: 'Lebih banyak pembeli menambah makanan. Dapur akan lebih sibuk.', ikon: 'roti' },
    stempel: { nama: 'Kartu stempel',  biaya: 40000,  tarik: 1.02, langganan: 2.5, lawan: 'bujuk', info: 'Pelanggan tetap bertambah lebih cepat.', ikon: 'bintang' },
    iklan:   { nama: 'Iklan besar',    biaya: 130000, tarik: 1.35, lawan: 'iklan', info: 'Pembeli bertambah banyak selama satu hari.', ikon: 'i-promo' },
  },
  senin: { // siasat Kopi Senin berganti setiap 2 sampai 4 hari
    tenang: { nama: 'tidak melakukan apa-apa',      tekan: .97 }, diskon: { nama: 'memberi diskon besar',   tekan: .76, balas: .94 }, menu: { nama: 'menjual paket menu baru',  tekan: .8, balas: .96 },
    bujuk:  { nama: 'membujuk pelanggan tetapmu',   tekan: .82, balas: .97 }, iklan:  { nama: 'memasang iklan besar',  tekan: .78, balas: .96 },
  },
  langganan: { naik: .012, turun: .015, maks: .35 },

  upgrade: { // harga per tingkat
    kursi:   { nama: 'Meja dan kursi',  harga: [180000, 260000, 360000, 480000], ikon: 'meja-tamu', efek: 'Dua tempat duduk tambahan.' },
    kasir:   { nama: 'Mesin kasir',     harga: [250000], cepat: ['kasir', .7], ikon: 'mesin-kasir', efek: 'Kasir bekerja 30% lebih cepat.' },
    bar:     { nama: 'Mesin espresso',  harga: [450000, 850000], cepat: ['bar', .78], ikon: 'espresso2', efek: 'Bar bekerja 22% lebih cepat.' },
    dapur:   { nama: 'Kompor besar',    harga: [350000, 700000], cepat: ['dapur', .76], ikon: 'kompor2', efek: 'Dapur bekerja 24% lebih cepat.' },
    papan:   { nama: 'Papan menu besar', harga: [250000], ikon: 'i-menu', efek: 'Dua menu tambahan dapat ditawarkan.' },
    tanaman: { nama: 'Tanaman hias',    harga: [120000], nyaman: 10, ikon: 'tanaman', efek: 'Kenyamanan bertambah 10.' },
    kipas:   { nama: 'Kipas angin',     harga: [200000], nyaman: 15, ikon: 'kipas', efek: 'Kenyamanan bertambah 15.' },
    musik:   { nama: 'Pengeras suara',  harga: [220000], nyaman: 13, ikon: 'musik', efek: 'Kenyamanan bertambah 13.' },
    wifi:    { nama: 'Wi-Fi gratis',    harga: [300000], nyaman: 15, ikon: 'wifi', efek: 'Kenyamanan bertambah 15 dan mahasiswa lebih tertarik.' },
  },
  kursiAwal: 4, nyamanAwal: 20, lamaDuduk: 9, dudukPeluang: .5,

  buka: { jadwal: 1, menu: 1, bahan: 1, tim: 2, kios: 2, siasat: 4 },
  misi: [
    { nama: 'Kios dibuka', tugas: 'Selesaikan hari pertama di kios.', hadiah: 100000, tab: 'jadwal', ukur: 'hari', target: 1 },
    { nama: 'Tim lengkap', tugas: 'Isi ketiga bagian pada kedua sif selama satu hari.', hadiah: 100000, tab: 'jadwal', ukur: 'lengkap', target: 1 },
    { nama: 'Pelayanan cepat', tugas: 'Layani 75 pembeli dalam satu hari.', hadiah: 150000, tab: 'kios', ukur: 'layani', target: 75 },
    { nama: 'Balasan Si Senin', tugas: 'Tangkis siasat Kopi Senin dengan siasat yang tepat, tiga kali.', hadiah: 200000, tab: 'siasat', ukur: 'tangkis', target: 3 },
    { nama: 'Tempat yang nyaman', tugas: 'Capai kenyamanan 60.', hadiah: 200000, tab: 'kios', ukur: 'nyaman', target: 60 },
    { nama: 'Nama yang dikenal', tugas: 'Capai rating 4,3.', hadiah: 300000, tab: 'bahan', ukur: 'rating', target: 4.3 },
    { nama: 'Ramai setiap hari', tugas: 'Layani 1.600 pembeli sejak kios dibuka.', hadiah: 400000, tab: 'siasat', ukur: 'pembeli', target: 1600 },
    { nama: 'Coffee shop pertama', tugas: 'Kumpulkan Rp12.000.000 untuk membuka coffee shop.', hadiah: 0, tab: 'menu', ukur: 'uang', target: 12000000, rupiah: true },
  ],

  peluangKejadian: .7,
  kejadian: {
    bajak: { judul: 'Karyawan ditawari pindah', ikon: 'p-senin', syarat: 'orang', cerita: 'Si Senin menawari {orang} gaji yang lebih tinggi.', pilih: [
      { teks: 'Naikkan gajinya', gaji: 1.15, hasil: 'Dia tetap bekerja di kiosmu dengan gaji 15% lebih tinggi.' }, { teks: 'Biarkan dia memilih', peluang: .5, cuti: 3, balik: true, hasil: 'Dia menolak tawaran itu dan tetap setia.', gagal: 'Dia mencoba bekerja di tempat Si Senin selama tiga hari.' }] },
    listrik: { judul: 'Listrik padam', ikon: 'e-listrik', cerita: 'Listrik di seluruh jalan padam. Mesin kopi dan kompor bekerja lebih lambat.', pilih: [
      { teks: 'Sewa genset Rp120.000', uang: -120000, hasil: 'Genset menyala dan semua mesin kembali normal.' }, { teks: 'Bekerja pelan-pelan', lambat: 1.6, hasil: 'Tim bekerja lebih lambat sampai kios tutup.' }] },
    pengulas: { judul: 'Pengulas kuliner datang', ikon: 'e-selebgram', cerita: 'Seorang pengulas kuliner terkenal duduk di kiosmu. Kamu dapat menyuguhkan hidangan terbaik secara gratis.', pilih: [
      { teks: 'Suguhkan Rp60.000', uang: -60000, peluang: .7, rating: .1, ramai: 1.3, hasil: 'Ulasannya bagus dan pembeli mulai berdatangan!', gagal: 'Dia menulis ulasan yang biasa saja.' }, { teks: 'Layani seperti biasa', peluang: .4, rating: .04, hasil: 'Dia menyukai pelayananmu yang jujur.', gagal: 'Dia pergi tanpa menulis ulasan.' }] },
    rapat: { judul: 'Pesanan untuk rapat', ikon: 'e-rombongan', cerita: 'Sebuah kantor memesan 20 minuman untuk rapat dan membayar Rp220.000. Bar akan sibuk selama beberapa saat.', pilih: [
      { teks: 'Terima', uang: 220000, sibuk: 9, hasil: 'Pesanan rapat dikerjakan di bar.' }, { teks: 'Tolak', hasil: 'Bar kembali melayani antrean.' }] },
    periksa: { judul: 'Pemeriksaan kebersihan', ikon: 'e-iuran', cerita: 'Petugas kesehatan ingin memeriksa dapur sekarang juga.', pilih: [
      { teks: 'Izinkan', berhenti: 7, rating: .06, hasil: 'Dapur berhenti sebentar, tetapi kiosmu mendapat nilai bagus.' }, { teks: 'Minta waktu lain', uang: -80000, hasil: 'Kamu membayar biaya penjadwalan ulang Rp80.000.' }] },
    bocor: { judul: 'Atap bocor', ikon: 'e-bocor', cuaca: ['hujan'], cerita: 'Air hujan menetes di dekat meja pembeli.', pilih: [
      { teks: 'Perbaiki Rp150.000', uang: -150000, hasil: 'Atap sudah diperbaiki dan pembeli kembali nyaman.' }, { teks: 'Taruh ember', rating: -.12, hasil: 'Pembeli mengeluh karena lantainya basah.' }] },
  },
};
if (typeof module !== 'undefined') module.exports = DATA2;
