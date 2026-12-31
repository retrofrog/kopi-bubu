// Aturan main Babak 6 (perusahaan terbuka) tanpa tampilan. Semua uang dalam miliar rupiah.
const K6 = (() => {
  const node = typeof module !== 'undefined', E = node ? require('./data6.js') : DATA6, E5 = node ? require('./data5.js') : DATA5, { acakBobot, batas, petakan } = node ? require('./mesin.js') : ALAT_MESIN;
  const DIV = Object.keys(E.divisi), PT = Object.keys(E.perusahaan), jumlah = (a, f) => a.reduce((n, x) => n + f(x), 0);
  function mulai(S, rng = Math.random) {
    const bonus = S ? Math.min(20, Math.max(0, S.uang - E5.target) / 1000 * .5) : 0, punya = S ? Object.keys(E.direktur).filter(k => S.direktur[k].punya && !E.direkturAwal.includes(k)).slice(0, 2) : [];
    return {
      versi: 4, babak: 6, uang: E.modal + bonus, triwulan: 1, cuaca: 'cerah', lokasi: 'kampus', rating: 4.5, up: {}, tamat: false, bangkrut: false, alasan: '', telat: 0, goyah: 0,
      div: petakan(E.divisi, (k, q) => ({ skala: q.skala, mutu: 55, kepala: k === 'gerai' ? 'melati' : k === 'kemasan' ? 'gembul' : null, dana: 1, laba: 0 })),
      direktur: petakan(E.direktur, k => { const q = E5.direktur[k]; return { mutu: q.mutu, tumbuh: q.tumbuh, hemat: q.hemat, gaul: q.gaul, punya: E.direkturAwal.includes(k) || punya.includes(k) }; }),
      budaya: 60, karyawan: 1, percaya: 55, janji: 'hati', dividen: 0, nilai: 110, saham: { bubu: E.milikAwal, publik: 100 - E.milikAwal, senin: 0 }, bursa: false, hutang: 0, terbit: false,
      ekonomi: 'biasa', sisaEko: 3, ekoNanti: 'tumbuh', kurs: 1, pt: petakan(E.perusahaan, () => ({ punya: false, buruk: rng() < E.akuisisi.masalah, uji: false, kali: 1 })), laju: petakan(E.divisi, () => 0),
      kuat: E.senin.kuat, kampanye: false, menang: false, misi: 1, stat: { triwulan: 0 }, labaLalu: [5, 5], riwayat: [], nilaiLalu: [110], kejadianLalu: '',
    };
  }
  const terbuka = (S, t) => S.misi >= E.tab[t], kepala = (S, d) => S.div[d].kepala ? S.direktur[S.div[d].kepala] : null, totalSkala = S => jumlah(DIV, d => S.div[d].skala);
  const kecocokan = (S, d, k = S.div[d].kepala) => k ? jumlah(E.divisi[d].cocok, a => S.direktur[k][a]) / 2 : 0;
  const seninAktif = S => terbuka(S, 'pesaing') && !S.menang;
  const tren = (S, d) => { const q = E.divisi[d]; return (1 + q.siklus * E.ekonomi[S.ekonomi].efek) * (q.kurs ? S.kurs : 1) * (['gerai', 'kemasan'].includes(d) && seninAktif(S) ? 1 - S.kuat * E.senin.tekan : 1); };
  const sinergi = (S, d) => jumlah(PT, k => S.pt[k].punya && !S.pt[k].sakit && E.perusahaan[k].bantu === d ? E.perusahaan[k].margin || 0 : 0);
  const biayaDana = (S, d, n = S.div[d].dana) => n * (E.dana.tetap + S.div[d].skala * E.dana.skala), sasaranMutu = (S, d) => batas(26 + kecocokan(S, d) * 9 + S.budaya * .25 - S.div[d].dana * 3, 5, 100);
  const pertumbuhan = (S, d) => { const v = S.div[d], q = E.divisi[d], h = kepala(S, d); return v.dana * (E.dana.tumbuh + v.skala * E.dana.laju) * Math.max(0, 1 - v.skala / q.pasar) * (.7 + (h ? h.tumbuh : 0) * .1) * v.mutu / 60; };
  const bunga = S => S.hutang * (E.obligasi.bunga + .05 * Math.min(1, S.hutang / Math.max(1, S.nilai))), biayaKaryawan = (S, n = S.karyawan) => E.karyawan[n].biaya * totalSkala(S), biayaKampanye = S => .8 + totalSkala(S) * E.senin.kampanye, biayaKantor = S => 1 + totalSkala(S) * .018;
  const bebanPT = S => jumlah(PT, k => S.pt[k].sakit ? E.perusahaan[k].harga * E.akuisisi.rugi : 0), biayaPerbaiki = k => E.perusahaan[k].harga * E.akuisisi.perbaiki;
  function perkiraan(S) {
    const div = {}; let omzet = 0, laba = 0, dana = 0;
    for (const d of DIV) { const v = S.div[d], h = kepala(S, d), o = v.skala * tren(S, d) * (.75 + v.mutu / 200), m = E.divisi[d].margin + (v.mutu - 50) * .0014 + (h ? (h.hemat - 2) * .01 : -.05) + sinergi(S, d); div[d] = { omzet: o, laba: o * m, dana: biayaDana(S, d), margin: m, tumbuh: pertumbuhan(S, d) }; omzet += o; laba += o * m; dana += div[d].dana; }
    const b = bunga(S), kr = biayaKaryawan(S), kp = S.kampanye && seninAktif(S) ? biayaKampanye(S) : 0, kt = biayaKantor(S), bp = bebanPT(S), bersih = laba - dana - b - kr - kp - kt - bp; return { div, omzet, dana, bunga: b, karyawan: kr, kampanye: kp, kantor: kt, beban: bp, laba: bersih, dividen: S.bursa ? Math.max(0, bersih) * E.dividen[S.dividen].bagian : 0 };
  }
  const rataLaba = S => Math.max(1, (S.labaLalu[0] + S.labaLalu[1]) / 2), sasaranJanji = (S, k = S.janji) => rataLaba(S) * E.janji[k].kali;
  // suara di rapat pemegang saham: publik terbagi menurut kepercayaannya
  const suara = S => ({ kita: S.saham.bubu + S.saham.publik * S.percaya / 100, senin: S.saham.senin + S.saham.publik * (1 - S.percaya / 100) });
  const belian = S => seninAktif(S) && S.bursa ? Math.min(S.saham.publik, batas(E.senin.beli + (60 - S.percaya) * E.senin.percaya + (S.kuat - 45) * E.senin.dorong, .2, E.senin.maksBeli)) : 0;
  const kelipatan = S => 9 + (S.percaya - 50) * .11 + E.ekonomi[S.ekonomi].lipat;
  const sasaranNilai = S => { const r = S.riwayat.slice(-3), l = r.length ? jumlah(r, x => x.laba + x.dana * .6) / r.length : 7; return Math.max(totalSkala(S) * .5, l * 4 * kelipatan(S)) + S.uang * .7 - S.hutang; };

  // ---------- keputusan ----------
  const bayar = (S, n) => S.uang >= n && ((S.uang -= n), true);
  const aturDana = (S, d, n) => { const v = S.div[d], x = v.dana + n; if (x < 0 || x > E.dana.maks) return false; v.dana = x; return true; };
  function angkat(S, d, k) { if (!S.direktur[k].punya) return false; const lain = DIV.find(x => S.div[x].kepala === k); if (lain === d) return false; const lamaK = S.div[d].kepala; if (lain) { S.div[lain].kepala = lamaK; S.div[lain].mutu = Math.max(5, S.div[lain].mutu - 4); } S.div[d].kepala = k; S.div[d].mutu = Math.max(5, S.div[d].mutu - (lamaK ? 4 : 0)); return true; }
  const rekrut = (S, k) => !S.direktur[k].punya && bayar(S, E.direktur[k]) && (S.direktur[k].punya = true);
  const skalakan = (S, f) => { for (const k in S.saham) S.saham[k] *= f; };
  function perdana(S, x) { if (S.bursa || S.misi < 2 || !E.perdana.includes(x)) return false; S.uang += S.nilai * x / 100; S.nilai *= 1 + x / 100 * .7; skalakan(S, 1 - x / 100); S.saham.publik += x; S.bursa = true; return true; }
  const hasilTerbit = S => S.nilai * E.saham.terbit / 100 * E.saham.diskon, biayaTebus = S => S.nilai * E.saham.tebus / 100 * E.saham.premi, blokSenin = S => Math.min(E.saham.tebus, S.saham.senin), biayaBlok = S => S.nilai * blokSenin(S) / 100 * E.saham.premiSenin;
  function terbitkan(S) { if (!S.bursa || S.terbit || S.percaya < 40) return false; const n = E.saham.terbit; S.uang += hasilTerbit(S); skalakan(S, 1 - n / 100); S.saham.publik += n; S.terbit = true; S.percaya = Math.max(0, S.percaya - 7); return true; }
  function tebus(S) { const n = E.saham.tebus; if (!S.bursa || S.saham.publik < n + 2 || !bayar(S, biayaTebus(S))) return false; S.saham.publik -= n; skalakan(S, 100 / (100 - n)); S.percaya = Math.min(100, S.percaya + 1); return true; }
  function beliBlok(S) { const n = blokSenin(S); if (n < .5 || !bayar(S, biayaBlok(S))) return false; S.saham.senin -= n; skalakan(S, 100 / (100 - n)); return true; }
  const langkahUtang = S => S.nilai * E.obligasi.langkah, bolehPinjam = S => S.hutang + langkahUtang(S) <= S.nilai * E.obligasi.maks + 1e-6;
  const pinjam = S => bolehPinjam(S) && ((S.uang += langkahUtang(S)), (S.hutang += langkahUtang(S)), true), lunasi = S => { const n = Math.min(S.hutang, langkahUtang(S)); return n > 0 && bayar(S, n) && ((S.hutang -= n), true); };
  const hargaPT = (S, k) => E.perusahaan[k].harga * S.pt[k].kali * (S.pt[k].uji && S.pt[k].buruk ? 1 - E.akuisisi.potongan : 1), biayaUji = (S, k) => E.perusahaan[k].harga * E.akuisisi.uji;
  const ujiPT = (S, k) => !S.pt[k].uji && !S.pt[k].punya && bayar(S, biayaUji(S, k)) && (S.pt[k].uji = true);
  function beliPT(S, k) { const p = S.pt[k], q = E.perusahaan[k]; if (p.punya || !bayar(S, hargaPT(S, k))) return null; p.punya = true; let kejutan = false; S.budaya += p.buruk ? E.akuisisi.budayaMasalah : E.akuisisi.budaya; if (p.buruk && !p.uji) { kejutan = p.sakit = true; S.percaya = Math.max(0, S.percaya + E.akuisisi.percaya); S.nilai *= 1 - E.akuisisi.nilai; S.div[q.bantu].mutu = Math.max(5, S.div[q.bantu].mutu + E.akuisisi.mutu); } else if (q.skala) S.div[q.bantu].skala += q.skala; S.budaya = batas(S.budaya, 0, 100); return { kejutan }; }
  // perusahaan yang ternyata bermasalah merugi terus dan belum membantu divisi sampai diperbaiki
  function perbaikiPT(S, k) { const p = S.pt[k], q = E.perusahaan[k]; if (!p.sakit || !bayar(S, biayaPerbaiki(k))) return false; p.sakit = false; if (q.skala) S.div[q.bantu].skala += q.skala; return true; }
  const hargaSenin = S => E.senin.harga + S.kuat * E.senin.hargaKuat, bolehSenin = S => S.misi === E.misi.length && !S.menang, ambilSenin = S => bolehSenin(S) && bayar(S, hargaSenin(S)) && (S.menang = true);
  const ukuran = { bursa: S => S.bursa ? 1 : 0, kuat4: S => DIV.filter(d => S.div[d].laba >= 5).length, sumber: S => DIV.filter(d => S.div[d].laba >= 2).length, punya: S => PT.filter(k => S.pt[k].punya && !S.pt[k].sakit).length, percaya: S => S.percaya, nilai: S => S.nilai, menang: S => S.menang ? 1 : 0 };
  const kemajuan = S => { const m = E.misi[S.misi - 1]; return [Math.min(m.target, (ukuran[m.ukur] || (S => S.stat[m.ukur]))(S)), m.target]; };
  function selesaikanMisi(S) { const a = []; while (S.misi < E.misi.length && kemajuan(S)[0] >= kemajuan(S)[1]) { const m = E.misi[S.misi - 1]; S.uang += m.hadiah; a.push(m); S.misi++; } return a; }

  // ---------- satu triwulan ----------
  class Triwulan {
    constructor(S, rng = Math.random) { Object.assign(this, { S, rng, lama: E.lamaBulan * 3, t: 0, ke: 0, acara: [], selesai: false, tutupCepat: false, tawaran: null, lain: 0, omzet: 0, percayaAwal: S.percaya, nilaiAwal: S.nilai }); this.goyang = petakan(E.divisi, () => 1 + (rng() * 2 - 1) * E.acak); this.awal = perkiraan(S); this.janji = sasaranJanji(S); this.waktuKejadian = S.triwulan > 1 && rng() < E.peluangKejadian ? 1 + (rng() * 2 | 0) : -1; this.sasaran = null; }
    get buka() { return this.ke < 3; } lapor(k, d = {}) { this.acara.push({ k, ...d }); }
    langkah(dt) { if (this.selesai || this.tawaran) return; this.t += dt; if (this.tutupCepat) this.t = this.lama; while (this.ke < 3 && this.t >= (this.ke + 1) * E.lamaBulan - 1e-9) { if (this.waktuKejadian === this.ke) { this.waktuKejadian = -1; this.mulaiKejadian(); return; } this.bulan(); } if (this.ke >= 3) { this.selesai = true; this.lapor('tutup'); } }
    bulan() { const p = perkiraan(this.S); for (const d of DIV) { const u = p.div[d].omzet / 3 * this.goyang[d]; this.omzet += u; this.lapor('jual', { d, uang: u, laba: p.div[d].laba / 3 }); } this.ke++; }
    kejadian() { const e = E.kejadian[this.tawaran], n = this.sasaran ? E5.direktur[this.sasaran].nama : ''; return { ...e, cerita: e.cerita.replace('{direktur}', n), pilih: e.pilih.map(q => ({ ...q, teks: q.teks.replace('{harga}', this.tulis(this.harga(q))) })) }; }
    tulis(n) { return `Rp${n.toFixed(n < 10 ? 1 : 0).replace('.0', '').replace('.', ',')} miliar`; }
    harga(q) { return (q.biaya || 0) / 100 * this.S.nilai; }
    mulaiKejadian() { const { S, rng } = this, k = acakBobot(rng, petakan(E.kejadian, (k, e) => k === S.kejadianLalu || e.syarat === 'senin' && !(seninAktif(S) && S.saham.publik > 8) || e.syarat === 'direktur' && !DIV.some(d => S.div[d].kepala) ? 0 : 1)); const ada = DIV.map(d => S.div[d].kepala).filter(Boolean); this.sasaran = k === 'bajak' ? ada[rng() * ada.length | 0] : null; this.tawaran = S.kejadianLalu = k; this.lapor('tawaran', { id: k }); }
    bolehPilih(i) { const q = E.kejadian[this.tawaran].pilih[i]; return !q.biaya || this.S.uang >= this.harga(q); }
    pilih(i) {
      if (!this.tawaran || !this.bolehPilih(i)) return null; const { S } = this, q = E.kejadian[this.tawaran].pilih[i], u = this.harga(q), n = this.sasaran ? E5.direktur[this.sasaran].nama : ''; this.tawaran = null; S.uang -= u; this.lain -= u;
      if (q.budaya) S.budaya = batas(S.budaya + q.budaya, 0, 100); if (q.percaya) S.percaya = batas(S.percaya + q.percaya, 0, 100); if (q.mutu) S.div[q.divisi].mutu = batas(S.div[q.divisi].mutu + q.mutu, 5, 100); if (q.skala) S.div[q.divisi].skala *= 1 + q.skala; if (q.borong) { const x = Math.min(q.borong, S.saham.publik); S.saham.publik -= x; S.saham.senin += x; } if (q.pergi) { S.direktur[this.sasaran].punya = false; const d = DIV.find(d => S.div[d].kepala === this.sasaran); if (d) S.div[d].kepala = null; }
      this.bulan(); return q.hasil.replace('{direktur}', n);
    }
    tutupBuku() {
      const { S, rng } = this, p = perkiraan(S), kabar = [], baris = []; let laba = p.laba;
      for (const d of DIV) { const q = p.div[d], v = S.div[d], u = q.laba + q.omzet * (this.goyang[d] - 1) * .3; laba += u - q.laba; v.laba = u; baris.push({ d, laba: u, omzet: q.omzet * this.goyang[d], dana: q.dana, tumbuh: q.tumbuh / v.skala, mutu: v.mutu }); }
      const dividen = S.bursa ? Math.max(0, laba) * E.dividen[S.dividen].bagian : 0; S.uang += laba - dividen; const L = { babak: 6, triwulan: S.triwulan, baris, dana: p.dana, bunga: p.bunga, karyawan: p.karyawan, kampanye: p.kampanye, kantor: p.kantor, beban: p.beban, laba, untung: laba, dividen, lain: this.lain, percayaAwal: this.percayaAwal, nilaiAwal: this.nilaiAwal, kabar, janji: null, beli: 0 };
      for (const d of DIV) { const v = S.div[d]; v.skala += p.div[d].tumbuh; v.mutu = batas(v.mutu + (sasaranMutu(S, d) - v.mutu) * .35, 5, 100); }
      S.budaya = batas(S.budaya + E.karyawan[S.karyawan].budaya + (55 - S.budaya) * .06, 0, 100);
      if (S.bursa) { const j = E.janji[S.janji], tepat = laba >= this.janji; L.janji = { tepat, target: this.janji }; S.percaya += (tepat ? j.naik : j.turun) + E.dividen[S.dividen].percaya + (55 - S.percaya) * .09; S.percaya = batas(S.percaya, 0, 100); }
      S.labaLalu = [S.labaLalu[1], laba]; S.riwayat.push({ triwulan: S.triwulan, laba, untung: laba, dana: p.dana }); S.nilai = Math.max(20, S.nilai + (sasaranNilai(S) - S.nilai) * .4) * (1 + (rng() - .5) * .06); S.nilaiLalu.push(S.nilai); if (S.nilaiLalu.length > 24) S.nilaiLalu.shift();
      // ekonomi, nilai tukar, dan harga perusahaan berubah
      if (--S.sisaEko <= 0) { S.ekonomi = S.ekoNanti; S.sisaEko = 2 + (rng() * 3 | 0); S.ekoNanti = S.ekonomi === 'biasa' ? rng() < .5 ? 'tumbuh' : 'lesu' : 'biasa'; kabar.push([S.ekonomi === 'lesu' ? 'e-badai' : 'e-naik', S.ekonomi === 'lesu' ? 'Ekonomi mulai lesu. Gerai akan lebih sepi, sedangkan kopi kemasan lebih dicari.' : S.ekonomi === 'tumbuh' ? 'Ekonomi sedang tumbuh. Gerai akan lebih ramai.' : 'Keadaan ekonomi kembali stabil.']); }
      S.kurs = batas(S.kurs + (1 - S.kurs) * .3 + (rng() - .5) * .3, .75, 1.3); for (const k of PT) S.pt[k].kali = batas(S.pt[k].kali + (1 - S.pt[k].kali) * .25 + (rng() - .5) * .35, .75, 1.35);
      if (seninAktif(S)) { const x = belian(S); if (x > 0) { S.saham.publik -= x; S.saham.senin += x; L.beli = x; } S.kuat = batas(S.kuat + (S.kampanye ? -E.senin.lemah : E.senin.tumbuh), 5, 100); }
      if (S.bursa) { const q = suara(S); if (q.senin > q.kita) { S.goyah++; kabar.push(['p-senin', 'Suara Senin Group di rapat pemegang saham lebih banyak daripada suara kita!']); if (S.goyah >= 2) { S.bangkrut = true; S.alasan = 'suara'; } } else S.goyah = 0; }
      if (S.uang < 0) { S.telat++; if (S.telat >= 2) { S.bangkrut = true; S.alasan = 'uang'; } } else S.telat = 0;
      S.terbit = false; S.stat.triwulan++; Object.assign(L, { percayaAkhir: S.percaya, nilaiAkhir: S.nilai, telat: S.uang < 0, goyah: S.goyah > 0 }); S.triwulan++; return L;
    }
  }
  return { E, DIV, PT, mulai, Triwulan, terbuka, kepala, totalSkala, kecocokan, seninAktif, tren, biayaDana, sasaranMutu, pertumbuhan, biayaKaryawan, biayaKampanye, perkiraan, sasaranJanji, rataLaba, suara, belian, sasaranNilai, aturDana, angkat, rekrut, perdana, hasilTerbit, biayaTebus, blokSenin, biayaBlok, terbitkan, tebus, beliBlok, langkahUtang, bolehPinjam, pinjam, lunasi, hargaPT, biayaUji, ujiPT, beliPT, biayaPerbaiki, perbaikiPT, hargaSenin, bolehSenin, ambilSenin, kemajuan, selesaikanMisi };
})();
if (typeof module !== 'undefined') module.exports = K6;
