// Memainkan Babak 2 lewat tombol di layar, dari tutorial sampai coffee shop. Cara menjalankan sama dengan uji_main.js, tetapi berkasnya uji_main2.js.
// Peringatan: simpanan permainan di browser itu akan ditimpa.
(() => {
  const q = s => document.querySelector(s), log = [], coba = s => { const e = q(s); if (!e || e.disabled) return false; e.click(); perbaruiTutor(); return true; }, wajib = s => { if (!coba(s)) log.push('GAGAL ' + s); };
  const jalan = () => { for (let i = 0; i < 9000 && hari; i++) { perbaruiTutor(); if (langkahTutor()) wajib('[data-aksi=tutorLanjut]'); if (layar === 'kejadian') wajib('[data-aksi=pilih]:not(:disabled)'); maju(.05); } perbaruiTutor(); };
  const buka = k => { if (K2.terbuka(S, k) && tab !== k) wajib(`[data-aksi=tab][data-k=${k}]`); }, nilai = () => { const p = K2.perkiraan(S); return p.untung - p.sif.reduce((a, s) => a + K2.BAG.reduce((x, b) => x + Math.max(0, s.beban[b] - s.kap[b] * .85) * 3000, 0), 0) + K2.SIF.reduce((a, s) => a + (S.jadwal[s].kasir ? K2.ramah(S, S.jadwal[s].kasir) * 14000 : 0), 0); };
  localStorage.removeItem('kopi-bubu'); S = null; hari = null; beres = []; layarJudul(); wajib('[data-aksi=pilihBabak]'); wajib('[data-aksi=babak2]'); wajib('[data-aksi=pilihKios][data-k=kantor]');
  for (const x of ['[data-aksi=tutorLanjut]', '[data-aksi=tutorLanjut]', '[data-aksi=slot][data-k=sore][data-n=bar]', '[data-aksi=pasang][data-k=dudu]', '[data-aksi=tab][data-k=menu]', '[data-aksi=tutorLanjut]', '[data-aksi=tutorLanjut]', '[data-aksi=buka]']) wajib(x);
  jalan();
  for (let n = 0; n < 70 && layar !== 'tamat'; n++) {
    while (layar === 'laporan' || layar === 'misi') { if (layar === 'misi') log.push(`h${S.hari - 1}: ${q('.jendela h2').textContent}`); wajib('.jendela [data-aksi=besok]'); if (langkahTutor()) wajib('[data-aksi=tutorLanjut]'); } if (S.bangkrut) break;
    if (q('[data-aksi=tamat2]')) { wajib('[data-aksi=tamat2]'); break; }
    if (K2.terbuka(S, 'kios')) { buka('kios'); for (const k of ['kasir', 'bar', 'papan', 'dapur', 'kursi', 'tanaman', 'kipas', 'musik', 'wifi']) { const h = E2.upgrade[k].harga[K2.tingkat(S, k)]; if (h && S.uang > h + 500000 + (K2.sisaHari(S) < 5 ? K2.tagihan(S) * (1 - K2.sisaHari(S) / 7) : 0)) wajib(`[data-aksi=upgrade2][data-k=${k}]`); } }
    if (K2.terbuka(S, 'tim')) for (const k of ['oyen', 'lala', 'koko']) if (!S.orang[k].punya && S.uang > 1300000) { buka('tim'); wajib(`[data-aksi=rekrut][data-k=${k}]`); }
    buka('menu'); if (!S.menu.includes('roti')) { if (S.menu.length >= K2.slot(S)) wajib('.kartu.harga[class] [data-aksi=menu2][data-k=teh]'); wajib('[data-aksi=menu2][data-k=roti]'); }
    for (const m of ['kue', 'matcha']) if (S.menu.length < K2.slot(S)) { if (!S.resep[m]) { if (S.uang > E2.menu[m].resep + 700000) wajib(`[data-aksi=resep][data-k=${m}]`); } else if (!S.menu.includes(m)) wajib(`[data-aksi=menu2][data-k=${m}]`); }
    for (const m of S.menu) for (let i = 0; i < 9 && S.harga[m] < E2.menu[m].wajar * 1.1; i++) wajib(`[data-aksi=harga][data-k=${m}][data-n="500"]`);
    buka('bahan'); const ps = S.rating < 4.35 ? 'kebun' : 'agen'; if (S.pemasok !== ps) wajib(`[data-aksi=pemasok][data-k=${ps}]`);
    if (K2.terbuka(S, 'siasat')) { buka('siasat'); const k = Object.keys(E2.siasat).find(k => E2.siasat[k].lawan === S.senin.siasat) || 'tanpa'; if (S.siasat !== k) wajib(`[data-aksi=siasat][data-k=${k}]`); }
    buka('jadwal'); for (const s of K2.SIF) for (const b of K2.BAG) { const asli = S.jadwal[s]; let u = -1e12, t = asli[b]; for (const k of orangKu().filter(k => K2.siap(S, k) && (k === 'bubu' || S.orang[k].tenaga >= 45))) { S.jadwal[s] = { ...asli }; K2.pasang(S, s, b, k); if (b === 'dapur' || S.jadwal[s].kasir && S.jadwal[s].bar || !asli[b]) { const x = nilai(); if (x > u) { u = x; t = k; } } } S.jadwal[s] = asli; if (t && t !== asli[b]) { wajib(`[data-aksi=slot][data-k=${s}][data-n=${b}]`); wajib(`[data-aksi=pasang][data-k=${t}]`); } }
    wajib('[data-aksi=buka]'); jalan();
  }
  return [...log, `akhir: ${layar}, hari ${S.hari}, uang ${S.uang}, rating ${S.rating.toFixed(2)}, misi ${S.misi}, bangkrut ${S.bangkrut}`].join('\n');
})();
