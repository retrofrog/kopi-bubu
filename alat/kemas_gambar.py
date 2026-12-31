"""Mengemas hasil render alat/blender/aset.py ke assets/.

uv run --no-project --with pillow python alat/kemas_gambar.py FOLDER_HASIL
"""
import json, sys
from pathlib import Path
from PIL import Image

R, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'assets'
OUT.mkdir(exist_ok=True)
ORANG = ['bubu', 'dudu', 'gembul', 'melati', 'berang', 'lala', 'oyen', 'koko', 'mimi', 'bimo', 'tupai', 'rubah0', 'rubah1', 'domba0', 'domba1', 'senin', 'kancil0', 'kancil1', 'kelinci0', 'kelinci1', 'kucing0', 'kucing1']
KOLOM = 8
for n in ORANG:
    fs = sorted((R / n).glob('*.png')); assert len(fs) in (20, 32), (n, len(fs))
    w, h = Image.open(fs[0]).size; s = Image.new('RGBA', (w * KOLOM, h * -(-len(fs) // KOLOM)))
    for i, f in enumerate(fs): s.paste(Image.open(f), (i % KOLOM * w, i // KOLOM * h))
    s.save(OUT / f'{n}.webp', quality=84, alpha_quality=90, method=4)
    p = Image.open(R / f'p-{n}.png'); p.crop(p.getbbox()).save(OUT / f'p-{n}.webp', quality=88)
    k = p.crop((14, 0, 454, 440)).resize((176, 176), Image.LANCZOS); k.save(OUT / f'w-{n}.webp', quality=88)  # wajah untuk UI
daftar = json.loads((R / 'daftar.json').read_text())
for n in daftar: Image.open(R / f'{n}.png').save(OUT / f'{n}.webp', quality=88)
(OUT / 'daftar.js').write_text('// Dibuat oleh alat/kemas_gambar.py: [lebar, tinggi, jarak tanah] tiap benda\nconst ASET = ' + json.dumps(daftar) + ';\n', encoding='utf8')
print(sum(f.stat().st_size for f in OUT.iterdir()) // 1024, 'KB,', len(list(OUT.iterdir())), 'berkas')
