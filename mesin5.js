// Aturan main Babak 5 (jaringan nasional) tanpa tampilan. Semua uang dalam juta rupiah.
const K5 = (() => {
  const node = typeof module !== 'undefined', E = node ? require('./data5.js') : DATA5, { acakBobot, batas, petakan } = node ? require('./mesin.js') : ALAT_MESIN, E4 = node ? require('./data4.js') : DATA4;
  const WIL = Object.keys(E.wilayah), KEB = Object.keys(E.kebun);
  function mulai(S) {
    const bonus = S ? Math.round(Math.max(0, S.uang - E4.target) / 1e6 * .5) : 0, punya = S ? Object.keys(E.direktur).filter(k => S.manajer[k].punya) : [];
    return {
      versi: 4, babak: 5, uang: E.modal + bonus, bulan: 1, cuaca: 'cerah', lokasi: 'kampus', rating: 4.5, up: {}, tamat: false, bangkrut: false, telat: 0,
      wil: petakan(E.wilayah, k => ({ milik: k === 'jakarta' ? 8 : 0, mitra: 0, mutu: k === 'jakarta' ? 62 : 50, pangsa: k === 'jakarta' ? 52 : 0, racikan: 'seimbang', direktur: k === 'jakarta' ? 'melati' : null, promosi: false, rencana: 0, rencanaMitra: 0, roastery: k === 'jakarta' ? 1 : 0, untung: 0 })),
      direktur: petakan(E.direktur, (k, q) => ({ mutu: q.mutu, tumbuh: q.tumbuh, hemat: q.hemat, gaul: q.gaul, punya: E.direkturAwal.includes(k) || punya.includes(k) && punya.indexOf(k) < 4, naik: 0 })),
      kebun: { lampung: true }, biji: 14, mutuBiji: 60, dunia: E.dunia.harga, kunci: 0, gudang: 0, logistik: 0, digital: 0, akademi: 0, riset: 1, merek: 40, pendaftar: 2, tawaran: ['kampanye', 'latih', 'riset'], pilihan: null,
      senin: petakan(E.wilayah, k => E.senin.kuat + ({ jakarta: 8, jatim: 6, bali: 4 }[k] || 0)), incar: 'jatim', perang: 0, sudahPerang: false, misi: 1, stat: { bulan: 0, mandiri: 0 }, total: { omzet: 0 }, riwayat: [], kejadianLalu: '',
    };
  }
  const terbuka = (S, t) => S.misi >= E.tab[t], gerai = (S, r) => S.wil[r].milik + S.wil[r].mitra, semua = S => WIL.reduce((n, r) => n + gerai(S, r), 0), dir = (S, r) => S.wil[r].direktur ? S.direktur[S.wil[r].direktur] : null;
  const batasBuka = (S, r) => { const d = dir(S, r); return d ? 1 + Math.floor(d.tumbuh / 2) : batas(E.tanpaDirektur.maks - gerai(S, r), 0, 1); }, selera = (S, r) => S.selera?.[r] || E.wilayah[r].selera, lahan = (S, k) => Number(S.kebun[k] || 0), muatGudang = S => E.gudang.awal + S.gudang * E.gudang.tambah;
  const fit = (S, r) => { const i = selera(S, r).indexOf(S.wil[r].racikan); return E.cocok[i < 0 ? 2 : i]; }, racikanDipakai = S => [...new Set(WIL.filter(r => gerai(S, r) + S.wil[r].rencana + S.wil[r].rencanaMitra > 0).map(r => S.wil[r].racikan))];
  const jenuh = (S, r, n = gerai(S, r)) => batas(1.22 - n / E.wilayah[r].pasar * .42, .35, 1.2);
  const sasaranMutu = (S, r) => { const w = S.wil[r], d = dir(S, r), n = gerai(S, r); return batas(32 + (d ? d.mutu * 7 : E.tanpaDirektur.mutu) + (S.mutuBiji - 60) * .35 + S.akademi * 4 + (n ? w.mitra / n * E.waralaba.mutu : 0), 5, 100); };
  const sasaranPangsa = (S, r) => { const w = S.wil[r], d = dir(S, r); return batas(46 + (w.mutu - 55) * .5 + (d ? d.gaul * 3 : 0) + (S.merek - 40) * .3 + (fit(S, r) - 1) * 60 + (w.promosi ? E.promosi.pangsa : 0) + Math.min(8, gerai(S, r)) - (S.senin[r] - 32) * .75 - (S.perang > 0 ? E.senin.perang.tekan : 0), 5, 95); };
  const omzetGerai = (S, r, n) => E.gerai.omzet * E.wilayah[r].daya * (.42 + S.wil[r].pangsa / 100) * fit(S, r) * jenuh(S, r, n) * (1 + S.digital * .05) * (dir(S, r) ? 1 : E.tanpaDirektur.omzet);
  const bijiGerai = (S, r) => E.gerai.biji * (.55 + S.wil[r].pangsa / 110);
  // ongkos dari satu wilayah ke semua wilayah lain lewat rute termurah
  function ongkosDari(S, asal, laut = 1) { const d = petakan(E.wilayah, () => Infinity), lewat = {}, sisa = new Set(WIL); d[asal] = 0; while (sisa.size) { const u = [...sisa].sort((a, b) => d[a] - d[b])[0]; sisa.delete(u); for (const [v, j] of Object.entries(E.wilayah[u].rute)) { const n = d[u] + E.ongkos[j] * .8 ** S.logistik; if (n < d[v]) { d[v] = n; lewat[v] = u; } } } return { d, lewat }; }
  const jalur = (S, dari, ke) => { const { lewat } = ongkosDari(S, dari), p = [ke]; while (p[0] !== dari) p.unshift(lewat[p[0]]); return p; };
  const lewatLaut = (S, a, b) => { const p = jalur(S, a, b); return p.slice(1).some((r, i) => E.wilayah[p[i]].rute[r] === 'laut'); };
  // Roastery membagi biji ke wilayah terdekat lebih dahulu. Hasilnya: kiriman, ongkos, dan wilayah yang kekurangan.
  function kirim(S, f = {}) {
    const perlu = Object.fromEntries(WIL.map(r => [r, gerai(S, r) * bijiGerai(S, r)])), total = Object.values(perlu).reduce((a, b) => a + b, 0), asal = WIL.filter(r => S.wil[r].roastery), sisa = Object.fromEntries(asal.map(r => [r, E.roastery.ton[S.wil[r].roastery]])), kirim = [], dapat = petakan(E.wilayah, () => 0); let ongkos = 0;
    const calon = asal.flatMap(a => { const { d } = ongkosDari(S, a); return WIL.filter(r => perlu[r] > 0).map(r => ({ a, r, d: d[r] })); }).sort((x, y) => x.d - y.d);
    for (const { a, r, d } of calon) { const n = Math.min(sisa[a], perlu[r] - dapat[r]); if (n <= .001) continue; sisa[a] -= n; const tiba = n * (f.laut && a !== r && lewatLaut(S, a, r) ? f.laut : 1); dapat[r] += tiba; ongkos += n * d; kirim.push({ dari: a, ke: r, ton: tiba }); }
    return { perlu, total, dapat, kirim, ongkos, kapasitas: asal.reduce((n, a) => n + E.roastery.ton[S.wil[a].roastery], 0), terpanggang: kirim.reduce((n, k) => n + k.ton, 0) };
  }
  const panen = (S, k, bulan = S.bulan) => { const q = E.kebun[k]; return q.ton * E.lahan.kali[Math.max(1, lahan(S, k))] * (1 + E.musim * Math.cos((bulan - q.puncak) / 6 * Math.PI)); }, hargaDunia = S => S.kunci > 0 ? 4.2 : S.dunia;
  // membeli banyak sekaligus membuat harga pasar dunia naik, kecuali harganya sedang terkunci
  const hargaBeli = (S, ton) => hargaDunia(S) * (S.kunci > 0 ? 1 : 1 + ton / E.dunia.borong);
  function perkiraan(S, f = {}) {
    const k = kirim(S, f), wil = {}, hasil = KEB.filter(x => S.kebun[x]).map(x => [x, panen(S, x)]), masuk = hasil.reduce((a, x) => a + x[1], 0), pakai = k.terpanggang, tersedia = S.biji + masuk, beli = Math.max(0, pakai - tersedia); let untung = 0, omzet = 0;
    for (const r of WIL) { const w = S.wil[r], n = gerai(S, r), d = dir(S, r); if (!n && !w.direktur && !w.promosi) continue; const isi = k.perlu[r] ? Math.min(1, k.dapat[r] / k.perlu[r]) : 1, o = omzetGerai(S, r) * (.15 + .85 * isi), milik = w.milik * (o - E.gerai.tetap * (1 - (d ? d.hemat : 0) * .055)), mitra = w.mitra * (E.waralaba.tetap + o * E.waralaba.royalti), biaya = (d ? E.direktur[w.direktur].gaji : 0) + (w.promosi ? E.promosi.biaya : 0); wil[r] = { omzet: w.milik * o, milik, mitra, biaya, untung: milik + mitra - biaya, isi, perlu: k.perlu[r], dapat: k.dapat[r], perGerai: o }; untung += wil[r].untung; omzet += w.milik * o + w.mitra * (E.waralaba.tetap + o * E.waralaba.royalti); }
    const biayaKebun = hasil.reduce((a, [x, t]) => a + t * E.kebun[x].harga, 0), biayaDunia = beli * hargaBeli(S, beli) * (f.dunia || 1), rawat = WIL.reduce((a, r) => a + S.wil[r].roastery * 6, 0), nganggur = Object.keys(S.direktur).filter(x => S.direktur[x].punya && !WIL.some(r => S.wil[r].direktur === x)).reduce((a, x) => a + E.direktur[x].gaji * .5, 0);
    return { wil, ...k, panen: hasil, masuk, tersedia, beli, biayaKebun, biayaDunia, rawat, nganggur, omzet, untung: untung - biayaKebun - biayaDunia - k.ongkos - rawat - nganggur };
  }

  // ---------- keputusan ----------
  const bayar = (S, n) => S.uang >= n && ((S.uang -= n), true), rencanaMitra = S => WIL.reduce((n, r) => n + S.wil[r].rencanaMitra, 0);
  function rencana(S, r, jenis, arah) {
    const w = S.wil[r], total = w.rencana + w.rencanaMitra; if (arah > 0) { if (total >= batasBuka(S, r)) return false; if (jenis === 'milik') { if (!bayar(S, E.gerai.biaya)) return false; w.rencana++; } else { if (rencanaMitra(S) >= S.pendaftar) return false; w.rencanaMitra++; S.uang += E.waralaba.gabung; } }
    else if (jenis === 'milik') { if (!w.rencana) return false; w.rencana--; S.uang += E.gerai.biaya; } else { if (!w.rencanaMitra) return false; w.rencanaMitra--; S.uang -= E.waralaba.gabung; } if (!gerai(S, r) && !racikanBoleh(S, r, w.racikan)) w.racikan = racikanDipakai(S)[0] || 'seimbang'; return true;
  }
  const racikanBoleh = (S, r, k) => { const lain = new Set(WIL.filter(x => x !== r && gerai(S, x) + S.wil[x].rencana + S.wil[x].rencanaMitra > 0).map(x => S.wil[x].racikan)); return lain.has(k) || lain.size < S.riset; }, pilihRacikan = (S, r, k) => racikanBoleh(S, r, k) && (S.wil[r].racikan = k, true);
  function angkat(S, r, k) { if (k && !S.direktur[k].punya) return false; const lain = k && WIL.find(x => S.wil[x].direktur === k); if (lain === r) { S.wil[r].direktur = null; rapikan(S, r); return true; } if (lain) S.wil[lain].direktur = S.wil[r].direktur; S.wil[r].direktur = k; for (const x of [r, lain]) if (x) rapikan(S, x); return true; }
  // rencana yang melebihi batas direktur baru dibatalkan dan uangnya kembali
  function rapikan(S, r) { const w = S.wil[r]; while (w.rencana + w.rencanaMitra > batasBuka(S, r)) rencana(S, r, w.rencana ? 'milik' : 'mitra', -1); }
  const biayaRekrut = k => E.direktur[k].gaji * E.rekrut, rekrut = (S, k) => !S.direktur[k].punya && bayar(S, biayaRekrut(k)) && (S.direktur[k].punya = true), biayaRoastery = (S, r) => E.roastery.harga[S.wil[r].roastery], bangunRoastery = (S, r) => { const h = biayaRoastery(S, r); return !!h && bayar(S, h) && (S.wil[r].roastery++, true); };
  const biayaLahan = (S, k) => { const n = E.lahan.harga[lahan(S, k)]; return n ? Math.round(E.kebun[k].kontrak * n / 5) * 5 : 0; }, kontrak = (S, k) => { const n = biayaLahan(S, k); return !!n && bayar(S, n) && (S.kebun[k] = lahan(S, k) + 1, true); }, promosi = (S, r) => { S.wil[r].promosi = !S.wil[r].promosi; return true; }, tutupGerai = (S, r) => S.wil[r].milik > 0 && semua(S) > 1 && (S.wil[r].milik--, S.uang += 30, true);
  function tawarkan(S, rng) { const boleh = Object.keys(E.program).filter(k => !(k === 'riset' && S.riset >= 3) && !(k === 'logistik' && S.logistik >= 3) && !(k === 'digital' && S.digital >= 4) && !(k === 'audit' && !WIL.some(r => S.wil[r].mitra)) && !(k === 'kontrak' && S.kunci > 0)), a = []; while (a.length < 3) { const k = boleh.splice(rng() * boleh.length | 0, 1)[0]; a.push(k); } S.tawaran = a; S.pilihan = null; }
  function jalankanProgram(S, k, rng) {
    if (k === 'audit') { for (const r of WIL) if (S.wil[r].mitra) S.wil[r].mutu = batas(S.wil[r].mutu + 12, 0, 100); } if (k === 'latih') S.akademi++; if (k === 'kampanye') S.merek = batas(S.merek + 9, 0, 100); if (k === 'riset') S.riset++; if (k === 'logistik') S.logistik++; if (k === 'gudang') S.gudang++; if (k === 'pameran') S.pendaftar += 6; if (k === 'kontrak') S.kunci = 6; if (k === 'digital') S.digital++; if (k === 'hibah') S.uang += 180;
    if (k === 'lobi') for (const r of [...WIL].sort((a, b) => S.senin[b] - S.senin[a]).slice(0, 3)) S.senin[r] = Math.max(5, S.senin[r] - 16); if (k === 'beasiswa') for (const d of Object.values(S.direktur)) if (d.punya) { const a = ['mutu', 'tumbuh', 'hemat', 'gaul'].filter(x => d[x] < 5); if (a.length) { d[a[rng() * a.length | 0]]++; d.naik++; } }
  }
  // Program yang memengaruhi bulan berjalan dipilih di awal, sebelum bulan dijalankan.
  function pilihProgram(S, k, rng = Math.random) { if (S.pilihan || !S.tawaran.includes(k)) return false; S.pilihan = k; jalankanProgram(S, k, rng); return true; }
  const mitraBaik = S => { const a = WIL.filter(r => S.wil[r].mitra), n = a.reduce((x, r) => x + S.wil[r].mitra, 0); return n && a.reduce((x, r) => x + S.wil[r].mutu * S.wil[r].mitra, 0) / n >= 55 ? n : 0; };
  const ukuran = { uang: S => S.uang, wilayah: S => WIL.filter(r => gerai(S, r)).length, mitra: mitraBaik, luas: S => S.stat.luas || 0, kuasa: S => WIL.filter(r => gerai(S, r) && S.wil[r].pangsa >= 60).length, gerai: semua };
  const kemajuan = S => { const m = E.misi[S.misi - 1]; return [Math.min(m.target, (ukuran[m.ukur] || (S => S.stat[m.ukur]))(S)), m.target]; };
  function selesaikanMisi(S) { const a = []; while (S.misi < E.misi.length && kemajuan(S)[0] >= kemajuan(S)[1]) { const m = E.misi[S.misi - 1]; S.uang += m.hadiah; a.push(m); S.misi++; } return a; }

  // ---------- satu bulan ----------
  class Bulan {
    constructor(S, rng = Math.random) { Object.assign(this, { S, rng, lama: E.lamaMinggu * 4, t: 0, ke: 0, acara: [], selesai: false, tutupCepat: false, tawaran: null, f: {}, lain: 0, merekAwal: S.merek, omzet: 0 }); this.goyang = 1 + (rng() * 2 - 1) * E.acak; this.awal = perkiraan(S); this.waktuKejadian = S.bulan > 1 && rng() < E.peluangKejadian ? 1 + (rng() * 2 | 0) : -1; this.sasaran = null; this.awalBulan = S.uang; }
    get buka() { return this.ke < 4; } lapor(k, d = {}) { this.acara.push({ k, ...d }); }
    langkah(dt) { if (this.selesai || this.tawaran) return; this.t += dt; if (this.tutupCepat) this.t = this.lama; while (this.ke < 4 && this.t >= (this.ke + 1) * E.lamaMinggu - 1e-9) { if (this.waktuKejadian === this.ke) { this.waktuKejadian = -1; this.mulaiKejadian(); return; } this.minggu(); } if (this.ke >= 4) { this.selesai = true; this.lapor('tutup'); } }
    minggu() { const p = perkiraan(this.S, this.f); for (const r of WIL) if (p.wil[r] && gerai(this.S, r)) { const u = (p.wil[r].omzet + p.wil[r].mitra) / 4 * this.goyang; this.omzet += u; this.lapor('jual', { r, uang: u, kurang: p.wil[r].isi < .97 }); } this.ke++; }
    kejadian() { const e = E.kejadian[this.tawaran]; return { ...e, cerita: e.cerita.replace('{wilayah}', this.sasaran ? E.wilayah[this.sasaran].nama : '') }; }
    mulaiKejadian() { const { S, rng } = this, mitra = WIL.filter(r => S.wil[r].mitra), ada = WIL.filter(r => gerai(S, r)); const k = acakBobot(rng, petakan(E.kejadian, (k, e) => k === S.kejadianLalu || e.syarat === 'waralaba' && !mitra.length || k === 'badai' && !this.awal.kirim.some(x => x.dari !== x.ke && lewatLaut(S, x.dari, x.ke)) ? 0 : e.syarat ? 1 + mitra.filter(r => S.wil[r].mutu < 50).length : 1)); const c = k === 'skandal' ? [...mitra].sort((a, b) => S.wil[a].mutu - S.wil[b].mutu).slice(0, 2) : ada; if (!c.length) return this.minggu(); this.sasaran = c[rng() * c.length | 0]; this.tawaran = S.kejadianLalu = k; this.lapor('tawaran', { id: k }); }
    harga(q) { return (q.uang || 0) + (q.perGerai || 0) * WIL.reduce((n, r) => n + this.S.wil[r].milik, 0); }
    bolehPilih(i) { const q = E.kejadian[this.tawaran].pilih[i], h = this.harga(q); return h >= 0 || !q.uang || this.S.uang + h >= 0; }
    pilih(i) { if (!this.tawaran || !this.bolehPilih(i)) return null; const { S } = this, q = E.kejadian[this.tawaran].pilih[i], w = S.wil[this.sasaran], u = this.harga(q); this.tawaran = null; S.uang += u; this.lain += u; if (q.laut) this.f.laut = q.laut; if (q.dunia) { S.dunia = Math.min(E.dunia.maks, S.dunia * q.dunia); } if (q.biji) S.biji = Math.min(muatGudang(S), S.biji + q.biji); if (q.merek) S.merek = batas(S.merek + q.merek, 0, 100); if (q.mutu) w.mutu = batas(w.mutu + q.mutu, 0, 100); if (q.pangsa) w.pangsa = batas(w.pangsa + q.pangsa, 0, 95); if (q.mutuSemua) for (const r of WIL) S.wil[r].mutu = batas(S.wil[r].mutu + q.mutuSemua, 0, 100); this.minggu(); return q.hasil; }
    tutupBuku() {
      const { S, rng } = this, p = perkiraan(S, this.f), g = this.goyang, kabar = [], baris = []; let untung = 0;
      for (const r of WIL) { const q = p.wil[r], w = S.wil[r]; if (!q) continue; const u = q.untung + (q.omzet + q.mitra) * (g - 1); w.untung = u; untung += u; if (gerai(S, r) || w.direktur) baris.push({ r, untung: u, milik: w.milik, mitra: w.mitra, isi: q.isi, mutu: w.mutu, pangsa: w.pangsa }); }
      const biaya = p.biayaKebun + p.biayaDunia + p.ongkos + p.rawat + p.nganggur; untung -= biaya; S.uang += untung; untung += this.lain;
      // persediaan biji: panen bercampur dengan isi gudang
      const masuk = p.masuk + p.beli, mutuMasuk = (p.panen.reduce((a, [k, t]) => a + t * E.kebun[k].mutu, 0) + p.beli * E.dunia.mutu) / Math.max(.01, masuk), sebelum = S.biji; S.mutuBiji = (S.mutuBiji * sebelum + mutuMasuk * masuk) / Math.max(.01, sebelum + masuk); const sisa = Math.max(0, sebelum + masuk - p.terpanggang), lebih = Math.max(0, sisa - muatGudang(S)); S.biji = sisa - lebih; const jualLebih = lebih * 1.6; S.uang += jualLebih; untung += jualLebih;
      if (p.beli < .05 && semua(S) >= 15 && p.terpanggang > p.total * .97) { S.stat.mandiri++; if (semua(S) >= 80) S.stat.luas = (S.stat.luas || 0) + 1; } if (S.kunci > 0) S.kunci--; S.dunia = batas(S.dunia + (E.dunia.harga - S.dunia) * .3 + (rng() - .5) * 1.4, E.dunia.min, E.dunia.maks);
      for (const r of WIL) { // gerai baru, mutu, dan pangsa pasar
        const w = S.wil[r], baru = w.rencana + w.rencanaMitra; if (baru) { if (!gerai(S, r)) { w.pangsa = 24 + S.merek * .2; w.mutu = 50; kabar.push(['cab-hangat', `Kopi Bubu hadir di ${E.wilayah[r].nama}!`]); } w.milik += w.rencana; w.mitra += w.rencanaMitra; w.rencana = w.rencanaMitra = 0; } if (!gerai(S, r)) { w.promosi = false; continue; }
        const isi = p.wil[r] ? p.wil[r].isi : 1; w.mutu = batas(w.mutu + (sasaranMutu(S, r) - w.mutu) * .3 - (1 - isi) * 14 - (baru > 2 ? 2 : 0), 5, 100); w.pangsa = batas(w.pangsa + (sasaranPangsa(S, r) - w.pangsa) * .3 - (1 - isi) * 10, 3, 95); if (w.promosi) S.senin[r] = Math.max(5, S.senin[r] - E.promosi.lemah); if (w.pangsa > 65) S.senin[r] = Math.max(5, S.senin[r] - 2);
        if (w.pangsa < E.senin.tutup && S.bulan > 2) { if (w.mitra) w.mitra--; else if (w.milik) w.milik--; kabar.push(['w-senin', `Satu gerai di ${E.wilayah[r].nama} tutup karena kalah bersaing dengan Senin Group.`]); }
      }
      const n = semua(S), rata = n ? WIL.reduce((a, r) => a + S.wil[r].mutu * gerai(S, r), 0) / n : 0; S.merek = batas(S.merek + (rata - 52) * .1 + Math.min(2, n * .05) - 1.2 - S.merek * .015, 0, 100); S.pendaftar = batas(Math.round(S.merek / 20 + rata / 45 - 1.4), 0, 6);
      // Senin Group menguat, terutama di wilayah incarannya
      for (const r of WIL) S.senin[r] = batas(S.senin[r] + E.senin.alami, 5, 100); S.senin[S.incar] = batas(S.senin[S.incar] + E.senin.tambah, 5, 100); if (S.bulan % E.senin.jeda === 0) { S.incar = acakBobot(rng, Object.fromEntries(WIL.map(r => [r, 1 + Math.max(0, S.wil[r].untung) / 12 + (S.wil[r].pangsa > 60 ? 3 : 0)]))); kabar.push(['w-senin', `Senin Group sekarang mengincar ${E.wilayah[S.incar].nama}.`]); }
      if (S.bulan % E.selera.jeda === 0) { // selera satu wilayah berubah: urutan pertama bergeser ke racikan lain
        const ada = WIL.filter(r => gerai(S, r)), r = ada[rng() * ada.length | 0]; if (r) { const s = selera(S, r), baru = [Object.keys(E.racikan).find(k => !s.includes(k)), s[0]]; S.selera = { ...S.selera, [r]: baru }; kabar.push(['hitam', `Selera di ${E.wilayah[r].nama} berubah. Pelanggan di sana sekarang paling menyukai racikan ${E.racikan[baru[0]].nama.toLowerCase()}.`]); }
      }
      if (S.perang > 0) S.perang--; if (!S.sudahPerang && n >= E.senin.perang.gerai) { S.sudahPerang = true; S.perang = E.senin.perang.lama; kabar.push(['p-senin', 'Senin Group memulai perang harga nasional! Pangsa pasar kita di semua wilayah tertekan selama tiga bulan.']); }
      if (!n) S.bangkrut = true; if (S.uang < 0) { S.telat++; if (S.telat >= 2) S.bangkrut = true; } else S.telat = 0; S.stat.bulan++; S.total.omzet += this.omzet; S.riwayat.push({ bulan: S.bulan, untung });
      const L = { babak: 5, bulan: S.bulan, baris, untung, kabar, biayaKebun: p.biayaKebun, biayaDunia: p.biayaDunia, ongkos: p.ongkos, rawat: p.rawat, nganggur: p.nganggur, lain: this.lain, jualLebih, beli: p.beli, lebih, kurang: Math.max(0, p.total - p.terpanggang), merekAwal: this.merekAwal, merekAkhir: S.merek, gerai: n, telat: S.uang < 0 }; S.bulan++; tawarkan(S, rng); return L;
    }
  }
  return { E, WIL, KEB, mulai, Bulan, terbuka, gerai, semua, dir, batasBuka, muatGudang, fit, jenuh, sasaranMutu, sasaranPangsa, omzetGerai, kirim, jalur, lewatLaut, panen, hargaDunia, hargaBeli, selera, lahan, biayaLahan, perkiraan, rencana, rencanaMitra, racikanBoleh, racikanDipakai, pilihRacikan, angkat, biayaRekrut, rekrut, biayaRoastery, bangunRoastery, kontrak, promosi, tutupGerai, pilihProgram, kemajuan, selesaikanMisi };
})();
if (typeof module !== 'undefined') module.exports = K5;
