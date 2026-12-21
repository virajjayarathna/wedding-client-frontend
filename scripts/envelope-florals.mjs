/**
 * Renders the gold botanical ornament of template 1's envelope
 * (public/templates/envelope/florals-*.svg): trailing vines with leaves,
 * five-petal flowers, buds and curling tendrils inside fine double rules.
 *
 *     node scripts/envelope-florals.mjs
 *
 * The files are masks: shapes are black and their opacity is the tone. CSS
 * paints them in the couple's gold through `mask-image`, so they follow every
 * palette. Each viewBox has the true aspect ratio of the paper it lies on
 * (the pocket liner, a booklet page, a divider between sections of the opened
 * page), so nothing is stretched.
 */

import { writeFileSync } from 'node:fs';

const OUT = new URL('../public/templates/envelope/', import.meta.url);

const n = (v) => +v.toFixed(1);
const deg = (rad) => (rad * 180) / Math.PI;

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A smooth curve through the points, and a walker along it by length. */
function spline(points) {
  const segments = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const [p1, p2] = [points[i], points[i + 1]];
    const p3 = points[i + 2] ?? p2;
    segments.push([
      p1,
      [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
      [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
      p2,
    ]);
  }
  const d =
    `M${n(points[0][0])} ${n(points[0][1])}` +
    segments.map(([, a, b, c]) => `C${n(a[0])} ${n(a[1])} ${n(b[0])} ${n(b[1])} ${n(c[0])} ${n(c[1])}`).join('');

  const bez = ([p0, p1, p2, p3], t) => {
    const u = 1 - t;
    const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map((j) => k[0] * p0[j] + k[1] * p1[j] + k[2] * p2[j] + k[3] * p3[j]);
  };
  const line = [];
  segments.forEach((s, si) => {
    for (let k = si ? 1 : 0; k <= 48; k++) line.push(bez(s, k / 48));
  });
  const length = [0];
  for (let i = 1; i < line.length; i++) length.push(length[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = length.at(-1);

  /** Point and heading (radians) a share `u` of the way along. */
  const at = (u) => {
    const target = Math.min(Math.max(u, 0), 1) * total;
    let i = 1;
    while (i < length.length - 1 && length[i] < target) i++;
    const t = (target - length[i - 1]) / (length[i] - length[i - 1] || 1);
    const [a, b] = [line[i - 1], line[i]];
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  return { d, at, total };
}

// ── Motifs (each in its own frame, then placed) ──────────────────────────────

const place = (x, y, rad, body) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(deg(rad))})">${body}</g>`;

/** An almond leaf along +x, with its midrib cut out of it. */
function leaf(len, tone) {
  const w = len * 0.3;
  const outer = `M0 0C${n(len * 0.25)} ${n(-w)} ${n(len * 0.7)} ${n(-w * 0.9)} ${n(len)} 0C${n(len * 0.7)} ${n(w * 0.9)} ${n(len * 0.25)} ${n(w)} 0 0Z`;
  const rib = `M${n(len * 0.12)} 0Q${n(len * 0.5)} ${n(-w * 0.09)} ${n(len * 0.86)} 0Q${n(len * 0.5)} ${n(w * 0.09)} ${n(len * 0.12)} 0Z`;
  return `<path fill-rule="evenodd" fill-opacity="${tone}" d="${outer}${rib}"/>`;
}

/** A rounded petal standing on the origin, pointing up, with a vein cut out. */
function petal(len, w, lift, tone) {
  const y0 = -lift;
  const outer = `M0 ${n(y0)}C${n(w)} ${n(y0 - len * 0.3)} ${n(w)} ${n(y0 - len)} 0 ${n(y0 - len)}C${n(-w)} ${n(y0 - len)} ${n(-w)} ${n(y0 - len * 0.3)} 0 ${n(y0)}Z`;
  const vein = `M0 ${n(y0 - len * 0.18)}Q${n(w * 0.07)} ${n(y0 - len * 0.5)} 0 ${n(y0 - len * 0.78)}Q${n(-w * 0.07)} ${n(y0 - len * 0.5)} 0 ${n(y0 - len * 0.18)}Z`;
  return `<path fill-rule="evenodd" fill-opacity="${tone}" d="${outer}${vein}"/>`;
}

/** A ring for the heart of a flower. */
function heart(r) {
  return `<path fill-rule="evenodd" d="M${n(-r)} 0A${n(r)} ${n(r)} 0 1 0 ${n(r)} 0A${n(r)} ${n(r)} 0 1 0 ${n(-r)} 0ZM${n(-r * 0.5)} 0A${n(r * 0.5)} ${n(r * 0.5)} 0 1 1 ${n(r * 0.5)} 0A${n(r * 0.5)} ${n(r * 0.5)} 0 1 1 ${n(-r * 0.5)} 0Z"/>`;
}

/** Five petals round a ring. */
function flower(r, spin = 0) {
  let body = '';
  for (let i = 0; i < 5; i++) body += `<g transform="rotate(${n(spin + i * 72)})">${petal(r, r * 0.42, r * 0.2, 0.82)}</g>`;
  return body + heart(r * 0.26);
}

/** A full bloom: a wide ring of petals behind a smaller turned one. */
function bloom(r, spin = 0) {
  let body = '';
  for (let i = 0; i < 6; i++) body += `<g transform="rotate(${n(spin + i * 60)})">${petal(r, r * 0.4, r * 0.24, 0.5)}</g>`;
  for (let i = 0; i < 5; i++) body += `<g transform="rotate(${n(spin + 36 + i * 72)})">${petal(r * 0.66, r * 0.3, r * 0.16, 0.85)}</g>`;
  return body + heart(r * 0.2);
}

/** A closed bud along +x, held in two sepals. */
function bud(s) {
  const body = `<path fill-opacity="0.85" d="M0 0C${n(s * 0.3)} ${n(-s * 0.36)} ${n(s * 0.8)} ${n(-s * 0.4)} ${n(s * 1.05)} 0C${n(s * 0.8)} ${n(s * 0.4)} ${n(s * 0.3)} ${n(s * 0.36)} 0 0Z"/>`;
  return body + place(s * 0.1, 0, -0.55, leaf(s * 0.55, 0.6)) + place(s * 0.1, 0, 0.55, leaf(s * 0.55, 0.6));
}

/** A tendril that curls tighter and tighter. */
function tendril(x, y, heading, size, turn, width) {
  let d = `M${n(x)} ${n(y)}`;
  const steps = 34;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    heading += turn * (0.05 + 0.42 * t * t);
    const ds = size * 0.11 * (1 - 0.55 * t);
    x += Math.cos(heading) * ds;
    y += Math.sin(heading) * ds;
    d += `L${n(x)} ${n(y)}`;
  }
  return `<path fill="none" stroke="#000" stroke-width="${width}" stroke-linecap="round" stroke-opacity="0.8" d="${d}"/>`;
}

/**
 * A trailing vine along the points, leafy the whole way like an engraved
 * garland: a leaf at every node turned forwards, a smaller one opposite every
 * other node, a flower or a bud on a short stalk every few nodes, all smaller
 * towards the tip, and a tendril (or a bud) at the end.
 */
function vine(points, { leafLen, step = leafLen * 0.62, stem, seed, sprigs = 3, end = 'tendril', turn = 1 }) {
  const rand = random(seed);
  const path = spline(points);
  let out = `<path fill="none" stroke="#000" stroke-width="${stem}" stroke-linecap="round" stroke-opacity="0.9" d="${path.d}"/>`;
  const count = Math.max(2, Math.floor(path.total / step));
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / (count + 0.3);
    const p = path.at(u);
    const side = i % 2 ? 1 : -1;
    const size = leafLen * (1 - 0.45 * u) * (0.9 + rand() * 0.2);
    if (sprigs && i % sprigs === sprigs - 1) {
      const a = p.a + side * 1.05;
      const stalk = size * 0.75;
      const tip = { x: p.x + Math.cos(a) * stalk, y: p.y + Math.sin(a) * stalk };
      out += `<path fill="none" stroke="#000" stroke-width="${n(stem * 0.7)}" stroke-linecap="round" stroke-opacity="0.85" d="M${n(p.x)} ${n(p.y)}Q${n(p.x + Math.cos(p.a) * stalk * 0.5)} ${n(p.y + Math.sin(p.a) * stalk * 0.5)} ${n(tip.x)} ${n(tip.y)}"/>`;
      out += (i / sprigs) % 2 < 1 ? place(tip.x, tip.y, 0, flower(size * 0.62, rand() * 72)) : place(tip.x, tip.y, a, bud(size * 0.75));
      out += place(p.x, p.y, p.a - side * 0.75, leaf(size * 0.8, 0.62));
    } else {
      out += place(p.x, p.y, p.a + side * (0.62 + rand() * 0.18), leaf(size, i % 2 ? 0.8 : 0.58));
      if (i % 2 === 0) out += place(p.x, p.y, p.a - side * (0.7 + rand() * 0.15), leaf(size * 0.62, 0.45));
    }
  }
  const last = path.at(1);
  out +=
    end === 'tendril'
      ? tendril(last.x, last.y, last.a, leafLen * 1.1, turn, n(stem * 0.6))
      : place(last.x, last.y, last.a, bud(leafLen * 0.7));
  return out;
}

const mirror = (body, sx, sy) => `<g transform="scale(${sx} ${sy})">${body}</g>`;

function svg(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" fill="#000">${body}</svg>\n`;
}

// ── A booklet page: a framed panel with flowering corners ────────────────────

function page() {
  const [W, H] = [1447, 1000];
  const [outer, inner] = [46, 66];
  const style = { leafLen: 46, stem: 5 };

  // One corner, drawn at the inner rule's top-left corner, then mirrored: a
  // full bloom in the angle, garlands along both sides, a spray between them.
  const corner =
    vine([[96, 30], [180, 18], [270, 36], [356, 24]], { ...style, seed: 11 }) +
    vine([[30, 96], [18, 160], [34, 226]], { ...style, seed: 23, turn: -1 }) +
    vine([[82, 82], [118, 116], [154, 156]], { ...style, leafLen: 36, seed: 5, sprigs: 0, end: 'bud' }) +
    place(40, 40, 0.32, leaf(66, 0.6)) +
    place(40, 40, Math.PI / 2 - 0.32, leaf(66, 0.6)) +
    place(40, 40, 0, bloom(58, 8));

  const centreBar = (len, seed) =>
    vine([[30, 2], [len * 0.4, -10], [len * 0.75, 8], [len, -2]], { ...style, leafLen: 38, seed });
  const top =
    centreBar(178, 31) +
    mirror(centreBar(178, 31), -1, 1) +
    place(0, 0, Math.PI / 2 - 0.5, bud(26)) +
    place(0, 0, Math.PI / 2 + 0.5, bud(26)) +
    flower(28, 0);
  const side = centreBar(104, 41) + mirror(centreBar(104, 41), -1, 1) + flower(24, 36);

  const diamond = (x, y) => `<path d="M${x} ${y - 11}L${x + 8} ${y}L${x} ${y + 11}L${x - 8} ${y}Z"/>`;

  const body =
    `<g fill="none" stroke="#000">` +
    `<rect x="${outer}" y="${outer}" width="${W - outer * 2}" height="${H - outer * 2}" rx="3" stroke-width="5" stroke-opacity="0.9"/>` +
    `<rect x="${inner}" y="${inner}" width="${W - inner * 2}" height="${H - inner * 2}" stroke-width="2.5" stroke-opacity="0.6"/>` +
    `</g>` +
    [[1, 1], [-1, 1], [1, -1], [-1, -1]]
      .map(([sx, sy]) => `<g transform="translate(${sx > 0 ? inner : W - inner} ${sy > 0 ? inner : H - inner})">${mirror(corner, sx, sy)}</g>`)
      .join('') +
    `<g transform="translate(${W / 2} ${inner + 38})">${top}</g>` +
    `<g transform="translate(${W / 2} ${H - inner - 38}) scale(1 -1)">${top}</g>` +
    `<g transform="translate(${inner + 38} ${H / 2}) rotate(90)">${side}</g>` +
    `<g transform="translate(${W - inner - 38} ${H / 2}) rotate(-90)">${side}</g>` +
    diamond(W / 2, outer) +
    diamond(W / 2, H - outer) +
    diamond(outer, H / 2) +
    diamond(W - outer, H / 2);
  return svg(W, H, body);
}

// ── The pocket's liner: garlands climbing both sides to a bloom at the point ──
//
// The pocket box is the envelope's width by 48% of its height (aspect 1.42),
// so 1000 x 338. Its point is at the top here; folded down, it hangs below.

function liner() {
  const [W, H] = [1000, 338];
  const style = { leafLen: 34, stem: 4 };
  // Rules set in 26 and 40 units from the pocket's edges.
  const rules =
    `<g fill="none" stroke="#000" stroke-linejoin="round">` +
    `<path d="M30 316V309.5L500 30.3L970 309.5V316Z" stroke-width="3.5" stroke-opacity="0.9"/>` +
    `<path d="M66.7 304L500 46.6L933.3 304Z" stroke-width="2" stroke-opacity="0.6"/>` +
    `</g>`;

  const half =
    vine([[118, 282], [175, 272], [238, 242], [302, 205], [366, 166], [420, 134]], { ...style, seed: 7 }) +
    place(92, 288, -0.35, leaf(44, 0.6)) +
    place(92, 288, 0, bloom(34, 12)) +
    vine([[524, 272], [566, 264], [612, 276], [652, 268]], { ...style, leafLen: 28, seed: 19, sprigs: 0 });

  const point =
    place(500, 100, Math.PI * 0.74, leaf(44, 0.7)) +
    place(500, 100, Math.PI * 0.26, leaf(44, 0.7)) +
    place(500, 104, Math.PI * 0.58, bud(26)) +
    place(500, 104, Math.PI * 0.42, bud(26)) +
    place(500, 92, 0, bloom(30, 0));

  const body = rules + half + `<g transform="translate(${W} 0) scale(-1 1)">${half}</g>` + place(500, 270, 0, flower(20, 0)) + point;
  return svg(W, H, body);
}

// ── A divider between sections of the opened page: a bloom with garlands ─────

function divider() {
  const [W, H] = [1000, 150];
  const style = { leafLen: 34, stem: 3.6 };
  const arm = vine([[548, 76], [640, 62], [740, 84], [840, 66], [920, 76]], { ...style, seed: 53 });
  const body =
    arm +
    `<g transform="translate(${W} 0) scale(-1 1)">${arm}</g>` +
    place(500, 75, Math.PI * 0.12, bud(24)) +
    place(500, 75, Math.PI * 0.88, bud(24)) +
    place(500, 75, -Math.PI * 0.18, leaf(40, 0.6)) +
    place(500, 75, -Math.PI * 0.82, leaf(40, 0.6)) +
    place(500, 75, 0, bloom(36, 0));
  return svg(W, H, body);
}

// ── The invitation inside the envelope: a lace edge and gilt filigree ────────
//
// Same box as a booklet page (1447 x 1000). The roses and pearls in two
// opposite corners are raster art (letter-roses.webp); this is everything
// around them, after a lace-edged card with flowering corners.

const LW = 1447;
const LH = 1000;

/** A circle as a sub-path, for cutting holes with evenodd. */
const ring = (x, y, r) => `M${n(x - r)} ${n(y)}A${n(r)} ${n(r)} 0 1 0 ${n(x + r)} ${n(y)}A${n(r)} ${n(r)} 0 1 0 ${n(x - r)} ${n(y)}Z`;

/**
 * The lace band round the card: solid at the edge, scalloped on the inside,
 * pierced with a row of eyelets and a row of pin holes.
 */
function lace() {
  const [flat, bump, period] = [34, 15, 30];
  // The inner edge: a run of scallops along each side, clockwise from the top left.
  const side = (x0, y0, x1, y1) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const count = Math.max(1, Math.round(len / period));
    const [ux, uy] = [(x1 - x0) / len, (y1 - y0) / len];
    const [nx, ny] = [-uy, ux]; // inwards, for a clockwise walk
    let d = '';
    for (let i = 0; i < count; i++) {
      const a = (i / count) * len;
      const b = ((i + 1) / count) * len;
      const m = (a + b) / 2;
      d += `Q${n(x0 + ux * m + nx * bump * 2)} ${n(y0 + uy * m + ny * bump * 2)} ${n(x0 + ux * b)} ${n(y0 + uy * b)}`;
    }
    return { d, count, ux, uy, nx, ny, len };
  };
  const corners = [
    [flat, flat],
    [LW - flat, flat],
    [LW - flat, LH - flat],
    [flat, LH - flat],
  ];
  let inner = `M${corners[0][0]} ${corners[0][1]}`;
  let holes = '';
  for (let k = 0; k < 4; k++) {
    const [x0, y0] = corners[k];
    const [x1, y1] = corners[(k + 1) % 4];
    const s = side(x0, y0, x1, y1);
    inner += s.d;
    for (let i = 0; i < s.count; i++) {
      const m = ((i + 0.5) / s.count) * s.len;
      const [cx, cy] = [x0 + s.ux * m, y0 + s.uy * m];
      // An eyelet in each scallop, a pin hole between the scallop and the edge.
      holes += ring(cx + s.nx * 7, cy + s.ny * 7, 4.2);
      holes += ring(cx - s.nx * 14, cy - s.ny * 14, 2.2);
      if (i < s.count - 1) {
        const e = ((i + 1) / s.count) * s.len;
        holes += ring(x0 + s.ux * e - s.nx * 7, y0 + s.uy * e - s.ny * 7, 3);
      }
    }
  }
  inner += 'Z';
  const outer = `M0 0H${LW}V${LH}H0Z`;
  return svg(LW, LH, `<path fill-rule="evenodd" d="${outer}${inner}${holes}"/>`);
}

/**
 * A gilt filigree arm along the points: a fine stem that throws a tight
 * curl to alternate sides every so often, a small leaf where each curl
 * leaves it, a bead on every other node, and a curl at the tip.
 */
function filigree(points, { size, stem, seed, every = 2, turn = 1 }) {
  const rand = random(seed);
  const path = spline(points);
  let out = `<path fill="none" stroke="#000" stroke-width="${stem}" stroke-linecap="round" stroke-opacity="0.9" d="${path.d}"/>`;
  const count = Math.max(3, Math.floor(path.total / (size * 0.9)));
  for (let i = 1; i < count; i++) {
    const u = i / count;
    const p = path.at(u);
    const side = i % 2 ? 1 : -1;
    const scale = 1 - 0.5 * u;
    if (i % every === 0) {
      const a = p.a + side * 0.9;
      out += tendril(p.x, p.y, a, size * 1.25 * scale * (0.9 + rand() * 0.2), side * turn, n(stem * 0.62));
      out += place(p.x, p.y, p.a - side * 0.7, leaf(size * 0.62 * scale, 0.7));
    } else {
      out += `<circle cx="${n(p.x + Math.cos(p.a + side * 1.57) * size * 0.32)}" cy="${n(p.y + Math.sin(p.a + side * 1.57) * size * 0.32)}" r="${n(stem * 1.25 * scale + 1.2)}" fill-opacity="0.85"/>`;
      out += place(p.x, p.y, p.a + side * 0.75, leaf(size * 0.48 * scale, 0.55));
    }
  }
  const last = path.at(1);
  out += tendril(last.x, last.y, last.a, size * 1.3, turn, n(stem * 0.7));
  return out;
}

function letter() {
  const [r1, r2] = [54, 66];
  const style = { size: 46, stem: 3.6 };

  // The top-right corner, round the rose spray (which covers roughly the box
  // x > 930, y < 560 here): one arm along the top, one down the side.
  const roses =
    filigree([[968, 96], [880, 90], [790, 102], [700, 92], [610, 98]], { ...style, size: 40, seed: 3, turn: -1 }) +
    filigree([[1350, 548], [1358, 620], [1346, 690], [1356, 760]], { ...style, size: 40, seed: 9 });

  // The two bare corners: a small bloom in the angle with sprays both ways.
  const bare =
    vine([[42, 18], [110, 10], [170, 22]], { leafLen: 30, stem: 3.4, seed: 21, sprigs: 0 }) +
    vine([[18, 42], [10, 104], [22, 158]], { leafLen: 30, stem: 3.4, seed: 27, sprigs: 0, turn: -1 }) +
    place(20, 20, 0.78, bud(24)) +
    place(14, 14, 0, flower(22, 18));

  const body =
    `<g fill="none" stroke="#000">` +
    `<rect x="${r1}" y="${r1}" width="${LW - r1 * 2}" height="${LH - r1 * 2}" rx="4" stroke-width="3.4" stroke-opacity="0.85"/>` +
    `<rect x="${r2}" y="${r2}" width="${LW - r2 * 2}" height="${LH - r2 * 2}" rx="2" stroke-width="1.6" stroke-opacity="0.55"/>` +
    `</g>` +
    roses +
    `<g transform="translate(${LW} ${LH}) scale(-1 -1)">${roses}</g>` +
    `<g transform="translate(${r2 + 14} ${LH - r2 - 14}) scale(1 -1)">${bare}</g>` +
    `<g transform="translate(${LW - r2 - 14} ${r2 + 14}) scale(-1 1)">${bare}</g>`;
  return svg(LW, LH, body);
}

writeFileSync(new URL('florals-page.svg', OUT), page());
writeFileSync(new URL('florals-liner.svg', OUT), liner());
writeFileSync(new URL('florals-divider.svg', OUT), divider());
writeFileSync(new URL('florals-letter.svg', OUT), letter());
writeFileSync(new URL('lace-letter.svg', OUT), lace());
console.log('wrote florals-page.svg, florals-liner.svg, florals-divider.svg, florals-letter.svg, lace-letter.svg');
