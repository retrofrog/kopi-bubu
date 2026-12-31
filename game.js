// Alur permainan, tombol, dan layar.
const $ = s => document.querySelector(s), rp = n => (n < 0 ? '-' : '') + 'Rp' + Math.abs(Math.round(n)).toLocaleString('id-ID'), rb = n => (n < 0 ? '-' : '') + 'Rp' + (Math.abs(n) >= 999500 ? (Math.abs(n) / 1e6).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + ' jt' : Math.round(Math.abs(n) / 1000) + ' rb'), SIMPAN = 'kopi-bubu', des = n => n.toFixed(1).replace('.', ',');
let S = null, hari = null, L = null, layar = 'judul', waktu = 0, senang = 0, uangTampil = 0, tertunda = null, tab = 'lokasi', laju = 1;
let keMenu = false; // setelah memilih menu, panel bergulir ke isinya
let tokoh = [], teks = [], bisu = false;
const ikon = (n, x = '') => `<img src="${berkas(n)}" alt=""${x}>`;

const baca = () => { try { return perbaruiSimpanan(JSON.parse(localStorage.getItem(SIMPAN))); } catch { return null; } };
const simpan = () => { try { localStorage.setItem(SIMPAN, JSON.stringify(S)); } catch {} };
try { bisu = localStorage.getItem(SIMPAN + '-bisu') === '1'; } catch {}

// suara
let ac = null;
function nada(f, d = .12, tipe = 'triangle', v = .12, tunda = 0, ke = f) {
  if (bisu) return; try {
    ac ||= new AudioContext(); if (ac.state !== 'running') ac.resume();
    const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + tunda; o.type = tipe; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ke, t + d);
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d);
  } catch {}
}
const BUNYI = {
  laku: () => { nada(1047, .07, 'square', .025); nada(1397, .14, 'square', .025, .06); }, buruk: () => nada(240, .3, 'triangle', .1, 0, 130), klik: () => nada(560, .05, 'sine', .08),
  beli: () => [523, 659, 784].forEach((f, i) => nada(f, .14, 'triangle', .1, i * .07)), kabar: () => [659, 880].forEach((f, i) => nada(f, .18, 'triangle', .12, i * .12)), menang: () => [523, 659, 784, 1047].forEach((f, i) => nada(f, .25, 'triangle', .12, i * .1)),
};

// ---------- layar ----------
const lembar = $('#lembar'), panel = $('#panel');
function mode(m) { layar = m; $('#main').className = m === 'kelola' || (m !== 'main' && !hari && m !== 'judul' && m !== 'yakin') ? 'kelola' : hari ? 'main' : ''; $('#hud').style.visibility = m === 'judul' || m === 'yakin' ? 'hidden' : 'visible'; ukur($('#main').className === 'kelola'); }
function tampil(nama, isi) { lembar.innerHTML = `<div class="jendela" role="dialog" aria-modal="true">${isi}</div>`; lembar.classList.add('ada'); mode(nama); hud(); if (papanKetik) (lembar.querySelector('.utama:not(:disabled)') || lembar.querySelector('button:not(:disabled)'))?.focus(); }
function tutupLembar() { lembar.classList.remove('ada'); lembar.innerHTML = ''; }
const tombol = (aksi, s, x = '') => `<button class="tbl utama" data-aksi="${aksi}" ${x}>${s}</button>`;

function layarJudul() {
  const s = baca(); S = hari ? S : null; // layar judul memakai latar gerobak
  tampil('judul', `<div class="gulir tengah">${ikon('p-bubu')}<h1>Kopi Bubu</h1><p>Kelola gerobak kopi milik Bubu sampai menjadi perusahaan kopi terbesar di Indonesia.</p></div>
    <div class="bawahan">${s ? `<button class="tbl" data-aksi="ulang">Mulai dari awal</button>${tombol('lanjut', s.babak === 6 ? `Lanjutkan triwulan ke-${s.triwulan}` : s.babak === 5 ? `Lanjutkan bulan ke-${s.bulan}` : s.babak === 4 ? `Lanjutkan minggu ke-${s.minggu}` : `Lanjutkan hari ke-${s.hari}`)}` : tombol('baru', 'Mulai bermain')}</div><div class="bawahan" style="padding-top:0"><button class="tbl" data-aksi="pilihBabak">Pilih babak</button></div>`);
}
function layarYakin() { tampil('yakin', `<div class="gulir"><h2>Mulai dari awal?</h2><p>Permainanmu yang tersimpan akan dihapus dan tidak dapat dikembalikan.</p></div><div class="bawahan"><button class="tbl" data-aksi="judul">Batal</button>${tombol('baru', 'Hapus dan mulai')}</div>`); }

const tempat_ = k => D.lokasi[k].nama.toLowerCase();
const kisaran = n => { const a = D.acak; return `${Math.round(n * (1 - a))}-${Math.round(n * (1 + a))}`; };
const jatah = p => Math.min(1, p.sanggup / Math.max(1, p.pembeli)); // bagian pembeli yang sempat dilayani
const butuhBahan = (p, b) => Math.ceil(p.bahan[b] * jatah(p) * 1.1);
const bahanBuka = () => Object.keys(D.bahan).filter(b => b !== 'es' || S.up.boks);
// Saran Dudu: [kalimat, bagian yang perlu dibuka]
function saran(p) {
  if (S.kataDudu) return [S.kataDudu, null];
  if (S.misi === 2 && !masuk(S).length) return ['Pilih satu karyawan untuk membantu Bubu hari ini.', 'tim'];
  if (S.misi === 3 && !S.up.boks) return ['Dengan kotak es, kita dapat menjual es kopi susu.', 'alat'];
  const lelah = masuk(S).find(k => S.tim[k].tenaga < D.tenaga.lelah), tim = terbuka(S, 'tim');
  if (lelah) return [`${D.tim[lelah].nama} kelelahan sehingga kerjanya melambat. Sebaiknya dia libur hari ini.`, 'tim'];
  if (sisaHari(S) < 2 && S.uang < tagihan(S)) return [`Cicilan ${rp(tagihan(S))} jatuh tempo ${sisaHari(S) ? 'besok' : 'malam ini'}, tetapi uang kita belum cukup. Kita harus berhemat.`, null];
  if (S.misi >= 3 && S.kondisi < D.rawat.jelek) return ['Gerobak kita mulai aus sehingga kerja tim melambat. Lakukan servis sebelum gerobaknya rusak.', 'alat'];
  if (S.misi === 5 && !adaLawan(S) && lokasiBuka(S, S.lawan.lokasi)) return [`Hari ini Kopi Senin berjualan di ${tempat_(S.lawan.lokasi)}. Berjualanlah di sana untuk menyelesaikan misi.`, 'lokasi'];
  if (adaLawan(S) && hargaRata(S) > S.lawan.harga + .12) return ['Harga Kopi Senin jauh lebih murah. Turunkan harga atau gunakan biji kopi yang lebih bermutu.', 'harga'];
  if (akhirPekan(S) && S.lokasi === 'kantor') return ['Hari ini kantor libur. Sebaiknya kita pindah ke tempat lain.', 'lokasi'];
  if (S.cuaca === 'hujan' && S.lokasi === 'taman') return ['Taman sepi saat hujan. Sebaiknya kita pindah ke tempat lain.', 'lokasi'];
  if (p.pembeli > p.sanggup * 1.2) return tim && masuk(S).length < muatTim(S) ? ['Calon pembeli lebih banyak daripada yang sanggup kita layani. Kita perlu menambah karyawan.', 'tim'] : ['Kita tidak akan sanggup melayani semua pembeli. Harga dapat dinaikkan sedikit.', 'harga'];
  if (S.misi > 2 && masuk(S).length && p.sanggup > p.pembeli * 1.7) return ['Pembeli hari ini sedikit. Kamu dapat menghemat gaji dengan meliburkan karyawan.', 'tim'];
  if (bahanBuka().some(b => S.stok[b] < butuhBahan(p, b) * .8)) return ['Stok bahan belum cukup untuk hari ini.', 'stok'];
  if (S.pasar.kopi < .85 && S.stok.kopi < butuhBahan(p, 'kopi') * 1.5) return ['Harga kopi sedang murah. Ini saat yang baik untuk menambah persediaan.', 'stok'];
  if (S.misi === 8) return [`Kita sudah menjual ${S.total.gelas} dari ${D.misi[7].target} gelas. Lokasi yang ramai membuat misi ini lebih cepat selesai.`, 'lokasi'];
  return ['Persiapan kita sudah cukup. Gerobak siap dibuka.', null];
}
function peluangRata(m) { const s = D.lokasi[S.lokasi].siapa, j = Object.values(s).reduce((a, b) => a + b); return Object.keys(s).reduce((n, t) => n + s[t] / j * peluangBeli(S, t, m), 0); }
const batang = (n, k = '') => `<div class="batang ${k}"><i style="width:${Math.round(Math.max(0, Math.min(1, n)) * 100)}%"></i></div>`;
const beli = (aksi, k, harga) => `<button class="tbl hijau angka" data-aksi="${aksi}" data-k="${k}" ${S.uang < harga ? 'disabled' : ''}>${rp(harga)}</button>`;
const FOTO = { kampus: 'kampus', kantor: 'kantor0', taman: 'pohon', stasiun: 'stasiun' }, ALAT = { boks: 'kotakes', teko: 'teko-emas', spanduk: 'spanduk', bangku: 'bangku', meja: 'meja', gudang: 'i-stok' };
function tren(b) { const n = Math.round((S.pasar[b] - 1) * 100); return Math.abs(n) < 5 ? 'harga biasa' : `<b class="${n > 0 ? 'minus' : 'plus'}">${n > 0 ? 'naik' : 'turun'} ${Math.abs(n)}%</b>`; }
const BAGIAN = {
  lokasi: ['Lokasi', () => '<p>Keramaian bergantung pada hari dan cuaca. Makin sering kamu berjualan di satu tempat, makin banyak pelanggan tetapmu.</p>' + Object.entries(D.lokasi).map(([k, l]) => {
    const buka = lokasiBuka(S, k), lg = Math.round(S.langganan[k] * 100), n = Math.round(peminat(S, k));
    return `<button class="kartu ${S.lokasi === k ? 'aktif' : ''} ${buka ? '' : 'tutup'}" data-aksi="lokasi" data-k="${k}" aria-pressed="${S.lokasi === k}" ${buka ? '' : 'disabled'}><div class="foto">${ikon(FOTO[k])}</div><div class="teks">${l.nama}<small>${buka ? l.info : `Tempat ini terbuka jika ratingmu mencapai ${des(l.rating)}.`}</small>${buka ? `<small>Sewa ${rp(l.sewa)}${lg ? `, pelanggan tetap +${lg}%` : ''}</small>` : ''}${adaLawan(S, k) ? '<small class="minus">Kopi Senin ada di sini</small>' : ''}</div>${buka ? `<div class="kanan angka">± ${n}<small>orang</small></div>` : ''}</button>`;
  }).join('')],
  stok: ['Stok', p => (terbuka(S, 'biji') ? `<p>Pilih pemasok biji kopi. Mutu stokmu sekarang ${des(S.mutu)} dari 5.</p><div class="biji">${Object.entries(D.biji).map(([k, q]) => `<button data-aksi="biji" data-k="${k}" aria-pressed="${S.biji === k}"><b>${q.nama}</b><small>${q.info}</small></button>`).join('')}</div>` : '') + `<button class="tbl hijau lebar" data-aksi="cukupi" ${bahanBuka().every(b => S.stok[b] >= butuhBahan(p, b)) ? 'disabled' : ''}>${bahanBuka().every(b => S.stok[b] >= butuhBahan(p, b)) ? 'Stok sudah sesuai perkiraan' : 'Beli sesuai perkiraan'}</button><p></p>` + bahanBuka().map(b => { const q = D.bahan[b], n = butuhBahan(p, b), r = S.stok[b] / Math.max(1, n); return `<div class="kartu">${ikon(b)}<div class="teks">${q.nama}<small>${rp(hargaBahan(S, b))}, ${tren(b)}</small><small>Perlu sekitar ${n}</small>${batang(r, r < .5 ? 'm' : r < .9 ? 'k' : '')}</div>
    <div class="atur"><button data-aksi="stok" data-k="${b}" data-n="-5" aria-label="Kurangi ${q.nama}" ${S.belanja[b] <= 0 ? 'disabled' : ''}>−</button><b>${S.stok[b]}</b><button data-aksi="stok" data-k="${b}" data-n="5" aria-label="Tambah ${q.nama}" ${maksBeli(S, b) < 1 ? 'disabled' : ''}>+</button></div></div>`; }).join('') + `<div class="gudang"><span>Gudang</span>${batang(isiGudang(S) / muatGudang(S), isiGudang(S) > muatGudang(S) * .9 ? 'm' : 'k')}<b class="angka">${isiGudang(S)}/${muatGudang(S)}</b></div><p>Kopi tahan lama. Susu basi setelah dua hari, dan sisa es mencair setiap malam.${S.susuLama ? ` Sebanyak ${Math.min(S.susuLama, S.stok.susu)} porsi susu harus habis hari ini.` : ''}</p>`],
  harga: ['Harga', () => `<p>Persentase di bawah ini berlaku untuk pembeli di ${D.lokasi[S.lokasi].nama.toLowerCase().replace('depan ', '')}.</p>${adaLawan(S) ? `<div class="kartu lawan">${ikon('w-senin')}<div class="teks">Kopi Senin<small>Harganya ${Math.abs(Math.round((S.lawan.harga - 1) * 100)) < 3 ? 'sama dengan harga biasa' : `${Math.abs(Math.round((S.lawan.harga - 1) * 100))}% di ${S.lawan.harga < 1 ? 'bawah' : 'atas'} harga biasa`}, sedangkan hargamu ${Math.round(hargaRata(S) * 100)}% dari harga biasa.</small>${batang(bagianBubu(S))}</div><div class="kanan angka">${Math.round(bagianBubu(S) * 100)}%<small>memilihmu</small></div></div>` : ''}` + menuBuka(S).map(m => { const n = peluangRata(m); return `<div class="kartu harga" data-menu="${m}">${ikon(m)}<div class="teks">${D.menu[m].nama}<small>Untung ${rp(S.harga[m] - modal(S, m))} per gelas</small></div>
    <div class="atur"><button data-aksi="harga" data-k="${m}" data-n="-500" aria-label="Turunkan harga ${D.menu[m].nama}" ${S.harga[m] <= 1000 ? 'disabled' : ''}>−</button><b>${rp(S.harga[m])}</b><button data-aksi="harga" data-k="${m}" data-n="500" aria-label="Naikkan harga ${D.menu[m].nama}" ${S.harga[m] >= 30000 ? 'disabled' : ''}>+</button></div>
    <div class="bawah">${batang(n, n < .4 ? 'm' : n < .7 ? 'k' : '')}<span><b class="angka">${Math.round(n * 100)}%</b> bersedia membeli</span></div></div>`; }).join('')],
  tim: ['Tim', () => `<p>${muatTim(S) > 1 ? 'Dua karyawan' : 'Satu karyawan'} dapat bekerja hari ini. Gaji dibayar hanya jika mereka bekerja, dan tenaga mereka pulih saat libur.</p>` + Object.entries(D.tim).map(([k, o]) => { const q = S.tim[k], penuh = !q.masuk && muatTim(S) > 1 && masuk(S).length >= muatTim(S); return `<button class="kartu ${q.masuk ? 'aktif' : ''}" data-aksi="tim" data-k="${k}" aria-pressed="${q.masuk}" ${penuh ? 'disabled' : ''}><div class="foto">${ikon('w-' + k)}</div><div class="teks">${o.nama}<small>${o.info}</small><div class="nilai">Cepat${batang((4.6 - o.lama * D.latih.cepat ** q.cepat) / 3.2)}Ramah${batang(ramahOrang(S, k) / 5)}Tenaga${batang(q.tenaga / 100, q.tenaga < D.tenaga.lelah ? 'm' : 'k')}</div></div><div class="kanan">${q.masuk ? 'Bekerja' : 'Libur'}<small class="angka">${rp(gajiOrang(S, k))}</small></div></button>${terbuka(S, 'latih') ? `<div class="latih">${['cepat', 'ramah'].map(a => `<button data-aksi="latih" data-k="${k}" data-n="${a}" ${q[a] >= D.latih.maks || S.uang < biayaLatih(S, k) || a === 'ramah' && ramahOrang(S, k) >= 5 ? 'disabled' : ''}>Latih ${a === 'cepat' ? 'kecepatan' : 'keramahan'}<small class="angka">${q[a] >= D.latih.maks || a === 'ramah' && ramahOrang(S, k) >= 5 ? 'Sudah maksimal' : rp(biayaLatih(S, k))}</small></button>`).join('')}</div>` : ''}`; }).join('')],
  promo: ['Promosi', () => '<p>Promosi tidak berguna jika kamu sudah tidak sanggup melayani antrean.</p>' + Object.entries(D.promo).map(([k, o]) => `<div class="kartu">${ikon(k === 'brosur' ? 'brosur' : 'e-selebgram')}<div class="teks">${o.nama}<small>${o.info}</small></div>${promoAktif(S, k) ? `<div class="kanan">Aktif<small>${S.promo[k] > S.hari ? `sisa ${S.promo[k] - S.hari + 1} hari` : 'hari ini'}</small></div>` : beli('promo', k, o.harga)}</div>`).join('')],
  alat: ['Alat', () => `<div class="kartu">${ikon('e-rusak')}<div class="teks">Servis gerobak<small>Kondisi ${Math.round(S.kondisi)}%. ${S.kondisi < D.rawat.parah ? 'Gerobak dapat rusak kapan saja.' : S.kondisi < D.rawat.jelek ? 'Kerja tim melambat 20%.' : 'Gerobak masih berfungsi dengan baik.'}</small>${batang(S.kondisi / 100, S.kondisi < D.rawat.parah ? 'm' : S.kondisi < D.rawat.jelek ? 'k' : '')}</div>${biayaServis(S) ? beli('servis', 'g', biayaServis(S)) : ''}</div><p>Alat di bawah ini cukup dibeli satu kali dan langsung digunakan.</p>` + Object.entries(D.upgrade).map(([k, u]) => `<div class="kartu ${S.up[k] ? 'aktif' : ''}">${ikon(ALAT[k])}<div class="teks">${u.nama}<small>${u.efek}</small></div>${S.up[k] ? '<div class="kanan">Dimiliki</div>' : beli('upgrade', k, u.harga)}</div>`).join('')],
};
function layarKelola() {
  if (S.babak === 6) return layarKelola6(); if (S.babak === 5) return layarKelola5(); if (S.babak === 4) return layarKelola4(); if (S.babak === 3) return layarKelola3();
  $('#main').classList.remove('menata'); if (S.babak === 2) return layarKelola2();
  // panel di samping atau di bawah adegan, jadi akibat pilihan langsung terlihat
  S.belanja ||= { kopi: 0, susu: 0, es: 0 }; if (!terbuka(S, tab)) tab = 'lokasi';
  const lama = panel.querySelector('.daftar'), sama = lama && lama.dataset.tab === tab, py = panel.scrollTop, a = panel.contains(document.activeElement) && document.activeElement.dataset, kunci = a?.aksi && `[data-aksi="${a.aksi}"]${a.k ? `[data-k="${a.k}"]` : ''}${a.n ? `[data-n="${a.n}"]` : ''}`;
  tutupLembar(); mode('kelola');
  const p = perkiraan(S), [kata, ke] = saran(p), m = D.misi[S.misi - 1], [n, t] = kemajuan(S), fmt = v => m.rupiah ? rp(v) : m.ukur === 'rating' ? des(Math.floor(v * 10 + 1e-6) / 10) : v, siap = S.tamat || S.uang >= D.target && S.misi === D.misi.length;
  panel.innerHTML = `<div class="kepala"><div class="hari">${ikon(S.cuaca)}<h2>${namaHari(S)}<small>Hari ke-${S.hari}, cuaca ${D.cuaca[S.cuaca].nama.toLowerCase()}</small></h2></div>
    ${S.tamat ? '' : `<button class="misi" data-aksi="tab" data-k="${m.tab}"><div><b>Misi ${S.misi}: ${m.nama}</b>${m.tugas}<div class="maju"><i style="width:${Math.max(0, Math.min(1, n / t)) * 100}%"></i></div></div><span class="angka">${m.rupiah ? Math.floor(Math.max(0, n / t) * 100) + '%' : `${fmt(n)}/${fmt(t)}`}</span></button>`}
    <div class="kabar"><span>${ikon(S.besok)}Besok mungkin ${D.cuaca[S.besok].nama.toLowerCase()}</span><span class="${S.uang < tagihan(S) && sisaHari(S) < 3 ? 'awas' : ''}">${ikon('cicilan')}${lunas(S) ? 'Cicilan lunas' : `Cicilan ${rb(tagihan(S))}, ${sisaHari(S) ? `${sisaHari(S)} hari lagi` : 'malam ini'}`}</span>${terbuka(S, 'lawan') ? `<span class="${adaLawan(S) ? 'awas' : ''}">${ikon('w-senin')}Kopi Senin: ${tempat_(S.lawan.lokasi)}</span>` : ''}</div>
    ${tutorAktif() ? '' : `<${ke ? `button data-aksi="tab" data-k="${ke}"` : 'div'} class="saran">${ikon('w-dudu')}<span>${kata}</span></${ke ? 'button' : 'div'}>`}
    </div><div class="lengket"><div class="kira"><div class="ubin">${kisaran(p.pembeli)}<small>calon pembeli</small></div><div class="ubin ${p.pembeli > p.sanggup * 1.2 ? 'awas' : ''}">${Math.round(p.sanggup)}<small>sanggup dilayani</small></div><div class="ubin ${p.untung < 0 ? 'awas' : ''}">${rb(p.untung)}<small>perkiraan untung</small></div></div><div class="menu" role="tablist">${Object.entries(BAGIAN).map(([k, [nama]]) => `<button role="tab" aria-selected="${tab === k}" data-aksi="tab" data-k="${k}" ${terbuka(S, k) ? '' : 'disabled'}>${ikon('i-' + k)}${terbuka(S, k) ? nama : `Misi ${D.buka[k]}`}${ke === k && tab !== k && !tutorAktif() ? '<span class="tanda">!</span>' : ''}</button>`).join('')}</div></div>
    <div class="daftar" role="tabpanel" data-tab="${tab}">${BAGIAN[tab][1](p)}</div>
    <div class="kaki">${siap ? '<button class="tbl hijau" data-aksi="tamat">Buka kios</button>' : ''}${S.stok.kopi ? tombol('buka', 'Buka gerobak') : tombol('tab', 'Beli bahan dahulu', 'data-k="stok"')}</div>`;
  panel.scrollTop = sama ? py : keMenu ? panel.querySelector('.kepala').offsetHeight : 0; keMenu = false;
  if (kunci) panel.querySelector(kunci)?.focus({ preventScroll: true }); hud();
}
function evaluasi() {
  const batal = L.pergi + L.penuh;
  if (S.bangkrut) return 'Maaf, kali ini aku tidak dapat membantu. Jangan menyerah, ya!';
  if (L.lunas) return 'Cicilan gerobak sudah lunas! Mulai sekarang, semua untung menjadi tabungan kita.';
  if (L.telat) return 'Kita gagal membayar cicilan. Minggu depan kita harus lebih hemat.';
  if (L.habis > 3) return `Ada ${L.habis} orang yang batal membeli karena bahan habis. Siapkan stok lebih banyak besok.`;
  if (batal > L.gelas * .2 + 2) return `Ada ${batal} orang yang batal membeli karena antrean terlalu lama. Kita perlu menambah karyawan atau alat.`;
  if (L.mahal > L.gelas * .6) return `Ada ${L.mahal} orang yang pergi karena harganya terlalu mahal bagi mereka.`;
  if (L.untung < 0) return 'Hari ini kita rugi. Periksa kembali sewa, gaji, dan bahan yang terbuang.';
  if (L.basi > 8000) return `Ada ${L.susuBasi} porsi susu yang basi. Beli susu secukupnya untuk satu hari.`;
  if (L.lawan && !L.lawan.unggul) return 'Kopi Senin lebih ramai daripada kita. Harga, rating, dan mutu kopi menentukan pilihan pembeli.';
  if (L.cair > 8000) return `Ada ${L.esCair} porsi es yang mencair. Beli es secukupnya besok.`;
  return L.gelas ? 'Penjualan hari ini lancar. Kerja yang bagus!' : 'Hari ini belum ada yang membeli. Mari kita coba lagi besok.';
}
function layarLaporan() {
  if (L.babak === 6) return layarLaporan6(); if (L.babak === 5) return layarLaporan5(); if (L.babak === 4) return layarLaporan4(); if (L.babak === 3) return layarLaporan3();
  if (L.babak === 2) return layarLaporan2();
  const b = (n, v) => v ? `<div class="baris"><div>${n}</div><span class="angka ${v < 0 ? 'minus' : ''}">${rp(v)}</span></div>` : '', beda = L.ratingAkhir - L.ratingAwal, batal = L.mahal + L.pergi + L.penuh + L.habis;
  tampil('laporan', `<div class="gulir"><h2>Laporan hari ${L.nama}</h2><div class="untung ${L.untung < 0 ? 'rugi' : ''}">${ikon('koin')}<div>Untung bersih<b class="angka">${rp(L.untung)}</b></div></div>
    ${b(`Penjualan ${L.gelas} gelas`, L.omzet)}${b('Tip', L.tip)}${b('Bahan terpakai', -L.modal)}${b('Biaya tambahan beli mendadak', -L.dadakan)}${b(`Es mencair (${L.esCair})`, -L.cair)}${b(`Susu basi (${L.susuBasi})`, -L.basi)}${b('Sewa tempat', -L.sewa)}${b(`Gaji ${L.kerja.map(k => D.tim[k].nama).join(' dan ')}`, -L.gaji)}${b('Kejadian hari ini', L.lain)}${b('Bayar utang ke Dudu', -L.cicil)}${b('Bayar cicilan gerobak', -L.cicilan)}${L.telat ? `<div class="baris"><div class="minus">Cicilan ${rp(L.tagih)} gagal dibayar<small>${S.bangkrut ? 'Ini kegagalan kedua berturut-turut, jadi gerobakmu ditarik.' : 'Tagihan ditambah denda 20%. Jika minggu depan gagal lagi, gerobakmu ditarik.'}</small></div></div>` : ''}${L.lawan ? `<div class="baris"><div>Kopi Senin menjual ${L.lawan.gelas} gelas<small>${L.lawan.unggul ? 'Kamu menjual lebih banyak hari ini.' : 'Kamu belum mengunggulinya hari ini.'}</small></div>${ikon('w-senin', ' style="height:40px;border-radius:20px"')}</div>` : ''}
    ${batal ? `<div class="baris"><div>Batal membeli<small>${[[L.mahal, 'harga'], [L.pergi + L.penuh, 'antrean'], [L.habis, 'bahan habis']].filter(x => x[0]).map(x => `${x[0]} karena ${x[1]}`).join(', ')}</small></div><span class="angka">${batal} orang</span></div>` : ''}
    <div class="baris"><div>Rating</div><span class="angka">${des(L.ratingAkhir)} (${beda >= 0 ? '+' : '-'}${des(Math.abs(beda))})</span></div>
    <div class="saran">${ikon('w-dudu')}<span>${evaluasi()}</span></div></div><div class="bawahan">${tombol('besok', S.bangkrut ? 'Lanjut' : 'Hari berikutnya')}</div>`);
}
// Hal baru yang terbuka setelah sebuah misi selesai, menurut nomor misi berikutnya: [ikon, penjelasan, bagian]
const BARU = {
  2: ['i-tim', 'Bagian Tim sekarang terbuka.', 'tim'], 3: ['i-alat', 'Bagian Alat sekarang terbuka. Mulai sekarang gerobakmu dapat aus, jadi lakukan servis secara berkala.', 'alat'],
  4: ['kopi', 'Kamu sekarang dapat memilih pemasok biji kopi. Mutu kopi memengaruhi rating dan harga yang diterima pembeli.', 'stok'],
  5: ['p-senin', 'Si Senin membuka gerobak pesaing yang berpindah tempat setiap hari. Bagian Promosi juga sekarang terbuka.', 'lokasi'], 6: ['i-tim', 'Kamu sekarang dapat melatih karyawan. Setiap pelatihan juga menaikkan gajinya.', 'tim'],
};
function layarMisi() { // ditampilkan setelah laporan jika ada misi yang selesai
  if (S.babak === 2) return layarMisi2();
  const m = beres.shift(), n = D.misi.indexOf(m) + 2, b = BARU[n], l = D.misi[n - 1]; BUNYI.menang();
  tampil('misi', `<div class="gulir tengah">${ikon(b ? b[0] : 'bintang')}<h2>Misi ${n - 1} selesai!</h2><p>Kamu mendapat hadiah ${rp(m.hadiah)}.${b ? ' ' + b[1] : ''}</p><div class="misi" style="text-align:left"><div><b>Misi ${n}: ${l.nama}</b>${l.tugas}</div></div></div><div class="bawahan">${tombol('besok', 'Lanjut')}</div>`);
  tab = b ? b[2] : l.tab;
}
function layarBangkrut() {
  const ada = !!localStorage.getItem(SIMPAN + '-minggu');
  tampil('yakin', `<div class="gulir tengah">${ikon('p-senin')}<h2>Gerobakmu ditarik</h2><p>Kamu gagal membayar cicilan dua minggu berturut-turut, dan Si Senin membeli gerobakmu. ${ada ? 'Kamu dapat mengulang dari awal minggu ini dengan rencana yang lebih baik.' : ''}</p></div><div class="bawahan"><button class="tbl" data-aksi="baru">Mulai dari awal</button>${ada ? tombol('ulangMinggu', 'Ulangi minggu ini') : ''}</div>`);
}
function layarKejadian() {
  const e = S.babak > 1 ? hari.kejadian() : D.kejadian[hari.tawaran];
  tampil('kejadian', `<div class="gulir tengah">${ikon(e.ikon || 'e-' + hari.tawaran)}<h2>${e.judul}</h2><p>${e.cerita}</p>${e.pilih.map((q, i) => hari.bolehPilih(i) ? '' : `<p class="minus">${q.butuh ? 'Stokmu' : 'Uangmu'} tidak cukup untuk memilih ${q.teks}.</p>`).join('')}</div>
    <div class="bawahan">${e.pilih.map((q, i) => i ? `<button class="tbl" data-aksi="pilih" data-n="${i}" ${hari.bolehPilih(i) ? '' : 'disabled'}>${q.teks}</button>` : tombol('pilih', q.teks, `data-n="0" ${hari.bolehPilih(0) ? '' : 'disabled'}`)).reverse().join('')}</div>`);
}
function layarTamat() {
  const t = S.riwayat.reduce((a, b) => b.untung > a.untung ? b : a);
  tampil('tamat', `<div class="gulir tengah">${ikon('kios')}<h2>Kios pertama Bubu!</h2><p>Kamu mengumpulkan modalnya dalam ${S.riwayat.length} hari.</p>
    <div class="baris" style="text-align:left"><div>Kopi terjual</div><span class="angka">${S.total.gelas} gelas</span></div><div class="baris" style="text-align:left"><div>Hari paling untung</div><span class="angka">hari ke-${t.hari}, ${rp(t.untung)}</span></div><div class="baris" style="text-align:left"><div>Rating</div><span class="angka">${des(S.rating)}</span></div>
    <p class="pudar">Di Babak 2, kamu mengelola kios dengan tim, menu, dan tempat duduk sendiri.</p></div><div class="bawahan"><button class="tbl" data-aksi="bebas">Tetap di gerobak</button>${tombol('babak2', 'Mulai Babak 2')}</div>`);
}
function layarJeda() {
  tampil('jeda', `<div class="gulir"><h2>Istirahat sebentar</h2><p>Jika kamu keluar sekarang, hari ini akan diulang dari pagi.</p></div>
    <div class="bawahan" style="flex-wrap:wrap"><button class="tbl" data-aksi="suara">${bisu ? 'Nyalakan suara' : 'Matikan suara'}</button><button class="tbl" data-aksi="tutup">Tutup lebih cepat</button>${tombol('main', 'Lanjut', 'style="flex-basis:100%"')}</div>`);
}

// ---------- alur ----------
let beres = []; // misi yang baru selesai
function kembaliMain() { tutupLembar(); mode('main'); }
function bukaGerobak() {
  if (S.babak === 6) return bukaTriwulan(); if (S.babak === 5) return bukaBulan(); if (S.babak === 4) return bukaMinggu(); $('#aPergi small').textContent = 'batal'; if (S.babak === 3) return bukaKafe();
  if (S.babak === 2) return bukaKios();
  delete S.belanja; delete S.kataDudu; simpan(); hari = new Hari(S); tokoh = []; teks = []; tertunda = null;
  $('#aAntre small').textContent = 'antre'; $('#aLaku small').textContent = 'terjual'; $('#stok').innerHTML = bahanBuka().map(b => `<div class="stokan" data-b="${b}">${ikon(b)}<b></b><button data-aksi="dadakan" data-k="${b}" aria-label="Beli 5 porsi ${D.bahan[b].nama}">+5<small>${rp(hari.hargaDadakan(b))}</small></button></div>`).join('');
  aturLaju(laju); kembaliMain();
}
function aturLaju(n) { laju = n; document.querySelectorAll('#laju button').forEach(b => { b.classList.toggle('aktif', +b.dataset.n === n); b.setAttribute('aria-pressed', +b.dataset.n === n); }); }
function selesaiHari() {
  if (S.babak === 6) return selesaiTriwulan(); if (S.babak === 5) return selesaiBulan(); if (S.babak === 4) return selesaiMinggu(); if (S.babak === 3) return selesaiHari3();
  if (S.babak === 2) return selesaiHari2();
  L = hari.tutupBuku(); hari = null; beres = S.bangkrut ? [] : selesaikanMisi(S); hariBaru(S); if (S.hari === 2) S.cuaca = 'cerah'; tokoh = [];
  if (perluPinjaman(S)) { pinjam(S); S.kataDudu = `Aku pinjamkan ${rp(D.pinjamanDudu)} supaya kamu dapat berjualan lagi. Kamu dapat mencicilnya dari hasil penjualan.`; }
  if (!S.bangkrut) { simpan(); if (S.hari % 7 === 1) try { localStorage.setItem(SIMPAN + '-minggu', JSON.stringify(S)); } catch {} }
  layarLaporan(); // hari baru langsung disimpan supaya hasil hari ini tidak hilang
}
const kelolaLagi = () => { simpan(); layarKelola(); };
const AKSI = {
  judul: layarJudul, ulang: layarYakin, suara() { bisu = !bisu; try { localStorage.setItem(SIMPAN + '-bisu', bisu ? '1' : '0'); } catch {} layarJeda(); },
  ulangMinggu() { try { localStorage.setItem(SIMPAN, localStorage.getItem(SIMPAN + '-minggu')); } catch {} AKSI.lanjut(); },
  baru() { batalPilih(); S = gameBaru(); try { localStorage.removeItem(SIMPAN + '-minggu'); } catch {} hari = null; uangTampil = S.uang; tab = 'lokasi'; mulaiTutor(); simpan(); layarKelola(); },
  lanjut() { S = baca(); hari = null; uangTampil = S.uang; pilihD = null; pilihR = null; pilihV = null; if (S.babak === 5) tuju('jakarta'); tab = S.babak === 6 ? 'divisi' : S.babak === 5 ? 'wilayah' : S.babak === 4 ? 'cabang' : S.babak === 3 ? 'denah' : S.babak === 2 ? 'jadwal' : 'lokasi'; pilihPos = null; pilihSlot = null; batalPilih(); if ((S.babak === 6 ? S.triwulan : S.babak === 5 ? S.bulan : S.babak === 4 ? S.minggu : S.hari) === 1) mulaiTutor(S.babak); layarKelola(); },
  tab(e) { if (!(S.babak === 6 ? K6 : S.babak === 5 ? K5 : S.babak === 4 ? K4 : S.babak === 3 ? K3 : S.babak === 2 ? K2 : { terbuka }).terbuka(S, e.k)) return; keMenu = tab !== e.k; tab = e.k; delete S.kataDudu; layarKelola(); },
  lokasi(e) { S.lokasi = e.k; tutorCatat.lokasi = true; kelolaLagi(); },
  stok(e) { const b = e.k, n = +e.n, k = beliBahan(S, b, n > 0 ? n : -Math.min(-n, S.belanja[b])); if (k) { S.belanja[b] += k; kelolaLagi(); } },
  biji(e) { if (S.biji !== e.k) { S.biji = e.k; S.belanja.kopi = 0; kelolaLagi(); } }, latih(e) { if (latih(S, e.k, e.n)) { BUNYI.beli(); kelolaLagi(); } }, servis() { if (servis(S)) { BUNYI.beli(); kelolaLagi(); } },
  cukupi() { const p = perkiraan(S); for (const b of bahanBuka()) { const k = butuhBahan(p, b) - S.stok[b]; if (k > 0) S.belanja[b] += beliBahan(S, b, k); } BUNYI.beli(); kelolaLagi(); },
  harga(e) { S.harga[e.k] = Math.max(1000, Math.min(30000, S.harga[e.k] + +e.n)); kelolaLagi(); },
  tim(e) { if (aturMasuk(S, e.k)) kelolaLagi(); }, promo(e) { if (beliPromo(S, e.k)) { BUNYI.beli(); kelolaLagi(); } }, upgrade(e) { if (beliUpgrade(S, e.k)) { BUNYI.beli(); kelolaLagi(); } },
  buka: bukaGerobak, besok() { if (S.babak === 6) return besok6(); if (S.babak === 5) return besok5(); if (S.babak === 4) return besok4(); if (S.babak === 3) return besok3(); if (S.babak === 2) return besok2(); if (S.bangkrut) layarBangkrut(); else if (beres.length) layarMisi(); else { if (S.misi > 2 && layar === 'laporan') tab = 'lokasi'; layarKelola(); } }, laju(e) { aturLaju(+e.n); }, dadakan(e) { if (hari && layar === 'main') hari.beliDadakan(e.k); },
  pilih(e) {
    const s = hari?.pilih(+e.n); if (!s) return; kembaliMain(); const y = S.babak > 2 ? H * .3 : kios ? H * .24 : tataGerobak().y - 214, k = s.split(' '), n = ['sempit', 'kafe', 'peta', 'nusa', 'gedung'].includes(tata) && s.length > 32 ? Math.ceil(k.length / 2) : k.length; // dua baris di layar sempit
    apung(W / 2, y - (n < k.length ? 26 : 0), k.slice(0, n).join(' '), '#ffd042', 3.4); if (n < k.length) apung(W / 2, y, k.slice(n).join(' '), '#ffd042', 3.4);
  },
  tamat() { S.tamat = true; simpan(); BUNYI.menang(); layarTamat(); }, bebas: layarKelola,
  jeda() { if (layar === 'main') layarJeda(); }, main: kembaliMain, tutup() { kembaliMain(); hari.tutupCepat = true; },
  tutorLanjut() { tutorKe++; if (!tutorAktif() && layar === 'kelola') layarKelola(); }, tutorLewati() { tutorKe = -1; if (layar === 'kelola') layarKelola(); },
};
document.addEventListener('click', e => { const b = e.target.closest?.('[data-aksi]'); if (!b || b.disabled || !tutorIzinkan(b)) return; if (!['promo', 'upgrade', 'tamat'].includes(b.dataset.aksi)) BUNYI.klik(); AKSI[b.dataset.aksi]?.(b.dataset); });
// Pemain yang memakai papan ketik langsung diarahkan ke tombol utama di setiap jendela.
let papanKetik = false; addEventListener('pointerdown', () => { papanKetik = false; }); addEventListener('keydown', () => { papanKetik = true; }, true);
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (langkahTutor()) return; if (e.key === 'Escape' || e.key === ' ' && document.activeElement?.tagName !== 'BUTTON') { if (layar === 'main') layarJeda(); else if (layar === 'jeda') kembaliMain(); }
  else if (layar === 'main' && ['1', '2', '4'].includes(e.key)) aturLaju(+e.key);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && layar === 'main' && !langkahTutor()) layarJeda(); });

// ---------- kejadian dari mesin ----------
const apung = (x, y, s, w = '#fff', lama = 1.3) => teks.push({ x, y, s, w, t: 0, lama });
let naikBalon = false; // balon orang lewat berselang tingginya supaya tidak bertumpuk
const lewat = (tipe, s) => { if (tokoh.filter(o => o.lewat).length < 5) tokoh.push({ id: 'l' + Math.random(), tipe, warna: Math.random() * 2 | 0, x: W + 60, y: 0, pulang: true, arah: -1, kata: s, lewat: true, naik: (naikBalon = !naikBalon) }); };
function kejadian(a) {
  if (S.babak === 6) return kejadian6(a); if (S.babak === 5) return kejadian5(a); if (S.babak === 4) return kejadian4(a); if (S.babak === 3) return kejadian3(a);
  if (S.babak === 2) return kejadian2(a);
  const o = a.p && tokoh.find(o => o.id === a.p.id), pergi = (kata, x = {}) => o && Object.assign(o, { antre: null, pulang: true, arah: 1, kata, ...x });
  switch (a.k) {
    case 'datang': tokoh.push({ id: a.p.id, tipe: a.p.tipe, warna: a.p.id % 2, x: W + 60, y: tempat(Math.max(0, hari.antre.indexOf(a.p)), D.antreMaks).y, antre: a.p }); break;
    case 'laku': BUNYI.laku(); senang = .8; if (o) apung(o.x, o.y - 186 - a.p.id % 3 * 22, '+' + rp(a.harga + a.tip), a.tip ? '#ffd042' : '#fff'); pergi(a.bintang >= 5 && Math.random() < .3 ? 'Enak sekali!' : a.lambat ? 'Agak lama, ya.' : null, { bawa: a.p.pesan }); break;
    case 'ngambek': BUNYI.buruk(); pergi('Terlalu lama!'); break;
    case 'mahal': lewat(a.tipe, 'Mahal sekali.'); break;
    case 'habis': lewat(a.tipe, 'Sayang sekali, habis.'); break;
    case 'penuh': lewat(a.tipe, 'Antreannya panjang.'); break;
    case 'tawaran': BUNYI.kabar(); layarKejadian(); break;
  }
}
function isi(e, s) { if (e.textContent !== String(s)) e.textContent = s; }
function hud() {
  if (!S) return; isi($('#uang'), S.babak === 6 ? pendek6(S.uang) : S.babak === 5 ? pendek5(S.uang) : W * Z < 431 && Math.abs(uangTampil) >= (W * Z < 420 ? 1e7 : 1e8) ? jt(uangTampil) : rp(uangTampil)); isi($('#rating'), S.babak === 6 ? Math.round(S.percaya) : S.babak > 3 ? Math.round(S.merek) : des(S.rating)); $('#uang').parentElement.classList.toggle('minus', S.uang < 0); const gm = $('#rating').previousElementSibling, sr = S.babak > 3 ? 'assets/i-promo.webp' : 'assets/bintang.webp'; if (gm.getAttribute('src') !== sr) { gm.src = sr; gm.alt = S.babak > 3 ? S.babak === 6 ? 'Kepercayaan investor' : 'Kekuatan merek' : 'Rating'; } $('#waktu').style.display = $('#btnJeda').style.display = hari ? '' : 'none'; if (!hari) return;
  const f = Math.min(1, hari.t / (hari.lama || D.lamaHari)), j = 7 + f * (hari.lama ? 14 : 10), c = hari.catat; $('#waktu i').style.width = f * 100 + '%'; if (S.babak === 6) return hud6(); if (S.babak === 5) return hud5(); if (S.babak === 4) return hud4();
  isi($('#waktu span'), hari.buka ? `${String(j | 0).padStart(2, '0')}.${j % 1 < .5 ? '00' : '30'}` : 'Tutup'); isi($('#aLaku span'), c.gelas); isi($('#aAntre span'), hari.antre.length); isi($('#aPergi span'), c.pergi + c.mahal + c.habis + c.penuh);
  if (S.babak === 3) return hud3();
  if (S.babak === 2) return hud2();
  for (const e of $('#stok').children) { const b = e.dataset.b; isi(e.querySelector('b'), S.stok[b]); e.classList.toggle('habis', S.stok[b] < 3); e.querySelector('button').disabled = !hari.buka || S.uang < hari.hargaDadakan(b); }
}

// ---------- putaran utama ----------
function maju(dt) { // dt dalam detik permainan
  waktu += dt / laju; senang = Math.max(0, senang - dt / laju);
  if (S) { uangTampil += (S.uang - uangTampil) * Math.min(1, dt / laju * 10); if (Math.abs(S.uang - uangTampil) < 60) uangTampil = S.uang; }
  if (hari && layar === 'main' && !langkahTutor()) {
    hari.langkah(dt); for (const a of hari.acara.splice(0)) kejadian(a);
    if (S.babak > 4) {} else if (S.babak === 4) gerak4(dt); else if (S.babak === 3) gerak3(dt); else if (S.babak === 2) gerak2(dt); else for (const o of tokoh) {
      if (o.pulang) { if (o.lewat) o.y = jalurLewat(); o.x += o.arah * (o.lewat ? 95 : 130) * dt; o.jalan = true; continue; }
      const u = tempat(hari.antre.indexOf(o.antre), D.antreMaks), dx = u.x - o.x, dy = u.y - o.y, j = Math.hypot(dx, dy), v = 330 * dt; o.jalan = j > 2; o.kanan = o.jalan ? dx > 3 : !!u.kanan; if (j <= v) { o.x = u.x; o.y = u.y; } else { o.x += dx / j * v; o.y += dy / j * v; }
    }
    tokoh = tokoh.filter(o => o.x > -90 && o.x < W + 90);
    if (hari.selesai && (tertunda = (tertunda ?? .9) - dt / laju) <= 0) { tertunda = null; selesaiHari(); }
  }
  for (const q of teks) q.t += dt / laju; teks = teks.filter(q => q.t < q.lama);
}
function gambar() {
  perbaruiPetak(); perbaruiPeta(); perbaruiNusa(); perbaruiLantai(); if (S?.babak === 6) return gambar6(); if (S?.babak === 5) return gambar5(); if (S?.babak === 4) return gambar4(); if (S?.babak === 3) return gambar3(); kios = S?.babak === 2; if (kios) return gambar2();
  const q = S || { up: {}, cuaca: 'cerah', lokasi: 'kampus' }, jam = hari ? Math.min(1, hari.t / D.lamaHari) : .1, kru = hari ? hari.kru : [{ k: 'bubu' }, ...(S ? masuk(S) : []).map(k => ({ k }))];
  gambarLatar(q.cuaca, waktu, q.lokasi); gambarAwan(q.cuaca, waktu);
  for (const o of tokoh) if (o.lewat) gambarPembeli(o, waktu, .84);
  if (S && adaLawan(S)) gambarLawan();
  gambarGerobak(waktu, q, senang > 0, kru);
  for (const o of tokoh.filter(o => !o.lewat).sort((a, b) => a.y - b.y)) { gambarPembeli(o, waktu); if (o.bawa) benda(g, o.bawa, o.x + 24, o.y - 26, .6); }
  for (const o of tokoh) if (o.antre) { const p = o.antre, k = tata === 'sempit' && H < 560 && hari?.antre.indexOf(p) > 1 ? .68 : 1; g.save(); g.translate(o.x, o.y - 100); g.scale(k, k); balonPesan(0, 0, p.pesan, p.sabar / p.maks, p.dibuat ? 1 - p.dibuat.sisa / p.dibuat.lama : null); g.restore(); }
  for (const o of tokoh) if (o.kata) balonKata(o.x, o.y - (o.lewat ? o.naik ? 114 : 84 : 100), o.kata);
  if (q.cuaca === 'hujan') gambarHujan(waktu);
  if (jam > .6) { g.fillStyle = `rgba(255,110,60,${(jam - .6) * .35})`; g.fillRect(0, 0, W, H); }
  gambarTeks();
}
function gambarTeks() {
  for (const f of teks) {
    g.globalAlpha = Math.min(1, (f.lama - f.t) * 3); let u = f.lama > 2 ? 22 : 23; g.font = `900 ${u}px Grandstander,sans-serif`; const w = g.measureText(f.s).width; if (w > W - 30) { u *= (W - 30) / w; g.font = `900 ${u}px Grandstander,sans-serif`; }
    const y = f.y - f.t * (f.lama > 2 ? 5 : 34); g.textAlign = 'center'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = TINTA; g.strokeText(f.s, f.x, y); g.fillStyle = f.w; g.fillText(f.s, f.x, y); g.globalAlpha = 1;
  }
}
let lalu = 0;
function putar(t) { requestAnimationFrame(putar); const dt = Math.min(.05, (t - lalu) / 1000 || 0); lalu = t; ukur($('#main').className === 'kelola'); maju(dt * laju); gambar(); hud(); perbaruiTutor(); }
const siapMulai = Promise.all([Promise.race([cekVersi(), new Promise(ok => setTimeout(ok, 2500, false))]), muatGambar]).then(([pindah]) => { if (pindah) return; layarJudul(); requestAnimationFrame(putar); });
// Tab yang dibuka kembali setelah lama juga diperiksa, tetapi hanya di layar judul supaya permainan tidak terputus.
document.addEventListener('visibilitychange', () => { if (!document.hidden && layar === 'judul') cekVersi(); });
