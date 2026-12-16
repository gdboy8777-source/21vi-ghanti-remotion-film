#!/usr/bin/env python3
"""usage: contact_sheets.py frames_dir out_sheet.jpg  |  thumbs: contact_sheets.py --thumbs t1 t2 t3 out.jpg"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
def font(sz):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
if sys.argv[1] == "--thumbs":
    ims = [Image.open(p).convert("RGB") for p in sys.argv[2:5]]; out = sys.argv[5]
    W, H = 1280, 720; sheet = Image.new("RGB", (W * 3 + 80, H + 140), (24, 20, 30)); d = ImageDraw.Draw(sheet)
    labels = ["A  close-up emotion", "B  mother vs son (conflict)", "C  21 stakes / 20 buffaloes (mystery)"]
    for i, im in enumerate(ims):
        sheet.paste(im.resize((W, H)), (20 + i * (W + 20), 90)); d.text((20 + i * (W + 20), 30), labels[i] + ("   ★ RECOMMENDED" if i == 0 else ""), fill=(255, 210, 63), font=font(36))
    sheet.save(out, quality=92); sys.exit()
d, out = sys.argv[1], sys.argv[2]; files = sorted(glob.glob(os.path.join(d, "*.jpg")))
cols = 6; tw, th = 480, 270; rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * (th + 26)), (20, 16, 26)); dr = ImageDraw.Draw(sheet)
for k, f in enumerate(files):
    im = Image.open(f).convert("RGB").resize((tw, th)); x, y = (k % cols) * tw, (k // cols) * (th + 26)
    sheet.paste(im, (x, y + 26)); dr.text((x + 6, y + 3), os.path.basename(f)[:-4], fill=(255, 210, 63), font=font(18))
sheet.save(out, quality=88); print(len(files), "frames")
