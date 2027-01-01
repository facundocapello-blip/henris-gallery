"""Arma las texturas de los marcos a partir de una foto de roble.
Uso: python herramientas/marcos.py herramientas/roble.jpg
Deja en public/images/marcos/ una tabla (simulador y muestras) y un marco de 9 partes (border-image) por color."""
import sys
import numpy as np
from PIL import Image

OUT = 'public/images/marcos/'
LADO, CARA = 1000, 80  # el marco mide 1000 px y cada varilla 80 px de ancho

src = np.asarray(Image.open(sys.argv[1]).convert('RGB'), float) / 255
alto, ancho = src.shape[:2]


def sin_corte(a, eje, n):
    """Funde el final con el principio para que se pueda repetir."""
    a = np.moveaxis(a, eje, 0)
    f = np.linspace(0, 1, n).reshape(-1, 1, 1)
    r = a[:-n].copy()
    r[:n] = a[:n] * f + a[-n:] * (1 - f)
    return np.moveaxis(r, 0, eje)


base = sin_corte(sin_corte(src, 1, 200), 0, 100)
# Saca diferencias de luz grandes y se queda con la veta
gris = base @ [0.3, 0.59, 0.11]
veta = gris / gris.mean()

COLORES = {
    'madera': np.clip(base / base.mean((0, 1)) * np.array([189, 147, 101]) / 255, 0, 1) ** 1.06,
    'negro': np.clip((0.105 + (veta - 1) * 0.13)[..., None] * np.array([1.03, 1, 0.96]), 0, 1),
    'blanco': np.clip((0.925 + (veta - 1) * 0.10)[..., None] * np.array([1, 0.995, 0.98]), 0, 1),
}


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def marco(tex, nombre):
    img = np.zeros((LADO, LADO, 4))
    y, x = np.mgrid[0:LADO, 0:LADO]
    d = np.stack([y, LADO - 1 - x, LADO - 1 - y, x])  # distancia a arriba, derecha, abajo, izquierda
    lado = d.argmin(0)
    t = d.min(0) / CARA
    dos = np.sort(d, 0)
    inglete = (dos[1] - dos[0]) / 1.414
    luz = {'madera': (1.07, .88, .80, 1.0), 'negro': (1.35, .9, .78, 1.15), 'blanco': (1.0, .93, .885, .975)}[nombre]
    filo = {'madera': .30, 'negro': .16, 'blanco': .07}[nombre]
    for s in range(4):
        m = (lado == s) & (t < 1)
        largo = x if s in (0, 2) else y
        v = (d[s] * 1.7 + 170 * s + 90).astype(int) % tex.shape[0]
        u = (largo * 1.15 + 260 * s).astype(int) % tex.shape[1]
        c = tex[v, u][m] * luz[s]
        q = t[m]
        afuera, adentro = 1 - suave(0, .10, q), suave(.90, 1, q)
        clara = s in (0, 3)  # la luz viene de arriba a la izquierda
        brillo = (afuera if clara else adentro) * filo
        sombra = (adentro if clara else afuera) * .38
        c = c * (1 - sombra[:, None]) + brillo[:, None] * (1 - c * .6)
        c *= (1 + .05 * np.cos((q - .35) * 3.1))[:, None]  # cara apenas curva
        c *= (1 - .42 * np.exp(-(inglete[m] / .9) ** 2))[:, None]
        img[m, :3] = np.clip(c, 0, 1)
        img[m, 3] = 1
    Image.fromarray((img * 255).round().astype('uint8')).save(f'{OUT}marco-{nombre}.webp', quality=88, method=6)


for nombre, tex in COLORES.items():
    h = tex.shape[1] // 2
    Image.fromarray((tex[:h] * 255).round().astype('uint8')).resize((1024, 512), Image.LANCZOS).save(
        f'{OUT}tabla-{nombre}.webp', quality=86, method=6)
    marco(tex, nombre)
