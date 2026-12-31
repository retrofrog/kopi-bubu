// Memainkan Babak 3 lewat tombol di layar, dari tutorial sampai membuka cabang. Cara menjalankan sama dengan uji_main.js.
// Peringatan: simpanan permainan di browser itu akan ditimpa.
(() => {
  const q = s => document.querySelector(s), log = [], coba = s => { perbaruiPetak(); const e = q(s); if (!e || e.disabled) return false; e.click(); perbaruiPetak(); perbaruiTutor(); return true; }, wajib = s => { if (!coba(s)) log.push('GAGAL ' + s); };
  const jalan = () => { for (let i = 0; i < 12000 && hari; i++) { perbaruiTutor(); if (langkahTutor()) wajib('[data-aksi=tutorLanjut]'); if (layar === 'kejadian') wajib('[data-aksi=pilih]:not(:disabled)'); maju(.05); } }, buka = k => { if (K3.terbuka(S, k) && tab !== k) wajib(`[data-aksi=tab][data-k=${k}]`); };
  const longgar = h => S.uang > h + 900000 + (K3.sisaHari(S) < 5 ? K3.tagihan(S) * (1 - K3.sisaHari(S) / 7) : 0);
  const DENAH = [['rak', 2, 3], ['kerja', 1, 2], ['lampu', 3, 3], ['kerja', 3, 2], ['main', 6, 2], ['rak', 0, 3], ['besar', 6, 1], ['besar', 6, 3], ['sofa', 4, 2], ['kerja', 0, 1], ['lampu', 4, 1], ['kerja', 1, 4], ['rak', 2, 4], ['kerja', 3, 4], ['sofa', 4, 4], ['besar', 6, 4]];
  localStorage.removeItem('kopi-bubu'); S = null; hari = null; beres = []; layarJudul(); wajib('[data-aksi=pilihBabak]'); wajib('[data-aksi=babak3]');
  for (const x of ['[data-aksi=tutorLanjut]', '[data-aksi=tutorLanjut]', '[data-aksi=lihatSeg][data-k=kelinci]', '[data-aksi=ambilBarang][data-k=colokan]', '[data-aksi=petak][data-k="2"][data-n="1"]', '[data-aksi=tutorLanjut]', '[data-aksi=tab][data-k=tim]', '[data-aksi=otomatis]', '[data-aksi=buka]']) wajib(x);
  jalan();
  for (let n = 0; n < 80 && layar !== 'tamat'; n++) {
    while (layar === 'laporan' || layar === 'misi') { if (layar === 'misi') log.push(`h${S.hari - 1}: ${q('.jendela h2').textContent}`); wajib('.jendela [data-aksi=besok]'); } if (S.bangkrut) break; if (q('[data-aksi=tamat3]')) { wajib('[data-aksi=tamat3]'); break; }
    if (K3.terbuka(S, 'usaha')) { const p = K3.perkiraan(S); buka('usaha'); for (const b of K3.BAG) if (Math.max(...p.sif.map(s => s.beban[b] / s.kap[b])) > .75) { const pos = 'pos' + b[0].toUpperCase() + b.slice(1), k = S.up[pos] ? b : pos, h = E3.upgrade[k].harga[K3.tingkat(S, k)]; if (h && longgar(h)) wajib(`[data-aksi=upgrade3][data-k=${k}]`); } for (const [k, h] of [['papan', 500000], ['ruang', 3500000]]) if (!S.up[k] && longgar(h)) wajib(`[data-aksi=upgrade3][data-k=${k}]`); }
    buka('denah'); for (const [j, k, b] of DENAH) if (K3.muat(S, j, k, b) && !S.denah.some(o => o.jenis === j && o.k === k && o.b === b) && longgar(E3.perabot[j].harga)) { if (pilihBarang !== j) wajib(`[data-aksi=ambilBarang][data-k=${j}]`); wajib(`[data-aksi=petak][data-k="${k}"][data-n="${b}"]`); }
    buka('menu'); while (S.harga < 1.09) wajib('[data-aksi=harga3][data-n="0.05"]'); const ps = S.rating < 4.45 ? 'kebun' : 'agen'; if (S.pemasok !== ps) wajib(`[data-aksi=pemasok][data-k=${ps}]`);
    for (const m of ['kue', 'latte', 'matcha', 'cokelat', 'pasta', 'jus']) { if (!S.resep[m]) { if (longgar(K3.MENU[m].resep + 300000)) wajib(`[data-aksi=resep3][data-k=${m}]`); } else if (!S.menu.includes(m) && S.menu.length < K3.slot(S)) wajib(`[data-aksi=menu3][data-k=${m}]`); }
    if (K3.terbuka(S, 'acara')) { let u = -1e12, k0 = 'tanpa'; const asli = S.acara; for (const k in E3.acara) if (K3.bisaAcara(S, k)) { S.acara = k; const x = K3.perkiraan(S).untung + (k !== 'tanpa' && !S.stat.acara.includes(k) ? 3e5 : 0); if (x > u) { u = x; k0 = k; } } S.acara = asli; buka('acara'); if (S.acara !== k0) wajib(`[data-aksi=acara3][data-k=${k0}]`); }
    buka('tim'); for (const k of ['tupai', 'bimo', 'mimi']) if (!S.orang[k].punya && longgar(1200000)) wajib(`[data-aksi=rekrut3][data-k=${k}]`); wajib('[data-aksi=otomatis]'); wajib('[data-aksi=buka]'); jalan();
  }
  return [...log, `akhir: ${layar}, hari ${S.hari}, uang ${S.uang}, rating ${S.rating.toFixed(2)}, misi ${S.misi}, bangkrut ${S.bangkrut}`].join('\n');
})();
