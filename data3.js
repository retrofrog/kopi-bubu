// Angka untuk Babak 3: coffee shop. Setelah mengubahnya, jalankan: node alat/simulasi3.js
const DATA3 = {
  modal: 3500000, target: 60000000,
  lamaHari: 100, antreMaks: 6, lobiMaks: 4, acak: .22, tebakCuaca: .75,
  sewa: 4200000, naikSewa: .2, dendaSewa: .2,
  harum: 4.3, // batas rating harian yang dihitung untuk Misi 6; harinya tidak harus berurutan
  kolom: 8, baris: 4,

  // dasar: jumlah rombongan per hari saat pamor 50. orang: kemungkinan ukuran rombongan. suka: pengaruh suasana terhadap kecocokan meja.
  segmen: {
    kelinci: { nama: 'Mahasiswa', dasar: 20, orang: [1, 1, 2], makan: .35, tahan: .92, sabar: 20, lama: 12, kerja: 1.1, libur: .8, sif: [.8, 1.2], suka: { colok: 2, tenang: 1, hangat: .3, ramai: -.3, main: -1 }, info: 'Ingin dekat stopkontak dan suasana tenang.' },
    kucing:  { nama: 'Pekerja', dasar: 18, orang: [1, 1, 2], makan: .45, tahan: 1.28, sabar: 14, lama: 9, kerja: 1.35, libur: .4, sif: [1.4, .6], suka: { colok: 1, tenang: 1.7, hangat: .3, ramai: -1.5, main: -2 }, info: 'Ingin meja yang tenang dan jauh dari keramaian.' },
    rubah:   { nama: 'Pasangan', dasar: 13, orang: [2], makan: .5, tahan: 1.12, sabar: 18, lama: 10, kerja: .75, libur: 1.4, sif: [.5, 1.5], suka: { hangat: 2, tenang: .4, ramai: .3, main: -.9 }, info: 'Ingin suasana hangat dengan lampu, sofa, dan tanaman.' },
    domba:   { nama: 'Keluarga', dasar: 10, orang: [3, 3, 4], makan: .75, tahan: 1.02, sabar: 17, lama: 10, kerja: .55, libur: 1.8, sif: [.9, 1.1], suka: { main: 2.2, ramai: .6, hangat: .5, tenang: -.3 }, info: 'Datang bertiga atau berempat dan ingin dekat sudut bermain.' },
  },
  antar: { dasar: 34, potong: .92, nama: 'Pesan antar' }, // pengemudi ojek mengambil pesanan tanpa duduk

  // aura: suasana yang disebarkan ke meja di sekitarnya. Penuh pada jarak satu petak, setengah pada jarak dua petak.
  perabot: {
    kecil:    { nama: 'Meja kecil', gambar: 'meja-tamu', lebar: 1, kursi: 2, harga: 120000, info: 'Tempat untuk dua orang.' },
    kerja:    { nama: 'Meja kerja', gambar: 'meja-kerja', lebar: 1, kursi: 2, harga: 240000, milik: { colok: 1.2, tenang: .3 }, info: 'Tempat untuk dua orang dan sudah memiliki stopkontak.' },
    besar:    { nama: 'Meja besar', gambar: 'meja-besar', lebar: 2, kursi: 4, harga: 260000, info: 'Tempat untuk empat orang.' },
    sofa:     { nama: 'Sofa', gambar: 'sofa', lebar: 2, kursi: 3, harga: 420000, milik: { hangat: 1.4 }, info: 'Tempat hangat untuk tiga orang.' },
    tanaman:  { nama: 'Tanaman hias', gambar: 'tanaman', lebar: 1, harga: 90000, aura: { hangat: .8, tenang: .4 }, info: 'Membuat suasana lebih hangat dan sedikit lebih tenang.' },
    lampu:    { nama: 'Lampu hias', gambar: 'lampu-hias', lebar: 1, harga: 170000, aura: { hangat: 1.6 }, info: 'Membuat suasana jauh lebih hangat.' },
    rak:      { nama: 'Rak buku', gambar: 'rak-buku', lebar: 1, harga: 250000, aura: { tenang: 1.7 }, info: 'Membuat suasana jauh lebih tenang.' },
    colokan:  { nama: 'Stopkontak', gambar: 'colokan', lebar: 1, harga: 200000, aura: { colok: 1.8 }, info: 'Mahasiswa dan pekerja senang duduk di dekatnya.' },
    sekat:    { nama: 'Sekat tanaman', gambar: 'sekat', lebar: 1, harga: 150000, aura: { tenang: .8 }, redam: .5, info: 'Meredam setengah keramaian untuk meja di sebelahnya.' },
    panggung: { nama: 'Panggung musik', gambar: 'panggung', lebar: 2, harga: 900000, aura: { ramai: 1.8, hangat: .7 }, info: 'Membuat suasana ramai. Diperlukan untuk acara musik.' },
    main:     { nama: 'Sudut bermain', gambar: 'main', lebar: 2, harga: 650000, aura: { main: 2, ramai: 1 }, info: 'Disukai keluarga, tetapi mengganggu pekerja.' },
  },
  denahAwal: [['kecil', 1, 1], ['kecil', 3, 1], ['kecil', 5, 1], ['kecil', 1, 3], ['besar', 4, 3], ['tanaman', 0, 2]],
  tetap: [{ k: 0, b: 0, lebar: 4, aura: { ramai: .7 } }, { k: 7, b: 0, lebar: 1, aura: { ramai: .9 } }], // meja pelayanan dan pintu
  jual: .5,

  bagian: {
    kasir: { nama: 'Kasir', lama: .95 }, bar: { nama: 'Bar', lama: 1.05 }, dapur: { nama: 'Dapur', lama: 1.65 }, pelayan: { nama: 'Pelayan', lama: 1.1 },
  },
  jalan: .16, bersih: .9,
  orang: {
    bubu:   { nama: 'Bubu',   kasir: 3, bar: 4, dapur: 2, pelayan: 3, ramah: 4, gaji: 0 },
    dudu:   { nama: 'Dudu',   kasir: 3, bar: 4, dapur: 3, pelayan: 3, ramah: 4, gaji: 65000 },
    melati: { nama: 'Melati', kasir: 5, bar: 2, dapur: 2, pelayan: 4, ramah: 5, gaji: 60000 },
    gembul: { nama: 'Gembul', kasir: 2, bar: 2, dapur: 4, pelayan: 2, ramah: 3, gaji: 45000 },
    berang: { nama: 'Berang', kasir: 1, bar: 5, dapur: 3, pelayan: 2, ramah: 1, gaji: 65000 },
    lala:   { nama: 'Lala',   kasir: 4, bar: 3, dapur: 1, pelayan: 5, ramah: 4, gaji: 55000 },
    oyen:   { nama: 'Oyen',   kasir: 2, bar: 3, dapur: 5, pelayan: 3, ramah: 2, gaji: 60000 },
    koko:   { nama: 'Koko',   kasir: 3, bar: 3, dapur: 3, pelayan: 4, ramah: 3, gaji: 45000 },
    mimi:   { nama: 'Mimi',   kasir: 4, bar: 2, dapur: 2, pelayan: 5, ramah: 5, gaji: 70000, kontrak: 350000 },
    bimo:   { nama: 'Bimo',   kasir: 2, bar: 5, dapur: 4, pelayan: 2, ramah: 3, gaji: 75000, kontrak: 450000 },
    tupai:  { nama: 'Tupai',  kasir: 4, bar: 3, dapur: 4, pelayan: 4, ramah: 4, gaji: 72000, kontrak: 400000 },
  },
  tenaga: { sif: 17, istirahat: 38, lelah: 35, lambat: 1.5 }, latih: { harga: 250000 },

  menuBaru: {
    latte: { nama: 'Latte hangat', bagian: 'bar', wajar: 27000, modal: 7500, lama: 1.2, waktu: [1.4, .9], suka: { kelinci: .9, kucing: 1.6, rubah: 1.4, domba: .6, kancil: .7 }, resep: 400000 },
    jus:   { nama: 'Jus jeruk', bagian: 'bar', wajar: 21000, modal: 6000, lama: .7, waktu: [1, 1.1], suka: { kelinci: .9, kucing: .6, rubah: .9, domba: 1.9, kancil: .8 }, dingin: true, resep: 300000 },
    pasta: { nama: 'Pasta tomat', bagian: 'dapur', wajar: 42000, modal: 14000, lama: 1.5, waktu: [.7, 1.4], suka: { kelinci: .8, kucing: 1.3, rubah: 1.3, domba: 1.5, kancil: .5 }, resep: 600000 },
  },
  sukaBaru: { hitam: [.6, .5], kosu: [1, .8], eskosu: [1, .8], teh: [.7, 1.2], matcha: [1.5, .8], cokelat: [1.2, 1.7], roti: [.8, 1.3], pisang: [.8, 1.5], kue: [1.8, 1.4] }, // selera pasangan dan keluarga
  slot: 6, slotPapan: 3, naikHarga: 1.4, sisa: .5,

  acara: {
    tanpa:   { nama: 'Tanpa acara', biaya: 0, tarik: {}, info: 'Hari biasa.', ikon: 'cicilan' },
    musik:   { nama: 'Musik akustik', biaya: 280000, perlu: 'panggung', belanja: 1.3, tarik: { rubah: 1.6, kelinci: 1.25, domba: 1.1, kucing: .8 }, info: 'Menarik pasangan dan mahasiswa, tetapi pekerja menghindar.', ikon: 'panggung' },
    buku:    { nama: 'Diskusi buku', biaya: 180000, perlu: 'rak', belanja: 1.2, tarik: { kelinci: 1.4, kucing: 1.4, rubah: 1.05 }, info: 'Menarik mahasiswa dan pekerja.', ikon: 'rak-buku' },
    dongeng: { nama: 'Panggung dongeng', biaya: 220000, perlu: 'main', belanja: 1.3, tarik: { domba: 1.9, kucing: .85 }, info: 'Menarik banyak keluarga.', ikon: 'main' },
    kelas:   { nama: 'Kelas membuat latte', biaya: 260000, belanja: 1.12, tarik: { kelinci: 1.2, kucing: 1.2, rubah: 1.3, domba: 1.15 }, bar: 1.25, info: 'Menarik semua orang, tetapi bar menjadi 25% lebih sibuk.', ikon: 'latte' },
  },
  // belanja: pelanggan yang tertarik pada acara berbelanja lebih banyak
  bosan: .5, // pengaruh acara berkurang setengah jika diulang pada hari berikutnya
  senin: { tekan: .68, setia: .92, batas: 70 }, // pelanggan dengan pamor di atas batas lebih setia

  upgrade: {
    kasir:    { nama: 'Mesin kasir ganda', harga: [600000, 1200000], cepat: ['kasir', .78], ikon: 'mesin-kasir', efek: 'Kasir bekerja 22% lebih cepat.' },
    bar:      { nama: 'Mesin espresso besar', harga: [900000, 1800000], cepat: ['bar', .8], ikon: 'espresso2', efek: 'Bar bekerja 20% lebih cepat.' },
    dapur:    { nama: 'Dapur lengkap', harga: [900000, 1800000], cepat: ['dapur', .8], ikon: 'kompor2', efek: 'Dapur bekerja 20% lebih cepat.' },
    pelayan:  { nama: 'Nampan bertingkat', harga: [500000, 1000000], cepat: ['pelayan', .78], ikon: 'e-rombongan', efek: 'Pelayan bekerja 22% lebih cepat.' },
    posKasir: { nama: 'Kasir kedua', harga: [700000], pos: 'kasir', ikon: 'mesin-kasir', efek: 'Dua orang dapat bertugas di kasir.' },
    posBar:   { nama: 'Bar yang lebih luas', harga: [900000], pos: 'bar', ikon: 'espresso', efek: 'Dua orang dapat bertugas di bar.' },
    posDapur: { nama: 'Dapur yang lebih luas', harga: [900000], pos: 'dapur', ikon: 'kompor', efek: 'Dua orang dapat bertugas di dapur.' },
    posPelayan: { nama: 'Seragam pelayan', harga: [400000], pos: 'pelayan', ikon: 'w-koko', efek: 'Dua orang dapat bertugas sebagai pelayan.' },
    papan:    { nama: 'Buku menu', harga: [500000], ikon: 'i-menu', efek: 'Tiga menu tambahan dapat ditawarkan.' },
    ruang:    { nama: 'Perluas ruangan', harga: [2500000], ikon: 'i-denah', efek: 'Denah bertambah satu baris.' },
  },

  buka: { denah: 1, tim: 1, menu: 1, pelanggan: 1, usaha: 2, acara: 3, lawan: 4 },
  misi: [
    { nama: 'Ruangan pertama', tugas: 'Selesaikan hari pertama di coffee shop.', hadiah: 300000, tab: 'denah', ukur: 'hari', target: 1 },
    { nama: 'Betah di sini', tugas: 'Siapkan meja dengan kecocokan 75% untuk dua jenis pelanggan.', hadiah: 400000, tab: 'denah', ukur: 'cocok', target: 2 },
    { nama: 'Acara perdana', tugas: 'Adakan acara yang berbeda sebanyak dua macam.', hadiah: 400000, tab: 'acara', ukur: 'acara', target: 2 },
    { nama: 'Ruang penuh', tugas: 'Layani 65 rombongan dalam satu hari.', hadiah: 800000, tab: 'usaha', ukur: 'layani', target: 65 },
    { nama: 'Rebut pelanggan', tugas: 'Capai pamor 65 pada dua jenis pelanggan.', hadiah: 600000, tab: 'pelanggan', ukur: 'pamor', target: 2 },
    { nama: 'Kebanggaan kota', tugas: 'Tutup delapan hari dengan rating 4,3 atau lebih.', hadiah: 1000000, tab: 'pelanggan', ukur: 'harum', target: 8, baru: true },
    { nama: 'Selalu ramai', tugas: 'Layani 1.800 rombongan atau pesanan antar.', hadiah: 1500000, tab: 'acara', ukur: 'rombongan', target: 1800 },
    { nama: 'Cabang baru', tugas: 'Kumpulkan Rp60.000.000 untuk membuka cabang.', hadiah: 0, tab: 'usaha', ukur: 'uang', target: 60000000, rupiah: true },
  ],

  peluangKejadian: .7,
  kejadian: {
    mesin: { judul: 'Mesin espresso macet', ikon: 'espresso', cerita: 'Mesin espresso tiba-tiba macet saat pesanan sedang banyak.', pilih: [
      { teks: 'Panggil teknisi Rp300.000', uang: -300000, hasil: 'Teknisi datang dan mesin kembali bekerja.' }, { teks: 'Perbaiki sendiri', berhenti: ['bar', 11], hasil: 'Bar berhenti selama perbaikan.' }] },
    anak: { judul: 'Anak-anak berlarian', ikon: 'main', cerita: 'Beberapa anak berlarian di antara meja. Pelanggan lain mulai terganggu.', pilih: [
      { teks: 'Beri buku gambar Rp60.000', uang: -60000, pamor: { domba: 4 }, hasil: 'Anak-anak duduk tenang dan orang tuanya berterima kasih.' }, { teks: 'Tegur dengan sopan', pamor: { domba: -5, kucing: 3 }, hasil: 'Ruangan kembali tenang, tetapi para keluarga merasa kurang nyaman.' }] },
    ulang: { judul: 'Kejutan ulang tahun', ikon: 'kue', cerita: 'Seorang pelanggan ingin merayakan ulang tahun pasangannya di sini malam ini.', pilih: [
      { teks: 'Bantu siapkan Rp120.000', uang: -120000, pamor: { rubah: 7 }, rating: .04, hasil: 'Perayaannya berkesan dan ceritanya menyebar.' }, { teks: 'Cukup ucapkan selamat', pamor: { rubah: 1 }, hasil: 'Mereka tersenyum dan melanjutkan makan malam.' }] },
    rapat: { judul: 'Rapat kantor', ikon: 'e-rombongan', cerita: 'Sebuah kantor memesan 30 minuman dan kudapan seharga Rp600.000 untuk siang ini.', pilih: [
      { teks: 'Terima', uang: 600000, berhenti: ['bar', 9], pamor: { kucing: 3 }, hasil: 'Bar mengerjakan pesanan rapat lebih dahulu.' }, { teks: 'Tolak', hasil: 'Tim tetap melayani pelanggan di ruangan.' }] },
    ujian: { judul: 'Musim ujian', ikon: 'w-kelinci0', cerita: 'Para mahasiswa bertanya apakah mereka boleh belajar lebih lama tanpa memesan lagi.', pilih: [
      { teks: 'Boleh', lamaDuduk: 1.35, pamor: { kelinci: 8 }, hasil: 'Mereka sangat berterima kasih, tetapi meja terpakai lebih lama.' }, { teks: 'Minta memesan lagi', pamor: { kelinci: -3 }, ramai: 1.05, hasil: 'Sebagian memesan lagi dan sebagian pulang.' }] },
    pipa: { judul: 'Pipa dapur bocor', ikon: 'e-bocor', cerita: 'Air menggenang di dapur dan harus segera ditangani.', pilih: [
      { teks: 'Panggil tukang Rp250.000', uang: -250000, hasil: 'Pipa diperbaiki dengan cepat.' }, { teks: 'Tutup dapur sebentar', berhenti: ['dapur', 14], hasil: 'Dapur berhenti sampai lantainya kering.' }] },
  },
};
if (typeof module !== 'undefined') module.exports = DATA3;
