// Memainkan Babak 5 lewat tombol di layar, dari tutorial sampai kantor pusat. Cara menjalankan sama dengan uji_main.js.
// Peringatan: simpanan permainan di browser itu akan ditimpa.
(() => {
  const q = s => document.querySelector(s), log = [], coba = s => { const e = q(s); if (!e || e.disabled) return false; e.click(); perbaruiTutor(); return true; }, wajib = s => { if (!coba(s)) log.push('GAGAL ' + s); }, bukaR = r => { if (tab !== 'wilayah' || pilihR !== r) wajib(`#nusa [data-k=${r}]`); }, buka = k => { if (K5.terbuka(S, k) && tab !== k) wajib(`[data-aksi=tab][data-k=${k}]`); };
  const jalan = () => { for (let i = 0; i < 3000 && hari; i++) { if (layar === 'kejadian') wajib(S.uang > 150 && !q('[data-aksi=pilih][data-n="0"]').disabled ? '[data-aksi=pilih][data-n="0"]' : '[data-aksi=pilih][data-n="1"]'); maju(.05); } };
  localStorage.removeItem('kopi-bubu'); S = null; hari = null; beres = []; layarJudul(); wajib('[data-aksi=pilihBabak]'); wajib('[data-aksi=babak5]');
  for (const x of ['[data-aksi=tutorLanjut]', '#nusa [data-k=jateng]', '[data-aksi=angkat5][data-k=koko]', '[data-aksi=rencana][data-k=milik][data-n="1"]', '[data-aksi=rencana][data-k=mitra][data-n="1"]', '[data-aksi=tab][data-k=pasokan]', '[data-aksi=tutorLanjut]', '[data-aksi=tab][data-k=program]', '[data-aksi=program]', '[data-aksi=buka]']) wajib(x);
  jalan(); const SUKA = ['riset', 'latih', 'digital', 'kampanye', 'lobi', 'beasiswa', 'hibah', 'pameran', 'audit', 'logistik', 'gudang', 'kontrak'], URUT = ['jakarta', 'jateng', 'jatim', 'bali', 'kalimantan', 'sumsel', 'sulawesi', 'sumut', 'papua'];
  for (let n = 0; n < 60 && layar !== 'tamat'; n++) {
    while (layar === 'laporan' || layar === 'misi') { if (layar === 'misi') log.push(`b${S.bulan - 1}: ${q('.jendela h2').textContent}`); wajib('.jendela [data-aksi=besok]'); } if (S.bangkrut) break; if (q('[data-aksi=tamat5]')) { wajib('[data-aksi=tamat5]'); break; }
    buka('program'); wajib(`[data-aksi=program][data-k=${[...S.tawaran].sort((a, b) => SUKA.indexOf(a) - SUKA.indexOf(b))[0]}]`); const cadang = 90 + K5.semua(S) * 6, bebas = () => Object.keys(S.direktur).filter(k => S.direktur[k].punya && !K5.WIL.some(r => S.wil[r].direktur === k)), p = K5.perkiraan(S);
    if (p.total > p.kapasitas * .82) { const r = ['jatim', 'jakarta', 'sulawesi', 'sumut'].filter(r => S.wil[r].roastery < 3 && (K5.gerai(S, r) || r === 'jakarta')).sort((a, b) => S.wil[a].roastery - S.wil[b].roastery)[0]; if (r && S.uang > K5.biayaRoastery(S, r) + 40) { bukaR(r); wajib('[data-aksi=roastery]'); } }
    const rata = K5.KEB.filter(k => S.kebun[k]).reduce((a, k) => a + E5.kebun[k].ton * E5.lahan.kali[K5.lahan(S, k)], 0); if (rata < p.total * 1.15 + 3) { const k = ['gayo', 'toraja', 'temanggung', 'kintamani', 'wamena', 'lampung'].sort((a, b) => K5.lahan(S, a) - K5.lahan(S, b)).find(k => K5.biayaLahan(S, k) && S.uang > K5.biayaLahan(S, k) + cadang); if (k) { buka('pasokan'); wajib(`[data-aksi=kontrak][data-k=${k}]`); } }
    if (K5.terbuka(S, 'direksi') && !bebas().length && S.uang > 200 + cadang) { const k = ['tupai', 'mimi', 'bimo', 'berang', 'lala', 'oyen'].find(k => !S.direktur[k].punya); if (k) { buka('direksi'); wajib(`[data-aksi=rekrut5][data-k=${k}]`); } }
    for (const r of URUT) {
      const w = S.wil[r], n = K5.gerai(S, r); if (!n && (S.uang < E5.gerai.biaya + cadang || !bebas().length)) continue; bukaR(r); const k = K5.selera(S, r).find(k => K5.racikanBoleh(S, r, k)); if (k && k !== w.racikan) wajib(`[data-aksi=racikan][data-k=${k}]`); if (!w.direktur && bebas()[0]) wajib(`[data-aksi=angkat5][data-k=${bebas()[0]}]`);
      for (let i = 0; i < 5; i++) { const baru = w.rencana + w.rencanaMitra, muat = K5.kirim(S).total + K5.WIL.reduce((a, x) => a + S.wil[x].rencana + S.wil[x].rencanaMitra, 0) * .75 < K5.perkiraan(S).kapasitas * .97; if (!muat || n + baru >= E5.wilayah[r].pasar || n && K5.omzetGerai(S, r, n + baru + 1) < E5.gerai.tetap * 1.22) break; if ((w.mitra + w.rencanaMitra + 1) / (n + baru + 1) <= .45 && coba('[data-aksi=rencana][data-k=mitra][data-n="1"]')) continue; if (S.uang > E5.gerai.biaya + cadang && coba('[data-aksi=rencana][data-k=milik][data-n="1"]')) continue; break; }
      if (n) { const mau = K5.terbuka(S, 'pesaing') && S.uang > 80 && n >= 3 && (w.pangsa < 60 || S.senin[r] > 45 || S.incar === r); if (mau !== w.promosi) wajib('[data-aksi=promosi5]'); }
    }
    wajib('[data-aksi=buka]'); jalan();
  }
  return [...log, `akhir: ${layar}, bulan ${S.bulan}, uang ${Math.round(S.uang)} juta, gerai ${K5.semua(S)}, misi ${S.misi}, bangkrut ${S.bangkrut}`].join('\n');
})();
