// Angka untuk Babak 6: perusahaan terbuka. Satu giliran adalah satu triwulan, dan semua uang dalam miliar rupiah.
// Setelah mengubahnya, jalankan: node alat/simulasi6.js
const DATA6 = {
  modal: 18, target: 2500, lamaBulan: 4, acak: .1, // detik per bulan pada kecepatan 1x; satu triwulan berisi tiga bulan

  // skala: penjualan per triwulan. pasar: batas pertumbuhan. cocok: dua keahlian pemimpin yang paling berguna. siklus: pengaruh keadaan ekonomi.
  divisi: {
    gerai:   { nama: 'Gerai', ikon: 'cab-hangat', info: 'Laris saat ekonomi tumbuh, sepi saat lesu.', skala: 40, pasar: 230, margin: .15, cocok: ['mutu', 'gaul'], siklus: 1 },
    kemasan: { nama: 'Kopi kemasan', ikon: 'kopi', info: 'Tetap dicari saat ekonomi lesu.', skala: 5, pasar: 420, margin: .13, cocok: ['hemat', 'mutu'], siklus: -.6 },
    digital: { nama: 'Aplikasi', ikon: 'e-selebgram', info: 'Pasarnya tumbuh cepat dan labanya tebal.', skala: 3, pasar: 330, margin: .17, cocok: ['tumbuh', 'gaul'], siklus: .3 },
    luar:    { nama: 'Luar negeri', ikon: 'kapal', info: 'Pasarnya terbesar, tetapi hasilnya mengikuti nilai tukar.', skala: 2, pasar: 800, margin: .15, cocok: ['tumbuh', 'hemat'], siklus: .4, kurs: true },
  },
  dana: { tetap: .6, skala: .042, tumbuh: .9, laju: .031, maks: 3 }, // biaya dan hasil setiap tingkat dana pengembangan
  ahli: { mutu: 'Mutu', tumbuh: 'Tumbuh', hemat: 'Hemat', gaul: 'Gaul' },

  ekonomi: { tumbuh: { nama: 'tumbuh', efek: .12, lipat: 1.5 }, biasa: { nama: 'stabil', efek: 0, lipat: 0 }, lesu: { nama: 'lesu', efek: -.2, lipat: -2 } },

  // Janji laba kepada pemegang saham, dalam kelipatan rata-rata laba dua triwulan terakhir.
  janji: {
    hati:   { nama: 'Hati-hati', kali: .85, naik: 1, turun: -7 },
    sedang: { nama: 'Wajar', kali: 1.05, naik: 4, turun: -9 },
    berani: { nama: 'Berani', kali: 1.3, naik: 8, turun: -13 },
  },
  dividen: [{ nama: 'Tidak ada', bagian: 0, percaya: -1.5 }, { nama: 'Sedang', bagian: .2, percaya: 1.5 }, { nama: 'Besar', bagian: .45, percaya: 4 }],
  perdana: [25, 35, 45], milikAwal: 75, // Bubu memiliki 75% saham; sisanya milik mitra lama
  // persen saham yang dapat dijual saat pertama kali masuk bursa
  saham: { terbit: 5, tebus: 3, diskon: .94, premi: 1.1, premiSenin: 1.6 },
  obligasi: { langkah: .1, maks: .4, bunga: .022 }, // bunga per triwulan; naik jika utang makin besar
  karyawan: [{ nama: 'Hemat', biaya: 0, budaya: -3 }, { nama: 'Cukup', biaya: .012, budaya: 2 }, { nama: 'Besar', biaya: .028, budaya: 6 }],

  direktur: { melati: 2, gembul: 2, koko: 2, berang: 3, lala: 3, oyen: 3, mimi: 6, bimo: 6, tupai: 6 }, // biaya merekrut
  direkturAwal: ['melati', 'gembul', 'koko'],

  // bantu: divisi yang terbantu. margin: tambahan laba dari setiap penjualan. skala: tambahan penjualan per triwulan.
  perusahaan: {
    susu:  { nama: 'Susu Lembah', ikon: 'susu', harga: 14, bantu: 'gerai', margin: .03, info: 'Peternakan susu segar.' },
    roti:  { nama: 'Roti Kancil', ikon: 'roti', harga: 20, bantu: 'gerai', skala: 16, info: 'Toko roti yang ramai di banyak kota.' },
    kurir: { nama: 'Kurir Tupai', ikon: 'van', harga: 28, bantu: 'digital', margin: .045, info: 'Layanan antar yang cepat.' },
    kemas: { nama: 'Kemas Rapi', ikon: 'i-stok', harga: 36, bantu: 'kemasan', margin: .045, info: 'Pabrik kemasan kopi.' },
    teh:   { nama: 'Teh Angsa', ikon: 'teh', harga: 52, bantu: 'kemasan', skala: 38, info: 'Merek teh botol yang sudah lama dikenal.' },
    utara: { nama: 'Kopi Utara', ikon: 'latte', harga: 95, bantu: 'luar', skala: 62, info: 'Jaringan coffee shop di lima negara.' },
  },
  akuisisi: { masalah: .5, uji: .05, potongan: .35, budaya: -9, budayaMasalah: -16, percaya: -20, nilai: .2, mutu: -30, rugi: .3, perbaiki: 1.8 }, // rugi: kerugian per triwulan, perbaiki: biaya perbaikan; keduanya kelipatan harga dasar

  // Senin Group membeli saham kita sedikit demi sedikit dan bersaing dengan gerai serta kopi kemasan.
  senin: { kuat: 45, tumbuh: 3.5, lemah: 6, kampanye: .03, tekan: .0036, beli: 1.3, percaya: .05, dorong: .075, maksBeli: 6, harga: 800, hargaKuat: 14 },

  tab: { divisi: 1, keuangan: 1, direksi: 1, akuisisi: 3, pesaing: 4 },
  misi: [
    { nama: 'Triwulan pertama', tugas: 'Selesaikan triwulan pertama sebagai direktur utama.', hadiah: 2, tab: 'divisi', ukur: 'triwulan', target: 1 },
    { nama: 'Masuk bursa', tugas: 'Jual saham perdana Kopi Bubu di bagian Keuangan.', hadiah: 0, tab: 'keuangan', ukur: 'bursa', target: 1 },
    { nama: 'Tiga sumber laba', tugas: 'Dapatkan laba Rp2 miliar per triwulan dari tiga divisi.', hadiah: 4, tab: 'divisi', ukur: 'sumber', target: 3 },
    { nama: 'Dipercaya investor', tugas: 'Capai kepercayaan pemegang saham 70.', hadiah: 6, tab: 'keuangan', ukur: 'percaya', target: 70 },
    { nama: 'Keluarga besar', tugas: 'Ambil alih dua perusahaan dan pastikan keduanya sehat.', hadiah: 10, tab: 'akuisisi', ukur: 'punya', target: 2 },
    { nama: 'Empat kaki yang kuat', tugas: 'Dapatkan laba Rp5 miliar per triwulan dari keempat divisi.', hadiah: 12, tab: 'divisi', ukur: 'kuat4', target: 4 },
    { nama: 'Melewati satu triliun', tugas: 'Capai nilai perusahaan Rp1,2 triliun.', hadiah: 15, tab: 'keuangan', ukur: 'nilai', target: 1200, rupiah: true },
    { nama: 'Raksasa kopi', tugas: 'Capai nilai perusahaan Rp2,5 triliun.', hadiah: 25, tab: 'divisi', ukur: 'nilai', target: 2500, rupiah: true },
    { nama: 'Akhir persaingan', tugas: 'Ambil alih Senin Group di bagian Pesaing.', hadiah: 0, tab: 'pesaing', ukur: 'menang', target: 1 },
  ],

  peluangKejadian: .6,
  // biaya dan dapat dihitung dalam persen dari nilai perusahaan
  kejadian: {
    mogok:    { judul: 'Karyawan meminta kenaikan upah', ikon: 'i-tim', cerita: 'Perwakilan karyawan menunggu di lobi. Mereka merasa pertumbuhan perusahaan belum mereka rasakan.', pilih: [{ teks: 'Naikkan upah {harga}', biaya: 1.2, budaya: 9, hasil: 'Karyawan kembali bekerja dengan gembira.' }, { teks: 'Tolak permintaannya', budaya: -11, hasil: 'Karyawan kecewa dan suasana kantor memburuk.' }] },
    bajak:    { judul: 'Senin Group membujuk direktur kita', ikon: 'p-senin', cerita: 'Si Senin menawarkan gaji tinggi kepada {direktur}. Dia meminta pendapatmu.', syarat: 'direktur', pilih: [{ teks: 'Beri bonus {harga}', biaya: .8, budaya: 2, hasil: '{direktur} memilih tetap bersama kita.' }, { teks: 'Biarkan dia pergi', pergi: true, hasil: '{direktur} pindah ke Senin Group.' }] },
    retas:    { judul: 'Aplikasi diserang peretas', ikon: 'e-listrik', cerita: 'Data pelanggan di aplikasi terancam bocor. Tim teknologi meminta keputusanmu.', pilih: [{ teks: 'Perkuat keamanan {harga}', biaya: 1, percaya: 2, hasil: 'Serangan berhasil dihentikan.' }, { teks: 'Tutup aplikasi sementara', divisi: 'digital', mutu: -18, percaya: -3, hasil: 'Data aman, tetapi pelanggan aplikasi kecewa.' }] },
    analis:   { judul: 'Analis meragukan perusahaan kita', ikon: 'e-keluhan', cerita: 'Sebuah laporan menyebut pertumbuhan Kopi Bubu tidak akan bertahan lama.', pilih: [{ teks: 'Undang investor ke kantor {harga}', biaya: .5, percaya: 5, hasil: 'Para investor pulang dengan yakin.' }, { teks: 'Abaikan laporan itu', percaya: -6, hasil: 'Sebagian pemegang saham mulai ragu.' }] },
    petani:   { judul: 'Petani kopi gagal panen', ikon: 'kebun', cerita: 'Hujan panjang merusak kebun para mitra. Mereka meminta bantuan perusahaan.', pilih: [{ teks: 'Bantu petani {harga}', biaya: .9, percaya: 3, budaya: 6, hasil: 'Bantuan kita dipuji di seluruh negeri.' }, { teks: 'Beli biji dari tempat lain', divisi: 'gerai', mutu: -8, budaya: -4, hasil: 'Pasokan aman, tetapi mutu kopi menurun.' }] },
    negara:   { judul: 'Undangan dari negeri seberang', ikon: 'kapal', cerita: 'Sebuah kota besar di luar negeri menawarkan tempat utama untuk Kopi Bubu.', pilih: [{ teks: 'Terima tempatnya {harga}', biaya: 1.4, divisi: 'luar', skala: .22, hasil: 'Gerai baru di luar negeri langsung ramai.' }, { teks: 'Tolak dengan sopan', hasil: 'Kita memilih tetap berfokus pada rencana semula.' }] },
    borong:   { judul: 'Senin Group memborong saham kita', ikon: 'e-naik', cerita: 'Si Senin diam-diam menawar saham kita kepada para pemegang saham kecil.', syarat: 'senin', pilih: [{ teks: 'Beli lebih dahulu {harga}', biaya: 2.2, percaya: 2, hasil: 'Rencana Si Senin gagal.' }, { teks: 'Biarkan saja', borong: 4, hasil: 'Senin Group mendapatkan 4% saham kita.' }] },
  },
};
if (typeof module !== 'undefined') module.exports = DATA6;
