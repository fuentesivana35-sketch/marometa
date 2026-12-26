"""Tienda, ficha, carrito, visítanos, pie; movimiento reducido y sin 3D."""
import sys
from playwright.sync_api import sync_playwright
out = sys.argv[1]; base = sys.argv[2] if len(sys.argv) > 2 else "http://localhost:5317/"
ARGS = ["--disable-backgrounding-occluded-windows", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]
log = []
def abrir(b, w=1280, h=800, **k):
    pg = b.new_page(viewport={"width": w, "height": h}, **k)
    pg.on("console", lambda m: log.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: log.append("PAGEERROR " + str(e)))
    return pg
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=ARGS)
    pg = abrir(b); pg.goto(base, wait_until="networkidle"); pg.wait_for_function("window.__marometa", timeout=30000); pg.wait_for_timeout(500)
    n = [0]
    def shot(page=pg):
        n[0] += 1; page.wait_for_timeout(900); page.screenshot(path=f"{out}/s{n[0]:05d}.jpg", type="jpeg", quality=80)
    pg.click(".menu a.boton"); shot()
    pg.click('.chip[data-linea="brilla"]'); print("brilla:", pg.locator(".tarjeta").count())
    pg.select_option("#f-precio", "400"); print("brilla 201-400:", pg.locator(".tarjeta h3").all_inner_texts())
    pg.select_option("#f-precio", ""); pg.click('.chip[data-linea=""]'); pg.select_option("#f-edad", "1"); print("edad 1:", pg.locator(".tarjeta h3").all_inner_texts())
    pg.select_option("#f-edad", ""); pg.select_option("#f-orden", "menor"); print("menor:", pg.locator(".tarjeta .precio").all_inner_texts()[:4], pg.locator(".tarjeta").count())
    pg.select_option("#f-orden", "repisa")
    pg.click('.tarjeta [data-ver="robot-tamal"]'); shot(); pg.click('[data-modo="3d"]'); pg.wait_for_timeout(800); shot()
    pg.click('#dlg-ficha .boton[data-agregar]'); pg.wait_for_timeout(500); shot(); pg.keyboard.press("Escape")
    pg.click('.tarjeta [data-agregar="pelota-rolo"]'); pg.click('.tarjeta [data-agregar="pelota-rolo"]')
    pg.click("#abrir-carrito"); shot(); print("total:", pg.inner_text(".total"))
    pg.click("[data-pagar]"); shot(); pg.keyboard.press("Escape")
    pg.click("#abrir-carrito"); print("vacío:", pg.inner_text(".carrito .vacio")); pg.keyboard.press("Escape")
    pg.evaluate("document.querySelector('.regalos').scrollIntoView()"); shot()
    pg.click('.menu__liga'); pg.wait_for_timeout(4500); shot()
    pg.click("#puerta"); pg.wait_for_timeout(1500); shot()
    pg.evaluate("document.querySelector('.visita__datos').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1500); shot()
    pg.evaluate("scrollTo(0, document.body.scrollHeight)"); shot()
    pg.close()
    # movimiento reducido
    pg = abrir(b, reduced_motion="reduce"); pg.goto(base, wait_until="networkidle"); pg.wait_for_timeout(5000)
    print("cuadros fijos:", pg.locator(".cuadro").count())
    pg.screenshot(path=f"{out}/fija.jpg", type="jpeg", quality=70, full_page=False)
    alt = pg.evaluate("document.querySelector('#mundo').offsetHeight")
    pg.screenshot(path=f"{out}/fija-larga.jpg", type="jpeg", quality=70, full_page=True, clip={"x":0,"y":0,"width":1280,"height":alt})
    pg.close()
    # sin 3D
    pg = abrir(b); pg.add_init_script("const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(t, ...a) { return t.startsWith('webgl') ? null : g.call(this, t, ...a) }")
    pg.goto(base, wait_until="networkidle"); pg.wait_for_timeout(3800); shot(pg)
    pg.click("[data-voltear]"); shot(pg); print("sin3d tarjetas:", pg.locator(".tarjeta").count())
    pg.click('.tarjeta [data-ver="pelota-rolo"]'); print("botón 3d sin webgl:", pg.locator('[data-modo="3d"]').count())
    b.close()
print("\n".join(log[:20]))
