"""Captura de una página: python tools/foto.py URL salida.png [ancho] [alto] [full]"""
import sys
from playwright.sync_api import sync_playwright
url, out = sys.argv[1:3]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 1280
h = int(sys.argv[4]) if len(sys.argv) > 4 else 800
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--disable-backgrounding-occluded-windows", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": w, "height": h})
    log = []
    pg.on("console", lambda m: log.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: log.append("PAGEERROR " + str(e)))
    pg.goto(url, wait_until="networkidle"); pg.wait_for_timeout(3500)
    pg.screenshot(path=out, full_page=len(sys.argv) > 5)
    print("\n".join(log[:20]))
    b.close()
