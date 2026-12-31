#!/usr/bin/env python3
"""Baut aus den Antje-Motiven die sauberen Teile für den Antje-Designer (src/antje/baukasten.js).

Aufruf: siehe scripts/antje-baukasten.md
Jedes Motiv kommt als flaches Rohbild (eine Kennfarbe je SVG-Farbe, von antje-rohbild.cjs). Hier wird es in Kopf, Kopfbedeckung
und Körper zerlegt, Flecken und Farbreste werden entfernt, Kanten geglättet und mit potrace neu als Kurven nachgezogen.
"""
import base64, json, re, sys, zlib
from multiprocessing import Pool
import cv2
import numpy as np
import potrace

PX = 8  # Bildpunkte je Einheit
N = 240 * PX

# Farbklassen des Baukastens. Reihenfolge = Zeichenreihenfolge der Flächen (spätere liegen oben), L ist der Untergrund.
K = ['L', 'F', 'B', 'BS', 'S', 'T', 'J', 'JH', 'JS', 'JB', 'M', 'MS', 'MH', 'W', 'WS', 'MU', 'MT', 'Z', 'G1', 'G2', 'G3', 'R', 'RS', 'H', 'HS', 'N', 'D']
NR = {k: i + 1 for i, k in enumerate(K)}  # 0 = durchsichtig
KLASSE = {'c-linie': 'L', 'c-fell': 'F', 'c-fell-s': 'S', 'c-fell-t': 'T', 'c-bauch': 'B', 'c-bauch-s': 'BS', 'c-muetze': 'M', 'c-muetze-s': 'MS',
          'c-muetze-h': 'MH', 'c-zaehne': 'W', 'c-zaehne-s': 'WS', 'c-mund': 'MU', 'c-mund-t': 'MT', 'c-zunge': 'Z', 'c-fisch': 'J', 'c-fisch-f': 'JS',
          'c-fisch-b': 'JB', 'c-fisch-h': 'JH'}
FEST = {'G1': '5f6f82', 'G2': '8e9dac', 'G3': 'b4c2cf', 'R': 'd9573f', 'RS': '86333c', 'Z': 'e0837a', 'MU': '6b3a40', 'H': 'cbac80', 'HS': 'b38a43', 'MH': 'f2906e'}
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)

GES = {  # Gesichter: Kopfränder x, Halsknicke, Weg um den Kopf, untere Mützenenden
 'lachen': dict(m='antje_123', x=(60, 179), hals=(76, 141, 163, 141), weg='68 132 56 118 45 90 40 60 80 0 160 0 200 60 193 90 184 118 171 132', muetze=(67, 76, 173, 76)),
 'laecheln': dict(m='antje_061', x=(72, 166), hals=(85, 112, 157, 108), weg='62 100 58 40 80 0 150 0 178 40 176 98', muetze=(72, 70, 153, 50)),
 'froh': dict(m='antje_005', x=(43, 166), hals=(57, 143, 149, 140), weg='30 130 24 60 45 0 150 0 178 60 178 108 164 128', muetze=(43, 88, 152, 64)),
 'skeptisch': dict(m='antje_006', x=(58, 182), hals=(82, 138, 168, 142), weg='62 120 52 112 28 105 30 50 90 0 170 0 200 60 194 120', kante='M62 104C62 116 69 128 85 138', muetze=(70, 67, 181, 85), g=1),
 'entschlossen': dict(m='antje_086', x=(77, 171), hals=(91, 115, 161, 110), weg='72 108 60 40 90 0 170 0 184 40 182 104', muetze=(84, 54, 172, 67), g=1),
 'traurig': dict(m='antje_007', x=(58, 181), hals=(74, 144, 165, 144), weg='50 128 40 60 80 0 160 0 200 60 190 128', muetze=(65, 76, 174, 76)),
 'lesebrille': dict(m='antje_012', x=(69, 187), hals=(89, 145, 179, 132), weg='78 140 45 128 45 40 90 0 180 0 205 60 200 122', kinn=34, muetze=(76, 70, 184, 79), g=1),
 'sonnenbrille': dict(m='antje_003', x=(40, 163), hals=(61, 146, 146, 146), weg='28 130 24 60 50 0 150 0 176 60 174 120', muetze=(41, 86, 148, 62)),
}
HUT = {  # Kopfbedeckungen: Umriss im Motiv, untere Enden
 'helm': dict(m='antje_081', muetze=(78, 80, 153, 62), umriss='M60 76L60 30 100 5 150 20 172 48 170 61 160 62 150 60 140 58.5 118 59 104 62 92 68 86 74 76 80 66 80Z'),
 'kletterhelm': dict(m='antje_097', muetze=(78, 79, 153, 61), umriss='M58 76L60 30 100 5 150 20 166 60 158 63 150 60 130 57 110 58 96 62 84 66 76 74 72 78Z'),
 'kapuze': dict(m='antje_043', muetze=(66, 76, 174, 76), umriss='M43 118C42 80 70 14 120 14C168 14 200 80 197 118C195 135 182 150 172 158L120 176L66 158C56 150 44 135 43 118Z'),
 'doktorhut': dict(m='antje_020', muetze=(69, 83, 163, 101), g=1, umriss='M36 0L210 0 210 122 172 122 166 104 162 101 150 88 130 79 110 74 90 74 76 77 68 84 64 82 66 60 40 50Z'),
 'krone': dict(m='antje_129', muetze=(82, 83, 157, 67), umriss='M70 0L168 0 160 66 158 70 150 68 140 66 120 65 100 72 88 80 83 86 78 84Z'),
}
KOE = {  # Körper: Halsknicke und Weg um den Kopf, der wegfällt
 'winken': dict(m='antje_001', hals=(73, 109, 141, 109), weg='48 100 48 40 70 0 135 0 160 40 157 92'),
 'daumen': dict(m='antje_003', hals=(61, 146, 146, 146), weg='28 130 24 60 50 0 150 0 176 60 174 120'),
 'arme': dict(m='antje_061', hals=(85, 112, 157, 108), weg='62 100 58 40 80 0 150 0 178 40 176 98'),
 'kaffee': dict(m='antje_005', hals=(57, 143, 149, 140), weg='30 130 24 60 45 0 150 0 178 60 178 108 164 128'),
 'mikrofon': dict(m='antje_085', hals=(88, 112, 157, 108), weg='62 100 58 40 80 0 150 0 180 40 177 92 166 98', ab='M0 88H240V240H0Z'),
 'friesennerz': dict(m='antje_043', hals=(63, 155, 177, 155), weg='40 135 25 60 80 0 160 0 215 60 200 135', ab='M30 174L62 146H178L210 174V240H20Z', breit=86),
 'warnweste': dict(m='antje_020', hals=(71, 152, 154, 150), weg='58 138 40 60 60 -5 215 -5 215 122 170 122 168 138', ab='M0 150H240V240H0Z'),
 'klettergurt': dict(m='antje_097', hals=(87, 118, 158, 116), weg='60 105 55 40 80 0 160 0 175 60 172 105'),
 'handschuhe': dict(m='antje_102', hals=(66, 114, 136, 115), weg='44 104 40 40 60 0 135 0 156 50 155 100'),
 'umhang': dict(m='antje_129', hals=(93, 121, 157, 120), weg='82 114 80 100 70 50 70 0 165 0 178 60 176 95 166 110', kinn=10),
}

def pfad(d, schritte=24):
    """Einfache absolute SVG-Pfade (M L H V C Q Z) als Punktlisten in Bildpunkten"""
    teile, cur, i = [], [], 0
    tok = re.findall(r'[MLHVCQZ]|-?\d*\.?\d+', d)
    cmd = None
    zahl = lambda: float(tok[i])
    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]; i += 1
            if cmd == 'Z': teile.append(cur); cur = []; continue
        n = {'M': 2, 'L': 2, 'H': 1, 'V': 1, 'C': 6, 'Q': 4}[cmd]
        v = [float(x) for x in tok[i:i + n]]; i += n
        if cmd == 'M':
            if cur: teile.append(cur)
            cur = [v]; cmd = 'L'
        elif cmd == 'L': cur.append(v)
        elif cmd == 'H': cur.append([v[0], cur[-1][1]])
        elif cmd == 'V': cur.append([cur[-1][0], v[0]])
        else:
            p = [cur[-1]] + [v[j:j + 2] for j in range(0, n, 2)]
            for t in np.linspace(0, 1, schritte)[1:]:
                q = [np.array(a, float) for a in p]
                while len(q) > 1: q = [a * (1 - t) + b * t for a, b in zip(q, q[1:])]
                cur.append(list(q[0]))
    if cur: teile.append(cur)
    return [np.array(t) for t in teile]

def flaeche(d, M=None):
    m = np.zeros((N, N), np.uint8)
    for t in pfad(d):
        cv2.fillPoly(m, [np.round(anwenden(t, M) * PX).astype(np.int32)], 1)
    return m.astype(bool)

def strich(d, breite, M=None):
    m = np.zeros((N, N), np.uint8)
    for t in pfad(d):
        cv2.polylines(m, [np.round(anwenden(t, M) * PX).astype(np.int32)], False, 1, max(1, round(breite * PX)))
    return m.astype(bool)

def anwenden(p, M):
    p = np.asarray(p, float)
    return p if M is None else p @ np.array(M)[:, :2].T + np.array(M)[:, 2]

def kreis(r): 
    r = max(1, round(r * PX)); return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
weiten = lambda m, r: cv2.dilate(m.astype(np.uint8), kreis(r)).astype(bool)
engen = lambda m, r: cv2.erode(m.astype(np.uint8), kreis(r), borderValue=1).astype(bool)
oeffnen = lambda m, r: weiten(engen(m, r), r)
def schliessen(m, r):
    p = round(r * PX) + 2
    return cv2.morphologyEx(cv2.copyMakeBorder(m.astype(np.uint8), p, p, p, p, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, kreis(r))[p:-p, p:-p].astype(bool)

def lade(kurz):
    """Rohbild einlesen, jede Farbe einer Klasse zuordnen"""
    import glob
    f = glob.glob(f'{ROH}/{kurz}_*.png')[0]
    im = cv2.imread(f, -1); namen = json.load(open(f[:-3] + 'json'))
    n = (im[..., 2] // 32).astype(int) + 8 * (im[..., 1] // 32); n[im[..., 3] < 128] = 0
    tab = np.zeros(80, np.uint8)
    for i, name in enumerate(namen):
        if name in KLASSE: k = KLASSE[name]
        else:
            c = rgb(name[1:]); hell = c @ [.3, .59, .11]
            if hell < 78 and c[0] > 88 and c[0] - c[1] > 40: k = 'MU'
            elif hell < 78: k = 'L'
            else: k = min(FEST, key=lambda q: np.sum((rgb(FEST[q]) - c) ** 2))
        tab[i + 1] = NR[k]
    return tab[n]

def ist(b, *ks): return np.isin(b, [NR[k] for k in ks])

def saum_weg(b):
    """Farbreste außerhalb der Kontur entfernen: alles nahe am Rand, was von außen ohne Linie erreichbar ist"""
    aussen = b == 0
    wand = schliessen(ist(b, 'L'), 2)
    frei = (~wand).astype(np.uint8)
    _, lab = cv2.connectedComponents(frei, connectivity=4)
    ids = np.unique(lab[aussen & (frei > 0)]); ids = ids[ids > 0]
    erreicht = weiten(np.isin(lab, ids), 1.0) & ~ist(b, 'L')
    nah = weiten(aussen, 3.2)
    b[erreicht & nah & (np.arange(N)[:, None] < 208 * PX)] = 0
    return b

def kontur(b, breite=2.5, unten=204, ruhe=None, glaetten=1.2, vorher=None):
    """Außenkante glätten und überall gleich kräftig nachziehen"""
    voll = b > 0
    ruhig = schliessen(oeffnen(voll, glaetten) | voll & ist(b, 'L') & (glaetten < 2), glaetten)
    if ruhe is not None:  # hier (an der Mütze) stärker glätten
        b = np.where(ruhe, vorher, b)
        voll = b > 0
        ruhig = np.where(ruhe, engen(oeffnen(schliessen(oeffnen(voll, 3), 5), 5), .6), ruhig)
        ruhig = oeffnen(schliessen(ruhig, 2), 1)
    b = fuellen(b, ruhig & ~voll)
    b[~ruhig] = 0
    b[ruhig & ~engen(ruhig, breite) & (np.arange(N)[:, None] < unten * PX)] = NR['L']
    return b

def fuellen(b, weg):
    """Bildpunkte aus weg mit der jeweils nächsten übrigen Farbe füllen"""
    from scipy.ndimage import distance_transform_edt
    if not weg.any(): return b
    _, (iy, ix) = distance_transform_edt(weg, return_indices=True)
    return b[iy, ix]

def inseln(b, klein, linie=None):
    """Kleine Flecken in der Farbe der Umgebung aufgehen lassen"""
    weg = np.zeros(b.shape, bool)
    for k in np.unique(b):
        grenze = (linie if k == NR['L'] and linie is not None else klein) * PX * PX
        n, lab, st, _ = cv2.connectedComponentsWithStats((b == k).astype(np.uint8), connectivity=4)
        weg |= np.isin(lab, [i for i in range(1, n) if st[i, 4] < grenze])
    return fuellen(b, weg)

def glatt(b, sigma=.55, linie=1.25):
    """Jede Klasse weichzeichnen, je Punkt gewinnt die stärkste. Zacken und Fransen verschwinden, Linien bleiben kräftig"""
    best = np.zeros(b.shape, np.float32); erg = np.zeros(b.shape, np.uint8)
    for k in np.unique(b):
        w = cv2.GaussianBlur((b == k).astype(np.float32), (0, 0), sigma * PX, borderType=cv2.BORDER_REPLICATE)
        if k == NR['L']: w *= linie
        neu = w > best; best[neu] = w[neu]; erg[neu] = k
    return erg

def legen(b, M, rand=cv2.BORDER_CONSTANT):
    M = np.array(M, float).copy(); M[:, 2] *= PX
    return cv2.warpAffine(b, M, (N, N), flags=cv2.INTER_NEAREST, borderMode=rand)

def umriss(p, kinn):
    a, b, c, d = p['hals']
    return f"M{a} {b}L{p['weg']} {c} {d}Q{(a + c) / 2} {(b + d) / 2 + kinn} {a} {b}Z"

# ---- Kopf ----
def kopf(name):
    p = GES[name]; roh = lade(p['m']); b = saum_weg(roh.copy())
    ax, ay, bx, by = p['muetze']; a, h1, c, h2 = p['hals']
    yy, xx = np.mgrid[0:N, 0:N] / PX
    b = kontur(b, ruhe=yy < ay + (by - ay) * (xx - ax) / (bx - ax) + 2, vorher=roh)
    if 'kante' in p: b[strich(p['kante'], 3.2)] = NR['L']
    drin = flaeche(umriss(p, p.get('kinn', 16))); b[~drin] = 0
    y, x = np.mgrid[0:N, 0:N] / PX
    rand = ay + (by - ay) * (x - ax) / (bx - ax)  # Gerade durch die Mützenenden
    # Rottöne unterhalb der Mütze gehören zum Mund, oberhalb zur Mütze
    unter = y > rand + 6
    for von, nach in (('M', 'Z'), ('MH', 'Z'), ('MS', 'Z'), ('R', 'Z'), ('RS', 'MU'), ('H', 'F'), ('HS', 'F')): b[unter & ist(b, von)] = NR[nach]
    for von, nach in (('Z', 'MS'), ('MU', 'L'), ('MT', 'L'), ('R', 'MS'), ('RS', 'MS'), ('H', 'MH'), ('HS', 'MS')): b[~unter & ist(b, von)] = NR[nach]
    b = SONDER.get(name, lambda b: b)(b)
    b = inseln(b, 2, 4)
    # Mütze lösen
    b[(y < rand - 14) & ist(b, 'W', 'WS', 'G1', 'G2', 'G3', 'JS', 'J', 'JH', 'JB')] = NR['MH']
    rot = ist(b, 'M', 'MS', 'MH')
    mm = schliessen(rot, 3)
    n, lab, st, _ = cv2.connectedComponentsWithStats(mm.astype(np.uint8)); mm = lab == 1 + np.argmax(st[1:, 4])
    mm = weiten(mm, 2.4) & (mm | ist(b, 'L') | (b == 0) & False)
    mm = oeffnen(mm, .9)
    muetze = np.where(mm, b, 0).astype(np.uint8)
    # Kopf ohne Mütze: Scheitel unter der Mütze mit Fell auffüllen
    nackt = b.copy(); nackt[mm] = 0
    voll = schliessen(mm | (nackt > 0), 2)
    voll = voll & ~(weiten(~voll, 1.5) & mm)
    scheitel = engen(voll, 2.4) & mm
    nackt[mm & voll & (y > rand - 24)] = NR['L']
    nackt[scheitel & (y > rand - 22)] = NR['F']
    # Kinn: unterhalb der Knicke nur Fell, sonst brechen Schatten am Schnitt ab
    knick = h1 + (h2 - h1) * (x - a) / (c - a)
    halt = weiten(ist(b, 'W', 'WS', 'MU', 'MT', 'Z') & (y > rand + 10), 3.4)
    unten = (y > knick - 1.5) & drin
    nackt[unten & ~halt & ist(nackt, 'S', 'T', 'BS', 'B', 'L')] = NR['F']
    s = 100 / (p['x'][1] - p['x'][0]); g = -1 if p.get('g') else 1
    mx, my = sum(p['x']) / 2, (h1 + h2) / 2
    M = np.array([[s * g, 0, 120 - s * g * mx], [0, s, 146 - s * my]])
    e = sorted([anwenden((ax, ay), M).tolist(), anwenden((bx, by), M).tolist()])
    hk = sorted([anwenden((a, h1), M).tolist(), anwenden((c, h2), M).tolist()])
    nackt = legen(nackt, M)
    # Schiefer Hals: das höhere Ende bis auf Halshöhe verlängern, dort setzt der Körper an
    (lx, ly), (rx, ry) = hk
    if abs(ly - ry) > 4:
        nackt[flaeche(f'M{lx} {ly}L{lx} 148 {rx} 148 {rx} {ry}Z') & (nackt == 0)] = NR['F']
        for (kx, ky), nach in (((lx, ly), 1), ((rx, ry), -1)):
            if ky < 146: nackt[strich(f'M{kx + nach} {ky - 1}L{kx + nach} 147', 2.4)] = NR['L']
    return name, dict(kopf=spuren(nackt), muetze=spuren(legen(muetze, M)), enden=[round(v, 2) for q in e for v in q], hals=[round(v, 2) for q in hk for v in q])

def sonnenbrille(b):
    glas = flaeche('M62 72L112 74 108 96 96 106 78 104 68 90ZM118 78L160 64 158 94 148 99 130 97 122 90Z')
    dunkel = ist(b, 'L', 'T') & glas
    t = oeffnen(ist(b, 'T') & glas, .9)
    b[schliessen(dunkel, 2.4) & glas & ~t] = NR['L']
    return b
def lesebrille(b):
    for k in ('H', 'G3', 'HS', 'WS'): b[ist(b, k)] = NR['B']
    b[flaeche('M75 80L84 77 86 90 80 95 76 95 74 88Z')] = NR['B']  # Spiegelung im Glas
    return b
def neutral(b):
    b[ist(b, 'G1', 'G2', 'G3')] = NR['L']
    return b
def entschlossen(b):
    b = neutral(b)
    b[strich('M137 90Q143 87 152 90', 1.5) | strich('M137 94L149 101', 1.5)] = NR['L']
    return b
def skeptisch(b):
    b = neutral(b)
    b[flaeche('M114 66L121 66 121 79 114 79Z')] = NR['F']
    return b
SONDER = {'sonnenbrille': sonnenbrille, 'lesebrille': lesebrille, 'entschlossen': entschlossen, 'skeptisch': skeptisch}

# ---- Kopfbedeckung ----
def hut(name):
    p = HUT[name]; b = lade(p['m'])
    if name in ('helm', 'kletterhelm', 'kapuze'):
        b[ist(b, 'H')] = NR['J']; b[ist(b, 'HS')] = NR['JS']; b[ist(b, 'Z', 'R')] = NR['JS']
    if name == 'krone':
        y = np.arange(N)[:, None] / PX
        b[ist(b, 'H')] = NR['JH']; b[ist(b, 'HS')] = NR['JS']
        b[ist(b, 'MU')] = NR['L']; b[ist(b, 'RS') & ~flaeche('M108 28H126V50H108Z')] = NR['L']
    if name == 'kletterhelm': b[ist(b, 'G2', 'G3')] = NR['G1']
    b = saum_weg(b)
    b[~flaeche(p['umriss'])] = 0
    if name == 'doktorhut': b[ist(b, 'S', 'F', 'BS', 'T')] = NR['D']
    if name in ('helm', 'kletterhelm', 'krone'): b[ist(b, 'F', 'S', 'T', 'B', 'BS')] = 0
    if name == 'helm': b[ist(b, 'W', 'G3', 'G2') & flaeche('M100 0H200V70H100Z')] = NR['JH']
    b = HUTSONDER.get(name, lambda b: b)(b)
    if name == 'kapuze': b[~oeffnen(b > 0, 1.6)] = 0
    b = inseln(kontur(b, 1.4, glaetten=.6) if name == 'krone' else kontur(b, 2.2), 5, 4)
    ax, ay, bx, by = p['muetze']; g = -1 if p.get('g') else 1
    q = sorted([(ax * g, ay), (bx * g, by)])
    z = complex(q[1][0] - q[0][0], q[1][1] - q[0][1]); f = 80 / z  # Enden auf (80,120) und (160,120)
    R = np.array([[f.real, -f.imag], [f.imag, f.real]]) @ np.array([[g, 0], [0, 1]])
    m = np.array([(ax + bx) / 2, (ay + by) / 2])
    M = np.hstack([R, (np.array([120, 150]) - R @ m)[:, None]])
    aus = dict(hut=spuren(legen(b, M)))
    if name == 'kapuze':  # Innenseite, liegt hinter dem Kopf
        from scipy.ndimage import binary_fill_holes
        aus['innen'] = kurven(engen(binary_fill_holes(legen(b, M) > 0), 1))
    return name, aus
def kapuze(b):
    b[ist(b, 'JH', 'JB')] = NR['J']
    # Öffnung freistellen, Innenfutter und Mützenrand bleiben
    offen = flaeche('M120 64C98 64 80 70 69 82C60 98 58 124 70 140C84 154 106 160 119 172C134 160 156 154 170 140C182 124 180 98 171 82C160 70 142 64 120 64Z')
    b[offen] = 0
    return b
HUTSONDER = {'kapuze': kapuze}

# ---- Körper ----
OHNE = {'handschuhe': 'M0 142H46L62 186 40 240H0Z', 'klettergurt': 'M0 150H62L66 172 70 176 70 212 0 212Z', 'mikrofon': 'M0 146H70L76 176 70 212H0Z'}  # Schwanzflossen und Karabiner neben dem Körper
def koerper(name):
    p = KOE[name]; b = lade(p['m'])
    b = saum_weg(b)
    if 'ab' in p: b[~flaeche(p['ab'])] = 0
    if name in OHNE: b[flaeche(OHNE[name])] = 0
    b = KSONDER.get(name, lambda b: b)(kontur(b))
    if name == 'handschuhe': b = kontur(b, glaetten=2.2)
    a, h1, c, h2 = p['hals']; mx, my = (a + c) / 2, (h1 + h2) / 2
    weg = flaeche(umriss(p, p.get('kinn', 3)))
    b[weg] = 0
    # Hals: unter dem Kopf ein Stück weiterführen, damit bei jeder Kopfform nichts offen bleibt
    stumpf = flaeche(f'M{a} {h1}L{a + 9} {h1 - 14} {c - 9} {h2 - 14} {c} {h2}L{c - 5} {h2 + 9}Q{mx} {my + 13} {a + 5} {h1 + 9}Z')
    if name not in ('umhang', 'friesennerz', 'warnweste'):
        b[stumpf & ist(b, 'L', 'S', 'BS', 'W', 'WS', 'Z', 'MU', 'T') & (np.abs(np.mgrid[0:N, 0:N][1] / PX - mx) < (c - a) / 2 - 5)] = NR['F']
    b[stumpf & (b == 0)] = NR['F']
    if name not in ('friesennerz', 'warnweste'):
        b[strich(f'M{a + 3} {h1}L{a + 11} {h1 - 14}', 2.6) | strich(f'M{c - 3} {h2}L{c - 11} {h2 - 14}', 2.6)] = NR['L']
    b = inseln(b, 4, 6)
    n, lab, st, _ = cv2.connectedComponentsWithStats((b > 0).astype(np.uint8))
    b[np.isin(lab, [i for i in range(1, n) if st[i, 4] < 60 * PX * PX])] = 0  # Reste vom Kopf
    s = p.get('breit', 75) / (c - a)
    M = np.array([[s, 0, 120 - s * mx], [0, s, 120 - s * my]])
    return name, dict(koerper=spuren(legen(b, M, cv2.BORDER_REPLICATE)))

def tasse(b):
    leib = flaeche('M150 160Q170 170 193 160L191 192 180 209 163 210 152 200Z')
    # Der Anker ist im Motiv verschmiert, deshalb neu gezeichnet
    anker = strich('M171 175L171 199', 2.6) | strich('M164 181L178 181', 2.4) | strich('M160 189Q161 200 171 200Q181 200 182 189', 2.6)
    ring = strich('M171 170L171 170.1', 7.5) & ~strich('M171 170L171 170.1', 2.8)
    b[leib] = NR['N']; b[anker | ring] = NR['W']
    return b
def gurt(b):
    bereich = flaeche('M85 112L165 112 165 210 88 210Z')
    band = oeffnen(schliessen(ist(b, 'L', 'G1') & bereich, .8), 1.9)
    b[ist(b, 'G1') & bereich] = NR['L']
    b[engen(band, 1.8) & bereich & ~ist(b, 'G2', 'G3', 'W')] = NR['G1']
    b[ist(b, 'W') & flaeche('M150 60H220V190H150Z')] = 0
    b[flaeche('M102 112L145 112 145 128 104 128Z') & ist(b, 'L', 'G1', 'S')] = NR['F']
    b[ist(b, 'W') & flaeche('M60 158H90V205H60Z')] = NR['S']
    return b
def kasten(b):
    y, x = np.mgrid[0:N, 0:N] / PX
    halten = weiten(ist(b, 'J', 'JS', 'JH', 'R', 'RS', 'Z', 'F', 'S', 'MS', 'M', 'MH'), 2.6) & ist(b, 'L', 'RS', 'MU') | ist(b, 'J', 'JS', 'JH', 'R', 'RS', 'Z', 'F', 'S', 'M', 'MS', 'MH', 'B', 'BS', 'T')
    b[(x > 146) & ~halten] = 0
    b[(x > 157) & ist(b, 'F', 'S', 'B', 'BS', 'T')] = 0
    b[(x > 198) | (x > 148) & (y > 145)] = 0
    b[ist(b, 'MU')] = NR['L']
    return b
def jacke(b):
    b[flaeche('M39 206L201 206 212 245 28 245Z') & ~ist(b, 'L', 'JS')] = NR['J']
    b[ist(b, 'JH')] = NR['J']
    b[ist(b, 'H')] = NR['J']; b[ist(b, 'HS', 'Z', 'R')] = NR['JS']
    return b
def weste(b):
    v = flaeche('M76 152L66 164C64 184 60 204 56 226L148 230C147 212 143 196 141 178L152 164 153 152 146 158 112 196 84 160Z')
    kern = v & ~flaeche('M84 150L112 196 146 150Z')
    aussen = b == 0
    b[kern] = NR['J']
    b[kern & flaeche('M50 198H160V209H50Z')] = NR['W']
    b[kern & flaeche('M72 150L80 150 84 212 75 212Z')] = NR['W']
    b[kern & flaeche('M144 150L152 150 139 212 130 212Z')] = NR['W']
    b[strich('M77 155L112 196 151 154', 2.8)] = NR['L']
    b[strich('M112 196L111 240', 2.4)] = NR['L']
    b[strich('M66 165C64 184 60 204 56 230', 3)] = NR['L']
    b[strich('M141 180C143 196 147 212 148 232', 3)] = NR['L']
    b[strich('M66 166Q68 160 72 157', 3)] = NR['L']; b[strich('M141 181Q143 168 156 160', 3)] = NR['L']
    b[aussen] = 0
    return b
def cape(b):
    b[ist(b, 'M', 'MH')] = NR['R']; b[ist(b, 'MS')] = NR['R']; b[ist(b, 'MU')] = NR['RS']
    b[ist(b, 'H', 'JB', 'W') & ~flaeche('M80 60H165V118H80Z')] = NR['JH']; b[ist(b, 'HS')] = NR['JS']
    return b
KSONDER = {'kaffee': tasse, 'klettergurt': gurt, 'handschuhe': kasten, 'friesennerz': jacke, 'warnweste': weste, 'umhang': cape}

# ---- Neu gezeichnete Teile ----
# Für Bild und Ton. Kopfbedeckungen: untere Mützenenden bei (80, 150) und (160, 150). Körper: Halsmitte (120, 120), Hals 75 breit,
# sichtbar ist im runden Bild etwa bis y = 180, an den Seiten nach unten hin immer weniger.
def form(b, d, k, rand=2.4, M=None):
    f = flaeche(d, M)
    if rand: b[weiten(f, rand)] = NR['L']
    b[f] = NR[k]
def linie(b, d, breite, k='L', rand=0, M=None):
    if rand: b[strich(d, breite + 2 * rand, M)] = NR['L']
    b[strich(d, breite, M)] = NR[k]
def kreisform(x, y, rx, ry=None):
    ry = ry or rx; k = .5523
    return (f'M{x - rx} {y}C{x - rx} {y - ry * k} {x - rx * k} {y - ry} {x} {y - ry}C{x + rx * k} {y - ry} {x + rx} {y - ry * k} {x + rx} {y}'
            f'C{x + rx} {y + ry * k} {x + rx * k} {y + ry} {x} {y + ry}C{x - rx * k} {y + ry} {x - rx} {y + ry * k} {x - rx} {y}Z')
def eckig(x, y, w, h, r=4):
    a, c = x + w, y + h
    return f'M{x + r} {y}L{a - r} {y}Q{a} {y} {a} {y + r}L{a} {c - r}Q{a} {c} {a - r} {c}L{x + r} {c}Q{x} {c} {x} {c - r}L{x} {y + r}Q{x} {y} {x + r} {y}Z'
def gedreht(grad, x, y):
    c, s = np.cos(np.radians(grad)), np.sin(np.radians(grad))
    return [[c, -s, x - c * x + s * y], [s, c, y - s * x - c * y]]
def pfote(b, x, y, seite, grad=0):
    """Pfote, die etwas von der Seite festhält. seite: 1 Finger zeigen nach rechts, -1 nach links"""
    M = np.array(gedreht(grad, x, y))
    form(b, f'M{x - 9 * seite} {y - 11}Q{x + 3 * seite} {y - 15} {x + 9 * seite} {y - 10}Q{x + 13 * seite} {y - 6} {x + 10 * seite} {y - 3}Q{x + 14 * seite} {y + 1} {x + 10 * seite} {y + 4}Q{x + 12 * seite} {y + 10} {x + 5 * seite} {y + 12}Q{x - 4 * seite} {y + 14} {x - 10 * seite} {y + 10}Q{x - 15 * seite} {y} {x - 9 * seite} {y - 11}Z', 'F', M=M)
    for dy in (-3, 4): linie(b, f'M{x + 10 * seite} {y + dy}L{x + 2 * seite} {y + dy + .5}', 1.9, M=M)
def rumpf():
    b = np.zeros((N, N), np.uint8)
    # Schultern, Bauch und Schatten
    form(b, 'M86 100L154 100C158 122 178 134 186 160C192 180 195 210 196 250L44 250C45 210 48 180 54 160C62 134 82 122 86 100Z', 'F')
    b[flaeche('M54 160C48 180 45 210 44 250L58 250C58 210 60 184 70 158Q66 150 62 146Q57 152 54 160Z')] = NR['S']
    b[flaeche(kreisform(120, 184, 40, 46))] = NR['B']
    return b
def kamera():
    b = rumpf()
    for s in (1, -1):  # Unterarme
        x = lambda v: 120 + s * v
        linie(b, f'M{x(-58)} 178Q{x(-62)} 192 {x(-40)} 172', 19, 'F', 2.4)
    form(b, eckig(97, 126, 46, 12, 4), 'G2')       # Griff
    b[flaeche(eckig(105, 131, 30, 8, 2))] = NR['L']
    form(b, eckig(80, 136, 80, 46, 7), 'G1')
    b[flaeche(eckig(80, 136, 80, 8, 4))] = NR['G2']
    form(b, 'M96 140L144 140 141 182 99 182Z', 'G3')  # Gegenlichtblende
    b[flaeche('M101 144.5L139 144.5 136.5 178 103.5 178Z')] = NR['L']
    form(b, kreisform(120, 161, 13.5), 'N', 2)
    b[flaeche(kreisform(120, 161, 7.5))] = NR['L']
    b[flaeche(kreisform(115, 156, 3.4))] = NR['W']
    form(b, kreisform(152, 141, 2.8), 'R', 1.6)  # Aufnahmelicht
    pfote(b, 78, 163, 1, -8); pfote(b, 162, 163, -1, 8)
    return b
def filmklappe():
    b = rumpf()
    M = gedreht(-4, 120, 160)
    form(b, 'M70 146L170 146 170 192 70 192Z', 'G1', M=M)
    form(b, 'M70 146L170 146 170 157 70 157Z', 'W', M=M)
    O = np.array(gedreht(-9, 71, 145))
    form(b, 'M70 133L170 133 170 144 70 144Z', 'W', M=O)
    for i in range(5):
        x = 74 + i * 20
        b[flaeche(f'M{x} 146L{x + 10} 146 {x + 4} 157 {x - 6 if i else 70} 157Z', M)] = NR['L']
        b[flaeche(f'M{x - 4} 133L{x + 6} 133 {x + 12} 144 {x + 2} 144Z', O)] = NR['L']
    form(b, kreisform(75, 145, 2.6), 'J', 1.6, M)
    form(b, 'M112 164L112 182 129 173Z', 'J', 0, M)
    for x in (92, 146): linie(b, f'M{x - 6} 168L{x + 6} 168M{x - 6} 176L{x + 3} 176', 2.2, 'G3', M=M)
    pfote(b, 68, 172, 1, -6); pfote(b, 173, 165, -1, 6)
    return b
def tonangel():
    b = rumpf()
    arme = ('M76 150C52 132 44 100 50 66Q52 44 58 26', 'M164 150C188 132 196 100 190 70Q188 52 181 38')
    for a in arme: linie(b, a, 20, 'F', 2.4)
    b[flaeche('M84 118L156 118 172 160 68 160Z')] = NR['F']
    b[flaeche(kreisform(120, 184, 40, 46))] = NR['B']
    linie(b, 'M26 15L202 39.5', 4, 'G2', 2.2)
    linie(b, 'M20 14L34 16', 7, 'G1', 1.6)
    # Mikrofon im Fellwindschutz
    z = []
    for i in range(36):
        w = i / 36 * 2 * np.pi; r = 1 if i % 2 else .84
        z.append(f'{np.cos(w) * 13.5 * r + 202:.1f} {np.sin(w) * 25 * r + 58:.1f}')
    G = gedreht(-14, 202, 58)
    form(b, 'M' + 'L'.join(z) + 'Z', 'G2', M=G)
    linie(b, 'M198 46L196 51M206 44L207 49M203 57L201 62M195 62L194 67M208 64L208 69M200 72L199 76', 2, 'G1', M=G)
    linie(b, 'M202 28L202 38', 4, 'L')
    for x, y, g in ((57, 20, 8), (181, 37, -8)):
        T = gedreht(g, x, y)
        form(b, eckig(x - 11, y - 11, 22, 24, 9), 'F', M=T)
        b[flaeche(f'M{x - 9} {y + 8}L{x + 9} {y + 8} {x + 9} {y + 18} {x - 9} {y + 18}Z', T)] = NR['F']
        linie(b, f'M{x - 3.5} {y - 11}L{x - 3.5} {y}M{x + 3.5} {y - 11}L{x + 3.5} {y}', 1.9, M=T)
    return b
def kopfhoerer():
    b = np.zeros((N, N), np.uint8)
    linie(b, 'M71 162C64 80 176 80 169 162', 8, 'G1', 2.4)
    linie(b, 'M86 115C98 95 142 95 154 115', 2.6, 'G3')
    for s in (1, -1):
        x = lambda v: 120 + s * v
        T = gedreht(-6 * s, x(-50), 166)
        form(b, eckig(min(x(-59), x(-41)), 147, 18, 38, 8), 'G2', M=T)
        form(b, eckig(min(x(-64), x(-50)), 150, 14, 32, 7), 'N', M=T)
        linie(b, f'M{x(-59)} 158L{x(-59)} 170', 2.4, 'G3', M=T)
    return b
def regiekappe():
    b = np.zeros((N, N), np.uint8)
    M = [[1, 0, 0], [0, .74, 32]]  # flacher, damit die Augen frei bleiben
    form(b, 'M75 153C72 112 92 88 120 88C148 88 168 112 165 153Q120 138 75 153Z', 'M', M=M)
    b[flaeche('M75 153C72 112 92 88 120 88C104 94 90 116 90 148Q82 150 75 153Z', M)] = NR['MS']
    linie(b, 'M96 145C96 118 104 98 120 89C136 98 144 118 144 145', 1.8, M=M)
    form(b, kreisform(120, 88, 5, 3), 'M', M=M)
    form(b, 'M78 151Q120 131 162 151Q160 160 148 158Q120 151 92 158Q80 160 78 151Z', 'MS', M=M)
    linie(b, 'M88 151Q120 139 152 151', 2, 'MH', M=M)
    form(b, eckig(98.5, 109, 45, 18, 4), 'W', 2)
    linie(b, 'M104.5 125L104.5 116Q111 115 110 119Q109.500 121 105 121L110 125M118.5 116L114 116 114 125 118.500 125M114 120.500L117.5 120.500M127.500 117.5Q124 114.5 122 118Q120.500 122 123.500 125Q127 126 127.500 121.500L125.5 121.500M131 116L131 125M138 116L134.500 116 134.500 125 138 125M134.500 120.500L137.500 120.500', 1.6, M=[[1, 0, -.3], [0, 1, -2.5]])
    return b
NEU = {'koerper': {'kamera': kamera, 'filmklappe': filmklappe, 'tonangel': tonangel}, 'hut': {'kopfhoerer': kopfhoerer, 'regiekappe': regiekappe}}
def neu(name):
    art = next(a for a in NEU if name in NEU[a])
    return name, {art: spuren(NEU[art][name]())}

# ---- Nachziehen ----
def kurven(m):
    if not m.any(): return ''
    # potracer zeichnet False nach. Halbe Auflösung reicht, die Kurven liegen auf Zehnteln
    q = cv2.resize(m.astype(np.float32), (N // 2, N // 2), interpolation=cv2.INTER_AREA) > .5
    plist = potrace.Bitmap(~q).trace(turdsize=12, alphamax=1.15, opttolerance=.45)
    z = lambda p: (round(p.x * 20 / PX), round(p.y * 20 / PX))
    aus = []
    for c in plist:
        l = z(c.start_point); t = f'M{l[0]} {l[1]}'
        rel = lambda p: (p[0] - l[0], p[1] - l[1])
        for s in c.segments:
            if s.is_corner:
                w, e = z(s.c), z(s.end_point); t += 'l%d %d %d %d' % (*rel(w), e[0] - w[0], e[1] - w[1])
            else:
                u, v, e = z(s.c1), z(s.c2), z(s.end_point); t += 'c%d %d %d %d %d %d' % (*rel(u), *rel(v), *rel(e))
            l = e
        aus.append(t + 'z')
    return ''.join(aus).replace(' -', '-')

def spuren(b):
    b = glatt(b); b = inseln(b, 2.2, 3)
    voll = b > 0
    aus = {'L': kurven(ist(b, 'L') | weiten(ist(b, 'L'), 1.2) & voll)}
    flaechen = [k for k in K if k != 'L' and (b == NR[k]).any()]
    rest = voll & ~ist(b, 'L')
    for i, k in enumerate(flaechen):
        m = b == NR[k]
        spaeter = ist(b, *flaechen[i + 1:]) if flaechen[i + 1:] else np.zeros_like(m)
        aus[k] = kurven(m | weiten(m, 1.2) & spaeter)  # unter die nächsten Farben ziehen, sonst blitzt die Linie durch
    aus['rand'] = kurven(oeffnen(voll, 1.6))
    return {k: v for k, v in aus.items() if v}

def bauen(a): return a[0], (neu if a[1] in NEU.get(a[0], {}) else globals()[a[0]])(a[1])

if __name__ == '__main__':
    TEILE = (('kopf', GES), ('hut', [*HUT, *NEU['hut']]), ('koerper', [*KOE, *NEU['koerper']]))
    ROH, ziel = sys.argv[1], sys.argv[2]
    nur = set(sys.argv[3:]) if ziel.endswith('.json') else set()  # nur einzelne Teile neu, zum Ausprobieren
    auftrag = [(f, n) for f, t in TEILE for n in t if not nur or n in nur]
    try: erg = json.load(open(ziel)) if nur else {}
    except FileNotFoundError: erg = {}
    with Pool(4) as pool:
        for art, (n, d) in pool.imap_unordered(bauen, auftrag): erg.setdefault(art, {})[n] = d
    for f, t in TEILE: erg[f] = {n: erg[f][n] for n in t if n in erg.get(f, {})}
    text = json.dumps(erg, separators=(',', ':'))
    if ziel.endswith('.js'):
        b64 = base64.b64encode(zlib.compress(text.encode(), 9)).decode()
        open(ziel, 'w').write('// Erzeugt von scripts/antje-baukasten.py. Nicht von Hand ändern.\n// JSON { kopf, hut, koerper } mit den Pfaden je Farbklasse, gepackt mit deflate + base64 wie motive.js\n' + f"export const BAUKASTEN = '{b64}';\n")
    else: open(ziel, 'w').write(text)
    print({f: {n: len(json.dumps(v)) for n, v in t.items()} for f, t in erg.items()})
