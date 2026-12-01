#!/usr/bin/env python3
"""SVG -> PNG with headless Chrome, for the downloadable copy of a report figure (stdlib only).

    python3 svg_to_png.py method.svg [method.png] [--scale 2]

The size comes from the SVG's width/height in px or, failing that, its viewBox; --scale enlarges it (the vector is drawn
larger, so text stays sharp). White background. Without google-chrome / chromium, give the SVG figure "download": true instead.
"""
import base64
import pathlib
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
import zlib

PAD = 200  # headless Chrome paints a viewport shorter than --window-size (87 px in 2026-12): draw in a taller window, crop the PNG


def size(svg_text):
    """(width, height) in px: width/height attributes when both are plain numbers or px, else the viewBox."""
    root = ET.fromstring(svg_text)
    px = lambda v: float(v[:-2] if v.endswith("px") else v) if v and re.fullmatch(r"[\d.]+(px)?", v.strip()) else None
    w, h = px(root.get("width")), px(root.get("height"))
    if not (w and h):
        vb = [float(x) for x in re.split(r"[\s,]+", (root.get("viewBox") or "").strip()) if x]
        if len(vb) != 4:
            sys.exit("SVG 에 width/height(px) 도 viewBox 도 없습니다")
        w, h = vb[2], vb[3]
    return round(w), round(h)


def crop_rows(png, height):
    """Keep the top `height` rows of an 8-bit, non-interlaced PNG. A row's filter only looks at the rows above it,
    so dropping rows from the bottom needs no re-filtering."""
    pos, head, idat = 8, [], b""
    while pos < len(png):
        n = struct.unpack(">I", png[pos:pos + 4])[0]
        typ, data = png[pos + 4:pos + 8], png[pos + 8:pos + 8 + n]
        pos += 12 + n
        if typ == b"IDAT":
            idat += data
        elif typ not in (b"IHDR", b"IEND") and not idat:
            head.append((typ, data))  # ancillary chunks before the image data (sRGB, gAMA, pHYs ...)
    w, _, depth, ctype, comp, filt, lace = struct.unpack(">IIBBBBB", png[16:29])
    if depth != 8 or lace or ctype not in (0, 2, 4, 6):
        sys.exit(f"PNG 형식을 자를 수 없습니다 (bit depth {depth}, color type {ctype}, interlace {lace})")
    row = 1 + w * {0: 1, 2: 3, 4: 2, 6: 4}[ctype]
    raw = zlib.decompress(idat)[:height * row]
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    return (png[:8] + chunk(b"IHDR", struct.pack(">IIBBBBB", w, height, depth, ctype, comp, filt, lace))
            + b"".join(chunk(t, d) for t, d in head) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def main(argv):
    scale = float(argv[argv.index("--scale") + 1]) if "--scale" in argv else 2.0
    args = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] != "--scale")]
    if not args:
        sys.exit(__doc__)
    svg = pathlib.Path(args[0]).resolve()
    out = pathlib.Path(args[1] if len(args) > 1 else svg.with_suffix(".png")).resolve()
    chrome = next((c for c in ("google-chrome", "chromium", "chromium-browser") if shutil.which(c)), None)
    if not chrome:
        sys.exit("google-chrome 또는 chromium 이 필요합니다 (없으면 SVG 그림에 \"download\": true)")
    data = svg.read_bytes()
    w, h = (round(v * scale) for v in size(data.decode("utf-8")))
    with tempfile.TemporaryDirectory() as tmp:
        page, shot = pathlib.Path(tmp) / "page.html", pathlib.Path(tmp) / "shot.png"
        src = "data:image/svg+xml;base64," + base64.b64encode(data).decode()  # a file:// image from a temp page may be blocked
        page.write_text(f'<!doctype html><body style="margin:0;background:#fff"><img src="{src}" width="{w}" height="{h}" '
                        f'style="display:block"></body>', encoding="utf-8")
        subprocess.run([chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={tmp}/profile",
                        f"--window-size={w},{h + PAD}", "--default-background-color=FFFFFFFF", "--virtual-time-budget=3000",
                        f"--screenshot={shot}", page.as_uri()], check=True, capture_output=True, timeout=120)
        out.write_bytes(crop_rows(shot.read_bytes(), h))
    print(f"{out} ({w} x {h} px)")


if __name__ == "__main__":
    main(sys.argv[1:])
