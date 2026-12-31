// Misi 1: Dudu memandu hari pertama. Tiap langkah menyorot satu bagian layar.
// sorot: yang boleh ditekan. beres: langkah selesai sendiri saat syaratnya terpenuhi. Tanpa beres, pemain menekan Lanjut.
const TUTOR = [
  { di: 'kelola', kata: 'Halo, aku Dudu! Bubu baru saja membeli gerobak kopi, dan kamu yang akan mengelola usahanya. Aku akan memandumu pada hari pertama.' },
  { di: 'kelola', tab: 'lokasi', sorot: '[data-aksi=lokasi][data-k=kampus]', beres: () => tutorCatat.lokasi, kata: 'Pertama, pilih tempat berjualan. Depan kampus cocok untuk memulai karena sewanya paling murah. Tekan kartunya.' },
  { di: 'kelola', sorot: '[data-aksi=tab][data-k=stok]', beres: () => tab === 'stok', kata: 'Bagus! Sekarang kita perlu bahan. Buka bagian Stok.' },
  { di: 'kelola', tab: 'stok', sorot: '[data-aksi=cukupi]', beres: () => S.stok.kopi > 0, kata: 'Tombol ini membeli bahan sesuai perkiraan jumlah pembeli. Tekan untuk membeli kopi dan susu.' },
  { di: 'kelola', sorot: '[data-aksi=tab][data-k=harga]', beres: () => tab === 'harga', kata: 'Bahan sudah siap. Berikutnya, kita tentukan harga. Buka bagian Harga.' },
  { di: 'kelola', tab: 'harga', sorot: '[data-aksi=harga][data-k=kosu][data-n="500"]', beres: () => S.harga.kosu > D.menu.kosu.wajar, kata: 'Coba naikkan harga kopi susu. Perhatikan persentase orang yang bersedia membeli.' },
  { di: 'kelola', tab: 'harga', sorot: '.kartu[data-menu=kosu]', kata: 'Peminatnya berkurang, tetapi untung setiap gelas bertambah. Carilah harga yang paling menguntungkan. Kamu dapat mengubahnya setiap hari.' },
  { di: 'kelola', sorot: '[data-aksi=buka]', beres: () => !!hari, kata: 'Semua sudah siap. Saatnya membuka gerobak!' },
  { di: 'main', tunggu: () => hari.antre.length > 0 && hari.t > 3, kata: 'Bubu melayani pembeli dengan sendirinya. Gambar di dalam balon adalah pesanannya, dan batang di bawahnya menunjukkan kesabaran pembeli.' },
  { di: 'main', sorot: '#stok', kata: 'Jika bahan hampir habis, kamu dapat membelinya di sini. Harganya lebih mahal daripada saat pagi.' },
  { di: 'main', sorot: '#laju', kata: 'Tombol ini mempercepat waktu. Selamat berjualan!' },
  { di: 'laporan', sorot: '.untung', kata: 'Hari pertama selesai! Untung bersih adalah hasil penjualan setelah dikurangi bahan, sewa, dan gaji. Periksa laporan ini setiap hari.' },
  { di: 'kelola', sorot: '.kabar', kata: 'Satu hal penting! Gerobak ini dibeli dengan cicilan yang dibayar setiap Minggu malam sebanyak tiga kali. Jika dua kali berturut-turut gagal dibayar, gerobaknya ditarik. Jadi, selalu sisihkan uangmu.' },
];
// Babak 2: hanya hal yang berbeda dari gerobak
const TUTOR2 = [
  { di: 'kelola', kata: 'Selamat datang di kios barumu! Sekarang kita tidak berpindah tempat lagi. Tugas utamamu adalah mengatur tim, menu, dan suasana kios.' },
  { di: 'kelola', tab: 'jadwal', sorot: '.sif', kata: 'Kios memiliki dua sif. Pada setiap sif, kasir menerima pesanan, bar membuat minuman, dan dapur membuat makanan. Jika satu bagian lambat, semua pembeli ikut menunggu.' },
  { di: 'kelola', tab: 'jadwal', sorot: '[data-aksi=slot][data-k=sore][data-n=bar]', beres: () => pilihSlot?.sif === 'sore' && pilihSlot.bagian === 'bar', kata: 'Bubu bekerja di bar sejak pagi. Tekan tempat ini untuk mengganti orang yang bertugas di bar pada sif sore.' },
  { di: 'kelola', tab: 'jadwal', sorot: '[data-aksi=pasang][data-k=dudu]', beres: () => S.jadwal.sore.bar === 'dudu', kata: 'Aku juga pandai membuat kopi. Pilih aku! Titik di samping nama menunjukkan keahlian untuk bagian tersebut.' },
  { di: 'kelola', sorot: '[data-aksi=tab][data-k=menu]', beres: () => tab === 'menu', kata: 'Berikutnya, kita susun menu. Buka bagian Menu.' },
  { di: 'kelola', tab: 'menu', sorot: '.kartu.harga', kata: 'Tempat di papan menu terbatas. Pilih menu yang disukai pembelimu. Makanan baru dapat dijual jika ada orang yang bertugas di dapur.' },
  { di: 'kelola', sorot: '.lengket .kira', kata: 'Bahan dibeli otomatis setiap pagi sesuai perkiraan ini. Kamu dapat mengatur pemasok dan cadangannya di bagian Bahan. Sewa kios dibayar setiap Minggu malam, jadi sisihkan uangmu.' },
  { di: 'kelola', sorot: '[data-aksi=buka]', beres: () => !!hari, kata: 'Semua sudah siap. Buka kiosnya!' },
  { di: 'main', tunggu: () => hari.t > 7, sorot: '#stok', kata: 'Perhatikan jumlah pesanan yang menumpuk di setiap bagian. Bagian yang berwarna merah perlu diperkuat besok.' },
];
// Babak 3: menata ruangan
const TUTOR3 = [
  { di: 'kelola', kata: 'Ini coffee shop pertama kita! Sekarang pelanggan duduk di dalam, jadi tugas utamamu adalah menata ruangan supaya mereka betah.' },
  { di: 'kelola', tab: 'denah', sorot: '#petak', kata: 'Angka di atas setiap meja menunjukkan kecocokannya, dari 0 sampai 100. Pelanggan yang duduk di meja yang cocok memesan lebih banyak dan memberi nilai lebih tinggi.' },
  { di: 'kelola', tab: 'denah', sorot: '[data-aksi=lihatSeg][data-k=kelinci]', beres: () => lihatSeg === 'kelinci', kata: 'Setiap pelanggan menyukai suasana yang berbeda. Tekan Mahasiswa untuk melihat meja yang cocok bagi mereka.' },
  { di: 'kelola', tab: 'denah', sorot: '[data-aksi=ambilBarang][data-k=colokan]', beres: () => pilihBarang === 'colokan', kata: 'Mahasiswa senang duduk di dekat stopkontak. Pilih stopkontak ini.' },
  { di: 'kelola', tab: 'denah', sorot: '[data-aksi=petak][data-k="2"][data-n="1"]', beres: () => S.denah.some(o => o.jenis === 'colokan'), kata: 'Taruh di antara dua meja supaya keduanya mendapat manfaat. Tekan petak ini.' },
  { di: 'kelola', tab: 'denah', sorot: '#petak', kata: 'Lihat, angkanya naik! Barang berpengaruh penuh pada petak di sebelahnya dan setengah pada jarak dua petak. Sudut bermain disukai keluarga, tetapi mengganggu pekerja, jadi pisahkan tempatnya.' },
  { di: 'kelola', sorot: '[data-aksi=tab][data-k=tim]', beres: () => tab === 'tim', kata: 'Sekarang ada bagian baru, yaitu pelayan yang mengantar pesanan dan membersihkan meja. Buka bagian Tim.' },
  { di: 'kelola', tab: 'tim', sorot: '[data-aksi=otomatis]', beres: () => tutorCatat.otomatis, kata: 'Kamu tidak perlu menyusun jadwal sendiri lagi. Tekan tombol ini, dan aku akan mengaturnya. Kamu tetap dapat mengubahnya.' },
  { di: 'kelola', sorot: '[data-aksi=buka]', beres: () => !!hari, kata: 'Semua sudah siap. Buka coffee shopnya!' },
];
// Babak 4: memimpin jaringan
const TUTOR4 = [
  { di: 'kelola', kata: 'Selamat, sekarang kamu memimpin jaringan! Satu giliran adalah satu minggu. Bubu tidak dapat berada di semua tempat, jadi setiap cabang memerlukan manajer.' },
  { di: 'kelola', sorot: '.waktuU', kata: 'Ini waktu Bubu. Membuka cabang, merekrut, menyurvei, bernegosiasi, dan mengunjungi cabang masing-masing memakai satu waktu. Pakailah dengan bijak.' },
  { di: 'kelola', sorot: '[data-aksi=distrik][data-k=pasar]', beres: () => pilihD === 'pasar', kata: 'Peta ini menunjukkan seluruh kota. Tanda tanya berarti distriknya belum disurvei. Tekan Pasar Lama.' },
  { di: 'kelola', sorot: '[data-aksi=survei]', beres: () => S.survei.pasar, kata: 'Lakukan survei untuk mengetahui siapa saja yang tinggal di sana.' },
  { di: 'kelola', sorot: '[data-aksi=konsep][data-k=keluarga]', beres: () => rencana.konsep === 'keluarga', kata: 'Setiap konsep menarik pelanggan yang berbeda. Di sini paling banyak keluarga, jadi Rumah Keluarga memiliki peminat terbanyak. Pilih konsep itu.' },
  { di: 'kelola', sorot: '[data-aksi=bukaCabang]', beres: () => S.cabang.length > 1, kata: 'Manajer yang belum bertugas sudah dipilihkan untukmu. Sekarang buka cabangnya!' },
  { di: 'kelola', sorot: '[data-aksi=distrik][data-k=pusat]', beres: () => pilihD === 'pusat', kata: 'Masih ada satu waktu tersisa. Tekan Pusat Kota untuk mengunjungi cabang pertama kita.' },
  { di: 'kelola', sorot: '[data-aksi=kunjungi]', beres: () => S.cabang[0].dikunjungi, kata: 'Kunjungan menaikkan mutu cabang, menyelesaikan masalah, dan menambah semangat manajernya.' },
  { di: 'kelola', sorot: '[data-aksi=buka]', beres: () => !!hari, kata: 'Semua waktu sudah terpakai. Jalankan minggu ini dan lihat hasilnya!' },
];
// Babak 5: jaringan nasional
const TUTOR5 = [
  { di: 'kelola', kata: 'Kopi Bubu siap menyebar ke seluruh Indonesia! Satu giliran adalah satu bulan. Kita akan memulai dengan membuka wilayah baru.' },
  { di: 'kelola', sorot: '#nusa [data-k=jateng]', beres: () => pilihR === 'jateng', kata: 'Peta ini dapat digeser. Tekan Jawa Tengah, tetangga terdekat Jakarta.' },
  { di: 'kelola', sorot: '[data-aksi=angkat5][data-k=koko]', beres: () => S.wil.jateng.direktur === 'koko', kata: 'Wilayah tanpa direktur tidak dapat berkembang. Semakin tinggi keahlian tumbuhnya, semakin banyak gerai yang dapat dibuka setiap bulan. Pilih Koko.' },
  { di: 'kelola', sorot: '[data-aksi=rencana][data-k=milik][data-n="1"]', beres: () => S.wil.jateng.rencana > 0, kata: 'Gerai milik sendiri memang mahal, tetapi seluruh untungnya menjadi milik kita. Rencanakan satu gerai.' },
  { di: 'kelola', sorot: '[data-aksi=rencana][data-k=mitra][data-n="1"]', beres: () => S.wil.jateng.rencanaMitra > 0, kata: 'Pada waralaba, mitra yang membayar pembangunannya. Kita menerima royalti, tetapi mutunya lebih sulit dijaga. Coba tambahkan satu.' },
  { di: 'kelola', sorot: '[data-aksi=tab][data-k=pasokan]', beres: () => tab === 'pasokan', kata: 'Semua gerai memerlukan biji kopi. Buka bagian Pasokan.' },
  { di: 'kelola', sorot: '.isiBiji', kata: 'Biji dipanen di kebun mitra, dipanggang di roastery, lalu dikirim ke setiap wilayah. Panen berubah menurut musim, jadi simpan sebagian untuk bulan yang sepi.' },
  { di: 'kelola', sorot: '[data-aksi=tab][data-k=program]', beres: () => tab === 'program', kata: 'Terakhir, buka bagian Program.' },
  { di: 'kelola', sorot: '.program', beres: () => !!S.pilihan, kata: 'Setiap bulan direksi menawarkan tiga program gratis, dan kamu hanya boleh memilih satu. Pilih yang paling kamu perlukan.' },
  { di: 'kelola', sorot: '[data-aksi=buka]', beres: () => !!hari, kata: 'Rencana sudah lengkap. Jalankan bulan ini!' },
];
// Babak 6: perusahaan terbuka
const TUTOR6 = [
  { di: 'kelola', kata: 'Selamat datang di kantor pusat, Bubu! Setiap lantai adalah satu divisi, dan satu giliran adalah satu triwulan, yaitu tiga bulan.' },
  { di: 'kelola', sorot: '#lantai6 [data-k=digital]', beres: () => pilihV === 'digital', kata: 'Lantai aplikasi belum memiliki pemimpin. Tekan lantai itu.' },
  { di: 'kelola', sorot: '[data-aksi=angkat6][data-k=koko]', beres: () => S.div.digital.kepala === 'koko', kata: 'Setiap divisi memerlukan dua keahlian tertentu. Dari direktur yang belum bertugas, Koko cukup cocok di sini. Pilih Koko.' },
  { di: 'kelola', sorot: '[data-aksi=dana][data-k=digital][data-n="1"]', beres: () => S.div.digital.dana > 1, kata: 'Dana pengembangan membuat divisi tumbuh. Tambahkan dana untuk aplikasi.' },
  { di: 'kelola', sorot: '.kira', kata: 'Perhatikan perkiraan laba. Dana yang besar mengurangi laba sekarang, tetapi memperbesar perusahaan nanti. Jangan sampai uang kita habis.' },
  { di: 'kelola', sorot: '[data-aksi=tab][data-k=keuangan]', beres: () => tab === 'keuangan', kata: 'Sekarang buka bagian Keuangan.' },
  { di: 'kelola', sorot: '.janjiP', kata: 'Setelah masuk bursa, kita harus menjanjikan laba kepada investor setiap triwulan. Janji yang berani lebih menguntungkan jika ditepati, tetapi berbahaya jika meleset.' },
  { di: 'kelola', sorot: '[data-aksi=buka]', beres: () => !!hari, kata: 'Kita siap memimpin. Jalankan triwulan ini!' },
];
let langkahDaftar = TUTOR; // berganti saat babak berganti
let tutorKe = -1, tutorCatat = {};
const tutorAktif = () => tutorKe >= 0 && tutorKe < langkahDaftar.length;
const langkahTutor = () => { const l = langkahDaftar[tutorKe]; return l && l.di === layar && (!l.tunggu || l.tunggu()) ? l : null; };
function mulaiTutor(babak) { langkahDaftar = babak === 6 ? TUTOR6 : babak === 5 ? TUTOR5 : babak === 4 ? TUTOR4 : babak === 3 ? TUTOR3 : babak === 2 ? TUTOR2 : TUTOR; tutorKe = 0; tutorCatat = {}; }
function sembunyiTutor() { $('#tutor').classList.remove('ada'); }
function perbaruiTutor() {
  if (!tutorAktif()) return sembunyiTutor();
  while (langkahDaftar[tutorKe]?.beres?.()) tutorKe++;
  const l = langkahTutor(); if (!l) return sembunyiTutor();
  if (l.tab && tab !== l.tab) { tab = l.tab; layarKelola(); }
  const T = $('#tutor'), s = $('#sorot'), k = $('#kataTutor'), W0 = innerWidth, H0 = innerHeight, e = l.sorot && document.querySelector(l.sorot);
  if (T.dataset.ke !== langkahDaftar.length + '-' + tutorKe) { T.dataset.ke = langkahDaftar.length + '-' + tutorKe; k.querySelector('p').textContent = l.kata; k.querySelector('.tbl').style.display = l.beres ? 'none' : ''; if (e && !e.closest('#adegan')) e.scrollIntoView({ block: 'center' }); if (!l.beres) k.querySelector('.tbl').focus({ preventScroll: true }); }
  T.classList.add('ada'); const b = e ? e.getBoundingClientRect() : { left: W0 / 2, top: H0 / 2, width: 0, height: 0 }, p = e ? 5 : 0;
  s.style.boxShadow = e ? '' : '0 0 0 9999px #3b1f3f59'; Object.assign(s.style, { left: b.left - p + 'px', top: b.top - p + 'px', width: b.width + p * 2 + 'px', height: b.height + p * 2 + 'px' });
  const kw = k.offsetWidth, kh = k.offsetHeight; let x = b.left + b.width / 2 - kw / 2, y = b.top - kh - 18;
  if (!e) { const d = $('#adegan').getBoundingClientRect(); y = layar === 'main' || W0 > 760 ? d.top + d.height * .1 : H0 / 2 - kh / 2; x = d.left + d.width / 2 - kw / 2; } else if (y < 8) y = b.top + b.height + 18;
  Object.assign(k.style, { left: Math.max(12, Math.min(W0 - kw - 12, x)) + 'px', top: Math.max(8, Math.min(H0 - kh - 8, y)) + 'px' });
}
// Selama tutorial, hanya bagian yang disorot dan balon Dudu yang dapat ditekan.
function tutorIzinkan(b) { if (b.closest('#kataTutor')) return true; const l = langkahTutor(); if (!l) return true; return !!(l.sorot && l.beres && b.closest(l.sorot)); }
