"""Extrae de los PDF las fotos de los 30 juguetes y las máscaras del logo.
Uso: python -X utf8 tools/extraer.py <book.pdf> <catalogo.pdf>"""
import sys, io, pathlib
import pymupdf
from PIL import Image

raiz = pathlib.Path(__file__).resolve().parent.parent
book, cat = (pymupdf.open(p) for p in sys.argv[1:3])

def pagina(doc, n):
    x = doc[n - 1].get_images(full=True)[0][0]
    return Image.open(io.BytesIO(doc.extract_image(x)["image"])).convert("RGB")

fotos = raiz / "public/juguetes"
def guardar(im, nombre):
    im.save(fotos / f"{nombre}.webp", quality=90, method=6)
    im.resize((520, round(520 * im.height / im.width)), Image.LANCZOS).save(fotos / f"{nombre}-s.webp", quality=84, method=6)

# Portadas de línea: franja entre el subtítulo y la ficha
for n, nombre in {3: "carro-bolillo", 5: "robot-tamal", 7: "lampara-hongo", 9: "camara-clic", 11: "balero-terco", 13: "oso-siesta"}.items():
    guardar(pagina(cat, n).crop((192, 660, 1968, 2170)), nombre)

# Páginas de cuatro tarjetas
cajas = [(155, 366, 1041, 1116), (1116, 366, 2001, 1116), (155, 1466, 1041, 2216), (1116, 1466, 2001, 2216)]
for n, nombres in {
    4: ["camion-mudanza", "tren-tres-paradas", "avion-medio-vuelo", "caracol-don-prisa"],
    6: ["arcos-para-armar", "torre-pila", "cubos-revueltos", "casa-casi"],
    8: ["nube-siesta", "cohete-buenas-noches", "coneja-luna", "faro-despierto"],
    10: ["xilofono-ocho", "crayones-piedra", "tambor-vecino", "ukulele-limon"],
    12: ["trompo-mareado", "yoyo-ida-y-vuelta", "boliche-seis-caidas", "pelota-rolo"],
    14: ["nubo-de-peluche", "domino-giganton", "memorama-volteado", "gato-de-madera"],
}.items():
    im = pagina(cat, n)
    for caja, nombre in zip(cajas, nombres):
        guardar(im.crop(caja), nombre)

# Logo: máscaras del book (p9 = logo horizontal, naranja + "e" índigo sobre leche)
p = pagina(book, 9).crop((160, 660, 3700, 1360))
def mascara(im, color, tol=110):
    out = Image.new("L", im.size, 255)
    out.putdata([0 if sum((a - b) ** 2 for a, b in zip(px, color)) < tol * tol else 255 for px in im.get_flattened_data()])
    return out
tmp = raiz / "tools/tmp"; tmp.mkdir(exist_ok=True)
mascara(p, (255, 90, 31)).save(tmp / "logo-letras.png")
mascara(p, (28, 31, 102)).save(tmp / "logo-e.png")
p.save(tmp / "logo-original.png")
print("listo:", len(list(fotos.glob("*-s.webp"))), "juguetes")
