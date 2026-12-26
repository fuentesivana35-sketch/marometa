"""Fotografía los juguetes 3D sin fondo para la fachada. Requiere el servidor de desarrollo en 5317."""
import base64, io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ids = ['pelota-rolo', 'camion-mudanza', 'arcos-para-armar', 'torre-pila', 'lampara-hongo', 'nube-siesta', 'faro-despierto', 'xilofono-ocho', 'boliche-seis-caidas', 'oso-siesta', 'carro-bolillo', 'robot-tamal']
destino = pathlib.Path(__file__).resolve().parent.parent / 'public/sprites'; destino.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
    pg = b.new_page(); pg.goto("http://localhost:5317/prueba.html", wait_until="networkidle")
    for i in ids:
        url = pg.evaluate("""async (id) => { const { crearVisor } = await import('/src/3d/visor.js'); const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;left:0;top:0;width:480px;height:480px'; document.body.append(c); const v = crearVisor(c, id); await new Promise(r => setTimeout(r, 250)); const u = c.toDataURL(); v.cerrar(); c.remove(); return u }""", i)
        im = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
        im.putalpha(im.getchannel('A').point(lambda a: 0 if a < 110 else a))  # fuera la sombra suave
        im.crop(im.getbbox()).save(destino / f'{i}.webp', quality=90, method=6)
    b.close()
print(len(list(destino.glob('*.webp'))), 'sprites')
