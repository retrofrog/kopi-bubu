// Pemain otomatis menamatkan Babak 1 berkali-kali untuk mengecek keseimbangan ekonomi.
// node alat/simulasi.js
const M = require('../mesin.js'), { D } = M;
const acak = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const nilai = S => M.perkiraan(S).untung + (M.ramahTim(S) * 4000 + S.mutu * 9000) * (S.rating < 4.4 ? 1 : .4); // rating juga berharga untuk hari berikutnya
function susun(S, g) { // lokasi dan tim dengan nilai tertinggi
  const lok = g.pindah && S.misi === 5 && M.terbuka(S, 'lawan') && M.lokasiBuka(S, S.lawan.lokasi) ? [S.lawan.lokasi] : g.pindah ? Object.keys(D.lokasi).filter(k => M.lokasiBuka(S, k)) : [S.lokasi], n = Object.keys(S.tim), pilihan = [[]];
  if (g.tim && M.terbuka(S, 'tim')) for (let i = 0; i < n.length; i++) { pilihan.push([n[i]]); if (S.up.meja) for (let j = i + 1; j < n.length; j++) pilihan.push([n[i], n[j]]); }
  let u = -1e9, terbaik;
  for (const l of lok) for (const t of pilihan) { S.lokasi = l; for (const k of n) S.tim[k].masuk = t.includes(k); const x = nilai(S); if (x > u) { u = x; terbaik = [l, t]; } }
  S.lokasi = terbaik[0]; for (const k of n) S.tim[k].masuk = terbaik[1].includes(k); return u;
}
function kelola(S, g) {
  if (g.rawat && M.terbuka(S, 'alat') && S.kondisi < 55) M.servis(S);
  if (g.latih && M.terbuka(S, 'latih') && S.uang > M.tagihan(S) + 250000) { M.latih(S, 'dudu', 'cepat') || M.latih(S, 'melati', 'cepat'); }
  if (g.biji && M.terbuka(S, 'biji')) S.biji = S.rating < 4.45 ? 'premium' : 'standar'; else if (g.bijiTetap && M.terbuka(S, 'biji')) S.biji = g.bijiTetap;
  if (g.hargaPas) { let u = -1e9, f0 = 1; const atur = f => { for (const m in S.harga) S.harga[m] = Math.round(D.menu[m].wajar * f / 500) * 500; }; for (const f of [.9, 1, 1.1, 1.2, 1.3]) { atur(f); const x = susun(S, g); if (x > u) { u = x; f0 = f; } } atur(f0); }
  susun(S, g);
  if (g.promo && M.terbuka(S, 'promo') && S.uang > 250000) { const p = M.perkiraan(S); if (p.sanggup > p.pembeli * 1.2) M.beliPromo(S, 'iklan'); }
  const p = M.perkiraan(S), f = Math.min(1, p.sanggup / p.pembeli) * 1.1, cadang = g.simpan && S.pasar.kopi < .85 ? 1.8 : 1; // menimbun kopi saat murah
  for (const b of ['kopi', 'susu', 'es']) { const k = Math.ceil(p.bahan[b] * f * (b === 'kopi' ? cadang : 1) - S.stok[b]); if (k > 0) M.beliBahan(S, b, k); }
}
function tamatkan(g, seed, lihat) {
  const rng = acak(seed), S = M.gameBaru(); let pinjam = 0;
  while (S.hari < 60) {
    if (g.harga) for (const m in S.harga) S.harga[m] = Math.round(D.menu[m].wajar * g.harga / 500) * 500;
    if (M.perluPinjaman(S)) { M.pinjam(S); pinjam++; }
    kelola(S, g);
    const h = new M.Hari(S, rng); while (!h.selesai) { h.langkah(.05); h.acara.length = 0; if (h.tawaran) h.pilih(g.asal || !h.bolehPilih(0) ? 1 : 0); }
    const L = h.tutupBuku();
    if (lihat) console.log(`  ${String(L.hari).padStart(2)} ${L.nama.padEnd(6)} ${L.cuaca} ${L.lokasi.padEnd(7)} [${L.kerja}] laku ${L.gelas} pergi ${L.pergi} mahal ${L.mahal} habis ${L.habis} penuh ${L.penuh} untung ${L.untung} uang ${S.uang} rating ${S.rating.toFixed(2)}`);
    if (S.bangkrut) return { hari: 99, pinjam, rating: S.rating, bangkrut: 1 };
    if (S.uang >= D.target && S.misi >= D.misi.length) break;
    M.selesaikanMisi(S); if (g.alat && M.terbuka(S, 'alat')) for (const k in D.upgrade) if (S.uang >= D.upgrade[k].harga + 90000 + (M.sisaHari(S) < 3 ? M.tagihan(S) : 0)) M.beliUpgrade(S, k);
    M.hariBaru(S, rng);
  }
  return { hari: S.hari, pinjam, rating: S.rating, bangkrut: 0 };
}
const PINTAR = { pindah: true, tim: true, alat: true, promo: true, hargaPas: true, rawat: true, latih: true, biji: true, simpan: true };
const GAYA = {
  'pintar': PINTAR,
  'tanpa atur harga': { ...PINTAR, hargaPas: false }, 'tanpa pindah lokasi': { ...PINTAR, pindah: false }, 'tanpa karyawan': { ...PINTAR, tim: false }, 'tanpa peralatan': { ...PINTAR, alat: false },
  'tanpa perawatan': { ...PINTAR, rawat: false }, 'biji hemat terus': { ...PINTAR, biji: false, bijiTetap: 'hemat' }, 'biji standar terus': { ...PINTAR, biji: false },
  'pasif': { asal: true },
};
const N = 40;
if (require.main === module && process.argv[2]) {
  const h = Array.from({ length: N }, (_, i) => tamatkan(GAYA[process.argv[2]], i + 1)), u = h.map(x => x.hari).sort((a, b) => a - b), rata = k => (h.reduce((a, x) => a + x[k], 0) / N).toFixed(2);
  console.log(process.argv[2].padEnd(21), 'hari tamat: tengah', u[N / 2], '| cepat', u[N / 10], '| lama', u[N * .9], '| bangkrut', Math.round(rata('bangkrut') * 100) + '%', '| rating', rata('rating'));
} else if (require.main === module) {
  const { execFile } = require('child_process');
  Promise.all(Object.keys(GAYA).map(n => new Promise((ok, gagal) => execFile(process.execPath, [__filename, n], (e, o) => e ? gagal(e) : ok(o)))))
    .then(o => { console.log(o.join('')); console.log('Contoh pemain pintar:'); tamatkan(PINTAR, 7, true); });
}
