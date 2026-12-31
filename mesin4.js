// Aturan main Babak 4 (jaringan cabang) tanpa tampilan.
const K4 = (() => {
  const node = typeof module !== 'undefined', E = node ? require('./data4.js') : DATA4, { acakBobot, batas, petakan } = node ? require('./mesin.js') : ALAT_MESIN, E3 = node ? require('./data3.js') : DATA3;
  const SEG = Object.keys(E.segmen), DIS = Object.keys(E.distrik), HARI = [.8, .85, .9, .95, 1.1, 1.3, 1.1]; // keramaian Senin sampai Minggu
  const barisBiasa = q => ({ mutu: q.mutu, gesit: q.gesit, hemat: q.hemat, gaul: q.gaul });

  function mulai(S) {
    const uang = E.modal + (S ? Math.round(Math.max(0, S.uang - E3.target) * .5) : 0), konsep = { kampus: 'kerja', kantor: 'kerja', taman: 'hangat' }[S?.lokasi] || 'kerja';
    return {
      versi: 4, babak: 4, uang, minggu: 1, rating: S?.rating || 4.2, cuaca: 'cerah', lokasi: 'kampus', up: {}, tamat: false, bangkrut: false, hutang: 0, telat: 0,
      cabang: [{ id: 1, d: 'pusat', konsep, tingkat: 1, mutu: 66, manajer: 'melati', bangun: 0, untung: 0, laku: 0, minta: 0, masalah: null }], idBaru: 2,
      manajer: petakan(E.manajer, (k, q) => ({ ...barisBiasa(q), punya: ['melati', 'gembul', 'koko'].includes(k), semangat: E.semangat.awal, gaji: 1, ilmu: 0, level: 0 })), pelamar: ['berang', 'lala'],
      survei: { pusat: true, kampus: true }, tumbuh: {}, merek: 25, harga: 1, bahan: 'standar', iklan: 0, nego: 0, prioritas: [1], waktu: E.waktuBubu,
      senin: E.senin.awal.map(d => ({ d, kuat: E.senin.kuat, kalah: 0, serang: 0 })), kampanye: {}, usir: 0, misi: 1, stat: { minggu: 0, untung: 0 }, total: { orang: 0, omzet: 0 }, riwayat: [], kejadianLalu: '',
    };
  }
  const terbuka = (S, t) => S.misi >= E.tab[t], tingkat = (S, k) => S.up[k] || 0, waktuPenuh = S => E.waktuBubu + tingkat(S, 'kantor');
  const jarak = (a, b) => Math.abs(a.k - b.k) + Math.abs(a.b - b.b), jauh = d => jarak(E.distrik[d], E.dapur), sebelah = (a, b) => a !== b && jarak(E.distrik[a], E.distrik[b]) === 1;
  const cabangDi = (S, d) => S.cabang.find(c => c.d === d), seninDi = (S, d) => S.senin.find(s => s.d === d), man = (S, c) => c.manajer ? S.manajer[c.manajer] : null;
  const pasokan = S => E.upgrade.dapur.kapasitas[tingkat(S, 'dapur')], jumlahManajer = S => Object.values(S.manajer).filter(m => m.punya).length;
  const sasaranMutu = (S, c) => { const m = man(S, c); return batas(30 + (m ? m.mutu * 8 + (m.semangat - 60) * .15 : 0) + E.bahan[S.bahan].mutu + 7 * tingkat(S, 'sop'), 5, 100); };
  const kapasitas = (S, c) => Math.round(E.cabang.kapasitas[c.tingkat - 1] * (E.konsep[c.konsep].kapasitas || 1) * (man(S, c) ? .8 + .075 * man(S, c).gesit : .55));
  const peminat = (S, d, konsep) => SEG.reduce((n, s) => n + E.distrik[d].orang[s] * E.konsep[konsep].cocok[s], 0) * (S.tumbuh[d] || 1);
  function kanibal(S, d, konsep, id) { let n = 1; for (const o of S.cabang) if (o.id !== id && sebelah(o.d, d)) n -= E.kanibal.dekat + (o.konsep === konsep ? E.kanibal.sama : 0); return Math.max(.5, n); }
  // daya tarik cabang di mata pelanggan, dibandingkan dengan Kopi Senin di distrik yang sama
  const daya = (S, c) => .3 + c.mutu / 100 * .7 + S.merek / 100 * .5 + (man(S, c) ? man(S, c).gaul : 0) * .04;
  function bagian(S, c) { const s = seninDi(S, c.d); if (!s) return 1; return batas(.5 + (daya(S, c) - (.55 + s.kuat / 100 * .75)) * .6 + (1 - S.harga) * .5 + (S.kampanye[c.d] ? E.senin.kampanye.bagian : 0) - (s.serang > 0 ? E.senin.serang : 0), .15, .9); }
  const mau = S => 1 / (1 + Math.exp((S.harga - 1.17 - S.merek / 500) * 9)) / .82;
  const permintaan = (S, c) => peminat(S, c.d, c.konsep) * daya(S, c) * bagian(S, c) * kanibal(S, c.d, c.konsep, c.id) * mau(S) * (S.up.aplikasi ? 1.1 : 1) * (1 + (c.tingkat - 1) * E.cabang.daya);
  const biayaBahan = S => E.bahan[S.bahan].biaya - S.nego * E.nego.turun, gajiManajer = (S, k) => Math.round(E.manajer[k].gaji * S.manajer[k].gaji * (1 + .08 * S.manajer[k].level) / 100000) * 100000;
  // Hitungan satu cabang untuk satu minggu, dengan jatah pasokan tertentu
  function hitung(S, c, jatah = Infinity, faktor = 1, f = {}) {
    if (c.bangun > 0) return { minta: 0, laku: 0, omzet: 0, bahan: 0, upah: 0, sewa: 0, kirim: 0, gaji: c.manajer ? gajiManajer(S, c.manajer) : 0, untung: c.manajer ? -gajiManajer(S, c.manajer) : 0 };
    const minta = Math.round(permintaan(S, c) * faktor), laku = Math.min(minta, kapasitas(S, c), Math.round(jatah)), m = man(S, c), q = E.distrik[c.d], hemat = 1 - (m ? m.hemat : 0) * .035;
    const omzet = Math.round(laku * E.belanja * E.konsep[c.konsep].belanja * S.harga), bahan = Math.round(laku * E.belanja * E.konsep[c.konsep].belanja * biayaBahan(S) * hemat * (f.bahan || 1)), upah = Math.round(E.cabang.upah[c.tingkat - 1] * hemat), sewa = Math.round(q.sewa * E.cabang.sewa[c.tingkat - 1]), kirim = Math.round(laku * jauh(c.d) * E.kirim * .7 ** tingkat(S, 'armada')), gaji = m ? gajiManajer(S, c.manajer) : 0;
    return { minta, laku, omzet, bahan, upah, sewa, kirim, gaji, untung: omzet - bahan - upah - sewa - kirim - gaji };
  }
  // Pasokan dibagikan menurut urutan prioritas. Cabang di urutan belakang mendapat sisanya.
  function perkiraan(S, faktor = {}, f = {}) {
    let sisa = pasokan(S) * (f.pasok || 1); const hasil = {}, urut = [...S.cabang].sort((a, b) => S.prioritas.indexOf(a.id) - S.prioritas.indexOf(b.id)); let perlu = 0;
    for (const c of urut) { const bebas = hitung(S, c, Infinity, faktor[c.id] || 1, f); perlu += bebas.laku; const h = hitung(S, c, sisa, faktor[c.id] || 1, f); h.kurang = bebas.laku - h.laku; hasil[c.id] = h; sisa -= h.laku; }
    const bunga = Math.round(S.hutang * E.pinjaman.bunga), nganggur = Object.keys(S.manajer).filter(k => S.manajer[k].punya && !S.cabang.some(c => c.manajer === k)).reduce((a, k) => a + gajiManajer(S, k) * .5, 0), iklan = terbuka(S, 'strategi') ? E.iklan[S.iklan].biaya : 0;
    return { cabang: hasil, perlu, pasokan: pasokan(S) * (f.pasok || 1), bunga, nganggur, iklan, untung: Object.values(hasil).reduce((a, h) => a + h.untung, 0) - bunga - nganggur - iklan };
  }

  // ---------- tindakan ----------
  const bayar = (S, n) => S.uang >= n && ((S.uang -= n), true), pakaiWaktu = (S, n = 0) => S.waktu > 0 && S.uang >= n && ((S.waktu--, S.uang -= n), true);
  const manajerBebas = S => Object.keys(S.manajer).filter(k => S.manajer[k].punya && !S.cabang.some(c => c.manajer === k));
  function bukaCabang(S, d, konsep, manajer) { if (cabangDi(S, d) || !pakaiWaktu(S, E.cabang.biaya[0])) return false; const c = { id: S.idBaru++, d, konsep, tingkat: 1, mutu: 50, manajer: null, bangun: 1, untung: 0, laku: 0, minta: 0, masalah: null }; S.cabang.push(c); S.prioritas.push(c.id); S.survei[d] = true; if (manajer) angkat(S, c.id, manajer); return true; }
  function angkat(S, id, k) { const c = S.cabang.find(c => c.id === id); if (!c || k && !S.manajer[k].punya) return false; const lain = k && S.cabang.find(o => o.manajer === k); if (lain === c) return true; if (lain) lain.manajer = c.manajer; c.manajer = k; return true; }
  function naikTingkat(S, id) { const c = S.cabang.find(c => c.id === id); if (!c || c.tingkat >= 3 || c.bangun || !bayar(S, E.cabang.biaya[c.tingkat])) return false; c.tingkat++; return true; }
  function tutupCabang(S, id) { if (S.cabang.length < 2) return false; const i = S.cabang.findIndex(c => c.id === id); S.uang += Math.round(E.cabang.biaya[0] * .4); S.cabang.splice(i, 1); S.prioritas = S.prioritas.filter(x => x !== id); return true; }
  function gantiKonsep(S, id, k) { const c = S.cabang.find(c => c.id === id); if (!c || c.konsep === k || c.bangun || !bayar(S, 15000000)) return false; c.konsep = k; c.mutu = Math.max(30, c.mutu - 10); return true; }
  function kunjungi(S, id) { const c = S.cabang.find(c => c.id === id); if (!c || c.bangun || c.dikunjungi || !pakaiWaktu(S)) return false; c.mutu = batas(c.mutu + 12, 0, 100); c.masalah = null; c.dikunjungi = true; const m = man(S, c); if (m) m.semangat = batas(m.semangat + 12, 0, 100); return true; }
  const surveiDistrik = (S, d) => !S.survei[d] && pakaiWaktu(S, E.survei) && (S.survei[d] = true), biayaRekrut = k => E.manajer[k].gaji * E.rekrut;
  function rekrut(S, k) { if (S.manajer[k].punya || !S.pelamar.includes(k) || !pakaiWaktu(S, biayaRekrut(k))) return false; S.manajer[k].punya = true; S.pelamar = S.pelamar.filter(x => x !== k); return true; }
  const nego = S => S.nego < E.nego.maks && pakaiWaktu(S) && (S.nego++, true), kampanye = (S, d) => { if (S.kampanye[d] || !seninDi(S, d) || !cabangDi(S, d) || !pakaiWaktu(S, E.senin.kampanye.biaya)) return false; S.kampanye[d] = E.senin.kampanye.lama; const s = seninDi(S, d); s.kuat = Math.max(20, s.kuat - E.senin.kampanye.lemah); return true; };
  function naikGaji(S, k) { const m = S.manajer[k]; m.gaji *= E.semangat.naikGaji; m.semangat = batas(m.semangat + E.semangat.bonus, 0, 100); return true; }
  const beliUpgrade = (S, k) => { const h = E.upgrade[k].harga[tingkat(S, k)]; if (!h || !bayar(S, h)) return false; S.up[k] = tingkat(S, k) + 1; if (k === 'kantor') S.waktu++; return true; };
  const pinjam = S => S.hutang < E.pinjaman.maks && ((S.hutang += E.pinjaman.jumlah), (S.uang += E.pinjaman.jumlah), true), lunasi = S => { const n = Math.min(S.hutang, E.pinjaman.jumlah); return n > 0 && bayar(S, n) && ((S.hutang -= n), true); };
  function geser(S, id, arah) { const p = S.prioritas, i = p.indexOf(id), j = i + arah; if (j < 0 || j >= p.length) return false; [p[i], p[j]] = [p[j], p[i]]; return true; }
  const ukuran = { uang: S => S.uang - S.hutang, merek: S => S.merek, cabang: S => S.cabang.filter(c => !c.bangun).length, dapur: S => tingkat(S, 'dapur'), mutu: S => S.cabang.filter(c => !c.bangun && c.mutu >= 65).length, usir: S => S.usir };
  const kemajuan = S => { const m = E.misi[S.misi - 1]; return [Math.min(m.target, (ukuran[m.ukur] || (S => S.stat[m.ukur]))(S)), m.target]; };
  function selesaikanMisi(S) { const a = []; while (S.misi < E.misi.length && kemajuan(S)[0] >= kemajuan(S)[1]) { const m = E.misi[S.misi - 1]; S.uang += m.hadiah; a.push(m); S.misi++; } return a; }

  // ---------- satu minggu ----------
  class Minggu {
    constructor(S, rng = Math.random) {
      Object.assign(this, { S, rng, lama: E.lamaHari * 7, t: 0, hariKe: 0, acara: [], selesai: false, tutupCepat: false, tawaran: null, f: {}, lain: 0, awal: S.uang, merekAwal: S.merek }); this.faktor = Object.fromEntries(S.cabang.map(c => [c.id, 1 + (rng() * 2 - 1) * E.acak]));
      this.jumlah = Object.fromEntries(S.cabang.map(c => [c.id, { minta: 0, laku: 0, omzet: 0, bahan: 0, upah: 0, sewa: 0, kirim: 0, gaji: 0, untung: 0, kurang: 0 }])); this.waktuKejadian = S.minggu > 1 && rng() < E.peluangKejadian ? 1 + (rng() * 4 | 0) : -1; this.catat = { laku: 0, omzet: 0 };
    }
    get buka() { return this.hariKe < 7; } lapor(k, d = {}) { this.acara.push({ k, ...d }); }
    langkah(dt) {
      if (this.selesai || this.tawaran) return; this.t += dt; if (this.tutupCepat) this.t = this.lama;
      while (this.hariKe < 7 && this.t >= (this.hariKe + 1) * E.lamaHari - 1e-9) { if (this.waktuKejadian === this.hariKe) { this.waktuKejadian = -1; this.mulaiKejadian(); return; } this.satuHari(); }
      if (this.hariKe >= 7) { this.selesai = true; this.lapor('tutup'); }
    }
    satuHari() {
      const { S } = this, p = perkiraan(S, this.faktor, this.f), b = HARI[this.hariKe] / 7;
      for (const c of S.cabang) { const h = p.cabang[c.id], j = this.jumlah[c.id]; if (!j) continue; for (const k in j) j[k] += h[k] * (['upah', 'sewa', 'gaji'].includes(k) ? 1 / 7 : k === 'untung' ? 0 : b); const u = Math.round(h.omzet * b); S.uang += Math.round((h.omzet - h.bahan - h.kirim) * b); this.catat.laku += h.laku * b; this.catat.omzet += u; if (u) this.lapor('jual', { c, uang: u, penuh: h.minta > h.laku * 1.08 }); }
      this.hariKe++; this.lapor('hari', { ke: this.hariKe });
    }
    kejadian() { const e = E.kejadian[this.tawaran], c = this.sasaran; return { ...e, cerita: e.cerita.replace('{cabang}', `cabang ${E.distrik[c.d].nama}`).replace('{distrik}', E.distrik[c.d].nama).replace('{manajer}', c.manajer ? E.manajer[c.manajer].nama : 'manajermu') }; }
    mulaiKejadian() { const { S, rng } = this, buka = S.cabang.filter(c => !c.bangun), k = acakBobot(rng, petakan(E.kejadian, k => k === S.kejadianLalu || k === 'tawaran' && (S.misi < 3 || !buka.some(c => c.manajer)) || k === 'mogok' && buka.length < 2 ? 0 : 1)); const calon = k === 'tawaran' ? buka.filter(c => c.manajer) : buka; this.sasaran = calon[rng() * calon.length | 0]; this.tawaran = S.kejadianLalu = k; this.lapor('tawaran', { id: k }); }
    harga(q) { return (q.uang || 0) + (q.perCabang || 0) * this.S.cabang.length; }
    bolehPilih(i) { const h = this.harga(E.kejadian[this.tawaran].pilih[i]); return h >= 0 || this.S.uang + h >= 0; } // pilihan gratis selalu tersedia, juga saat uang minus
    pilih(i) {
      if (!this.tawaran || !this.bolehPilih(i)) return null; const { S, rng } = this, q = E.kejadian[this.tawaran].pilih[i], c = this.sasaran, u = this.harga(q); this.tawaran = null; S.uang += u; this.lain += u; let ok = true;
      if (q.pasok) this.f.pasok = q.pasok; if (q.bahan) this.f.bahan = q.bahan; if (q.ramai) this.faktor[c.id] *= q.ramai; if (q.merek) S.merek = batas(S.merek + q.merek, 0, 100); if (q.semangatSemua) for (const m of Object.values(S.manajer)) if (m.punya) m.semangat = batas(m.semangat + q.semangatSemua, 0, 100);
      if (q.liputan) { ok = c.mutu >= 62; S.merek = batas(S.merek + (ok ? 5 : -5), 0, 100); } const m = man(S, c); if (q.semangat && m) m.semangat = batas(m.semangat + q.semangat, 0, 100); if (q.setia && m) { ok = rng() < m.semangat / 100; if (!ok) this.keluar(c.manajer); } this.satuHari(); return ok ? q.hasil : q.gagal;
    }
    keluar(k) { const { S } = this, c = S.cabang.find(c => c.manajer === k); if (c) c.manajer = null; Object.assign(S.manajer[k], { punya: false, semangat: E.semangat.awal }); }
    tutupBuku() {
      const { S, rng } = this, p = perkiraan(S), baris = [], kabar = []; let laku = 0, omzet = 0, tetap = 0;
      for (const c of S.cabang) {
        const j = this.jumlah[c.id]; if (!j) continue; for (const k in j) j[k] = Math.round(j[k]); j.untung = j.omzet - j.bahan - j.upah - j.sewa - j.kirim - j.gaji; tetap += j.upah + j.sewa + j.gaji; Object.assign(c, { untung: j.untung, laku: j.laku, minta: j.minta }); laku += j.laku; omzet += j.omzet;
        const m = man(S, c); if (!c.bangun) {
          const penuh = j.laku / Math.max(1, kapasitas(S, c)); if (c.masalah) c.mutu += E.masalah.mutu * (m && m.mutu >= 4 ? .5 : 1); c.mutu = batas(c.mutu + (sasaranMutu(S, c) - c.mutu) * .22 - (penuh > .97 ? 4 : 0), 5, 100);
          if (m) { m.semangat = batas(m.semangat + (penuh > .97 ? E.semangat.sibuk : E.semangat.sepi) - 1, 0, 100); m.ilmu += S.up.sekolah ? 2 : 1; if (m.ilmu >= E.belajar) { m.ilmu = 0; const a = ['mutu', 'gesit', 'hemat', 'gaul'].filter(x => m[x] < 5); if (a.length) { const x = a[rng() * a.length | 0]; m[x]++; m.level++; kabar.push(['i-tim', `${E.manajer[c.manajer].nama} belajar dari pengalaman. Keahlian ${{ mutu: 'mutu', gesit: 'gesit', hemat: 'hemat', gaul: 'gaul' }[x]}nya naik.`]); } } }
          if (c.masalah && m && rng() < m.mutu * .08) c.masalah = null; else if (!c.masalah && !c.dikunjungi && rng() < E.masalah.peluang * (m ? 1.3 - m.mutu * .13 : 1.6)) c.masalah = E.masalah.daftar[rng() * E.masalah.daftar.length | 0];
        } else if (--c.bangun === 0) { c.mutu = m ? 45 + m.mutu * 3 : 40; kabar.push([E.konsep[c.konsep].gambar, `Cabang ${E.distrik[c.d].nama} siap dibuka minggu depan.`]); } c.dikunjungi = false;
      }
      const nganggur = Math.round(p.nganggur), iklan = E.iklan[S.iklan].biaya, bunga = p.bunga; S.uang -= tetap + nganggur + iklan + bunga;
      for (const k of Object.keys(S.manajer)) { const m = S.manajer[k]; if (m.punya && !S.cabang.some(c => c.manajer === k)) m.semangat = batas(m.semangat - 3, 0, 100); if (m.punya && m.semangat < E.semangat.mundur && rng() < .5) { kabar.push(['w-' + k, `${E.manajer[k].nama} mengundurkan diri karena kehilangan semangat.`]); this.keluar(k); } }
      const buka = S.cabang.filter(c => !c.bangun), rata = buka.reduce((a, c) => a + c.mutu, 0) / Math.max(1, buka.length); S.merek = batas(S.merek + (rata - 52) * .06 * (1 - S.merek / 130) + E.iklan[S.iklan].merek + Math.min(1.2, buka.length * .15) - .6 - S.merek * .012 - (S.minggu > 3 ? S.senin.length * E.senin.tekan : 0), 0, 100); S.rating = 2.5 + rata / 40;
      // gerakan Kopi Senin
      for (const s of [...S.senin]) { const c = cabangDi(S, s.d); if (s.serang > 0) s.serang--; if (c && !c.bangun) { const b = bagian(S, c); s.kalah = b >= E.senin.usir ? s.kalah + 1 : 0; if (s.kalah >= E.senin.minggu) { S.senin.splice(S.senin.indexOf(s), 1); S.usir++; kabar.push(['p-senin', `Si Senin menutup cabangnya di ${E.distrik[s.d].nama}!`]); continue; } if (s.serang && man(S, c)) man(S, c).semangat = batas(man(S, c).semangat - E.senin.bujuk, 0, 100); if (!s.serang && rng() < E.senin.peluangSerang + E.senin.tambahSerang * S.senin.length) { s.serang = E.senin.lamaSerang; kabar.push(['w-senin', `Si Senin memberi diskon besar di ${E.distrik[s.d].nama}.`]); } } s.kuat = batas(s.kuat + (S.kampanye[s.d] ? 0 : E.senin.tumbuh * (c && bagian(S, c) > .55 ? .4 : 1)), 0, 125); }
      if (S.minggu >= E.senin.mulai && (S.minggu - E.senin.mulai) % E.senin.jeda === 0 && S.senin.length < E.senin.maks) { const d = acakBobot(rng, Object.fromEntries(DIS.filter(d => !seninDi(S, d)).map(d => [d, (Object.values(E.distrik[d].orang).reduce((a, b) => a + b) / 1000) ** 2 * (cabangDi(S, d) ? 1.5 + Math.max(0, cabangDi(S, d).untung) / 1e7 : 1)]))); if (d) { S.senin.push({ d, kuat: E.senin.kuat + S.minggu * .8, kalah: 0, serang: 0 }); kabar.push(['p-senin', `Si Senin membuka cabang di ${E.distrik[d].nama}.`]); } }
      for (const d in S.kampanye) if (--S.kampanye[d] <= 0) delete S.kampanye[d]; for (const d of DIS) if (E.distrik[d].tumbuh) S.tumbuh[d] = Math.min(E.distrik[d].batas, (S.tumbuh[d] || 1) * (1 + E.distrik[d].tumbuh));
      S.stat.minggu++; S.stat.untung = Math.max(S.stat.untung, S.cabang.filter(c => c.untung > 0).length); const untung = Object.values(this.jumlah).reduce((a, j) => a + j.untung, 0) - nganggur - iklan - bunga + this.lain; if (S.uang < 0) { S.telat++; if (S.telat >= 2) S.bangkrut = true; } else S.telat = 0;
      S.total.orang += laku; S.total.omzet += omzet; S.riwayat.push({ minggu: S.minggu, untung }); const L = { babak: 4, minggu: S.minggu, cabang: S.cabang.filter(c => this.jumlah[c.id]).map(c => ({ ...c, ...this.jumlah[c.id] })), laku, omzet, untung, nganggur, iklan, bunga, lain: this.lain, merekAwal: this.merekAwal, merekAkhir: S.merek, kabar, perlu: p.perlu, pasokan: pasokan(S), telat: S.uang < 0 };
      S.minggu++; S.waktu = waktuPenuh(S); const calon = Object.keys(S.manajer).filter(k => !S.manajer[k].punya); S.pelamar = []; while (S.pelamar.length < Math.min(2, calon.length)) S.pelamar.push(calon.splice(rng() * calon.length | 0, 1)[0]); return L;
    }
  }
  return { E, SEG, DIS, mulai, Minggu, terbuka, tingkat, waktuPenuh, jauh, sebelah, cabangDi, seninDi, pasokan, sasaranMutu, kapasitas, peminat, kanibal, daya, bagian, permintaan, biayaBahan, gajiManajer, hitung, perkiraan, manajerBebas, bukaCabang, angkat, naikTingkat, tutupCabang, gantiKonsep, kunjungi, surveiDistrik, biayaRekrut, rekrut, nego, kampanye, naikGaji, beliUpgrade, pinjam, lunasi, geser, kemajuan, selesaikanMisi };
})();
if (typeof module !== 'undefined') module.exports = K4;
