// Pemain otomatis menamatkan Babak 4 berkali-kali: node alat/simulasi4.js
const K = require('../mesin4.js'), { E } = K;
const acak = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function coba(S, d, konsep, manajer) { const T = JSON.parse(JSON.stringify(S)); T.uang = 1e12; T.waktu = 9; const a = K.perkiraan(T).untung; K.bukaCabang(T, d, konsep, manajer); Object.assign(T.cabang.at(-1), { bangun: 0, mutu: 62 }); return K.perkiraan(T).untung - a; }
function atur(S, g, rng) {
  const cadang = 12e6 + S.cabang.length * 4e6, p0 = K.perkiraan(S), sempit = g.pusat && p0.perlu > p0.pasokan * .85 && K.tingkat(S, 'dapur') < 4; // utamakan dapur sebelum menambah cabang
  if (g.kunjung) for (const c of [...S.cabang].sort((a, b) => (b.masalah ? 40 : 0) - b.mutu - ((a.masalah ? 40 : 0) - a.mutu))) if ((c.masalah || c.mutu < 60) && S.waktu > (S.uang > 80e6 ? 1 : 0)) K.kunjungi(S, c.id);
  if (g.pusat && K.terbuka(S, 'pusat')) { const p = K.perkiraan(S); if (p.perlu > p.pasokan * .92 && S.uang > E.upgrade.dapur.harga[K.tingkat(S, 'dapur')] + cadang) K.beliUpgrade(S, 'dapur'); if (S.misi === 3 && S.uang > 35e6 + cadang) S.up.dapur || K.beliUpgrade(S, 'dapur'); for (const k of ['kantor', 'sop', 'armada', 'aplikasi', 'sekolah']) if (!sempit && S.cabang.length > 2 && S.uang > (E.upgrade[k].harga[K.tingkat(S, k)] || 1e12) + cadang + 40e6) K.beliUpgrade(S, k); }
  if (g.rekrut && K.manajerBebas(S).length < 1 && S.waktu) { const k = S.pelamar.find(k => S.uang > K.biayaRekrut(k) + cadang); if (k) K.rekrut(S, k); }
  if (g.buka && !sempit && S.cabang.length < g.buka && S.waktu && S.uang > E.cabang.biaya[0] + cadang && !S.cabang.some(c => c.bangun)) {
    const bebas = K.manajerBebas(S); let u = -1e12, t; if (bebas.length || !g.rekrut) for (const d of K.DIS) if (!K.cabangDi(S, d)) for (const k in E.konsep) { const x = g.asal ? rng() : coba(S, d, k, bebas[0]); if (x > u) { u = x; t = [d, k]; } } if (t && (g.asal || u > 3e6)) K.bukaCabang(S, ...t, bebas[0]);
  }
  if (g.naik && !sempit) for (const c of S.cabang) if (!c.bangun && c.tingkat < 3 && c.minta > K.kapasitas(S, c) * 1.25 && S.uang > E.cabang.biaya[c.tingkat] + cadang) K.naikTingkat(S, c.id);
  if (g.senin && K.terbuka(S, 'pesaing')) for (const s of S.senin) { const c = K.cabangDi(S, s.d); if (c && !c.bangun && K.bagian(S, c) < .62 && S.uang > 30e6) K.kampanye(S, s.d); } if (g.senin && S.misi === 5 && !S.senin.some(s => K.cabangDi(S, s.d)) && !sempit && S.waktu && K.manajerBebas(S)[0] && S.uang > 70e6) { const s = S.senin[0]; if (s) K.bukaCabang(S, s.d, Object.keys(E.konsep).sort((a, b) => K.peminat(S, s.d, b) - K.peminat(S, s.d, a))[0], K.manajerBebas(S)[0]); }
  if (g.strategi) { S.bahan = S.cabang.length > 1 && S.uang > 30e6 ? 'premium' : 'standar'; S.iklan = S.uang > 150e6 ? 2 : S.uang > 50e6 ? 1 : 0; S.harga = 1.05; } if (g.kunjung) while (K.nego(S));
  if (g.tutup) for (const c of [...S.cabang]) { c._rugi = !c.bangun && c.untung < -2e6 ? (c._rugi || 0) + 1 : 0; if (c._rugi >= 4) K.tutupCabang(S, c.id); }
  for (const k in S.manajer) if (S.manajer[k].punya && S.manajer[k].semangat < 35 && !g.asal) K.naikGaji(S, k);
}
function tamatkan(g, seed, lihat) {
  const rng = acak(seed), S = K.mulai(null); while (S.minggu < 70) {
    atur(S, g, rng); const h = new K.Minggu(S, rng); while (!h.selesai) { h.langkah(.2); h.acara.length = 0; if (h.tawaran) h.pilih(h.bolehPilih(0) && !g.asal && S.uang > 20e6 ? 0 : 1); } const L = h.tutupBuku(); K.selesaikanMisi(S);
    if (lihat) console.log(` m${L.minggu} cab ${L.cabang.map(c => `${c.d}${c.tingkat}:${c.mutu | 0}/${(c.untung / 1e6).toFixed(0)}`).join(' ')} untung ${(L.untung / 1e6).toFixed(1)} uang ${(S.uang / 1e6).toFixed(0)} perlu ${L.perlu}/${L.pasokan} merek ${S.merek | 0} misi ${S.misi} senin ${S.senin.map(s => s.d)}`);
    if (S.bangkrut) return { m: 99, bangkrut: 1, n: S.cabang.length }; if (S.uang - S.hutang >= E.target && S.misi >= E.misi.length) return { m: S.minggu, bangkrut: 0, n: S.cabang.length };
  } return { m: 70, bangkrut: 0, n: S.cabang.length };
}
const P = { tutup: true, kunjung: true, pusat: true, rekrut: true, buka: 9, naik: true, senin: true, strategi: true };
const GAYA = { 'pintar': P, 'lokasi asal': { ...P, asal: true }, 'tanpa kunjungan': { ...P, kunjung: false }, 'tanpa dapur': { ...P, pusat: false }, 'tanpa rekrut': { ...P, rekrut: false }, 'hanya 3 cabang': { ...P, buka: 3 }, 'abaikan Senin': { ...P, senin: false }, 'tanpa strategi': { ...P, strategi: false }, 'tanpa naik tingkat': { ...P, naik: false }, 'pasif': { asal: true } }, N = 30;
if (process.argv[2]) { const n = process.argv[2], h = Array.from({ length: N }, (_, i) => tamatkan(GAYA[n], i + 1)), u = h.map(x => x.m).sort((a, b) => a - b); console.log(n.padEnd(19), 'tamat minggu: tengah', u[N / 2], '| cepat', u[2], '| lama', u[N - 3], '| bangkrut', Math.round(h.filter(x => x.bangkrut).length / N * 100) + '%', '| cabang', (h.reduce((a, x) => a + x.n, 0) / N).toFixed(1)); }
else { const { execFile } = require('child_process'); Promise.all(Object.keys(GAYA).map(n => new Promise((ok, no) => execFile(process.execPath, [__filename, n], { timeout: 40000 }, (e, o) => ok(e ? `${n}: GAGAL ${e.killed ? 'terlalu lama' : e.message}\n` : o))))).then(o => { console.log(o.join('')); tamatkan(P, 7, true); }); }
