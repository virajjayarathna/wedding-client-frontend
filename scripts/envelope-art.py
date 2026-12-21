"""Renders the artwork of template 1's opening (public/templates/envelope).

Everything is procedural: lace, wax and flowers are modelled as height fields
or surfaces and lit from the top of the screen, so nothing here is a stock
photo and every piece can be re-rendered at another size.

    pip install numpy numba pillow
    python scripts/envelope-art.py [lace seal marble roses petals letter-roses] [--out DIR]

The marble and the seal are neutral greys meant for `hard-light` blending over
a theme colour (mid grey = the colour itself). Lace and flowers are full colour.
"""

import math
import sys
from pathlib import Path

import numpy as np
from numba import njit, prange
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public" / "templates" / "envelope"

# ── Shared tools ─────────────────────────────────────────────────────────────


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blur(a, radius):
    """Gaussian blur of a float field of any range (three box passes)."""
    r = max(1, int(round(radius * 0.94)))
    out = a.astype(np.float64)
    for _ in range(3):
        for axis in (0, 1):
            pad = [(0, 0)] * out.ndim
            pad[axis] = (r + 1, r)
            c = np.cumsum(np.pad(out, pad, mode="edge"), axis=axis)
            n = c.shape[axis]
            hi = np.take(c, range(2 * r + 1, n), axis=axis)
            lo = np.take(c, range(0, n - 2 * r - 1), axis=axis)
            out = (hi - lo) / (2 * r + 1)
    return out


@njit(cache=True)
def _edt1(f, d, v, z):
    n = len(f)
    k = 0
    v[0] = 0
    z[0] = -1e20
    z[1] = 1e20
    for q in range(1, n):
        s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
        while s <= z[k]:
            k -= 1
            s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
        k += 1
        v[k] = q
        z[k] = s
        z[k + 1] = 1e20
    k = 0
    for q in range(n):
        while z[k + 1] < q:
            k += 1
        d[q] = (q - v[k]) ** 2 + f[v[k]]


@njit(parallel=True, cache=True)
def _edt(g):
    h, w = g.shape
    out = g.copy()
    for x in prange(w):
        d = np.empty(h)
        _edt1(out[:, x].copy(), d, np.zeros(h, np.int64), np.empty(h + 1))
        out[:, x] = d
    for y in prange(h):
        d = np.empty(w)
        _edt1(out[y].copy(), d, np.zeros(w, np.int64), np.empty(w + 1))
        out[y] = d
    return np.sqrt(out)


def inside_distance(mask):
    """Distance to the edge, for pixels inside the mask."""
    return _edt(np.where(mask > 0.5, 1e12, 0.0))


def noise(h, w, cell, rng, octaves=4, gain=0.5):
    total = np.zeros((h, w))
    amp, norm = 1.0, 0.0
    for o in range(octaves):
        c = max(cell / 2**o, 1)
        gh, gw = int(h / c) + 3, int(w / c) + 3
        g = Image.fromarray(rng.random((gh, gw)).astype(np.float32))
        big = g.resize((int(gw * c), int(gh * c)), Image.BICUBIC)
        total += np.asarray(big)[:h, :w] * amp
        norm += amp
        amp *= gain
    return total / norm


@njit(parallel=True, cache=True)
def height_shadow(height, lx, ly, slope, steps):
    """How much light reaches each point of a height field from direction (lx, ly)."""
    h, w = height.shape
    out = np.ones((h, w))
    for y in prange(h):
        for x in range(w):
            z = height[y, x]
            worst = 0.0
            for s in range(1, steps):
                px, py = int(x + lx * s), int(y + ly * s)
                if px < 0 or py < 0 or px >= w or py >= h:
                    break
                over = (height[py, px] - (z + slope * s)) / (1.0 + 0.25 * s)
                if over > worst:
                    worst = over
            out[y, x] = 1.0 - min(1.0, worst)
    return out


def normals(height):
    gy, gx = np.gradient(height)
    n = np.dstack([-gx, -gy, np.ones_like(height)])
    return n / np.linalg.norm(n, axis=2, keepdims=True)


def save(name, rgba, size=None, quality=82):
    OUT.mkdir(parents=True, exist_ok=True)
    img = Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8))
    if size:
        img = img.resize(size, Image.LANCZOS)
    path = OUT / f"{name}.webp"
    img.save(path, quality=quality, method=6, alpha_quality=60)
    print(f"{path.name}: {img.size[0]}x{img.size[1]}, {path.stat().st_size // 1024} kB")


# ── Lace: the left-hand gate ─────────────────────────────────────────────────

# The whole envelope is 1280 x 900; the gate is its left half.
LACE_W, LACE_H, SS = 640, 900, 3


class Cloth:
    """Thread layers drawn on separate masks, then stacked into one height field."""

    def __init__(self, w, h, s):
        self.w, self.h, self.s = w * s, h * s, s
        self.layers = {k: Image.new("L", (self.w, self.h), 0) for k in ("net", "fill", "fine", "cord")}
        self.pens = {k: ImageDraw.Draw(v) for k, v in self.layers.items()}

    def line(self, layer, pts, width):
        s = self.s
        pts = [(x * s, y * s) for x, y in pts]
        pen, r = self.pens[layer], width * s / 2
        pen.line(pts, fill=255, width=max(1, int(round(width * s))), joint="curve")
        for x, y in (pts[0], pts[-1]):
            pen.ellipse((x - r, y - r, x + r, y + r), fill=255)

    def area(self, layer, pts, value=255):
        self.pens[layer].polygon([(x * self.s, y * self.s) for x, y in pts], fill=value)

    def ring(self, layer, x, y, r, width):
        self.line(layer, [(x + r * math.cos(a), y + r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 30)], width)

    def dot(self, layer, x, y, r, value=255):
        s = self.s
        self.pens[layer].ellipse(((x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s), fill=value)


def petal_shape(cx, cy, angle, length, width, notch=0.0, start=0.16, n=40):
    """A rounded petal pointing along `angle` from the flower's centre."""
    pts = []
    for t in np.linspace(0, 1, n):
        a = t * 2 * math.pi
        along = start + (1 - start) * (0.5 - 0.5 * math.cos(a))
        across = math.sin(a) * (0.42 + 0.58 * along) * 0.5
        along -= notch * math.exp(-((t - 0.5) / 0.05) ** 2)
        x, y = along * length, across * width
        pts.append((cx + x * math.cos(angle) - y * math.sin(angle), cy + x * math.sin(angle) + y * math.cos(angle)))
    return pts


def flower(c, x, y, r, petals, turn=0.0, layers=2):
    if layers > 1:
        for i in range(petals):
            a = turn + (i + 0.5) * 2 * math.pi / petals
            p = petal_shape(x, y, a, r * 1.02, r * 0.72)
            c.area("net", p, 0)
            c.area("fill", p, 110)
            c.line("cord", p, 3.6)
    for i in range(petals):
        a = turn + i * 2 * math.pi / petals
        p = petal_shape(x, y, a, r, r * 0.86, notch=0.07)
        for k in ("net", "fill", "fine", "cord"):
            c.area(k, p, 0)
        c.area("fill", p, 175)
        c.line("cord", p, 4.6)
        for k in (-0.2, 0.0, 0.2):
            c.line("fine", [(x + r * t * math.cos(a + k * t), y + r * t * math.sin(a + k * t)) for t in np.linspace(0.3, 0.8 - abs(k), 8)], 2.2)
    for k in ("fill", "fine", "cord"):
        c.dot(k, x, y, r * 0.22, 0)
    c.dot("fill", x, y, r * 0.2, 190)
    c.ring("cord", x, y, r * 0.2, 3.8)
    for i in range(7):
        a = i * 2 * math.pi / 7
        c.dot("cord", x + r * 0.1 * math.cos(a), y + r * 0.1 * math.sin(a), 2.3)
    c.dot("cord", x, y, 2.6)


def leaf(c, x, y, angle, length, width):
    tip = (x + length * math.cos(angle), y + length * math.sin(angle))
    nx, ny = -math.sin(angle), math.cos(angle)
    side = lambda k: [
        (x + (tip[0] - x) * t + nx * k * width * math.sin(math.pi * t**0.8), y + (tip[1] - y) * t + ny * k * width * math.sin(math.pi * t**0.8))
        for t in np.linspace(0, 1, 18)
    ]
    outline = side(0.5) + side(-0.5)[::-1]
    for k in ("net", "fill", "fine"):
        c.area(k, outline, 0)
    c.area("fill", outline, 165)
    c.line("cord", outline + outline[:1], 3.6)
    c.line("fine", [(x, y), tip], 2.4)


def scroll(c, pts, width=4.2, leaves=0):
    """A smooth vine through the points, with little leaves down its sides."""
    p = [np.array(q, float) for q in pts]
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    path = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, 16, endpoint=False):
            path.append(
                tuple(0.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t**2 + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t**3))
            )
    path.append(tuple(p[-2]))
    c.line("cord", path, width)
    for i in range(leaves):
        j = int((i + 0.7) / leaves * (len(path) - 2))
        (x0, y0), (x1, y1) = path[j], path[j + 1]
        a = math.atan2(y1 - y0, x1 - x0) + (0.95 if i % 2 else -0.95)
        leaf(c, x0, y0, a, 30, 13)


def edge_path():
    """The gate's free edge: from the top of the envelope down to the seal, then
    on under the pocket. (x, y) and the outward normal, evenly spaced."""
    p = [np.array(q, float) for q in ((118, -30), (196, 92), (322, 196), (440, 318), (566, 474))]
    pts = []
    for t in np.linspace(0, 1, 400):
        q = p
        while len(q) > 1:
            q = [a + (b - a) * t for a, b in zip(q, q[1:])]
        pts.append(q[0])
    pts = np.array(pts)
    seg = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    even = np.linspace(0, seg[-1], 800)
    x, y = np.interp(even, seg, pts[:, 0]), np.interp(even, seg, pts[:, 1])
    tx, ty = np.gradient(x), np.gradient(y)
    n = np.hypot(tx, ty)
    return x, y, ty / n, -tx / n, seg[-1]


def lace():
    rng = np.random.default_rng(7)
    c = Cloth(LACE_W, LACE_H, SS)
    ex, ey, nx, ny, length = edge_path()
    scallops = 8
    phase = np.linspace(0, scallops, len(ex))
    bump = np.abs(np.sin(math.pi * phase)) ** 0.62
    at = lambda i, d: (ex[i] + nx[i] * d, ey[i] + ny[i] * d)
    rim = [at(i, 30 * bump[i] - 4) for i in range(len(ex))]
    region = [(-20, -40)] + rim + [(566, 520), (-20, 1180)]

    # Ground: a fine hexagonal net.
    cell = 17
    for row in range(-1, int(LACE_H / (cell * 0.86)) + 2):
        for col in range(-1, int(LACE_W / cell) + 2):
            x, y = (col + 0.5 * (row % 2)) * cell, row * cell * 0.86
            c.ring("net", x, y, cell * 0.52, 2.2)

    # Vines first, flowers over them.
    scroll(c, [(8, 232), (70, 262), (150, 236), (206, 250), (262, 318)], leaves=7)
    scroll(c, [(120, 60), (92, 130), (118, 196), (182, 214)], leaves=5)
    scroll(c, [(190, 452), (262, 470), (330, 440), (392, 470), (440, 520)], leaves=7)
    scroll(c, [(6, 640), (60, 600), (130, 620), (196, 580), (270, 590), (340, 560)], leaves=9)
    scroll(c, [(150, 700), (190, 660), (250, 650), (270, 690), (236, 716), (214, 692)], leaves=4)
    scroll(c, [(20, 840), (70, 800), (140, 790), (176, 742)], leaves=6)
    scroll(c, [(300, 372), (330, 420), (388, 424), (420, 390)], leaves=3)
    scroll(c, [(196, 330), (250, 352), (300, 340), (330, 372)], leaves=4)
    scroll(c, [(206, 420), (250, 408), (300, 424)], leaves=3)
    scroll(c, [(16, 560), (70, 536), (132, 552), (190, 528)], leaves=5)
    scroll(c, [(340, 600), (390, 570), (440, 560), (486, 520)], leaves=5)
    for x, y, a, ln in ((206, 300, -0.5, 58), (214, 372, 0.15, 64), (196, 478, 0.75, 70), (120, 300, -1.2, 62), (30, 300, -1.9, 54), (120, 522, 1.1, 60), (36, 508, 2.0, 56),
                        (70, 60, -0.3, 52), (84, 168, 0.8, 58), (28, 192, 1.4, 52), (318, 520, -0.7, 58), (222, 600, 2.4, 54), (300, 612, 0.9, 56), (124, 668, -0.6, 58), (134, 760, 0.6, 56)):
        leaf(c, x, y, a, ln, ln * 0.42)
    flower(c, 96, 402, 112, 6, turn=0.2)
    flower(c, 352, 386, 30, 5, turn=0.4, layers=1)
    flower(c, 252, 478, 30, 5, turn=0.1, layers=1)
    flower(c, 152, 92, 30, 5, turn=0.1, layers=1)
    flower(c, 40, 112, 64, 5, turn=0.5)
    flower(c, 268, 556, 56, 5, turn=0.1)
    flower(c, 64, 716, 72, 6, turn=0.0)
    flower(c, 168, 196, 34, 5, turn=0.9, layers=1)
    flower(c, 398, 500, 36, 5, turn=0.4, layers=1)
    flower(c, 190, 800, 40, 5, turn=0.4, layers=1)

    # Fans hanging from the edge, one under every second scallop.
    for k in range(0, scallops):
        i = int((k + 0.5) / scallops * (len(ex) - 1))
        big = k % 2 == 1
        r = 74 if big else 40
        cx, cy = at(i, -r * 0.62 - 10)
        facing = math.atan2(ny[i], nx[i])
        disc = [(cx + r * math.cos(a), cy + r * math.sin(a)) for a in np.linspace(facing - 2.0, facing + 2.0, 40)]
        for lay in ("net", "fill", "fine", "cord"):
            c.area(lay, disc, 0)
        c.area("fill", disc, 70)
        rings = (0.32, 0.52, 0.94) if big else (0.4, 0.94)
        for f in rings:
            c.line("cord", [(cx + r * f * math.cos(a), cy + r * f * math.sin(a)) for a in np.linspace(facing - 2.0, facing + 2.0, 50)], 4.2 if f > 0.9 else 3.2)
        spokes = 13 if big else 8
        for a in np.linspace(facing - 1.9, facing + 1.9, spokes):
            c.line("cord", [(cx + r * f * math.cos(a), cy + r * f * math.sin(a)) for f in (0.52 if big else 0.4, 0.92)], 2.6)
            c.dot("cord", cx + r * 0.75 * math.cos(a), cy + r * 0.75 * math.sin(a), 3.6 if big else 2.4)
        c.dot("fill", cx, cy, r * 0.3, 190)
        c.ring("cord", cx, cy, r * 0.17, 3)
        c.dot("cord", cx, cy, 3)

    # The border: a solid band with eyelets, an outer cord and picots.
    for d in (-12, -1):
        c.line("fill", [at(i, 30 * bump[i] + d) for i in range(len(ex))], 11)
    c.line("cord", [at(i, 30 * bump[i] - 20) for i in range(len(ex))], 3.4)
    c.line("cord", rim, 5.2)
    beads = int(length / 11)
    for k in range(beads):
        i = int((k + 0.5) / beads * (len(ex) - 1))
        x, y = at(i, 30 * bump[i] - 12)
        c.dot("fill", x, y, 3.2, 0)
        c.ring("fine", x, y, 4.4, 1.8)
    picots = int(length / 8.5)
    for k in range(picots):
        i = int((k + 0.5) / picots * (len(ex) - 1))
        c.ring("cord", *at(i, 30 * bump[i] + 1.5), 3.6, 2.6)

    # The cut edge that tucks under the pocket.
    c.line("cord", [(566, 516), (-20, 1176)], 6)

    # A braid along the fold, where the gate hangs.
    c.area("fill", [(0, 0), (11, 0), (11, LACE_H), (0, LACE_H)], 190)
    c.line("cord", [(13, -5), (13, LACE_H + 5)], 4)
    for y in range(-4, LACE_H + 12, 11):
        c.line("cord", [(1, y), (11, y + 8)], 3)

    clip = Image.new("L", (c.w, c.h), 0)
    pen = ImageDraw.Draw(clip)
    pen.polygon([(x * SS, y * SS) for x, y in region], fill=255)
    pen.line([(x * SS, y * SS) for x, y in rim], fill=255, width=14 * SS, joint="curve")
    clip = np.asarray(clip) > 127

    h, w = c.h, c.w
    yy, xx = np.mgrid[0:h, 0:w] / SS
    L = {k: np.asarray(v, float) / 255 for k, v in c.layers.items()}
    half = {"net": 1.0, "fine": 1.2, "cord": 2.4}
    lift = {"net": 0.4, "fine": 2.6, "cord": 3.0}
    height = np.full((h, w), -6.0)
    cover = np.zeros((h, w), bool)
    for k in ("net", "fine", "cord"):
        m = L[k] > 0.5
        d = np.minimum(inside_distance(m) / SS, half[k]) / half[k]
        z = lift[k] + half[k] * 1.5 * np.sqrt(np.clip(1 - (1 - d) ** 2, 0, 1))
        height = np.where(m, np.maximum(height, z), height)
        cover |= m
    # Cloth stitch: an over-under weave, tighter where the fill is solid.
    weave = np.sin((xx + yy) * 2.1) * np.sin((xx - yy) * 2.1)
    solid = L["fill"]
    body = (solid > 0.12) & (weave > 0.95 - 2.6 * solid)
    height = np.where(body, np.maximum(height, 1.0 + 0.7 * solid + 0.75 * weave), height)
    cover |= body
    cover &= clip
    # Spun thread: fine twist and fuzz.
    twist = np.sin((xx * 0.9 + yy * 1.25) * 3.4) * 0.22
    height += np.where(cover, twist + (noise(h, w, 5 * SS, rng, 3) - 0.5) * 1.1, 0)
    height = np.where(cover, height, -6.0)

    height = blur(height, 1.3)
    n = normals(height * SS * 0.62)
    light = np.array([-0.28, -0.72, 0.8])
    light /= np.linalg.norm(light)
    diffuse = np.clip(n @ light, 0, 1)
    shade = height_shadow(height * SS, light[0] / 0.77, light[1] / 0.77, 0.75, 34)
    cavity = np.clip(0.5 + (height - blur(height, 5 * SS)) * 0.10, 0, 1)
    lum = 0.42 + 0.32 * cavity + (0.50 * diffuse) * (0.4 + 0.6 * shade)
    lum = np.clip(lum, 0, 1.06)
    warm = np.dstack([1.0 - 0.10 * (1 - lum), 0.978 - 0.16 * (1 - lum), 0.94 - 0.26 * (1 - lum)])
    rgb = np.clip(warm * lum[..., None] * 1.02, 0, 1)
    # Fill the holes' colour with nearby thread so edges don't fringe dark.
    a = blur(cover.astype(float), 0.9)
    wgt = blur(cover.astype(float), 6)[..., None] + 1e-4
    bleed = blur(rgb * cover[..., None], 6) / wgt
    rgb = np.where(cover[..., None], rgb, bleed)
    save("lace", np.dstack([rgb, a]), (LACE_W, LACE_H), 66)


# ── The wax seal ─────────────────────────────────────────────────────────────


def seal():
    rng = np.random.default_rng(11)
    S = 1080
    yy, xx = (np.mgrid[0:S, 0:S] - S / 2 + 0.5) / (S / 2)
    r, a = np.hypot(xx, yy), np.arctan2(yy, xx)
    # Poured outline: a lazy, lopsided wobble.
    wob = 0.885 + 0.034 * np.sin(3 * a + 0.6) + 0.022 * np.sin(5 * a + 2.1) + 0.014 * np.sin(8 * a + 4.0) + 0.006 * np.sin(13 * a)
    d = (wob - r) / wob
    inside = d > 0
    pool = np.sqrt(np.clip(1 - (1 - np.clip(d / 0.17, 0, 1)) ** 2, 0, 1)) * 0.135
    disc_r = 0.655 + 0.006 * np.sin(2 * a + 1)
    # The stamp pushed wax outwards: a plump rim, then a flat well.
    rim = np.exp(-(((r - disc_r - 0.085) / 0.07) ** 2)) * 0.05
    well = smooth(disc_r + 0.028, disc_r - 0.02, r)
    height = (pool + rim) * (1 - well) + well * 0.088

    art = Image.new("L", (S, S), 0)
    pen = ImageDraw.Draw(art)
    P = lambda x, y: ((x + 1) * S / 2, (y + 1) * S / 2)
    # A ring of beads.
    for k in range(64):
        t = k / 64 * 2 * math.pi
        x, y = P(0.595 * math.cos(t), 0.595 * math.sin(t))
        pen.ellipse((x - 7, y - 7, x + 7, y + 7), fill=255)

    # Two rose sprigs curving up either side of the letters.
    def blade(x, y, ang, ln, wd, v=255):
        pts = []
        for s in (1, -1):
            row = [(t, s * wd * math.sin(math.pi * t**0.75)) for t in np.linspace(0, 1, 14)]
            pts += row if s == 1 else row[::-1]
        pen.polygon([P(x + (u * ln) * math.cos(ang) - w * math.sin(ang), y + (u * ln) * math.sin(ang) + w * math.cos(ang)) for u, w in pts], fill=v)
        pen.line([P(x + 0.1 * ln * math.cos(ang), y + 0.1 * ln * math.sin(ang)), P(x + 0.85 * ln * math.cos(ang), y + 0.85 * ln * math.sin(ang))], fill=90, width=4)

    for side in (1, -1):
        stem = []
        for t in np.linspace(0, 1, 60):
            ang = math.pi / 2 - side * (0.16 + t * 2.05)
            stem.append((0.485 * math.cos(ang), 0.485 * math.sin(ang)))
        pen.line([P(*q) for q in stem], fill=230, width=9, joint="curve")
        for k in range(7):
            i = int((0.12 + k * 0.135) * 59)
            (x0, y0), (x1, y1) = stem[i], stem[min(i + 1, 59)]
            go = math.atan2(y1 - y0, x1 - x0)
            ln = 0.15 - 0.009 * k
            blade(x0, y0, go + 0.75, ln, 0.030)
            blade(x0, y0, go - 0.75, ln * 0.82, 0.027)
        x, y = stem[-1]
        blade(x, y, math.atan2(stem[-1][1] - stem[-2][1], stem[-1][0] - stem[-2][0]), 0.11, 0.024)

    # The rose where the sprigs meet: nested petals, each a shade higher.
    rx, ry = 0.0, 0.475
    for ring_r, count, size, v in ((0.088, 6, 0.056, 150), (0.056, 5, 0.046, 195), (0.028, 3, 0.034, 235)):
        for k in range(count):
            t = k / count * 2 * math.pi + ring_r * 20
            x, y = P(rx + ring_r * math.cos(t), ry + ring_r * math.sin(t))
            s = size * S / 2
            pen.ellipse((x - s, y - s, x + s, y + s), fill=max(v - 85, 40))
            s -= 5
            pen.ellipse((x - s, y - s, x + s, y + s), fill=v)
    x, y = P(rx, ry)
    pen.arc((x - 13, y - 13, x + 13, y + 13), 20, 290, fill=110, width=5)

    raised = np.asarray(art, float) / 255
    soft = 0.6 * blur(raised, 3) + 0.4 * blur(raised, 7)
    height += soft * 0.030 * well
    height += (noise(S, S, 150, rng, 3) - 0.5) * 0.030 * inside
    height += (noise(S, S, 14, rng, 2) - 0.5) * 0.0022
    height = blur(height, 2.2)

    n = normals(height * S / 2 * 1.15)
    nx, ny, nz = n[..., 0], n[..., 1], n[..., 2]
    # Metallic wax: a soft studio reflected in it — bright above, dark below.
    up = -ny * 0.86 - nx * 0.5
    sky = smooth(-0.15, 0.75, up)
    ground = smooth(0.0, 0.8, -up)
    lum = 0.50 + 0.33 * sky - 0.34 * ground + 0.05 * (nz - 0.8)
    half = np.array([-0.30, -0.52, 0.80])
    half /= np.linalg.norm(half)
    spec = np.clip(n @ half, 0, 1)
    lum += 0.36 * spec**60 + 0.14 * spec**14 - 0.045
    sh = height_shadow(height * S / 2, -0.42, -0.9, 0.55, 46)
    lum *= 0.74 + 0.26 * sh
    cav = height - blur(height, 16)
    lum += np.clip(cav * 5.0, -0.12, 0.08)
    lum -= 0.05 * well * (r / 0.65) ** 2
    alpha = np.clip(d * wob * S / 2 / 1.6, 0, 1)
    # Shadows lean warm, or yellow golds go olive when they darken.
    warm = 0.10 * np.clip(1 - lum, 0, 1)
    save("seal", np.dstack([lum + warm, lum - warm * 0.1, lum - warm * 0.5, alpha]), (360, 360), 86)


# ── The marble table ─────────────────────────────────────────────────────────


def marble():
    rng = np.random.default_rng(23)
    h, w = 1600, 1400
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    wx, wy = noise(h, w, 420, rng, 5) - 0.5, noise(h, w, 420, rng, 5) - 0.5

    def sample(field, x, y):
        return field[np.clip(y, 0, h - 1).astype(int), np.clip(x, 0, w - 1).astype(int)]

    cloud = sample(noise(h, w, 380, rng, 5), np.abs((xx + wx * 620 + w) % (2 * w) - w), np.abs((yy + wy * 620 + h) % (2 * h) - h))
    lum = 0.5 + (cloud - 0.5) * 0.34
    veins = np.zeros((h, w))
    for cell, width, strength in ((700, 0.010, 1.0), (430, 0.007, 0.6), (260, 0.006, 0.28)):
        f = noise(h, w, cell, rng, 6, 0.52)
        ridge = np.abs(f - np.median(f))
        patchy = smooth(0.42, 0.66, noise(h, w, 330, rng, 3))
        veins += strength * patchy * (np.exp(-((ridge / width) ** 2)) + 0.35 * np.exp(-((ridge / (width * 5)) ** 2)))
    veins = np.clip(blur(veins, 1.2), 0, 1.2)
    lum -= veins * 0.17
    lum += (noise(h, w, 2, rng, 1) - 0.5) * 0.03
    warm = veins * 0.055
    save("marble", np.dstack([lum + warm, lum + warm * 0.2, lum - warm * 0.9]), None, 78)


# ── Flowers ──────────────────────────────────────────────────────────────────


@njit(cache=True)
def splat(zbuf, gbuf, px, py, pz, data):
    h, w = zbuf.shape
    for i in range(len(px)):
        x, y = int(px[i]), int(py[i])
        for dy in range(2):
            for dx in range(2):
                u, v = x + dx, y + dy
                if 0 <= u < w and 0 <= v < h and pz[i] > zbuf[v, u]:
                    zbuf[v, u] = pz[i]
                    gbuf[v, u] = data[i]


def rose_points(samples=(520, 5200)):
    """A rose as one long spiral of petals (after P. Nylander's construction)."""
    x = np.linspace(0, 1, samples[0])[:, None]
    t = np.linspace(-2 * math.pi, 15 * math.pi, samples[1])[None, :]
    phi = (math.pi / 2) * np.exp(-t / (8 * math.pi))
    cut = 1 - 0.5 * (1.25 * (1 - np.mod(3.6 * t, 2 * math.pi) / math.pi) ** 2 - 0.25) ** 2
    y = 1.95653 * x**2 * (1.27689 * x - 1) ** 2 * np.sin(phi)
    r = cut * (x * np.sin(phi) + y * np.cos(phi))
    P = np.stack([r * np.sin(t), r * np.cos(t), cut * (x * np.cos(phi) - y * np.sin(phi)) * np.ones_like(t)], -1)
    return P, np.broadcast_to(x, r.shape), np.broadcast_to((t + 2 * math.pi) / (17 * math.pi), r.shape)


def rotation(tilt, spin, roll):
    cx, sx, cz, sz, cr, sr = math.cos(tilt), math.sin(tilt), math.cos(spin), math.sin(spin), math.cos(roll), math.sin(roll)
    return np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])


def add_surface(zbuf, gbuf, P, colour, R, scale, at):
    """Rasterise a parametric surface: position, normal and colour into the buffers."""
    du, dv = np.gradient(P, axis=0), np.gradient(P, axis=1)
    n = np.cross(du, dv)
    n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-12
    Q, N = P @ R.T, n @ R.T
    N = np.where(N[..., 2:3] < 0, -N, N)
    data = np.concatenate([N, colour], -1).reshape(-1, 6)
    splat(zbuf, gbuf, at[0] + Q[..., 0].ravel() * scale, at[1] + Q[..., 1].ravel() * scale, at[2] + Q[..., 2].ravel() * scale, data)


def light_flowers(zbuf, gbuf, ambient=0.50):
    seen = zbuf > -1e8
    n, base = gbuf[..., :3], gbuf[..., 3:]
    z = np.where(seen, zbuf, zbuf[seen].min() - 30)
    key = np.array([-0.35, -0.62, 0.70])
    key /= np.linalg.norm(key)
    diff = np.clip(n @ key * 0.75 + 0.25, 0, 1)
    sh = blur(height_shadow(z, -0.49, -0.87, 0.9, 90), 2)
    occl = np.clip(1 + np.clip(z - blur(z, 16), -40, 10) / 46, 0.28, 1.1) * np.clip(1 + np.clip(z - blur(z, 5), -14, 4) / 30, 0.5, 1.1)
    lum = (ambient + 0.62 * diff * (0.35 + 0.65 * sh)) * occl
    # Light bleeds through petals: shadows go warm, not grey.
    k = np.clip(1 - lum, 0, 1)[..., None]
    rgb = base * lum[..., None] + k * 0.13 * base * np.array([1.2, 0.35, 0.25])
    return np.clip(rgb, 0, 1), seen.astype(float)


def blade_surface(length, width, curl, n=240):
    u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, n))
    half = width * np.sin(math.pi * np.clip(v, 0, 1) ** 0.75) ** 0.8
    x, y = u * half, v * length
    z = -curl * length * v**2 + np.abs(u) * half * 0.35 + 0.01 * length * np.sin(v * 40 + np.abs(u) * 6)
    return np.stack([x, y, z], -1), u, v


def roses():
    rng = np.random.default_rng(5)
    # The cluster runs off the top and right of the picture; the other two sides
    # keep a margin so nothing is cut where it can be seen.
    S, left = 1320, 220
    zbuf, gbuf = np.full((S, S), -1e9), np.zeros((S, S, 6))
    P, along, age = rose_points()
    deep, mid, pale = np.array([0.82, 0.40, 0.33]), np.array([0.95, 0.68, 0.59]), np.array([1.0, 0.885, 0.825])
    for x, y, z, scale, tilt, spin, roll in (
        (700, 330, 60, 330, 0.55, 0.4, 0.35),
        (300, 250, -40, 250, 0.75, 2.1, -0.7),
        (800, 800, -60, 235, 0.7, 4.0, 1.2),
        (960, 560, -190, 190, 0.4, 1.0, 0.2),
        (520, 60, -190, 190, 0.5, 3.0, 0.2),
    ):
        m = np.clip(along * 0.75 + age * 0.45, 0, 1)[..., None]
        col = np.where(m < 0.5, deep + (mid - deep) * m * 2, mid + (pale - mid) * (m * 2 - 1))
        Q = P * 1.0
        add_surface(zbuf, gbuf, Q, col, rotation(tilt, spin, roll), scale, (x + left, y, z))
    for ang, ln, x, y in ((2.6, 330, 380, 380), (3.3, 300, 300, 330), (1.9, 320, 560, 600), (2.3, 260, 640, 640), (1.2, 270, 700, 900), (3.0, 210, 180, 200)):
        L, u, v = blade_surface(ln, ln * 0.24, 0.12)
        vein = np.exp(-((u / 0.05) ** 2)) + 0.45 * np.exp(-((np.sin(v * 26 - np.abs(u) * 5) / 0.22) ** 2))
        green = np.array([0.33, 0.38, 0.25]) * (0.85 + 0.15 * rng.random()) + vein[..., None] * 0.06
        add_surface(zbuf, gbuf, L, green, rotation(0.25, 0, ang - math.pi / 2), 1.0, (x + left, y, -230))
    rgb, a = light_flowers(zbuf, gbuf)
    # Nearer the lens than the envelope: soft focus, premultiplied so edges stay clean.
    pre = blur(rgb * a[..., None], 12)
    a = blur(a, 12)
    save("roses", np.dstack([pre / np.maximum(a, 1e-3)[..., None], a]), (600, 600), 76)


def petals():
    """Three loose petals on one strip, 160 px each."""
    S = 480
    strip = np.zeros((S, S * 3, 4))
    for k, (cup, wave, tilt, roll) in enumerate(((0.55, 0.05, 0.55, 0.5), (0.8, 0.10, -0.45, 2.2), (0.45, 0.09, 0.8, 4.1))):
        zbuf, gbuf = np.full((S, S), -1e9), np.zeros((S, S, 6))
        u, v = np.meshgrid(np.linspace(-1, 1, 900), np.linspace(0, 1, 900))
        half = 0.60 * np.sin(math.pi * np.clip(v, 1e-4, 1 - 1e-4) ** 1.35) ** 0.52
        notch = 0.06 * np.exp(-((u / 0.18) ** 2)) * smooth(0.8, 1, v)
        x, y = u * half, v * 1.3 - 0.65 - notch
        z = cup * (x**2 + (v - 0.45) ** 2 * 0.8) + wave * np.sin(u * 5 + k) * v**2
        m = np.clip(v * 1.15 + 0.1 * np.sin(u * 30) * 0.2, 0, 1)[..., None]
        col = np.array([0.98, 0.83, 0.74]) * (1 - m) + np.array([0.96, 0.70, 0.64]) * m
        add_surface(zbuf, gbuf, np.stack([x, y, z], -1), col, rotation(tilt, 0, roll), 290, (S / 2, S / 2, 0))
        rgb, a = light_flowers(zbuf, gbuf, 0.60)
        pre, a = blur(rgb * a[..., None], 3), blur(a, 3)
        strip[:, S * k : S * (k + 1)] = np.dstack([pre / np.maximum(a, 1e-3)[..., None], a])
    save("petals", strip, (480, 160), 80)


def pearls(S, beads, rng):
    """Ivory pearls as an RGBA layer: lit from the top left, with a sharp
    highlight, a soft bounce light underneath and a faint rose-gold lustre."""
    yy, xx = np.mgrid[0:S, 0:S].astype(float)
    rgb, a = np.zeros((S, S, 3)), np.zeros((S, S))
    key = np.array([-0.45, -0.6, 0.66])
    key /= np.linalg.norm(key)
    for x, y, r in beads:
        dx, dy = (xx - x) / r, (yy - y) / r
        d2 = dx * dx + dy * dy
        inside = d2 < 1
        if not inside.any():
            continue
        nz = np.sqrt(np.clip(1 - d2, 0, 1))
        diff = np.clip(dx * key[0] + dy * key[1] + nz * key[2], 0, 1)
        spec = np.clip(dx * key[0] + dy * key[1] + nz * key[2], 0, 1) ** 38
        bounce = np.clip(dy * 0.8 + nz * 0.2, 0, 1) ** 2 * 0.18
        rim = (1 - nz) ** 3
        base = np.array([0.97, 0.93, 0.86])
        lustre = np.array([1.0, 0.86, 0.80]) * (rim * 0.25)[..., None]
        col = base * (0.52 + 0.46 * diff)[..., None] + lustre + (bounce + spec * 0.85)[..., None]
        cover = np.clip((1 - np.sqrt(d2)) * r * 1.2, 0, 1)
        put = cover > a
        rgb[put], a[put] = col[put], cover[put]
    # A soft contact shadow under each pearl, so they sit on the paper.
    shadow = np.zeros((S, S))
    for x, y, r in beads:
        shadow = np.maximum(shadow, np.clip(1 - np.hypot(xx - x - r * 0.25, yy - y - r * 0.45) / (r * 1.25), 0, 1))
    shadow = blur(shadow, 3) * 0.35
    return rgb, a, shadow


def letter_roses(foot=False):
    """The corner spray on the invitation inside the envelope: blush roses,
    leaves and strings of pearls, in focus (the envelope's roses are not).
    Laid out for the top-right corner, running off the top and right edges;
    `foot` turns the layout round for the bottom-left but keeps the light
    coming from the top left, so the two corners are lit alike."""
    rng = np.random.default_rng(17)
    S = 1100
    # Positions are written for the top right; the foot spray is the same layout turned half round.
    at = (lambda x, y: (S - x, S - y)) if foot else (lambda x, y: (x, y))
    turn = math.pi if foot else 0.0
    zbuf, gbuf = np.full((S, S), -1e9), np.zeros((S, S, 6))
    P, along, age = rose_points()
    deep, mid, pale = np.array([0.82, 0.38, 0.34]), np.array([0.96, 0.66, 0.60]), np.array([1.0, 0.89, 0.84])
    for x, y, z, scale, tilt, spin, roll in (
        (S - 215, 205, 60, 240, 0.5, 0.6, 0.3),
        (S - 500, 120, -30, 165, 0.7, 2.3, -0.6),
        (S - 140, 495, -40, 165, 0.65, 4.2, 1.1),
        (S - 690, 52, -120, 105, 0.55, 1.3, 0.2),
        (S - 70, 700, -120, 105, 0.6, 3.4, 0.9),
    ):
        m = np.clip(along * 0.75 + age * 0.45, 0, 1)[..., None]
        col = np.where(m < 0.5, deep + (mid - deep) * m * 2, mid + (pale - mid) * (m * 2 - 1))
        x, y = at(x, y)
        add_surface(zbuf, gbuf, P, col, rotation(tilt, spin, roll + turn), scale, (x, y, z))
    for ang, ln, x, y in (
        (3.35, 210, S - 590, 205), (2.95, 170, S - 760, 120), (3.6, 150, S - 380, 270),
        (1.75, 210, S - 265, 560), (1.35, 170, S - 120, 770), (2.2, 190, S - 330, 360),
        (2.55, 150, S - 430, 300), (1.95, 150, S - 250, 470),
    ):
        L, u, v = blade_surface(ln, ln * 0.26, 0.12)
        vein = np.exp(-((u / 0.05) ** 2)) + 0.45 * np.exp(-((np.sin(v * 26 - np.abs(u) * 5) / 0.22) ** 2))
        green = np.array([0.34, 0.40, 0.27]) * (0.85 + 0.15 * rng.random()) + vein[..., None] * 0.06
        x, y = at(x, y)
        add_surface(zbuf, gbuf, L, green, rotation(0.25, 0, ang + turn - math.pi / 2), 1.0, (x, y, -230))
    rgb, a = light_flowers(zbuf, gbuf, 0.54)

    # Strings of pearls trailing out of the spray along both edges, getting smaller.
    beads = []
    for (x0, y0), (dx, dy), count, sway in (((S - 780, 170), (-1, 0.08), 11, 1), ((S - 250, 820), (0.06, 1), 10, -1)):
        for k in range(count):
            t = k / count
            r = 21 * (1 - 0.6 * t)
            step = 40 * (1 - 0.45 * t)
            off = math.sin(t * 5.0) * 30 * sway
            beads.append((x0 + dx * k * step * 1.05 + dy * off, y0 + dy * k * step * 1.05 - dx * off * 0.6, r))
    for x, y, r in ((S - 420, 330, 15), (S - 455, 362, 11), (S - 400, 368, 9), (S - 330, 420, 14), (S - 300, 455, 10),
                    (S - 650, 175, 12), (S - 610, 196, 9), (S - 215, 650, 12), (S - 190, 690, 9)):
        beads.append((x, y, r))
    beads = [(*at(x, y), r) for x, y, r in beads]
    prgb, pa, shadow = pearls(S, beads, rng)

    # Pearls under the flowers: composite pearl layer first, then the flowers over it.
    under_a = np.clip(shadow + pa - shadow * pa, 0, 1)
    under = (prgb * pa[..., None] + np.array([0.35, 0.22, 0.18]) * (shadow * (1 - pa))[..., None])
    out_a = a + under_a * (1 - a)
    out = (rgb * a[..., None] + under * (1 - a)[..., None]) / np.maximum(out_a, 1e-4)[..., None]
    # A touch of softness only, so the edges are not jagged.
    pre, out_a = blur(out * out_a[..., None], 1), blur(out_a, 1)
    save("letter-roses-foot" if foot else "letter-roses", np.dstack([pre / np.maximum(out_a, 1e-3)[..., None], out_a]), (640, 640), 82)


if __name__ == "__main__":
    args = sys.argv[1:]
    if "--out" in args:
        i = args.index("--out")
        OUT = Path(args[i + 1])
        del args[i : i + 2]
    every = {"lace": lace, "seal": seal, "marble": marble, "roses": roses, "petals": petals, "letter-roses": lambda: (letter_roses(), letter_roses(foot=True))}
    for name in args or every:
        every[name]()
