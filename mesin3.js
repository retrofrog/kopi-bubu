// Aturan main Babak 3 (coffee shop) tanpa tampilan.
const K3 = (() => {
  const node = typeof module !== 'undefined', E = node ? require('./data3.js') : DATA3, { D: D1, pilihCuaca, acakBobot, batas, petakan } = node ? require('./mesin.js') : ALAT_MESIN, E2 = node ? require('./data2.js') : DATA2;
  const SIF = ['pagi', 'sore'], BAG = ['kasir', 'bar', 'dapur', 'pelayan'], SEG = Object.keys(E.segmen);
  const MENU = {}; // menu Babak 2 dengan harga coffee shop, ditambah menu baru
  for (const [k, m] of Object.entries(E2.menu)) MENU[k] = { ...m, wajar: Math.round(m.wajar * E.naikHarga / 1000) * 1000, suka: { ...m.suka, rubah: E.sukaBaru[k][0], domba: E.sukaBaru[k][1] } }; Object.assign(MENU, E.menuBaru);

  function mulai(S) { // S: simpanan Babak 2, atau null
    const uang = E.modal + (S ? Math.max(0, S.uang - E2.target) : 0);
    return {
      versi: 4, babak: 3, uang, hari: 1, rating: S ? batas(S.rating, 3.5, 4.1) : 3.7, cuaca: 'cerah', besok: 'cerah', acak: 1, lokasi: S?.lokasi || 'taman', up: {}, tamat: false, bangkrut: false,
      orang: petakan(E.orang, (k, o) => { const l = S?.orang[k]; return { punya: !o.kontrak, tenaga: 100, latih: l?.latih || 0, kasir: l?.kasir || 0, bar: l?.bar || 0, dapur: l?.dapur || 0, pelayan: 0 }; }),
      jadwal: { pagi: { kasir: ['melati'], bar: ['bubu'], dapur: ['gembul'], pelayan: ['koko'] }, sore: { kasir: ['melati'], bar: ['dudu'], dapur: ['oyen'], pelayan: ['lala'] } },
      menu: ['hitam', 'kosu', 'eskosu', 'teh', 'roti'], resep: petakan(MENU, (k, m) => !m.resep || !!S?.resep[k]), harga: 1, pemasok: 'agen', pasar: 1, cadangan: 1.15, antar: false,
      denah: E.denahAwal.map(([jenis, k, b], i) => ({ id: i + 1, jenis, k, b })), idBaru: 20, gudang: {},
      pamor: petakan(E.segmen, () => 35), acara: 'tanpa', acaraLalu: '', senin: { segmen: 'kucing', sisa: 3 }, minggu: 0, tunggakan: 0, telat: 0,
      misi: 1, stat: { hari: 0, layani: 0, acara: [] }, total: { rombongan: 0, omzet: 0 }, riwayat: [], kejadianLalu: '',
    };
  }
  const terbuka = (S, t) => S.misi >= E.buka[t], tingkat = (S, k) => S.up[k] || 0, akhirPekan = S => (S.hari - 1) % 7 > 4;
  const baris = S => E.baris + tingkat(S, 'ruang'), slot = S => E.slot + tingkat(S, 'papan') * E.slotPapan, posisi = (S, b) => 1 + Object.values(E.upgrade).reduce((n, u, i) => n + (u.pos === b && S.up[Object.keys(E.upgrade)[i]] ? 1 : 0), 0);

  // ---------- denah ----------
  const lebar = j => E.perabot[j].lebar, petak = o => Array.from({ length: lebar(o.jenis) }, (_, i) => [o.k + i, o.b]);
  const isiPetak = (S, k, b) => S.denah.find(o => o.b === b && k >= o.k && k < o.k + lebar(o.jenis));
  const muat = (S, jenis, k, b, kecuali) => k >= 0 && b >= 0 && b < baris(S) && k + lebar(jenis) <= E.kolom && Array.from({ length: lebar(jenis) }, (_, i) => isiPetak(S, k + i, b)).every(o => !o || o.id === kecuali);
  const jarak = (o, p) => { const a = o.k, a2 = o.k + (o.lebar || lebar(o.jenis)) - 1, c = p.k, c2 = p.k + (p.lebar || lebar(p.jenis)) - 1; return Math.max(Math.max(0, c - a2, a - c2), Math.abs(o.b - p.b)); };
  function suasana(S, meja) { // jumlah pengaruh semua benda di sekitar meja; benda sejenis yang kedua hanya berpengaruh setengah
    const h = { colok: 0, tenang: 0, hangat: 0, ramai: 0, main: 0 }, hitung = {}; let redam = 1; for (const [a, n] of Object.entries(E.perabot[meja.jenis].milik || {})) h[a] += n;
    for (const o of [...S.denah].filter(o => o.id !== meja.id && E.perabot[o.jenis].aura).sort((a, b) => jarak(a, meja) - jarak(b, meja))) { const q = E.perabot[o.jenis], d = jarak(o, meja); if (d > 2) continue; const n = hitung[o.jenis] = (hitung[o.jenis] || 0) + 1, f = (d <= 1 ? 1 : .5) / (n > 1 ? 2 : 1); for (const a in q.aura) h[a] += q.aura[a] * f; if (q.redam && d <= 1) redam = q.redam; }
    for (const t of E.tetap) { const d = jarak(t, meja); if (d <= 1) for (const a in t.aura) h[a] += t.aura[a]; }
    h.ramai *= redam; h.main *= redam === 1 ? 1 : .7; return h;
  }
  const kecocokan = (S, meja, seg) => { const h = suasana(S, meja), s = E.segmen[seg].suka; return Math.round(batas(38 + 10 * Object.keys(h).reduce((n, a) => n + h[a] * (s[a] || 0), 0), 5, 100)); };
  const daftarMeja = S => S.denah.filter(o => E.perabot[o.jenis].kursi), ukuranSeg = g => Math.min(...E.segmen[g].orang);
  const terbaik = (S, g) => Math.max(0, ...daftarMeja(S).filter(o => E.perabot[o.jenis].kursi >= ukuranSeg(g)).map(o => kecocokan(S, o, g)));
  function taruh(S, jenis, k, b) { // memakai barang di gudang lebih dahulu, lalu membeli
    if (!muat(S, jenis, k, b)) return false; if (S.gudang[jenis]) S.gudang[jenis]--; else { if (S.uang < E.perabot[jenis].harga) return false; S.uang -= E.perabot[jenis].harga; }
    S.denah.push({ id: S.idBaru++, jenis, k, b }); return true;
  }
  function pindah(S, id, k, b) { const o = S.denah.find(o => o.id === id); if (!o || !muat(S, o.jenis, k, b, id)) return false; o.k = k; o.b = b; return true; }
  function simpanBarang(S, id) { const i = S.denah.findIndex(o => o.id === id); if (i < 0) return false; const [o] = S.denah.splice(i, 1); S.gudang[o.jenis] = (S.gudang[o.jenis] || 0) + 1; return true; }
  function jualBarang(S, id) { const i = S.denah.findIndex(o => o.id === id); if (i < 0) return false; const [o] = S.denah.splice(i, 1); S.uang += Math.round(E.perabot[o.jenis].harga * E.jual); return true; }

  // ---------- tim ----------
  const ahli = (S, k, b) => Math.min(5, E.orang[k][b] + S.orang[k][b]), ramah = (S, k) => Math.max(1, E.orang[k].ramah - (S.orang[k].tenaga < E.tenaga.lelah ? 1.5 : 0)), gaji = (S, k) => Math.round(E.orang[k].gaji * (1 + .06 * S.orang[k].latih) / 1000) * 1000;
  const lamaBagian = (S, k, b) => E.bagian[b].lama / (.4 + .2 * ahli(S, k, b)) * (S.orang[k].tenaga < E.tenaga.lelah ? E.tenaga.lambat : 1) * E.upgrade[b].cepat[1] ** tingkat(S, b) * (1 + Math.max(0, S.menu.length - 6) * .03) * (b === 'bar' ? acara(S).bar || 1 : 1);
  function pasang(S, sif, b, i, k) { const j = S.jadwal[sif], isi = j[b][i] || null; if (k) for (const c of BAG) { const x = j[c].indexOf(k); if (x >= 0) { if (c === b && x === i) return true; if (isi) j[c][x] = isi; else j[c].splice(x, 1); } } if (k) j[b][i] = k; else j[b].splice(i, 1); j[b] = j[b].filter(Boolean); return true; }
  // Dudu menyusun jadwal: mengisi bagian yang paling berat dengan orang yang paling ahli dan masih bertenaga
  function susunOtomatis(S) {
    const sibuk = {}; for (const s of SIF) S.jadwal[s] = petakan(E.bagian, () => []);
    for (const [i, s] of SIF.entries()) {
      const pakai = new Set(), isi = b => { const c = Object.keys(S.orang).filter(k => S.orang[k].punya && !pakai.has(k)).map(k => [k, ahli(S, k, b) + (['kasir', 'pelayan'].includes(b) ? E.orang[k].ramah * .3 : 0) - (S.orang[k].tenaga < 50 ? 3 : 0) - (sibuk[k] ? 1 : 0) - Math.max(...BAG.map(x => ahli(S, k, x))) * .55]).sort((a, b) => b[1] - a[1])[0]; if (!c) return false; S.jadwal[s][b].push(c[0]); pakai.add(c[0]); sibuk[c[0]] = 1; return true; };
      for (const b of ['bar', 'dapur', 'kasir', 'pelayan']) isi(b);
      for (let n = 0; n < 4; n++) { const p = perkiraan(S).sif[i], b = BAG.filter(b => S.jadwal[s][b].length < posisi(S, b)).sort((x, y) => p.beban[y] / p.kap[y] - p.beban[x] / p.kap[x])[0]; if (!b || p.beban[b] / p.kap[b] < .8 || !isi(b)) break; }
    }
  }

  // ---------- permintaan ----------
  const acara = S => E.acara[terbuka(S, 'acara') ? S.acara : 'tanpa'], bisaAcara = (S, k) => !E.acara[k].perlu || S.denah.some(o => o.jenis === E.acara[k].perlu);
  const tarikAcara = (S, g) => { const t = acara(S).tarik[g] || 1; return 1 + (t - 1) * (S.acara === S.acaraLalu && t > 1 ? E.bosan : 1); };
  const belanja = (S, g) => { const a = acara(S); return (a.tarik[g] || 1) > 1 ? 1 + ((a.belanja || 1) - 1) * (S.acara === S.acaraLalu ? E.bosan : 1) : 1; };
  const betah = c => .55 + .9 * c / 100; // pelanggan yang cocok dengan mejanya memesan lebih banyak
  const tekanan = (S, g) => !terbuka(S, 'lawan') || S.senin.segmen !== g ? 1 : S.pamor[g] >= E.senin.batas ? E.senin.setia : E.senin.tekan;
  const mutu = S => E2.pemasok[S.pemasok].mutu, modal = (S, m) => Math.round(MENU[m].modal * E2.pemasok[S.pemasok].kali * (S.pemasok === 'pasar' ? S.pasar : 1) / 50) * 50, hargaJual = (S, m) => Math.round(MENU[m].wajar * S.harga / 500) * 500;
  const maumembeli = (S, g) => 1 / (1 + Math.exp((S.harga / (E.segmen[g].tahan * (1 + .04 * (mutu(S) - 3)) * (.86 + .04 * S.rating)) - 1.17) * 11));
  const rombongan = (S, g) => { const s = E.segmen[g]; return s.dasar * (.25 + S.pamor[g] / 66) * (akhirPekan(S) ? s.libur : s.kerja) * (S.cuaca === 'hujan' ? .88 : 1) * tarikAcara(S, g) * tekanan(S, g) * (.8 + .035 * S.menu.length); };
  const pesanAntar = S => S.antar ? E.antar.dasar * (.4 + .16 * S.rating) * (S.cuaca === 'hujan' ? 1.6 : 1) : 0;
  const menuBagian = (S, b) => S.menu.filter(m => MENU[m].bagian === b);
  const minat = (S, g, m, i) => MENU[m].suka[g] * MENU[m].waktu[i] * (MENU[m].dingin ? { panas: 1.7, hujan: .5, cerah: 1 }[S.cuaca] : { panas: .7, hujan: 1.3, cerah: 1 }[S.cuaca]), rata = a => a.reduce((x, y) => x + y, 0) / a.length;
  function perkiraan(S) {
    const porsi = petakan(MENU, () => 0), sif = [], meja = daftarMeja(S); let laba = 0, total = 0, layan = 0;
    for (const [i, s] of SIF.entries()) {
      const j = S.jadwal[s], beban = { kasir: 0, bar: 0, dapur: 0, pelayan: 0 }, jual = {}; let grup = 0, waktuMeja = 0;
      for (const g of [...SEG, 'kancil']) {
        const antar = g === 'kancil', q = E.segmen[g], n = antar ? pesanAntar(S) / 2 : rombongan(S, g) / 2 * q.sif[i] * maumembeli(S, g) * (terbaik(S, g) ? 1 : 0), orang = antar ? 1.6 : rata(q.orang); if (!n) continue; grup += n;
        const cocok = antar ? 0 : terbaik(S, g) * .8, minum = n * orang * (antar ? 1 : 1 + .6 * (cocok / 100) ** 1.5), makan = j.dapur.length ? n * orang * (antar ? .35 : Math.min(.95, q.makan * betah(cocok))) : 0;
        for (const [b, k] of [['bar', minum], ['dapur', makan]]) { const ms = menuBagian(S, b), w = ms.reduce((a, m) => a + minat(S, g, m, i), 0); for (const m of ms) jual[m] = (jual[m] || 0) + k * minat(S, g, m, i) / w * (antar ? E.antar.potong : belanja(S, g)); }
        beban.kasir += n * (.7 + .3 * (minum + makan) / n); if (!antar) { beban.pelayan += n * (1 + .6 * (cocok / 100) ** 1.5) * (.55 + 4 * E.jalan) + n * E.bersih; waktuMeja += n * (8 + q.lama * (1 + .5 * (cocok / 100) ** 1.5) + 2); }
      }
      for (const m in jual) beban[MENU[m].bagian] += jual[m] * MENU[m].lama; const kap = {}; for (const b of BAG) kap[b] = j[b].reduce((a, k) => a + E.lamaHari / 2 / lamaBagian(S, k, b), 0);
      const f = Math.min(1, kap.kasir / beban.kasir, kap.bar / beban.bar, beban.dapur ? Math.max(.5, kap.dapur / beban.dapur) : 1, kap.pelayan / beban.pelayan, meja.length * E.lamaHari / 2 * .85 / Math.max(1, waktuMeja));
      for (const m in jual) { porsi[m] += jual[m] * f; laba += jual[m] * f * (hargaJual(S, m) - modal(S, m)); } total += grup; layan += grup * f; sif.push({ grup, beban, kap, meja: waktuMeja / Math.max(1, meja.length * E.lamaHari / 2 * .85) });
    }
    const upah = SIF.reduce((a, s) => a + BAG.reduce((x, b) => x + S.jadwal[s][b].reduce((y, k) => y + gaji(S, k), 0), 0), 0); return { sif, porsi, total, layan, upah, untung: laba - upah - acara(S).biaya };
  }
  const siapkan = (S, p = perkiraan(S)) => petakan(p.porsi, (m, n) => S.menu.includes(m) ? Math.ceil(n * S.cadangan) + 1 : 0), biayaBahan = (S, st = siapkan(S)) => Object.entries(st).reduce((a, [m, n]) => a + n * modal(S, m), 0);
  const tagihan = S => Math.round(E.sewa * (1 + E.naikSewa * S.minggu) / 10000) * 10000 + S.tunggakan, sisaHari = S => (7 - S.hari % 7) % 7, siap = S => SIF.every(s => ['kasir', 'bar', 'pelayan'].every(b => S.jadwal[s][b].length)) && daftarMeja(S).length > 0;

  const bayar = (S, n) => S.uang >= n && ((S.uang -= n), true);
  function pilihMenu(S, m) { const i = S.menu.indexOf(m); if (i >= 0) { if (menuBagian(S, 'bar').length < 2 && MENU[m].bagian === 'bar') return false; S.menu.splice(i, 1); return true; } if (!S.resep[m] || S.menu.length >= slot(S)) return false; S.menu.push(m); return true; }
  const beliResep = (S, m) => !S.resep[m] && bayar(S, MENU[m].resep) && (S.resep[m] = true), beliUpgrade = (S, k) => { const h = E.upgrade[k].harga[tingkat(S, k)]; if (!h || !bayar(S, h)) return false; S.up[k] = tingkat(S, k) + 1; return true; };
  const rekrut = (S, k) => !S.orang[k].punya && bayar(S, E.orang[k].kontrak) && (S.orang[k].punya = true), biayaLatih = (S, k) => E.latih.harga * (1 + S.orang[k].latih), latih = (S, k, b) => { if (ahli(S, k, b) >= 5 || !bayar(S, biayaLatih(S, k))) return false; S.orang[k][b]++; S.orang[k].latih++; return true; };
  const ukuran = { uang: S => S.uang, rating: S => S.rating, cocok: S => SEG.filter(g => terbaik(S, g) >= 75).length, pamor: S => SEG.filter(g => S.pamor[g] >= 65).length, acara: S => S.stat.acara.length, rombongan: S => S.total.rombongan, harum: S => S.stat.harum || 0 };
  const kemajuan = S => { const m = E.misi[S.misi - 1]; return [Math.min(m.target, (ukuran[m.ukur] || (S => S.stat[m.ukur]))(S)), m.target]; };
  function selesaikanMisi(S) { const a = []; while (S.misi < E.misi.length && kemajuan(S)[0] >= kemajuan(S)[1]) { const m = E.misi[S.misi - 1]; S.uang += m.hadiah; a.push(m); S.misi++; if (E.misi[S.misi - 1].baru) S.stat[E.misi[S.misi - 1].ukur] = 0; /* dihitung sejak misinya dimulai */ } return a; }

  // ---------- satu hari ----------
  class Hari {
    constructor(S, rng = Math.random) {
      Object.assign(this, { S, rng, lama: E.lamaHari, t: 0, id: 0, antre: [], lobi: [], tamu: [], tugas: { bar: [], dapur: [], pelayan: [] }, kerja: { kasir: [], bar: [], dapur: [], pelayan: [] }, henti: {}, acara: [], selesai: false, tutupCepat: false, ramai: 1, lamaDuduk: 1, tawaran: null, sifKini: 0 });
      this.stok = siapkan(S); let n = biayaBahan(S, this.stok); if (n > S.uang) { const f = Math.max(0, S.uang / n); for (const m in this.stok) this.stok[m] = Math.floor(this.stok[m] * f); n = biayaBahan(S, this.stok); } S.uang -= n; this.promo = Math.min(S.uang, acara(S).biaya); S.uang -= this.promo;
      this.meja = Object.fromEntries(daftarMeja(S).map(o => [o.id, { o, p: null, kotor: false }])); this.nilaiMeja = {}; for (const id in this.meja) this.nilaiMeja[id] = petakan(E.segmen, g => kecocokan(S, this.meja[id].o, g));
      this.jeda = petakan(E.segmen, () => rng() * 3); this.jeda.kancil = 2 + rng() * 4; this.catat = { jual: {}, omzet: 0, tip: 0, rombongan: 0, orang: 0, antar: 0, mahal: 0, penuh: 0, pergi: 0, habis: 0, meja: 0, cocok: 0, lain: 0, kurir: 0, modal: 0, ratingAwal: S.rating, pamorAwal: { ...S.pamor }, sibuk: { kasir: 0, bar: 0, dapur: 0, pelayan: 0 }, pakaiMeja: 0 };
      this.waktuKejadian = S.hari > 1 && rng() < E.peluangKejadian ? E.lamaHari * (.2 + rng() * .5) : Infinity;
    }
    get buka() { return this.t < E.lamaHari && !this.tutupCepat; } get tim() { return this.S.jadwal[SIF[this.sifKini]]; } lapor(k, d = {}) { this.acara.push({ k, ...d }); }
    pilih1(g, b) { const S = this.S, ms = menuBagian(S, b).filter(m => this.stok[m] > 0); if (!ms.length || b === 'dapur' && !this.tim.dapur.length) return null; const m = acakBobot(this.rng, Object.fromEntries(ms.map(m => [m, minat(S, g, m, this.sifKini)]))); this.stok[m]--; return m; }
    cariMeja(g, n) { return Object.values(this.meja).filter(m => !m.p && !m.kotor && E.perabot[m.o.jenis].kursi >= n).map(m => [m, this.nilaiMeja[m.o.id][g] - (E.perabot[m.o.jenis].kursi - n) * 5]).sort((a, b) => b[1] - a[1])[0]?.[0]; }
    datang(g) {
      const { S, rng, catat: c } = this, antar = g === 'kancil', q = E.segmen[g], n = antar ? 1 : q.orang[rng() * q.orang.length | 0]; const pergi = k => { c[k]++; this.lapor(k, { tipe: g }); };
      if (this.antre.length >= E.antreMaks) return pergi('penuh'); if (!antar && rng() > maumembeli(S, g)) return pergi('mahal');
      const p = { id: ++this.id, tipe: g, n, siap: 0, maks: antar ? 22 : q.sabar * 1.5, tahap: 'antre', antar, pesan: [], ronde: 0 }; p.sabar = p.maks;
      if (!antar) { if (!Object.values(this.meja).some(m => E.perabot[m.o.jenis].kursi >= n)) return pergi('meja'); const m = this.cariMeja(g, n); if (!m) { if (this.lobi.length >= E.lobiMaks) return pergi('meja'); p.tahap = 'lobi'; this.lobi.push(p); return this.lapor('datang', { p }); } if (this.nilaiMeja[m.o.id][g] < 25 && rng() < .4) return pergi('cocok'); p.meja = m.o.id; m.p = p; }
      this.antre.push(p); this.lapor('datang', { p });
    }
    isiPesanan(p) { const { S, rng } = this, q = E.segmen[p.tipe]; const k = p.antar ? 1 + (rng() < .6 ? 1 : 0) : p.n; for (let i = 0; i < k; i++) { const m = this.pilih1(p.tipe, 'bar'); if (m) p.pesan.push(m); if (rng() < (p.antar ? .35 : q.makan * betah(this.nilaiMeja[p.meja][p.tipe]))) { const x = this.pilih1(p.tipe, 'dapur'); if (x) p.pesan.push(x); } } return p.pesan.length > 0; }
    jual(p, daftar) { const { S, catat: c } = this; let u = 0; for (const m of daftar) { u += Math.round(hargaJual(S, m) * (p.antar ? E.antar.potong : belanja(S, p.tipe))); c.jual[m] = (c.jual[m] || 0) + 1; c.modal += modal(S, m); this.tugas[MENU[m].bagian].push({ p, m }); } S.uang += u; c.omzet += u; this.lapor('bayar', { p, uang: u }); }
    lepas(p) { const m = this.meja[p.meja]; if (m && m.p === p) m.p = null; }
    langkah(dt) {
      if (this.selesai || this.tawaran) return; const { S, rng, catat: c } = this; this.t += dt;
      if (this.sifKini === 0 && this.t >= E.lamaHari / 2) { this.sifKini = 1; this.lapor('sif'); }
      if (this.buka && this.t >= this.waktuKejadian) { this.waktuKejadian = Infinity; this.mulaiKejadian(); return; }
      if (this.buka) for (const g in this.jeda) if ((this.jeda[g] -= dt) <= 0) { const n = g === 'kancil' ? pesanAntar(S) : rombongan(S, g) * E.segmen[g].sif[this.sifKini] * this.ramai; if (!n) { this.jeda[g] = 5; continue; } this.datang(g); this.jeda[g] = E.lamaHari / (n * S.acak) * (.5 + rng()); }
      for (const p of [...this.lobi]) { const m = this.cariMeja(p.tipe, p.n); if (m && this.antre.length < E.antreMaks) { p.meja = m.o.id; m.p = p; p.tahap = 'antre'; this.lobi.splice(this.lobi.indexOf(p), 1); this.antre.push(p); } else if ((p.sabar -= dt) <= 0) { this.lobi.splice(this.lobi.indexOf(p), 1); this.kecewa(p); } }
      for (const b of BAG) { const j = this.tim[b], K = this.kerja[b]; K.length = Math.max(j.length, K.filter(Boolean).length ? K.length : 0); if (this.henti[b] > 0) { this.henti[b] -= dt; continue; }
        for (let i = 0; i < K.length; i++) { const o = j[i] || j[0] || this.tim.bar[0]; if (!K[i]) K[i] = this.ambil(b, o); const w = K[i]; if (!w) continue; c.sibuk[b] += dt / Math.max(1, j.length); if ((w.sisa -= dt) <= 0) { K[i] = null; this.beres(b, w, o); } } }
      for (const p of [...this.antre]) if (!p.dilayani && (p.sabar -= dt) <= 0) { this.antre.splice(this.antre.indexOf(p), 1); this.lepas(p); this.kecewa(p); }
      for (const p of [...this.tamu]) { if (p.tahap === 'tunggu') p.sabar -= dt * .5; if (p.tahap === 'makan') { if ((p.makan -= dt) <= 0) this.selesaiMakan(p); } } c.pakaiMeja += dt * Object.values(this.meja).filter(m => m.p).length;
      if (!this.buka && !this.antre.length && !this.lobi.length && !this.tamu.length) { this.selesai = true; this.lapor('tutup'); }
    }
    ambil(b, o) {
      const { S } = this, l = lamaBagian(S, o, b), jadi = (x, n) => ({ ...x, sisa: l * n, lama: l * n, oleh: o });
      if (b === 'kasir') { const p = this.antre.find(p => !p.dilayani); if (!p) return null; p.dilayani = true; if (!this.isiPesanan(p)) { this.antre.splice(this.antre.indexOf(p), 1); this.lepas(p); this.catat.habis++; this.lapor('ngambek', { p, habis: true }); return null; } return jadi({ p }, .7 + .3 * p.pesan.length); }
      const x = this.tugas[b].shift(); if (!x) return null; if (b === 'pelayan') { const m = this.meja[x.meja], d = m ? 1 + m.o.b + Math.abs(m.o.k - 3) * .5 : 2; return jadi(x, x.bersih ? E.bersih + d * E.jalan * .5 : .55 + d * E.jalan); } return jadi(x, MENU[x.m].lama);
    }
    beres(b, w) {
      const p = w.p;
      if (b === 'kasir') { this.antre.splice(this.antre.indexOf(p), 1); p.tahap = 'tunggu'; this.tamu.push(p); this.jual(p, p.pesan); return this.lapor('duduk', { p }); }
      if (b === 'pelayan') { if (w.bersih) { this.meja[w.meja].kotor = false; return this.lapor('bersih', { meja: w.meja }); } p.pelayan = w.oleh; p.tahap = 'makan'; const q = E.segmen[p.tipe], cocok = this.nilaiMeja[p.meja][p.tipe]; p.makan = q.lama * (p.ronde ? .5 : 1) * (p.tipe === 'kelinci' ? this.lamaDuduk : 1); return this.lapor('antar', { p }); }
      if (++p.siap >= p.pesan.length) { if (p.antar) { this.tamu.splice(this.tamu.indexOf(p), 1); this.catat.antar++; this.nilai(p.sabar / p.maks > .25 ? 4.4 : 2.5); this.lapor('ambil', { p }); } else this.tugas.pelayan.push({ p, meja: p.meja }); }
    }
    selesaiMakan(p) {
      const { S, rng, catat: c } = this, cocok = this.nilaiMeja[p.meja][p.tipe];
      if (!p.ronde && this.buka && rng() < 1.1 * (cocok / 100) ** 1.5) { const lagi = Array.from({ length: Math.ceil(p.n * .6) }, () => this.pilih1(p.tipe, 'bar')).filter(Boolean); if (lagi.length) { p.ronde = 1; p.pesan = lagi; p.siap = 0; p.tahap = 'tunggu'; this.jual(p, lagi); return; } }
      this.tamu.splice(this.tamu.indexOf(p), 1); const meja = this.meja[p.meja]; meja.p = null; meja.kotor = true; this.tugas.pelayan.push({ bersih: true, meja: p.meja }); const lambat = p.sabar / p.maks < .35;
      const bintang = Math.min(5, 1.25 + (lambat ? 0 : 1) + (rng() < .05 + .17 * (ramah(S, p.pelayan) - 1) ? .8 : 0) + (rng() < (mutu(S) - 1.5) / 3.3 ? .9 : 0) + cocok / 100 * 1.35), tip = bintang > 4.3 && rng() < .35 ? 3000 * p.n : 0; S.uang += tip; c.tip += tip;
      c.rombongan++; c.orang += p.n; c.cocok += cocok; this.nilai(bintang); S.pamor[p.tipe] = batas(S.pamor[p.tipe] + (bintang - 3.35) * .3 * (bintang > 3.35 ? 1.15 - S.pamor[p.tipe] / 100 : 1), 5, 100); this.lapor('pulang', { p, bintang, lambat, cocok });
    }
    kecewa(p) { this.catat.pergi++; this.nilai(1.2); if (!p.antar) this.S.pamor[p.tipe] = Math.max(5, this.S.pamor[p.tipe] - .6); this.lapor('ngambek', { p }); }
    nilai(b) { this.S.rating = batas(this.S.rating + (b - this.S.rating) * .008, 1, 5); }
    biayaKurir() { return Math.round(this.S.menu.filter(m => this.stok[m] < 4).reduce((a, m) => a + 8 * modal(this.S, m) * 1.5, 0) / 100) * 100; }
    kurir() { const { S } = this, n = this.biayaKurir(); if (!n || S.uang < n) return false; for (const m of S.menu) if (this.stok[m] < 4) this.stok[m] += 8; S.uang -= n; this.catat.kurir += Math.round(n / 3); return true; }
    kejadian() { return E.kejadian[this.tawaran]; }
    mulaiKejadian() { const { S } = this, k = acakBobot(this.rng, petakan(E.kejadian, (k, e) => k === S.kejadianLalu || k === 'anak' && !S.denah.some(o => o.jenis === 'main') || k === 'pipa' && !this.tim.dapur.length ? 0 : 1)); this.tawaran = S.kejadianLalu = k; this.lapor('tawaran', { id: k }); }
    bolehPilih(i) { const u = E.kejadian[this.tawaran].pilih[i].uang || 0; return u >= 0 || this.S.uang + u >= 0; }
    pilih(i) { if (!this.tawaran || !this.bolehPilih(i)) return null; const { S } = this, q = E.kejadian[this.tawaran].pilih[i]; this.tawaran = null; S.uang += q.uang || 0; this.catat.lain += q.uang || 0; for (const g in q.pamor || {}) S.pamor[g] = batas(S.pamor[g] + q.pamor[g], 5, 100); if (q.rating) S.rating = batas(S.rating + q.rating, 1, 5); if (q.berhenti) this.henti[q.berhenti[0]] = q.berhenti[1]; if (q.ramai) this.ramai *= q.ramai; if (q.lamaDuduk) this.lamaDuduk = q.lamaDuduk; return q.hasil; }
    tutupBuku() {
      const { S, catat: c } = this, upah = {}; let sisa = 0, totalUpah = 0; for (const m in this.stok) sisa += this.stok[m] * modal(S, m); const kembali = Math.round(sisa * E.sisa / 100) * 100, buang = Math.round(sisa - kembali); S.uang += kembali;
      for (const s of SIF) for (const b of BAG) for (const k of S.jadwal[s][b]) upah[k] = (upah[k] || 0) + gaji(S, k); for (const k in upah) totalUpah += upah[k]; S.uang -= Math.min(S.uang, totalUpah);
      const tempo = S.hari % 7 === 0, tagih = tagihan(S); let sewa = 0, telat = false; if (tempo) { S.minggu++; if (S.uang >= tagih) { S.uang -= sewa = tagih; S.tunggakan = 0; S.telat = 0; } else { telat = true; S.telat++; S.tunggakan = Math.round(tagih * (1 + E.dendaSewa) / 10000) * 10000; if (S.telat >= 2) S.bangkrut = true; } }
      const st = S.stat, ac = terbuka(S, 'acara') ? S.acara : 'tanpa'; st.hari++; st.harum = (st.harum ?? (S.misi > 5 ? 5 : 0)) + (S.rating >= E.harum ? 1 : 0); /* simpanan lama belum menghitung harinya */ st.layani = Math.max(st.layani, c.rombongan); if (ac !== 'tanpa' && !st.acara.includes(ac)) st.acara.push(ac); S.acaraLalu = ac;
      for (const g of SEG) S.pamor[g] = batas(S.pamor[g] - .35 - (terbuka(S, 'lawan') && S.senin.segmen === g ? 1.1 : 0), 5, 100); // pamor perlahan turun jika tidak dirawat
      for (const k in S.orang) { const n = SIF.filter(s => BAG.some(b => S.jadwal[s][b].includes(k))).length, o = S.orang[k]; o.tenaga = k === 'bubu' ? 100 : batas(o.tenaga - n * E.tenaga.sif + (n === 1 ? 12 : n ? 0 : E.tenaga.istirahat), 0, 100); }
      S.total.rombongan += c.rombongan + c.antar; S.total.omzet += c.omzet + c.tip; const nm = Object.keys(this.meja).length;
      const L = { babak: 3, hari: S.hari, nama: D1.namaHari[(S.hari - 1) % 7], ...c, upah: totalUpah, buang, promo: this.promo, acara: ac, tagih, sewa, telat, untung: c.omzet + c.tip - c.modal - buang - totalUpah - this.promo + c.lain - c.kurir, ratingAkhir: S.rating, pamorAkhir: { ...S.pamor }, rataCocok: c.rombongan ? Math.round(c.cocok / c.rombongan) : 0, penuhMeja: c.pakaiMeja / (nm * E.lamaHari || 1), macet: BAG.map(b => [b, c.sibuk[b] / E.lamaHari]) };
      S.riwayat.push({ hari: S.hari, untung: L.untung, rombongan: c.rombongan }); return L;
    }
  }
  function hariBaru(S, rng = Math.random) { S.hari++; S.cuaca = rng() < E.tebakCuaca ? S.besok : pilihCuaca(rng); S.besok = pilihCuaca(rng); S.acak = 1 + (rng() * 2 - 1) * E.acak; S.pasar = 1 + (rng() * 2 - 1) * E2.pemasok.pasar.goyang; if (terbuka(S, 'lawan') && --S.senin.sisa <= 0) { const p = SEG.filter(g => g !== S.senin.segmen); S.senin = { segmen: p[rng() * p.length | 0], sisa: 3 + (rng() * 2 | 0) }; } }
  return { E, MENU, SIF, BAG, SEG, mulai, Hari, hariBaru, terbuka, tingkat, baris, slot, posisi, isiPetak, muat, suasana, kecocokan, daftarMeja, terbaik, taruh, pindah, simpanBarang, jualBarang, ahli, ramah, gaji, pasang, susunOtomatis, acara, bisaAcara, tarikAcara, belanja, tekanan, modal, hargaJual, maumembeli, rombongan, pesanAntar, menuBagian, perkiraan, siapkan, biayaBahan, tagihan, sisaHari, siap, pilihMenu, beliResep, beliUpgrade, rekrut, biayaLatih, latih, kemajuan, selesaikanMisi, akhirPekan };
})();
if (typeof module !== 'undefined') module.exports = K3;
