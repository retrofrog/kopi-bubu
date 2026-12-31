# Kopi Bubu

Mainkan di ponsel atau PC: https://retrofrog.github.io/kopi-bubu/

Game tycoon tentang Bubu si panda yang merintis usaha kopi. Permainan ini berisi Babak 1 (gerobak pinggir jalan), Babak 2 (kios), Babak 3 (coffee shop), Babak 4 (jaringan cabang), Babak 5 (jaringan nasional), dan Babak 6 (perusahaan raksasa).

Buka `index.html` di browser untuk bermain. Game ini tidak perlu dipasang.

Penjualan berjalan otomatis. Pemain mengatur lokasi, stok, harga, karyawan, promosi, dan peralatan, lalu mengambil keputusan saat ada kejadian. Misi 1 adalah tutorial bersama Dudu, dan misi berikutnya membuka fitur satu per satu: karyawan, alat, pemasok biji kopi, pesaing, promosi, dan pelatihan. Cicilan gerobak jatuh tempo setiap Minggu malam sebanyak tiga kali. Dua kali berturut-turut gagal membayar berarti kalah, tetapi minggu itu dapat diulang. Tombol 1, 2, dan 4 mengubah kecepatan, dan Esc menjeda permainan.

Di Babak 2, kios menetap di satu tempat. Pemain menyusun jadwal dua sif untuk kasir, bar, dan dapur, memilih menu, mengatur pemasok, melatih tim, menata kios, dan menangkis siasat Kopi Senin. 

Di Babak 3, pemain menata perabot pada denah. Setiap perabot menyebarkan suasana ke meja di sekitarnya, dan setiap jenis pelanggan menyukai suasana yang berbeda. Jadwal dapat disusun otomatis oleh Dudu. 

Di Babak 4, satu giliran adalah satu minggu. Pemain membuka cabang di peta kota, memilih konsep dan manajer, menjaga pasokan dari dapur pusat, serta merebut wilayah dari Kopi Senin dengan waktu Bubu yang terbatas. Setiap babak dapat dibuka langsung dari layar judul.

Di Babak 5, satu giliran adalah satu bulan. Pemain membuka gerai sendiri dan waralaba di sembilan wilayah Indonesia, menugaskan direktur, memperluas kebun mitra, membangun roastery, menyesuaikan racikan dengan selera yang berubah, memilih satu program setiap bulan, serta menghadapi Senin Group.

Di Babak 6, satu giliran adalah satu triwulan. Pemain memimpin empat divisi dari kantor pusat, menjual saham di bursa, menepati janji laba kepada investor, membeli perusahaan lain, dan mempertahankan perusahaan dari Senin Group sampai cerita berakhir.

## Isi folder

- `data.js`: semua angka, misi, lokasi, karyawan, dan kejadian.
- `mesin.js`: aturan main tanpa tampilan.
- `tutorial.js`: langkah-langkah tutorial pada Misi 1.
- `gambar.js` dan `game.js`: adegan, tombol, dan layar.
- `data2.js`, `mesin2.js`, `game2.js`: angka, aturan, dan layar untuk Babak 2.
- `data3.js`, `mesin3.js`, `game3.js`: angka, aturan, dan layar untuk Babak 3.
- `data4.js`, `mesin4.js`, `game4.js`: angka, aturan, dan layar untuk Babak 4.
- `data5.js`, `mesin5.js`, `game5.js`: angka, aturan, dan layar untuk Babak 5.
- `data6.js`, `mesin6.js`, `game6.js`: angka, aturan, dan layar untuk Babak 6.
- `alat/simulasi2.js`, `alat/simulasi3.js`, `alat/simulasi4.js`, `alat/simulasi5.js`, dan `alat/simulasi6.js`: simulasi keseimbangan untuk babak yang sesuai.
- `alat/simulasi.js`: menamatkan game berkali-kali untuk mengecek keseimbangan. Jalankan `node alat/simulasi.js` setelah mengubah `data.js`.
- `alat/uji_bahasa.js`: memeriksa kata tidak baku. Jalankan `node alat/uji_bahasa.js` setelah mengubah teks.
- `alat/uji_main.js`, `alat/uji_main2.js`, `alat/uji_main3.js`, `alat/uji_main4.js`, `alat/uji_main5.js`, dan `alat/uji_main6.js`: memainkan setiap babak lewat tombol di layar. Cara menjalankannya tertulis di dalam berkas.
- `alat/versi.js`: menandai versi semua berkas supaya ponsel selalu memuat yang terbaru. Jalankan `node alat/versi.js` setiap kali sebelum mengunggah.
- `alat/uji_layar.js`: membuka semua layar keenam babak pada 15 ukuran, dari ponsel kecil sampai PC lebar, lalu mencari isi yang terpotong atau sulit ditekan.

## Membuat gambar

Semua gambar berasal dari `alat/blender/aset.py` supaya bahan, cahaya, garis tepi, dan sudut kameranya sama. Jangan menambahkan gambar dari sumber lain.

1. Render dengan Blender: `blender -b --factory-startup -P alat/blender/aset.py -- FOLDER_HASIL nama`. Nama `daftar` membuat daftar ukuran benda.
2. Kemas hasilnya: `uv run --no-project --with pillow python alat/kemas_gambar.py FOLDER_HASIL`. Langkah ini memerlukan hasil render semua gambar.

## Bermain di ponsel

Cara termudah adalah membuka tautan di atas. Untuk mencoba perubahan yang belum diunggah, ikuti langkah berikut.

1. Hubungkan ponsel dan PC ke Wi-Fi yang sama.
2. Jalankan `node alat/server.js ponsel` di folder ini.
3. Buka alamat yang muncul di browser ponsel. Jika halamannya tidak terbuka, izinkan Node.js di Windows Firewall untuk jaringan pribadi.

Selama perintah itu berjalan, perangkat lain di Wi-Fi yang sama juga dapat membuka permainan ini.

## Papan ketik di PC

- Spasi atau Esc menjeda dan melanjutkan permainan.
- Tombol 1, 2, dan 4 mengatur kecepatan.
- Tab berpindah antartombol, dan Enter menekannya.
