#!/usr/bin/env python3
"""生成占位图标：蓝色圆底 + 白色圆环，输出 icons/icon{16,32,48,128}.png"""
import os, struct, zlib

def png(size, path):
    px = bytearray()
    c = size / 2
    r = size * 0.46
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            d = ((x - c + .5) ** 2 + (y - c + .5) ** 2) ** .5
            if d <= r:
                inner = abs(d - r * 0.55) < size * 0.08
                row += bytes([255, 255, 255, 255]) if inner else bytes([11, 87, 208, 255])
            else:
                row += bytes([0, 0, 0, 0])
        px += row

    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    data = (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr)
            + chunk(b"IDAT", zlib.compress(bytes(px))) + chunk(b"IEND", b""))
    open(path, "wb").write(data)

out = os.path.join(os.path.dirname(__file__), "..", "src", "icons")
os.makedirs(out, exist_ok=True)
for s in (16, 32, 48, 128):
    png(s, os.path.join(out, f"icon{s}.png"))
print("icons generated")
