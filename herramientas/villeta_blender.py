# -*- coding: utf-8 -*-
"""
Villeta (Cundinamarca) en 3D para Blender 4.x, solo con datos reales: OpenStreetMap (GeoJSON) y DEM (GeoTIFF).

Antes de la primera vez, instala las dos librerias en el Python interno de Blender (PowerShell; cambia 4.5 y 3.11 por tu version):
  & "C:\\Program Files\\Blender Foundation\\Blender 4.5\\4.5\\python\\bin\\python.exe" -m pip install --upgrade pyproj tifffile

Como se usa: pestana Scripting > Open > este archivo > Run Script. O sin abrir la ventana:
  & "C:\\Program Files\\Blender Foundation\\Blender 4.5\\blender.exe" --background --python villeta_blender.py

No hay alturas ni coordenadas inventadas: si un edificio no trae "building:levels" se usa la altura por defecto y queda marcado
en sus propiedades con altura_estimada = 1.
"""
import json, math, os, sys
from collections import defaultdict
import numpy as np
import bpy, bmesh
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
try:
    import tifffile
    from pyproj import Transformer
except ImportError as e:
    raise SystemExit("Falta una libreria (%s). Mira el comando de instalacion al comienzo de este archivo." % e.name)

# ------------------------------------------------------------------ Ajustes
BASE = os.environ.get("VILLETA3D", "C:/Villeta3D/")
GEOJSON = os.path.join(BASE, "villeta.geojson")
DEM_TIF = os.path.join(BASE, "villeta_dem.tif")
CENTRO_LAT, CENTRO_LON = 5.0128, -74.4731      # origen (0,0,0) de la escena
# Recuadro urbano (oeste, sur, este, norte): aqui el terreno conserva cada pixel del DEM; afuera va mas grueso.
URBANO = (-74.4850, 5.0005, -74.4590, 5.0285)
PASO_LEJOS = 3                                  # fuera del casco urbano, un vertice cada 3 pixeles
PASO_VIA = 9.0                                  # metros entre muestras de altura de una via
ANCHOS = {"motorway": 9, "trunk": 9, "primary": 9, "secondary": 7, "tertiary": 7, "unclassified": 5.5, "residential": 5.5, "living_street": 5.5,
          "construction": 9, "service": 4, "track": 4, "pedestrian": 5.5, "footway": 2, "path": 2, "steps": 2, "cycleway": 2}
ANCHO_RIO = {"river": 14, "stream": 6, "canal": 5}
UV_METROS = 2.0                                 # 1 unidad UV = 2 metros
QUITAR_REPETIDAS = True                         # ver sin_repetidas(); ponlo en False para usar el TIF tal cual
SOBRE_VIA, SOBRE_AREA, SOBRE_RIO = 0.10, 0.06, 0.05

# ------------------------------------------------------------------ DEM y coordenadas
def sin_repetidas(a, eje):
    """Un GeoTIFF reproyectado por vecino mas cercano repite filas y columnas, y eso se ve como escalones falsos.
    Se dejan solo las muestras originales y se reparten a su paso real: no se inventa ninguna altura."""
    b = np.moveaxis(a, eje, 1)
    rep = (np.diff(b, axis=1) == 0).mean(0) > .5
    if rep.sum() < 3:
        return a
    n, k = b.shape[1], np.r_[0, np.cumsum(~rep)]
    j, m = np.arange(n) + .5, []
    for r in np.linspace((k[-1] + 1) / n - .02, (k[-1] + 1) / n + .02, 201):
        for f in np.linspace(-1, 1, 41):
            m.append(((np.floor(r * j + f) != k).sum(), r, f))
    e = min(m)[0]
    r, f = np.mean([q[1:] for q in m if q[0] == e], 0)
    o = b[:, np.r_[True, ~rep]]
    u = np.clip(r * j + f - .5, 0, o.shape[1] - 1 - 1e-9)
    i = u.astype(int)
    print("DEM: %d %s repetidas corregidas" % (rep.sum(), "columnas" if eje else "filas"))
    return np.moveaxis(o[:, i] * (1 - u + i) + o[:, i + 1] * (u - i), 1, eje)

class Dem:
    """GeoTIFF Float32 en EPSG:32618 leido con tifffile; la matriz afin sale de sus propias etiquetas."""
    def __init__(self, ruta):
        with tifffile.TiffFile(ruta) as t:
            pag = t.pages[0]
            self.a = pag.asarray().astype(np.float64)
            self.px, self.py = pag.tags["ModelPixelScaleTag"].value[:2]
            i, j, _, x, y, _ = pag.tags["ModelTiepointTag"].value[:6]
            gk = pag.tags.get("GeoKeyDirectoryTag")
            claves = {} if gk is None else {gk.value[n]: gk.value[n + 3] for n in range(4, len(gk.value), 4)}
            nd = pag.tags.get("GDAL_NODATA")
        # RasterPixelIsArea (1): la etiqueta senala la esquina del pixel y el dato vive en su centro
        medio = 0.0 if claves.get(1025) == 2 else 0.5
        self.x0 = x + (medio - i) * self.px
        self.y0 = y - (medio - j) * self.py
        if nd is not None:
            malos = self.a == float(str(nd.value).strip("\x00 "))
            if malos.any():
                raise SystemExit("El DEM tiene %d pixeles sin dato; rellenalos antes de seguir." % malos.sum())
        if QUITAR_REPETIDAS:
            self.a = sin_repetidas(sin_repetidas(self.a, 1), 0)
        self.nf, self.nc = self.a.shape

    def xy(self, fila, col):
        return self.x0 + col * self.px, self.y0 - fila * self.py

    def z(self, x, y):
        """Altura bilineal exacta en metros. Acepta numeros o arreglos."""
        u = np.clip((np.asarray(x, float) - self.x0) / self.px, 0, self.nc - 1 - 1e-9)
        v = np.clip((self.y0 - np.asarray(y, float)) / self.py, 0, self.nf - 1 - 1e-9)
        c, f = u.astype(int), v.astype(int)
        s, t, a = u - c, v - f, self.a
        return (a[f, c] * (1 - s) + a[f, c + 1] * s) * (1 - t) + (a[f + 1, c] * (1 - s) + a[f + 1, c + 1] * s) * t

for ruta in (GEOJSON, DEM_TIF):
    if not os.path.exists(ruta):
        raise SystemExit("No encuentro " + ruta)
dem = Dem(DEM_TIF)
a_utm = Transformer.from_crs("EPSG:4326", "EPSG:32618", always_xy=True)
OX, OY = a_utm.transform(CENTRO_LON, CENTRO_LAT)
OZ = float(dem.z(OX, OY))
print("Origen UTM 18N: %.2f, %.2f; altura base %.2f m" % (OX, OY, OZ))

def a_escena(coords):
    lon, lat = zip(*[(c[0], c[1]) for c in coords])
    x, y = a_utm.transform(lon, lat)
    return np.c_[np.asarray(x) - OX, np.asarray(y) - OY]

# ------------------------------------------------------------------ Terreno: lineas de reja con paso variable, sin grietas
def lineas(n, ini, fin, paso):
    ini, fin = max(0, ini), min(n - 1, fin)
    l = set(range(ini, fin + 1)) | set(range(ini, -1, -paso)) | set(range(fin, n, paso)) | {0, n - 1}
    return np.array(sorted(l))

ux0, uy0 = a_utm.transform(URBANO[0], URBANO[1])
ux1, uy1 = a_utm.transform(URBANO[2], URBANO[3])
COLS = lineas(dem.nc, int((ux0 - dem.x0) / dem.px), int((ux1 - dem.x0) / dem.px) + 1, PASO_LEJOS)
FILAS = lineas(dem.nf, int((dem.y0 - uy1) / dem.py), int((dem.y0 - uy0) / dem.py) + 1, PASO_LEJOS)
MX = dem.x0 + COLS * dem.px - OX                 # crece hacia el este
MY = dem.y0 - FILAS * dem.py - OY                # baja hacia el sur
MZ = dem.a[np.ix_(FILAS, COLS)] - OZ             # valores del DEM

def suelo(x, y):
    """Altura sobre los triangulos reales del terreno, para que nada quede hundido en la malla."""
    x, y = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float))
    c = np.clip(np.searchsorted(MX, x, "right") - 1, 0, len(MX) - 2)
    f = np.clip(np.searchsorted(-MY, -y, "right") - 1, 0, len(MY) - 2)
    s = np.clip((x - MX[c]) / (MX[c + 1] - MX[c]), 0, 1)
    t = np.clip((MY[f] - y) / (MY[f] - MY[f + 1]), 0, 1)
    a, b, d, e = MZ[f, c], MZ[f, c + 1], MZ[f + 1, c], MZ[f + 1, c + 1]
    # cada celda se parte por la diagonal noroeste-sureste (a-e)
    return np.where(s >= t, a + (b - a) * s + (e - b) * t, a + (e - d) * s + (d - a) * t)

# ------------------------------------------------------------------ Escena, colecciones y materiales
bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
esc.unit_settings.system = "METRIC"
NOMBRES = ["01_Terreno", "02_Calles_Y_Rio", "03_Edificios", "04_Canchas_Piscinas_Parques", "05_Cementerio", "06_Negocios_POIs"]
COL = {}
for n in NOMBRES:
    COL[n[:2]] = bpy.data.collections.new(n)
    esc.collection.children.link(COL[n[:2]])

def material(nombre, color, rug, metal=0.0, alfa=1.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rug
    p.inputs["Metallic"].default_value = metal
    p.inputs["Alpha"].default_value = alfa
    m.diffuse_color = (*color, alfa)
    return m
MAT = {n: material(n, *v) for n, v in {
    "Mat_Terreno": ((.16, .23, .08), .95), "Mat_Asfalto": ((.09, .09, .095), .88), "Mat_Rio": ((.10, .20, .19), .12), "Mat_Edificio": ((.74, .66, .52), .85),
    "Mat_Teja": ((.45, .14, .07), .8), "Mat_Cancha": ((.13, .33, .10), .9), "Mat_Piscina": ((.05, .42, .60), .08), "Mat_Parque": ((.20, .36, .13), .92),
    "Mat_Cementerio": ((.55, .53, .48), .9)}.items()}

def malla(nombre, col, verts, caras, mats, ind=None, uv=None, suave=False, extras=None):
    """Crea un objeto. uv: funcion(vertice, normal) o None para proyectar segun la cara, siempre a 1 UV = 2 m."""
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], caras)
    for m in mats:
        me.materials.append(MAT[m])
    if ind is not None:
        me.polygons.foreach_set("material_index", ind)
    if suave:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    capa = me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        n = p.normal
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index
            v = me.vertices[vi].co
            if uv is not None:
                capa.data[li].uv = uv[vi]
            elif abs(n.z) > .5:
                capa.data[li].uv = (v.x / UV_METROS, v.y / UV_METROS)
            else:                                # muros: a lo largo de la pared y hacia arriba
                l = math.hypot(n.x, n.y) or 1
                capa.data[li].uv = ((-n.y * v.x + n.x * v.y) / l / UV_METROS, v.z / UV_METROS)
    me.validate()
    o = bpy.data.objects.new(nombre, me)
    for k, v in (extras or {}).items():
        o[k] = v
    col.objects.link(o)
    return o

nf, nc = len(MY), len(MX)
gx, gy = np.meshgrid(MX, MY)
caras = []
for f in range(nf - 1):
    for c in range(nc - 1):
        a, b, d, e = f * nc + c, f * nc + c + 1, (f + 1) * nc + c, (f + 1) * nc + c + 1
        caras += [(a, e, b), (a, d, e)]
malla("Terreno_Villeta", COL["01"], np.c_[gx.ravel(), gy.ravel(), MZ.ravel()], caras, ["Mat_Terreno"], suave=True,
      extras={"fuente": "villeta_dem.tif", "altura_base_msnm": OZ, "origen_utm_x": OX, "origen_utm_y": OY, "epsg": 32618})

# ------------------------------------------------------------------ Geometria auxiliar
def limpiar(q, cerrado=False):
    r = [q[0]]
    for v in q[1:]:
        if math.dist(v, r[-1]) > .02:
            r.append(v)
    if cerrado and len(r) > 1 and math.dist(r[0], r[-1]) < .02:
        r.pop()
    return np.array(r)

def densificar(q, paso, cerrado=False):
    r = []
    n = len(q)
    for i in range(n if cerrado else n - 1):
        a, b = q[i], q[(i + 1) % n]
        k = max(1, math.ceil(math.dist(a, b) / paso))
        r += [a + (b - a) * j / k for j in range(k)]
    if not cerrado:
        r.append(q[-1])
    return np.array(r)

def area(q):
    x, y = q[:, 0], q[:, 1]
    return .5 * float(np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y))

def dentro_dem(q):
    return (q[:, 0].min() > MX[0] and q[:, 0].max() < MX[-1] and q[:, 1].min() > MY[-1] and q[:, 1].max() < MY[0])

def recortar(q):
    """Las vias que se salen del DEM se cortan en el borde: afuera no hay altura real."""
    ok = (q[:, 0] > MX[0]) & (q[:, 0] < MX[-1]) & (q[:, 1] > MY[-1]) & (q[:, 1] < MY[0])
    t, a = [], []
    for v, s in zip(q, ok):
        if s:
            a.append(v)
        elif a:
            t.append(np.array(a)); a = []
    if a:
        t.append(np.array(a))
    return [x for x in t if len(x) > 1]

def cinta(q, ancho, sobre):
    """Cinta con union a inglete. Devuelve vertices, caras y UV en metros reales."""
    n = len(q)
    d = np.diff(q, axis=0)
    l = np.hypot(d[:, 0], d[:, 1])
    d = d / l[:, None]
    nor = np.c_[-d[:, 1], d[:, 0]]
    v, uv, s = [], [], np.r_[0, np.cumsum(l)]
    for i in range(n):
        a, b = nor[max(0, i - 1)], nor[min(n - 2, i)]
        m = a + b
        k = np.hypot(*m)
        m = b if k < 1e-6 else m / k
        e = min(1.8, 1 / max(.35, float(m @ b)))
        for lado in (1, -1):
            p = q[i] + m * lado * ancho / 2 * e
            v.append(p); uv.append((lado * ancho / 2 / UV_METROS, s[i] / UV_METROS))
    v = np.array(v)
    z = np.maximum(suelo(v[:, 0], v[:, 1]), dem.z(v[:, 0] + OX, v[:, 1] + OY) - OZ)
    return np.c_[v, z + sobre], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], uv

def levantar(v, caras, sobre):
    """Si el centro o el borde de una cara queda bajo el terreno (lomos entre muestras), sube sus vertices lo justo."""
    for _ in range(6):
        falta = np.zeros(len(v))
        for q in caras:
            p = v[list(q)]
            for s in (.25, .5, .75):
                for t in (0, .5, 1):
                    c = (p[0] * (1 - s) + p[3] * s) * (1 - t) + (p[1] * (1 - s) + p[2] * s) * t if len(q) == 4 else p.mean(0)
                    h = float(suelo(c[0], c[1])[0]) + sobre * .4 - c[2]
                    if h > 0:
                        for i in q:
                            falta[i] = max(falta[i], h)
        if falta.max() < 1e-3:
            break
        v[:, 2] += falta
    return v

def poligono_suelo(q, sobre, paso=10.0):
    """Relleno subdividido y pegado al terreno."""
    bm = bmesh.new()
    b = densificar(q, paso, True)
    vs = [bm.verts.new((*p, 0)) for p in b]
    for t in tessellate_polygon([[Vector((*p, 0)) for p in b]]):
        try:
            bm.faces.new([vs[i] for i in t])
        except ValueError:
            pass
    for _ in range(5):
        largas = [e for e in bm.edges if e.calc_length() > paso * 1.5]
        if not largas:
            break
        bmesh.ops.subdivide_edges(bm, edges=largas, cuts=1)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.index_update()
    v = np.array([tuple(p.co) for p in bm.verts])
    c = []
    for f in bm.faces:
        i = [p.index for p in f.verts]
        c.append(tuple(i if area(v[i, :2]) > 0 else i[::-1]))
    bm.free()
    v[:, 2] = suelo(v[:, 0], v[:, 1]) + sobre
    return levantar(v, c, sobre), c

def anillos(g):
    if g["type"] == "Polygon":
        return [g["coordinates"][0]]
    if g["type"] == "MultiPolygon":
        return [p[0] for p in g["coordinates"]]
    return []

def orientado(coords):
    q = limpiar(a_escena(coords), True)
    return q[::-1] if len(q) > 2 and area(q) < 0 else q

def corto(t, n=48):
    return "".join(c if c.isalnum() or c in " -_.&" else "_" for c in str(t)).strip()[:n]

# ------------------------------------------------------------------ Recorrido del GeoJSON
with open(GEOJSON, encoding="utf-8") as f:
    DATOS = json.load(f)["features"]
CATEGORIA = ("amenity", "shop", "tourism")
vias = defaultdict(lambda: ([], [], [], []))      # una malla por tipo de via: menos objetos en Three.js y Unity
fuera, pois, edificios = 0, 0, 0

for ft in DATOS:
    p, g = ft.get("properties", {}), ft["geometry"]
    ide = p.get("@id", ft.get("id", ""))
    if g["type"] in ("LineString", "MultiLineString"):
        clase = p.get("highway") or p.get("waterway")
        if not clase:
            continue
        rio = "highway" not in p
        if p.get("tunnel") == "yes":
            continue                             # un tunel no se ve sobre el terreno
        ancho = ANCHO_RIO.get(clase, 5) if rio else ANCHOS.get(clase, 5.5)
        for tramo in ([g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]):
            q = limpiar(a_escena(tramo))
            if len(q) < 2:
                continue
            for r in recortar(densificar(q, PASO_VIA)):
                sobre = SOBRE_RIO if rio else SOBRE_VIA
                v, c, uv = cinta(r, ancho, sobre)
                v = levantar(v, c, sobre)
                V, F, U, I = vias[("Rio_" if rio else "Via_") + clase]
                b = len(V)
                V.extend(v); U.extend(uv); F.extend(tuple(b + i for i in q4[::-1]) for q4 in c)
                I.append({"id": ide, "nombre": p.get("name", ""), "vertice": b})
        continue

    for n_an, an in enumerate(anillos(g)):
        q = orientado(an)
        if len(q) < 3 or not dentro_dem(q):
            fuera += 1
            continue
        ex = {"osm_id": ide, "nombre": p.get("name", "")}
        et = corto(p.get("name") or ide)
        if "building" in p:
            edificios += 1
            niv = p.get("building:levels")
            sup = abs(area(q))
            estimada = niv is None
            alto = float(niv) * 3.1 if not estimada else (3.5 if sup < 60 else 4.5 if sup < 200 else 6.0)
            zs = suelo(q[:, 0], q[:, 1])
            abajo, arriba = zs.min() - 1.5, zs.max() + alto       # cimiento: 1,5 m por debajo del punto mas bajo
            n = len(q)
            v = [(*w, abajo) for w in q] + [(*w, arriba) for w in q]
            F = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
            I = [0] * n
            if n == 4 and sup < 260 and (niv is None or float(niv) <= 2):   # casa rectangular: techo a dos aguas
                k = 0 if math.dist(q[0], q[1]) >= math.dist(q[1], q[2]) else 1
                e = [n + (k + i) % 4 for i in range(4)]            # e0-e1 y e2-e3 son los lados largos
                P = [np.array(v[i]) for i in e]
                cum = min(2.6, np.linalg.norm(P[1] - P[2]) * .22)
                v += [tuple((P[3] + P[0]) / 2 + [0, 0, cum]), tuple((P[1] + P[2]) / 2 + [0, 0, cum])]
                a, b = 2 * n, 2 * n + 1
                F += [(e[0], e[1], b, a), (e[2], e[3], a, b), (e[1], e[2], b), (e[3], e[0], a)]
                I += [1, 1, 0, 0]
            else:
                for t in tessellate_polygon([[Vector((*w, 0)) for w in q]]):
                    t = tuple(t) if area(q[list(t)]) > 0 else tuple(t)[::-1]
                    F.append(tuple(i + n for i in t)); I.append(1)
            malla("Edificio_" + et, COL["03"], v, F, ["Mat_Edificio", "Mat_Teja"], I,
                  extras={**ex, "niveles": float(niv) if niv else 0.0, "altura_m": alto, "altura_estimada": int(estimada), "uso": p.get("amenity", p["building"])})
        elif p.get("landuse") == "cemetery" or p.get("amenity") == "grave_yard":
            v, F = poligono_suelo(q, SOBRE_AREA)
            malla("Cementerio_Suelo_" + et, COL["05"], v, F, ["Mat_Cementerio"], extras=ex)
            b = densificar(q, 6, True)
            n, gr = len(b), .25
            tg = np.roll(b, -1, 0) - np.roll(b, 1, 0)
            tg /= np.hypot(tg[:, 0], tg[:, 1])[:, None]
            nn = np.c_[-tg[:, 1], tg[:, 0]]                         # hacia adentro
            i_ = b + nn * gr
            ze, zi = suelo(b[:, 0], b[:, 1]), suelo(i_[:, 0], i_[:, 1])
            top = np.maximum(ze, zi) + 1.8
            V = [(*w, z - .5) for w, z in zip(b, ze)] + [(*w, z) for w, z in zip(b, top)] + [(*w, z) for w, z in zip(i_, top)] + [(*w, z - .5) for w, z in zip(i_, zi)]
            F = []
            for i in range(n):
                j = (i + 1) % n
                F += [(i, j, n + j, n + i), (n + i, n + j, 2 * n + j, 2 * n + i), (2 * n + i, 2 * n + j, 3 * n + j, 3 * n + i)]
            malla("Cementerio_Muro_" + et, COL["05"], V, F, ["Mat_Cementerio"], extras={**ex, "altura_m": 1.8})
        else:
            l = p.get("leisure")
            tipo = ("Mat_Cancha", "Cancha_") if l in ("pitch", "sports_centre", "stadium") else ("Mat_Piscina", "Piscina_") if l == "swimming_pool" or p.get("natural") == "water" else \
                ("Mat_Parque", "Parque_") if l == "park" or p.get("landuse") == "recreation_ground" else None
            if tipo:
                v, F = poligono_suelo(q, SOBRE_AREA)
                malla(tipo[1] + et, COL["04"], v, F, [tipo[0]], extras={**ex, "deporte": p.get("sport", "")})

    # ---- negocios y lugares con nombre
    cat = next((k for k in CATEGORIA if k in p), None)
    if cat and p.get("name"):
        if g["type"] == "Point":
            x, y = a_escena([g["coordinates"]])[0]
        else:
            an = anillos(g)
            if not an:
                continue
            x, y = orientado(an[0]).mean(0)
        if not (MX[0] < x < MX[-1] and MY[-1] < y < MY[0]):
            continue
        o = bpy.data.objects.new("POI_%s_%s" % (corto(p[cat], 20), corto(p["name"])), None)
        o.empty_display_type, o.empty_display_size = "PLAIN_AXES", 2
        o.location = (float(x), float(y), float(suelo(x, y)[0]) + 3)
        for k, val in {"nombre": p["name"], "categoria": cat, "tipo": p[cat], "osm_id": ide, "telefono": p.get("phone", ""), "web": p.get("website", ""), "horario": p.get("opening_hours", "")}.items():
            if val:
                o[k] = str(val)
        COL["06"].objects.link(o)
        pois += 1

for n, (V, F, U, I) in sorted(vias.items()):
    m = "Mat_Rio" if n.startswith("Rio_") else "Mat_Asfalto"
    malla(n, COL["02"], V, F, [m], uv=U, extras={"tramos": json.dumps(I, ensure_ascii=False)})

# ------------------------------------------------------------------ Conteo y exportacion
def triangulos(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons) if o.type == "MESH" else 0
print("\n%-32s %8s %10s" % ("Coleccion", "objetos", "triangulos"))
total = 0
for n in NOMBRES:
    c = COL[n[:2]]
    t = sum(triangulos(o) for o in c.objects)
    total += t
    print("%-32s %8d %10d" % (n, len(c.objects), t))
print("%-32s %8s %10d" % ("TOTAL", "", total))
print("Edificios con huella en el GeoJSON: %d; negocios con nombre: %d; poligonos fuera del DEM: %d" % (edificios, pois, fuera))

# Comprobacion: ninguna via ni rio debe quedar enterrada en el terreno
hund = tot = 0
for o in COL["02"].objects:
    for p in o.data.polygons:
        c = p.center
        tot += 1
        hund += c.z < float(suelo(c.x, c.y)[0]) - .005
print("Caras de via y rio bajo el terreno: %d de %d" % (hund, tot))

glb, fbx = os.path.join(BASE, "villeta_mapa.glb"), os.path.join(BASE, "villeta_mapa.fbx")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_yup=True, export_extras=True, export_apply=True)
bpy.ops.export_scene.fbx(filepath=fbx, use_custom_props=True, apply_scale_options="FBX_SCALE_UNITS", object_types={"MESH", "EMPTY"}, mesh_smooth_type="FACE", axis_forward="-Z", axis_up="Y")
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BASE, "villeta_mapa.blend"))
for r in (glb, fbx):
    print("Listo: %s (%.1f MB)" % (r, os.path.getsize(r) / 1e6))
