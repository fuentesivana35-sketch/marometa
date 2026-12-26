import sys, glob
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + "/s*.jpg")); cols = int(sys.argv[3]); w = int(sys.argv[4])
im0 = Image.open(fs[0]); h = round(w * im0.height / im0.width)
c = Image.new("RGB", (cols * w, -(-len(fs) // cols) * h), "white")
for k, f in enumerate(fs):
    x, y = (k % cols) * w, (k // cols) * h
    c.paste(Image.open(f).convert("RGB").resize((w - 4, h - 4)), (x, y))
    d = ImageDraw.Draw(c); d.rectangle((x, y + h - 20, x + 44, y + h - 4), fill="black"); d.text((x + 4, y + h - 18), f[-9:-4], fill="white")
c.save(sys.argv[2], quality=88)
