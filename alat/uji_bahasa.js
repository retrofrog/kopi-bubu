// Memeriksa kata tidak baku di semua teks game: node alat/uji_bahasa.js
// Aturannya ada di D:/Projects/CLAUDE.md
const fs = require('fs'), path = require('path'), akar = path.join(__dirname, '..');
const TIDAK_BAKU = /\b(nggak|enggak|ngga|gak|ga|cuma|cuman|(?<!terima )kasih|makasih|bikin|gimana|aja|udah|banget|amat|kayak|gini|gitu|bareng|beneran|pake|mikir|yuk|yah|ah|nih|tuh|dong|sih|deh|kok|lho|jualan|ngopi|ending|HP|resign|kepo|viral|deal|tapi|dulu|bakal|capek|kecapekan|kelamaan|kemahalan|ojol|medsos|jutek|komplain|buru-buru|oke|bilang|jam (?=\d|\$)|(?:batal|jadi|yang|mau) beli|bisa jual)\b|[—–]/gi;
const salah = [];
for (const f of ['data.js', 'mesin.js', 'gambar.js', 'game.js', 'tutorial.js', 'data2.js', 'mesin2.js', 'game2.js', 'data3.js', 'mesin3.js', 'game3.js', 'data4.js', 'mesin4.js', 'game4.js', 'data5.js', 'mesin5.js', 'game5.js', 'data6.js', 'mesin6.js', 'game6.js', 'index.html', 'README.md']) {
  const isi = fs.readFileSync(path.join(akar, f), 'utf8').replace(/<style[\s\S]*?<\/style>|\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  isi.split('\n').forEach((b, i) => { for (const m of b.replace(/(^|\s)\/\/ .*$/, '').matchAll(TIDAK_BAKU)) salah.push(`${f}:${i + 1}: "${m[0]}" di "...${b.slice(Math.max(0, m.index - 30), m.index + 40).trim()}..."`); });
}
console.log(salah.length ? 'GAGAL\n' + salah.join('\n') : 'SEMUA LOLOS');
process.exit(salah.length ? 1 : 0);
