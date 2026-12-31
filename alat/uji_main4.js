// Memainkan Babak 4 lewat tombol di layar, dari tutorial sampai menguasai kota. Cara menjalankan sama dengan uji_main.js.
// Peringatan: simpanan permainan di browser itu akan ditimpa.
(() => {
  const q = s => document.querySelector(s), log = [], coba = s => { const e = q(s); if (!e || e.disabled) return false; e.click(); perbaruiTutor(); return true; }, wajib = s => { if (!coba(s)) log.push('GAGAL ' + s); }, bukaD = d => { if (tab !== 'cabang' || pilihD !== d) wajib(`#peta [data-k=${d}]`); }, buka = k => { if (K4.terbuka(S, k) && tab !== k) wajib(`[data-aksi=tab][data-k=${k}]`); };
  const jalan = () => { for (let i = 0; i < 3000 && hari; i++) { if (layar === 'kejadian') wajib(S.uang > 20e6 && !q('[data-aksi=pilih][data-n="0"]').disabled ? '[data-aksi=pilih][data-n="0"]' : '[data-aksi=pilih][data-n="1"]'); maju(.05); } };
  const nilai = (d, konsep, m) => { const T = JSON.parse(JSON.stringify(S)); T.uang = 1e12; T.waktu = 9; const a = K4.perkiraan(T).untung; K4.bukaCabang(T, d, konsep, m); Object.assign(T.cabang.at(-1), { bangun: 0, mutu: 62 }); return K4.perkiraan(T).untung - a; };
  localStorage.removeItem('kopi-bubu'); S = null; hari = null; beres = []; layarJudul(); wajib('[data-aksi=pilihBabak]'); wajib('[data-aksi=babak4]');
  for (const x of ['[data-aksi=tutorLanjut]', '[data-aksi=tutorLanjut]', '#peta [data-k=pasar]', '[data-aksi=survei]', '[data-aksi=konsep][data-k=keluarga]', '[data-aksi=bukaCabang]', '#peta [data-k=pusat]', '[data-aksi=kunjungi]', '[data-aksi=buka]']) wajib(x);
  jalan();
  for (let n = 0; n < 80 && layar !== 'tamat'; n++) {
    while (layar === 'laporan' || layar === 'misi') { if (layar === 'misi') log.push(`m${S.minggu - 1}: ${q('.jendela h2').textContent}`); wajib('.jendela [data-aksi=besok]'); } if (S.bangkrut) break; if (q('[data-aksi=tamat4]')) { wajib('[data-aksi=tamat4]'); break; }
    const cadang = 12e6 + S.cabang.length * 4e6, p = K4.perkiraan(S), sempit = p.perlu > p.pasokan * .85 && K4.tingkat(S, 'dapur') < 4;
    for (const c of [...S.cabang]) if (S.waktu && !c.bangun && !c.dikunjungi && (c.masalah || c.mutu < 60)) { bukaD(c.d); wajib('[data-aksi=kunjungi]'); }
    if (K4.terbuka(S, 'pusat')) { buka('pusat'); const h = E4.upgrade.dapur.harga[K4.tingkat(S, 'dapur')]; if (h && (sempit || S.misi === 3) && S.uang > h + cadang) wajib('[data-aksi=upgrade4][data-k=dapur]'); if (!sempit && S.cabang.length > 2) for (const k of ['kantor', 'sop', 'armada', 'aplikasi']) if (S.uang > (E4.upgrade[k].harga[K4.tingkat(S, k)] || 1e12) + cadang + 40e6) wajib(`[data-aksi=upgrade4][data-k=${k}]`); }
    for (const k of Object.keys(S.manajer)) if (S.manajer[k].punya && S.manajer[k].semangat < 35) { buka('manajer'); wajib(`[data-aksi=naikGaji][data-k=${k}]`); }
    if (!K4.manajerBebas(S).length && S.waktu) { const k = S.pelamar.find(k => S.uang > K4.biayaRekrut(k) + cadang); if (k) { buka('manajer'); wajib(`[data-aksi=rekrut4][data-k=${k}]`); } }
    const bebas = K4.manajerBebas(S)[0]; if (bebas && !sempit && S.waktu && S.uang > E4.cabang.biaya[0] + cadang && !S.cabang.some(c => c.bangun)) { let u = -1e12, t; for (const d of K4.DIS) if (!K4.cabangDi(S, d) && (S.misi !== 5 || S.senin.some(s => K4.cabangDi(S, s.d)) || K4.seninDi(S, d))) for (const k in E4.konsep) { const x = nilai(d, k, bebas); if (x > u) { u = x; t = [d, k]; } } if (t && u > 1e6) { bukaD(t[0]); wajib(`[data-aksi=konsep][data-k=${t[1]}]`); wajib('[data-aksi=bukaCabang]'); } }
    if (!sempit) for (const c of S.cabang) if (!c.bangun && c.tingkat < 3 && c.minta > K4.kapasitas(S, c) * 1.25 && S.uang > E4.cabang.biaya[c.tingkat] + cadang) { bukaD(c.d); wajib('[data-aksi=naikTingkat]'); }
    if (K4.terbuka(S, 'pesaing')) for (const s of S.senin) { const c = K4.cabangDi(S, s.d); if (c && !c.bangun && !S.kampanye[s.d] && S.waktu && S.uang > 30e6 && K4.bagian(S, c) < .62) { buka('pesaing'); wajib(`[data-aksi=kampanye][data-k=${s.d}]`); } }
    buka('strategi'); const bh = S.cabang.length > 1 && S.uang > 30e6 ? 'premium' : 'standar', ik = S.uang > 150e6 ? 2 : S.uang > 50e6 ? 1 : 0; if (S.bahan !== bh) wajib(`[data-aksi=bahan4][data-k=${bh}]`); if (S.iklan !== ik) wajib(`[data-aksi=iklan4][data-n="${ik}"]`); while (S.waktu && S.nego < E4.nego.maks) wajib('[data-aksi=nego]');
    wajib('[data-aksi=buka]'); jalan();
  }
  return [...log, `akhir: ${layar}, minggu ${S.minggu}, uang ${Math.round(S.uang / 1e6)} juta, cabang ${S.cabang.length}, misi ${S.misi}, bangkrut ${S.bangkrut}`].join('\n');
})();
