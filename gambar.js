// Adegan di canvas. Semua gambar dirender oleh alat/blender/aset.py dengan satu gaya.
const cv = document.getElementById('cv'), g = cv.getContext('2d'), TAU = Math.PI * 2, TINTA = '#3b1f3f';
const U = 46;                                   // piksel logis per satuan Blender, sama untuk semua benda
const ORANG = ['mimi', 'bimo', 'tupai', 'rubah0', 'rubah1', 'domba0', 'domba1', 'bubu', 'dudu', 'gembul', 'melati', 'berang', 'lala', 'oyen', 'koko', 'kancil0', 'kancil1', 'kelinci0', 'kelinci1', 'kucing0', 'kucing1'];
const FW = 312, FH = 344, KOLOM = 8, LEBAR = 312 / 120 * U, TINGGI = 344 / 120 * U; // ukuran satu frame karakter
const GBR = {}, berkas = n => `assets/${n}.webp${typeof VERSI === 'string' && VERSI ? '?v=' + VERSI : ''}`;
const muatGambar = Promise.all([...ORANG, ...Object.keys(ASET), 'w-kelinci0', 'w-kucing0', 'w-rubah0', 'w-domba0', 'w-senin'].map(n => new Promise(ok => { const i = GBR[n] = new Image(); i.onload = i.onerror = ok; i.src = berkas(n); })));

const kotak = (c, x, y, w, h, r, isi, garis, tebal = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (isi) { c.fillStyle = isi; c.fill(); } if (garis) { c.strokeStyle = garis; c.lineWidth = tebal; c.stroke(); } };
const bulat = (c, x, y, a, b, isi) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = isi; c.fill(); };
const tulis = (c, s, x, y, u, isi, tebal = 800, rata = 'center') => { c.font = `${tebal} ${u}px Grandstander,sans-serif`; c.textAlign = rata; c.textBaseline = 'middle'; c.fillStyle = isi; c.fillText(s, x, y); };
// Benda berdiri di titik tanah (x, y)
const simpanKecil = new Map(); let pikselKecil = 0;
function kecilkan(kunci, i, sx, sy, sw, sh, w, h) { // w dan h dalam piksel layar
  const pw = Math.max(1, Math.ceil(w)), ph = Math.max(1, Math.ceil(h)), k = kunci + '|' + pw + 'x' + ph, ada = simpanKecil.get(k); if (ada) return ada;
  if (pikselKecil > 16e6) { simpanKecil.clear(); pikselKecil = 0; } const e = document.createElement('canvas'); e.width = pw; e.height = ph; const c = e.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(i, sx, sy, sw, sh, 0, 0, pw, ph); simpanKecil.set(k, e); pikselKecil += pw * ph; return e;
}
function benda(c, n, x, y, k = 1, balik = false) {
  const [w, h, b] = ASET[n], i = GBR[n]; if (!i.width) return;
  c.save(); c.translate(x, y); c.scale(balik ? -k : k, k); const s = k * Z * R; c.drawImage(i.width > w * U * s * 1.3 ? kecilkan(n, i, 0, 0, i.width, i.height, w * U * s, h * U * s) : i, -w / 2 * U, -(h - b) * U, w * U, h * U); c.restore();
}

// ---------- ukuran dan tata letak ----------
let W = 800, H = 400, Z = 1, R = 1, tata = 'lebar', kios = false; // dekat: layar mengatur. sempit: ponsel tegak. lebar: lainnya.
function ukur(dekat = false) {
  if (S?.babak === 6) return ukurGedung(); if (S?.babak === 5) return ukurNusa(); if (S?.babak === 4) return ukurPeta(); if (S?.babak === 3) return ukurKafe();
  const b = cv.getBoundingClientRect(); R = Math.min(2, devicePixelRatio || 1); if (!b.width || !b.height) return;
  tata = dekat ? 'dekat' : b.width / b.height < 1.25 ? 'sempit' : 'lebar';
  if (kios) Z = tata === 'dekat' ? Math.min(b.width / 440, b.height / 335) : tata === 'sempit' ? Math.min(b.height / 560, b.width / 440) : Math.min(b.height / 400, b.width / 930);
  else Z = tata === 'dekat' ? Math.min(b.width / 330, b.height / 275) : tata === 'sempit' ? Math.min(b.height / 440, b.width / 440) : Math.min(b.height / 300, b.width / 850);
  W = b.width / Z; H = b.height / Z;
  const w = Math.round(b.width * R), h = Math.round(b.height * R); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
}
const tataGerobak = () => kios ? tataKios() : tata === 'dekat' ? { x: W / 2, y: H - Math.max(16, Math.min(H * .2, 110) - (H < 300 ? 36 : 0)) } : tata === 'sempit' ? { x: W / 2 - 74, y: H - Math.max(176, Math.min(230, H * .34)) } : { x: 176, y: H - 52 };
// Kios: bagian dapur, bar, dan kasir berjajar dari kiri ke kanan; antrean dimulai dari kasir.
const tataKios = () => tata === 'dekat' ? { x: W / 2, y: H - Math.max(14, Math.min(H * .2, 120) - (H < 340 ? 46 : 0)) } : tata === 'sempit' ? { x: W / 2, y: H - Math.max(236, H * .4) } : { x: 218, y: H - 132 };
function tempatMeja(i) {
  const k = tataKios(); if (tata === 'sempit') return { x: W / 2 - 158 + i % 3 * 112, y: k.y + 78 + (i / 3 | 0) * 74 };
  const x0 = k.x + 292, d = Math.min(150, (W - x0 - 60) / 2); return { x: x0 + i % 3 * d + (i > 2 ? 26 : 0), y: k.y + 2 + (i / 3 | 0) * 62 };
}
// Di ponsel tegak, dua orang pertama berdiri tepat di samping gerobak atau di depan kasir. Sisanya menyambung di bawah, dari kanan ke kiri.
function tempat(i, muat) { // posisi antrean ke-i
  if (tata === 'sempit') { const k = tataGerobak(), x = kios ? k.x + 118 : k.x + 172, kanan = Math.min(W - 40, x + 78); return i < 2 ? { x: i ? kanan : x, y: k.y + (kios ? 66 : 14) } : { x: kanan - (i - 2) * Math.min(86, (kanan - 40) / Math.max(1, muat - 3)), y: H - (kios ? 12 : 16), kanan: true }; }
  if (kios) { const k = tataKios(); return { x: k.x + 128 + i * Math.min(88, (W - k.x - 170) / muat), y: H - 14 }; }
  if (tata !== 'lebar') { const d = (W - 14) / muat; return { x: 7 + (i + .5) * d, y: H - 16 }; }
  const a = tataGerobak().x + 178; return { x: a + i * Math.min(116, (W - a - 48) / Math.max(1, muat - 1)), y: H - 26 };
}
// Orang yang hanya lewat berjalan di trotoar depan pada ponsel tegak, supaya tidak tersembunyi di belakang gerobak atau kios.
const jalurLewat = () => tata === 'sempit' ? tataGerobak().y + (H - tataGerobak().y) * (kios ? .72 : .5) : garisTanah() + (kios ? 30 : 34);
const garisTanah = () => tataGerobak().y - (tata === 'dekat' ? 34 : 44);

// ---------- latar ----------
const LANGIT = { cerah: ['#86cdf0', '#e3f5f3'], panas: ['#ffc56e', '#fff0c2'], hujan: ['#8c9dbf', '#d5dde9'] };
// Susunan tiap lokasi: [benda, x dari tengah, y dari garis tanah, balik]. x dalam satuan Blender.
const SUSUN = {
  kampus: [['toko0', -8.6, 0], ['toko2', 8.8, 0], ['kampus', 1.9, 0], ['toko1', 13.4, 0], ['toko1', -13.2, 0], ['pohon', -4.2, 4], ['pohon', 6.4, 4], ['pohon', -11, 5], ['semak', -2.7, 8], ['semak', 5, 8], ['lampu', -5.6, 10], ['lampu', 7.6, 10]],
  kantor: [['kantor2', -11.4, 0], ['kantor0', -7.6, 0], ['kantor1', -4.3, 0], ['kantor2', -.8, 0], ['kantor0', 2.9, 0], ['kantor1', 6.2, 0], ['kantor2', 9.8, 0], ['kantor0', 13.5, 0], ['cemara', -5.9, 6], ['cemara', 4.6, 6], ['cemara', 11.6, 6], ['semak', -9.5, 8], ['semak', 1, 8], ['semak', 8, 8], ['lampu', -3, 10], ['lampu', 6.6, 10]],
  taman: [...[-13, -10.4, -7.6, -5, -2.2, .6, 3.4, 6, 8.8, 11.4, 14].map((x, i) => [i % 3 === 1 ? 'cemara' : 'pohon', x, -i % 2 * 8]), ...[-13.5, -10.5, -7.5, -4.5, -1.5, 1.5, 4.5, 7.5, 10.5, 13.5].map(x => ['pagar', x, 5]), ['semak', -6, 9], ['semak', 4, 9], ['semak', 10, 9], ['lampu', -3.4, 11], ['lampu', 7.4, 11]],
  stasiun: [['toko1', -11, 0], ['toko0', 12.2, 0], ['stasiun', .9, 0], ['pohon', -5.6, 4], ['pohon', 7.4, 4], ['semak', -7.4, 8], ['semak', 9.4, 8], ['lampu', -3.9, 10], ['lampu', 5.6, 10]],
};
let simpanLatar = { kunci: '' };
function latar(cuaca, lok) { // digambar sekali, lalu dipakai ulang sampai ukuran atau lokasinya berubah
  const kunci = [cuaca, lok, cv.width, cv.height, tata, kios].join(); if (simpanLatar.kunci === kunci) return simpanLatar.c;
  const c0 = document.createElement('canvas'), c1 = document.createElement('canvas'); c0.width = c1.width = cv.width; c0.height = c1.height = cv.height;
  const c = c0.getContext('2d'), d = c1.getContext('2d'), tanah = garisTanah(), [a, b] = LANGIT[cuaca]; c.scale(Z * R, Z * R); d.scale(Z * R, Z * R);
  const l = c.createLinearGradient(0, 0, 0, tanah); l.addColorStop(0, a); l.addColorStop(1, b); c.fillStyle = l; c.fillRect(0, 0, W, H);
  if (cuaca !== 'hujan') benda(c, cuaca, W - 62, tata === 'dekat' ? 112 : 128, 1.15);
  for (const [n, x, y, k] of SUSUN[lok]) benda(d, n, W / 2 + x * U, tanah + y, 1, k);
  d.globalCompositeOperation = 'source-atop'; d.fillStyle = b; d.globalAlpha = .26; d.fillRect(0, 0, W, H); // latar sedikit pudar supaya gerobak menonjol
  c.fillStyle = { kampus: '#93cc80', taman: '#93cc80', kantor: '#c9c3d3', stasiun: '#c9c3d3' }[lok]; c.fillRect(0, tanah - 5, W, 24); c.drawImage(c1, 0, 0, W, H);
  c.fillStyle = '#d9cfd9'; c.fillRect(0, tanah + 15, W, 9); c.fillStyle = '#eedcc0'; c.fillRect(0, tanah + 24, W, H); c.fillStyle = TINTA; c.globalAlpha = .55; c.fillRect(0, tanah + 14, W, 1.6); c.fillRect(0, tanah + 23.4, W, 1.6); c.globalAlpha = 1;
  c.strokeStyle = '#dcc4a2'; c.lineWidth = 2; const t0 = tanah + 25, dh = H - t0;
  for (let i = -30; i < 30; i++) { c.beginPath(); c.moveTo(W / 2 + i * 54, t0); c.lineTo(W / 2 + i * 54 * (1 + dh / 260), H); c.stroke(); }
  for (let y = 26, s = 26; y < dh; s += 9, y += s) { c.beginPath(); c.moveTo(0, t0 + y); c.lineTo(W, t0 + y); c.stroke(); }
  simpanLatar = { kunci, c: c0 }; return c0;
}
function gambarLatar(cuaca, t, lok) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(latar(cuaca, lok), 0, 0); g.setTransform(Z * R, 0, 0, Z * R, 0, 0);
}
function gambarAwan(cuaca, t) { const n = cuaca === 'hujan' ? 'awan-hujan' : 'awan'; g.globalAlpha = .9; for (let i = 0; i < 4; i++) benda(g, n, (i * 270 + t * (4 + i)) % (W + 260) - 130, 92 + i % 2 * 30, .62 + i % 3 * .12); g.globalAlpha = 1; }

// ---------- karakter ----------
// aksi: 'diam', 'senang', atau 'jalan'. Gambar aslinya menghadap ke kanan.
function gambarOrang(n, x, y, t, aksi = 'diam', balik = false, k = 1) {
  const i = GBR[n]; if (!i.width) return; const f = aksi === 'jalan' ? 20 + (t * 17 | 0) % 12 : aksi === 'senang' ? 12 + (t * 11 | 0) % 8 : (t * 7 + x * .1 | 0) % 12;
  g.save(); g.translate(x, y); g.scale(balik ? -k : k, k); const s = k * Z * R, sx = f % KOLOM * FW, sy = (f / KOLOM | 0) * FH; if (FW > LEBAR * s * 1.3) g.drawImage(kecilkan(n + f, i, sx, sy, FW, FH, LEBAR * s, TINGGI * s), -LEBAR / 2, -TINGGI * .865, LEBAR, TINGGI); else g.drawImage(i, sx, sy, FW, FH, -LEBAR / 2, -TINGGI * .865, LEBAR, TINGGI); g.restore();
}
const bayangan = (x, y, r) => bulat(g, x, y, r, r * .19, '#3b1f3f2b');
function gambarGerobak(t, S, senang, kru) {
  const { x, y } = tataGerobak(), up = S.up, meja = y - 1.43 * U; bayangan(x, y + 3, 2.5 * U);
  if (up.spanduk) benda(g, 'spanduk', x - 3 * U, y - 6);
  benda(g, 'gerobak-belakang', x, y);
  const letak = [[0], [-.78, .78], [0, -1.33, 1.33]][Math.min(2, kru.length - 1)]; // Bubu di tengah kalau bertiga
  kru.map((o, i) => [o, letak[i]]).reverse().forEach(([o, q]) => gambarOrang(o.k, x + q * U, y - 1.02 * U, t + q, senang ? 'senang' : 'diam', q > .5, .86));
  benda(g, 'gerobak-atap', x, y); benda(g, 'gerobak-depan', x, y);
  tulis(g, 'KOPI BUBU', x, y - .8 * U, 21, TINTA, 900);
  benda(g, up.teko ? 'teko-emas' : 'teko', x - 1.75 * U, meja, .82); if (up.boks) benda(g, 'kotakes', x + 1.72 * U, meja, .8);
  kru.forEach((o, i) => { if (o.p) { const q = 1 - o.sisa / o.lama; g.globalAlpha = .35 + q * .65; benda(g, o.p.pesan, x + letak[i] * U + (letak.length === 1 ? 34 : 0), meja + 2, .55); g.globalAlpha = 1; } });
  if (kru.some(o => o.p)) for (let i = 0; i < 3; i++) { const p = (t * .8 + i / 3) % 1; bulat(g, x - 2.05 * U + Math.sin(t * 3 + i * 2) * 4, meja - 26 - p * 26, 3 + p * 5, 3 + p * 5, `rgba(255,255,255,${.75 * (1 - p)})`); }
  if (up.meja) benda(g, 'meja', x - 2.75 * U, y + 14, .82); if (up.bangku) benda(g, 'bangku', x + 2.7 * U, y + 6, .8);
}
function gambarLawan() { // gerobak Kopi Senin di kejauhan
  const y = garisTanah() + (tata === 'sempit' ? 4 : 25), [x, k] = tata === 'lebar' ? [W - 150, .74] : tata === 'sempit' ? [W - 62, .5] : [W - 26, .56];
  bayangan(x, y + 2, 2.5 * U * k); benda(g, 'gerobak-lawan', x, y, k); tulis(g, 'KOPI SENIN', x, y - .8 * U * k, 20 * k, TINTA, 900);
}
const BAGIAN_X = { dapur: -2.55, bar: -.1, kasir: 2.45 }; // letak tiap bagian di balik meja, dalam satuan Blender
function gambarKios(t, S, hari, senang) {
  const { x, y } = tataKios(), meja = y - 1.44 * U, jadwal = S.jadwal[hari ? K2.SIF[hari.sifKini] : lihatSif]; bayangan(x, y + 4, 4.4 * U);
  benda(g, 'kios-belakang', x, y);
  for (const b of K2.BAG) { const k = jadwal[b]; if (k) gambarOrang(k, x + (BAGIAN_X[b] + (b === 'kasir' ? .25 : .55)) * U, y - 1.04 * U, t + x + BAGIAN_X[b], senang ? 'senang' : 'diam', b !== 'kasir', .88); }
  benda(g, 'kios-atap', x, y); benda(g, 'kios-depan', x, y);
  benda(g, S.up.dapur ? 'kompor2' : 'kompor', x - 3.2 * U, meja, 1); benda(g, S.up.bar ? 'espresso2' : 'espresso', x - .85 * U, meja, 1); benda(g, 'mesin-kasir', x + 3.45 * U, meja, S.up.kasir ? 1.12 : .92);
  tulis(g, 'KOPI BUBU', x, y - 4.68 * U, 25, TINTA, 900);
  for (const b of ['bar', 'dapur']) { const w = hari?.kerja[b]; if (w) { const q = 1 - w.sisa / w.lama; g.globalAlpha = .4 + q * .6; benda(g, w.m, x + (BAGIAN_X[b] + (b === 'bar' ? .75 : .62)) * U, meja + 3, .62); g.globalAlpha = 1; } }
  if (hari) for (const b of K2.BAG) { // jumlah pesanan yang menunggu di tiap bagian
    const n = b === 'kasir' ? hari.antre.length : hari.tugas[b].length + (hari.kerja[b] ? 1 : 0); if (!n) continue; const q = x + BAGIAN_X[b] * U, w = n > 4 ? '#f0566b' : n > 2 ? '#ffd042' : '#fffaf0';
    kotak(g, q - 34, y - .98 * U, 68, 25, 12, w, TINTA, 2.5); tulis(g, `${K2.E.bagian[b].nama} ${n}`, q, y - .98 * U + 14, 13.5, n > 4 ? '#fff' : TINTA);
  }
}
function gambarMeja(S, t, duduk) { // pembeli duduk berhadapan; meja menutupi kaki mereka
  const n = K2.kursi(S) / 2, muat = tata === 'dekat' ? 0 : n;
  for (let i = 0; i < muat; i++) { const m = tempatMeja(i); bayangan(m.x, m.y + 2, 44); for (const s of [-1, 1]) { const p = duduk[i * 2 + (s > 0 ? 1 : 0)]; if (p) gambarOrang(p.tipe + p.id % 2, m.x + s * 32, m.y - 14, t + i, 'diam', s > 0, .8); } benda(g, 'meja-tamu', m.x, m.y, .82); for (const s of [-1, 1]) { const p = duduk[i * 2 + (s > 0 ? 1 : 0)]; if (p) benda(g, p.pesan[p.pesan.length - 1], m.x + s * 17, m.y - 32, .4); } }
}
function gambarHiasan(S) {
  const { x, y } = tataKios(), l = x - 4.75 * U, r = x + 4.75 * U; if (S.up.tanaman) { benda(g, 'tanaman', l, y + 6, .85); } if (S.up.kipas) benda(g, 'kipas', r - 4, y + 2, .85); if (S.up.musik) benda(g, 'musik', x - 3.6 * U, y - 4.42 * U, .62); if (S.up.wifi) benda(g, 'wifi', x + 3.6 * U, y - 4.42 * U, .62);
}
function gambarKiosSenin() { const y = garisTanah() + 3, x = tata === 'lebar' ? W - 118 : W - 22; benda(g, 'kios-senin', x, y, tata === 'lebar' ? .86 : .62); if (tata === 'lebar') { kotak(g, x - 54, y - 2.8 * U * .86, 108, 19, 5, '#6f5ba7'); tulis(g, 'KOPI SENIN', x, y - 2.8 * U * .86 + 10.5, 14, '#fff', 900); } }
function gambarPembeli(o, t, k = 1) { bayangan(o.x, o.y, .62 * U * k); gambarOrang(o.tipe + o.warna, o.x, o.y, t, o.jalan ? 'jalan' : o.senang ? 'senang' : 'diam', !(o.pulang && o.arah > 0 || !o.pulang && o.kanan), k); }

// ---------- balon ----------
function balonPesan(x, y, menu, sabar, proses) { // proses: 0..1 kalau pesanannya sedang dibuat
  const siap = proses !== null, l = 54, h = 70; g.save(); g.translate(x, y);
  g.fillStyle = siap ? '#e2f6e4' : '#fffaf0'; g.strokeStyle = TINTA; g.lineWidth = 5; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-l / 2, -h - 8, l, h, 14); g.moveTo(-7, -9); g.lineTo(0, 0); g.lineTo(7, -9); g.stroke(); g.beginPath(); g.roundRect(-l / 2, -h - 8, l, h, 14); g.fill(); g.beginPath(); g.moveTo(-7, -9); g.lineTo(0, 0); g.lineTo(7, -9); g.fill();
  benda(g, menu, 0, -27, Math.min(.88, 1 / ASET[menu][1], 1.1 / ASET[menu][0]));
  kotak(g, -20, -21, 40, 7, 3.5, '#e6d6d2'); kotak(g, -20, -21, Math.max(7, 40 * (siap ? proses : sabar)), 7, 3.5, siap ? '#3f8f6b' : sabar > .5 ? '#5bbf7a' : sabar > .25 ? '#ffb02e' : '#f0566b');
  g.restore();
}
function balonKata(x, y, s) { g.font = '800 14px Grandstander,sans-serif'; const w = g.measureText(s).width + 20; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); kotak(g, x - w / 2, y - 30, w, 26, 12, '#fffaf0', TINTA, 2.5); tulis(g, s, x, y - 16, 14, TINTA); }
function gambarHujan(t) { g.strokeStyle = '#eef4ffb0'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 90; i++) { const x = (i * 97.3 + t * -60) % (W + 40), y = (i * 61.7 + t * 520) % (H + 30), q = x < 0 ? x + W + 40 : x; g.moveTo(q, y - 13); g.lineTo(q - 3, y); } g.stroke(); }
