"""Convierte materiales PBR reales al formato del juego (src/core/texturas-datos.js).

Uso:
    python herramientas/texturas.py CARPETA            todas las texturas de texturas.json
    python herramientas/texturas.py CARPETA cuero      solo una; las demás quedan como estaban

CARPETA tiene una subcarpeta por tipo (asfalto, cuero, tela, piedra…) con los mapas tal como los entrega
la tienda: Poly Haven, ambientCG, Quixel Megascans, 3D Scan Store, Texturing.xyz o LotPixel. Se reconocen por
el nombre: normal / nor_gl / NormalGL, rough, smooth o gloss, diff / color / albedo / basecolor, y el Mask Map
de Unity HDRP (mask: R metálico, G oclusión, B detalle, A suavidad).

Cada tipo queda en dos imágenes de 512 px que se repiten sin costura:
    n: R y G = normal (OpenGL), B = rugosidad centrada en 0,5
    a: luminancia del albedo sin sombras grandes, centrada en 0,55 (el color lo pone el juego)
Van incrustadas en el .js porque el juego se abre con doble clic y el navegador no deja leer imágenes sueltas.

Necesita Pillow y numpy. OJO con la licencia: este repositorio es público, así que aquí solo pueden subirse texturas
que permitan redistribuirse (CC0). Las compradas se convierten igual, pero el .js resultante no se publica.
"""
import base64, io, json, os, re, sys
import numpy as np
from PIL import Image, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, '..', 'src', 'core', 'texturas-datos.js')
LADO = 512
PATRONES = {
    'mascara': r'mask', 'normal': r'nor_gl|normalgl|normal_gl|_n\.|normal(?!dx)|_nrm', 'suave': r'smooth|gloss',
    'rugosidad': r'rough|_r\.', 'albedo': r'diff|color|albedo|basecolor|_d\.|_col'}


def buscar(carpeta):
    hallado = {}
    for f in sorted(os.listdir(carpeta)):
        if not re.search(r'\.(jpe?g|png|tiff?|tga)$', f, re.I) or re.search(r'normaldx|nor_dx', f, re.I):
            continue
        for clave, p in PATRONES.items():
            if clave not in hallado and re.search(p, f, re.I):
                hallado[clave] = os.path.join(carpeta, f)
                break
    return hallado


def abrir(ruta, modo, op):
    im = Image.open(ruta).convert(modo)
    if op.get('recorte'):  # [x0, y0, x1, y1] en fracciones, para esquivar una costura o un remiendo
        w, h = im.size
        x0, y0, x1, y1 = op['recorte']
        im = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
    if op.get('gira'):
        im = im.rotate(90, expand=True)
    return np.asarray(im.resize((LADO, LADO), Image.LANCZOS), dtype=np.float32) / 255


def sin_costura(a, m=64):
    """Funde el borde final con el inicial para que la textura se repita sin línea."""
    for eje in (0, 1):
        a = np.moveaxis(a, eje, 0).copy()
        k = np.linspace(0, 1, m, dtype=np.float32).reshape((m,) + (1,) * (a.ndim - 1))
        k = k * k * (3 - 2 * k)
        a[-m:] = a[-m:] * (1 - k) + a[:m][::-1] * k
        a = np.moveaxis(a, 0, eje)
    return a


def borroso(a, r):
    t = np.tile(a, (3, 3))
    im = Image.fromarray((np.clip(t, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im, dtype=np.float32)[LADO:2 * LADO, LADO:2 * LADO] / 255


def imagen(a, calidad):
    b = io.BytesIO()
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
    im.save(b, 'JPEG', quality=calidad, subsampling=0, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def convertir(carpeta, op):
    m = buscar(carpeta)
    if 'normal' not in m or 'albedo' not in m:
        raise SystemExit(f'{carpeta}: faltan mapas, solo encontré {sorted(m)}')
    n = abrir(m['normal'], 'RGB', op) * 2 - 1
    if op.get('gira'):  # al girar la imagen también giran las pendientes
        n = np.stack([-n[..., 1], n[..., 0], n[..., 2]], -1)
    if 'rugosidad' in m:
        r = abrir(m['rugosidad'], 'L', op)
    elif 'suave' in m:
        r = 1 - abrir(m['suave'], 'L', op)
    elif 'mascara' in m:
        r = 1 - abrir(m['mascara'], 'RGBA', op)[..., 3]
    else:
        r = np.full((LADO, LADO), .5, np.float32)
    c = abrir(m['albedo'], 'RGB', op) @ np.array([.3, .59, .11], np.float32)
    if op.get('recorte'):
        n, r, c = sin_costura(n), sin_costura(r), sin_costura(c)
    xy = np.clip((n[..., :2] - n[..., :2].mean((0, 1))) * op.get('fuerza', 1), -.95, .95)
    if op.get('alisa'):  # quita las ondas grandes, que se notarían al repetir
        xy = np.stack([xy[..., i] - (borroso(xy[..., i] * .5 + .5, op['alisa']) * 2 - 1) for i in (0, 1)], -1)
    r = .5 + (r - r.mean()) * op.get('rugosidad', 1.5)
    # Albedo plano: fuera las manchas de luz grandes, que se notan al repetir
    grande = borroso(c, op.get('alisa', 60))
    c = c - grande * op.get('plano', .7) + grande.mean() * op.get('plano', .7)
    c = .55 + (c - c.mean()) / max(c.std(), .01) * op.get('contraste', .1)
    return {'n': imagen(np.stack([xy[..., 0] * .5 + .5, xy[..., 1] * .5 + .5, r], -1), 84), 'a': imagen(c, 78)}


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    receta = json.load(open(os.path.join(AQUI, 'texturas.json'), encoding='utf8'))
    datos = {}
    if os.path.exists(SALIDA) and len(sys.argv) > 2:
        t = open(SALIDA, encoding='utf8').read()
        datos = json.loads(t[t.index('=') + 1:t.rindex(';')])
    for tipo in sys.argv[2:] or receta:
        datos[tipo] = convertir(os.path.join(sys.argv[1], tipo), receta.get(tipo, {}))
        print(tipo, sum(map(len, datos[tipo].values())) // 1024, 'KB')
    credito = '; '.join(f"{t}: {receta[t]['fuente']}" for t in datos if receta.get(t, {}).get('fuente'))
    with open(SALIDA, 'w', encoding='utf8', newline='\n') as f:
        f.write('/* Generado por herramientas/texturas.py. No editar a mano.\n   ' + credito + ' */\nconst TEXTURAS_PBR=')
        json.dump(datos, f, separators=(',', ':'))
        f.write(';\n')
    print('total', os.path.getsize(SALIDA) // 1024, 'KB')


if __name__ == '__main__':
    main()
