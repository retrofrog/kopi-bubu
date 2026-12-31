// Pemain otomatis menamatkan Babak 3 berkali-kali: node alat/simulasi3.js
const K = require('../mesin3.js'), { E } = K;
const acak = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Rencana belanja perabot: ruang tenang di kiri bawah, sudut hangat di kanan bawah, keluarga di kanan
const RAPI = [['colokan', 2, 1], ['rak', 2, 3], ['kerja', 1, 2], ['lampu', 3, 3], ['kerja', 3, 2], ['main', 6, 2], ['rak', 0, 3], ['besar', 6, 1], ['besar', 6, 3], ['sofa', 4, 2], ['kerja', 0, 1], ['lampu', 4, 1]], ASAL = [['kecil', 0, 0], ['kecil', 2, 2], ['kecil', 6, 1], ['kecil', 7, 3], ['besar', 4, 2], ['kecil', 2, 0], ['kecil', 4, 0], ['besar', 6, 2], ['kecil', 0, 1], ['kecil', 2, 3]];
const longgar = (S, h) => S.uang > h + 900000 + (K.sisaHari(S) < 5 ? K.tagihan(S) * (1 - K.sisaHari(S) / 7) : 0);
function atur(S, g) {
  for (const [j, k, b] of g.denah || []) if (K.muat(S, j, k, b) && !S.denah.some(o => o.jenis === j && o.k === k && o.b === b) && longgar(S, E.perabot[j].harga)) K.taruh(S, j, k, b);
  if (g.ruang && S.up.ruang) for (const [j, k] of [['kerja', 1], ['rak', 2], ['kerja', 3], ['sofa', 4], ['besar', 6]]) if (K.muat(S, j, k, 4) && longgar(S, E.perabot[j].harga)) K.taruh(S, j, k, 4);
  if (g.menu) { for (const m of ['kue', 'latte', 'matcha', 'cokelat', 'pasta', 'jus']) { if (!S.resep[m] && longgar(S, K.MENU[m].resep + 300000)) K.beliResep(S, m); if (S.resep[m] && !S.menu.includes(m)) K.pilihMenu(S, m); } }
  if (g.harga) S.harga = g.harga; if (g.pemasok) S.pemasok = S.rating < 4.45 ? 'kebun' : 'agen'; if (g.antar) S.antar = K.perkiraan(S).sif.every(p => p.beban.bar / p.kap.bar < .75);
  if (g.acara && K.terbuka(S, 'acara')) { let u = -1e12; for (const k in E.acara) if (K.bisaAcara(S, k)) { S.acara = k; const x = K.perkiraan(S).untung + (k !== 'tanpa' && !S.stat.acara.includes(k) ? 3e5 : 0); if (x > u) { u = x; S._a = k; } } S.acara = S._a; }
  if (g.jadwal) K.susunOtomatis(S);
}
function tamatkan(g, seed, lihat) {
  const rng = acak(seed), S = K.mulai(null);
  while (S.hari < 80) {
    atur(S, g); if (!K.siap(S)) K.susunOtomatis(S); const h = new K.Hari(S, rng); while (!h.selesai) { h.langkah(.05); h.acara.length = 0; if (h.tawaran) h.pilih(h.bolehPilih(0) && !g.asal ? 0 : 1); } const L = h.tutupBuku(); K.selesaikanMisi(S);
    if (lihat) console.log(` ${L.hari} ${L.nama} rmb ${L.rombongan} antar ${L.antar} mahal ${L.mahal} penuh ${L.penuh} pergi ${L.pergi} habis ${L.habis} meja ${L.meja} cocok ${L.rataCocok} untung ${L.untung} uang ${S.uang} rating ${S.rating.toFixed(2)} misi ${S.misi} ${L.acara} pamor ${K.SEG.map(k => S.pamor[k] | 0).join('/')} sibuk ${L.macet.map(m => m[1] * 100 | 0).join('/')} mj ${L.penuhMeja * 100 | 0}`);
    if (S.bangkrut) return { hari: 99, bangkrut: 1, rating: S.rating }; if (S.uang >= E.target && S.misi >= E.misi.length) return { hari: S.hari, bangkrut: 0, rating: S.rating };
    if (g.alat && K.terbuka(S, 'usaha')) { const p = K.perkiraan(S), r = Object.fromEntries(K.BAG.map(b => [b, Math.max(...p.sif.map(s => s.beban[b] / s.kap[b]))])); for (const b of K.BAG.sort((x, y) => r[y] - r[x])) if (r[b] > .75) { const pos = 'pos' + b[0].toUpperCase() + b.slice(1), k = S.up[pos] ? b : pos, x = E.upgrade[k].harga[K.tingkat(S, k)]; if (x && longgar(S, x)) K.beliUpgrade(S, k); } if (longgar(S, 500000)) K.beliUpgrade(S, 'papan'); if (g.ruang && longgar(S, 3500000)) K.beliUpgrade(S, 'ruang'); for (const k of ['tupai', 'bimo', 'mimi']) if (longgar(S, 1200000)) K.rekrut(S, k); }
    K.hariBaru(S, rng);
  }
  return { hari: 80, bangkrut: 0, rating: S.rating };
}
const P = { denah: RAPI, ruang: true, menu: true, harga: 1.1, pemasok: true, acara: true, alat: true, jadwal: true, antar: true };
const GAYA = { 'pintar': P, 'denah asal': { ...P, denah: ASAL }, 'tanpa menata': { ...P, denah: null, ruang: false }, 'tanpa acara': { ...P, acara: false }, 'tanpa menu baru': { ...P, menu: false }, 'tanpa usaha': { ...P, alat: false }, 'tanpa pesan antar': { ...P, antar: false }, 'agen terus': { ...P, pemasok: false }, 'harga biasa': { ...P, harga: 1 }, 'pasif': { asal: true } }, N = 16;
if (process.argv[2]) { const h = Array.from({ length: N }, (_, i) => tamatkan(GAYA[process.argv[2]], i + 1)), u = h.map(x => x.hari).sort((a, b) => a - b); console.log(process.argv[2].padEnd(18), 'tamat: tengah', u[N / 2], '| cepat', u[1], '| lama', u[N - 2], '| bangkrut', Math.round(h.filter(x => x.bangkrut).length / N * 100) + '%', '| rating', (h.reduce((a, x) => a + x.rating, 0) / N).toFixed(2)); }
else { const { execFile } = require('child_process'); Promise.all(Object.keys(GAYA).map(n => new Promise((ok, no) => execFile(process.execPath, [__filename, n], (e, o) => e ? no(e) : ok(o))))).then(o => { console.log(o.join('')); tamatkan(P, 7, true); }); }
