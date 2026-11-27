import struct, zlib, math, os

def make_png(w, h, pixels):
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        row_start = y * w * 4
        raw.extend(pixels[row_start:row_start + w * 4])
    compressed = zlib.compress(bytes(raw), 9)
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", compressed) + chunk(b"IEND", b"")

def render_hex_emblem(size, c1, c2, c3):
    pixels = bytearray(size * size * 4)
    cx = (size - 1) / 2.0
    cy = (size - 1) / 2.0
    radius = size * 0.44
    inner_r = size * 0.24
    aa = 1.3
    for y in range(size):
        for x in range(size):
            px, py = abs(x - cx), abs(y - cy)
            # Regular Hexagon SDF
            d_hex = max(px * 0.866025 + py * 0.5, py) - radius
            alpha = max(0.0, min(1.0, 0.5 - d_hex / aa))
            if alpha > 0.001:
                t = max(0.0, min(1.0, (x + y) / (2.0 * size)))
                if t < 0.5:
                    u = t * 2.0
                    r = int(c1[0] * (1 - u) + c2[0] * u)
                    g = int(c1[1] * (1 - u) + c2[1] * u)
                    b = int(c1[2] * (1 - u) + c2[2] * u)
                else:
                    u = (t - 0.5) * 2.0
                    r = int(c2[0] * (1 - u) + c3[0] * u)
                    g = int(c2[1] * (1 - u) + c3[1] * u)
                    b = int(c2[2] * (1 - u) + c3[2] * u)

                # Crisp white inner stylized 'G' ring arc
                dist_c = math.hypot(x - cx, y - cy)
                ang = math.atan2(y - cy, x - cx)
                in_ring = abs(dist_c - inner_r) < size * 0.055 and not (-0.55 < ang < 0.18)
                in_bar = (abs(y - cy - size * 0.02) < size * 0.048) and (0 <= (x - cx) <= inner_r + size * 0.04)
                if in_ring or in_bar:
                    r, g, b = 255, 255, 255

                idx = (y * size + x) * 4
                pixels[idx] = r; pixels[idx+1] = g; pixels[idx+2] = b; pixels[idx+3] = int(alpha * 255)
    return make_png(size, size, pixels)

def save_ico(path, c1, c2, c3):
    sizes = [256, 64, 48, 32, 16]
    pngs = [render_hex_emblem(s, c1, c2, c3) for s in sizes]
    header = struct.pack("<HHH", 0, 1, len(sizes))
    offset = 6 + 16 * len(sizes)
    entries, blobs = bytearray(), bytearray()
    for s, p in zip(sizes, pngs):
        w_byte = 0 if s == 256 else s
        entries.extend(struct.pack("<BBBBHHII", w_byte, w_byte, 0, 0, 1, 32, len(p), offset))
        blobs.extend(p)
        offset += len(p)
    with open(path, "wb") as f:
        f.write(header + entries + blobs)

web_dir = r"C:\Users\Orhan Emre KILINÇ\.gemini\antigravity\scratch\GekkyBlox\src\WebAssets"
save_ico(os.path.join(web_dir, "game.ico"), (16, 185, 129), (6, 182, 212), (139, 92, 246))
save_ico(os.path.join(web_dir, "studio.ico"), (6, 182, 212), (59, 130, 246), (139, 92, 246))
print("Original Gekky Blox Hexagonal Icons Generated!")
