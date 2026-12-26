"""Recorre la película y captura posiciones. python tools/recorrido.py salida_dir ancho alto s1,s2,... [movil]"""
import sys
from playwright.sync_api import sync_playwright
out, w, h, lista = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), [float(x) for x in sys.argv[4].split(",")]
movil = len(sys.argv) > 5
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--disable-backgrounding-occluded-windows", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": w, "height": h}, has_touch=movil, is_mobile=movil)
    log = []
    pg.on("console", lambda m: log.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: log.append("PAGEERROR " + str(e)))
    pg.goto("http://localhost:5317/", wait_until="networkidle")
    pg.wait_for_function("window.__marometa && window.__marometa.juego", timeout=30000)
    pg.wait_for_timeout(3600)
    for s in lista:
        pg.evaluate("s => scrollTo(0, s * document.querySelector('.escenario').clientHeight)", s)
        pg.wait_for_timeout(1300)
        pg.screenshot(path=f"{out}/s{int(round(s*100)):05d}.jpg", quality=80, type="jpeg")
    fps = pg.evaluate("() => new Promise(r => { let n=0, t=performance.now(); const f=()=>{ n++; performance.now()-t<2000 ? requestAnimationFrame(f) : r(n/2) }; scrollTo(0, 7*innerHeight); requestAnimationFrame(f) })")
    print("fps cadena:", fps, "nivel", pg.evaluate("window.__marometa.nivel"))
    print("\n".join(log[:20]))
    b.close()
