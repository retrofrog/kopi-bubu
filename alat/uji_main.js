// Memainkan Babak 1 lewat tombol di layar, dari tutorial sampai kios. Jalankan di konsol browser (jendela permainan harus baru dimuat):
// eval(await (await fetch('alat/uji_main.js')).text())
// Peringatan: simpanan permainan di browser itu akan ditimpa.
(() => {
  const q = s => document.querySelector(s), log = [], ks = Object.keys(D.tim);
  const coba = s => { const e = q(s); if (!e || e.disabled) return false; e.click(); perbaruiTutor(); return true; }, wajib = s => { if (!coba(s)) log.push('GAGAL ' + s); };
  const jalan = () => { for (let i = 0; i < 5000 && hari; i++) { perbaruiTutor(); if (langkahTutor()) wajib('[data-aksi=tutorLanjut]'); if (layar === 'kejadian') wajib('[data-aksi=pilih]:not(:disabled)'); maju(.05); } perbaruiTutor(); };
  const buka = k => { if (terbuka(S, k) && tab !== k) wajib(`[data-aksi=tab][data-k=${k}]`); };
  localStorage.removeItem('kopi-bubu'); layarJudul(); wajib('[data-aksi=baru]');
  for (const x of ['[data-aksi=tutorLanjut]', '[data-aksi=lokasi][data-k=kampus]', '[data-aksi=tab][data-k=stok]', '[data-aksi=cukupi]', '[data-aksi=tab][data-k=harga]', '[data-aksi=harga][data-k=kosu][data-n="500"]', '[data-aksi=tutorLanjut]', '[data-aksi=buka]']) wajib(x);
  jalan(); wajib('[data-aksi=tutorLanjut]');
  for (let n = 0; n < 60 && layar !== 'tamat'; n++) {
    while (layar === 'laporan' || layar === 'misi') { if (layar === 'misi') log.push(`h${S.hari - 1}: ${q('.jendela h2').textContent}`); wajib('.jendela [data-aksi=besok]'); if (langkahTutor()) wajib('[data-aksi=tutorLanjut]'); }
    if (S.bangkrut) break;
    if (terbuka(S, 'alat')) { buka('alat'); if (S.kondisi < 55) coba('[data-aksi=servis]'); for (const u in D.upgrade) if (!S.up[u] && S.uang > D.upgrade[u].harga + 90000 + (sisaHari(S) < 3 ? tagihan(S) : 0)) wajib(`[data-aksi=upgrade][data-k=${u}]`); }
    const tim = [[]]; if (terbuka(S, 'tim')) ks.forEach((a, i) => { tim.push([a]); if (S.up.meja) ks.slice(i + 1).forEach(b => tim.push([a, b])); });
    const asli = S.lokasi, awal = masuk(S); let u = -1e9, l0, t0; // cari lokasi dan tim terbaik, lalu tekan tombolnya
    for (const l of Object.keys(D.lokasi).filter(k => lokasiBuka(S, k) && (S.misi !== 5 || !lokasiBuka(S, S.lawan.lokasi) || k === S.lawan.lokasi))) for (const t of tim) { S.lokasi = l; ks.forEach(k => { S.tim[k].masuk = t.includes(k); }); const x = perkiraan(S).untung + ramahTim(S) * 4000; if (x > u) { u = x; l0 = l; t0 = t; } }
    S.lokasi = asli; ks.forEach(k => { S.tim[k].masuk = awal.includes(k); });
    buka('lokasi'); if (S.lokasi !== l0) wajib(`[data-aksi=lokasi][data-k=${l0}]`);
    if (terbuka(S, 'tim')) { buka('tim'); for (const k of masuk(S)) if (!t0.includes(k)) wajib(`[data-aksi=tim][data-k=${k}]`); for (const k of t0) if (!S.tim[k].masuk) wajib(`[data-aksi=tim][data-k=${k}]`); }
    if (S.misi >= 3) { buka('harga'); for (const m of menuBuka(S)) for (let i = 0; i < 6 && S.harga[m] < D.menu[m].wajar * (adaLawan(S) ? 1 : 1.12); i++) wajib(`[data-aksi=harga][data-k=${m}][data-n="500"]`); for (const m of menuBuka(S)) for (let i = 0; i < 6 && adaLawan(S) && S.harga[m] > D.menu[m].wajar; i++) wajib(`[data-aksi=harga][data-k=${m}][data-n="-500"]`); }
    buka('stok'); const biji = S.rating < 4.3 ? 'premium' : 'standar'; if (terbuka(S, 'biji') && S.biji !== biji) wajib(`[data-aksi=biji][data-k=${biji}]`); coba('[data-aksi=cukupi]');
    if (q('[data-aksi=tamat]')) { wajib('[data-aksi=tamat]'); break; }
    wajib('[data-aksi=buka]'); jalan();
  }
  return [...log, `akhir: ${layar}, hari ${S.hari}, uang ${S.uang}, rating ${S.rating.toFixed(2)}, misi ${S.misi}, bangkrut ${S.bangkrut}`].join('\n');
})();
