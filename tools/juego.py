"""Prueba la voltereta: voltear, agarrar, lanzar, ordenar, repetir. Vigila que nada se salga."""
import sys
from playwright.sync_api import sync_playwright
out, w, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); movil = len(sys.argv) > 4
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--disable-backgrounding-occluded-windows", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": w, "height": h}, has_touch=movil, is_mobile=movil)
    log = []
    pg.on("console", lambda m: log.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: log.append("PAGEERROR " + str(e)))
    pg.goto("http://localhost:5317/", wait_until="networkidle"); pg.wait_for_function("window.__marometa && window.__marometa.juego", timeout=30000)
    pg.evaluate("scrollTo(0, 12.6 * document.querySelector('.escenario').clientHeight)"); pg.wait_for_timeout(1500)
    fuera = lambda: pg.evaluate("() => { const j = window.__marometa.juego, {W, A} = j.caja; return j.cuerpos.filter(c => Math.abs(c.x) > W/2 + .25 || Math.abs(c.y) > A + .25).map(c => c.id) }")
    shot = lambda n: pg.screenshot(path=f"{out}/s{n}.jpg", type="jpeg", quality=80)
    shot("00001")
    pg.click("#voltear"); pg.wait_for_timeout(450); shot("00002"); pg.wait_for_timeout(2600); shot("00003"); print("fuera tras voltear", fuera())
    # lanzar con violencia hacia las paredes
    for i in range(10):
        pos = pg.evaluate("i => { const j = window.__marometa.juego, {W, centroY} = j.caja, c = j.cuerpos[i % j.cuerpos.length]; return {x: (c.x / W + .5) * innerWidth, y: (.5 - (c.y - centroY) / 10) * innerHeight} }", i)
        pg.mouse.move(pos["x"], pos["y"]); pg.mouse.down()
        for k in range(1, 4):
            pg.mouse.move([-200, w + 200][i % 2] if k == 3 else w / 2, [-200, h + 200, h / 2][i % 3] if k == 3 else h / 2, steps=3)
        pg.wait_for_timeout(120); pg.mouse.up(); pg.wait_for_timeout(150)
    pg.wait_for_timeout(1500); shot("00004"); print("fuera tras lanzar", fuera())
    pg.click("#ordenar"); pg.wait_for_timeout(1600); shot("00005")
    pg.click("#voltear"); pg.wait_for_timeout(2800); shot("00006"); print("fuera tras regresar", fuera())
    y0 = pg.evaluate("scrollY"); pg.click("#seguir"); pg.wait_for_timeout(2000); shot("00007")
    print("seguir baja:", pg.evaluate("scrollY") > y0)
    pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(800); pg.click("[data-voltear]"); pg.wait_for_timeout(3600); shot("00008")
    print("\n".join(log[:20])); b.close()
