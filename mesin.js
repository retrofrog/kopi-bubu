// Aturan main tanpa tampilan. Dipakai oleh game (game.js) dan simulasi (alat/simulasi.js).
const D = typeof module !== 'undefined' ? require('./data.js') : DATA;
const batas = (v, a, b) => Math.max(a, Math.min(b, v));
const petakan = (o, f) => Object.fromEntries(Object.keys(o).map(k => [k, f(k, o[k])]));

function acakBobot(rng, bobot) {
  const e = Object.entries(bobot).filter(([, b]) => b > 0);
  let r = rng() * e.reduce((n, [, b]) => n + b, 0);
  for (const [k, b] of e) if ((r -= b) < 0) return k;
  return e.length ? e[e.length - 1][0] : null;
}
const pilihCuaca = rng => acakBobot(rng, petakan(D.cuaca, (k, c) => c.peluang));

function gameBaru() {
  return {
    versi: 4, uang: D.modalAwal, hari: 1, rating: 3, utang: 0, cuaca: 'cerah', fase: 'kelola', lokasi: 'kampus',
    stok: { kopi: 0, susu: 0, es: 0 }, harga: petakan(D.menu, (k, m) => m.wajar), up: {}, promo: {},
    tim: petakan(D.tim, () => ({ masuk: false, tenaga: 100, cepat: 0, ramah: 0 })), langganan: petakan(D.lokasi, () => 0),
    total: { gelas: 0, omzet: 0 }, riwayat: [], kejadianLalu: '', tamat: false, misi: 1, stat: { hari: 0, karyawan: 0, eskosu: 0, untung: 0, cicilan: 0, unggul: 0 },
    biji: 'standar', mutu: 3, pasar: { kopi: 1, susu: 1, es: 1 }, rata: petakan(D.bahan, (k, b) => b.harga), susuLama: 0, besok: 'cerah', acak: 1, kondisi: 100,
    lawan: { lokasi: 'taman', harga: 1 }, cicilanKe: 0, tunggakan: 0, telat: 0, bangkrut: false,
  };
}

// Permainan dari versi sebelumnya tetap dapat dilanjutkan.
function perbaruiSimpanan(s) {
  if (!s || s.versi === 4) return s; if (s.versi !== 3) return null;
  const b = gameBaru(), n = Object.assign(b, s, { versi: 4, stat: { ...b.stat, ...s.stat }, tim: petakan(D.tim, k => ({ masuk: false, tenaga: 100, cepat: 0, ramah: 0, ...s.tim[k] })) });
  n.misi = s.tamat ? D.misi.length : Math.min(s.misi, 4); delete n.belanja; return n;
}
const terbuka = (S, tab) => S.misi >= D.buka[tab];
// Kemajuan misi yang sedang berjalan: [sekarang, target]
function kemajuan(S) { const m = D.misi[S.misi - 1]; return m ? [Math.min(m.target, m.ukur === 'uang' ? S.uang : m.ukur === 'rating' ? S.rating : m.ukur === 'gelas' ? S.total.gelas : m.ukur === 'lunas' ? S.cicilanKe - (S.tunggakan ? 1 : 0) : S.stat[m.ukur] || 0), m.target] : [1, 1]; }
// Menyelesaikan misi yang targetnya tercapai. Misi terakhir selesai saat pemain membuka kios.
function selesaikanMisi(S) { const beres = []; while (S.misi < D.misi.length && kemajuan(S)[0] >= kemajuan(S)[1]) { const m = D.misi[S.misi - 1]; S.uang += m.hadiah; beres.push(m); S.misi++; if (D.misi[S.misi - 1].baru) S.stat[D.misi[S.misi - 1].ukur] = 0; /* misi ini dihitung sejak dimulai */ } return beres; }

const namaHari = S => D.namaHari[(S.hari - 1) % 7];
const akhirPekan = S => (S.hari - 1) % 7 > 4;
const menuBuka = S => Object.keys(D.menu).filter(k => !D.menu[k].butuh || S.up[D.menu[k].butuh]);
const kali = (S, sifat) => Object.entries(D.upgrade).reduce((n, [k, u]) => S.up[k] && u[sifat] ? n * u[sifat] : n, 1);
const promoAktif = (S, k) => (S.promo[k] || 0) >= S.hari;
const lokasiBuka = (S, k) => S.rating >= (D.lokasi[k].rating || 0) || S.lokasi === k;
const masuk = S => Object.keys(D.tim).filter(k => S.tim[k].masuk);
const muatTim = S => S.up.meja ? 2 : 1;
const aus = S => S.kondisi < D.rawat.parah ? D.rawat.lambatParah : S.kondisi < D.rawat.jelek ? D.rawat.lambatJelek : 1;
const lamaKerja = (S, k) => (k === 'bubu' ? D.bubu.lama : D.tim[k].lama * D.latih.cepat ** S.tim[k].cepat * (S.tim[k].tenaga < D.tenaga.lelah ? D.tenaga.lambat : 1)) * kali(S, 'cepat') * aus(S);
const ramahOrang = (S, k) => Math.min(5, D.tim[k].ramah + S.tim[k].ramah * D.latih.ramah), levelOrang = (S, k) => S.tim[k].cepat + S.tim[k].ramah;
const gajiOrang = (S, k) => Math.round(D.tim[k].gaji * (1 + D.latih.gaji * levelOrang(S, k)) / 1000) * 1000;
const biayaLatih = (S, k) => D.latih.harga * (1 + levelOrang(S, k)), biayaServis = S => Math.round((100 - S.kondisi) * D.rawat.biaya / 1000) * 1000;
function latih(S, k, apa) { const b = biayaLatih(S, k); if (S.tim[k][apa] >= D.latih.maks || S.uang < b) return false; S.uang -= b; S.tim[k][apa]++; return true; }
function servis(S) { const b = biayaServis(S); if (b <= 0 || S.uang < b) return false; S.uang -= b; S.kondisi = 100; return true; }
const lunas = S => S.cicilanKe >= D.cicilan.kali && !S.tunggakan;
const tagihan = S => Math.round((S.cicilanKe >= D.cicilan.kali ? 0 : D.cicilan.awal + D.cicilan.naik * S.cicilanKe) / 1000) * 1000 + S.tunggakan;
const sisaHari = S => (7 - S.hari % 7) % 7; // hari menuju Minggu
const hargaBahan = (S, b) => Math.max(50, Math.round(D.bahan[b].harga * (b === 'kopi' ? D.biji[S.biji].kali : 1) * S.pasar[b] / 50) * 50);
const isiGudang = S => S.stok.kopi + S.stok.susu + S.stok.es, muatGudang = S => D.gudang + (S.up.gudang ? D.upgrade.gudang.muat : 0);
const maksBeli = (S, b) => Math.max(0, Math.min(Math.floor(S.uang / hargaBahan(S, b)), muatGudang(S) - isiGudang(S)));
const ramahTim = S => { const a = [D.bubu.ramah, ...masuk(S).map(k => ramahOrang(S, k))]; return a.reduce((x, y) => x + y) / a.length; };
const biayaTetap = S => ({ sewa: D.lokasi[S.lokasi].sewa, gaji: masuk(S).reduce((n, k) => n + gajiOrang(S, k), 0) });

function peluangBeli(S, tipe, menu) {
  const rasio = S.harga[menu] / (D.menu[menu].wajar * D.pembeli[tipe].tahan * (1 + D.pembeli[tipe].peka * (S.mutu - 3)) * (.88 + .04 * S.rating));
  return 1 / (1 + Math.exp((rasio - 1.17) * 12));
}
const hargaRata = S => { const m = menuBuka(S); return m.reduce((n, k) => n + S.harga[k] / D.menu[k].wajar, 0) / m.length; };
const adaLawan = (S, lok = S.lokasi) => terbuka(S, 'lawan') && S.lawan.lokasi === lok;
// Bagian pembeli yang memilih gerobak Bubu saat Kopi Senin berada di tempat yang sama
const bagianBubu = S => batas(.5 + (S.rating - 4) * .2 + (S.lawan.harga - hargaRata(S)) * 1.1 + (S.mutu - 3) * .04, .2, .85);
// Orang yang tertarik per hari di sebuah lokasi, sebelum mereka melihat harga
function peminat(S, lok = S.lokasi) {
  const l = D.lokasi[lok];
  let n = D.pembeliDasar * (.55 + .15 * S.rating) * D.cuaca[S.cuaca].ramai * (akhirPekan(S) ? l.libur : l.kerja) * (S.cuaca === 'hujan' ? l.hujan : 1) * (1 + S.langganan[lok]) * kali(S, 'ramai') * (adaLawan(S, lok) ? bagianBubu(S) * 1.3 : 1);
  for (const k in D.promo) if (promoAktif(S, k)) n *= D.promo[k].naik;
  return n;
}
const minat = (S, tipe, m) => D.pembeli[tipe].suka[m] * D.cuaca[S.cuaca].suka[m];
// Perkiraan untuk layar pengelolaan
function perkiraan(S, lok = S.lokasi) {
  const siapa = D.lokasi[lok].siapa, jS = Object.values(siapa).reduce((a, b) => a + b), n = peminat(S, lok), buka = menuBuka(S), jual = {}, bahan = { kopi: 0, susu: 0, es: 0 };
  let pembeli = 0, rataLama = 0, laba = 0;
  for (const m of buka) jual[m] = 0;
  for (const t in siapa) {
    const jM = buka.reduce((a, m) => a + minat(S, t, m), 0);
    for (const m of buka) jual[m] += n * siapa[t] / jS * minat(S, t, m) / jM * peluangBeli(S, t, m);
  }
  for (const m of buka) { pembeli += jual[m]; rataLama += jual[m] * D.menu[m].lama; laba += jual[m] * (S.harga[m] - modal(S, m)); for (const b of D.menu[m].resep) bahan[b] += jual[m]; }
  rataLama = pembeli ? rataLama / pembeli : 1;
  const sanggup = ['bubu', ...masuk(S)].reduce((a, k) => a + D.lamaHari / (lamaKerja(S, k) * rataLama), 0);
  const { gaji } = biayaTetap(S), f = pembeli ? Math.min(1, sanggup / pembeli) : 0;
  return { peminat: n, pembeli, sanggup, bahan, jual, untung: laba * f - gaji - D.lokasi[lok].sewa };
}
const modal = (S, m) => D.menu[m].resep.reduce((a, b) => a + (S.stok[b] > 0 ? S.rata[b] : hargaBahan(S, b)), 0);

// Harga rata-rata dan mutu stok ikut berubah saat bahan baru dicampur dengan sisa kemarin.
function beliBahan(S, b, n) {
  const h = hargaBahan(S, b), lama = S.stok[b]; if (n < 0) n = -Math.min(-n, lama); else n = Math.min(n, maksBeli(S, b));
  if (!n) return 0; const baru = lama + n; S.uang -= n * h; S.stok[b] = baru;
  if (baru > 0) { S.rata[b] = Math.max(0, (S.rata[b] * lama + h * n) / baru); if (b === 'kopi') S.mutu = batas((S.mutu * lama + D.biji[S.biji].mutu * n) / baru, 1, 5); }
  return n;
}
function beliUpgrade(S, k) { if (S.up[k] || S.uang < D.upgrade[k].harga) return false; S.uang -= D.upgrade[k].harga; S.up[k] = 1; return true; }
function beliPromo(S, k) { const p = D.promo[k]; if (promoAktif(S, k) || S.uang < p.harga) return false; S.uang -= p.harga; S.promo[k] = S.hari + p.lama - 1; return true; }
function aturMasuk(S, k) {
  const o = S.tim[k]; if (o.masuk) { o.masuk = false; return true; }
  if (masuk(S).length >= muatTim(S)) { if (muatTim(S) > 1) return false; for (const j of masuk(S)) S.tim[j].masuk = false; }
  o.masuk = true; return true;
}
// Dudu menolong kalau uang dan stok tidak cukup untuk berjualan lagi.
function perluPinjaman(S) { return S.stok.kopi < 8 && (S.uang < 25000 && !S.utang || S.uang < hargaBahan(S, 'kopi')); }
function pinjam(S) { S.uang += D.pinjamanDudu; S.utang += D.pinjamanDudu; }

const modalRata = (S, m) => D.menu[m].resep.reduce((a, b) => a + S.rata[b], 0);

class Hari {
  constructor(S, rng = Math.random) {
    Object.assign(this, { S, rng, t: 0, id: 0, antre: [], acara: [], selesai: false, tutupCepat: false, ramai: 1, sibuk: 0, tawaran: null });
    this.kru = ['bubu', ...masuk(S)].map(k => ({ k, p: null, sisa: 0, lama: 1 }));
    this.ramah = ramahTim(S);
    this.catat = { jual: {}, omzet: 0, tip: 0, gelas: 0, modal: 0, pergi: 0, mahal: 0, orang: 0, habis: 0, penuh: 0, lain: 0, dadakan: 0, ratingAwal: S.rating };
    this.jeda = .6; this.awalSusu = S.stok.susu; this.tambahSusu = 0; this.nKejadian = 0;
    this.waktuKejadian = S.hari > 2 && rng() < D.peluangKejadian ? D.lamaHari * (.25 + rng() * .3) : Infinity;
  }
  lapor(k, d = {}) { this.acara.push({ k, ...d }); }
  get buka() { return this.t < D.lamaHari && !this.tutupCepat; }
  bisa(m) { return D.menu[m].resep.every(b => this.S.stok[b] > 0); }

  datang() {
    this.catat.orang++;
    const { S, rng, catat: c } = this, l = D.lokasi[S.lokasi], tipe = acakBobot(rng, l.siapa);
    if (this.antre.length >= D.antreMaks) { c.penuh++; return this.lapor('penuh', { tipe }); }
    const bobot = a => Object.fromEntries(a.map(m => [m, minat(S, tipe, m)])), mau = acakBobot(rng, bobot(menuBuka(S)));
    let pesan = mau;
    if (!this.bisa(mau)) { // sebagian mau ganti pesanan, sisanya pergi
      pesan = rng() < .5 ? acakBobot(rng, bobot(menuBuka(S).filter(m => this.bisa(m)))) : null;
      if (!pesan) { c.habis++; return this.lapor('habis', { tipe, menu: mau }); }
    }
    if (rng() > peluangBeli(S, tipe, pesan)) { c.mahal++; return this.lapor('mahal', { tipe, menu: pesan }); }
    for (const b of D.menu[pesan].resep) S.stok[b]--; // bahan disisihkan saat memesan
    const maks = D.pembeli[tipe].sabar * (l.sabar || 1) * kali(S, 'sabar');
    const p = { id: ++this.id, tipe, pesan, sabar: maks, maks, dibuat: null };
    this.antre.push(p); this.lapor('datang', { p });
  }
  nilai(b) { this.S.rating = batas(this.S.rating + (b - this.S.rating) * .013, 1, 5); }

  langkah(dt) {
    if (this.selesai || this.tawaran) return;
    this.t += dt; const { S } = this;
    if (this.buka && this.t >= this.waktuKejadian) { this.waktuKejadian = Infinity; if (this.mulaiKejadian()) return; }
    if (this.buka && (this.jeda -= dt) <= 0) { this.datang(); this.jeda = D.lamaHari / (peminat(S) * S.acak * this.ramai) * (.55 + this.rng() * .9); }
    if (this.sibuk > 0) this.sibuk -= dt;
    else for (const o of this.kru) {
      if (!o.p) { o.p = this.antre.find(p => !p.dibuat); if (!o.p) continue; o.p.dibuat = o; o.lama = o.sisa = lamaKerja(S, o.k) * D.menu[o.p.pesan].lama; }
      if ((o.sisa -= dt) <= 0) { const p = o.p; o.p = null; this.jual(p); }
    }
    for (const p of [...this.antre]) if (!p.dibuat && (p.sabar -= dt) <= 0) {
      this.antre.splice(this.antre.indexOf(p), 1); for (const b of D.menu[p.pesan].resep) S.stok[b]++;
      this.catat.pergi++; this.nilai(1); this.lapor('ngambek', { p });
    }
    if (!this.buka && !this.antre.length && this.sibuk <= 0) { this.selesai = true; this.lapor('tutup'); }
  }
  jual(p) {
    const { S, catat: c } = this, harga = S.harga[p.pesan], lambat = p.sabar / p.maks <= .55;
    // cepat, ramah, dan mutu kopi masing-masing dapat menambah satu bintang
    const bintang = 2 + (lambat ? 0 : 1) + (this.rng() < .05 + .15 * (this.ramah - 1) ? 1 : 0) + (this.rng() < (S.mutu - 1.5) / 3.3 ? 1 : 0);
    const tip = bintang === 5 && this.rng() < .35 ? 1000 : 0;
    this.antre.splice(this.antre.indexOf(p), 1);
    c.gelas++; c.omzet += harga; c.tip += tip; c.modal += modalRata(S, p.pesan); c.jual[p.pesan] = (c.jual[p.pesan] || 0) + 1; S.uang += harga + tip;
    this.nilai(bintang); this.lapor('laku', { p, harga, tip, bintang, lambat });
  }

  hargaDadakan(b, n = 5) { return Math.round(n * hargaBahan(this.S, b) * D.dadakan / 50) * 50; }
  beliDadakan(b, n = 5) {
    const biaya = this.hargaDadakan(b, n); if (this.S.uang < biaya) return false; if (b === 'susu') this.tambahSusu += n;
    this.S.uang -= biaya; this.S.stok[b] += n; this.catat.dadakan += biaya - n * this.S.rata[b]; return true;
  }

  mulaiKejadian() {
    const { S } = this, rusak = S.kondisi < D.rawat.parah && this.rng() < .6;
    const k = rusak ? 'rusak' : acakBobot(this.rng, petakan(D.kejadian, (k, e) => k === S.kejadianLalu || k === 'rusak' || e.syarat === 'kru' && this.kru.length < 2 || e.cuaca && !e.cuaca.includes(S.cuaca) ? 0 : 1));
    this.tawaran = k; S.kejadianLalu = k; this.lapor('tawaran', { id: k });
    if (S.misi >= 5 && ++this.nKejadian < 2 && this.rng() < .45) this.waktuKejadian = this.t + 12 + this.rng() * 10; // hari yang lebih sibuk setelah pesaing datang
    return true;
  }
  bolehPilih(i) { const q = D.kejadian[this.tawaran].pilih[i]; return this.S.uang + (q.uang || 0) >= 0 && Object.entries(q.butuh || {}).every(([b, n]) => this.S.stok[b] >= n); }
  pilih(i) {
    if (!this.tawaran || !this.bolehPilih(i)) return null;
    const { S, catat: c } = this, k = this.tawaran, q = D.kejadian[k].pilih[i]; this.tawaran = null;
    const sukses = this.rng() < (q.peluang ?? 1);
    S.uang += q.uang || 0;
    for (const [b, n] of Object.entries(q.stok || {})) S.stok[b] += n;
    if (k !== 'pemasok') c.lain += q.uang || 0; else if (q.uang) S.rata.kopi = (S.rata.kopi * (S.stok.kopi - 30) + 30000) / S.stok.kopi;
    for (const [b, n] of Object.entries(q.stok || {})) if (n < 0) c.lain += Math.round(n * S.rata[b]);
    if (q.ramai && sukses) this.ramai *= q.ramai;
    if (q.rating) S.rating = batas(S.rating + q.rating, 1, 5);
    if (q.kondisi) S.kondisi = Math.min(100, S.kondisi + q.kondisi);
    if (q.tutup) this.tutupCepat = true;
    const o = this.kru[this.kru.length - 1];
    if (q.tenaga && o.k !== 'bubu') S.tim[o.k].tenaga = Math.max(0, S.tim[o.k].tenaga + q.tenaga);
    if (q.pulang && o.k !== 'bubu') { if (o.p) o.p.dibuat = null; this.kru.pop(); }
    if (q.rombongan) {
      const { n, diskon } = q.rombongan, u = Math.round(n * S.harga.kosu * (1 - diskon)); S.uang += u; S.stok.kopi -= n; S.stok.susu -= n;
      c.gelas += n; c.jual.kosu = (c.jual.kosu || 0) + n; c.omzet += u; c.modal += n * modalRata(S, 'kosu'); this.sibuk = n * .35;
    }
    return sukses ? q.hasil : q.gagal;
  }

  // Dipanggil sekali setelah selesai. Mengembalikan laporan harian.
  tutupBuku() {
    const { S, catat: c } = this, { sewa, gaji } = biayaTetap(S);
    const esCair = S.stok.es, cair = Math.round(esCair * S.rata.es); S.stok.es = 0;
    // susu yang dibeli sebelum hari ini dipakai lebih dahulu; sisanya basi
    const pakai = this.awalSusu + this.tambahSusu - S.stok.susu, susuBasi = batas(S.susuLama - pakai, 0, S.stok.susu), basi = Math.round(susuBasi * S.rata.susu); S.stok.susu -= susuBasi; S.susuLama = S.stok.susu;
    const tetap = Math.min(S.uang, sewa + gaji); S.uang -= tetap; // kalau uang kurang, sisanya diikhlaskan
    const cicil = Math.min(S.utang, Math.floor(S.uang * .3 / 1000) * 1000); S.uang -= cicil; S.utang -= cicil;
    let cicilan = 0, telat = false; const tempo = S.hari % 7 === 0 && !lunas(S), tagih = tagihan(S);
    if (tempo) { S.cicilanKe++; if (S.uang >= tagih) { S.uang -= cicilan = tagih; S.tunggakan = 0; S.telat = 0; S.stat.cicilan++; } else { telat = true; S.telat++; S.tunggakan = Math.round(tagih * (1 + D.cicilan.denda) / 1000) * 1000; if (S.telat >= 2) S.bangkrut = true; } }
    if (terbuka(S, 'alat')) S.kondisi = batas(S.kondisi - D.rawat.harian - c.gelas * D.rawat.perGelas - (S.cuaca === 'hujan' ? D.rawat.hujan : 0), 0, 100);
    const lawan = adaLawan(S) ? { gelas: Math.round(c.orang / (bagianBubu(S) * 1.3) * (1 - bagianBubu(S)) * 1.3 * .75), unggul: false } : null; if (lawan && c.gelas > lawan.gelas) { lawan.unggul = true; S.stat.unggul++; }
    for (const k in S.langganan) S.langganan[k] = batas(S.langganan[k] + (k === S.lokasi ? D.langganan.naik : -D.langganan.turun), 0, D.langganan.maks);
    const kerja = masuk(S);
    for (const k in S.tim) S.tim[k].tenaga = batas(S.tim[k].tenaga + (S.tim[k].masuk ? -D.tenaga.kerja : D.tenaga.istirahat), 0, 100);
    S.total.gelas += c.gelas; S.total.omzet += c.omzet + c.tip;
    const L = { hari: S.hari, nama: namaHari(S), cuaca: S.cuaca, lokasi: S.lokasi, kerja, ...c, modal: Math.round(c.modal), dadakan: Math.round(c.dadakan), esCair, cair, susuBasi, basi, sewa, gaji, cicil, cicilan, tagih, telat, lunas: tempo && lunas(S), lawan, untung: Math.round(c.omzet + c.tip - c.modal - cair - basi - sewa - gaji + c.lain - c.dadakan), ratingAkhir: S.rating };
    const t = S.stat; t.hari++; if (kerja.length) t.karyawan++; t.eskosu += c.jual.eskosu || 0; t.untung = Math.max(t.untung, L.untung);
    S.stat.harum = (S.stat.harum || 0) + (S.rating >= D.harum ? 1 : 0);
    S.riwayat.push({ hari: S.hari, untung: L.untung, gelas: c.gelas }); return L;
  }
}
function hariBaru(S, rng = Math.random) {
  S.hari++; S.fase = 'kelola'; S.cuaca = rng() < D.tebakCuaca ? S.besok : pilihCuaca(rng); S.besok = pilihCuaca(rng);
  const p = D.pasar; S.acak = 1 + (rng() * 2 - 1) * D.acak;
  for (const b in S.pasar) S.pasar[b] = batas(S.pasar[b] + (1 - S.pasar[b]) * p.pulih + (rng() - .5) * p.goyang, p.min, p.maks);
  const lok = Object.keys(D.lokasi); S.lawan = { lokasi: rng() < D.lawan.ikut ? S.lokasi : lok[rng() * lok.length | 0], harga: D.lawan.murah + rng() * D.lawan.rentang };
}

const ALAT_MESIN = { D, pilihCuaca, acakBobot, batas, petakan }; // dipakai mesin2.js
if (typeof module !== 'undefined') module.exports = { D, pilihCuaca, acakBobot, batas, petakan, Hari, gameBaru, hariBaru, beliBahan, beliUpgrade, beliPromo, aturMasuk, masuk, muatTim, perkiraan, perluPinjaman, pinjam, menuBuka, lokasiBuka, promoAktif, akhirPekan, terbuka, selesaikanMisi, hargaBahan, maksBeli, latih, biayaLatih, servis, biayaServis, tagihan, sisaHari, bagianBubu, adaLawan, ramahTim, perbaruiSimpanan };
