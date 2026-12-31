// Memainkan Babak 6 lewat tombol di layar, dari tutorial sampai akhir cerita. Cara menjalankan sama dengan uji_main.js.
// Peringatan: simpanan permainan di browser itu akan ditimpa.
(() => {
  const q = s => document.querySelector(s), log = [], coba = s => { const e = q(s); if (!e || e.disabled) return false; e.click(); perbaruiTutor(); return true; }, wajib = s => { if (!coba(s)) log.push(`GAGAL t${S.triwulan} ` + s); }, buka = k => { if (tab !== k) wajib(`[data-aksi=tab][data-k=${k}]`); }, bukaV = d => { if (tab !== 'divisi' || pilihV !== d) wajib(`#lantai6 [data-k=${d}]`); };
  const jalan = () => { for (let i = 0; i < 3000 && hari; i++) { if (layar === 'kejadian') wajib(!q('[data-aksi=pilih][data-n="0"]').disabled && S.uang > hari.harga(E6.kejadian[hari.tawaran].pilih[0]) * 2 ? '[data-aksi=pilih][data-n="0"]' : '[data-aksi=pilih][data-n="1"]'); maju(.05); } };
  const tutup = () => { while (['laporan', 'misi', 'hasil'].includes(layar)) { if (layar === 'misi') log.push(`t${S.triwulan - 1}: ${q('.jendela h2').textContent}`); wajib('.jendela [data-aksi=besok]'); } };
  localStorage.removeItem('kopi-bubu'); S = null; hari = null; beres = []; layarJudul(); wajib('[data-aksi=pilihBabak]'); wajib('[data-aksi=babak6]');
  for (const x of ['[data-aksi=tutorLanjut]', '#lantai6 [data-k=digital]', '[data-aksi=angkat6][data-k=koko]', '[data-aksi=dana][data-k=digital][data-n="1"]', '[data-aksi=tutorLanjut]', '[data-aksi=tab][data-k=keuangan]', '[data-aksi=tutorLanjut]', '[data-aksi=buka]']) wajib(x);
  jalan(); const orang = () => Object.keys(S.direktur).filter(k => S.direktur[k].punya);
  for (let n = 0; n < 60 && layar !== 'tamat'; n++) {
    tutup(); if (S.bangkrut) break; if (!S.bursa && S.misi >= 2) { buka('keuangan'); wajib('[data-aksi=perdana][data-k="35"]'); tutup(); }
    const baru = orang().length < 7 && ['tupai', 'mimi', 'bimo', 'oyen', 'lala', 'berang'].find(k => !S.direktur[k].punya && S.uang > E6.direktur[k] + 8); if (baru) { buka('direksi'); wajib(`[data-aksi=rekrut6][data-k=${baru}]`); }
    const isi = new Set(); for (const [d, k] of K6.DIV.flatMap(d => orang().map(k => [d, k, K6.kecocokan(S, d, k) + (S.div[d].kepala === k ? .6 : 0)])).sort((a, b) => b[2] - a[2])) { if (isi.has(d) || isi.has(k)) continue; isi.add(d); isi.add(k); if (S.div[d].kepala !== k) { bukaV(d); wajib(`[data-aksi=angkat6][data-k=${k}]`); } }
    const kr = S.budaya < 55 ? 2 : S.budaya > 78 ? 0 : 1; if (kr !== S.karyawan) { buka('direksi'); wajib(`[data-aksi=karyawan][data-k="${kr}"]`); }
    if (K6.terbuka(S, 'akuisisi')) for (const k of K6.PT) { const p = S.pt[k]; if (p.punya || S.budaya < 45) continue; if (!p.uji && S.uang > E6.perusahaan[k].harga * 1.15 + 6) { buka('akuisisi'); wajib(`[data-aksi=ujiPT][data-k=${k}]`); } if (p.uji && S.uang > K6.hargaPT(S, k) + 10 && p.kali < 1.12) { buka('akuisisi'); wajib(`[data-aksi=beliPT][data-k=${k}]`); tutup(); break; } }
    if (K6.seninAktif(S)) { if (S.kampanye !== S.kuat > 25) { buka('pesaing'); wajib('[data-aksi=kampanye6]'); } if (K6.suara(S).kita < 58 && S.saham.senin > 1 && S.uang > K6.biayaBlok(S) + 8) { buka('pesaing'); wajib('[data-aksi=beliBlok]'); } }
    // dana: hitung rencana terbaik, lalu tekan tombolnya
    const asli = Object.fromEntries(K6.DIV.map(d => [d, S.div[d].dana])); for (const d of K6.DIV) S.div[d].dana = 0; const nilai = d => { const v = S.div[d]; v.dana = 1; const x = K6.pertumbuhan(S, d) * K6.perkiraan(S).div[d].margin / K6.biayaDana(S, d, 1); v.dana = 0; return x; }, urut = K6.DIV.map(d => [d, nilai(d)]).filter(x => x[1] > .1).sort((a, b) => b[1] - a[1]), batasL = S.bursa ? K6.sasaranJanji(S, 'hati') * 1.12 : 1;
    for (let i = 1; i <= 3; i++) for (const [d] of urut) { S.div[d].dana = i; if (K6.perkiraan(S).laba < batasL || K6.perkiraan(S).dana > S.uang + 4) S.div[d].dana = i - 1; } const mau = Object.fromEntries(K6.DIV.map(d => [d, S.div[d].dana])); for (const d of K6.DIV) S.div[d].dana = asli[d];
    for (const d of K6.DIV) while (S.div[d].dana !== mau[d]) { const a = S.div[d].dana; bukaV(d); wajib(`[data-aksi=dana][data-k=${d}][data-n="${mau[d] > a ? 1 : -1}"]`); if (S.div[d].dana === a) break; }
    const p = K6.perkiraan(S), j = p.laba > K6.sasaranJanji(S, 'berani') * 1.12 ? 'berani' : p.laba > K6.sasaranJanji(S, 'sedang') * 1.1 ? 'sedang' : 'hati', dv = S.percaya < 60 || S.misi === 4 ? 2 : S.percaya < 75 ? 1 : 0; if (j !== S.janji) { buka('keuangan'); wajib(`[data-aksi=janji][data-k=${j}]`); } if (S.bursa && dv !== S.dividen) { buka('keuangan'); wajib(`[data-aksi=dividen][data-k="${dv}"]`); }
    if (S.uang + Math.min(0, p.laba) < 2) { buka('keuangan'); while (S.uang + Math.min(0, p.laba) < 2 && coba('[data-aksi=pinjam]')); }
    if (K6.bolehSenin(S)) { const h = K6.hargaSenin(S); if (S.uang < h && S.nilai * .4 - S.hutang > h - S.uang) { buka('keuangan'); while (S.uang < h && coba('[data-aksi=pinjam]')); } if (S.uang >= h) { buka('pesaing'); wajib('[data-aksi=ambilSenin]'); break; } }
    wajib('[data-aksi=buka]'); jalan();
  }
  return [...log, `akhir: ${layar}, triwulan ${S.triwulan}, nilai ${Math.round(S.nilai)} miliar, uang ${Math.round(S.uang)}, misi ${S.misi}, kalah ${S.bangkrut} ${S.alasan}`].join('\n');
})();
