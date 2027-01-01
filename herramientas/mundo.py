# -*- coding: utf-8 -*-
"""Convierte los datos reales de Villeta en el mundo del juego. Escribe src/world/villeta-datos.js y src/systems/terreno-datos.js.

  python herramientas/mundo.py villeta.geojson villeta_dem.tif carpeta_overture

- villeta.geojson: vias, rios, cementerio, canchas, piscinas y parques (OpenStreetMap).
- villeta_dem.tif: relieve (Copernicus GLO-30, EPSG:32618).
- carpeta_overture: building.geojson y place.geojson, que se bajan con
    pip install overturemaps
    overturemaps download --bbox=-74.4900,4.9950,-74.4540,5.0330 -f geojson -t building -o building.geojson   (y lo mismo con -t place)

Unidades del juego: 5 = 1 metro; x crece al oriente, z crece al sur. Necesita numpy, scipy y Pillow."""
import sys, json, math, gzip, base64, re
import numpy as np
from PIL import Image
from scipy import ndimage, sparse
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree, ConvexHull

GEO, TIF, OVT = sys.argv[1:4]
X0, Z0, X1, Z1, CELDA = -3800, -9400, 9200, 8600, 20     # el terreno se parte en bloques de 1.000: los lados deben ser multiplos
# Lo que ya esta publicado no se mueve: si el recuadro crece, se conservan vias, casas, lugares y alturas del anterior y solo se agrega lo de afuera
def leer(ruta, a, b):
    t = open(ruta, encoding="utf8").read(); i = t.index(a) + len(a); return json.loads(t[i:t.rindex(b) + 1] if b != '"' else '"' + t[i:t.index('"', i)] + '"')
VJ = leer("src/world/villeta-datos.js", "const MUNDO_V=", "}")
VX0, VZ0, VX1, VZ1 = VJ["x0"], VJ["z0"], VJ["x1"], VJ["z1"]
def en_viejo(x, z, m=0): return VX0 + m < x < VX1 - m and VZ0 + m < z < VZ1 - m
BASE = 813.4                      # msnm del parque principal: altura cero del juego
# del grado a la unidad del juego (ajuste por minimos cuadrados contra las 1.643 esquinas de MAPA.calles; error maximo 0,7)
CX, CZ, CO = (554497.7362339979, 1.9795124764699992), (-1.426365271020586, -553000.6177690363), (3500.0026190374238, 3610.606978495256)
def juego(p):
    a, b = p[0] + 74.4697, p[1] - 5.0109
    return a * CX[0] + b * CZ[0] + CO[0], a * CX[1] + b * CZ[1] + CO[1]

# ---------------------------------------------------------------- mapa que ya trae el juego y vias nuevas
s = open("src/systems/colisiones.js", encoding="utf8").readline()
M = json.loads(s[s.index("{"):s.rindex("}") + 1])
FT = json.load(open(GEO, encoding="utf8"))["features"]
ANCHO = {"trunk": 50, "trunk_link": 34, "primary": 50, "tertiary": 34, "residential": 34, "unclassified": 28, "service": 20, "track": 16, "footway": 14, "pedestrian": 24, "path": 10}
CLASE = {"trunk": "p", "trunk_link": "p", "primary": "p", "tertiary": "a", "residential": "c", "pedestrian": "c", "unclassified": "r", "service": "s", "track": "t", "footway": "f", "path": "f"}
donde = {}
for n, (a, q) in enumerate(M["calles"]):
    for v in q:
        donde.setdefault(tuple(v), set()).add(n)
def existente(q):
    r = None
    for x, z in q:
        h = set()
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                h |= donde.get((x + i, z + j), set())
        r = h if r is None else r & h
    return min(r) if r else None
info, nuevas = {}, []
for f in FT:
    p, g = f["properties"], f["geometry"]
    if g["type"] != "LineString" or p.get("highway") not in ANCHO:
        continue
    q = [tuple(int(round(v)) for v in juego(w)) for w in g["coordinates"]]
    n = existente(q)
    dato = [p.get("name") or "", CLASE[p["highway"]]]
    if n is not None:
        info[n] = dato + [ANCHO[p["highway"]]]
        continue
    if p.get("tunnel") == "yes" or not any(X0 - 400 < x < X1 + 400 and Z0 - 400 < z < Z1 + 400 for x, z in q):
        continue
    # se recorta lo que queda muy lejos del recuadro
    l = [i for i, (x, z) in enumerate(q) if X0 - 900 < x < X1 + 900 and Z0 - 900 < z < Z1 + 900]
    q = q[max(0, l[0] - 1):l[-1] + 2]
    nuevas.append([ANCHO[p["highway"]], [list(v) for v in q], *dato])
# cada via que ya estaba sigue en su puesto (los indices se usan en otros archivos); si salia del recuadro viejo, ahora llega mas lejos
orden_, libres = [], list(range(len(nuevas)))
for v in VJ["calles"]:
    pv = {tuple(c) for c in v[1]}; m = max(libres, key=lambda i: len(pv & {tuple(c) for c in nuevas[i][1]}), default=None)
    if m is not None and len(pv & {tuple(c) for c in nuevas[m][1]}) >= max(2, len(pv) * .7): orden_.append(nuevas[m]); libres.remove(m)
    else: orden_.append(v)
print("vias conservadas %d, agregadas %d" % (len(orden_), len(libres)))
nuevas = orden_ + [nuevas[i] for i in libres]
# el tramo alto de la quebrada Cune no estaba en el juego: se empalma aguas arriba
arriba = next(f for f in FT if f["properties"].get("@id") == "way/243975922")["geometry"]["coordinates"]
M["agua"][0][1] = [[int(round(v)) for v in juego(w)] for w in arriba[:-1]] + M["agua"][0][1]
CALLES = [[info.get(n, ["", "c", a])[2] if a != 14 else a, q, *info.get(n, ["", "c"])[:2]] for n, (a, q) in enumerate(M["calles"])] + nuevas
print("vias: %d que ya estaban, %d nuevas" % (len(M["calles"]), len(nuevas)))

# ---------------------------------------------------------------- relieve
im = Image.open(TIF); D = np.array(im, float); px, py = im.tag_v2[33550][:2]; tx, ty = im.tag_v2[33922][3:5]
def sin_repetidas(a, eje):
    """El GeoTIFF se reproyecto por vecino mas cercano y repite una de cada ~9 filas y columnas (escalones falsos). Se recuperan las
    muestras originales y se vuelven a repartir a su paso real. Validado contra otra copia de Copernicus: correlacion 0,9975."""
    b = np.moveaxis(a, eje, 1); rep = (np.diff(b, axis=1) == 0).mean(0) > .5
    if rep.sum() < 3: return a
    n = b.shape[1]; k = np.r_[0, np.cumsum(~rep)]; j = np.arange(n) + .5; m = []
    for r in np.linspace((k[-1] + 1) / n - .02, (k[-1] + 1) / n + .02, 201):
        for f in np.linspace(-1, 1, 41): m.append(((np.floor(r * j + f) != k).sum(), r, f))
    e = min(m)[0]; r, f = np.mean([q[1:] for q in m if q[0] == e], 0)
    return np.moveaxis(ndimage.map_coordinates(b[:, np.r_[True, ~rep]], np.meshgrid(np.arange(b.shape[0]), r * j + f - .5, indexing="ij"), order=1, mode="nearest"), 1, eje)
D = sin_repetidas(sin_repetidas(D, 1), 0)
def utm(lon, lat):
    a, f = 6378137.0, 1 / 298.257223563; e2 = f * (2 - f); ep = e2 / (1 - e2); p = math.radians(lat); l = math.radians(lon + 75)
    N = a / math.sqrt(1 - e2 * math.sin(p) ** 2); T = math.tan(p) ** 2; C = ep * math.cos(p) ** 2; A = math.cos(p) * l
    m = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64) * p - (3 * e2 / 8 + 3 * e2 ** 2 / 32) * math.sin(2 * p) + (15 * e2 ** 2 / 256) * math.sin(4 * p))
    return .9996 * N * (A + (1 - T + C) * A ** 3 / 6) + 5e5, .9996 * (m + N * math.tan(p) * (A * A / 2 + (5 - T + 9 * C) * A ** 4 / 24))
o = np.array(utm(*(-74.4697, 5.0109))); ox, oz = juego((-74.4697, 5.0109))
J = np.array([np.array(utm(-74.4597, 5.0109)) - o, np.array(utm(-74.4697, 5.0209)) - o]).T
K = np.array([np.array(juego((-74.4597, 5.0109))) - (ox, oz), np.array(juego((-74.4697, 5.0209))) - (ox, oz)]).T
A_ = J @ np.linalg.inv(K)                                   # unidades del juego -> metros UTM
def pix(x, z):
    e = o[0] + A_[0, 0] * (x - ox) + A_[0, 1] * (z - oz); n = o[1] + A_[1, 0] * (x - ox) + A_[1, 1] * (z - oz)
    return (ty - n) / py - .5, (e - tx) / px - .5
# El DEM ve techos y copas. En lo construido se toma el suelo: apertura suave y filtro de ~25 m.
B = json.load(open(OVT + "/building.geojson", encoding="utf8"))["features"]
huellas = []
for f in B:
    g = f["geometry"]
    for r in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]):
        huellas.append(np.array([juego(w) for w in r[0][:-1]]))
den = np.zeros_like(D)
for h in huellas:
    c = h.mean(0); i, j = pix(*c); a = abs(np.sum(h[:, 0] * np.roll(h[:, 1], -1) - h[:, 1] * np.roll(h[:, 0], -1))) / 50
    if 0 <= i < D.shape[0] - 1 and 0 <= j < D.shape[1] - 1:
        den[int(round(i)), int(round(j))] += a / (px * py)
den = np.clip(ndimage.gaussian_filter(den, 1.2) * 2.6, 0, 1)
suelo = ndimage.gaussian_filter(ndimage.grey_opening(D, 3) * .6 + D * .4, .85)
Ds = suelo * den + ndimage.gaussian_filter(D, .5) * (1 - den)
def alto(x, z):
    i, j = pix(np.asarray(x, float), np.asarray(z, float))
    return (ndimage.map_coordinates(Ds, [np.atleast_1d(i), np.atleast_1d(j)], order=3, mode="nearest") - BASE) * 5

# Rasante de las calles: se suaviza a lo largo de toda la red, con los cruces compartidos
def densa(q, paso):
    r = [q[0]]
    for a, b in zip(q, q[1:]):
        l = math.dist(a, b)
        if l < .01: continue
        k = max(1, math.ceil(l / paso)); r += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(1, k + 1)]
    return r
ids, pts, ari = {}, [], []
def nodo(v):
    k = (round(v[0], 1), round(v[1], 1))
    if k not in ids: ids[k] = len(pts); pts.append(v)
    return ids[k]
redes = []
for a, q, n, c in CALLES:
    if not any(X0 - 600 < x < X1 + 600 and Z0 - 600 < z < Z1 + 600 for x, z in q): redes.append(None); continue
    l = [nodo(v) for v in densa([tuple(v) for v in q], 40)]; redes.append(l); ari += [(i, j) for i, j in zip(l, l[1:]) if i != j]
P = np.array(pts); h0 = alto(P[:, 0], P[:, 1]); I, Jj = np.array(ari).T; n = len(P)
w = 40 / np.maximum(5, np.hypot(*(P[I] - P[Jj]).T))
L = sparse.coo_matrix((np.r_[-w, -w, w, w], (np.r_[I, Jj, I, Jj], np.r_[Jj, I, I, Jj])), (n, n)).tocsr()
# Explanadas: lugares levantados a un solo nivel (parque con iglesia y alcaldia, terminal, trapiche, compuerta, salto y estadio)
cr, sr = math.cos(-2.68), math.sin(-2.68)
def fuera(x, z):
    """Distancia a cada explanada (0 adentro) y su caida."""
    a, b = (x - 3500) * cr - (z - 3590) * sr, (x - 3500) * sr + (z - 3590) * cr
    yield np.hypot(np.maximum(0, np.maximum(-125 - a, a - 430)), np.maximum(0, np.maximum(-112 - b, b - 530))), 110
    for ex, ez, R in ((3149, 2467, 125), (1450, 5150, 110), (5135, 4360, 60), (500, 1060, 120), (2374, 6113, 405)): yield np.maximum(0, np.hypot(x - ex, z - ez) - R), 120
nivel = []
for i, _ in enumerate(fuera(P[:, 0], P[:, 1])):
    gx_, gz_ = np.meshgrid(np.arange(X0, X1, 25.), np.arange(Z0, Z1, 25.)); d_, _ = list(fuera(gx_, gz_))[i]; nivel.append(float(alto(gx_[d_ == 0], gz_[d_ == 0]).mean()))
peso = np.zeros(n)
for i, (d_, _) in enumerate(fuera(P[:, 0], P[:, 1])): peso[d_ < 14] = 400; h0 = np.where(d_ < 14, nivel[i], h0)
print("explanadas", np.round(nivel))
hz = spsolve((sparse.diags(1 + peso) + 3.0 * L + 9.0 * L @ L).tocsc(), h0 * (1 + peso))
pend = np.abs(hz[I] - hz[Jj]) / np.maximum(5, np.hypot(*(P[I] - P[Jj]).T))
print("pendiente de las calles %%: mediana %.1f, p90 %.1f, p99 %.1f, maxima %.1f (antes de suavizar p99 %.1f)" % (*np.percentile(pend, [50, 90, 99, 100]) * 100, np.percentile(np.abs(h0[I] - h0[Jj]) / np.maximum(5, np.hypot(*(P[I] - P[Jj]).T)), 99) * 100))

NX, NZ = (X1 - X0) // CELDA + 1, (Z1 - Z0) // CELDA + 1
gx, gz = np.meshgrid(np.arange(NX) * CELDA + X0, np.arange(NZ) * CELDA + Z0)
H = alto(gx.ravel(), gz.ravel()).reshape(NZ, NX)
def bandas(lista):
    """Media de rasantes por cercania y fuerza maxima en cada vertice."""
    num, dn, fu = np.zeros_like(H), np.full_like(H, 1e-9), np.zeros_like(H)
    for q, hq, medio, cae in lista:
        R = medio + cae
        for a, b, ha, hb in zip(q, q[1:], hq, hq[1:]):
            i0, i1 = max(0, int((min(a[0], b[0]) - R - X0) // CELDA)), min(NX - 1, int((max(a[0], b[0]) + R - X0) // CELDA) + 1)
            j0, j1 = max(0, int((min(a[1], b[1]) - R - Z0) // CELDA)), min(NZ - 1, int((max(a[1], b[1]) + R - Z0) // CELDA) + 1)
            if i1 < i0 or j1 < j0: continue
            x, z = gx[j0:j1 + 1, i0:i1 + 1], gz[j0:j1 + 1, i0:i1 + 1]; dx, dz = b[0] - a[0], b[1] - a[1]
            t = np.clip(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz + 1e-9), 0, 1); d = np.hypot(x - a[0] - dx * t, z - a[1] - dz * t)
            f = np.clip(1 - (d - medio) / cae, 0, 1); f = f * f * (3 - 2 * f); g = f ** 2 * np.exp(-(d / 22) ** 2 * .5) + f * 1e-4
            num[j0:j1 + 1, i0:i1 + 1] += g * (ha + (hb - ha) * t); dn[j0:j1 + 1, i0:i1 + 1] += g
            fu[j0:j1 + 1, i0:i1 + 1] = np.maximum(fu[j0:j1 + 1, i0:i1 + 1], f)
    return num / dn, fu
# Rios: la orilla baja siempre aguas abajo
rios, AGUA = [], []
for a, q in M["agua"]:
    q = [tuple(v) for v in q]; l = [i for i, (x, z) in enumerate(q) if X0 - 700 < x < X1 + 700 and Z0 - 700 < z < Z1 + 700]
    if not l: AGUA.append([a, [list(v) for v in q]]); continue
    AGUA.append([a, [list(v) for v in q[max(0, l[0] - 1):l[-1] + 2]]]); d = densa(AGUA[-1][1], 30); x, z = np.array(d).T; h = alto(x, z)
    if h[:8].mean() < h[-8:].mean(): h = h[::-1]; rev = True
    else: rev = False
    h = ndimage.gaussian_filter1d(np.minimum.accumulate(ndimage.gaussian_filter1d(h, 5)), 4)
    if rev: h = h[::-1]
    rios.append((d, h, 46 if a < 50 else 74, 60))
f_, v_ = [], []
hr, fr = bandas(rios); H = hr * fr + H * (1 - fr)
for i, (d_, cae) in enumerate(fuera(gx.astype(float), gz.astype(float))):
    f = np.clip(1 - d_ / cae, 0, 1); f = f * f * (3 - 2 * f); H = nivel[i] * f + H * (1 - f)
via = [([tuple(P[i]) for i in l], hz[l], a / 2 + 9, 46) for (a, q, n_, c), l in zip(CALLES, redes) if l and a > 14]
hv, fv = bandas(via); H = hv * fv + H * (1 - fv)
for i, (d_, _) in enumerate(fuera(gx.astype(float), gz.astype(float))): H = np.where(d_ < 26, nivel[i], H)
H = np.where(fv > .98, H, H * .5 + ndimage.gaussian_filter(H, .8) * .5)
for i, (d_, _) in enumerate(fuera(gx.astype(float), gz.astype(float))): H = np.where(d_ < 26, nivel[i], H)
# dentro del recuadro anterior queda el relieve de antes; afuera, el nuevo se acomoda al borde en 360 unidades
b_ = np.frombuffer(gzip.decompress(base64.b64decode(leer("src/systems/terreno-datos.js", 'TERRENO_LOCAL_GZIP="', '"'))), np.uint8); k_ = len(b_) // 2
VNX, VNZ = (VX1 - VX0) // CELDA + 1, (VZ1 - VZ0) // CELDA + 1; d_ = (b_[:k_].astype(np.uint16) | b_[k_:].astype(np.uint16) << 8).astype(np.int16).astype(np.int64).reshape(VNZ, VNX)
d_[0, 0] &= 65535; d_[:, 0] = np.cumsum(d_[:, 0]); HV = np.cumsum(d_, axis=1) / 16
i0, j0 = (VX0 - X0) // CELDA, (VZ0 - Z0) // CELDA; I_, J2 = np.meshgrid(np.arange(NX) - i0, np.arange(NZ) - j0); ci, cj = np.clip(I_, 0, VNX - 1), np.clip(J2, 0, VNZ - 1)
dif_ = (HV - H[j0:j0 + VNZ, i0:i0 + VNX])[cj, ci]; f = np.clip(1 - np.hypot(I_ - ci, J2 - cj) * CELDA / 360, 0, 1); H = H + dif_ * f * f * (3 - 2 * f)
print("empalme con el relieve anterior: diferencia media %.1f, maxima %.1f" % (abs(dif_[(f < 1) & (f > .9)]).mean(), abs(dif_).max()))
q_ = np.round(H * 16).astype(np.int32); dif = np.diff(q_, axis=1, prepend=0); dif[1:, 0] = np.diff(q_[:, 0]); assert 0 <= q_[0, 0] < 65536 and abs(dif.ravel()[1:]).max() < 32768, "altura fuera de rango"; dif = (dif & 65535).astype("<u2")   # la primera esquina va sin signo
b = dif.view(np.uint8).reshape(-1, 2); gz_ = base64.b64encode(gzip.compress(b[:, 0].tobytes() + b[:, 1].tobytes(), 9)).decode()
# Lo que se ve al fondo: todo el DEM, un punto cada ~123 m
fx, fz = np.meshgrid(np.arange(X0 - 13000, X1 + 13001, 600), np.arange(Z0 - 7000, Z1 + 9001, 600)); fh = alto(fx.ravel(), fz.ravel()).reshape(fx.shape)
lejos = {"x": int(fx[0, 0]), "z": int(fz[0, 0]), "p": 600, "n": fx.shape[1], "h": np.round(fh.ravel()).astype(int).tolist()}
open("src/systems/terreno-datos.js", "w", newline="\n").write('/* Generado por herramientas/mundo.py a partir de villeta_dem.tif. Alturas x16, en diferencias, bytes bajos y luego altos. */\nwindow.TERRENO_LOCAL_GZIP="%s";\nwindow.TERRENO_LEJOS=%s;\n' % (gz_, json.dumps(lejos, separators=(",", ":"))))
print("relieve %d x %d, de %.0f a %.0f unidades, %.0f KB" % (NX, NZ, H.min(), H.max(), len(gz_) / 1024))

# ---------------------------------------------------------------- casas: cada huella se parte en los predios que dan a la calle
seg = []
for k, (a, q, n_, c) in enumerate(CALLES):
    if a < 20: continue
    for u, v in zip(q, q[1:]):
        if math.dist(u, v) > 1: seg.append((*u, *v, a / 2 + (7 if a >= 24 else 1), k))
S_ = np.array(seg, float); med = (S_[:, :2] + S_[:, 2:4]) / 2; arbol = cKDTree(np.array([(u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t) for u, v in ((x[:2], x[2:4]) for x in seg) for t in np.linspace(0, 1, max(2, int(math.dist(u, v) / 40)))]))
dueno = np.array([i for i, x in enumerate(seg) for _ in range(max(2, int(math.dist(x[:2], x[2:4]) / 40)))])
def a_calle(p):
    """Distancia al borde del anden mas cercano (negativa si pisa la calle)."""
    m = 1e9
    for i in set(dueno[arbol.query_ball_point(p, 150)]):
        x = S_[i]; d = x[2:4] - x[:2]; t = np.clip(((p - x[:2]) @ d) / (d @ d), 0, 1); m = min(m, float(np.hypot(*(p - x[:2] - d * t))) - x[4])
    return m
def caja(h):
    c = h[ConvexHull(h).vertices]; mejor = None
    for i in range(len(c)):
        e = c[(i + 1) % len(c)] - c[i]; l = np.hypot(*e)
        if l < .5: continue
        u = e / l; v = np.array([-u[1], u[0]]); s, t = h @ u, h @ v; ar = np.ptp(s) * np.ptp(t)
        if mejor is None or ar < mejor[0]: mejor = (ar, u, v, s.min(), s.max(), t.min(), t.max())
    return mejor
R5 = 5; oc = np.zeros(((Z1 - Z0) // R5, (X1 - X0) // R5), bool)
def celdas(x, z, r, w, d):
    c, s = math.cos(r), math.sin(r); u, v = np.meshgrid(np.arange(-d / 2 + 2, d / 2 - 1, 4), np.arange(-w / 2 + 2, w / 2 - 1, 4))
    i = ((x + u * c + v * s - X0) // R5).astype(int); j = ((z - u * s + v * c - Z0) // R5).astype(int); ok = (i >= 0) & (j >= 0) & (i < oc.shape[1]) & (j < oc.shape[0])
    return j[ok], i[ok]
def fachada(q, v):                                     # +x del modelo sale a la calle
    return math.atan2(-v[1], v[0])
casas, tira = [[*c, 0] for c in VJ["casas"]], [0, 0, 0]
for c in VJ["casas"]: jj, ii = celdas(c[0], c[1], c[2], c[3], c[4]); oc[jj, ii] = True
orden = sorted(huellas, key=lambda h: -len(h))
for h in huellas:
    if not (X0 + 60 < h[:, 0].min() and h[:, 0].max() < X1 - 60 and Z0 + 60 < h[:, 1].min() and h[:, 1].max() < Z1 - 60): continue
    if en_viejo(*h.mean(0), 60): continue
    ar, u, v, s0, s1, t0, t1 = caja(h)
    if ar < 16 * 25 or min(s1 - s0, t1 - t0) < 17: tira[0] += 1; continue
    lados = []
    for n_, a0, a1, b0, b1, e in ((v, s0, s1, t0, t1, u), (-v, s0, s1, t0, t1, u), (u, t0, t1, s0, s1, v), (-u, t0, t1, s0, s1, v)):
        pos = n_ is v or n_ is u; borde = b1 if pos else b0; f = (n_ if pos else -n_)
        c = e * (a0 + a1) / 2 + f * borde; dd = min(a_calle(c), a_calle(e * (a0 * .8 + a1 * .2) + f * borde), a_calle(e * (a0 * .2 + a1 * .8) + f * borde))
        lados.append((dd - min(60, a1 - a0) * .12, dd, n_, e, a0, a1, b1 - b0, c))
    lados.sort(key=lambda l: l[0]); _, dd, n_, e, a0, a1, fondo, c = lados[0]
    filas = [(n_, c, min(fondo, 78) if fondo < 112 else min(fondo * .46, 74), dd)]
    if fondo >= 112:
        op = next(l for l in lados if abs(l[2] @ n_ + 1) < 1e-6)
        filas.append((op[2], op[7], min(fondo * .46, 74), op[1]))
    for nn, cc, fo, dc in filas:
        an = a1 - a0; k = max(1, round(an / 54)) if an > 78 else 1; w = an / k
        for i in range(k):
            m = cc + e * ((i + .5) * w - an / 2); fr = m; dm = min(a_calle(m), a_calle(m + e * w * .42), a_calle(m - e * w * .42)); f2 = max(fo, 30)
            if dm < 1:
                q = min(24, 1 - dm); fr = m - nn * q; f2 = max(30, f2 - q)
                if min(a_calle(fr), a_calle(fr + e * w * .42), a_calle(fr - e * w * .42)) < -2: tira[1] += 1; continue
            w2 = max(28, w); x, z = fr - nn * f2 / 2; r = fachada(None, nn); jj, ii = celdas(x, z, r, w2, f2)
            if len(jj) == 0 or oc[jj, ii].mean() > .16: tira[2] += 1; continue
            oc[jj, ii] = True; casas.append([int(round(x)), int(round(z)), round(r, 3), int(round(w2)), int(round(f2)), round(dm)])
print("huellas %d -> %d predios (muy chicas %d, sobre la calle %d, encimadas %d)" % (len(huellas), len(casas), *tira))

# ---------------------------------------------------------------- lugares con nombre
USO = {"restaurant": "restaurante", "casual_eatery": "restaurante", "fast_food_restaurant": "restaurante", "food_service": "restaurante", "food_and_drink": "restaurante", "bar": "billar", "dance_club": "billar", "cafe": "cafe", "coffee_shop": "cafe",
       "smoothie_juice_bar": "cafe", "hotel": "hotel", "lodging": "hotel", "private_lodging": "hotel", "resort": "hotel", "campground": "hotel", "fashion_and_apparel_store": "ropa", "sporting_goods_store": "ropa", "food_and_beverage_store": "tienda", "convenience_store": "tienda",
       "shopping": "tienda", "discount_store": "tienda", "flowers_and_gifts_store": "tienda", "hardware_home_and_garden_store": "taller", "automotive_service": "taller", "vehicle_parts_store": "taller", "vehicle_dealer": "taller", "home_service": "taller", "technical_service": "taller",
       "manufacturer": "bodega", "wholesaler": "bodega", "pharmacy_and_drug_store": "drogueria", "hospital": "drogueria", "dental_clinic": "drogueria", "health_care": "drogueria", "outpatient_care_facility": "drogueria", "animal_or_pet_service": "drogueria", "shopping_mall": "super",
       "superstore": "super", "warehouse_club_store": "super", "personal_or_beauty_service": "ropa", "wellness_service": "ropa", "personal_care_and_beauty_store": "ropa", "bank": "banco"}
MAPA_CAT = {"restaurante": "comida", "cafe": "comida", "billar": "rumba", "hotel": "hotel", "drogueria": "salud", "tienda": "tienda", "super": "tienda", "ropa": "tienda", "taller": "taller", "bodega": "tienda", "banco": "banco", "oficina": "otro"}
OSM_USO = {"restaurant": "restaurante", "cafe": "cafe", "ice_cream": "cafe", "bar": "billar", "nightclub": "billar", "bank": "banco", "pharmacy": "drogueria", "hospital": "drogueria", "hotel": "hotel", "supermarket": "super", "clothes": "ropa", "chemist": "drogueria", "alcohol": "tienda",
           "greengrocer": "tienda", "confectionery": "tienda", "car_repair": "taller", "bicycle": "taller", "estate_agent": "oficina", "internet_cafe": "oficina", "school": "oficina", "cinema": "oficina", "place_of_worship": "oficina", "fuel": "taller", "bus_station": "oficina", "library": "oficina",
           "townhall": "oficina", "police": "policia", "marketplace": "super", "prison": "policia"}
OSM_CAT = {"school": "colegio", "place_of_worship": "iglesia", "bus_station": "bus", "fuel": "gasolina", "police": "policia", "townhall": "publico", "library": "publico", "cinema": "rumba", "marketplace": "mercado", "hospital": "salud", "prison": "publico"}
CAT2 = {"christian_place_of_worship": "iglesia", "place_of_learning": "colegio", "education": "colegio", "college_university": "colegio", "specialty_school": "colegio", "government_office": "publico", "swimming_pool": "piscina", "stadium_arena": "deporte", "park": "parque", "library": "publico", "museum": "publico", "hospital": "salud"}
lug = [list(l) for l in VJ["lugares"]]
def norm(t):
    t = t.lower()
    for a, b_ in zip("áéíóúñü", "aeiounu"): t = t.replace(a, b_)
    return set(re.findall(r"[a-z0-9]{3,}", t)) - {"villeta", "hotel", "restaurante", "los", "las", "del", "cundinamarca", "cund"}
vistos = [(norm(l[0]), l[3], l[4]) for l in lug]
def meter(nombre, uso, cat, x, z, conf):
    if en_viejo(x, z, 80): return
    nombre = re.split(r"\s[|•–]\s|\n", re.sub(r"\s+", " ", nombre).strip())[0][:34].strip(" -.")
    if len(nombre) < 3 or not (X0 + 80 < x < X1 - 80 and Z0 + 80 < z < Z1 - 80): return
    t = norm(nombre)
    for t2, x2, z2 in vistos:
        if math.hypot(x - x2, z - z2) < 260 and t and t2 and len(t & t2) >= min(len(t), len(t2)): return
    vistos.append((t, x, z)); lug.append([nombre, uso, cat, int(x), int(z), -1])
for f in FT:
    p, g = f["properties"], f["geometry"]; k = p.get("amenity") or p.get("shop") or p.get("tourism")
    if not k or not p.get("name"): continue
    c = g["coordinates"] if g["type"] == "Point" else np.mean(g["coordinates"][0][:-1], 0); u = OSM_USO.get(k, "tienda"); meter(p["name"], u, OSM_CAT.get(k) or MAPA_CAT[u], *juego(c), 1)
PL = sorted(json.load(open(OVT + "/place.geojson", encoding="utf8"))["features"], key=lambda f: -f["properties"]["confidence"])
for f in PL:
    p = f["properties"]; k = p.get("basic_category")
    if p["confidence"] < .5 or k in (None, "mountain", "river", "historic_site", "bridge", "sport_league", "event_or_party_service") : continue
    u = USO.get(k, "oficina"); meter(p["names"]["primary"], u, CAT2.get(k) or MAPA_CAT[u], *juego(f["geometry"]["coordinates"]), p["confidence"])
C2 = cKDTree(np.array([c[:2] for c in casas])); usados = {l[5] for l in lug if l[5] >= 0}
for l in lug[len(VJ["lugares"]):]:                                              # cada negocio ocupa el predio libre mas cercano
    for d, i in zip(*C2.query(l[3:5], k=12)):
        if d < 95 and i not in usados and casas[i][5] < 60: usados.add(int(i)); l[5] = int(i); break
print("lugares con nombre: %d, con local propio: %d" % (len(lug), len(usados)))

# Barrios: puntos con direccion publicada (Overture, directorio escolar, ICBF y OSM). El limite entre dos barrios es aproximado.
BARRIOS = [["El Centro", 3000, 3450], ["El Centro", 1950, 3300], ["El Centro", 2700, 2700], ["Betania", 3379, 4678], ["Alfonso López", 3849, 5537], ["Alfonso López", 4311, 4519], ["San Cayetano", 4832, 4180], ["San Cayetano", 5400, 3100], ["Alto de las Iguanas", 1216, 4300], ["Alto de las Iguanas", 388, 5000],
           ["Bello Horizonte", 943, 5868], ["Bello Horizonte", 300, 5900], ["Murillo Toro", -33, 3753], ["Murillo Toro", 900, 3650], ["Paso Real", 2426, 5520], ["San Antonio", 1875, 8173], ["San Antonio", 1630, 7517], ["Barranquillita", 2595, 7021], ["Carlos Lleras", 2923, 7300], ["Carlos Lleras", 2500, 7900],
           ["Cayundá", -1480, 5080], ["Cayundá", -1250, 5900], ["Cayundá Alto", -2264, 3900], ["Cayundá Alto", -2700, 4300], ["Las Acacias", 1106, 1519], ["El Recreo", 728, 1100], ["El Recreo", 1500, 700], ["Alto de Asemito", 3300, 1950], ["Sixto López", 3797, 1300], ["Ciudad Cristales", 4460, 1790], ["Palmanova", 6034, 1370],
           ["Arenal del Río", 6162, 351], ["Arenal del Río", 6150, -900], ["El Jardín", 4000, -1243], ["El Jardín", 3700, -2300], ["Villa de las Terrazas", 4700, -700], ["El Dorado", 5315, -316], ["El Topacio", 7624, 118], ["El Mirador", 5344, 5351], ["El Mirador", 5900, 6000], ["Hacienda Germania", -8059, 1057], ["Villa Elsal", 200, -3290]]
BARRIOS = VJ["barrios"] + [b for b in [["Payandé Bajo", 6300, -5300], ["Payandé Bajo", 5200, -6300], ["Payandé Bajo", 7200, -6300], ["Payandé Alto", 8000, -8300], ["Payandé Alto", 6200, -7900], ["Payandé Alto", 4200, -8900]] if b not in VJ["barrios"]]   # veredas: limite aproximado
areas = []
for f in FT:
    p, g = f["properties"], f["geometry"]
    if g["type"] != "Polygon": continue
    t = "cementerio" if p.get("landuse") == "cemetery" else "piscina" if p.get("leisure") == "swimming_pool" else p.get("sport", "cancha") if p.get("leisure") == "pitch" else "parque" if p.get("leisure") == "park" or p.get("landuse") == "recreation_ground" else None
    if not t: continue
    q = [[int(round(v)) for v in juego(w)] for w in g["coordinates"][0][:-1]]
    if all(X0 < x < X1 and Z0 < z < Z1 for x, z in q): areas.append([t, p.get("name", ""), q])
areas = VJ["areas"] + [a for a in areas if not en_viejo(*np.mean(a[2], 0))]
ed = []
for f in FT:
    p, g = f["properties"], f["geometry"]
    if g["type"] == "Polygon" and "building" in p:
        q = [[int(round(v)) for v in juego(w)] for w in g["coordinates"][0][:-1]]; x, z = np.mean(q, 0)
        if X0 < x < X1 and Z0 < z < Z1: ed.append([p.get("name", ""), int(p.get("building:levels", 0)), q, not any(abs(np.mean([v[0] for v in c]) - x) < 25 and abs(np.mean([v[1] for v in c]) - z) < 25 for c in M["casas"])])
ed = VJ["edificios"] + [e for e in ed if not en_viejo(*np.mean(e[2], 0))]
V = {"x0": X0, "z0": Z0, "x1": X1, "z1": Z1, "viejas": [[n, a, nn, c] for n, (a, q, nn, c) in enumerate(CALLES[:len(M["calles"])])], "calles": CALLES[len(M["calles"]):], "agua": AGUA, "casas": [c[:5] for c in casas], "lugares": lug, "barrios": BARRIOS, "areas": areas, "edificios": ed}
t = "/* Generado por herramientas/mundo.py. Vias, areas y rios: OpenStreetMap (ODbL). Huellas y lugares: Overture Maps (ODbL y CDLA-Permissive-2.0; Google Open Buildings, Microsoft, OSM, Meta). */\nconst MUNDO_V=" + json.dumps(V, ensure_ascii=False, separators=(",", ":")) + ";\n"
open("src/world/villeta-datos.js", "w", encoding="utf8", newline="\n").write(t); print("villeta-datos.js %.0f KB; edificios OSM %d (%d nuevos); areas %d" % (len(t) / 1024, len(ed), sum(e[3] for e in ed), len(areas)))
if len(sys.argv) > 4:
    from PIL import ImageDraw
    E = .11; g = np.gradient(H, CELDA); luz = np.clip(.75 - g[1] * .8 - g[0] * .8, .2, 1.2); im = Image.fromarray((np.clip(luz * 160, 0, 255)).astype("uint8")).resize((int((X1 - X0) * E), int((Z1 - Z0) * E))).convert("RGB"); d = ImageDraw.Draw(im); T = lambda x, z: ((x - X0) * E, (z - Z0) * E)
    for a, q, n_, c in CALLES: d.line([T(*v) for v in q], fill="#ddd", width=max(1, int(a * E)))
    for x, z, r, w_, f2, _ in casas:
        c, s = math.cos(r), math.sin(r); d.polygon([T(x + i * f2 / 2 * c + j * w_ / 2 * s, z - i * f2 / 2 * s + j * w_ / 2 * c) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], fill="#c05030"); d.line([T(x + f2 / 2 * c - w_ / 2 * s, z - f2 / 2 * s - w_ / 2 * c), T(x + f2 / 2 * c + w_ / 2 * s, z - f2 / 2 * s + w_ / 2 * c)], fill="#ffe000", width=1)
    im.save(sys.argv[4])
