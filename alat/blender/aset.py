"""Semua gambar Kopi Bubu, dirender dengan bahan, cahaya, garis tepi, dan kamera yang sama.

blender -b --factory-startup -P alat/blender/aset.py -- FOLDER_HASIL nama [nama ...]
Lalu jalankan alat/kemas_gambar.py. heroes.py adalah salinan pembuat Bubu dan Dudu dari save-our-sunday.
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import heroes as H
from heroes import ball, lathe, tube, plate, empty, obj, on_head, face_rot, HEART, STAR, HC, TOR

PPU, EL = 120, 11
OUT, MAU = H.args[0], H.args[1:]
# palet: krim, merah, hijau, kuning, cokelat kayu, biru lembut
KRIM, PUTIH, MERAH, MERAH2, HIJAU, HIJAU2, KUNING, KAYU, KAYU2, KAYU3, BIRU, BIRU2, ABU, ABU2, GELAP, KOPI, SUSU = '#fff3dc', '#ffffff', '#f0566b', '#c93a55', '#3f8f6b', '#2f6b58', '#ffd042', '#c98a50', '#a86b3e', '#7a4a2c', '#6fb3ee', '#a9d3f5', '#dfe3ee', '#a9b3c8', '#4a4468', '#6b3f2a', '#d9a877'
KACA, KACA2 = '#bfe6f7', '#ffe9a8'
RODA = math.pi / 2

def box(col, par, loc, size, r=.05, rot=(0, 0, 0), line=.032):
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
    for v in b.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bmesh.ops.bevel(b, geom=b.edges[:], offset=min(r, min(size) * .45), segments=3, profile=.5, affect='EDGES'); b.verts.ensure_lookup_table(); b.verts.index_update()
    V = [tuple(v.co) for v in b.verts]; F = [tuple(v.index for v in f.verts) for f in b.faces]; b.free()
    o = obj('box', V, F, col, par, loc, rot, line); o.modifiers.new('n', 'WEIGHTED_NORMAL'); o.modifiers.move(len(o.modifiers) - 1, 0); return o

# ================= karakter =================
def celemek(P, w=1):
    t = P['torso']
    lathe(HIJAU2, t, [(.462 * w, .02), (.475 * w, -.1), (.465 * w, -.24), (.42 * w, -.34)], sy=.87); plate(HIJAU2, t, [(-.21, -.1), (.21, -.1), (.17, .2), (-.17, .2)], .05, (0, -.4 * w, 0), (-.1, 0, 0))
    for e in (-1, 1): tube(HIJAU2, t, [(e * .15, -.395 * w, .18), (e * .2, -.3 * w, .28), (e * .2, -.1, .36)], .024, line=.012)
    plate(KRIM, t, HEART(.075), .02, (0, -.445 * w, .06), (-.1, 0, 0), line=.012)

def kacamata(P, col):
    for e in (-1, 1): x = e * .29; o = empty('g', P['head'], on_head(x, -.03, .05)); o.rotation_euler = face_rot(x, -.03); tube(col, o, [(math.cos(a / 14 * H.TAU) * .135, 0, math.sin(a / 14 * H.TAU) * .135) for a in range(15)], .018, line=0)
    tube(col, P['head'], [on_head(-.16, -.02, .045), on_head(0, .0, .05), on_head(.16, -.02, .045)], .016, line=0)

def buat(q):
    """Tubuh, wajah, dan ukuran kepala sama dengan Bubu dan Dudu. Yang berbeda hanya bulu, telinga, dan pakaian."""
    P = {}; bulu, tangan = q['bulu'], q.get('tangan', q['bulu']); atas, lengan, kaki = q.get('atas', bulu), q.get('lengan', q.get('atas', bulu)), q.get('kaki', tangan); m = .03 if q.get('moncong') else 0
    root = P['root'] = empty('root', None); mid = P['mid'] = empty('mid', root, (0, 0, .95)); hip = P['hip'] = empty('hip', mid, (0, 0, -.95)); tor = P['torso'] = empty('torso', hip, (0, 0, .64)); head = P['head'] = empty('head', tor, (0, 0, .3)); P['hat'] = empty('hat', head, (0, 0, HC + .44 + q.get('topi', 0)))
    ball(atas, tor, (0, 0, 0), TOR)
    for s, k in ((-1, 'L'), (1, 'R')):
        lg = P['leg' + k] = empty('leg' + k, hip, (s * .19, 0, .38)); ball(kaki, lg, (0, 0, -.13), (.165, .17, .21)); ball(q.get('sepatu', tangan), lg, (0, -.055, -.275), (.18, .23, .115))
        ar = P['arm' + k] = empty('arm' + k, tor, (s * .36, 0, .2)); ball(lengan, ar, (0, 0, -.13), (.145, .145, .235)); ball(tangan, ar, (0, -.01, -.33), (.132, .135, .135))
        if q.get('manset'): lathe(q['manset'], ar, [(.1, -.2), (.155, -.2), (.155, -.26), (.1, -.26)], sy=1, line=.018)
    ball(bulu, head, (0, 0, HC), H.HEAD, sq=H.SQ, seg=56)
    if m: ball(q['moncong'], head, on_head(0, -.13, -.02), (.235, .05, .145), line=0)
    for s, k in ((-1, 'L'), (1, 'R')):
        t, dalam, luar = q['telinga'], q.get('dalam', '#ffb3b8'), q.get('luar', bulu)
        if t == 'bulat': e = P['ear' + k] = empty('ear', head, (s * .54, .02, HC + .4)); ball(luar, e, (s * .03, 0, .05), (.19, .13, .185)); ball(dalam, e, (s * .03, -.075, .045), (.115, .065, .11), line=0)
        if t == 'kecil': e = P['ear' + k] = empty('ear', head, (s * .6, .02, HC + .34)); ball(luar, e, (0, 0, .03), (.14, .1, .135)); ball(dalam, e, (0, -.06, .03), (.08, .05, .078), line=0)
        if t == 'kelinci': e = P['ear' + k] = empty('ear', head, (s * .32, .04, HC + .42)); ball(luar, e, (s * .05, 0, .2), (.15, .1, .32), rot=(0, s * .2, 0)); ball(dalam, e, (s * .05, -.075, .2), (.08, .04, .22), rot=(0, s * .2, 0), line=0)
        if t == 'kucing': e = P['ear' + k] = empty('ear', head, (s * .47, .02, HC + .4)); lathe(luar, e, [(.23, -.12), (.2, .02), (.1, .2), (.03, .3), (0, .32)], rot=(0, s * .22, 0), sy=.62); ball(dalam, e, (s * .02, -.1, .06), (.09, .03, .12), rot=(-.4, s * .22, 0), line=0)
        if t == 'kancil': e = P['ear' + k] = empty('ear', head, (s * .74, .04, HC + .26)); ball(luar, e, (s * .17, 0, .05), (.27, .09, .15), rot=(0, -s * .4, 0)); ball(dalam, e, (s * .18, -.07, .05), (.18, .04, .085), rot=(0, -s * .4, 0), line=0)
        x, z = s * .29, -.03
        if q.get('topeng'): ball(q['topeng'], head, on_head(x, z, -.03), (.16, .04, .15), rot=face_rot(x, z), line=0)
        ey = P['eye' + k] = empty('eye', head, on_head(x, z, .012 if q.get('topeng') else 0)); ey.rotation_euler = face_rot(x, z); ball('#35201f', ey, (0, 0, 0), (.066, .035, .074), line=0); ball(PUTIH, ey, (-.02, -.026, .026), (.02, .014, .022), line=0)
        hp = P['joy' + k] = empty('joy', head, on_head(x, z, .02)); hp.rotation_euler = face_rot(x, z); tube('#35201f', hp, [(-.085, 0, -.03), (-.045, -.008, .035), (0, -.01, .055), (.045, -.008, .035), (.085, 0, -.03)], .021, line=0)
        c = (s * .475, -.2); ball(q.get('pipi', '#ffaab2'), head, on_head(*c, -.018), (.135, .032, .125), rot=face_rot(*c), line=0)
    ball(q.get('hidung', '#4a2a2a'), head, on_head(0, -.075, m - .004), (.036, .022, .026), line=0)
    for s in (-1, 1): tube('#35201f', empty('lips', head), [on_head(0, -.105, m + .006), on_head(s * .02, -.135, m + .006), on_head(s * .048, -.139, m + .006), on_head(s * .07, -.111, m + .006)], .013, line=0)
    P['mouth'] = empty('mouth', head); g = P['grin'] = empty('grin', head); ball('#5b1f2c', g, on_head(0, -.185, m - .01), (.054, .026, .066), line=0); ball('#ff8492', g, on_head(0, -.2, m + .004), (.038, .018, .04), line=0)
    q['baju'](P); return P

from heroes import bow
def kerah(t):
    for e in (-1, 1): plate(PUTIH, t, [(0, .02), (e * .16, .09), (e * .17, .0), (e * .05, -.07)], .035, (0, -.345, .24), (-.35, 0, 0), line=.016)
def gembul(P):
    t = P['torso']; celemek(P); lathe(MERAH, t, [(.3, .4), (.41, .36), (.43, .27), (.37, .2), (.28, .2)], sy=.9); k = P['bag'] = empty('bag', t, (.2, -.33, .24)); ball(MERAH2, k, (0, -.03, 0), (.085, .06, .075), line=.018); plate(MERAH, k, [(-.07, .0), (.07, .0), (.09, -.2), (-.06, -.2)], .06, (0, -.05, 0), (-.12, .1, 0), line=.02)
def melati(P):
    celemek(P); h = P['hat']
    for i in range(9):
        a = math.pi * (1.08 + .84 * i / 8); x, y = math.cos(a) * .56, math.sin(a) * .42; z = H.head_top(x) + .0 - .1; c = empty('b', h, (x, y - .03, z))
        ball('#7cc24e', c, (.06, .02, -.03), (.1, .05, .05), line=.012)
        for j in range(5): b = j / 5 * H.TAU; ball(PUTIH, c, (math.cos(b) * .06, -.05, math.sin(b) * .06 + .02), (.045, .025, .045), line=.012)
        ball(KUNING, c, (0, -.085, .02), .035, line=0)
def berang(P):
    celemek(P); h = P['hat']; t = P['head']
    for e in (-1, 1): box(PUTIH, t, on_head(e * .032, -.2, .035), (.058, .025, .085), r=.012, line=.008)
    lathe('#f4cf74', h, [(0, .2), (.17, .19), (.26, .13), (.29, .0), (.29, -.03), (.56, -.06), (.58, -.085), (.29, -.09)], sy=.95); lathe(HIJAU, h, [(.292, .07), (.306, .07), (.306, -.02), (.292, -.02)], sy=.95, line=.012); h.scale = (1.12, 1.04, 1)
    ball(KAYU3, P['torso'], (.5, .3, -.28), (.32, .2, .09), rot=(0, -.35, .5))
def kancil(P):
    t, h = P['torso'], P['head']
    tube(PUTIH, t, [H.on_body(0, .3, .02), H.on_body(0, .05, .02), H.on_body(0, -.3, .02)], .016, line=0); H.band(KUNING, P, -.1, -.02, .014); plate(PUTIH, t, [(-.09, -.05), (.09, -.05), (.09, .05), (-.09, .05)], .02, (.2, -.36, .12), (-.2, 0, .45), line=.01)
    # helm: tempurung yang mengikuti bentuk kepala
    f = lambda v: math.copysign(abs(v) ** H.SQ, v); V = []; F = []; S = 56; R = 14
    for i in range(R + 1):
        a = math.radians(74) * i / R
        for j in range(S): p = H.TAU * j / S; V.append((f(math.sin(a)) * f(math.cos(p)) * (H.HEAD[0] + .05), f(math.sin(a)) * f(math.sin(p)) * (H.HEAD[1] + .06), HC + f(math.cos(a)) * (H.HEAD[2] + .07)))
    for i in range(R):
        for j in range(S): a, b = i * S + j, i * S + (j + 1) % S; F.append((a, b, b + S, a + S))
    obj('helm', V, F, '#4db36d', h); box('#2f8a50', h, (0, -.6, HC + .2), (.95, .22, .06), r=.028, rot=(.25, 0, 0), line=.024); plate(PUTIH, h, HEART(.1), .03, (0, -.545, HC + .4), (-.5, 0, 0), line=.014)
def kelinci(P):
    t = P['torso']; c = P['warna']; kacamata(P, GELAP)
    lathe(c, t, [(.3, .4), (.42, .37), (.46, .3), (.4, .22), (.28, .22)], sy=.92)
    for e in (-1, 1): tube(PUTIH, t, [(e * .1, -.4, .24), (e * .11, -.43, .1), (e * .1, -.43, .0)], .014, line=0); tube(GELAP, t, [(e * .3, -.12, .33), (e * .3, -.34, .16), (e * .32, -.3, -.12)], .032, line=.012)
    box(GELAP, t, (0, .42, .0), (.66, .3, .68), r=.12); box(KUNING, t, (0, .58, -.1), (.42, .08, .3), r=.05, line=.02)
def kucing(P):
    t = P['torso']; kerah(t)
    plate(MERAH, t, [(-.045, .2), (.045, .2), (.075, -.12), (0, -.2), (-.075, -.12)], .03, (0, -.4, .06), (-.09, 0, 0), line=.018); ball(MERAH2, t, (0, -.375, .25), (.05, .035, .04), line=.016)
    lathe('#4a5a86', t, [(.445, -.1), (.46, -.2), (.4, -.34)], sy=.87); H.band('#2f3a5c', P, -.13, -.07, .03, line=.012); tube(P['warna'], t, [(.2, .35, -.25), (.55, .4, -.2), (.62, .4, .2), (.52, .4, .42)], .075)
    for x in (-.12, 0, .12): tube(P['garis'], P['head'], [on_head(x, .5, .012), on_head(x * .9, .36, .012)], .024, line=0)

def senin(P):
    """Si Senin, serigala pemilik gerobak pesaing: alis tegas dan jas ungu."""
    t, h = P['torso'], P['head']; kerah(t); plate('#4a4468', t, [(-.045, .2), (.045, .2), (.075, -.12), (0, -.2), (-.075, -.12)], .03, (0, -.4, .06), (-.09, 0, 0), line=.018)
    for e in (-1, 1): tube('#4b5573', h, [on_head(e * .42, .13, .012), on_head(e * .29, .1, .02), on_head(e * .16, .035, .02)], .03, line=0); tube('#5d4a8a', t, [(e * .14, -.36, .3), (e * .1, -.42, .05), (e * .13, -.42, -.2)], .045, line=.014)
    tube('#7f8db0', t, [(.2, .35, -.25), (.6, .4, -.2), (.72, .4, .2), (.55, .4, .45)], .13)
def lala(P):
    celemek(P); h = P['hat']
    for e in (-1, 1): ball('#ff8fb0', h, (e * .1, -.34, .0), (.11, .05, .085), rot=(0, e * .3, 0), line=.018)
    ball(MERAH2, h, (0, -.37, .0), (.05, .045, .055), line=.014)
def oyen(P):
    celemek(P); tube('#ffb35c', P['torso'], [(.2, .35, -.25), (.55, .4, -.2), (.62, .4, .2), (.52, .4, .42)], .075); [tube('#e8924a', P['head'], [on_head(x, .5, .012), on_head(x * .9, .36, .012)], .024, line=0) for x in (-.12, 0, .12)]
def koko(P):
    celemek(P); lathe(BIRU, P['torso'], [(.3, .4), (.4, .37), (.42, .29), (.36, .22), (.28, .22)], sy=.9)
def mimi(P):
    celemek(P); [ball(c, P['head'], on_head(x, z, -.035), (.24, .06, .2), rot=face_rot(x, z), line=0) for x, z, c in ((-.5, .24, '#f0a35c'), (.48, .27, '#6b5560'))]
def bimo(P):
    celemek(P); [tube('#fff3dc', P['torso'], [(e * .2, -.36, .3), (0, -.42, .2)], .05, line=0) for e in (-1, 1)]; bow(MERAH, MERAH2, P['torso'], .29)
def tupai(P):
    celemek(P); ball('#c9764a', P['torso'], (.12, .5, .25), (.3, .22, .62), rot=(-.15, 0, 0)); ball('#e9b07f', P['torso'], (.12, .36, .55), (.16, .16, .26), line=0)
def rubah(P):
    t = P['torso']; lathe(P['warna'], t, [(.44, -.02), (.5, -.16), (.56, -.31)], sy=.88); lathe(PUTIH, t, [(.555, -.3), (.575, -.345)], sy=.88, line=.016); lathe(P['syal'], t, [(.3, .4), (.41, .36), (.43, .27), (.37, .2), (.28, .2)], sy=.9)
    ball(P['ekor'], t, (.42, .42, -.1), (.2, .18, .4), rot=(0, .7, 0)); ball(PUTIH, t, (.68, .42, .16), (.13, .13, .16), rot=(0, .7, 0), line=.02)
def domba(P):
    t, h = P['torso'], P['head']; lathe(P['warna'], t, [(.43, .1), (.46, -.02), (.47, -.16), (.42, -.33)], sy=.88); [ball(PUTIH, t, (e * .12, -.42, z), .03, line=.01) for e in (-1, 1) for z in (.02, -.12)]
    for x, z, r in ((-.42, .33, .17), (-.24, .45, .19), (0, .5, .2), (.24, .45, .19), (.42, .33, .17)): q = on_head(x * .9, z * .72, -.05); ball(P['wol'], h, (q[0], q[1] + .06, q[2] + .1), (r, r * .8, r), line=.026)
    for x, y in ((-.3, .1), (0, .12), (.3, .1), (-.15, .38), (.18, .38)): ball(P['wol'], h, (x, y, HC + .5), (.22, .2, .17), line=.026)
W = lambda f, **k: lambda P: (P.update(k), f(P))
WARGA = {
    'senin': dict(bulu='#8d9bbd', moncong='#eef1f8', telinga='kucing', dalam='#d9c3dd', atas='#7a63ad', kaki='#4a4468', sepatu='#3b3048', pipi='#c7a6cf', baju=senin),
    'mimi': dict(bulu='#fffaf4', telinga='kucing', luar='#f0a35c', atas=KRIM, manset='#e2cba6', baju=mimi),
    'bimo': dict(bulu='#5d4a52', moncong='#e8d2bd', telinga='bulat', dalam='#a98c84', atas=KRIM, manset='#e2cba6', pipi='#e88a86', baju=bimo),
    'tupai': dict(bulu='#d98a5a', moncong='#fbe6cf', telinga='kecil', dalam='#fbe6cf', atas=KRIM, manset='#e2cba6', pipi='#f59a7a', baju=tupai),
    'rubah0': dict(bulu='#f29455', moncong='#fff6ea', telinga='kucing', luar='#8a4a35', dalam='#ffd9c2', atas='#ff9fb5', kaki='#8a4a35', baju=W(rubah, warna='#ff9fb5', syal='#fff3dc', ekor='#f29455')),
    'rubah1': dict(bulu='#d8dcea', moncong='#ffffff', telinga='kucing', luar='#8f97b5', dalam='#f3d9e2', atas='#6fb3a8', kaki='#8f97b5', baju=W(rubah, warna='#6fb3a8', syal='#ffd042', ekor='#d8dcea')),
    'domba0': dict(bulu='#f4d9c2', telinga='kancil', dalam='#f8b9b0', atas='#7fb2e8', kaki='#6b5560', sepatu='#5b4650', baju=W(domba, warna='#7fb2e8', wol='#fffaf2')),
    'domba1': dict(bulu='#b58d78', telinga='kancil', dalam='#e3b5a6', atas='#f2b84b', kaki='#5b4650', sepatu='#4a3a44', baju=W(domba, warna='#f2b84b', wol='#efe2d2')),
    'lala': dict(bulu='#fff4f4', telinga='kelinci', topi=.09, atas=KRIM, manset='#e2cba6', baju=lala),
    'oyen': dict(bulu='#ffb35c', moncong='#fff1dc', telinga='kucing', atas=KRIM, manset='#e2cba6', baju=oyen),
    'koko': dict(bulu='#f1dcc0', moncong='#fffaf0', telinga='kecil', luar='#a8744f', dalam='#8a5a3c', topeng='#c99a72', atas=KRIM, manset='#e2cba6', baju=koko),
    'gembul': dict(bulu='#8a5a44', moncong='#ecc49a', telinga='bulat', dalam='#ecc49a', atas=KRIM, manset='#e2cba6', pipi='#f59a7a', baju=gembul),
    'melati': dict(bulu='#fffcf7', tangan='#8c9cc4', telinga='bulat', luar='#8c9cc4', dalam='#c3cde6', topeng='#c3cde6', atas=KRIM, manset='#e2cba6', baju=melati),
    'berang': dict(bulu='#b98058', moncong='#f2d3ac', telinga='kecil', dalam='#7a4a2c', atas=KRIM, manset='#e2cba6', pipi='#f59a7a', topi=.1, baju=berang),
    'kancil0': dict(bulu='#e3a468', moncong='#fff0d8', telinga='kancil', atas='#4db36d', kaki='#4a5a86', sepatu=GELAP, manset='#2f8a50', baju=kancil),
    'kancil1': dict(bulu='#c98660', moncong='#f7dcc0', telinga='kancil', atas='#4db36d', kaki='#5a5470', sepatu=GELAP, manset='#2f8a50', baju=kancil),
    'kelinci0': dict(bulu='#fff1e6', telinga='kelinci', atas='#ffb84d', kaki='#5b78b8', sepatu=PUTIH, tangan='#fff1e6', baju=W(kelinci, warna='#f29c2e')),
    'kelinci1': dict(bulu='#cdb9a8', moncong='#f6ebe0', telinga='kelinci', atas='#a98be0', kaki='#5b78b8', sepatu=PUTIH, baju=W(kelinci, warna='#8c6cc8')),
    'kucing0': dict(bulu='#aab3c6', moncong='#f3f5fa', telinga='kucing', atas=PUTIH, kaki='#4a5a86', sepatu='#3b3048', baju=W(kucing, warna='#aab3c6', garis='#7f8aa3')),
    'kucing1': dict(bulu='#ffc078', moncong='#fff1dc', telinga='kucing', atas='#dcebfb', kaki='#4a5a86', sepatu='#3b3048', baju=W(kucing, warna='#ffc078', garis='#e8924a')),
}
def rakit(n):
    H.fit_now = 'berry' if n == 'bubu' else 'barista' if n == 'dudu' else ''
    return H.build(n, H.fit_now) if n in ('bubu', 'dudu') else buat(WARGA[n])
FRAME = [('idle', i / 12, 20) for i in range(12)] + [('hug', i / 8, 14) for i in range(8)] + ([('walk', i / 12, 62) for i in range(12)])

# ================= benda =================
def roda(p, x, y, r=.36):
    o = empty('w', p, (x, y, r)); o.rotation_euler = (RODA, 0, 0); lathe(GELAP, o, [(r * .6, -.07), (r, -.07), (r, .07), (r * .6, .07), (r * .6, -.07)], sy=1); lathe(KUNING, o, [(0, -.04), (r * .58, -.04), (r * .58, .04), (0, .04)], sy=1, line=.014); ball(KAYU3, o, (0, 0, .06), .07, line=.012)
def atap(p, w, d, z, n, y=0, a=MERAH, b=KRIM):
    s = w / n
    for i in range(n):
        x = -w / 2 + s * (i + .5); c = a if i % 2 == 0 else b; box(c, p, (x, y, z), (s * 1.005, d, .12), r=.02, rot=(.2, 0, 0), line=.028)
        o = empty('l', p, (x, y - d / 2 - .02, z - d * .1 - .02)); lathe(c, o, [(0, -.2), (s * .3, -.17), (s * .47, -.06), (s * .5, .06)], sy=.18, line=.026)
def gerobak_belakang(p):
    for x in (-2.05, 2.05): tube(KAYU, p, [(x, .5, .9), (x, .5, 3.6)], .06, line=.026)
    box(KAYU2, p, (0, .55, 1.2), (4.1, .08, .5), r=.02)
def gerobak_depan(p):
    for x in (-1.35, 1.35): roda(p, x, -.62, .4)
    box(KUNING, p, (0, 0, .92), (4.2, 1.1, .82), r=.07); box(KRIM, p, (0, -.56, .93), (3.0, .05, .54), r=.05, line=.022)
    for x in (-1.8, 1.8): plate(MERAH, p, HEART(.14), .03, (x, -.575, .93), line=.014)
    box(KAYU, p, (0, -.05, 1.38), (4.5, 1.35, .13), r=.04); box(KAYU2, p, (0, -.735, 1.38), (4.3, .02, .03), r=.005, line=0)
def gerobak_atap(p):
    for x in (-2.05, 2.05): tube(KAYU, p, [(x, -.6, 1.4), (x, -.6, 3.45)], .06, line=.026)
    atap(p, 4.75, 1.7, 3.62, 9)
def gerobak_lawan(p):
    for x in (-2.05, 2.05): tube(KAYU3, p, [(x, .5, .9), (x, .5, 3.6)], .06, line=.026)
    H.fit_now = ''; P = buat(WARGA['senin']); H.pose(P, 'idle', .1, 12); P['root'].parent = p; P['root'].location = (0, .25, 1.0); P['root'].scale = (.86,) * 3
    for x in (-1.35, 1.35): roda(p, x, -.62, .4)
    box('#8f7cc4', p, (0, 0, .92), (4.2, 1.1, .82), r=.07); box('#e9e4f5', p, (0, -.56, .93), (3.0, .05, .54), r=.05, line=.022); box('#6b5a96', p, (0, -.05, 1.38), (4.5, 1.35, .13), r=.04)
    for x in (-1.6, -1.2, 1.3): kopi_hitam(empty('k', p, (x, -.2, 1.45)), .7)
    for x in (-2.05, 2.05): tube(KAYU3, p, [(x, -.6, 1.4), (x, -.6, 3.45)], .06, line=.026)
    atap(p, 4.75, 1.7, 3.62, 9, 0, '#6f5ba7', '#e9e4f5')
def teko(p, emas=False):
    c, c2 = (KUNING, '#d99a1e') if emas else (ABU, ABU2)
    lathe(c, p, [(0, 0), (.27, 0), (.31, .08), (.24, .42), (.2, .46), (0, .46)], sy=1); lathe(c2, p, [(0, .54), (.1, .53), (.22, .45), (0, .45)], sy=1, line=.02); ball(KAYU3, p, (0, 0, .57), .05, line=.014)
    tube(KAYU3, p, [(.22, 0, .4), (.46, 0, .36), (.44, 0, .12), (.27, 0, .1)], .035, line=.016)
    tube(c, p, [(-.24, 0, .1), (-.42, 0, .16), (-.4, 0, .42), (-.56, 0, .54)] if emas else [(-.24, 0, .16), (-.4, 0, .28), (-.46, 0, .4)], .04 if emas else .06, line=.018)
def kotakes(p):
    box(BIRU, p, (0, 0, .27), (.92, .58, .5), r=.07); box(PUTIH, p, (0, 0, .57), (1.0, .64, .14), r=.05); box(PUTIH, p, (0, -.3, .27), (.4, .03, .24), r=.03, line=.014)
    for a in range(3): o = empty('s', p, (0, -.325, .27)); o.rotation_euler = (0, a * math.pi / 3, 0); box(BIRU, o, (0, 0, 0), (.2, .02, .03), r=.005, line=0)
def spanduk(q):
    p = empty('g', q, (-.4, 0, 0))
    lathe(GELAP, p, [(0, 0), (.3, 0), (.26, .1), (0, .12)], sy=1); tube(ABU2, p, [(0, 0, .1), (0, 0, 2.9)], .045); box(MERAH, p, (.42, 0, 1.85), (.74, .05, 1.9), r=.06, line=.03)
    kopi_hitam(empty('k', p, (.42, -.12, 1.75)), .85); plate(KRIM, p, HEART(.17), .03, (.42, -.05, 1.35), line=.014)
def bangku(p):
    for x in (-.42, .5):
        lathe(BIRU, p, [(0, .62), (.3, .62), (.33, .56), (.28, .52), (.36, 0), (.3, 0), (.22, .5), (0, .5)], loc=(x, 0, 0), sy=1); lathe(BIRU2, p, [(0, .635), (.2, .635)], loc=(x, 0, 0), sy=1, line=0)
def meja(p):
    for e in (-1, 1): box(KAYU2, p, (e * .55, 0, .45), (.1, .6, .9), r=.02)
    box(KAYU, p, (0, 0, .95), (1.5, .8, .12), r=.04); kopi_susu(empty('a', p, (-.4, -.1, 1.02)), .7); kopi_susu(empty('b', p, (-.05, .05, 1.02)), .7); box(KRIM, p, (.42, 0, 1.12), (.42, .4, .2), r=.03, line=.02)
# minuman
def gelas(p, isi, k=1, tutup=True):
    r = lambda z: (.2 + .075 * z / .62) * k; z0 = 0
    for c, a, b in isi: lathe(c, p, [(0, a * k), (r(a), a * k), (r(b), b * k), (0, b * k)], sy=1, line=.026 * min(1, k + .1))
def kopi_hitam(p, k=1):
    gelas(p, [(KRIM, 0, .62)], k); lathe(KAYU, p, [(.224 * k, .17 * k), (.258 * k, .43 * k)], sy=1, line=.012); lathe(KOPI, p, [(0, .72 * k), (.24 * k, .72 * k), (.3 * k, .62 * k), (0, .62 * k)], sy=1, line=.02); plate(MERAH, p, HEART(.075 * k), .02, (0, -.262 * k, .3 * k), line=0)
def kopi_susu(p, k=1):
    gelas(p, [('#fff1dd', 0, .2), (SUSU, .2, .5), ('#eaf6fb', .5, .62)], k); lathe(PUTIH, p, [(0, .8 * k), (.12 * k, .79 * k), (.25 * k, .7 * k), (.3 * k, .62 * k), (0, .62 * k)], sy=1, line=.02); plate(MERAH, p, HEART(.07 * k), .02, (0, -.262 * k, .33 * k), line=0)
def es_kopi(p, k=1):
    gelas(p, [('#fff1dd', 0, .24), ('#c98f5e', .24, .7), ('#eaf6fb', .7, .84)], k)
    for x, z, a in ((-.12, .56, .3), (.1, .5, -.3), (-.02, .68, .7), (.15, .7, .2)): box('#e6f6fd', p, (x * k, -.225 * k, z * k), (.13 * k, .06, .13 * k), r=.02, rot=(0, a, 0), line=.01)
    lathe(PUTIH, p, [(0, .92 * k), (.27 * k, .92 * k), (.33 * k, .84 * k), (0, .84 * k)], sy=1, line=.02); tube(MERAH, p, [(.05 * k, 0, .9 * k), (.13 * k, 0, 1.25 * k)], .04 * k, line=.014)
# bahan
def biji(p, loc, k=1, a=.4):
    o = empty('b', p, loc); o.rotation_euler = (0, a, 0); ball(KOPI, o, (0, 0, 0), (.13 * k, .1 * k, .19 * k), line=.02); tube('#3f2216', o, [(0, -.1 * k, -.15 * k), (.03 * k, -.112 * k, 0), (0, -.1 * k, .15 * k)], .014 * k, line=0)
def b_kopi(p):
    box(KAYU, p, (0, 0, .45), (.8, .42, .9), r=.1); box(KAYU3, p, (0, 0, .95), (.84, .3, .16), r=.05); box(KRIM, p, (0, -.215, .42), (.5, .03, .42), r=.05, line=.014); biji(p, (0, -.24, .42), .8); biji(p, (.42, -.3, .12), .8, 1.2); biji(p, (-.45, -.3, .13), .8, -.5)
def b_susu(p):
    box(PUTIH, p, (0, 0, .42), (.62, .5, .84), r=.03); plate(BIRU, p, [(-.31, 0), (.31, 0), (.2, .28), (-.2, .28)], .3, (0, 0, .84), line=.03); box(BIRU, p, (0, 0, 1.16), (.44, .32, .12), r=.02); lathe(BIRU, p, [(0, 0), (.0, 0)], line=0); box(BIRU, p, (0, -.255, .14), (.6, .02, .24), r=.01, line=0); plate(MERAH, p, HEART(.14), .02, (0, -.265, .52), line=.012)
def b_es(p):
    for x, y, z, a in ((-.26, 0, .24, .1), (.27, .02, .24, -.15), (.0, -.02, .68, .25)): box('#cfeefc', p, (x, y, z), (.48, .42, .46), r=.09, rot=(0, a, a)); box(PUTIH, p, (x - .1, y - .22, z + .1), (.1, .03, .16), r=.02, rot=(0, a, 0), line=0)
# bangunan
def jendela(p, x, z, w=.6, h=.7, y=-.02, c=KACA, d=PUTIH): box(d, p, (x, y, z), (w + .14, .08, h + .14), r=.03, line=.02); box(c, p, (x, y - .05, z), (w, .02, h), r=.02, line=0); box(PUTIH, p, (x - w * .2, y - .064, z + h * .12), (w * .14, .01, h * .5), r=.004, rot=(0, .3, 0), line=0)
def pintu(p, x, w=.7, h=1.25, c=KAYU2, y=-.02): box(KRIM, p, (x, y, h / 2), (w + .16, .08, h + .08), r=.04, line=.02); box(c, p, (x, y - .05, h / 2), (w, .04, h), r=.03, line=.016); ball(KUNING, p, (x + w * .3, y - .09, h * .48), .045, line=.01)
def toko(dinding, warna, aksen):
    def f(p):
        box(dinding, p, (0, .7, 1.55), (3.6, 1.4, 3.1), r=.05); box(warna, p, (0, .7, 3.2), (3.8, 1.55, .2), r=.05); box(warna, p, (0, .02, 2.62), (2.9, .08, .42), r=.05, line=.022)
        for i in range(5): ball(KRIM, p, (-.8 + i * .4, -.04, 2.62), (.09, .03, .09), line=0)
        atap(p, 3.5, .7, 2.1, 7, -.3, warna, KRIM); jendela(p, -.72, 1.05, 1.5, .95, c=KACA2); pintu(p, .98, .75, 1.4, aksen)
        box(KAYU2, p, (-.72, -.2, .22), (1.6, .34, .34), r=.04)
        for i in range(6): ball('#7cc24e', p, (-1.36 + i * .26, -.24, .45), (.17, .14, .14), line=.02); ball([MERAH, KUNING, PUTIH][i % 3], p, (-1.36 + i * .26, -.36, .53), .06, line=.012)
    return f
def kampus(p):
    box(KRIM, p, (0, .9, 1.4), (7.6, 1.6, 2.8), r=.04); box(MERAH, p, (0, .9, 2.92), (7.9, 1.8, .22), r=.05)
    for x in (-3.1, -2.05, 2.05, 3.1): jendela(p, x, 1.95, .55, .6, .07); jendela(p, x, .85, .55, .7, .07)
    box(KRIM, p, (0, .2, .12), (3.2, 1.2, .24), r=.03); plate(KRIM, p, [(-1.65, 0), (1.65, 0), (0, .95)], .9, (0, .1, 2.9)); plate(MERAH, p, [(-1.9, -.02), (-1.65, -.02), (0, .93), (1.65, -.02), (1.9, -.02), (0, 1.12)], 1.0, (0, .08, 2.95)); box(KRIM, p, (0, .1, 2.75), (3.4, .9, .34), r=.03)
    lathe(KUNING, empty('j', p, (0, -.38, 3.28)), [(0, 0)], line=0) if 0 else ball(KUNING, p, (0, -.37, 3.25), (.2, .04, .2), line=.018)
    for x in (-1.4, -.62, .62, 1.4): lathe(PUTIH, p, [(0, 0), (.17, 0), (.17, .1), (.12, .16), (.105, 2.2), (.17, 2.28), (.17, 2.36), (0, 2.36)], loc=(x, -.15, .22), sy=1, line=.024)
    pintu(p, 0, .8, 1.6, KAYU2, .06)
def kantor(tinggi, dinding, garis, lebar=2.8, kol=3):
    def f(p):
        h = tinggi; box(dinding, p, (0, .7, h / 2), (lebar, 1.4, h), r=.06); box(garis, p, (0, .7, h + .05), (lebar + .16, 1.5, .2), r=.05); s = (lebar - .5) / kol; n = int((h - 1.7) / .82)
        for j in range(n):
            for i in range(kol): x = -lebar / 2 + .25 + s * (i + .5); box(PUTIH, p, (x, -.01, 1.95 + j * .82), (s * .82, .05, .6), r=.03, line=.018); box(KACA2 if (i * 2 + j * 3) % 5 == 0 else KACA, p, (x, -.045, 1.95 + j * .82), (s * .7, .02, .48), r=.02, line=0)
        box(garis, p, (0, -.05, 1.32), (lebar * .9, .2, .16), r=.04, line=.022); box(KACA, p, (0, -.02, .6), (lebar * .74, .06, 1.14), r=.03, line=.022); box(PUTIH, p, (0, -.06, .6), (.06, .03, 1.1), r=.01, line=0)
    return f
def stasiun(p):
    box('#f3c99a', p, (0, .9, 1.25), (9.2, 1.6, 2.5), r=.04)
    V = [(-4.95, .0), (4.95, .0), (4.3, .95), (-4.3, .95)]; plate(MERAH, p, V, 1.9, (0, .85, 2.48)); box(MERAH2, p, (0, .85, 3.46), (8.6, 1.5, .14), r=.04)
    for x in (-3.8, -2.7, -1.6, 1.6, 2.7, 3.8): box(PUTIH, p, (x, .08, 1.05), (.86, .08, 1.7), r=.2, line=.02); box(KACA2 if x in (-2.7, 1.6, 3.8) else KACA, p, (x, .03, 1.05), (.68, .04, 1.5), r=.18, line=0); box(PUTIH, p, (x, 0, 1.2), (.7, .03, .05), r=.01, line=0)
    box('#ffdcb0', p, (0, .75, 2.4), (1.9, 1.75, 4.8), r=.05); plate(MERAH, p, [(-1.15, 0), (1.15, 0), (0, .85)], 1.9, (0, .75, 4.78)); pintu(p, 0, 1.1, 1.75, HIJAU2, -.15)
    o = empty('j', p, (0, -.16, 4.0)); o.rotation_euler = (RODA, 0, 0); lathe(PUTIH, o, [(0, .06), (.55, .06), (.6, 0), (.55, -.06), (0, -.06)], sy=1); tube(GELAP, p, [(0, -.24, 4.3), (0, -.24, 4.0), (.22, -.24, 3.88)], .035, line=0); box(HIJAU2, p, (0, -.2, 2.62), (2.7, .14, .56), r=.06)
def pohon(p, a=('#5aa862', '#74bf6b', '#98d47c')):
    tube(KAYU2, p, [(0, 0, 0), (.05, 0, .8), (0, 0, 1.5)], .15); 
    for x, y, z, r, c in ((-.55, .1, 1.75, .58, a[0]), (.58, .1, 1.8, .58, a[0]), (0, .15, 2.45, .66, a[1]), (0, -.28, 1.95, .66, a[1]), (-.28, -.32, 2.4, .42, a[2])): ball(c, p, (x, y, z), (r, r * .85, r * .88))
def cemara(p):
    tube(KAYU2, p, [(0, 0, 0), (0, 0, .7)], .13)
    for z, r, c in ((.5, .85, '#4d9a5c'), (1.15, .7, '#5aa862'), (1.75, .52, '#74bf6b')): lathe(c, p, [(0, z), (r * .8, z), (r, z + .1), (r * .55, z + .55), (.08, z + 1.0), (0, z + 1.02)], sy=.9)
def semak(p):
    for x, z, r, c in ((-.6, .3, .38, '#5aa862'), (.6, .3, .38, '#5aa862'), (0, .42, .5, '#74bf6b')): ball(c, p, (x, 0, z), (r, r * .8, r * .85))
    for x, z, c in ((-.55, .4, KUNING), (.0, .55, MERAH), (.5, .38, PUTIH), (.2, .3, KUNING)): ball(c, p, (x, -.42 if abs(x) < .3 else -.32, z), .07, line=.014)
def pagar(p):
    for z in (.32, .62): box(KRIM, p, (0, .06, z), (3.0, .07, .1), r=.02, line=.022)
    for i in range(6): box(PUTIH, p, (-1.25 + i * .5, 0, .45), (.2, .09, .9), r=.06, line=.024)
def lampu(p):
    lathe(GELAP, p, [(0, 0), (.24, 0), (.24, .1), (.13, .24), (0, .24)], sy=1); tube(GELAP, p, [(0, 0, .2), (0, 0, 2.9)], .06); box(GELAP, p, (0, 0, 2.95), (.5, .5, .08), r=.02); box('#fff0a8', p, (0, 0, 3.2), (.36, .36, .44), r=.05); lathe(GELAP, p, [(0, 3.66), (.1, 3.6), (.32, 3.44), (0, 3.44)], sy=1)
def awan(p, c=PUTIH):
    for x, z, r in ((-.95, .32, .4), (.95, .32, .42), (-.35, .52, .58), (.4, .5, .52)): ball(c, p, (x, 0, z), (r, r * .5, r * .85), line=0)
    box(c, p, (0, 0, .2), (2.4, .4, .36), r=.17, line=0)
# ikon
def i_lokasi(p): lathe(MERAH, p, [(0, 0), (.1, .16), (.36, .55), (.42, .8), (.34, 1.08), (.18, 1.2), (0, 1.23)], sy=.7); ball(KRIM, p, (0, -.27, .8), (.19, .08, .19), line=.016)
def i_stok(p): box('#dba566', p, (0, 0, .5), (1.15, .85, .95), r=.05); box(KRIM, p, (0, -.435, .5), (.2, .02, .95), r=.004, line=0); box(KRIM, p, (0, 0, .985), (.2, .85, .02), r=.004, line=0); plate(MERAH, p, HEART(.13), .02, (.33, -.44, .3), line=0)
def i_harga(p):
    o = empty('o', p, (0, 0, .62)); o.rotation_euler = (0, .5, 0); plate(KUNING, o, [(-.4, -.6), (.4, -.6), (.4, .3), (.12, .62), (-.12, .62), (-.4, .3)], .14, (0, 0, 0), line=.034); ball(PUTIH, o, (0, -.08, .38), (.08, .03, .08), line=.02); box(MERAH, o, (0, -.08, .02), (.46, .02, .1), r=.01, line=0); box(MERAH, o, (0, -.08, -.22), (.46, .02, .1), r=.01, line=0)
def i_tim(p):
    for x, y, c, b, s in ((-.34, .15, '#cf9870', BIRU, .85), (.3, -.1, '#fffcf7', HIJAU, 1)): ball(b, p, (x, y, .3 * s), (.36 * s, .24 * s, .32 * s)); ball(c, p, (x, y - .02, .86 * s), (.36 * s, .28 * s, .3 * s), sq=.88); [ball(c if s < 1 else '#3a2530', p, (x + e * .25 * s, y, 1.12 * s), .09 * s, line=.024) for e in (-1, 1)]; [ball('#35201f', p, (x + e * .13 * s, y - .3 * s, .85 * s), (.035, .02, .042), line=0) for e in (-1, 1)]
def i_promo(p):
    o = empty('o', p, (0, 0, .62)); o.rotation_euler = (0, -.25, 0); q = empty('q', o); q.rotation_euler = (0, RODA, 0); lathe(MERAH, q, [(.14, -.32), (.2, -.1), (.46, .42), (.5, .42), (.5, .48), (0, .4)], sy=1); lathe(KRIM, q, [(0, -.52), (.17, -.5), (.19, -.3), (0, -.3)], sy=1); tube(GELAP, o, [(-.25, -.05, -.18), (-.2, -.05, -.5)], .07); 
    for a in (-.45, 0, .45): tube(KUNING, o, [(.66 * math.cos(a), 0, .66 * math.sin(a)), (.86 * math.cos(a), 0, .86 * math.sin(a))], .04, line=.02)
def i_alat(p): teko(empty('t', p, (.08, 0, .1)), True)
def i_koin(p): o = empty('o', p, (0, 0, .5)); o.rotation_euler = (RODA, 0, .25); lathe(KUNING, o, [(0, .08), (.46, .08), (.5, .04), (.5, -.04), (.46, -.08), (0, -.08)], sy=1); lathe('#e8a820', o, [(.36, .085), (.4, .085)], sy=1, line=0); biji(p, (.03, -.13, .5), 1.1, .3)
def i_bintang(p): plate(KUNING, p, STAR(.56), .2, (0, 0, .5), (0, 0, .15), line=.036)
def c_cerah(p):
    ball(KUNING, p, (0, 0, .6), (.4, .3, .4)); [ball('#ffb02e', p, (math.cos(a) * .58, .05, .6 + math.sin(a) * .58), (.085, .06, .085), line=.022) for a in [i / 8 * H.TAU for i in range(8)]]
def c_panas(p): c_cerah(p); [ball('#35201f', p, (e * .14, -.3, .64), (.04, .02, .05), line=0) or ball('#ff8a5c', p, (e * .24, -.27, .52), (.06, .02, .04), line=0) for e in (-1, 1)]; ball(BIRU, p, (.42, -.25, .85), (.08, .06, .12), line=.018)
def c_hujan(p):
    for x, z, r in ((-.38, .72, .3), (.38, .72, .3), (0, .86, .4)): ball('#a9b8d4', p, (x, 0, z), (r, r * .7, r * .85))
    box('#a9b8d4', p, (0, -.05, .66), (.9, .36, .28), r=.13, line=0); [ball(BIRU, p, (x, -.1, z), (.065, .05, .12), line=.018) for x, z in ((-.35, .26), (0, .16), (.35, .28))]
def e_payung(p): lathe(MERAH, p, [(0, 1.3), (.3, 1.24), (.62, 1.0), (.75, .74)], sy=.8, wave=.08, n=8); lathe(KRIM, p, [(0, 1.31), (.12, 1.3)], sy=.8, line=0); tube(KAYU2, p, [(0, 0, .8), (0, 0, .18), (.1, 0, .06), (.2, 0, .14)], .04); ball(KUNING, p, (0, 0, 1.33), .06, line=.016)
def e_sapu(p): o = empty('o', p, (0, 0, .7)); o.rotation_euler = (0, .4, 0); tube(KAYU, o, [(0, 0, -.2), (0, 0, .85)], .05); lathe('#f4cf74', o, [(0, -.68), (.36, -.66), (.12, -.18), (0, -.16)], sy=.6); lathe(MERAH, o, [(.13, -.2), (.21, -.32)], sy=.62, line=.016)
def e_ponsel(p): o = empty('o', p, (0, 0, .68)); o.rotation_euler = (0, .12, 0); box(GELAP, o, (0, 0, 0), (.72, .12, 1.26), r=.05); box('#ffd9e2', o, (0, -.066, .02), (.6, .02, 1.02), r=.03, line=0); ball(MERAH, o, (-.1, -.08, .12), (.13, .03, .13), line=0); ball(MERAH, o, (.1, -.08, .12), (.13, .03, .13), line=0); plate(MERAH, o, [(-.21, .06), (.21, .06), (0, -.2)], .05, (0, -.085, 0), line=0)
def e_tumpah(p): o = empty('o', p, (.1, 0, .32)); o.rotation_euler = (0, -1.35, 0); kopi_susu(o, 1.15); ball(SUSU, p, (-.35, -.25, .03), (.75, .5, .035), line=.022)
def e_panggung(p): box(KAYU, p, (0, 0, .14), (1.7, .9, .28), r=.04); [tube(GELAP, p, [(e * .74, .2, .25), (e * .74, .2, 1.4)], .045) for e in (-1, 1)]; [plate([MERAH, KUNING, HIJAU, BIRU, MERAH][i], p, [(-.13, 0), (.13, 0), (0, -.26)], .03, (-.6 + i * .3, .15, 1.36 - .1 * (1 - abs(i - 2) / 2)), line=.018) for i in range(5)]; tube(ABU2, p, [(0, -.1, .28), (0, -.1, .8)], .03, line=.016); ball(GELAP, p, (0, -.12, .88), .1, line=.02)
def e_karung(p): b_kopi(empty('a', p, (-.3, .1, 0))); b_kopi(empty('b', p, (.35, -.15, 0)))
def e_sakit(p): box(PUTIH, p, (0, 0, .48), (1.2, .6, .9), r=.1); box(MERAH, p, (0, -.31, .48), (.5, .03, .16), r=.02, line=0); box(MERAH, p, (0, -.31, .48), (.16, .03, .5), r=.02, line=0); tube(GELAP, p, [(-.25, 0, .93), (-.22, 0, 1.12), (.22, 0, 1.12), (.25, 0, .93)], .045)
def e_wisata(p):
    for x in (-.8, .8): roda(p, x, -.42, .25)
    box(KUNING, p, (0, 0, .95), (2.7, .8, 1.25), r=.14); box(PUTIH, p, (0, -.4, .62), (2.6, .03, .12), r=.01, line=0)
    for x in (-.9, -.25, .4): box(KACA, p, (x, -.41, 1.18), (.52, .04, .46), r=.05, line=.02)
    box(KACA, p, (1.0, -.41, .98), (.42, .04, .86), r=.05, line=.02)
def e_rusak(p): o = empty('o', p, (-.1, 0, 0)); roda(o, 0, 0, .55); q = empty('q', p, (.6, -.35, .5)); q.rotation_euler = (0, .5, 0); tube(ABU2, q, [(0, 0, -.45), (0, 0, .35)], .07); box(ABU2, q, (0, 0, .5), (.38, .14, .26), r=.05); box(KRIM, q, (0, -.02, .6), (.15, .2, .16), r=.02, line=0)
def cicilan(p): box(KRIM, p, (0, 0, .62), (1.1, .1, 1.15), r=.05); box(MERAH, p, (0, -.03, 1.08), (1.12, .1, .26), r=.05, line=.024); [tube(GELAP, p, [(x, -.08, 1.12), (x, -.08, 1.3)], .035, line=.012) for x in (-.3, .3)]; o = empty('o', p, (0, -.12, .5)); o.rotation_euler = (RODA, 0, 0); lathe(KUNING, o, [(0, .04), (.3, .04), (.3, -.04), (0, -.04)], sy=1, line=.024); biji(p, (0, -.17, .5), .8, .3)
def e_rombongan(p):
    box(KAYU, p, (0, 0, .1), (1.7, .8, .16), r=.05)
    for i in range(6): (kopi_susu if i % 2 else kopi_hitam)(empty('k', p, (-.52 + i % 3 * .52, .16 - i // 3 * .34, .18)), .8)
def p_brosur(p): [box([PUTIH, KRIM, '#ffd9e2'][i], p, (-.14 + i * .14, -i * .06, .62), (.74, .03, 1.02), r=.02, rot=(0, -.2 + i * .2, 0), line=.026) for i in range(3)]; o = empty('o', p, (.14, -.15, .62)); o.rotation_euler = (0, .2, 0); plate(MERAH, o, HEART(.17), .02, (0, -.0, .16), line=0); [box(ABU2, o, (0, 0, -.12 - i * .14), (.44, .02, .06), r=.01, line=0) for i in range(2)]
def kios(p): toko(KRIM, HIJAU, MERAH2)(p)

# ================= babak 2: kios =================
def kios2_belakang(p):
    box('#fbe6c8', p, (0, 1.0, 1.9), (8.0, .2, 3.8), r=.04); box('#efd0a4', p, (0, .88, .95), (7.8, .06, 1.6), r=.02, line=.016)
    for x in (-3.95, 3.95): box(HIJAU, p, (x, .3, 1.95), (.26, 1.5, 3.9), r=.05)
    for x in (-2.6, 1.0): box(KAYU2, p, (x, .8, 3.05), (1.9, .34, .1), r=.03, line=.024)
    for i in range(5): (kopi_hitam if i % 2 else kopi_susu)(empty('k', p, (-3.3 + i * .36, .72, 3.1)), .5)
    for i in range(4): box([MERAH, KUNING, BIRU, HIJAU][i], p, (.35 + i * .42, .75, 3.3), (.3, .24, .38), r=.05, line=.022)
    box(GELAP, p, (-.75, .84, 2.95), (1.2, .06, 1.0), r=.04, line=.024); [box(KRIM, p, (-.8, .8, 3.22 - i * .18), (.8 - i % 2 * .16, .02, .05), r=.01, line=0) for i in range(4)]
    box(KAYU, p, (3.05, .84, 2.5), (.95, .06, 1.7), r=.03, line=.024); ball(KUNING, p, (2.72, .78, 2.4), .05, line=.012)
def kios2_depan(p):
    box(HIJAU, p, (0, 0, .7), (8.1, 1.1, 1.3), r=.06); box(KRIM, p, (0, -.56, .72), (7.6, .05, .86), r=.05, line=.022)
    for x in (-3.4, 3.4): plate(MERAH, p, HEART(.15), .03, (x, -.6, .74), line=.016)
    for i in range(7): box('#f3dfbf', p, (-3 + i, -.592, .72), (.04, .01, .7), r=.004, line=0)
    box(KAYU, p, (0, -.05, 1.38), (8.4, 1.35, .14), r=.04); box(KAYU3, p, (0, .02, .06), (8.2, 1.2, .14), r=.03)
def kios2_atap(p):
    atap(p, 8.7, 1.5, 3.95, 15, -.3, MERAH, KRIM); box(HIJAU, p, (0, .3, 4.35), (8.5, 1.7, .22), r=.06); box(KRIM, p, (0, -.42, 4.85), (4.6, .2, .92), r=.1); box(HIJAU, p, (0, -.36, 4.85), (4.86, .16, 1.16), r=.12)
    for x in (-2.0, 2.0): plate(MERAH, p, HEART(.17), .03, (x, -.55, 4.86), line=.014)
def mesin_kasir(p): box(ABU, p, (0, 0, .16), (.72, .55, .3), r=.05); o = empty('o', p, (0, .05, .5)); o.rotation_euler = (-.3, 0, 0); box(GELAP, o, (0, 0, 0), (.66, .08, .44), r=.04); box('#9fe0c4', o, (0, -.05, 0), (.54, .02, .32), r=.02, line=0); box(PUTIH, p, (.2, -.29, .16), (.2, .03, .12), r=.01, line=0)
def espresso(p, c=MERAH):
    box(ABU2, p, (0, 0, .07), (1.25, .7, .14), r=.04); box(c, p, (0, .12, .62), (1.2, .46, .55), r=.09); box(ABU, p, (0, .1, .95), (1.28, .56, .12), r=.04); box(ABU, p, (0, .22, .25), (1.1, .2, .3), r=.03, line=.02)
    for x in (-.3, .3): lathe(GELAP, p, [(0, 0), (.1, 0), (.12, .12), (0, .12)], loc=(x, -.16, .4), sy=1, line=.018); tube(KAYU3, p, [(x, -.22, .46), (x, -.42, .44)], .035, line=.014)
    for i in range(3): ball([KUNING, HIJAU, BIRU][i], p, (-.2 + i * .2, -.13, .72), .05, line=.012)
    kopi_susu(empty('k', p, (-.3, -.2, .14)), .36)
def kompor(p, besar=False):
    box(GELAP, p, (0, 0, .12), (1.2 if besar else .95, .62, .22), r=.05)
    for x in ((-.3, .3) if besar else (0,)): ball('#ff8a3c', p, (x, -.05, .25), (.16, .16, .05), line=0); lathe(ABU, p, [(0, .28), (.24, .28), (.28, .42), (.22, .42), (0, .36)], loc=(x, -.05, 0), sy=1, line=.022); tube(KAYU3, p, [(x + .24, -.1, .38), (x + .5, -.22, .42)], .035, line=.014); box('#e9b872', p, (x, -.05, .44), (.26, .26, .08), r=.03, line=.014)
def meja_tamu(p): lathe(KAYU3, p, [(0, 0), (.34, 0), (.3, .08), (.07, .12), (.07, .8), (0, .8)], sy=1); lathe(KAYU, p, [(0, .8), (.72, .8), (.75, .86), (.72, .92), (0, .92)], sy=.8); lathe(PUTIH, p, [(0, .93), (.1, .93), (.13, 1.06), (0, 1.06)], sy=1, line=.014); ball('#7cc24e', p, (-.03, 0, 1.12), (.09, .07, .1), line=.014); ball(MERAH, p, (.05, -.04, 1.2), .06, line=.012)
def kipas(p): lathe(GELAP, p, [(0, 0), (.32, 0), (.28, .1), (0, .12)], sy=1); tube(ABU2, p, [(0, 0, .1), (0, 0, 1.5)], .05); o = empty('o', p, (0, -.1, 1.8)); o.rotation_euler = (RODA, 0, 0); lathe(BIRU, o, [(.46, -.05), (.52, -.05), (.52, .05), (.46, .05), (.46, -.05)], sy=1, line=.02); [ball(BIRU2, o, (math.cos(a) * .24, math.sin(a) * .24, 0), (.2, .12, .03), rot=(0, 0, a), line=.014) for a in (0, 2.09, 4.19)]; ball(KUNING, o, (0, 0, .06), .09, line=.014)
def wifi(p): box(PUTIH, p, (0, 0, .62), (1.0, .1, 1.0), r=.12); [tube(BIRU, p, [(math.cos(a) * r, -.08, .4 + math.sin(a) * r) for a in (.75, 1.1, 1.57, 2.04, 2.39)], .045, line=0) for r in (.22, .4, .58)]; ball(MERAH, p, (0, -.08, .38), .075, line=0)
def musik(p): box(KAYU, p, (0, 0, .55), (.8, .55, 1.1), r=.08); [(lathe(GELAP, empty('q', p, (0, -.29, z)), [(0, 0)], line=0) if 0 else ball(GELAP, p, (0, -.27, z), (r, .06, r), line=.018), ball(ABU2, p, (0, -.32, z), (r * .45, .04, r * .45), line=0)) for z, r in ((.36, .25), (.82, .15))]; tube(MERAH, p, [(.62, -.1, .95), (.62, -.1, 1.4), (.82, -.1, 1.32)], .035, line=.014); ball(MERAH, p, (.56, -.1, .93), (.1, .06, .075), line=.014)
def tanaman(p):
    lathe(MERAH, p, [(0, 0), (.28, 0), (.36, .5), (.4, .5), (.4, .6), (0, .58)], sy=1)
    for i in range(9): a = i * 2.4; q = .25 + .3 * (i % 3) / 2; x, y, z = math.cos(a) * q, math.sin(a) * q * .6, 1.0 + .16 * (i % 4); tube('#4f8f45', p, [(0, 0, .5), (x * .5, y * .5, z * .75), (x, y, z)], .025, line=.01); ball(['#5aa862', '#74bf6b', '#98d47c'][i % 3], p, (x, y, z), (.19, .05, .27), rot=(0, math.cos(a) * .8, 0), line=.024)
def kios_senin(p):
    toko('#e6dff5', '#7a63ad', '#4a4468')(p); H.fit_now = ''; P = buat(WARGA['senin']); H.pose(P, 'idle', .1, -14); P['root'].parent = p; P['root'].location = (1.75, -.75, 0); P['root'].scale = (.92,) * 3
# menu baru
def teh(p, k=1): gelas(p, [('#d9822e', 0, .62), ('#f3dcb8', .62, .84)], k); [box('#fbe9cf', p, (x * k, -.23 * k, z * k), (.12 * k, .05, .12 * k), r=.02, rot=(0, a, 0), line=.01) for x, z, a in ((-.1, .5, .3), (.1, .62, -.2))]; lathe(PUTIH, p, [(0, .92 * k), (.27 * k, .92 * k), (.33 * k, .84 * k), (0, .84 * k)], sy=1, line=.02); tube(KUNING, p, [(.05, 0, .9), (.13, 0, 1.25)], .04, line=.014); ball(KUNING, p, (-.24, -.1, .92), (.05, .13, .13), line=.018)
def matcha(p, k=1): gelas(p, [('#fff8ea', 0, .3), ('#9cc96b', .3, .7), ('#eaf6fb', .7, .84)], k); lathe(PUTIH, p, [(0, 1.04), (.14, 1.02), (.28, .92), (.33, .84), (0, .84)], sy=1, line=.02); plate(PUTIH, p, HEART(.08), .02, (0, -.27, .5), line=0); tube(HIJAU, p, [(.05, 0, 1.0), (.13, 0, 1.3)], .04, line=.014)
def cokelat(p, k=1): gelas(p, [('#5b3326', 0, .6), ('#8a5640', .6, .78)], k); [ball(PUTIH, p, (x, y, z), r, line=.018) for x, y, z, r in ((-.12, -.05, .84, .15), (.12, -.05, .84, .15), (0, -.03, .98, .15))]; ball(MERAH, p, (0, -.05, 1.15), .075, line=.014)
def piring(p): lathe(PUTIH, p, [(0, .0), (.4, .0), (.62, .08), (.6, .12), (.4, .06), (0, .06)], sy=.8, line=.024)
def roti(p): piring(p); [box(c, p, (x, y, z), (.62, .5, .13), r=.05, rot=(0, a, 0), line=.024) for x, y, z, a, c in ((0, 0, .16, 0, '#d9954e'), (0, 0, .27, 0, '#5b3326'), (0, 0, .38, 0, '#e3a560'))]; box('#ffe08a', p, (.02, -.05, .5), (.2, .18, .1), r=.03, line=.016)
def pisang(p): piring(p); [ball('#eeb04f', p, (x, y, z), (.3, .11, .11), rot=(0, a, .3), line=.024) for x, y, z, a in ((-.14, .08, .19, .1), (.16, .02, .2, -.1), (0, -.12, .22, .05), (.02, .0, .4, -.15))]
def kue(p): piring(p); plate('#6b3f2a', p, [(-.36, 0), (.36, 0), (.36, .42), (-.36, .42)], .44, (0, 0, .1), line=.026); box('#ffd9e2', p, (0, -.01, .32), (.74, .47, .08), r=.02, line=0); box('#ffd9e2', p, (0, 0, .56), (.78, .5, .1), r=.04, line=.022); ball(MERAH, p, (0, -.02, .7), .11, line=.018)
def i_jadwal(p): o = empty('o', p, (0, 0, .62)); o.rotation_euler = (RODA, 0, 0); lathe(HIJAU, o, [(0, .08), (.52, .08), (.58, .04), (.58, -.04), (.52, -.08), (0, -.08)], sy=1); lathe(KRIM, o, [(0, .1), (.46, .1), (.46, .08)], sy=1, line=0); tube(GELAP, p, [(0, -.13, .95), (0, -.13, .62), (.24, -.13, .5)], .045, line=0); [ball(MERAH, p, (math.cos(a) * .37, -.11, .62 + math.sin(a) * .37), .035, line=0) for a in (0, RODA, math.pi, -RODA)]
def i_menu(p): box(KAYU, p, (0, 0, .68), (1.0, .12, 1.25), r=.06); box(KRIM, p, (0, -.065, .66), (.8, .03, 1.0), r=.03, line=0); box(ABU, p, (0, -.08, 1.24), (.36, .12, .16), r=.04, line=.022); [(ball([MERAH, KUNING, HIJAU][i], p, (-.24, -.09, .95 - i * .27), .065, line=0), box(ABU2, p, (.1, -.09, .95 - i * .27), (.4, .02, .07), r=.01, line=0)) for i in range(3)]
def e_listrik(p): ball(KUNING, p, (0, 0, .82), (.42, .36, .44)); lathe(ABU2, p, [(0, .1), (.14, .1), (.2, .2), (.2, .42), (0, .42)], sy=1); [tube(MERAH, p, [(e * .5, -.38, .4), (-e * .5, -.38, 1.24)], .06, line=.018) for e in (1,)]
def e_bocor(p): c_hujan(empty('h', p, (0, .1, .55))); lathe(BIRU, p, [(0, 0), (.32, 0), (.42, .4), (.46, .4), (.46, .46), (0, .4)], sy=.9)
def coffeeshop(p):
    box(KRIM, p, (0, .9, 2.4), (6.4, 1.8, 4.8), r=.06); box(HIJAU, p, (0, .9, 4.9), (6.7, 2.0, .26), r=.06); box(KAYU2, p, (0, .0, 2.55), (6.2, .16, .6), r=.05); plate(MERAH, p, HEART(.24), .04, (0, -.12, 2.56), line=.016)
    for x in (-2.0, 2.0): jendela(p, x, 1.15, 1.8, 1.5, c=KACA2)
    for x in (-2.1, 0, 2.1): jendela(p, x, 3.75, 1.1, 1.1)
    pintu(p, 0, 1.1, 1.85, HIJAU2); [tanaman(empty('t', p, (e * 2.95, -.55, 0))) for e in (-1, 1)]; atap(p, 6.4, .7, 2.3, 11, -.32)

# ================= babak 3: coffee shop =================
def kafe_dinding(p):
    box('#fbe6c8', p, (0, .3, 1.9), (16.2, .3, 3.8), r=.03); box('#e2b98a', p, (0, .12, .55), (16.0, .08, 1.1), r=.02, line=.022); box(KAYU2, p, (0, .1, 1.12), (16.1, .14, .12), r=.03, line=.02); box(HIJAU2, p, (0, .1, 3.72), (16.2, .2, .26), r=.04)
    for i in range(16): box('#d3a473', p, (-7.5 + i, .07, .55), (.04, .02, .95), r=.004, line=0)
    for x in (-6.5, -2.9): box(KAYU2, p, (x, 0, 2.75), (2.3, .34, .1), r=.03, line=.024); [(kopi_susu if i % 2 else kopi_hitam)(empty('k', p, (x - .85 + i * .42, -.02, 2.8)), .5) for i in range(5)]
    box(GELAP, p, (-4.7, .06, 2.6), (1.25, .08, 1.5), r=.04, line=.026); [box(KRIM, p, (-4.75, .01, 3.05 - i * .22), (.85 - i % 2 * .18, .02, .06), r=.01, line=0) for i in range(5)]
    for x in (1.6, 4.1): box(PUTIH, p, (x, .08, 2.35), (2.1, .12, 1.75), r=.05, line=.028); box('#a9def3', p, (x, .01, 2.35), (1.84, .03, 1.5), r=.03, line=0); ball('#8fd08a', p, (x - .5, .0, 1.75), (.42, .02, .3), line=0); ball('#74bf6b', p, (x + .35, -.005, 1.72), (.55, .02, .28), line=0); box(PUTIH, p, (x, -.02, 2.35), (.07, .04, 1.55), r=.01, line=0); box(PUTIH, p, (x, -.02, 2.35), (1.9, .04, .07), r=.01, line=0)
    pintu(p, 6.75, 1.5, 2.6, HIJAU, .1); box(KACA, p, (6.75, .0, 1.65), (.95, .03, 1.2), r=.04, line=.02); plate(MERAH, p, HEART(.14), .02, (6.75, -.03, 1.7), line=0)
def lampu_gantung(p): tube(GELAP, p, [(0, 0, 1.0), (0, 0, 2.0)], .025, line=0); lathe(MERAH, p, [(0, 1.05), (.12, 1.03), (.2, .9), (.46, .5), (.42, .5), (0, .8)], sy=1); ball('#fff0a8', p, (0, 0, .52), (.2, .2, .15), line=.02)
def stul(p): lathe(KAYU3, p, [(0, 0), (.22, 0), (.18, .07), (.05, .1), (.05, .5), (0, .5)], sy=1, line=.024); lathe(MERAH, p, [(0, .5), (.27, .5), (.31, .56), (.27, .63), (0, .64)], sy=.85)
def meja_kerja(p):
    for e in (-1, 1): box(KAYU2, p, (e * .7, 0, .42), (.1, .7, .84), r=.02)
    box(KAYU, p, (0, 0, .88), (1.75, .95, .11), r=.04); box(ABU, p, (-.15, -.08, .97), (.62, .42, .05), r=.02, line=.02); o = empty('o', p, (-.15, .14, 1.16)); o.rotation_euler = (-.15, 0, 0); box(ABU2, o, (0, 0, 0), (.64, .05, .42), r=.03, line=.024); plate(PUTIH, o, HEART(.08), .02, (0, -.04, 0), line=0)
    tube(GELAP, p, [(.6, .15, .93), (.66, .15, 1.35), (.42, .1, 1.5)], .03, line=.014); lathe(KUNING, p, [(0, .16), (.07, .15), (.17, 0), (0, .02)], loc=(.4, .1, 1.38), sy=1, line=.02)
def meja_besar(p):
    for e in (-1, 1): box(KAYU3, p, (e * 1.35, 0, .42), (.16, .8, .84), r=.03)
    box(KAYU, p, (0, 0, .89), (3.3, 1.1, .13), r=.05); box(KRIM, p, (0, -.02, .97), (1.5, .8, .03), r=.02, line=.014); lathe(PUTIH, p, [(0, .98), (.1, .98), (.14, 1.14), (0, 1.14)], sy=1, line=.016); [ball(c, p, (x, -.02, z), r, line=.014) for x, z, r, c in ((-.07, 1.24, .1, '#7cc24e'), (.07, 1.27, .1, '#7cc24e'), (0, 1.34, .09, MERAH))]
def sofa(p):
    box('#e88a7a', p, (0, .3, .78), (3.2, .34, 1.1), r=.16); box('#f2a08f', p, (0, -.06, .42), (3.1, .85, .42), r=.12); [box('#e88a7a', p, (e * 1.55, -.05, .5), (.34, .95, .72), r=.15) for e in (-1, 1)]; [box(c, p, (x, .06, .82), (.5, .18, .46), r=.12, rot=(-.2, a, 0), line=.026) for x, a, c in ((-1.05, .2, KUNING), (1.05, -.2, HIJAU))]; [box(KAYU3, p, (e * 1.35, -.2, .08), (.14, .14, .16), r=.03, line=.02) for e in (-1, 1)]
def meja_rendah(p): [box(KAYU3, p, (e * .55, 0, .2), (.1, .4, .4), r=.02, line=.024) for e in (-1, 1)]; box(KAYU, p, (0, 0, .43), (1.5, .62, .1), r=.05)
def rak_buku(p):
    box(KAYU2, p, (0, .1, 1.15), (1.6, .5, 2.3), r=.05); C = [MERAH, KUNING, BIRU, HIJAU, '#a98be0', KRIM]
    for j in range(3):
        z = .5 + j * .68; box(KAYU3, p, (0, -.13, z), (1.36, .06, .56), r=.02, line=0)
        for i in range(6): h = .34 + (i * 7 + j * 5) % 4 * .045; box(C[(i + j * 2) % 6], p, (-.54 + i * .2, -.18, z - .27 + h / 2), (.16, .14, h), r=.02, line=.014)
    tanaman(empty('t', p, (.35, .05, 2.28))) if 0 else [ball('#74bf6b', p, (.4 + x, .05, 2.42 + z), .15, line=.02) for x, z in ((-.12, 0), (.12, 0), (0, .14))]
def lampu_hias(p): lathe(KAYU3, p, [(0, 0), (.3, 0), (.26, .08), (0, .1)], sy=1); tube(KAYU3, p, [(0, 0, .08), (0, 0, 1.7)], .04); lathe('#ffe08a', p, [(.5, 1.55), (.3, 2.15), (0, 2.16)], sy=1); lathe('#ffb84d', p, [(.5, 1.55), (.505, 1.62)], sy=1, line=0); ball('#fff6d0', p, (0, 0, 1.55), (.3, .3, .1), line=0)
def colokan(p): box(PUTIH, p, (0, 0, .55), (.62, .42, 1.1), r=.1); [box('#dfe3ee', p, (0, -.22, z), (.38, .03, .28), r=.05, line=.016) for z in (.78, .4)]; [ball(GELAP, p, (x, -.245, z), (.035, .02, .05), line=0) for x in (-.07, .07) for z in (.78, .4)]; plate(KUNING, p, [(-.03, .2), (.12, .2), (.03, .02), (.13, .02), (-.08, -.24), (-.01, -.04), (-.12, -.04)], .05, (0, -.02, 1.36), line=.022)
def panggung(p):
    box(KAYU, p, (0, 0, .16), (3.4, 1.2, .32), r=.05); box('#5d4a8a', p, (0, .5, 1.35), (3.3, .1, 2.1), r=.06); [plate(KUNING, p, STAR(.13), .03, (x, .42, z), line=.014) for x, z in ((-1.2, 1.9), (-.4, 2.1), (.5, 1.85), (1.3, 2.1))]; tube(ABU2, p, [(.5, -.2, .3), (.5, -.2, 1.35)], .035, line=.018); ball(GELAP, p, (.5, -.25, 1.42), .11, line=.02)
    ball(KAYU, p, (-.75, -.1, .72), (.34, .12, .36)); ball(KAYU, p, (-.75, -.1, 1.05), (.25, .1, .24)); ball(GELAP, p, (-.75, -.22, .85), (.1, .02, .1), line=0); box(KAYU3, p, (-.75, -.1, 1.6), (.1, .08, .85), r=.02, line=.022)
def sudut_main(p):
    box('#9fd8c8', p, (0, 0, .04), (3.3, 1.3, .08), r=.04, line=.024); [box(c, p, (x, y, z), (.36, .36, .36), r=.05, rot=(0, 0, a), line=.024) for x, y, z, a, c in ((-1.1, 0, .27, .2, MERAH), (-.68, -.1, .27, -.2, KUNING), (-.9, -.05, .63, .1, BIRU))]
    tube(MERAH, p, [(.35, .3, 1.15), (.8, .2, .95), (1.25, 0, .4), (1.5, -.1, .2)], .13); [tube(BIRU, p, [(x, .3, .1), (x, .3, 1.2)], .05, line=.022) for x in (.1, .5)]; ball(KUNING, p, (.0, -.35, .26), .19)
def sekat(p): box(KAYU2, p, (0, 0, .3), (1.7, .4, .6), r=.05); [ball(c, p, (-.62 + i * .25, -.02, .78 + (i % 2) * .16), (.22, .17, .28), line=.024) for i, c in enumerate(['#5aa862', '#74bf6b', '#98d47c', '#74bf6b', '#5aa862', '#74bf6b'])]
def latte(p, k=1): lathe(PUTIH, p, [(0, 0), (.42, 0), (.5, .07), (.3, .06), (0, .06)], sy=.85, line=.024); lathe(MERAH, p, [(0, .06), (.2, .06), (.33, .3), (.35, .46), (.3, .46), (0, .4)], sy=.95); lathe('#c98f5e', p, [(0, .47), (.31, .465)], sy=.95, line=0); tube(MERAH, p, [(.32, 0, .38), (.5, 0, .34), (.44, 0, .17), (.27, 0, .16)], .04, line=.018); ball(KRIM, p, (0, -.02, .5), (.17, .16, .05), line=.012)
def pasta(p): piring(p); [tube('#f5cf6b', p, [(math.cos(a) * r, math.sin(a) * r * .7, .16 + z) for a in [i / 8 * H.TAU for i in range(9)]], .055, line=.016) for r, z in ((.38, 0), (.3, .09), (.2, .17), (.09, .23))]; ball(MERAH, p, (0, -.03, .48), (.2, .16, .1), line=.02); ball('#74bf6b', p, (.06, -.08, .6), (.1, .05, .06), line=.014)
def jus(p, k=1): gelas(p, [('#ff9a3c', 0, .55), ('#ffbf5e', .55, .8)], k); lathe(PUTIH, p, [(.3, .8), (.31, .84)], sy=1, line=.018); tube(HIJAU, p, [(.02, 0, .7), (.14, 0, 1.25)], .04, line=.014); ball('#ff9a3c', p, (-.22, -.08, .9), (.05, .16, .16), line=.02)
def i_denah(p): box(KRIM, p, (0, 0, .64), (1.3, .1, 1.1), r=.05); [box(c, p, (x, -.06, z), (w, .03, h), r=.02, line=.014) for x, z, w, h, c in ((-.33, .9, .44, .3, MERAH), (.28, .86, .5, .4, BIRU), (-.24, .42, .62, .42, KUNING), (.4, .36, .28, .28, HIJAU))]
def i_pelanggan(p):
    for x, y, c, b, s in ((-.42, .2, '#fff1e6', '#ffb84d', .8), (.42, .2, '#aab3c6', '#4a5a86', .8), (0, -.1, '#f29455', '#ff9fb5', .95)): ball(b, p, (x, y, .3 * s), (.34 * s, .24 * s, .3 * s)); ball(c, p, (x, y - .02, .84 * s), (.36 * s, .28 * s, .3 * s), sq=.88); [ball('#35201f', p, (x + e * .13 * s, y - .3 * s, .84 * s), (.034, .02, .042), line=0) for e in (-1, 1)]
def cabang(p): [toko(KRIM, c, d)(empty('t', p, (x, y, 0))) for x, y, c, d in ((-2.6, .8, MERAH, HIJAU2), (2.6, .8, BIRU, MERAH2), (0, -.6, HIJAU, MERAH2))]

# ================= babak 4: peta kota =================
def rumah(dinding, atapnya, pintunya):
    def f(p):
        box(dinding, p, (0, .7, .85), (2.3, 1.4, 1.7), r=.05); plate(atapnya, p, [(-1.45, 0), (1.45, 0), (0, 1.15)], 1.7, (0, .65, 1.66)); box(KAYU3, p, (.75, .7, 2.5), (.3, .3, .8), r=.03); pintu(p, -.5, .6, 1.05, pintunya); jendela(p, .5, .95, .6, .55, c=KACA2)
    return f
def mal(p):
    box('#cfdcf2', p, (0, .9, 1.5), (5.2, 1.8, 3.0), r=.08); box('#f7a8bd', p, (0, .9, 3.08), (5.4, 1.95, .22), r=.06); box(KACA, p, (0, -.03, 1.25), (2.0, .1, 2.4), r=.05, line=.026); [box(PUTIH, p, (x, -.1, 1.25), (.06, .03, 2.3), r=.01, line=0) for x in (-.5, 0, .5)]
    for x in (-1.75, 1.75): box(MERAH, p, (x, -.02, 1.9), (1.1, .08, 1.4), r=.05, line=.024); plate(KRIM, p, HEART(.26 if 0 else .15), .03, (x, -.08, 1.9), line=0); atap(p, 1.35, .5, .98, 3, -.2, KUNING, KRIM)
    box(KUNING, p, (0, -.05, 2.75), (1.9, .14, .44), r=.08); [ball(MERAH, p, (-.6 + i * .3, -.14, 2.75), .06, line=0) for i in range(5)]
def pasar(p):
    for x, y, a, b in ((-1.25, .5, HIJAU, KRIM), (1.25, .5, KUNING, KRIM), (0, -.35, MERAH, KRIM)):
        q = empty('t', p, (x, y, 0)); [tube(KAYU3, q, [(e * .95, .3, 0), (e * .95, .3, 1.75)], .05, line=.02) for e in (-1, 1)]; box(KAYU, q, (0, 0, .42), (1.95, .7, .8), r=.04)
        for i in range(6): ball([MERAH, '#ff9a3c', '#74bf6b', KUNING, '#a98be0', MERAH][i], q, (-.72 + i * .29, -.12, .9), .14, line=.018)
        atap(q, 2.2, .9, 1.8, 5, 0, a, b)
def pantai(p):
    ball('#f3dca4', p, (0, .2, -.25), (3.0, 1.3, .5), line=.03); tube(KAYU2, p, [(-1.2, .3, .1), (-1.05, .3, 1.1), (-.75, .3, 2.1)], .11)
    for a in range(7): r = a / 7 * H.TAU; tube('#5aa862', p, [(-.75, .3, 2.1), (-.75 + math.cos(r) * .55, .3 + math.sin(r) * .3, 2.4), (-.75 + math.cos(r) * 1.15, .3 + math.sin(r) * .55, 1.95)], .15, line=.024, taper=lambda q: 1.1 - q * .9)
    tube(KAYU, p, [(1.1, 0, .15), (1.1, 0, 1.5)], .05); lathe(MERAH, empty('u', p, (1.1, 0, 0)), [(0, 1.75), (.5, 1.62), (1.0, 1.25)], sy=.8, wave=.08, n=8); box(BIRU, p, (1.45, -.4, .28), (1.0, .45, .1), r=.04, rot=(0, -.2, 0)); ball(KUNING, p, (.1, -.75, .3), .2)
def rumahsakit(p):
    box(PUTIH, p, (0, .8, 1.6), (3.8, 1.6, 3.2), r=.06); box('#8fd0c0', p, (0, .8, 3.28), (4.0, 1.75, .2), r=.05); [jendela(p, x, z, .6, .55) for x in (-1.3, 1.3) for z in (.9, 1.75)]; box(KACA, p, (0, -.03, .65), (1.1, .08, 1.25), r=.04, line=.024); box(PUTIH, p, (0, -.06, 2.35), (1.0, .1, .95), r=.08, line=.026); box(MERAH, p, (0, -.12, 2.35), (.64, .04, .2), r=.02, line=0); box(MERAH, p, (0, -.12, 2.35), (.2, .04, .64), r=.02, line=0)
def cabang_toko(warna, gelap, lambang):
    def f(p):
        box(KRIM, p, (0, .8, 1.35), (3.5, 1.6, 2.7), r=.05); box(warna, p, (0, .8, 2.8), (3.75, 1.8, .24), r=.06); box(warna, p, (0, -.04, 2.3), (3.0, .1, .46), r=.06, line=.024); [plate(KRIM, p, HEART(.1), .02, (x, -.1, 2.3), line=0) for x in (-.9, 0, .9)]; atap(p, 3.5, .7, 1.85, 7, -.3, warna, KRIM); jendela(p, -.72, .85, 1.45, .95, c=KACA2); pintu(p, .98, .75, 1.35, gelap); lambang(empty('l', p, (0, .2, 2.95)))
    return f
def dapur_pusat(p):
    box('#f4dcc0', p, (0, .9, 1.3), (5.6, 1.8, 2.6), r=.05); box(HIJAU, p, (0, .9, 2.7), (5.8, 2.0, .24), r=.06)
    for x in (-1.6, .1): box(ABU, p, (x, -.03, .85), (1.4, .1, 1.6), r=.04, line=.026); [box(ABU2, p, (x, -.09, .35 + i * .32), (1.25, .02, .05), r=.01, line=0) for i in range(4)]
    jendela(p, 1.95, 1.05, 1.1, .8); box(KRIM, p, (0, -.04, 2.15), (3.2, .1, .5), r=.06, line=.024); [biji(p, (x, -.13, 2.15), .62) for x in (-1.1, 0, 1.1)]
    for x in (1.4, 2.2): lathe(ABU, p, [(0, 2.8), (.22, 2.8), (.22, 4.0), (.3, 4.02), (.3, 4.18), (0, 4.18)], loc=(x, .9, 0), sy=1)
def van(p):
    for x in (-.75, .75): roda(p, x, -.42, .25)
    box(HIJAU, p, (-.25, 0, .85), (1.9, .8, 1.05), r=.12); box(KRIM, p, (.95, 0, .68), (.7, .78, .72), r=.12); box(KACA, p, (1.02, -.39, .82), (.42, .04, .34), r=.05, line=.018); plate(KRIM, p, HEART(.14), .02, (-.25, -.42, .92), line=0); box(PUTIH, p, (-.05, -.4, .47), (2.2, .03, .08), r=.01, line=0)
def i_peta(p): [box(c, p, (-.42 + i * .42, (-.05 if i % 2 else .02), .6), (.43, .06, 1.05), r=.02, rot=(0, 0, .22 if i % 2 else -.22)) for i, c in enumerate(('#b7dfa0', KRIM, '#a9d8ef'))]; i_lokasi(empty('l', p, (.05, -.25, .35)))
def i_pasokan(p): van(p)
def i_kantor(p): kantor(3.9, '#b9cbe6', '#7f97c4', 2.6, 3)(p)
def i_uang(p): [lathe(KUNING, p, [(0, z), (.36, z), (.4, z + .05), (.4, z + .13), (.36, z + .18), (0, z + .18)], loc=(x, y, 0), sy=1) for x, y, n in ((-.32, .1, 4), (.36, .1, 2), (.05, -.35, 3)) for z in [i * .19 for i in range(n)]]
def e_masalah(p): plate(KUNING, p, [(-.62, 0), (.62, 0), (0, 1.08)], .14, (0, 0, .06), line=.04); box(GELAP, p, (0, -.1, .56), (.11, .04, .36), r=.04, line=0); ball(GELAP, p, (0, -.1, .25), .065, line=0)
_lap = lambda p: (box(ABU2, p, (0, 0, .06), (.8, .5, .08), r=.02, line=.024), box(GELAP, p, (0, .2, .36), (.8, .07, .52), r=.04, line=.024), box(BIRU, p, (0, .155, .36), (.66, .02, .4), r=.01, line=0))
_balon = lambda p: [(ball(c, p, (x, 0, z), (.24, .22, .28), line=.024), tube(GELAP, p, [(x, 0, z - .28), (0, 0, 0)], .012, line=0)) for x, z, c in ((-.3, .7, MERAH), (.3, .7, BIRU), (0, .95, KUNING))]
_hati = lambda p: ball(MERAH, p, (-.17, 0, .55), (.24, .16, .24), line=.03) and ball(MERAH, p, (.17, 0, .55), (.24, .16, .24), line=.03) and plate(MERAH, p, [(-.37, .46), (.37, .46), (0, 0)], .24, (0, 0, 0), line=.02)
_gelas = lambda p: es_kopi(p, .85)

# ================= babak 5: jaringan nasional =================
PULAU = [ # garis pantai yang disederhanakan, dalam satuan x (0 sampai 27) dan z (0 sampai 9.6)
    [(.5, 8.7), (1.4, 9.0), (2.7, 8.1), (3.5, 7.0), (4.6, 6.0), (5.6, 4.9), (6.5, 3.7), (6.6, 2.7), (5.7, 2.5), (4.7, 3.4), (3.5, 4.7), (2.5, 6.0), (1.5, 7.2), (.6, 8.0)],
    [(6.3, 1.9), (7.3, 2.25), (8.8, 2.05), (10.2, 2.1), (11.6, 1.95), (13.1, 1.6), (13.5, 1.05), (12.6, .7), (11.0, .75), (9.4, .85), (7.8, 1.0), (6.5, 1.25)],
    [(14.1, 1.35), (14.9, 1.5), (15.5, 1.15), (15.2, .75), (14.4, .7), (13.95, .95)],
    [(16.0, 1.2), (17.0, 1.35), (17.4, .95), (16.8, .65), (16.05, .75)], [(17.9, .95), (19.4, 1.15), (20.3, .8), (19.6, .45), (18.1, .5)],
    [(8.6, 6.4), (9.2, 7.7), (10.4, 8.3), (11.6, 9.0), (12.9, 8.9), (13.6, 7.9), (13.3, 6.6), (12.8, 5.4), (11.8, 4.2), (10.5, 3.7), (9.3, 4.1), (8.6, 5.2)],
    [(15.4, 7.6), (16.4, 8.0), (18.0, 7.9), (18.6, 8.3), (18.5, 7.5), (17.2, 7.2), (16.5, 6.7), (17.4, 6.3), (18.3, 6.1), (17.9, 5.5), (17.0, 5.4), (17.5, 4.2), (17.2, 3.4), (16.6, 3.9), (16.3, 4.9), (15.9, 3.5), (15.2, 3.2), (15.3, 4.9), (15.5, 6.2)],
    [(19.6, 6.8), (20.2, 7.4), (20.6, 6.7), (20.1, 6.0)], [(19.5, 4.5), (20.6, 4.7), (20.7, 4.1), (19.7, 4.0)],
    [(21.3, 6.3), (22.2, 6.9), (22.9, 6.1), (23.6, 5.7), (24.6, 6.4), (26.4, 6.0), (26.5, 2.4), (25.7, 2.5), (24.8, 3.2), (23.9, 3.0), (23.2, 4.0), (22.4, 4.7), (21.8, 5.4)]]
def halus(p, n=5): # membulatkan sudut garis pantai
    out = []; N = len(p)
    for i in range(N):
        a, b, c, d = (Vector(p[(i + k) % N]) for k in (-1, 0, 1, 2))
        for j in range(n): t = j / n; q = .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); out.append((q.x, q.y))
    return out
def besarkan(p, m): c = Vector((sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p))); return [tuple(Vector(q) + (Vector(q) - c).normalized() * m) for q in p]
def nusantara(p):
    for i, q in enumerate(PULAU):
        h = halus(q); plate('#8fdcf0', p, besarkan(h, .34), .1, (-13.5, .5, 0), line=0); plate('#f7e3ae', p, besarkan(h, .13), .3, (-13.5, .2, 0), line=.04); plate('#9fd27f', p, h, .3, (-13.5, -.1, 0), line=0); plate('#b4df94', p, besarkan(h, -.22), .3, (-13.5, -.14, 0), line=0) if len(q) > 6 else None
def roastery(p):
    box('#c9785c', p, (0, .9, 1.35), (4.6, 1.8, 2.7), r=.05); box(HIJAU2, p, (0, .9, 2.82), (4.85, 2.0, .24), r=.06); jendela(p, 1.35, 1.2, 1.3, 1.1, c=KACA2); box(KRIM, p, (0, -.04, 2.25), (3.0, .1, .5), r=.06, line=.024); [biji(p, (x, -.13, 2.25), .62) for x in (-1.0, 0, 1.0)]
    o = empty('o', p, (-1.0, -.45, .95)); o.rotation_euler = (RODA, 0, 0); lathe(ABU, o, [(0, -.5), (.72, -.5), (.78, -.4), (.78, .4), (.72, .5), (0, .5)], sy=1); lathe(MERAH, o, [(0, .52), (.44, .52), (.44, .56), (0, .57)], sy=1, line=.02); biji(p, (-1.0, -1.05, .95), 1.2); [box(GELAP, p, (x, -.45, .12), (.16, .6, .26), r=.03) for x in (-1.5, -.5)]
    lathe(ABU2, p, [(0, 2.9), (.26, 2.9), (.26, 4.1), (.36, 4.15), (.36, 4.35), (0, 4.35)], loc=(-1.0, .9, 0), sy=1)
def kebun(p):
    ball('#a5cf7f', p, (0, .5, -.3), (2.4, 1.2, .85), line=.03)
    for x, y, k in ((-1.35, .35, .8), (0, .55, .95), (1.35, .35, .8), (-.7, -.3, .9), (.7, -.3, .9)):
        q = empty('t', p, (x, y, .25)); tube(KAYU2, q, [(0, 0, 0), (0, 0, .5 * k)], .06, line=.016); [ball(c, q, (dx * k, dy, z * k), (.36 * k, .28 * k, .32 * k), line=.024) for dx, dy, z, c in ((-.2, 0, .62, '#4d9a5c'), (.2, 0, .62, '#4d9a5c'), (0, -.05, .9, '#5aa862'))]; [ball(MERAH, q, (dx * k, -.3 * k, z * k), .075, line=.012) for dx, z in ((-.24, .6), (.05, .78), (.26, .55), (-.02, .5))]
def kapal(p):
    plate('#c9524f', p, [(-1.35, .2), (1.6, .2), (1.95, .85), (-1.55, .85)], .8, (0, 0, 0)); box(KRIM, p, (.05, 0, .9), (3.3, .84, .1), r=.03, line=.02); box(PUTIH, p, (-.95, 0, 1.35), (.85, .6, .85), r=.06); box(KACA, p, (-.9, -.31, 1.5), (.55, .03, .26), r=.03, line=.016); lathe(HIJAU, p, [(0, 1.75), (.17, 1.75), (.17, 2.2), (0, 2.2)], loc=(-1.0, .05, 0), sy=1)
    for i in range(3): box([HIJAU, KUNING, BIRU][i], p, (.02 + i * .6, 0, 1.2), (.54, .6, .48), r=.03, line=.026)
    ball(PUTIH, p, (1.3, -.3, .14), (.75, .2, .13), line=0); ball(PUTIH, p, (-.6, -.3, .12), (1.1, .2, .12), line=0)
def kantor_bubu(p):
    kantor(8.6, '#f3ead8', HIJAU, 4.0, 4)(p); box(HIJAU, p, (0, .2, 9.3), (2.7, .5, 1.2), r=.12); plate(MERAH, p, HEART(.15), .04, (-.85, -.1, 9.32), line=0); biji(p, (.1, -.12, 9.3), 1.4); plate(MERAH, p, HEART(.15), .04, (.95, -.1, 9.32), line=0); [tanaman(empty('t', p, (e * 2.3, -.4, 0))) for e in (-1, 1)]
def e_badai(p): [ball('#7f8db0', p, (x, 0, z), (r, r * .7, r * .85)) for x, z, r in ((-.42, 1.0, .32), (.42, 1.0, .32), (0, 1.15, .43))]; box('#7f8db0', p, (0, -.05, .92), (1.0, .4, .3), r=.14, line=0); plate(KUNING, p, [(-.02, .75), (.26, .75), (.1, .42), (.28, .42), (-.14, -.1), (0, .28), (-.2, .28)], .12, (0, -.1, 0), line=.03)
def e_naik(p): [box(c, p, (-.5 + i * .4, 0, h / 2), (.3, .3, h), r=.04, line=.03) for i, (h, c) in enumerate(((.35, HIJAU), (.6, KUNING), (.95, MERAH)))]; tube(GELAP, p, [(-.65, -.2, .55), (-.1, -.2, .85), (.55, -.2, 1.35)], .05, line=0); plate(GELAP, p, [(-.2, -.02), (.12, .28), (.16, -.14)], .08, (.55, -.2, 1.32), line=0)

# ================= babak 6: kantor pusat =================
LANTAI = 3.05 # tinggi satu lantai
def gedung(p): # lima lantai dilihat dari depan tanpa dinding muka: lobi, kopi kemasan, aplikasi, luar negeri, ruang direktur utama
    w, warna = 12.4, ('#fbe6c8', '#dff0e2', '#e3e8f8', '#d9eef7', '#fbe0dc')
    for i in range(5):
        z = i * LANTAI; box(warna[i], p, (0, 1.5, z + 1.55), (w, .2, 2.9), r=.02, line=.02); box(KAYU2 if i % 2 == 0 else '#8f97b5', p, (0, .62, z + .02), (w + .5, 1.9, .2), r=.05)
        for e in (-1, 1): box(HIJAU2, p, (e * (w / 2 + .14), .6, z + 1.55), (.32, 1.95, 3.05), r=.05)
        box(warna[i], p, (0, 1.36, z + .4), (w - .1, .06, .6), r=.02, line=0); box(KAYU, p, (0, 1.32, z + .74), (w - .1, .08, .08), r=.02, line=.014)
        for x in ((-3.9, 3.9) if i in (0, 4) else (-4.6, -1.5, 1.6)): jendela(p, x, z + 1.75, 1.5, 1.25, y=1.36)
    for i in range(1, 5): box(ABU, p, (5.15, 1.3, i * LANTAI + 1.2), (1.25, .12, 2.2), r=.04); box(ABU2, p, (5.15, 1.22, i * LANTAI + 1.16), (.05, .03, 2.0), r=.01, line=0)
    box(HIJAU, p, (0, .65, 5 * LANTAI + .1), (w + .9, 2.2, .36), r=.08); box(HIJAU2, p, (0, .3, 5 * LANTAI + .95), (5.2, .5, 1.3), r=.14); biji(p, (0, -.02, 5 * LANTAI + .95), 1.5); [plate(MERAH, p, HEART(.26), .05, (e * 1.6, .03, 5 * LANTAI + .98), line=.016) for e in (-1, 1)]
    # lobi dan gerai contoh
    box(HIJAU, p, (-3.6, .2, .62), (3.0, .8, 1.05), r=.06); box(KAYU, p, (-3.6, .15, 1.18), (3.2, 1.0, .12), r=.04); espresso(empty('a', p, (-4.3, .1, 1.24))); mesin_kasir(empty('b', p, (-2.8, .0, 1.24))); sofa(empty('c', p, (3.6, .3, .12))); tanaman(empty('d', p, (5.6, .1, .12))); pintu(p, .4, 1.5, 2.2, HIJAU, 1.34)
    # pabrik kemasan
    z = LANTAI + .12; box(ABU2, p, (-1.6, .2, z + .55), (6.6, .7, .22), r=.08); [box(GELAP, p, (x, .2, z + .22), (.14, .5, .44), r=.02, line=.016) for x in (-4.6, -2.6, -.6, 1.4)]
    for i, x in enumerate((-3.9, -2.4, -.9, .6)): b_kopi(empty('k', p, (x, .1, z + .68)))
    box(MERAH, p, (3.0, .5, z + .95), (1.5, 1.0, 1.85), r=.1); box(KACA, p, (3.0, -.02, z + 1.25), (.9, .05, .6), r=.04, line=.02); [i_stok(empty('s', p, (-5.4, .3, z + h))) for h in (0, 1.0)]
    # ruang aplikasi
    z = 2 * LANTAI + .12
    for x in (-4.3, -1.5, 1.3): meja_kerja(empty('m', p, (x, .3, z)))
    box(GELAP, p, (3.5, 1.1, z + 1.6), (1.5, .1, 1.3), r=.05); [box(c, p, (3.05 + i * .3, 1.02, z + 1.15 + h / 2), (.2, .03, h), r=.01, line=0) for i, (h, c) in enumerate(((.3, MERAH), (.5, KUNING), (.75, HIJAU), (.95, BIRU)))]
    # ruang luar negeri
    z = 3 * LANTAI + .12; meja_besar(empty('n', p, (-2.6, .3, z))); o = empty('o', p, (1.6, .3, z)); lathe(KAYU2, o, [(0, 0), (.42, 0), (.34, .1), (.08, .16), (.08, .5), (0, .5)], sy=1); ball(BIRU, o, (0, 0, 1.12), (.62, .62, .62)); [ball('#8fd08a', o, (x, -.42, y), (a, .2, b), line=0) for x, y, a, b in ((-.2, 1.3, .24, .18), (.18, .98, .2, .26), (-.28, .85, .14, .12))]; rak_buku(empty('r', p, (3.6, .8, z)))
    # ruang direktur utama
    z = 4 * LANTAI + .12; meja_besar(empty('q', p, (0, .1, z))); tanaman(empty('t', p, (-5.3, .3, z))); rak_buku(empty('u', p, (-2.0, 1.0, z))); lampu_hias(empty('v', p, (2.4, .6, z)))
def papan_bursa(p): box(KAYU2, p, (0, 0, .5), (.3, .3, 1.0), r=.03); box(HIJAU2, p, (0, -.05, 2.1), (4.6, .24, 2.6), r=.12); box('#25374a', p, (0, -.19, 2.1), (4.2, .04, 2.2), r=.05, line=.016)
def i_saham(p): box('#25374a', p, (0, 0, .68), (1.35, .12, 1.15), r=.08); tube(KUNING, p, [(-.5, -.1, .4), (-.2, -.1, .68), (.05, -.1, .52), (.48, -.1, 1.02)], .06, line=.014); plate(KUNING, p, [(-.16, 0), (.16, 0), (0, .24)], .05, (.5, -.1, 1.0), (0, .7, 0), line=.014)
def i_divisi(p): box(HIJAU, p, (0, 0, 1.05), (.6, .3, .4), r=.06); tube(GELAP, p, [(0, .05, .85), (0, .05, .62)], .04, line=0); tube(GELAP, p, [(-.5, .05, .62), (.5, .05, .62)], .04, line=0); [(tube(GELAP, p, [(x, .05, .62), (x, .05, .42)], .04, line=0), box(c, p, (x, 0, .25), (.42, .3, .38), r=.06)) for x, c in ((-.5, MERAH), (0, KUNING), (.5, BIRU))]
def i_akuisisi(p): kantor(1.75, '#f3ead8', HIJAU, 1.1, 2)(empty('a', p, (-.42, .1, 0))); kantor(1.3, '#e6dff5', '#7a63ad', .8, 2)(empty('b', p, (.62, -.2, 0)))
def menara_senin(p): kantor(8.0, '#e6dff5', '#7a63ad', 4.0, 4)(p); box('#7a63ad', p, (0, .2, 8.65), (2.7, .5, 1.1), r=.12); plate(KUNING, p, [(-.5, 0), (.5, 0), (.62, .5), (.28, .22), (0, .62), (-.28, .22), (-.62, .5)], .08, (0, -.1, 8.4), line=.02)

# nama: (pembuat, lebar, tinggi, jarak tanah ke tepi bawah), dalam satuan yang sama dengan karakter
BENDA = {
    'gerobak-belakang': (gerobak_belakang, 5.4, 4.6, .3), 'gerobak-depan': (gerobak_depan, 5.4, 4.6, .3), 'gerobak-atap': (gerobak_atap, 5.4, 4.6, .3),
    'gerobak-lawan': (gerobak_lawan, 5.4, 4.6, .3), 'e-sakit': (e_sakit, 1.6, 1.4, .12), 'e-wisata': (e_wisata, 3.1, 1.9, .15), 'e-rusak': (e_rusak, 2.3, 1.35, .12), 'cicilan': (cicilan, 1.45, 1.5, .08),
    'gedung': (gedung, 14.2, 18.2, .5), 'papan-bursa': (papan_bursa, 5.0, 3.7, .15), 'i-saham': (i_saham, 1.6, 1.4, .05), 'i-divisi': (i_divisi, 1.65, 1.4, .05), 'i-akuisisi': (i_akuisisi, 2.3, 2.6, .3), 'menara-senin': (menara_senin, 5.0, 9.8, .3),
    'nusantara': (nusantara, 28.6, 10.4, .5), 'roastery': (roastery, 5.4, 4.9, .3), 'kebun': (kebun, 5.2, 2.3, .6), 'kapal': (kapal, 4.5, 2.6, .12), 'kantor-bubu': (kantor_bubu, 6.4, 10.3, .3), 'e-badai': (e_badai, 1.7, 1.85, .15), 'e-naik': (e_naik, 1.7, 1.75, .1),
    'rumah0': (rumah('#ffe7c9', MERAH, HIJAU2), 3.2, 3.3, .15), 'rumah1': (rumah('#dcecf7', '#6f97d8', KAYU2), 3.2, 3.3, .15), 'mal': (mal, 5.8, 3.8, .2), 'pasar': (pasar, 5.0, 2.7, .45), 'pantai': (pantai, 6.4, 3.3, .45), 'rs': (rumahsakit, 4.4, 4.0, .15),
    'cab-kerja': (cabang_toko(BIRU, '#4a5a86', _lap), 4.2, 4.0, .2), 'cab-keluarga': (cabang_toko('#ffb84d', MERAH2, _balon), 4.2, 4.6, .2), 'cab-hangat': (cabang_toko(MERAH, HIJAU2, _hati), 4.2, 4.1, .2), 'cab-cepat': (cabang_toko(HIJAU, KAYU2, _gelas), 4.2, 4.5, .2), 'cab-senin': (toko('#e6dff5', '#7a63ad', '#4a4468'), 4.3, 3.8, .15),
    'dapur-pusat': (dapur_pusat, 6.3, 4.8, .2), 'van': (van, 2.9, 1.65, .12), 'i-peta': (i_peta, 1.6, 1.75, .1), 'i-kantor': (i_kantor, 3.1, 4.6, .15), 'i-uang': (i_uang, 1.6, 1.1, .16), 'masalah': (e_masalah, 1.5, 1.35, .08),
    'kafe-dinding': (kafe_dinding, 16.6, 4.3, .2), 'lampu-gantung': (lampu_gantung, 1.1, 1.75, -.35), 'stul': (stul, .8, .85, .12), 'meja-kerja': (meja_kerja, 2.0, 1.75, .15), 'meja-besar': (meja_besar, 3.6, 1.65, .18), 'sofa': (sofa, 3.8, 1.6, .15), 'meja-rendah': (meja_rendah, 1.7, .75, .12),
    'rak-buku': (rak_buku, 1.9, 2.8, .12), 'lampu-hias': (lampu_hias, 1.2, 2.4, .12), 'colokan': (colokan, .95, 1.8, .1), 'panggung': (panggung, 3.7, 2.75, .2), 'main': (sudut_main, 3.7, 1.75, .22), 'sekat': (sekat, 1.95, 1.4, .1),
    'latte': (latte, 1.25, .8, .12), 'pasta': (pasta, 1.45, .95, .16), 'jus': (jus, .95, 1.45, .1), 'i-denah': (i_denah, 1.5, 1.3, .03), 'i-pelanggan': (i_pelanggan, 1.7, 1.3, .06), 'cabang': (cabang, 9.4, 4.2, .4),
    'kios-belakang': (kios2_belakang, 9.2, 5.9, .3), 'kios-depan': (kios2_depan, 9.2, 5.9, .3), 'kios-atap': (kios2_atap, 9.2, 5.9, .3), 'kios-senin': (kios_senin, 5.2, 3.8, .3), 'coffeeshop': (coffeeshop, 7.4, 5.7, .3),
    'mesin-kasir': (mesin_kasir, 1.0, .95, .1), 'espresso': (espresso, 1.5, 1.3, .14), 'espresso2': (lambda p: espresso(p, KUNING), 1.5, 1.3, .14), 'kompor': (kompor, 1.4, .75, .14), 'kompor2': (lambda p: kompor(p, True), 1.9, .75, .14),
    'meja-tamu': (meja_tamu, 1.8, 1.55, .15), 'kipas': (kipas, 1.3, 2.5, .12), 'wifi': (wifi, 1.2, 1.35, .05), 'musik': (musik, 1.7, 1.6, .12), 'tanaman': (tanaman, 1.7, 2.0, .12),
    'teh': (teh, .95, 1.5, .1), 'matcha': (matcha, .9, 1.5, .1), 'cokelat': (cokelat, .9, 1.4, .1), 'roti': (roti, 1.45, .9, .16), 'pisang': (pisang, 1.45, .85, .16), 'kue': (kue, 1.45, 1.1, .16),
    'i-jadwal': (i_jadwal, 1.35, 1.35, .05), 'i-menu': (i_menu, 1.25, 1.5, .08), 'e-listrik': (e_listrik, 1.35, 1.5, .02), 'e-bocor': (e_bocor, 1.6, 1.9, .1),
    'teko': (teko, 1.2, .85, .12), 'teko-emas': (lambda p: teko(p, True), 1.3, .85, .12), 'kotakes': (kotakes, 1.2, .85, .12), 'spanduk': (spanduk, 1.75, 3.2, .15), 'bangku': (bangku, 1.8, .95, .15), 'meja': (meja, 1.8, 1.9, .2),
    'hitam': (kopi_hitam, .85, 1.0, .1), 'kosu': (kopi_susu, .85, 1.05, .1), 'eskosu': (es_kopi, .9, 1.5, .1), 'kopi': (b_kopi, 1.35, 1.3, .15), 'susu': (b_susu, 1.0, 1.5, .12), 'es': (b_es, 1.3, 1.2, .15),
    'toko0': (toko('#ffe3c2', HIJAU, KAYU2), 4.3, 3.8, .15), 'toko1': (toko('#dcebf7', MERAH, HIJAU2), 4.3, 3.8, .15), 'toko2': (toko('#ffeab8', BIRU, MERAH2), 4.3, 3.8, .15),
    'kampus': (kampus, 8.4, 4.5, .2), 'stasiun': (stasiun, 10.3, 6.1, .2), 'kantor0': (kantor(6.2, '#b9cbe6', '#7f97c4'), 3.3, 6.9, .15), 'kantor1': (kantor(7.8, '#f3d3c0', '#d99a80', 2.5, 2), 3.0, 8.5, .15), 'kantor2': (kantor(5.3, '#c5e0d2', '#7fb39a', 3.4, 4), 3.9, 6.0, .15),
    'pohon': (pohon, 2.6, 3.4, .15), 'cemara': (cemara, 2.1, 3.1, .15), 'semak': (semak, 2.2, 1.15, .1), 'pagar': (pagar, 3.0, 1.1, .1), 'lampu': (lampu, .8, 3.9, .1), 'awan': (awan, 3.0, 1.35, .1), 'awan-hujan': (lambda p: awan(p, '#a9b3c8'), 3.0, 1.35, .1),
    'i-lokasi': (i_lokasi, 1.4, 1.4, .08), 'i-stok': (i_stok, 1.45, 1.4, .15), 'i-harga': (i_harga, 1.6, 1.6, .2), 'i-tim': (i_tim, 1.5, 1.4, .08), 'i-promo': (i_promo, 1.95, 1.4, .02), 'i-alat': (i_alat, 1.4, .95, .05), 'koin': (i_koin, 1.15, 1.15, .06), 'bintang': (i_bintang, 1.2, 1.2, .08),
    'cerah': (c_cerah, 1.5, 1.45, .12), 'panas': (c_panas, 1.5, 1.45, .12), 'hujan': (c_hujan, 1.6, 1.4, .08),
    'e-gerimis': (e_payung, 1.7, 1.55, .08), 'e-iuran': (e_sapu, 1.6, 1.75, .12), 'e-selebgram': (e_ponsel, 1.15, 1.5, .05), 'e-keluhan': (e_tumpah, 2.4, 1.1, .3), 'e-acara': (e_panggung, 1.95, 1.75, .15), 'e-pemasok': (e_karung, 2.0, 1.4, .18), 'e-rombongan': (e_rombongan, 1.95, 1.3, .2), 'brosur': (p_brosur, 1.4, 1.35, .05), 'kios': (kios, 4.3, 3.8, .15),
}
if __name__ == '__main__':
    import json
    if MAU == ['daftar']:
        json.dump({k: v[1:] for k, v in BENDA.items()}, open(os.path.join(OUT, 'daftar.json'), 'w')); MAU = []
    for n in MAU:
        sc = H.stage(); e = math.radians(EL); cam = sc.camera
        if n in BENDA:
            f, w, h, b = BENDA[n]; f(empty('root', None)); sc.render.resolution_x, sc.render.resolution_y = round(w * PPU), round(h * PPU); cam.data.ortho_scale = max(w, h)
            t = Vector((0, math.sin(e), math.cos(e))) * (h / 2 - b); cam.location = t + Vector((0, -math.cos(e), math.sin(e))) * 20; cam.data.clip_end = 100; cam.rotation_euler = (math.pi / 2 - e, 0, 0); sc.render.filepath = os.path.join(OUT, f'{n}.png'); bpy.ops.render.render(write_still=True)
        else:
            tes = n.startswith('tes-'); n = n.replace('tes-', ''); P = rakit(n); sc.render.resolution_x, sc.render.resolution_y = 312, 344; d = os.path.join(OUT, n); os.makedirs(d, exist_ok=True)
            for i, fr in enumerate(FRAME):
                if tes and i not in (0, 12, 20): continue
                if i >= 20 and n in ('bubu', 'dudu', 'gembul', 'melati', 'berang', 'lala', 'oyen', 'koko', 'mimi', 'bimo', 'tupai'): break
                H.pose(P, *fr); sc.render.filepath = os.path.join(d, f'{i:02d}.png'); bpy.ops.render.render(write_still=True)
            H.pose(P, 'portrait', .2, 16); sc.render.resolution_x, sc.render.resolution_y = 468, 516; sc.render.filepath = os.path.join(OUT, f'p-{n}.png'); bpy.ops.render.render(write_still=True)
        print('SELESAI', n, flush=True)
