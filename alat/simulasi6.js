// Pemain otomatis menamatkan Babak 6 berkali-kali: node alat/simulasi6.js
const K = require('../mesin6.js'), { E, DIV } = K;
const acak = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function atur(S, g) {
  if (S.misi >= 2 && !S.bursa) K.perdana(S, g.perdana || 35);
  // direksi: pasangan terbaik untuk setiap divisi
  if (g.rekrut) for (const k of ['tupai', 'mimi', 'bimo', 'oyen', 'lala', 'berang']) { const n = Object.values(S.direktur).filter(d => d.punya).length; if (n < 7 && !S.direktur[k].punya && S.uang > E.direktur[k] + 8) { K.rekrut(S, k); break; } }
  const orang = Object.keys(S.direktur).filter(k => S.direktur[k].punya); if (g.cocok) { const isi = new Set(); for (const [d, k] of DIV.flatMap(d => orang.map(k => [d, k, K.kecocokan(S, d, k) + (S.div[d].kepala === k ? .6 : 0)])).sort((a, b) => b[2] - a[2])) { if (isi.has(d) || isi.has(k)) continue; isi.add(d); isi.add(k); if (S.div[d].kepala !== k) K.angkat(S, d, k); } } else for (const d of DIV) if (!S.div[d].kepala) { const k = orang.find(k => !DIV.some(x => S.div[x].kepala === k)); if (k) K.angkat(S, d, k); }
  S.karyawan = g.karyawan ?? (S.budaya < 55 ? 2 : S.budaya > 78 ? 0 : 1);
  for (const k of K.PT) if (S.pt[k].sakit && S.uang > K.biayaPerbaiki(k) + 6) K.perbaikiPT(S, k);
  if (g.akuisisi && K.terbuka(S, 'akuisisi')) for (const k of K.PT) { const p = S.pt[k]; if (p.punya || S.budaya < 45) continue; if (g.uji && !p.uji && S.uang > E.perusahaan[k].harga * 1.15 + 6) K.ujiPT(S, k); if (S.uang > K.hargaPT(S, k) + 10 && (!g.uji || p.uji && p.kali < 1.12)) { K.beliPT(S, k); break; } }
  if (g.senin && K.seninAktif(S)) { S.kampanye = S.kuat > 25; const q = K.suara(S); if (q.kita < 58 && S.saham.senin > 1 && S.uang > K.biayaBlok(S) + 8) K.beliBlok(S); }
  // dana pengembangan: naikkan divisi yang paling menguntungkan selama laba masih memenuhi janji
  if (g.dana !== undefined) for (const d of DIV) S.div[d].dana = g.dana; else { for (const d of DIV) S.div[d].dana = 0; const nilai = d => { const v = S.div[d], a = v.dana; v.dana = 1; const x = K.pertumbuhan(S, d) * K.perkiraan(S).div[d].margin / K.biayaDana(S, d, 1); v.dana = a; return x; }, urut = DIV.map(d => [d, nilai(d)]).filter(x => x[1] > .1).sort((a, b) => b[1] - a[1]); const batasLaba = S.bursa ? K.sasaranJanji(S, 'hati') * 1.12 : 1; for (let n = 1; n <= 3; n++) for (const [d] of urut) { S.div[d].dana = n; if (K.perkiraan(S).laba < batasLaba || K.perkiraan(S).dana > S.uang + 4) S.div[d].dana = n - 1; } }
  while (S.uang + Math.min(0, K.perkiraan(S).laba) < 2 && K.pinjam(S)); // pinjam sebelum uang habis
  const p = K.perkiraan(S); S.janji = g.janji || (p.laba > K.sasaranJanji(S, 'berani') * 1.12 ? 'berani' : p.laba > K.sasaranJanji(S, 'sedang') * 1.1 ? 'sedang' : 'hati');
  S.dividen = g.dividen ?? (S.percaya < 60 || S.misi === 5 ? 2 : S.percaya < 75 ? 1 : 0); if (g.saham) K.terbitkan(S); if (g.utang) while (K.pinjam(S));
  if (K.bolehSenin(S)) { const h = K.hargaSenin(S); if (S.uang < h && !g.hematAkhir) { let sisa = h - S.uang; const bisa = Math.max(0, S.nilai * .4 - S.hutang); if (bisa > sisa) while (S.uang < h && K.pinjam(S)); } K.ambilSenin(S); }
}
function tamatkan(g, seed, lihat) {
  const rng = acak(seed), S = K.mulai(null, rng); while (S.triwulan < 60) {
    if (!g.pasif) atur(S, g); if (S.menang) return { m: S.triwulan, b: 0, v: S.nilai }; const h = new K.Triwulan(S, rng); let j = 0; while (!h.selesai && j++ < 999) { h.langkah(.5); h.acara.length = 0; if (h.tawaran) h.pilih(!g.pasif && h.bolehPilih(0) && S.uang > h.harga(E.kejadian[h.tawaran].pilih[0]) * 2 ? 0 : 1); } const L = h.tutupBuku();
    if (lihat) { const q = K.suara(S); console.log(` t${L.triwulan} ${S.ekonomi} ${DIV.map(d => `${d[0]}${S.div[d].skala | 0}/${S.div[d].mutu | 0}/${S.div[d].dana}`).join(' ')} laba ${L.laba.toFixed(1)} uang ${S.uang | 0} nilai ${S.nilai | 0} percaya ${S.percaya | 0} budaya ${S.budaya | 0} saham ${S.saham.bubu | 0}/${S.saham.publik | 0}/${S.saham.senin | 0} suara ${q.kita | 0} kuat ${S.kuat | 0} ${L.janji ? L.janji.tepat ? 'tepat' : 'MELESET' : ''} misi ${S.misi}`); }
    if (S.bangkrut) return { m: 99, b: 1, v: S.nilai, a: S.alasan }; K.selesaikanMisi(S);
  } return { m: 60, b: 0, v: S.nilai };
}
const P = { rekrut: true, cocok: true, akuisisi: true, uji: true, senin: true }, GAYA = { 'pintar': P, 'abaikan Senin': { ...P, senin: false }, 'tanpa uji tuntas': { ...P, uji: false }, 'pimpinan asal': { ...P, cocok: false, rekrut: false }, 'dana kecil terus': { ...P, dana: 1 }, 'dana besar terus': { ...P, dana: 3 }, 'janji berani terus': { ...P, janji: 'berani' }, 'jual saham terus': { ...P, saham: true, senin: false }, 'utang terus': { ...P, utang: true }, 'karyawan diabaikan': { ...P, karyawan: 0 }, 'tanpa dividen': { ...P, dividen: 0 }, 'pasif': { pasif: true } }, N = 24;
if (process.argv[2]) { const n = process.argv[2], h = Array.from({ length: N }, (_, i) => tamatkan(GAYA[n], i + 1)), u = h.map(x => x.m).sort((a, b) => a - b); console.log(n.padEnd(20), 'tamat triwulan: tengah', u[N / 2], '| cepat', u[2], '| lama', u[N - 3], '| kalah', Math.round(h.filter(x => x.b).length / N * 100) + '%', '| nilai', Math.round(h.reduce((a, x) => a + x.v, 0) / N), [...new Set(h.map(x => x.a).filter(Boolean))].join()); }
else { const { execFile } = require('child_process'); Promise.all(Object.keys(GAYA).map(n => new Promise(ok => execFile(process.execPath, [__filename, n], { timeout: 50000 }, (e, o) => ok(e ? `${n}: GAGAL ${e.killed ? 'terlalu lama' : e.message.slice(0, 400)}\n` : o))))).then(o => { console.log(o.join('')); tamatkan(P, 7, true); }); }
