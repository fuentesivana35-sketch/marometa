"""Con dedos (eventos táctiles reales): tocar un juguete lo mueve; fuera de ellos la página se desplaza."""
from playwright.sync_api import sync_playwright
ARGS = ["--disable-backgrounding-occluded-windows", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=ARGS)
    pg = b.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    pg.goto("http://localhost:5318/", wait_until="networkidle")
    pg.wait_for_function("window.__marometa && window.__marometa.juego", timeout=60000)
    pg.evaluate("scrollTo(0, 12.6 * document.querySelector('.escenario').clientHeight)"); pg.wait_for_timeout(1500)
    c = pg.context.new_cdp_session(pg)
    arriba = []
    def dedo(x, y, dy):
        c.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
        for i in range(1, 9):
            c.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y + dy * i / 8}]}); pg.wait_for_timeout(30)
        arriba.append(pg.evaluate("window.__marometa.juego.cuerpos[0]")["y"])
        c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(700)
    pos = lambda: pg.evaluate("window.__marometa.juego.cuerpos[0]")
    W = pg.evaluate("window.__marometa.juego.caja.W")
    a = pos(); y0 = pg.evaluate("scrollY")
    dedo((a["x"] / W + .5) * 390, (.5 - a["y"] / 10) * 844, -200)
    print("sobre juguete: subió con el dedo", round(arriba[0] - a["y"], 2), "| scroll", pg.evaluate("scrollY") - y0)
    y0 = pg.evaluate("scrollY"); dedo(30, 250, -150); print("fuera de juguetes: scroll", pg.evaluate("scrollY") - y0)
    pg.evaluate("scrollTo(0, 4.0 * document.querySelector('.escenario').clientHeight)"); pg.wait_for_timeout(1200)
    pg.click("#ficha [data-linea]"); pg.wait_for_timeout(1800)
    print("ver línea:", pg.inner_text("#resumen"), "| tienda arriba en", round(pg.evaluate("document.querySelector('#tienda-linea').getBoundingClientRect().top")))
    b.close()
