"""Sobre la versión compilada: portada en el tiempo, errores, peso, desbordes y teclado."""
from playwright.sync_api import sync_playwright
ARGS = ["--disable-backgrounding-occluded-windows", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=ARGS)
    for w, h in ((1280, 800), (390, 844), (768, 1024), (320, 640)):
        pg = b.new_page(viewport={"width": w, "height": h}); log = []; malas = []
        pg.on("console", lambda m: log.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
        pg.on("pageerror", lambda e: log.append("PAGEERROR " + str(e)))
        pg.on("response", lambda r: malas.append(r.url) if r.status >= 400 else None)
        pg.goto("http://localhost:5318/", wait_until="commit")
        if w == 1280:
            pg.wait_for_selector(".portada__e svg")
            for i, ms in enumerate((250, 800, 500, 500, 1100)):
                pg.wait_for_timeout(ms); pg.screenshot(path=f"tools/tmp/intro/s{i:05d}.jpg", type="jpeg", quality=70)
        pg.wait_for_function("window.__marometa && window.__marometa.juego", timeout=30000)
        anchos = []
        for s in (0, 4, 12.6, 15):
            pg.evaluate("s => scrollTo(0, s * document.querySelector('.escenario').clientHeight)", s); pg.wait_for_timeout(500)
            anchos.append(pg.evaluate("document.documentElement.scrollWidth"))
        pg.evaluate("document.querySelector('#visitanos').scrollIntoView()"); pg.wait_for_timeout(3500)
        pg.screenshot(path=f"tools/tmp/visita-{w}.jpg", type="jpeg", quality=70)
        print(w, "anchos", anchos, "404", malas, log[:8])
        if w == 1280:
            pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(600)
            orden = []
            for _ in range(7):
                pg.keyboard.press("Tab"); orden.append(pg.evaluate("(document.activeElement.textContent.trim() || document.activeElement.getAttribute('aria-label') || document.activeElement.tagName).slice(0,28)"))
            print("teclado:", orden)
        pg.close()
    b.close()
