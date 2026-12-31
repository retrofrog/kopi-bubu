// Pemain otomatis menamatkan Babak 2 berkali-kali: node alat/simulasi2.js
const K = require('../mesin2.js'), { E } = K;
const acak = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const nilai = (S, p = K.perkiraan(S)) => p.untung + (S.rating < 4.5 ? 14000 * [0, 1].reduce((a, i) => a + (S.jadwal[K.SIF[i]].kasir ? K.ramah(S, S.jadwal[K.SIF[i]].kasir) : 0), 0) : 0) - p.sif.reduce((a, s) => a + K.BAG.reduce((x, b) => x + Math.max(0, s.beban[b] - s.kap[b] * .85) * 3000, 0), 0);
function atur(S, g) {
  const orang = Object.keys(S.orang).filter(k => K.siap(S, k));
  if (g.jadwal) for (let ulang = 0; ulang < 2; ulang++) for (const s of K.SIF) for (const b of K.BAG) { // perbaiki satu tempat pada satu waktu
    let u = -1e12, pilih; const lama = { ...S.jadwal[s] };
    for (const k of [...orang.filter(k => k === 'bubu' || S.orang[k].tenaga >= 45), ...(b === 'dapur' ? [null] : [])]) { S.jadwal[s] = { ...lama }; K.pasang(S, s, b, k); if (!S.jadwal[s].kasir || !S.jadwal[s].bar) continue; const x = nilai(S); if (x > u) { u = x; pilih = { ...S.jadwal[s] }; } }
    S.jadwal[s] = pilih || lama;
  } else for (const s of K.SIF) { for (const b of ['kasir', 'bar']) if (!S.jadwal[s][b]) K.pasang(S, s, b, orang.find(k => !Object.values(S.jadwal[s]).includes(k))); }
  if (g.menu) { for (const m of ['roti', 'kue', 'matcha', 'cokelat']) if (!S.resep[m] && S.misi > 2 && S.uang > E.menu[m].resep + 700000) K.beliResep(S, m); }
  if (g.menu) for (const m of ['roti', 'kue', 'matcha', 'cokelat']) if (S.resep[m] && !S.menu.includes(m)) { const a = nilai(S), lama = [...S.menu]; if (S.menu.length >= K.slot(S)) { const buang = S.menu.find(x => ['teh', 'hitam'].includes(x)); if (buang) K.pilihMenu(S, buang); } if (!K.pilihMenu(S, m) || nilai(S) < a && m !== 'roti') S.menu = lama; }
  if (g.harga) { let u = -1e12, f0 = 1; for (const f of [.95, 1.05, 1.12, 1.2]) { for (const m in S.harga) S.harga[m] = Math.round(E.menu[m].wajar * f / 500) * 500; const x = nilai(S); if (x > u) { u = x; f0 = f; } } for (const m in S.harga) S.harga[m] = Math.round(E.menu[m].wajar * f0 / 500) * 500; }
  if (g.pemasok) S.pemasok = S.rating < 4.4 ? 'kebun' : 'agen'; if (g.cadangan) S.cadangan = g.cadangan;
  if (g.siasat && K.terbuka(S, 'siasat')) S.siasat = Object.keys(E.siasat).find(k => E.siasat[k].lawan === S.senin.siasat) || 'tanpa';
}
function tamatkan(g, seed, lihat) {
  const rng = acak(seed), S = K.mulai(null, g.lokasi || 'kampus');
  while (S.hari < 70) {
    atur(S, g); const h = new K.Hari(S, rng); while (!h.selesai) { h.langkah(.05); h.acara.length = 0; if (h.tawaran) h.pilih(h.bolehPilih(0) && !g.asal ? 0 : h.bolehPilih(1) ? 1 : 0); }
    const L = h.tutupBuku(); K.selesaikanMisi(S);
    if (lihat) console.log(`  ${L.hari} ${L.nama} datang ${L.pembeli} makan ${L.makanan} mahal ${L.mahal} penuh ${L.penuh} pergi ${L.pergi} habis ${L.habis} kursi ${L.kursi} untung ${L.untung} buang ${L.buang} uang ${S.uang} rating ${S.rating.toFixed(2)} misi ${S.misi} senin ${L.senin}${L.jaga ? '*' : ''} sibuk ${L.macet.map(m => (m[1] * 100 | 0)).join('/')}`);
    if (S.bangkrut) return { hari: 99, bangkrut: 1, rating: S.rating }; if (S.uang >= E.target && S.misi >= E.misi.length) return { hari: S.hari, bangkrut: 0, rating: S.rating };
    if (g.alat && K.terbuka(S, 'kios')) for (const k of ['kasir', 'bar', 'papan', 'dapur', 'kursi', 'tanaman', 'kipas', 'musik', 'wifi', 'kursi', 'bar', 'dapur', 'kursi']) { const x = E.upgrade[k].harga[K.tingkat(S, k)]; if (x && S.uang > x + 500000 + (K.sisaHari(S) < 5 ? K.tagihan(S) * (1 - K.sisaHari(S) / 7) : 0)) K.beliUpgrade(S, k); }
    if (g.rekrut && K.terbuka(S, 'tim')) for (const k of ['oyen', 'lala', 'koko']) if (S.uang > 1300000) K.rekrut(S, k);
    K.hariBaru(S, rng);
  }
  return { hari: 70, bangkrut: 0, rating: S.rating };
}
const P = { jadwal: true, menu: true, harga: true, pemasok: true, siasat: true, alat: true, rekrut: true, cadangan: 1.15 };
const GAYA = { 'kampus': P, 'kantor': { ...P, lokasi: 'kantor' }, 'taman': { ...P, lokasi: 'taman' }, 'tanpa jadwal': { ...P, jadwal: false }, 'tanpa menu baru': { ...P, menu: false }, 'tanpa harga': { ...P, harga: false }, 'tanpa siasat': { ...P, siasat: false }, 'tanpa alat': { ...P, alat: false }, 'agen terus': { ...P, pemasok: false }, 'pasif': { asal: true } };
const N = 20;
if (process.argv[2]) { const h = Array.from({ length: N }, (_, i) => tamatkan(GAYA[process.argv[2]], i + 1)), u = h.map(x => x.hari).sort((a, b) => a - b); console.log(process.argv[2].padEnd(17), 'tamat: tengah', u[N / 2], '| cepat', u[N / 10], '| lama', u[N * .9], '| bangkrut', h.filter(x => x.bangkrut).length / N * 100 + '%', '| rating', (h.reduce((a, x) => a + x.rating, 0) / N).toFixed(2)); }
else { const { execFile } = require('child_process'); Promise.all(Object.keys(GAYA).map(n => new Promise((ok, no) => execFile(process.execPath, [__filename, n], (e, o) => e ? no(e) : ok(o))))).then(o => { console.log(o.join('')); tamatkan(P, 7, true); }); }
