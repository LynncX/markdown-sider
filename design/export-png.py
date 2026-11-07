#!/usr/bin/env python3
"""Rasterize the markdown-sider mark to PNG without third-party dependencies.

Usage:
    python3 export-png.py                 # writes 16/48/128/256 into design/
    python3 export-png.py --apply-icon   # also replaces ../../public/icon/128.png

The geometry mirrors markdown-sider.svg. Coordinates are authored on a 128x128
canvas and scaled to the requested output size. Shapes are antialiased with
4x4 supersampling; the background outside the rounded square stays transparent.
"""

from __future__ import annotations

import argparse
import struct
import zlib
from pathlib import Path

SS = 4  # supersamples per axis


def hexrgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


PALETTES = {
    "light": {
        "bg0": hexrgb("#3D8BFA"),
        "bg1": hexrgb("#0752B8"),
        "stroke": None,
        "card": hexrgb("#FFFFFF"),
        "side": hexrgb("#E4EEFF"),
        "divider": hexrgb("#CBDEFA"),
        "dot_active": hexrgb("#0969DA"),
        "dot": hexrgb("#9CBDF2"),
        "dash_active": hexrgb("#0969DA"),
        "dash": hexrgb("#B6CDF2"),
        "heading": hexrgb("#0969DA"),
        "line": hexrgb("#C3CDD9"),
        "code_bg": hexrgb("#E7ECF2"),
        "code_fg": hexrgb("#9AA7B4"),
    },
    "dark": {
        "bg0": hexrgb("#1B2739"),
        "bg1": hexrgb("#0D1117"),
        "stroke": hexrgb("#303B4D"),
        "card": hexrgb("#161B22"),
        "side": hexrgb("#1E2A3B"),
        "divider": hexrgb("#2B3A50"),
        "dot_active": hexrgb("#4493F8"),
        "dot": hexrgb("#3B567A"),
        "dash_active": hexrgb("#4493F8"),
        "dash": hexrgb("#3B567A"),
        "heading": hexrgb("#4493F8"),
        "line": hexrgb("#39434F"),
        "code_bg": hexrgb("#21262D"),
        "code_fg": hexrgb("#4A5665"),
    },
}


class Canvas:
    def __init__(self, size: int):
        self.size = size
        self.buf = bytearray(size * size * 4)

    def _blend(self, x: int, y: int, color: tuple[float, float, float], coverage: float) -> None:
        if coverage <= 0:
            return
        i = (y * self.size + x) * 4
        old_a = self.buf[i + 3] / 255.0
        a = min(1.0, coverage)
        new_a = a + old_a * (1 - a)
        if new_a <= 0:
            return
        for c in range(3):
            old = self.buf[i + c] * old_a
            self.buf[i + c] = round((color[c] * a + old * (1 - a)) / new_a)
        self.buf[i + 3] = round(new_a * 255)

    def shape(self, inside, color, bbox, alpha: float = 1.0) -> None:
        x0, y0, x1, y1 = bbox
        x0, y0 = max(0, int(x0)), max(0, int(y0))
        x1, y1 = min(self.size, int(x1) + 1), min(self.size, int(y1) + 1)
        variable = callable(color)
        for py in range(y0, y1):
            for px in range(x0, x1):
                hits = 0
                acc = [0.0, 0.0, 0.0]
                for sy in range(SS):
                    fy = py + (sy + 0.5) / SS
                    for sx in range(SS):
                        fx = px + (sx + 0.5) / SS
                        if not inside(fx, fy):
                            continue
                        hits += 1
                        c = color(fx, fy) if variable else color
                        acc[0] += c[0]
                        acc[1] += c[1]
                        acc[2] += c[2]
                if hits:
                    self._blend(px, py, (acc[0] / hits, acc[1] / hits, acc[2] / hits), hits / (SS * SS) * alpha)

    def save(self, path: Path) -> None:
        w = h = self.size
        raw = b"".join(b"\x00" + bytes(self.buf[y * w * 4 : (y + 1) * w * 4]) for y in range(h))

        def chunk(tag: bytes, data: bytes) -> bytes:
            return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

        png = b"\x89PNG\r\n\x1a\n"
        png += chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
        png += chunk(b"IDAT", zlib.compress(raw, 9))
        png += chunk(b"IEND", b"")
        path.write_bytes(png)


def in_rr(px, py, x, y, w, h, r):
    if px < x or px > x + w or py < y or py > y + h:
        return False
    cx = min(max(px, x + r), x + w - r)
    cy = min(max(py, y + r), y + h - r)
    return (px - cx) ** 2 + (py - cy) ** 2 <= r * r


def in_rect(px, py, x, y, w, h):
    return x <= px <= x + w and y <= py <= y + h


def in_circle(px, py, cx, cy, r):
    return (px - cx) ** 2 + (py - cy) ** 2 <= r * r


def render(size: int, variant: str) -> Canvas:
    p = PALETTES[variant]
    s = size / 128.0
    c = Canvas(size)

    def sc(*values):
        return tuple(v * s for v in values)

    def rr(x, y, w, h, r):
        X, Y, W, H, R = sc(x, y, w, h, r)
        return (lambda px, py: in_rr(px, py, X, Y, W, H, R)), (X, Y, X + W, Y + H)

    def rect(x, y, w, h):
        X, Y, W, H = sc(x, y, w, h)
        return (lambda px, py: in_rect(px, py, X, Y, W, H)), (X, Y, X + W, Y + H)

    def circle(cx, cy, r):
        CX, CY, R = sc(cx, cy, r)
        return (lambda px, py: in_circle(px, py, CX, CY, R)), (CX - R, CY - R, CX + R, CY + R)

    def paint(inside_bbox, color, alpha=1.0):
        c.shape(inside_bbox[0], color, inside_bbox[1], alpha)

    if p["stroke"]:
        paint(rr(2, 2, 124, 124, 30), p["stroke"])
        bg, bbox = rr(3, 3, 122, 122, 29)
    else:
        bg, bbox = rr(2, 2, 124, 124, 30)

    def gradient(fx, fy):
        t = min(1.0, max(0.0, ((fx / size) + (fy / size)) / 2))
        return tuple(p["bg0"][i] + (p["bg1"][i] - p["bg0"][i]) * t for i in range(3))

    c.shape(bg, gradient, bbox)

    card_inside, card_bbox = rr(24, 22, 80, 84, 10)
    paint((card_inside, card_bbox), p["card"])

    side_inside, side_bbox = rect(24, 22, 27, 84)
    paint((lambda px, py: side_inside(px, py) and card_inside(px, py), side_bbox), p["side"])
    div_inside, div_bbox = rect(50, 22, 1.5, 84)
    paint((lambda px, py: div_inside(px, py) and card_inside(px, py), div_bbox), p["divider"])

    paint(circle(34, 38, 3.4), p["dot_active"])
    paint(rr(41, 36.6, 5, 3, 1.5), p["dash_active"], 0.55)
    for cy in (51, 63, 75):
        paint(circle(34, cy, 3), p["dot"])
    for y, w in ((49.7, 6), (61.7, 4.5), (73.7, 6)):
        paint(rr(41, y, w, 2.6, 1.3), p["dash"])

    paint(rr(59, 34, 34, 7, 3.5), p["heading"])
    for y, w in ((50, 36), (60, 29), (70, 36), (80, 22)):
        paint(rr(59, y, w, 4, 2), p["line"])
    paint(rr(59, 91, 36, 7, 2), p["code_bg"])
    paint(rr(61.5, 93, 13, 3, 1.5), p["code_fg"])
    return c


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply-icon", action="store_true", help="also write public/icon/128.png")
    args = ap.parse_args()

    here = Path(__file__).resolve().parent
    for size in (16, 32, 48, 128, 256):
        out = here / f"markdown-sider-{size}.png"
        render(size, "light").save(out)
        print("wrote", out.name)
    out = here / "markdown-sider-dark-128.png"
    render(128, "dark").save(out)
    print("wrote", out.name)

    if args.apply_icon:
        icon_dir = here.parent / "public" / "icon"
        icon_dir.mkdir(parents=True, exist_ok=True)
        for size in (16, 32, 48, 128):
            render(size, "light").save(icon_dir / f"{size}.png")
            print("applied", f"public/icon/{size}.png")


if __name__ == "__main__":
    main()
