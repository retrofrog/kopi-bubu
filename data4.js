// Angka untuk Babak 4: jaringan cabang. Satu giliran adalah satu minggu. Setelah mengubahnya, jalankan: node alat/simulasi4.js
const DATA4 = {
  modal: 70000000, target: 750000000,
  lamaHari: 2.6,          // detik per hari pada kecepatan 1x
  waktuBubu: 3,           // tindakan Bubu setiap minggu
  acak: .12, belanja: 40000, // belanja rata-rata satu orang

  segmen: { kelinci: 'Mahasiswa', kucing: 'Pekerja', rubah: 'Pasangan', domba: 'Keluarga' },
  // cocok: seberapa besar tiap jenis pelanggan tertarik pada konsep ini
  konsep: {
    kerja:    { nama: 'Ruang Kerja',   gambar: 'cab-kerja',    cocok: { kelinci: 1, kucing: .9, rubah: .3, domba: .15 }, belanja: 1, info: 'Meja kerja dan stopkontak untuk mahasiswa dan pekerja.' },
    keluarga: { nama: 'Rumah Keluarga', gambar: 'cab-keluarga', cocok: { kelinci: .25, kucing: .15, rubah: .45, domba: 1.15 }, belanja: 1.12, info: 'Sudut bermain dan meja besar untuk keluarga.' },
    hangat:   { nama: 'Kafe Hangat',   gambar: 'cab-hangat',   cocok: { kelinci: .45, kucing: .3, rubah: 1.15, domba: .5 }, belanja: 1.15, info: 'Sofa dan lampu hias untuk pasangan.' },
    cepat:    { nama: 'Ambil Cepat',   gambar: 'cab-cepat',    cocok: { kelinci: .6, kucing: .85, rubah: .25, domba: .3 }, belanja: .74, kapasitas: 1.5, info: 'Tanpa banyak kursi. Melayani lebih banyak orang, tetapi belanjanya kecil.' },
  },

  // k, b: letak di peta 4 x 3. orang: calon pelanggan per minggu. sewa: per minggu untuk cabang tingkat 1.
  distrik: {
    asri:    { nama: 'Perumahan Asri', k: 0, b: 0, gambar: ['rumah0', 'rumah1'], orang: { kelinci: 250, kucing: 300, rubah: 350, domba: 1300 }, sewa: 4500000 },
    kampus:  { nama: 'Kota Kampus', k: 1, b: 0, gambar: ['kampus'], orang: { kelinci: 1900, kucing: 350, rubah: 500, domba: 100 }, sewa: 6000000 },
    kantor:  { nama: 'Perkantoran', k: 2, b: 0, gambar: ['kantor0', 'kantor1'], orang: { kelinci: 250, kucing: 2300, rubah: 350, domba: 50 }, sewa: 10000000 },
    stasiun: { nama: 'Stasiun', k: 3, b: 0, gambar: ['stasiun'], orang: { kelinci: 900, kucing: 1300, rubah: 300, domba: 450 }, sewa: 9000000 },
    taman:   { nama: 'Taman Kota', k: 0, b: 1, gambar: ['pohon', 'cemara', 'pohon'], orang: { kelinci: 500, kucing: 200, rubah: 1150, domba: 900 }, sewa: 6500000 },
    pusat:   { nama: 'Pusat Kota', k: 1, b: 1, gambar: ['toko1', 'toko2'], orang: { kelinci: 950, kucing: 950, rubah: 900, domba: 550 }, sewa: 9000000 },
    mal:     { nama: 'Kawasan Mal', k: 3, b: 1, gambar: ['mal'], orang: { kelinci: 650, kucing: 450, rubah: 1300, domba: 1200 }, sewa: 13000000 },
    pantai:  { nama: 'Pantai', k: 0, b: 2, gambar: ['pantai'], orang: { kelinci: 350, kucing: 80, rubah: 1500, domba: 750 }, sewa: 8000000 },
    pasar:   { nama: 'Pasar Lama', k: 1, b: 2, gambar: ['pasar'], orang: { kelinci: 450, kucing: 700, rubah: 250, domba: 800 }, sewa: 3500000 },
    rs:      { nama: 'Rumah Sakit', k: 2, b: 2, gambar: ['rs'], orang: { kelinci: 300, kucing: 1500, rubah: 200, domba: 600 }, sewa: 7000000 },
    baru:    { nama: 'Kota Baru', k: 3, b: 2, gambar: ['rumah1', 'kantor2'], orang: { kelinci: 500, kucing: 900, rubah: 700, domba: 1100 }, sewa: 6000000, tumbuh: .025, batas: 1.6 },
  },
  dapur: { k: 2, b: 1 },
  buka: { denah: 1 },

  cabang: { biaya: [55000000, 36000000, 64000000], kapasitas: [900, 1500, 2300], upah: [6000000, 10000000, 15000000], sewa: [1, 1.45, 2], daya: .35 }, // daya: tambahan pelanggan setiap naik tingkat; biaya buka, lalu biaya naik tingkat
  kanibal: { dekat: .1, sama: .1 }, // cabang Bubu yang bersebelahan berebut pelanggan, lebih parah jika konsepnya sama

  // Keahlian 1 sampai 5. mutu: menjaga mutu. gesit: menambah kapasitas. hemat: menekan biaya. gaul: menarik pelanggan.
  manajer: {
    melati: { nama: 'Melati', mutu: 4, gesit: 2, hemat: 2, gaul: 4, gaji: 2500000, info: 'Pelanggan merasa seperti di rumah sendiri.' },
    gembul: { nama: 'Gembul', mutu: 3, gesit: 2, hemat: 4, gaul: 2, gaji: 1800000, info: 'Teliti menghitung setiap pengeluaran.' },
    koko:   { nama: 'Koko', mutu: 3, gesit: 3, hemat: 3, gaul: 3, gaji: 2200000, info: 'Tidak menonjol, tetapi bisa diandalkan.' },
    berang: { nama: 'Berang', mutu: 2, gesit: 5, hemat: 3, gaul: 1, gaji: 2600000, info: 'Sangat cepat, tetapi kurang sabar menghadapi pelanggan.' },
    lala:   { nama: 'Lala', mutu: 3, gesit: 3, hemat: 1, gaul: 5, gaji: 2800000, info: 'Dikenal semua orang di lingkungannya, tetapi boros.' },
    oyen:   { nama: 'Oyen', mutu: 5, gesit: 3, hemat: 2, gaul: 1, gaji: 3000000, info: 'Standarnya sangat tinggi, terutama untuk makanan.' },
    mimi:   { nama: 'Mimi', mutu: 4, gesit: 3, hemat: 3, gaul: 4, gaji: 3800000, info: 'Berpengalaman mengelola restoran besar.' },
    bimo:   { nama: 'Bimo', mutu: 4, gesit: 4, hemat: 4, gaul: 2, gaji: 4000000, info: 'Disiplin dan rapi dalam segala hal.' },
    tupai:  { nama: 'Tupai', mutu: 3, gesit: 4, hemat: 5, gaul: 3, gaji: 3700000, info: 'Pandai menyimpan persediaan dan menekan biaya.' },
  },
  rekrut: 4,              // biaya merekrut dalam kelipatan gaji mingguan
  belajar: 4,             // minggu yang diperlukan untuk naik satu keahlian
  semangat: { awal: 75, sibuk: -5, sepi: 2, mundur: 20, naikGaji: 1.15, bonus: 25 },

  bahan: { hemat: { nama: 'Hemat', biaya: .29, mutu: -14, info: 'Biaya rendah, tetapi mutu semua cabang turun.' }, standar: { nama: 'Standar', biaya: .35, mutu: 0, info: 'Mutu dan biayanya seimbang.' }, premium: { nama: 'Premium', biaya: .43, mutu: 12, info: 'Mutu semua cabang naik, tetapi biayanya besar.' } },
  iklan: [{ nama: 'Tanpa iklan', biaya: 0, merek: 0 }, { nama: 'Iklan radio', biaya: 7000000, merek: 1.6 }, { nama: 'Papan iklan kota', biaya: 18000000, merek: 3.4 }],
  kirim: 700,             // biaya kirim per orang untuk setiap petak jarak dari dapur pusat

  upgrade: {
    dapur:   { nama: 'Dapur pusat', harga: [32000000, 65000000, 130000000, 200000000], kapasitas: [1500, 3000, 5500, 9500, 16000], ikon: 'dapur-pusat', efek: 'Menambah pasokan untuk semua cabang.' },
    armada:  { nama: 'Armada pengantar', harga: [25000000, 55000000], ikon: 'van', efek: 'Biaya kirim turun 30%.' },
    sop:     { nama: 'Buku standar', harga: [30000000, 70000000], ikon: 'i-menu', efek: 'Sasaran mutu semua cabang naik 7.' },
    sekolah: { nama: 'Sekolah manajer', harga: [45000000], ikon: 'i-tim', efek: 'Manajer belajar dua kali lebih cepat.' },
    kantor:  { nama: 'Asisten Bubu', harga: [40000000, 90000000], ikon: 'w-koko', efek: 'Bubu mendapat satu tindakan tambahan setiap minggu.' },
    aplikasi: { nama: 'Aplikasi pesanan', harga: [90000000], ikon: 'e-selebgram', efek: 'Pelanggan semua cabang bertambah 10%.' },
  },
  pinjaman: { jumlah: 50000000, maks: 200000000, bunga: .03 },

  // Si Senin mengincar distrik cabangmu yang paling untung. Cabangnya menguat setiap minggu jika dibiarkan.
  // tekan: penurunan merek per cabang Senin. bujuk: penurunan semangat manajer di distrik yang sedang diserang.
  senin: { awal: ['kantor'], mulai: 3, jeda: 3, maks: 9, kuat: 58, tumbuh: 2.6, usir: .6, minggu: 2, kampanye: { biaya: 12000000, bagian: .16, lama: 2, lemah: 14 }, serang: .2, lamaSerang: 3, peluangSerang: .12, tambahSerang: .03, tekan: .2, bujuk: 7 },
  survei: 3000000, nego: { turun: .012, maks: 5 },
  masalah: { peluang: .28, mutu: -9, daftar: ['Mesin espresso sering macet.', 'Dua karyawan berselisih.', 'Toilet cabang rusak.', 'Banyak ulasan buruk minggu ini.', 'Persediaan sering salah hitung.'] },

  tab: { cabang: 1, manajer: 1, strategi: 1, pusat: 2, pesaing: 3 },
  misi: [
    { nama: 'Minggu pertama', tugas: 'Selesaikan minggu pertama sebagai pemimpin jaringan.', hadiah: 5000000, tab: 'cabang', ukur: 'minggu', target: 1 },
    { nama: 'Cabang kedua', tugas: 'Miliki dua cabang yang sudah buka.', hadiah: 10000000, tab: 'cabang', ukur: 'cabang', target: 2 },
    { nama: 'Pasokan lancar', tugas: 'Naikkan dapur pusat ke tingkat 2.', hadiah: 10000000, tab: 'pusat', ukur: 'dapur', target: 1 },
    { nama: 'Orang kepercayaan', tugas: 'Miliki tiga cabang dengan mutu 65 atau lebih.', hadiah: 15000000, tab: 'manajer', ukur: 'mutu', target: 3 },
    { nama: 'Rebut wilayah', tugas: 'Buat Si Senin menutup satu cabangnya.', hadiah: 25000000, tab: 'pesaing', ukur: 'usir', target: 1 },
    { nama: 'Empat penjuru', tugas: 'Miliki empat cabang yang sudah buka.', hadiah: 20000000, tab: 'cabang', ukur: 'cabang', target: 4 },
    { nama: 'Lima cabang untung', tugas: 'Miliki lima cabang yang untung pada minggu yang sama.', hadiah: 30000000, tab: 'cabang', ukur: 'untung', target: 5 },
    { nama: 'Ada di mana-mana', tugas: 'Miliki enam cabang yang sudah buka.', hadiah: 40000000, tab: 'cabang', ukur: 'cabang', target: 6 },
    { nama: 'Merek kesayangan', tugas: 'Capai kekuatan merek 60.', hadiah: 25000000, tab: 'strategi', ukur: 'merek', target: 60 },
    { nama: 'Jaringan nasional', tugas: 'Kumpulkan Rp750.000.000 untuk menembus kota lain.', hadiah: 0, tab: 'strategi', ukur: 'uang', target: 750000000, rupiah: true },
  ],

  peluangKejadian: .65,
  kejadian: {
    macet:   { judul: 'Jalan utama ditutup', ikon: 'van', cerita: 'Perbaikan jalan menghambat pengiriman ke semua cabang minggu ini.', pilih: [{ teks: 'Sewa kurir motor Rp6.000.000', uang: -6000000, hasil: 'Pengiriman tetap lancar.' }, { teks: 'Tunggu saja', pasok: .75, hasil: 'Pasokan ke semua cabang berkurang seperempat.' }] },
    liputan: { judul: 'Liputan televisi', ikon: 'e-selebgram', cerita: 'Stasiun televisi ingin meliput {cabang}. Mutu cabang itu akan terlihat oleh semua orang.', pilih: [{ teks: 'Terima liputan', liputan: true, hasil: 'Liputannya bagus. Merek Kopi Bubu makin dikenal!', gagal: 'Cabangnya terlihat kurang siap, dan merek kita ikut turun.' }, { teks: 'Tolak dengan sopan', hasil: 'Kesempatan itu dilewatkan.' }] },
    tawaran: { judul: 'Manajer ditawari pindah', ikon: 'p-senin', cerita: 'Si Senin menawari {manajer} jabatan yang lebih tinggi.', pilih: [{ teks: 'Beri bonus Rp8.000.000', uang: -8000000, semangat: 20, hasil: 'Dia merasa dihargai dan tetap bersama kita.' }, { teks: 'Percayakan pada kesetiaannya', setia: true, hasil: 'Dia menolak tawaran itu.', gagal: 'Dia menerima tawaran Si Senin dan meninggalkan cabangnya.' }] },
    festival: { judul: 'Festival kota', ikon: 'e-acara', cerita: 'Festival diadakan di {distrik}. Pelanggan di sana akan melonjak minggu ini.', pilih: [{ teks: 'Buka stan Rp7.000.000', uang: -7000000, ramai: 1.6, merek: 1.5, hasil: 'Stan kita ramai sepanjang festival.' }, { teks: 'Layani seperti biasa', ramai: 1.2, hasil: 'Cabang di sana sedikit lebih ramai.' }] },
    panen:   { judul: 'Panen kopi melimpah', ikon: 'e-pemasok', cerita: 'Petani menawarkan kontrak bahan murah untuk minggu ini jika kita membayar di muka.', pilih: [{ teks: 'Ambil Rp10.000.000', uang: -10000000, bahan: .72, hasil: 'Biaya bahan minggu ini jauh lebih murah.' }, { teks: 'Tidak sekarang', hasil: 'Harga bahan tetap seperti biasa.' }] },
    mogok:   { judul: 'Karyawan meminta kenaikan upah', ikon: 'i-tim', cerita: 'Karyawan di semua cabang meminta tunjangan karena pekerjaan makin banyak.', pilih: [{ teks: 'Beri tunjangan', perCabang: -2500000, semangatSemua: 8, hasil: 'Semangat semua tim meningkat.' }, { teks: 'Minta mereka bersabar', semangatSemua: -10, hasil: 'Suasana di cabang menjadi kurang bersemangat.' }] },
  },
};
if (typeof module !== 'undefined') module.exports = DATA4;
