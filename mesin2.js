// Aturan main Babak 2 (kios) tanpa tampilan. Semua fungsi berada di dalam K2 supaya tidak bercampur dengan Babak 1.
const K2 = (() => {
  const node = typeof module !== 'undefined', E = node ? require('./data2.js') : DATA2, M1 = node ? require('./mesin.js') : ALAT_MESIN;
  const { D: D1, pilihCuaca, acakBobot, batas, petakan } = M1, SIF = ['pagi', 'sore'], BAG = ['kasir', 'bar', 'dapur'];

  // Memulai kios. Karyawan membawa hasil pelatihan dari Babak 1.
  function mulai(S, lokasi) {
    const n = E.modal + (S ? Math.max(0, S.uang - D1.target) : 0), lama = S?.tim || {};
    return {
      versi: 4, babak: 2, uang: n, hari: 1, rating: S ? Math.max(3.4, Math.min(4, S.rating)) : 3.5, cuaca: 'cerah', besok: 'cerah', acak: 1, lokasi, up: {}, tamat: false, bangkrut: false,
      orang: petakan(E.orang, (k, o) => ({ punya: !o.kontrak, tenaga: 100, gaji: 1, cuti: 0, latih: 0, kasir: 0, bar: Math.min(1, Math.floor((lama[k]?.cepat || 0) / 2)), dapur: 0, ramah: Math.min(1, lama[k]?.ramah || 0) })),
      jadwal: { pagi: { kasir: 'melati', bar: 'bubu', dapur: null }, sore: { kasir: 'melati', bar: 'bubu', dapur: null } },
      menu: ['hitam', 'kosu', 'eskosu', 'teh'], resep: petakan(E.menu, (k, m) => !m.resep), harga: petakan(E.menu, (k, m) => m.wajar),
      pemasok: 'agen', pasar: 1, cadangan: 1.1, siasat: 'tanpa', senin: { siasat: 'tenang', sisa: 3 }, langganan: 0, minggu: 0, tunggakan: 0, telat: 0,
      misi: 1, stat: { hari: 0, lengkap: 0, layani: 0, tangkis: 0 }, total: { pembeli: 0, omzet: 0 }, riwayat: [], kejadianLalu: '',
    };
  }
  const akhirPekan = S => (S.hari - 1) % 7 > 4, terbuka = (S, t) => S.misi >= E.buka[t], tingkat = (S, k) => S.up[k] || 0;
  const slot = S => E.slot + tingkat(S, 'papan') * E.slotPapan, kursi = S => E.kursiAwal + tingkat(S, 'kursi') * 2;
  const nyaman = S => E.nyamanAwal + Object.entries(E.upgrade).reduce((n, [k, u]) => n + (S.up[k] && u.nyaman || 0), 0);
  const ahli = (S, k, b) => Math.min(5, E.orang[k][b] + S.orang[k][b]), ramah = (S, k) => Math.max(1, Math.min(5, E.orang[k].ramah + S.orang[k].ramah) - (S.orang[k].tenaga < E.tenaga.lelah ? 1.5 : 0));
  const gaji = (S, k) => Math.round(E.orang[k].gaji * S.orang[k].gaji * (1 + .06 * S.orang[k].latih) / 1000) * 1000;
  const siap = (S, k) => S.orang[k].punya && S.orang[k].cuti < 1;
  const rumit = S => 1 + Math.max(0, S.menu.length - 4) * E.rumit;
  // detik per pesanan
  function lamaBagian(S, k, b) {
    const u = E.upgrade[b]; return E.bagian[b].lama / (.4 + .2 * ahli(S, k, b)) * (S.orang[k].tenaga < E.tenaga.lelah ? E.tenaga.lambat : 1) * u.cepat[1] ** tingkat(S, b) * rumit(S);
  }
  const mutu = S => E.pemasok[S.pemasok].mutu, siasat = S => E.siasat[terbuka(S, 'siasat') ? S.siasat : 'tanpa'];
  const modal = (S, m) => Math.round(E.menu[m].modal * E.pemasok[S.pemasok].kali * (S.pemasok === 'pasar' ? S.pasar : 1) / 50) * 50;
  const hargaJual = (S, m) => { const s = siasat(S); return Math.round(S.harga[m] * (s.harga || 1) * (E.menu[m].bagian === 'dapur' ? s.hargaMakan || 1 : 1) / 100) * 100; };
  const tangkis = S => terbuka(S, 'siasat') && siasat(S).lawan === S.senin.siasat;
  const tekanan = S => { if (!terbuka(S, 'siasat')) return 1; const s = E.senin[S.senin.siasat]; return tangkis(S) ? s.balas : s.tekan; };
  function peluangBeli(S, tipe, m) {
    const p = D1.pembeli[tipe], r = hargaJual(S, m) / (E.menu[m].wajar * p.tahan * (1 + p.peka * (mutu(S) - 3)) * (.88 + .04 * S.rating));
    return 1 / (1 + Math.exp((r - 1.17) * 12));
  }
  const minat = (S, tipe, m, i) => E.menu[m].suka[tipe] * E.menu[m].waktu[i] * (E.menu[m].dingin ? { panas: 1.7, hujan: .5, cerah: 1 }[S.cuaca] : { panas: .7, hujan: 1.3, cerah: 1 }[S.cuaca]);
  const siapa = S => ({ ...E.lokasi[S.lokasi].siapa, kelinci: E.lokasi[S.lokasi].siapa.kelinci * (S.up.wifi ? 1.25 : 1) });
  function peminat(S) { // orang per hari
    const l = E.lokasi[S.lokasi], w = siapa(S), j = o => Object.values(o).reduce((a, b) => a + b);
    return E.pembeliDasar * (.45 + .16 * S.rating) * (akhirPekan(S) ? l.libur : l.kerja) * (S.cuaca === 'hujan' ? .8 : S.cuaca === 'panas' ? 1.05 : 1) * (1 + S.langganan) * (.78 + .055 * S.menu.length) * (1 + nyaman(S) / 260) * j(w) / j(l.siapa) * siasat(S).tarik * tekanan(S);
  }
  const bukaBagian = (S, i, b) => !!S.jadwal[SIF[i]][b];
  const menuBagian = (S, b) => S.menu.filter(m => E.menu[m].bagian === b);
  const peluangMakan = S => Math.min(.85, E.makan * (siasat(S).makan || 1));
  // Perkiraan per sif: pembeli, beban dan kemampuan tiap bagian, serta porsi tiap menu
  function perkiraan(S) {
    const w = siapa(S), jw = Object.values(w).reduce((a, b) => a + b), n = peminat(S) / 2, porsi = petakan(E.menu, () => 0), sif = []; let laba = 0, pembeli = 0, terlayani = 0;
    for (const i of [0, 1]) {
      const beban = { kasir: 0, bar: 0, dapur: 0 }, jual = {}; let datang = 0, untung = 0;
      for (const t in w) {
        const bagi = (b, k) => { const ms = bukaBagian(S, i, b) ? menuBagian(S, b) : [], j = ms.reduce((a, m) => a + minat(S, t, m, i), 0); let ambil = 0; for (const m of ms) { const q = k * minat(S, t, m, i) / j * peluangBeli(S, t, m); jual[m] = (jual[m] || 0) + q; ambil += q; } return ambil; };
        const o = n * w[t] / jw, minum = bagi('bar', o); datang += minum; bagi('dapur', minum * peluangMakan(S));
      }
      const kap = {}; beban.kasir = datang;
      for (const m in jual) beban[E.menu[m].bagian] += jual[m] * E.menu[m].lama;
      for (const b of BAG) { const k = S.jadwal[SIF[i]][b]; kap[b] = k ? E.lamaHari / 2 / lamaBagian(S, k, b) : 0; }
      const f = Math.min(1, ...['kasir', 'bar'].map(b => beban[b] ? kap[b] / beban[b] : 1), beban.dapur > 0 ? Math.max(.55, kap.dapur / beban.dapur) : 1);
      for (const m in jual) { porsi[m] += jual[m] * f; untung += jual[m] * f * (hargaJual(S, m) - modal(S, m)); }
      laba += untung; pembeli += datang; terlayani += datang * f; sif.push({ datang, beban, kap });
    }
    const upah = SIF.reduce((a, s) => a + BAG.reduce((x, b) => x + (S.jadwal[s][b] ? gaji(S, S.jadwal[s][b]) : 0), 0), 0);
    return { sif, porsi, pembeli, terlayani, upah, untung: laba - upah - siasat(S).biaya };
  }
  const siapkan = (S, p = perkiraan(S)) => petakan(p.porsi, (m, n) => S.menu.includes(m) ? Math.ceil(n * S.cadangan) : 0);
  const biayaBahan = (S, st = siapkan(S)) => Object.entries(st).reduce((a, [m, n]) => a + n * modal(S, m), 0);
  const tagihan = S => Math.round(E.lokasi[S.lokasi].sewa * (1 + E.naikSewa * S.minggu) / 10000) * 10000 + S.tunggakan, sisaHari = S => (7 - S.hari % 7) % 7;

  // ---------- keputusan pemain ----------
  function pasang(S, sif, bagian, k) { // satu orang hanya memegang satu bagian dalam satu sif; kalau sudah bertugas, tempatnya ditukar
    if (k && !siap(S, k)) return false; const j = S.jadwal[sif], lama = BAG.find(b => k && j[b] === k); if (lama) j[lama] = j[bagian]; j[bagian] = k; return true;
  }
  function pilihMenu(S, m) { const i = S.menu.indexOf(m); if (i >= 0) { if (S.menu.filter(x => E.menu[x].bagian === 'bar').length < 2 && E.menu[m].bagian === 'bar') return false; S.menu.splice(i, 1); return true; } if (!S.resep[m] || S.menu.length >= slot(S)) return false; S.menu.push(m); return true; }
  const bayar = (S, n) => S.uang >= n && ((S.uang -= n), true);
  function beliResep(S, m) { if (S.resep[m] || !bayar(S, E.menu[m].resep)) return false; S.resep[m] = true; return true; }
  function beliUpgrade(S, k) { const h = E.upgrade[k].harga[tingkat(S, k)]; if (!h || !bayar(S, h)) return false; S.up[k] = tingkat(S, k) + 1; return true; }
  function rekrut(S, k) { if (S.orang[k].punya || !bayar(S, E.orang[k].kontrak)) return false; S.orang[k].punya = true; return true; }
  const biayaLatih = (S, k) => E.latih.harga * (1 + S.orang[k].latih);
  function latih(S, k, b) { if (ahli(S, k, b) >= 5 || !bayar(S, biayaLatih(S, k))) return false; S.orang[k][b]++; S.orang[k].latih++; return true; }
  const kemajuan = S => { const m = E.misi[S.misi - 1], v = { uang: S.uang, rating: S.rating, nyaman: nyaman(S), pembeli: S.total.pembeli }[m.ukur] ?? S.stat[m.ukur]; return [Math.min(m.target, v), m.target]; };
  function selesaikanMisi(S) { const a = []; while (S.misi < E.misi.length && kemajuan(S)[0] >= kemajuan(S)[1]) { const m = E.misi[S.misi - 1]; S.uang += m.hadiah; a.push(m); S.misi++; } return a; }

  // ---------- satu hari di kios ----------
  class Hari {
    constructor(S, rng = Math.random) {
      const p = perkiraan(S); Object.assign(this, { S, rng, lama: E.lamaHari, t: 0, id: 0, antre: [], tunggu: [], duduk: [], tugas: { bar: [], dapur: [] }, acara: [], selesai: false, tutupCepat: false, ramai: 1, lambat: 1, sibuk: { bar: 0, dapur: 0 }, tawaran: null, sifKini: 0 });
      this.stok = siapkan(S, p); this.biaya = biayaBahan(S, this.stok); const batasBon = Math.max(0, S.uang + E.bon.maks); if (this.biaya > batasBon) { const f = batasBon / this.biaya; for (const m in this.stok) this.stok[m] = Math.floor(this.stok[m] * f); this.biaya = biayaBahan(S, this.stok); }
      this.bon = Math.max(0, Math.round((this.biaya - Math.max(0, S.uang)) / 100) * 100); S.uang -= this.biaya; this.promo = Math.max(0, Math.min(S.uang, siasat(S).biaya)); S.uang -= this.promo;
      this.kerja = { kasir: null, bar: null, dapur: null }; this.jeda = .6;
      this.catat = { jual: {}, omzet: 0, tip: 0, pembeli: 0, makanan: 0, mahal: 0, penuh: 0, pergi: 0, habis: 0, kursi: 0, lain: 0, bon: this.bon, kurir: 0, modal: 0, ratingAwal: S.rating, sibuk: { kasir: 0, bar: 0, dapur: 0 }, tumpuk: { kasir: 0, bar: 0, dapur: 0 } };
      this.waktuKejadian = S.hari > 1 && rng() < E.peluangKejadian ? E.lamaHari * (.2 + rng() * .5) : Infinity;
    }
    get buka() { return this.t < E.lamaHari && !this.tutupCepat; }
    get tim() { return this.S.jadwal[SIF[this.sifKini]]; }
    lapor(k, d = {}) { this.acara.push({ k, ...d }); }
    bisa(m) { return this.stok[m] > 0 && !!this.tim[E.menu[m].bagian]; }
    pilihPesanan(tipe, bagian) {
      const S = this.S, ms = menuBagian(S, bagian).filter(() => !!this.tim[bagian]); if (!ms.length) return [null, null];
      const mau = acakBobot(this.rng, Object.fromEntries(ms.map(m => [m, minat(S, tipe, m, this.sifKini)]))); if (this.bisa(mau)) return [mau, null];
      const ada = ms.filter(m => this.bisa(m)); return this.rng() < .5 && ada.length ? [acakBobot(this.rng, Object.fromEntries(ada.map(m => [m, minat(S, tipe, m, this.sifKini)]))), null] : [null, 'habis'];
    }
    datang() {
      const { S, rng, catat: c } = this, tipe = acakBobot(rng, siapa(S));
      if (this.antre.length >= E.antreMaks) { c.penuh++; return this.lapor('penuh', { tipe }); }
      const [m, sebab] = this.pilihPesanan(tipe, 'bar'); if (!m) { c.habis++; return this.lapor('habis', { tipe }); }
      if (rng() > peluangBeli(S, tipe, m)) { c.mahal++; return this.lapor('mahal', { tipe }); }
      let ingin = rng() < E.dudukPeluang * (tipe === 'kelinci' ? 1.4 : tipe === 'kancil' ? .4 : 1); const terpakai = this.duduk.length + [...this.antre, ...this.tunggu].filter(p => p.ingin).length;
      if (ingin && terpakai >= kursi(S)) { ingin = false; if (rng() < .45) { c.kursi++; return this.lapor('kursi', { tipe }); } }
      const pesan = [m]; this.stok[m]--;
      if (rng() < peluangMakan(S)) { const [k] = this.pilihPesanan(tipe, 'dapur'); if (k && rng() < peluangBeli(S, tipe, k)) { pesan.push(k); this.stok[k]--; } }
      const maks = D1.pembeli[tipe].sabar * 1.35, p = { id: ++this.id, tipe, pesan, siap: 0, sabar: maks, maks, ingin, tahap: 'antre', proses: 0 };
      this.antre.push(p); this.lapor('datang', { p });
    }
    nilai(b) { this.S.rating = batas(this.S.rating + (b - this.S.rating) * .008, 1, 5); }
    langkah(dt) {
      if (this.selesai || this.tawaran) return; const { S, catat: c } = this; this.t += dt;
      if (this.sifKini === 0 && this.t >= E.lamaHari / 2) { this.sifKini = 1; this.lapor('sif'); }
      if (this.buka && this.t >= this.waktuKejadian) { this.waktuKejadian = Infinity; this.mulaiKejadian(); return; }
      if (this.buka && (this.jeda -= dt) <= 0) { this.datang(); this.jeda = E.lamaHari / (peminat(S) * S.acak * this.ramai) * (.55 + this.rng() * .9); }
      // kasir menerima pesanan paling depan
      const kas = this.tim.kasir || this.tim.bar; // kalau kasir kosong, bar merangkap
      if (!this.kerja.kasir && this.antre.length) this.kerja.kasir = { p: this.antre[0], sisa: E.bagian.kasir.lama && lamaBagian(S, kas, 'kasir'), lama: lamaBagian(S, kas, 'kasir') };
      if (this.kerja.kasir) { c.sibuk.kasir += dt; const k = this.kerja.kasir; k.p.proses = 1 - k.sisa / k.lama; if ((k.sisa -= dt) <= 0) { this.kerja.kasir = null; this.pesanMasuk(k.p, kas); } }
      for (const b of ['bar', 'dapur']) {
        if (this.sibuk[b] > 0) { this.sibuk[b] -= dt; continue; } const o = this.tim[b] || this.tim.bar || this.tim.kasir;
        if (!this.kerja[b] && this.tugas[b].length) { const x = this.tugas[b].shift(), l = lamaBagian(S, o, b) * E.menu[x.m].lama * this.lambat * (this.tim[b] ? 1 : 1.5); this.kerja[b] = { ...x, sisa: l, lama: l }; }
        if (this.kerja[b]) { c.sibuk[b] += dt; if ((this.kerja[b].sisa -= dt) <= 0) { const x = this.kerja[b]; this.kerja[b] = null; if (++x.p.siap >= x.p.pesan.length) this.saji(x.p); } }
        c.tumpuk[b] = Math.max(c.tumpuk[b], this.tugas[b].length);
      }
      c.tumpuk.kasir = Math.max(c.tumpuk.kasir, this.antre.length);
      for (const p of [...this.antre]) if (this.kerja.kasir?.p !== p && (p.sabar -= dt) <= 0) { this.antre.splice(this.antre.indexOf(p), 1); for (const m of p.pesan) this.stok[m]++; c.pergi++; this.nilai(1); this.lapor('ngambek', { p }); }
      for (const p of this.tunggu) p.sabar -= dt * .6;
      for (const p of [...this.duduk]) if ((p.duduk -= dt) <= 0) { this.duduk.splice(this.duduk.indexOf(p), 1); this.lapor('bangkit', { p }); }
      if (!this.buka && !this.antre.length && !this.tunggu.length) { this.selesai = true; this.lapor('tutup'); }
    }
    pesanMasuk(p, kas) {
      const { S, catat: c } = this; this.antre.splice(this.antre.indexOf(p), 1); this.tunggu.push(p); p.tahap = 'tunggu'; p.kasir = kas; let u = 0;
      for (const m of p.pesan) { const h = hargaJual(S, m); u += h; c.jual[m] = (c.jual[m] || 0) + 1; c.modal += modal(S, m); if (E.menu[m].bagian === 'dapur') c.makanan++; this.tugas[E.menu[m].bagian].push({ p, m }); }
      S.uang += u; c.omzet += u; c.pembeli++; this.lapor('bayar', { p, uang: u });
    }
    saji(p) {
      const { S, rng, catat: c } = this, lambat = p.sabar / p.maks < .3; this.tunggu.splice(this.tunggu.indexOf(p), 1);
      const bintang = Math.min(5, 1.45 + (lambat ? 0 : 1.05) + (rng() < .05 + .17 * (ramah(S, p.kasir) - 1) ? 1 : 0) + (rng() < (mutu(S) - 1.5) / 3.3 ? 1 : 0) + (p.ingin ? rng() < nyaman(S) / 100 ? .9 : 0 : .4));
      const tip = bintang >= 4.3 && rng() < .3 ? 2000 : 0; S.uang += tip; c.tip += tip; this.nilai(bintang);
      if (p.ingin) { p.tahap = 'duduk'; p.duduk = E.lamaDuduk * (.7 + rng() * .6); this.duduk.push(p); }
      this.lapor('saji', { p, bintang, lambat, tip });
    }
    // mengisi lagi 8 porsi setiap menu yang hampir habis, dengan harga 1,5 kali lipat
    biayaKurir() { return Math.round(this.S.menu.filter(m => this.stok[m] < 4).reduce((a, m) => a + 8 * modal(this.S, m) * 1.5, 0) / 100) * 100; }
    kurir() { const { S } = this, n = this.biayaKurir(); if (!n || S.uang < n) return false; for (const m of S.menu) if (this.stok[m] < 4) { this.stok[m] += 8; this.biaya += 8 * modal(S, m); } S.uang -= n; this.catat.kurir += Math.round(n / 3); return true; }

    kejadian() { const e = E.kejadian[this.tawaran]; return { ...e, cerita: e.cerita.replace('{orang}', this.sasaran ? E.orang[this.sasaran].nama : '') }; }
    mulaiKejadian() {
      const { S } = this, calon = Object.keys(E.orang).filter(k => k !== 'bubu' && siap(S, k));
      const k = acakBobot(this.rng, petakan(E.kejadian, (k, e) => k === S.kejadianLalu || e.syarat === 'orang' && (!calon.length || S.misi < 4) || e.cuaca && !e.cuaca.includes(S.cuaca) ? 0 : e.cuaca ? 2 : 1));
      this.tawaran = S.kejadianLalu = k; this.sasaran = calon[this.rng() * calon.length | 0]; this.lapor('tawaran', { id: k });
    }
    bolehPilih(i) { const u = E.kejadian[this.tawaran].pilih[i].uang || 0; return u >= 0 || this.S.uang + u >= 0; } // pilihan tanpa biaya selalu boleh, juga saat uang minus karena bon
    pilih(i) {
      if (!this.tawaran || !this.bolehPilih(i)) return null; const { S, catat: c } = this, q = E.kejadian[this.tawaran].pilih[i], ok = this.rng() < (q.peluang ?? 1); this.tawaran = null;
      S.uang += q.uang || 0; c.lain += q.uang || 0; if (ok && q.rating) S.rating = batas(S.rating + q.rating, 1, 5); if (ok && q.ramai) this.ramai *= q.ramai;
      if (q.lambat) this.lambat = q.lambat; if (q.sibuk) this.sibuk.bar = q.sibuk; if (q.berhenti) this.sibuk.dapur = q.berhenti;
      const o = S.orang[this.sasaran]; if (q.gaji) o.gaji *= q.gaji; if (q.cuti && !ok) o.cuti = q.cuti + 1; // mulai besok
      return ok ? q.hasil : q.gagal;
    }
    tutupBuku() {
      const { S, catat: c } = this, upah = {}; let sisa = 0, totalUpah = 0;
      for (const m in this.stok) sisa += this.stok[m] * modal(S, m); const kembali = Math.round(sisa * E.sisa / 100) * 100, buang = Math.round(sisa - kembali); S.uang += kembali;
      for (const s of SIF) for (const b of BAG) { const k = S.jadwal[s][b]; if (k) upah[k] = (upah[k] || 0) + gaji(S, k); } for (const k in upah) totalUpah += upah[k];
      const bunga = Math.round(this.bon * E.bon.bunga / 100) * 100; c.bungaBon = bunga; S.uang -= bunga; S.uang -= Math.max(0, Math.min(S.uang, totalUpah));
      const tempo = S.hari % 7 === 0, tagih = tagihan(S); let sewa = 0, telat = false;
      if (tempo) { S.minggu++; if (S.uang >= tagih) { S.uang -= sewa = tagih; S.tunggakan = 0; S.telat = 0; } else { telat = true; S.telat++; S.tunggakan = Math.round(tagih * (1 + E.dendaSewa) / 10000) * 10000; if (S.telat >= 2) S.bangkrut = true; } }
      const lengkap = SIF.every(s => BAG.every(b => S.jadwal[s][b])), jaga = tangkis(S), st = S.stat; st.hari++; if (lengkap) st.lengkap++; if (jaga && S.senin.siasat !== 'tenang') st.tangkis++; st.layani = Math.max(st.layani, c.pembeli);
      const l = E.langganan; S.langganan = batas(S.langganan + (S.rating - 3.6) * l.naik * (siasat(S).langganan || 1) - (terbuka(S, 'siasat') && S.senin.siasat === 'bujuk' && !jaga ? l.turun * 1.5 : 0), 0, l.maks);
      for (const k in S.orang) { const n = SIF.filter(s => BAG.some(b => S.jadwal[s][b] === k)).length, o = S.orang[k]; o.tenaga = k === 'bubu' ? 100 : batas(o.tenaga - n * E.tenaga.sif + (n ? n === 1 ? 12 : 0 : E.tenaga.istirahat), 0, 100); if (o.cuti > 0) o.cuti--; }
      for (const s of SIF) for (const b of BAG) if (S.jadwal[s][b] && !siap(S, S.jadwal[s][b])) S.jadwal[s][b] = null;
      S.total.pembeli += c.pembeli; S.total.omzet += c.omzet + c.tip; const promo = Math.round(this.promo);
      const L = { babak: 2, hari: S.hari, nama: D1.namaHari[(S.hari - 1) % 7], ...c, upah: totalUpah, orang: Object.keys(upah), buang, promo, tempo, tagih, sewa, telat, jaga, senin: S.senin.siasat, untung: c.omzet + c.tip - c.modal - buang - totalUpah - promo + c.lain - c.kurir - c.bungaBon, ratingAkhir: S.rating, macet: BAG.map(b => [b, c.sibuk[b] / E.lamaHari, c.tumpuk[b]]) };
      S.riwayat.push({ hari: S.hari, untung: L.untung, pembeli: c.pembeli }); return L;
    }
  }
  function hariBaru(S, rng = Math.random) {
    S.hari++; S.cuaca = rng() < E.tebakCuaca ? S.besok : pilihCuaca(rng); S.besok = pilihCuaca(rng); S.acak = 1 + (rng() * 2 - 1) * E.acak; S.pasar = 1 + (rng() * 2 - 1) * E.pemasok.pasar.goyang;
    if (terbuka(S, 'siasat') && --S.senin.sisa <= 0) { const p = Object.keys(E.senin).filter(k => k !== S.senin.siasat); S.senin = { siasat: p[rng() * p.length | 0], sisa: 2 + (rng() * 3 | 0) }; }
  }
  return { E, SIF, BAG, mulai, Hari, hariBaru, perkiraan, siapkan, biayaBahan, tagihan, sisaHari, terbuka, tingkat, slot, kursi, nyaman, ahli, ramah, gaji, siap, lamaBagian, modal, hargaJual, siasat, tangkis, tekanan, peluangBeli, siapa, menuBagian, pasang, pilihMenu, beliResep, beliUpgrade, rekrut, biayaLatih, latih, kemajuan, selesaikanMisi, akhirPekan, peminat };
})();
if (typeof module !== 'undefined') module.exports = K2;
