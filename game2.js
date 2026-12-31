// Babak 2: layar, tombol, dan adegan kios. Aturannya ada di mesin2.js.
const E2 = K2.E;
let pilihSlot = null, lihatSif = 'pagi', asalKios = null; // tempat jadwal yang sedang dipilih, sif yang ditampilkan di adegan
const bintik = n => { const p = Math.round(Math.min(5, n)); return `<span class="bintik" role="img" aria-label="${p} dari 5">${'●'.repeat(p)}<i>${'●'.repeat(5 - p)}</i></span>`; };
const wajah = k => ikon('w-' + k), orangKu = () => Object.keys(E2.orang).filter(k => S.orang[k].punya);
const jadwalLengkap = () => K2.SIF.every(s => S.jadwal[s].kasir && S.jadwal[s].bar);

// ---------- peralihan ----------
function layarPilihKios() {
  const ganti = !asalKios && baca();
  tampil('yakin', `<div class="gulir"><h2>Pilih tempat kiosmu</h2><p class="pudar">Pilihan ini berlaku selama Babak 2.${ganti ? ' Permainan yang tersimpan akan diganti.' : ''}</p><br>${Object.entries(E2.lokasi).map(([k, l]) => `<button class="kartu" data-aksi="pilihKios" data-k="${k}"><div class="foto">${ikon(FOTO[k])}</div><div class="teks">${l.nama}<small>${l.info}</small><small>Sewa ${rp(l.sewa)} per minggu</small></div></button>`).join('')}</div><div class="bawahan"><button class="tbl" data-aksi="${asalKios ? 'batalKios' : 'judul'}">Kembali</button></div>`);
}
Object.assign(AKSI, {
  babak2(e) { asalKios = e.k === 'langsung' ? null : S; layarPilihKios(); }, batalKios() { layarKelola(); },
  pilihKios(e) { S = K2.mulai(asalKios, e.k); hari = null; tokoh = []; uangTampil = S.uang; tab = 'jadwal'; pilihSlot = null; lihatSif = 'pagi'; try { localStorage.removeItem(SIMPAN + '-minggu'); } catch {} mulaiTutor(2); simpan(); BUNYI.menang(); layarKelola(); },
  slot(e) { pilihSlot = pilihSlot?.sif === e.k && pilihSlot.bagian === e.n ? null : { sif: e.k, bagian: e.n }; lihatSif = e.k; layarKelola(); panel.querySelector('.calon')?.scrollIntoView({ block: 'nearest' }); },
  pasang(e) { if (pilihSlot && K2.pasang(S, pilihSlot.sif, pilihSlot.bagian, e.k === 'kosong' ? null : e.k)) { pilihSlot = null; kelolaLagi(); } },
  menu2(e) { if (K2.pilihMenu(S, e.k)) kelolaLagi(); }, resep(e) { if (K2.beliResep(S, e.k)) { BUNYI.beli(); if (S.menu.length < K2.slot(S)) K2.pilihMenu(S, e.k); kelolaLagi(); } },
  pemasok(e) { S.pemasok = e.k; kelolaLagi(); }, cadangan(e) { S.cadangan = Math.max(.7, Math.min(1.6, Math.round((S.cadangan + +e.n) * 10) / 10)); kelolaLagi(); },
  rekrut(e) { if (K2.rekrut(S, e.k)) { BUNYI.beli(); kelolaLagi(); } }, latih2(e) { if (K2.latih(S, e.k, e.n)) { BUNYI.beli(); kelolaLagi(); } },
  siasat(e) { S.siasat = e.k; kelolaLagi(); }, upgrade2(e) { if (K2.beliUpgrade(S, e.k)) { BUNYI.beli(); kelolaLagi(); } }, kurir() { if (hari && layar === 'main' && hari.kurir()) BUNYI.beli(); },
});

// ---------- saran Dudu ----------
function saran2(p) {
  const dipakai = new Set(K2.SIF.flatMap(s => Object.values(S.jadwal[s]).filter(Boolean))), nama = k => E2.orang[k].nama;
  if (!jadwalLengkap()) return ['Setiap sif memerlukan orang di kasir dan bar. Lengkapi jadwalnya dahulu.', 'jadwal'];
  const lelah = [...dipakai].find(k => S.orang[k].tenaga < E2.tenaga.lelah); if (lelah) return [`${nama(lelah)} kelelahan. Kerjanya melambat dan dia menjadi kurang ramah.`, 'jadwal'];
  if (K2.sisaHari(S) < 2 && S.uang < K2.tagihan(S)) return [`Sewa ${rp(K2.tagihan(S))} jatuh tempo ${K2.sisaHari(S) ? 'besok' : 'malam ini'}, tetapi uang kita belum cukup.`, null];
  if (K2.biayaBahan(S, K2.siapkan(S, p)) > S.uang) return ['Uang kita belum cukup untuk semua bahan, tetapi pemasok memberi kita bon. Kurangi cadangan supaya bonnya tidak terlalu besar.', 'bahan'];
  if (S.misi === 2 && !K2.menuBagian(S, 'dapur').length) return ['Kita belum menjual makanan. Turunkan satu minuman, lalu tawarkan roti bakar.', 'menu'];
  if (K2.menuBagian(S, 'dapur').length && K2.SIF.some(s => !S.jadwal[s].dapur)) return ['Makanan tidak dapat dijual pada sif yang dapurnya kosong.', 'jadwal'];
  if (!K2.menuBagian(S, 'dapur').length && K2.SIF.some(s => S.jadwal[s].dapur)) return ['Orang di dapur menganggur karena tidak ada makanan di papan menu.', 'menu'];
  let berat = null, u = 1.02; p.sif.forEach((s, i) => K2.BAG.forEach(b => { const r = s.kap[b] ? s.beban[b] / s.kap[b] : 0; if (r > u) { u = r; berat = [b, K2.SIF[i]]; } }));
  if (berat) return [`Beban ${berat[0]} pada sif ${berat[1]} terlalu berat. Pilih orang yang lebih ahli${K2.terbuka(S, 'kios') ? ' atau beli alat yang lebih baik' : ''}.`, 'jadwal'];
  if (K2.terbuka(S, 'siasat') && S.senin.siasat !== 'tenang' && !K2.tangkis(S)) return [`Si Senin ${E2.senin[S.senin.siasat].nama}. Kita perlu siasat untuk menghadapinya.`, 'siasat'];
  if (S.misi === 5) return ['Hiasan dan kipas angin membuat pembeli lebih betah di kios kita.', 'kios'];
  if (S.rating < 4.2 && S.pemasok !== 'kebun') return ['Bahan yang lebih bermutu dan kasir yang ramah akan menaikkan rating kita.', 'bahan'];
  return ['Persiapan kita sudah cukup. Kios siap dibuka.', null];
}

// ---------- bagian-bagian panel ----------
const BAGIAN2 = {
  jadwal: ['Jadwal', 'i-jadwal', p => K2.SIF.map((s, i) => {
    const q = p.sif[i], pilih = pilihSlot?.sif === s ? pilihSlot.bagian : null;
    return `<div class="sif"><h3>Sif ${s}<small>sekitar ${Math.round(q.datang)} pembeli</small></h3><div class="slot">${K2.BAG.map(b => {
      const k = S.jadwal[s][b], r = q.kap[b] ? q.beban[b] / q.kap[b] : 0;
      return `<button data-aksi="slot" data-k="${s}" data-n="${b}" aria-pressed="${pilih === b}">${E2.bagian[b].nama}${k ? wajah(k) + E2.orang[k].nama : '<span class="kosong">+</span>Kosong'}${k ? batang(r, r > 1.02 ? 'm' : r > .8 ? 'k' : '') + `<small>beban ${Math.round(r * 100)}%</small>` : '<small>pilih orang</small>'}</button>`;
    }).join('')}</div></div>${pilih ? `<div class="calon">${orangKu().map(k => { const o = S.orang[k], tempat = K2.BAG.find(b => S.jadwal[s][b] === k); return `<button data-aksi="pasang" data-k="${k}" aria-pressed="${S.jadwal[s][pilih] === k}" ${K2.siap(S, k) ? '' : 'disabled'}>${wajah(k)}<div>${E2.orang[k].nama} ${bintik(K2.ahli(S, k, pilih))}<small>${o.cuti ? `pergi ${o.cuti} hari lagi` : tempat && tempat !== pilih ? `bertukar dari ${tempat}` : k === 'bubu' ? 'tidak digaji' : `tenaga ${Math.round(o.tenaga)}%`}</small></div></button>`; }).join('')}${pilih === 'dapur' ? '<button data-aksi="pasang" data-k="kosong"><span class="kosong"></span><div>Kosongkan<small>tidak menjual makanan</small></div></button>' : ''}</div>` : ''}`;
  }).join('') + `<p>Setiap orang menerima upah per sif. Bekerja dua sif sehari membuat mereka cepat lelah.</p>`],

  menu: ['Menu', 'i-menu', () => `<p>Papan menu terisi ${S.menu.length} dari ${K2.slot(S)}. Menu di atas empat macam memperlambat seluruh tim.</p>` + Object.keys(E2.menu).sort((a, b) => S.menu.includes(b) - S.menu.includes(a) || S.resep[b] - S.resep[a]).map(m => {
    const q = E2.menu[m], ada = S.menu.includes(m), w = K2.siapa(S), j = Object.values(w).reduce((a, b) => a + b), n = Object.keys(w).reduce((a, t) => a + w[t] / j * K2.peluangBeli(S, t, m), 0), suka = Object.keys(w).reduce((a, t) => a + w[t] / j * q.suka[t], 0);
    const info = `<small>${E2.bagian[q.bagian].nama}, ${q.waktu[0] > q.waktu[1] * 1.15 ? 'laris pada pagi hari' : q.waktu[1] > q.waktu[0] * 1.15 ? 'laris pada sore hari' : 'laris sepanjang hari'}</small><small>${suka > 1.15 ? 'Disukai pembeli di sini' : suka < .85 ? 'Kurang disukai di sini' : 'Cukup disukai di sini'}</small>`;
    if (!S.resep[m]) return `<div class="kartu mati">${ikon(m)}<div class="teks">${q.nama}${info}</div>${beli('resep', m, q.resep)}</div>`;
    if (!ada) return `<div class="kartu mati">${ikon(m)}<div class="teks">${q.nama}${info}</div><button class="tbl tombolMenu" data-aksi="menu2" data-k="${m}" ${S.menu.length >= K2.slot(S) ? 'disabled' : ''}>Tawarkan</button></div>`;
    return `<div class="kartu harga aktif">${ikon(m)}<div class="teks">${q.nama}<small>Untung ${rp(K2.hargaJual(S, m) - K2.modal(S, m))} per porsi</small>${info}</div><div class="atur"><button data-aksi="harga" data-k="${m}" data-n="-500" aria-label="Turunkan harga ${q.nama}">−</button><b>${rp(S.harga[m])}</b><button data-aksi="harga" data-k="${m}" data-n="500" aria-label="Naikkan harga ${q.nama}">+</button></div><div class="bawah">${batang(n, n < .4 ? 'm' : n < .7 ? 'k' : '')}<span><b class="angka">${Math.round(n * 100)}%</b> bersedia</span><button class="tbl tombolMenu" data-aksi="menu2" data-k="${m}">Turunkan</button></div></div>`;
  }).join('')],

  bahan: ['Bahan', 'i-stok', p => { const st = K2.siapkan(S, p), n = K2.biayaBahan(S, st); const bon = Math.max(0, n - Math.max(0, S.uang)); return `${bon > 0 ? `<div class="kartu">${ikon('cicilan')}<div class="teks">Bon dari pemasok<small>${n > S.uang + E2.bon.maks ? `Uang kita belum cukup, dan batas bon hanya ${rp(E2.bon.maks)}. Sebagian bahan tidak dapat dibeli.` : `Uang kita kurang ${rp(bon)}. Pemasok mengizinkan kita membayarnya setelah kios tutup dengan bunga ${E2.bon.bunga * 100}%.`}</small></div></div>` : ''}<p>Pilih pemasok. Mutu bahan memengaruhi rating dan harga yang diterima pembeli.</p><div class="biji">${Object.entries(E2.pemasok).map(([k, q]) => `<button data-aksi="pemasok" data-k="${k}" aria-pressed="${S.pemasok === k}"><b>${q.nama}</b><small>${q.info}</small><small>Mutu ${bintik(q.mutu)}</small>${k === 'pasar' ? `<small>Hari ini ${S.pasar > 1.03 ? `naik ${Math.round(S.pasar * 100 - 100)}%` : S.pasar < .97 ? `turun ${Math.round(100 - S.pasar * 100)}%` : 'harga biasa'}</small>` : ''}</button>`).join('')}</div>
    <div class="kartu">${ikon('i-stok')}<div class="teks">Cadangan bahan<small>${S.cadangan < .95 ? 'Hemat, tetapi bahan mungkin habis sebelum tutup.' : S.cadangan > 1.25 ? 'Aman, tetapi banyak bahan mungkin terbuang.' : 'Sesuai dengan perkiraan.'}</small></div><div class="atur"><button data-aksi="cadangan" data-n="-0.1" aria-label="Kurangi cadangan" ${S.cadangan <= .7 ? 'disabled' : ''}>−</button><b>${Math.round(S.cadangan * 100)}%</b><button data-aksi="cadangan" data-n="0.1" aria-label="Tambah cadangan" ${S.cadangan >= 1.6 ? 'disabled' : ''}>+</button></div></div>
    <div class="sif"><h3>Dibeli saat kios buka<small class="angka">${rp(n)}</small></h3>${S.menu.map(m => `<div class="baris"><div>${E2.menu[m].nama}</div><span class="angka">${st[m]} porsi</span></div>`).join('')}</div>${n > S.uang ? '<p class="minus">Uangmu tidak cukup, jadi bahan yang dibeli akan dikurangi.</p>' : ''}<p>Setengah nilai bahan sisa masih dapat dipakai besok. Selebihnya terbuang.</p>`; }],

  tim: ['Tim', 'i-tim', () => '<p>Tempatkan orang sesuai keahliannya. Pelatihan menaikkan satu keahlian dan gajinya.</p>' + Object.keys(E2.orang).sort((a, b) => S.orang[b].punya - S.orang[a].punya).map(k => {
    const q = E2.orang[k], o = S.orang[k], n = K2.biayaLatih(S, k);
    return `<div class="kartu ${o.punya ? '' : 'mati'}"><div class="foto">${wajah(k)}</div><div class="teks">${q.nama}${o.cuti ? '<small class="minus">Sedang bekerja di tempat Si Senin</small>' : ''}<div class="nilai">${K2.BAG.map(b => E2.bagian[b].nama + bintik(K2.ahli(S, k, b))).join('')}Ramah${bintik(Math.min(5, q.ramah + o.ramah))}${o.punya && k !== 'bubu' ? `Tenaga${batang(o.tenaga / 100, o.tenaga < E2.tenaga.lelah ? 'm' : 'k')}` : ''}</div></div>${o.punya ? `<div class="kanan angka">${k === 'bubu' ? 'Pemilik' : rp(K2.gaji(S, k))}<small>${k === 'bubu' ? 'tidak digaji' : 'per sif'}</small></div>` : `<div class="kanan">${beli('rekrut', k, q.kontrak)}<small class="angka">${rp(q.gaji)} per sif</small></div>`}</div>${o.punya ? `<div class="ahli">${K2.BAG.map(b => { const penuh = K2.ahli(S, k, b) >= 5; return `<button data-aksi="latih2" data-k="${k}" data-n="${b}" ${penuh || S.uang < n ? 'disabled' : ''}>Latih ${b}<small class="angka">${penuh ? 'maksimal' : rp(n)}</small></button>`; }).join('')}</div>` : ''}`;
  }).join('')],

  siasat: ['Siasat', 'i-promo', () => { const s = E2.senin[S.senin.siasat]; return `<div class="kartu lawan">${wajah('senin')}<div class="teks">Kopi Senin<small>Hari ini dia ${s.nama}.</small><small>${K2.tangkis(S) ? 'Siasatmu menangkisnya dengan baik.' : S.senin.siasat === 'tenang' ? 'Kamu tidak perlu menangkis apa pun.' : `Pembelimu berkurang ${Math.round((1 - s.tekan) * 100)}%.`}</small></div></div><p>Pilih satu siasat untuk hari ini.</p>` + Object.entries(E2.siasat).map(([k, q]) => `<button class="kartu ${S.siasat === k ? 'aktif' : ''}" data-aksi="siasat" data-k="${k}" aria-pressed="${S.siasat === k}">${ikon(q.ikon)}<div class="teks">${q.nama}<small>${q.info}</small>${q.lawan ? `<small>Cocok saat Si Senin ${E2.senin[q.lawan].nama}.</small>` : ''}</div>${q.biaya ? `<div class="kanan angka">${rp(q.biaya)}<small>per hari</small></div>` : ''}</button>`).join(''); }],

  kios: ['Kios', 'kios', () => `<div class="gudang"><span>Kenyamanan</span>${batang(K2.nyaman(S) / 100, 'k')}<b class="angka">${K2.nyaman(S)}</b></div><p>Tempat yang nyaman menarik pembeli dan membuat mereka memberi nilai lebih tinggi. Kiosmu memiliki ${K2.kursi(S)} kursi.</p>` + Object.entries(E2.upgrade).map(([k, u]) => { const t = K2.tingkat(S, k), h = u.harga[t]; return `<div class="kartu ${h ? '' : 'aktif'}">${ikon(u.ikon)}<div class="teks">${u.nama}<small>${u.efek}</small>${u.harga.length > 1 ? `<small>Tingkat ${t} dari ${u.harga.length}</small>` : ''}</div>${h ? beli('upgrade2', k, h) : '<div class="kanan">Dimiliki</div>'}</div>`; }).join('')],
};
function layarKelola2() {
  if (!BAGIAN2[tab] || !K2.terbuka(S, tab)) tab = 'jadwal'; const lama = panel.querySelector('.daftar'), sama = lama && lama.dataset.tab === tab, py = panel.scrollTop, a = panel.contains(document.activeElement) && document.activeElement.dataset, kunci = a?.aksi && `[data-aksi="${a.aksi}"]${a.k ? `[data-k="${a.k}"]` : ''}${a.n ? `[data-n="${a.n}"]` : ''}`;
  tutupLembar(); kios = true; mode('kelola');
  const p = K2.perkiraan(S), [kata, ke] = saran2(p), m = E2.misi[S.misi - 1], [n, t] = K2.kemajuan(S), f = v => m.ukur === 'rating' ? des(Math.floor(v * 10 + 1e-6) / 10) : v, sewa = K2.tagihan(S), sisa = K2.sisaHari(S), l = p.terlayani / Math.max(1, p.pembeli), tamat = S.tamat || S.misi === E2.misi.length && S.uang >= E2.target;
  const kis = v => `${Math.round(v * (1 - E2.acak))}-${Math.round(v * (1 + E2.acak))}`;
  panel.innerHTML = `<div class="kepala"><div class="hari">${ikon(S.cuaca)}<h2>${D.namaHari[(S.hari - 1) % 7]}<small>Babak 2, hari ke-${S.hari}, cuaca ${D.cuaca[S.cuaca].nama.toLowerCase()}</small></h2></div>
    <button class="misi" data-aksi="tab" data-k="${m.tab}"><div><b>Misi ${S.misi}: ${m.nama}</b>${m.tugas}<div class="maju"><i style="width:${Math.max(0, Math.min(1, n / t)) * 100}%"></i></div></div><span class="angka">${m.rupiah ? Math.floor(Math.max(0, n / t) * 100) + '%' : `${f(n)}/${f(t)}`}</span></button>
    <div class="kabar"><span>${ikon(S.besok)}Besok mungkin ${D.cuaca[S.besok].nama.toLowerCase()}</span><span class="${S.uang < sewa && sisa < 3 ? 'awas' : ''}">${ikon('cicilan')}Sewa ${rb(sewa)}, ${sisa ? `${sisa} hari lagi` : 'malam ini'}</span></div>
    ${tutorAktif() ? '' : `<${ke ? `button data-aksi="tab" data-k="${ke}"` : 'div'} class="saran">${wajah('dudu')}<span>${kata}</span></${ke ? 'button' : 'div'}>`}</div>
    <div class="lengket"><div class="kira"><div class="ubin">${kis(p.pembeli)}<small>calon pembeli</small></div><div class="ubin ${l < .85 ? 'awas' : ''}">${Math.round(l * 100)}%<small>sanggup dilayani</small></div><div class="ubin ${p.untung < 0 ? 'awas' : ''}">${rb(p.untung)}<small>perkiraan untung</small></div></div>
    <div class="menu" role="tablist">${Object.entries(BAGIAN2).map(([k, [nama, gb]]) => `<button role="tab" aria-selected="${tab === k}" data-aksi="tab" data-k="${k}" ${K2.terbuka(S, k) ? '' : 'disabled'}>${ikon(gb)}${K2.terbuka(S, k) ? nama : `Misi ${E2.buka[k]}`}${ke === k && tab !== k && !tutorAktif() ? '<span class="tanda">!</span>' : ''}</button>`).join('')}</div></div>
    <div class="daftar" role="tabpanel" data-tab="${tab}">${BAGIAN2[tab][2](p)}</div>
    <div class="kaki">${tamat ? '<button class="tbl hijau" data-aksi="tamat2">Buka coffee shop</button>' : ''}${jadwalLengkap() ? tombol('buka', 'Buka kios') : tombol('tab', 'Lengkapi jadwal', 'data-k="jadwal"')}</div>`;
  panel.scrollTop = sama ? py : keMenu ? panel.querySelector('.kepala').offsetHeight : 0; keMenu = false; if (kunci) panel.querySelector(kunci)?.focus({ preventScroll: true }); hud();
}

// ---------- laporan, misi, dan akhir ----------
function evaluasi2() {
  const m = [...L.macet].sort((a, b) => b[1] - a[1])[0], antre = L.penuh + L.pergi;
  if (S.bangkrut) return 'Maaf, kali ini aku tidak dapat membantu. Jangan menyerah, ya!'; if (L.telat) return 'Kita gagal membayar sewa. Minggu depan kita harus lebih hemat.';
  if (antre > L.pembeli * .12 + 2) return `Antrean terlalu panjang sehingga ${antre} orang pergi. Bagian yang paling sibuk adalah ${m[0]}.`;
  if (L.habis > 5) return `Ada ${L.habis} orang yang batal membeli karena menu pilihannya habis. Tambah cadangan bahan.`; if (L.kursi > 6) return `Ada ${L.kursi} orang yang pergi karena tidak mendapat kursi.`;
  if (L.mahal > L.pembeli * .4) return 'Banyak orang menganggap harga kita terlalu mahal.'; if (L.buang > L.omzet * .08) return 'Terlalu banyak bahan yang terbuang. Kurangi cadangannya.'; if (L.untung < 0) return 'Hari ini kita rugi. Periksa kembali upah dan harga jualnya.';
  return 'Tim bekerja dengan baik hari ini. Kerja yang bagus!';
}
function layarLaporan2() {
  const b = (n, v) => v ? `<div class="baris"><div>${n}</div><span class="angka ${v < 0 ? 'minus' : ''}">${rp(v)}</span></div>` : '', beda = L.ratingAkhir - L.ratingAwal, batal = [[L.mahal, 'harga'], [L.penuh + L.pergi, 'antrean'], [L.habis, 'menu habis'], [L.kursi, 'kursi penuh']].filter(x => x[0]);
  tampil('laporan', `<div class="gulir"><h2>Laporan hari ${L.nama}</h2><div class="untung ${L.untung < 0 ? 'rugi' : ''}">${ikon('koin')}<div>Untung bersih<b class="angka">${rp(L.untung)}</b></div></div>
    ${b(`Penjualan kepada ${L.pembeli} pembeli`, L.omzet)}${b('Tip', L.tip)}${b('Bahan terpakai', -L.modal)}${b('Bahan terbuang', -L.buang)}${b('Biaya kurir', -L.kurir)}${b('Bunga bon pemasok', -L.bungaBon)}${b('Upah tim', -L.upah)}${b('Biaya siasat', -L.promo)}${b('Kejadian hari ini', L.lain)}${b('Bayar sewa mingguan', -L.sewa)}${L.telat ? `<div class="baris"><div class="minus">Sewa ${rp(L.tagih)} gagal dibayar<small>${S.bangkrut ? 'Ini kegagalan kedua berturut-turut, jadi kiosmu ditutup.' : 'Tagihan ditambah denda 20%. Jika minggu depan gagal lagi, kiosmu ditutup.'}</small></div></div>` : ''}
    <div class="baris"><div>Kesibukan tim<div class="nilai" style="max-width:none">${L.macet.map(([k, r]) => E2.bagian[k].nama + batang(r, r > .95 ? 'm' : r > .75 ? 'k' : '')).join('')}</div></div></div>
    ${batal.length ? `<div class="baris"><div>Batal membeli<small>${batal.map(x => `${x[0]} karena ${x[1]}`).join(', ')}</small></div><span class="angka">${batal.reduce((a, x) => a + x[0], 0)} orang</span></div>` : ''}
    <div class="baris"><div>Rating</div><span class="angka">${des(L.ratingAkhir)} (${beda >= 0 ? '+' : '-'}${des(Math.abs(beda))})</span></div>
    <div class="saran">${wajah('dudu')}<span>${evaluasi2()}</span></div></div><div class="bawahan">${tombol('besok', S.bangkrut ? 'Lanjut' : 'Hari berikutnya')}</div>`);
}
const BARU2 = { 2: ['i-tim', 'Bagian Tim dan Kios sekarang terbuka. Kamu dapat merekrut orang baru, melatih mereka, dan membeli alat.', 'jadwal'], 4: ['p-senin', 'Si Senin membuka kios di seberang jalan! Bagian Siasat sekarang terbuka supaya kamu dapat menghadapinya.', 'siasat'] };
function layarMisi2() {
  const m = beres.shift(), n = E2.misi.indexOf(m) + 2, b = BARU2[n], l = E2.misi[n - 1]; BUNYI.menang();
  tampil('misi', `<div class="gulir tengah">${ikon(b ? b[0] : 'bintang')}<h2>Misi ${n - 1} selesai!</h2><p>Kamu mendapat hadiah ${rp(m.hadiah)}.${b ? ' ' + b[1] : ''}</p><div class="misi" style="text-align:left"><div><b>Misi ${n}: ${l.nama}</b>${l.tugas}</div></div></div><div class="bawahan">${tombol('besok', 'Lanjut')}</div>`); tab = b ? b[2] : l.tab;
}
function besok2() {
  if (S.bangkrut) { let ada = null; try { ada = localStorage.getItem(SIMPAN + '-minggu'); } catch {} return tampil('yakin', `<div class="gulir tengah">${ikon('p-senin')}<h2>Kiosmu ditutup</h2><p>Kamu gagal membayar sewa dua minggu berturut-turut. ${ada ? 'Kamu dapat mengulang dari awal minggu ini dengan rencana yang lebih baik.' : ''}</p></div><div class="bawahan"><button class="tbl" data-aksi="babak2" data-k="langsung">Ulangi Babak 2</button>${ada ? tombol('ulangMinggu', 'Ulangi minggu ini') : ''}</div>`); }
  if (beres.length) return layarMisi2(); if (layar === 'laporan') tab = 'jadwal'; layarKelola();
}
AKSI.tamat2 = () => {
  const t = S.riwayat.reduce((a, b) => b.untung > a.untung ? b : a); S.tamat = true; simpan(); BUNYI.menang(); const b = (n, v) => `<div class="baris" style="text-align:left"><div>${n}</div><span class="angka">${v}</span></div>`;
  tampil('tamat', `<div class="gulir tengah">${ikon('coffeeshop')}<h2>Coffee shop pertama Bubu!</h2><p>Kamu mengumpulkan modalnya dalam ${S.riwayat.length} hari.</p>${b('Pembeli dilayani', `${S.total.pembeli} orang`)}${b('Hari paling untung', `hari ke-${t.hari}, ${rp(t.untung)}`)}${b('Rating', des(S.rating))}<p class="pudar">Di Babak 3, kamu menata ruangan coffee shop sendiri.</p></div><div class="bawahan"><button class="tbl" data-aksi="bebas">Tetap di kios</button>${tombol('babak3', 'Mulai Babak 3')}</div>`);
};

// ---------- satu hari ----------
function bukaKios() {
  pilihSlot = null; simpan(); hari = new K2.Hari(S); tokoh = []; teks = []; tertunda = null; $('#aAntre small').textContent = 'menunggu'; $('#aLaku small').textContent = 'dilayani';
  $('#stok').innerHTML = K2.BAG.map(b => `<div class="ubin" data-b="${b}"><span></span><small>${E2.bagian[b].nama.toLowerCase()}</small></div>`).join('') + `<div class="stokan">${ikon('i-stok')}<button data-aksi="kurir">Kirim bahan<small></small></button></div>`; aturLaju(laju); kembaliMain();
}
function selesaiHari2() {
  L = hari.tutupBuku(); hari = null; beres = S.bangkrut ? [] : K2.selesaikanMisi(S); K2.hariBaru(S); tokoh = []; lihatSif = 'pagi';
  if (!S.bangkrut) { simpan(); if (S.hari % 7 === 1) try { localStorage.setItem(SIMPAN + '-minggu', JSON.stringify(S)); } catch {} } layarLaporan2();
}
function hud2() {
  isi($('#aLaku span'), hari.catat.pembeli); isi($('#aAntre span'), hari.antre.length + hari.tunggu.length); const c = hari.catat; isi($('#aPergi span'), c.pergi + c.mahal + c.habis + c.penuh + c.kursi);
  for (const b of K2.BAG) { const e = $(`#stok [data-b=${b}]`), n = b === 'kasir' ? hari.antre.length : hari.tugas[b].length + (hari.kerja[b] ? 1 : 0); isi(e.children[0], n); e.style.background = n > 4 ? '#ffd6d6' : ''; }
  const k = $('#stok [data-aksi=kurir]'), n = hari.biayaKurir(); isi(k.children[0], n ? rp(n) : 'stok aman'); k.disabled = !n || !hari.buka || S.uang < n; k.parentElement.classList.toggle('habis', !!n);
}
function kejadian2(a) {
  const o = a.p && tokoh.find(o => o.id === a.p.id), pulang = (kata, x = {}) => o && Object.assign(o, { p: null, pulang: true, arah: 1, kata, ...x });
  switch (a.k) {
    case 'datang': tokoh.push({ id: a.p.id, tipe: a.p.tipe, warna: a.p.id % 2, x: W + 60, y: tempat(Math.max(0, hari.antre.indexOf(a.p)), E2.antreMaks).y, p: a.p }); break;
    case 'bayar': BUNYI.laku(); if (o) apung(o.x, o.y - 150 - a.p.id % 3 * 20, '+' + rp(a.uang)); break;
    case 'saji':
      senang = .7; if (a.p.ingin) { const pakai = new Set(hari.duduk.map(p => p.kursi)); let i = 0; while (pakai.has(i)) i++; a.p.kursi = i; tokoh = tokoh.filter(q => q !== o); } else pulang(a.lambat ? 'Agak lama, ya.' : a.bintang > 4.2 && Math.random() < .25 ? 'Enak sekali!' : null, { bawa: a.p.pesan[0] }); break;
    case 'bangkit': { const m = tempatMeja((a.p.kursi || 0) >> 1); if (tata !== 'dekat') tokoh.push({ id: 'b' + a.p.id, tipe: a.p.tipe, warna: a.p.id % 2, x: m.x, y: m.y, pulang: true, arah: 1, tetapY: m.y }); break; }
    case 'ngambek': BUNYI.buruk(); pulang('Terlalu lama!'); break;
    case 'mahal': lewat(a.tipe, 'Mahal sekali.'); break; case 'habis': lewat(a.tipe, 'Menunya habis.'); break; case 'penuh': lewat(a.tipe, 'Antreannya panjang.'); break; case 'kursi': lewat(a.tipe, 'Kursinya penuh.'); break;
    case 'sif': BUNYI.kabar(); apung(W / 2, H * .3, 'Sif sore dimulai', '#ffd042', 2.6); break;
    case 'tawaran': BUNYI.kabar(); layarKejadian(); break;
  }
}
const tempatTunggu = i => { const k = tataKios(); return { x: k.x - 172 + i % 6 * 50, y: k.y + 34 + (i / 6 | 0) * 20 }; };
function gerak2(dt) {
  for (const o of tokoh) {
    if (o.pulang) { o.y = o.lewat ? jalurLewat() : o.tetapY ?? o.y; o.x += o.arah * (o.lewat ? 95 : 140) * dt; o.jalan = true; continue; }
    const i = hari.antre.indexOf(o.p), u = i >= 0 ? tempat(i, E2.antreMaks) : tempatTunggu(Math.max(0, hari.tunggu.indexOf(o.p))), dx = u.x - o.x, dy = u.y - o.y, j = Math.hypot(dx, dy), v = 340 * dt; o.jalan = j > 2; o.kanan = o.jalan ? dx > 3 : !!u.kanan; if (j <= v) { o.x = u.x; o.y = u.y; } else { o.x += dx / j * v; o.y += dy / j * v; }
  }
  tokoh = tokoh.filter(o => o.x > -90 && o.x < W + 90);
}
function gambar2() {
  gambarLatar(S.cuaca, waktu, S.lokasi); gambarAwan(S.cuaca, waktu); if (K2.terbuka(S, 'siasat')) gambarKiosSenin();
  for (const o of tokoh) if (o.lewat) gambarPembeli(o, waktu, .84);
  gambarKios(waktu, S, hari, senang > 0); gambarHiasan(S);
  const kursi = []; if (hari) for (const p of hari.duduk) kursi[p.kursi] = p; gambarMeja(S, waktu, kursi);
  for (const o of tokoh.filter(o => !o.lewat).sort((a, b) => a.y - b.y)) { gambarPembeli(o, waktu, .92); if (o.bawa) benda(g, o.bawa, o.x + 24, o.y - 26, .55); }
  for (const o of tokoh) if (o.p) { const p = o.p, antre = p.tahap === 'antre'; g.save(); g.translate(o.x, o.y - 92); const kb = antre ? tata === 'sempit' && H < 640 && hari.antre.indexOf(p) > 1 ? .7 : .88 : .66; g.scale(kb, kb); balonPesan(0, 0, p.pesan.find((_, i) => i >= p.siap) || p.pesan[0], Math.max(0, p.sabar / p.maks), antre && p.proses > 0 ? p.proses : null); g.restore(); }
  for (const o of tokoh) if (o.kata) balonKata(o.x, o.y - (o.lewat ? o.naik ? 114 : 84 : 94), o.kata);
  if (S.cuaca === 'hujan') gambarHujan(waktu); const jam = hari ? Math.min(1, hari.t / hari.lama) : 0; if (jam > .6) { g.fillStyle = `rgba(255,110,60,${(jam - .6) * .4})`; g.fillRect(0, 0, W, H); } gambarTeks();
}
