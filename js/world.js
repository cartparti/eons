// The land: height, rivers, lakes, climate and plant life. No graphics here.
// Heights and water levels sit on tile corners (V x V), everything else on tiles (N x N).
import { N, BIOMES } from './config.js';
export const V = N + 1, CH = 20, MAXH = 46;       // CH: tree chunk size in tiles
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const hash = (k, s = 0) => { let n = Math.imul(k + 1, 374761393) + Math.imul(s + 1, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

function noise(seed) {
  const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const v = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, w = y - j; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - w) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * w; };
  const f = (x, y, o = 4) => { let a = 0, m = .5, t = 0; for (let k = 0; k < o; k++) { a += v(x, y) * m; t += m; m *= .5; const nx = x * 1.6 + y * 1.2 + 17, ny = y * 1.6 - x * 1.2 + 31; x = nx; y = ny; } return a / t; };
  f.ridge = (x, y, o = 5) => { let a = 0, m = .55, t = 0, p = 1; for (let k = 0; k < o; k++) { let r = 1 - Math.abs(v(x, y) * 2 - 1); r *= r; a += r * m * p; t += m; p = clamp(r * 1.6, 0, 1); m *= .5; const nx = x * 1.6 + y * 1.2 + 9, ny = y * 1.6 - x * 1.2 + 5; x = nx; y = ny; } return a / t; };
  return f;
}
class Heap { constructor(n) { this.k = new Float32Array(n); this.v = new Int32Array(n); this.n = 0; } push(k, v) { let i = this.n++; while (i) { const p = (i - 1) >> 1; if (this.k[p] <= k) break; this.k[i] = this.k[p]; this.v[i] = this.v[p]; i = p; } this.k[i] = k; this.v[i] = v; } pop() { const top = this.v[0], k = this.k[--this.n], v = this.v[this.n], n = this.n; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && this.k[c + 1] < this.k[c]) c++; if (this.k[c] >= k) break; this.k[i] = this.k[c]; this.v[i] = this.v[c]; i = c; } this.k[i] = k; this.v[i] = v; return top; } }

// How a world is laid out. Everything not chosen is drawn from the seed, so no two are alike.
export const SHAPES = [['continent', 'Great continent'], ['twins', 'Two continents'], ['isles', 'Archipelago'], ['ring', 'Inland sea'], ['coast', 'Long coast'], ['shards', 'Shattered lands'], ['highlands', 'Highlands'], ['cross', 'Four corners'],
  ['crescent', 'Crescent bay'], ['spiral', 'Great spiral'], ['bridge', 'Land bridge'], ['crater', 'Giant crater'], ['spine', 'Mountain spine'], ['fjords', 'Fjord coast'], ['star', 'Five peninsulas'], ['lakes', 'Thousand lakes'], ['chain', 'Volcano chain'], ['heart', 'Island in a ring'], ['delta', 'River delta'], ['serpent', 'Winding land']];
const OLD9 = 8, NOISE9 = { isles: .55, spiral: .5, bridge: .8, crater: .45, fjords: .55, star: .6, lakes: .7, chain: .3, heart: .55, delta: .5, serpent: .5, crescent: .7 }, FLAT9 = { delta: [.35, .5, .09], lakes: [.7, .6, .05], spine: [1, 1, .05], crater: [.8, .9, .07] }; // worlds from before the new shapes (no ws in their options) keep choosing from the first eight
export const CLIMES = [['mild', 'Every climate'], ['cold', 'Ice age'], ['hot', 'Hot world'], ['dry', 'Dry world'], ['wet', 'Green world']];
const link9 = q => { const t = (q[4] - 4) / 4; return [t * .8 + (q[0] - .5) * .04, .62 * Math.cos(t * 2.5) - .14 + (q[1] - .5) * .1]; };
export function layout(seed, o = {}) {
  const r = rng(seed + 77), any = (l, v) => l.some(q => q[0] === v) ? v : l[r() * l.length | 0][0], shape = SHAPES.some(q => q[0] === o.shape) ? o.shape : any(o.ws ? SHAPES : SHAPES.slice(0, OLD9), 0), roll = r(), clime = CLIMES.some(q => q[0] === o.clime) ? o.clime : roll < .52 ? 'mild' : CLIMES[1 + (r() * 4 | 0)][0], v = (a, b) => a + r() * (b - a);
  const g = { shape, clime, turn: r() * 6.283, bend: v(.012, .026), warp: v(30, 66), rough: v(.55, .95), hills: v(5, 14) * (shape === 'highlands' ? 1.5 : 1), peaks: v(26, 48) * (shape === 'highlands' ? 1.12 : 1), range: v(.44, .56) - (shape === 'highlands' ? .1 : 0), grain: v(.0095, .0165), need: v(420, 900), axis: r() * 6.283, temp: v(-.06, .06) + { mild: 0, cold: -.36, hot: .3, dry: .12, wet: .1 }[clime], span: v(.85, 1.3) * (clime === 'mild' ? 1 : .7), damp: v(-.08, .08) + { mild: 0, cold: .02, hot: -.02, dry: -.36, wet: .34 }[clime], size: v(.88, 1.12), cores: Array.from({ length: shape === 'isles' ? 15 : shape === 'shards' ? 9 : shape === 'cross' ? 4 : shape === 'lakes' ? 30 : shape === 'chain' ? 9 : 2 }, (_, k) => [r(), r(), r(), r(), k]) }, f = FLAT9[shape]; if (f) { g.hills *= f[0]; g.peaks *= f[1]; g.range += f[2]; } return g;
}
export class World {
  // n0: how wide the world was when it was first drawn. An older, smaller one keeps every stone of its land, and new islands rise beyond its old shores
  constructor(seed, opts, n0 = N, part) {
    this.n = part || N; this.seed = seed; this.opts = opts || null; if (opts) this.G = layout(seed, opts); const T = this.n * this.n, V = this.n + 1, F = Float32Array;
    this.h = new F(V * V); this.wl = new F(V * V).fill(-99); this.flow = new F(V * V * 2); // wl: fresh water surface
    this.th = new F(T); this.ts = new F(T); this.wd = new F(T);                         // tile height, slope, water depth
    this.wet = new F(T); this.base = new F(T); this.temp = new F(T); this.tree = new F(T); this.tree0 = new F(T); this.trail = new F(T); this.use = new F(T); this.road = new Uint8Array(T); this.deck = new Map(); this.block = new Uint16Array(T); this.fire = new F(T); this.biome = new Uint8Array(T);
    this.at = new Array(T).fill(null); this.region = new Int16Array(T); this.queue = new Int32Array(T); this.edits = []; this.dirty = new Set(); this.burning = new Set();
    if (part) { this.shapeLand(); this.runRivers(); this.farIsles(); this.dyed = new Uint8Array(T); this.refresh(0, 0, part - 1, part - 1); this.climate(); return; }
    const o = n0 < N ? new World(seed, opts, N, n0) : null; if (o) this.beyond(o); else { this.shapeLand(); this.runRivers(); this.farIsles(); } this.h0 = this.h.slice(); this.wl0 = this.wl.slice(); this.dug = new Set(); this.wlV = 0; this.damp = new Uint8Array(T); this.cover = new Uint8Array(T); this.rim = new Uint8Array(T); this.dyed = new Uint8Array(T); this.refresh(0, 0, N - 1, N - 1); this.climate(); if (o) for (let j = 0; j < n0; j++) for (const k of ['temp', 'base', 'wet', 'tree', 'tree0', 'biome']) this[k].set(o[k].subarray(j * n0, j * n0 + n0), j * N); this.findRegions();
  }
  // the sea past the edge of an older world, and what lies in it
  beyond(o) {
    const n0 = o.n, V0 = n0 + 1, a = noise(this.seed + 611), r = noise(this.seed + 613), w = N - n0;
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { const t = Math.max(i, j) - n0; if (t <= 0) { this.h[j * V + i] = -7; continue; } const wob = (a(i * .045 + 40, j * .045, 3) - .5) * 30, rim = Math.min(i, j, N - i, N - j, t), edge = Math.min(rim, Math.max(0, rim + wob - 5)), land = .3 - Math.pow(Math.abs(t / w - .5) * 2, 2) * .5 + (a(i * .03, j * .03, 4) - .53) * 3.4, inl = ss(.02, .25, land); let y = land > 0 ? .1 + Math.min(land, .9) * 7 : land * 18; y += (a(i * .06, j * .06, 4) - .5) * 2.2 * inl + Math.pow(r.ridge(i * .026, j * .026, 5), 1.3) * 26 * ss(.5, .68, r(i * .015, j * .015, 3)) * ss(.12, .35, land); this.h[j * V + i] = clamp(Math.min(y, -7 + edge * .62), -7, MAXH); }
    this.runRivers(); for (let j = 0; j <= n0; j++) for (const [k, m] of [['h', 1], ['wl', 1], ['flow', 2]]) this[k].set(o[k].subarray(j * V0 * m, (j * V0 + V0) * m), j * V * m); this.outer = o.outer; this.rivers = [...o.rivers, ...this.rivers];
  }
  // land or sea at a point, before mountains: about -1 to 1
  shelf(u, v, a, wx, wz) {
    const G = this.G, c = Math.cos(G.turn), s = Math.sin(G.turn), x = u * c - v * s, y = u * s + v * c, d = Math.hypot(u, v), n = (a(wx * G.bend * .75, wz * G.bend * .75, 4) - .5) * G.rough, blob = (px, py, r) => 1 - Math.hypot(x - px, y - py) / r; let l;
    if (G.shape === 'twins') l = Math.max(blob(-.47 * G.size, G.cores[0][0] * .3 - .15, .56), blob(.5 * G.size, G.cores[1][0] * .4 - .2, .44 + G.cores[1][1] * .1)) * .75 - Math.max(0, .14 - Math.abs(x)) * 2.2;
    else if (G.shape === 'isles') { l = -1; for (const q of G.cores) { const a = q[4] * 2.4 + q[0], R = Math.sqrt((q[4] + .5) / G.cores.length) * .82; l = Math.max(l, blob(Math.cos(a) * R, Math.sin(a) * R, .12 + q[2] * q[2] * .15) * .6); } l -= .03; }
    else if (G.shape === 'shards') { let b1 = 9, b2 = 9; for (const q of G.cores) { const a = q[4] * 2.4 + q[0] * .8, R = Math.sqrt((q[4] + .3) / G.cores.length) * .8, e = Math.hypot(x - Math.cos(a) * R, y - Math.sin(a) * R); if (e < b1) { b2 = b1; b1 = e; } else if (e < b2) b2 = e; } l = Math.min((b2 - b1) * 2.1 - .16, .55 - Math.pow(d, 4) * .8); }
    else if (G.shape === 'ring') { const e = Math.hypot(x * 1.05, y * .95); l = .42 - Math.abs(e - .58) * 1.5 - (Math.abs(Math.atan2(y, x)) < .16 && x > 0 ? .5 : 0); }
    else if (G.shape === 'coast') l = .42 + x * .95 - Math.pow(Math.max(0, d - .55), 2) * 1.6 - (x < -.35 ? .1 : 0);
    else if (G.shape === 'cross') { const gap = Math.min(Math.abs(x + G.cores[0][0] * .2 - .1), Math.abs(y + G.cores[1][0] * .2 - .1)); l = Math.min(.5 - Math.pow(d, 3) * .8, gap * 2.4 - .2); }
    else if (G.shape === 'crescent') l = (.17 - .25 * x / Math.max(d, .1) - Math.abs(d - .5)) * 1.7;
    else if (G.shape === 'spiral') l = Math.max(.34 * Math.cos(Math.atan2(y, x) + d * 10.5) + .05, .5 - d * 2.6) - Math.pow(d, 5) * .5;
    else if (G.shape === 'bridge') l = Math.max(blob(-.52, .1, .5) * .85, blob(.52, -.1, .5) * .85, Math.abs(x) < .7 ? .22 - Math.abs(y + x * .2 - Math.sin(x * 5) * .07) * 2 : -1);
    else if (G.shape === 'crater') l = Math.max(.5 - Math.abs(d - .56) * 1.75 - (x > 0 && Math.abs(y) < .055 ? .75 : 0), blob(0, 0, .2) * .5);
    else if (G.shape === 'spine') l = .52 - Math.abs(y + Math.sin(x * 3) * .12) * 1.2 - Math.pow(Math.abs(x) * 1.08, 4) * .9;
    else if (G.shape === 'fjords') { const f = y * 3.1 + G.cores[0][0], g = Math.abs(f - Math.floor(f) - .5) / 3.1; l = .5 + x * .85 - Math.pow(Math.max(0, d - .6), 2) * 1.5; if (x < .34) l = Math.min(l, (g - .018 - (.34 - x) * .055) * 4.5); }
    else if (G.shape === 'star') l = (.27 + .56 * Math.pow(Math.abs(Math.cos(Math.atan2(y, x) * 2.5)), 1.5) - d) * 1.35;
    else if (G.shape === 'lakes') { l = .6 - Math.pow(d, 3) * .85; for (const q of G.cores) { const a = q[4] * 2.4 + q[0] * .7, R = Math.sqrt((q[4] + .6) / G.cores.length) * .78; l = Math.min(l, (Math.hypot(x - Math.cos(a) * R, y - Math.sin(a) * R) - .03 - q[2] * q[2] * .075) * 3.2); } }
    else if (G.shape === 'chain') { l = -1; for (const q of G.cores) { const [px, py] = link9(q); l = Math.max(l, blob(px, py, .13 + q[2] * .06) * .7); } }
    else if (G.shape === 'heart') l = Math.max(.34 - Math.abs(d - .7) * 2 - (Math.abs(y) < .06 ? .6 : 0), blob(0, 0, .37) * .75);
    else if (G.shape === 'delta') { l = .52 - Math.pow(d, 2.8) * .95; const X = x + .42, e = Math.hypot(X, y), t = Math.atan2(y, X) / .3 + .5 + Math.sin(e * 6 + G.cores[0][0] * 6) * .22; if (X > 0) l = Math.min(l, (Math.abs(t - Math.floor(t) - .5) * .3 * e - .008 - e * .012) * 5 + Math.max(0, .12 - e) * 9 + Math.max(0, .06 - X) * 9); }
    else if (G.shape === 'serpent') l = .36 - Math.abs(y - .43 * Math.sin(x * 4.6)) / Math.hypot(1, 1.5 * Math.cos(x * 4.6)) * 1.9 - Math.pow(Math.abs(x) * 1.1, 6) * .8;
    else l = .5 * G.size - Math.pow(d, 2.6) * .95;
    return Math.min(l + n * (NOISE9[G.shape] || 1), (.8 - Math.hypot(Math.max(0, Math.abs(u) - .3), Math.max(0, Math.abs(v) - .3)) * 1.32 - .05) * 2.4 + n * .75);
  }
  // the mountains some shapes are made of: a wall along the middle, the rim of a crater, a cone on every island. Gives 0 to 1
  crest(u, v, wob) {
    const G = this.G, c = Math.cos(G.turn), s = Math.sin(G.turn), x = u * c - v * s, y = u * s + v * c, bell = (e, w) => Math.exp(-e * e / (w * w));
    if (G.shape === 'spine') return bell(y + Math.sin(x * 3) * .12 + (wob - .5) * .12, .1) * (1 - bell(((x + 4.17) % .56) - .28, .045) * .9) * ss(.9, .7, Math.abs(x));
    if (G.shape === 'crater') return bell(Math.hypot(x, y) - .47 + (wob - .5) * .06, .062) * (.25 + .75 * ss(.0, .16, Math.abs(((Math.atan2(y, x) + 6.283) % 1.257) - .628) - .1)); return 0;
  }
  cones(h) {
    const N = this.n, V = N + 1, G = this.G, a = noise(this.seed + 717), c = Math.cos(G.turn), s = Math.sin(G.turn);
    for (const q of G.cores) { const [x, y] = link9(q), u = x * c + y * s, v = y * c - x * s, X = (u + 1) * N / 2, Z = (v + 1) * N / 2, R = 10 + q[2] * 6, top = 9 + q[3] * 15; for (let j = Math.max(1, Z - R * 1.3 | 0); j < Math.min(N, Z + R * 1.3); j++) for (let i = Math.max(1, X - R * 1.3 | 0); i < Math.min(N, X + R * 1.3); i++) { const e = Math.hypot(i - X, j - Z) / R + (a(i * .08, j * .08, 3) - .5) * .4, k = j * V + i; if (e >= 1 || h[k] < .1) continue; const p = Math.max(0, e); h[k] = Math.min(MAXH, h[k] + (p < .16 ? top * .66 * (.62 + p / .16 * .38) : top * Math.pow(1 - p, 1.9) * .92)); } }
  }
  // where the red canyons lie: a dry, warm stretch. Their ground stands in steps
  canyons() {
    const N = this.n, V = N + 1, G = this.G, s = this.seed, m = noise(s + 404), t = noise(s + 505), u = noise(s + 808), p = noise(s + 809), M = this.red = new Float32Array(V * V), ax = Math.cos(G.axis), az = Math.sin(G.axis), L = [];
    const fit = (i, j) => { const tp = .5 + ((i / N - .5) * ax + (j / N - .5) * az) * 1.25 * G.span + G.temp + (t(i * .018, j * .018, 3) - .5) * .5, mo = (m(i * .017, j * .017, 4) - .5) * 2.3 + .5 + G.damp; return Math.min(ss(.46, .56, tp), 1 - ss(.44, .58, mo)); };
    for (let j = 4; j < V - 4; j += 5) for (let i = 4; i < V - 4; i += 5) if (this.h[j * V + i] > .5 && this.h[j * V + i] < 12 && fit(i, j) > .5) L.push(u(i * .013, j * .013, 3)); if (L.length < 20) return; L.sort((a, b) => b - a); const cut = L[Math.floor(L.length * .34)];
    for (let j = 1; j < V - 1; j++) for (let i = 1; i < V - 1; i++) { const a = j * V + i, y = this.h[a]; if (y < .3) continue; const k = Math.min(ss(cut - .02, cut + .035, u(i * .013, j * .013, 3)), fit(i, j)) * ss(.3, 1.1, y); if (k <= 0) continue; M[a] = k; const q = p(i * .052, j * .052, 3), up = ss(.5, .57, q) * 2.6 + ss(.6, .66, q) * 2.8, st = 1.5, f = y / st, g = Math.floor(f), step = (g + ss(.45, .95, f - g)) * st; this.h[a] = Math.min(MAXH, y + ((y < 12 ? step : y) - y) * k * .8 + up * k); }
  }
  shapeLand() {
    const N = this.n, V = N + 1;
    if (this.G) return this.newLand();
    const s = this.seed, a = noise(s), b = noise(s + 101), m = noise(s + 202), r = noise(s + 303), c = N / 2, r0 = rng(s + 5);
    const isles = Array.from({ length: 5 }, () => { const q = r0() * 6.28, d = c * (.72 + r0() * .16); return [c + Math.cos(q) * d, c + Math.sin(q) * d, 9 + r0() * 14]; });
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
      const wx = i + (b(i * .02, j * .02, 3) - .5) * 46, wz = j + (b(i * .02 + 40, j * .02 + 9, 3) - .5) * 46, dx = (wx - c) / c, dz = (wz - c) / c, d = Math.sqrt(dx * dx + dz * dz);
      let land = .5 - Math.pow(d, 2.6) * .95 + (a(wx * .015, wz * .015, 4) - .5) * .75;
      for (const q of isles) { const e = Math.hypot(wx - q[0], wz - q[1]) / q[2]; if (e < 1.6) land = Math.max(land, .3 - e * .28); }
      const inl = ss(.02, .3, land), hill = ss(.42, .7, m(i * .016, j * .016, 3)) * inl; let y = land > 0 ? .1 + land * 7 : land * 16;
      y += (a(i * .06, j * .06, 4) - .5) * 2.4 * inl + Math.pow(a(i * .045 + 7, j * .045, 4), 1.5) * 9 * hill;
      const range = ss(.5, .68, r(wx * .0125 + 3, wz * .0125 + 8, 3)) * ss(.08, .34, land);
      if (range > 0) y += range * (3 + Math.pow(r.ridge(wx * .024, wz * .024, 5), 1.25) * 45);
      const edge = Math.min(i, j, N - i, N - j); this.h[j * V + i] = clamp(Math.min(y, -7 + edge * .55), -7, MAXH);
    }
  }
  // a few islands far out, where nobody has been. Raised last, so nothing on the mainland moves
  farIsles() {
    const N = this.n, V = N + 1;
    const h = this.h, R = rng(this.seed + 991), a = noise(this.seed + 404), L = this.outer = [], clear = (x, z, r) => { for (let d = r + 7; d > 0; d -= 2) for (let n = 0; n < 6.28; n += 2 / d) { const i = Math.round(x + Math.cos(n) * d), j = Math.round(z + Math.sin(n) * d); if (i < 7 || j < 7 || i > N - 7 || j > N - 7) { if (d > r + 3) continue; return false; } if (h[j * V + i] > -.35 || this.wl[j * V + i] > -50) return false; } return true; };
    for (let n = 0; n < 900 && L.length < 6; n++) { const r = 13 - n / 900 * 7 + R() * 3, x = 14 + R() * (N - 28), z = 14 + R() * (N - 28); if (L.some(q => Math.hypot(q[0] - x, q[1] - z) < 40) || !clear(x, z, r)) continue; L.push([x, z, r]); const top = 1.1 + R() * R() * 5, turn = R() * 6.28;
      for (let j = Math.max(2, z - r * 1.5 | 0); j < Math.min(N - 1, z + r * 1.5); j++) for (let i = Math.max(2, x - r * 1.5 | 0); i < Math.min(N - 1, x + r * 1.5); i++) { const dx = i - x, dz = j - z, u = dx * Math.cos(turn) + dz * Math.sin(turn), v = (dz * Math.cos(turn) - dx * Math.sin(turn)) * 1.25, e = Math.hypot(u, v) / r + (a(i * .09, j * .09, 3) - .5) * .75; if (e > 1.3) continue; const y = e < 1 ? .06 + (1 - e) * 1.9 + ss(.3, .95, 1 - e) * top * (.6 + a(i * .13, j * .13, 3) * .8) : (1 - e) * 9, k = j * V + i; h[k] = Math.max(h[k], y); } }
  }
  newLand() {
    const N = this.n, V = N + 1;
    const G = this.G, s = this.seed, a = noise(s), b = noise(s + 101), m = noise(s + 202), r = noise(s + 303), c = N / 2, r0 = rng(s + 5), isle = ['isles', 'shards', 'cross', 'chain'].includes(G.shape), fresh = SHAPES.findIndex(q => q[0] === G.shape) >= OLD9, extra = Array.from({ length: fresh ? 2 : isle ? 9 : 5 }, () => { const q = r0() * 6.28, d = c * (.45 + r0() * .4); return [c + Math.cos(q) * d, c + Math.sin(q) * d, 7 + r0() * 13]; });
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
      const wx = i + (b(i * G.bend, j * G.bend, 3) - .5) * G.warp, wz = j + (b(i * G.bend + 40, j * G.bend + 9, 3) - .5) * G.warp; let land = this.shelf((wx - c) / c, (wz - c) / c, a, wx, wz); for (const q of extra) { const e = Math.hypot(wx - q[0], wz - q[1]) / q[2]; if (e < 1.6) land = Math.max(land, .3 - e * .28); }
      const inl = ss(.02, isle ? .2 : .3, land), hill = ss(.42, .7, m(i * .016, j * .016, 3)) * inl; let y = land > 0 ? .1 + Math.min(land, .9) * 7 : land * (isle ? 20 : 16); y += (a(i * .06, j * .06, 4) - .5) * 2.4 * inl + Math.pow(a(i * .045 + 7, j * .045, 4), 1.5) * G.hills * hill;
      const range = ss(G.range, G.range + .17, r(wx * G.grain + 3, wz * G.grain + 8, 3)) * ss(.08, isle ? .24 : .34, land); if (fresh && land > 0) { const q = this.crest((wx - c) / c, (wz - c) / c, a(i * .05, j * .05, 2)); if (q > .02) y += q * ss(.05, .3, land) * (8 + Math.pow(r.ridge(wx * .024, wz * .024, 5), 1.1) * 30); } if (range > 0) y += range * (3 + Math.pow(r.ridge(wx * .024, wz * .024, 5), 1.25) * G.peaks) * (isle ? .72 : 1);
      const edge = Math.min(i, j, N - i, N - j); this.h[j * V + i] = clamp(Math.min(y, -7 + edge * .55), -7, MAXH);
    }
    if (G.shape === 'chain') this.cones(this.h);
    if (this.opts?.nb) this.canyons();
  }
  // Fill hollows from the sea inward, send rain downhill, then cut smooth valleys where enough of it gathers.
  runRivers() {
    const N = this.n, V = N + 1;
    const h = this.h, S = V * V, f = new Float32Array(S), down = new Int32Array(S).fill(-1), order = new Int32Array(S), seen = new Uint8Array(S), heap = new Heap(S); let n = 0;
    for (let k = 0; k < S; k++) if (h[k] <= 0) { seen[k] = 1; f[k] = h[k]; } const D = [1, -1, V, -V, V + 1, V - 1, -V + 1, -V - 1];
    for (let k = 0; k < S; k++) if (seen[k]) { const i = k % V, j = k / V | 0; if (i && j && i < N && j < N) for (const d of D) if (!seen[k + d]) { heap.push(h[k], k); break; } }
    while (heap.n) { const k = heap.pop(), i = k % V, j = k / V | 0; order[n++] = k; if (!i || !j || i === N || j === N) continue; for (const d of D) { const q = k + d; if (seen[q]) continue; seen[q] = 1; f[q] = Math.max(h[q], f[k]); down[q] = k; heap.push(f[q] + hash(q, 4) * .02, q); } }
    // shallow hollows are filled; big deep ones become lakes
    const mark = new Uint8Array(S); this.lakes = 0;
    for (let k = 0; k < S; k++) { if (mark[k] || h[k] <= 0 || f[k] - h[k] < .05) continue; const lvl = f[k], st = [k]; mark[k] = 1; let deep = 0; for (let a = 0; a < st.length; a++) { deep = Math.max(deep, f[st[a]] - h[st[a]]); for (const d of D) { const q = st[a] + d; if (!mark[q] && h[q] > 0 && f[q] - h[q] >= .05 && Math.abs(f[q] - lvl) < .3) { mark[q] = 1; st.push(q); } } }
      if (st.length > 45 && deep > .8 && lvl < 16) { this.lakes++; for (const q of st) { this.wl[q] = lvl - .25; h[q] = Math.max(h[q], lvl - 3.2); } } else for (const q of st) h[q] = f[q]; }
    const acc = new Float32Array(S); for (let k = 0; k < S; k++) if (h[k] > 0) acc[k] = .7 + Math.min(1.6, h[k] * .06);
    for (let a = n - 1; a >= 0; a--) { const k = order[a]; if (down[k] >= 0) acc[down[k]] += acc[k]; }
    const grand = this.opts?.riv > 1, open = this.ocean(), sea0 = new Uint8Array(S), lvAt = new Float32Array(S).fill(-1); for (let k = 0; k < S; k++) if (h[k] <= 0) sea0[k] = 1;
    const lake = new Uint8Array(S); for (let k = 0; k < S; k++) lake[k] = this.wl[k] > -50 ? 1 : 0;
    const need = this.G?.need || 640, used = new Uint8Array(S), heads = []; for (let k = 0; k < S; k++) if (h[k] > 0 && acc[k] >= need) { let head = true; for (const d of D) if (down[k + d] === k && acc[k + d] >= need) { head = false; break; } if (head) heads.push(k); }
    const reach = k => { let l = 0; while (k >= 0 && h[k] > 0) { l++; k = down[k]; } return l; }; heads.sort((a, b) => reach(b) - reach(a)); this.rivers = [];
    const cut = new Float32Array(S).fill(99), levee = new Float32Array(S).fill(-99), nearest = new Float32Array(S).fill(99);
    for (const head of heads) {
      let p = [], k = head; while (k >= 0) { p.push([k % V, k / V | 0, Math.max(.03, f[k] - .25), acc[k]]); if (used[k] || h[k] <= 0) { k = down[k]; if (k >= 0) p.push([k % V, k / V | 0, Math.max(.03, f[k] - .25), acc[k]]); break; } used[k] = 1; k = down[k]; }
      if (p.length < 14) continue; const last = p[p.length - 1], tip = last[1] * V + last[0], mouth = sea0[tip]; if (mouth) { const way = this.outlet(tip, open, sea0); for (const q of way) p.push([q % V, q / V | 0, .0001, last[3]]); }
      if (grand) { // the lower course runs wide and gentle, so boats can come up it
        let l = mouth ? .03 : lvAt[tip] >= 0 ? lvAt[tip] : last[2]; for (let a = p.length - 1; a >= 0; a--) { const q = p[a], n = p[a + 1]; if (n) l += .055 * Math.hypot(n[0] - q[0], n[1] - q[1]); l = q[2] = lake[q[1] * V + q[0]] ? q[2] : Math.min(q[2], Math.max(l, q[2] - 1.7)); }
        for (const q of p) lvAt[q[1] * V + q[0]] = q[2]; }
      for (let t = 0; t < 7; t++) p = p.map((q, a) => a && a < p.length - 1 ? [(p[a - 1][0] + q[0] * 2 + p[a + 1][0]) / 4, (p[a - 1][1] + q[1] * 2 + p[a + 1][1]) / 4, q[2], q[3]] : q);
      this.rivers.push(p.length); let lvl = 99;
      for (let a = 0; a < p.length - 1; a++) for (let u = 0; u < 1; u += .5) {
        const A = p[a], B = p[a + 1], x = A[0] + (B[0] - A[0]) * u, z = A[1] + (B[1] - A[1]) * u; lvl = Math.min(lvl, A[2] + (B[2] - A[2]) * u); const gulf = mouth ? Math.max(0, 1 - (p.length - a) / 26) : 0, w = grand ? clamp(1.05 + Math.sqrt(A[3] / need) * .78, 1.4, 4) * Math.min(1, .55 + a / 30) + gulf * 1.5 : Math.max(clamp(.95 + Math.sqrt(A[3] / need) * .52, 1, 3.6), gulf * 2.1), dep = (lvl > .25 ? .7 : .58) * Math.min(1, w / 1.5), len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, R = w + 8;
        for (let j = Math.max(1, Math.ceil(z - R)); j <= Math.min(N - 1, z + R); j++) for (let i = Math.max(1, Math.ceil(x - R)); i <= Math.min(N - 1, x + R); i++) {
          const d = Math.hypot(i - x, j - z); if (d > R) continue; const q = j * V + i, o = d - w, top = o < 0 ? lvl - dep * (1 - (d / w) ** 4) : lvl + .12 + o * .16 + o * o * .1; if (top < cut[q]) cut[q] = top;
          if (o < nearest[q] && o < 2.6) { nearest[q] = o; if (h[q] > -.5) { if (!lake[q] && !(sea0[q] && lvl < .12)) this.wl[q] = lvl; this.flow[q * 2] = (B[0] - A[0]) / len; this.flow[q * 2 + 1] = (B[1] - A[1]) / len; } if (o > 0 && !sea0[q] && !(mouth && lvl < .05)) levee[q] = lvl + .1 + o * .1; else levee[q] = -99; }
        }
      }
    }
    for (let k = 0; k < S; k++) { if (cut[k] < h[k]) h[k] = cut[k]; if (levee[k] > h[k] && nearest[k] > 0 && !lake[k]) h[k] = levee[k]; }
    // carry lake surfaces a little under their shores so the water always meets the land
    for (let t = 0; t < 2; t++) { const old = this.wl.slice(); for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) { const k = j * V + i; if (old[k] < -50) { let b = -99; for (const d of D) b = Math.max(b, old[k + d]); if (b > -50 && b < h[k] + .4) this.wl[k] = b; } } }
  }
  // which corners belong to the open sea, not to a pool cut off from it
  ocean() {
    const N = this.n, V = N + 1;
    const h = this.h, S = V * V, O = new Uint8Array(S), st = []; for (let i = 0; i < V; i++) for (const k of [i, (V - 1) * V + i, i * V, i * V + V - 1]) if (h[k] <= -.3 && !O[k]) { O[k] = 1; st.push(k); }
    while (st.length) { const k = st.pop(), i = k % V, j = k / V | 0; for (const d of [1, -1, V, -V]) { if (d === 1 && i === N || d === -1 && !i || d === V && j === N || d === -V && !j) continue; const q = k + d; if (!O[q] && h[q] <= -.3) { O[q] = 1; st.push(q); } } } return O;
  }
  // from where a river meets salt water, the easiest way on to where the sea is deep enough for a boat
  outlet(from, open, sea0) {
    const N = this.n, V = N + 1;
    const h = this.h, best = new Map([[from, 0]]), back = new Map(), heap = new Heap(60000); heap.push(0, from); let n = 0; const done = new Set();
    while (heap.n && n++ < 6000) { const k = heap.pop(), c = best.get(k); if (done.has(k)) continue; done.add(k); if (open[k] && h[k] < -1) { const L = []; for (let q = k; q !== from; q = back.get(q)) L.push(q); return L.reverse(); } const i = k % V, j = k / V | 0; if (i < 2 || j < 2 || i > N - 2 || j > N - 2) continue;
      for (const d of [1, -1, V, -V, V + 1, V - 1, 1 - V, -V - 1]) { const q = k + d, v = c + (Math.abs(d) === 1 || Math.abs(d) === V ? 1 : 1.41) * (1 + (h[q] > 0 ? 3 + h[q] * 6 : h[q] > -.6 ? .4 : 0)); if (v < 60 && v < (best.get(q) ?? 1e9)) { best.set(q, v); back.set(q, k); heap.push(v, q); } } } return [];
  }
  refresh(i0, j0, i1, j1) {
    const N = this.n, V = N + 1;
    const h = this.h, wl = this.wl;
    for (let j = Math.max(0, j0); j <= Math.min(N - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) { const a = j * V + i, k = j * N + i, p = h[a], q = h[a + 1], r = h[a + V], s = h[a + V + 1]; this.th[k] = (p + q + r + s) / 4; this.ts[k] = Math.max(p, q, r, s) - Math.min(p, q, r, s); this.wd[k] = Math.max(0, -this.th[k], Math.max(wl[a], wl[a + 1], wl[a + V], wl[a + V + 1]) - this.th[k]); }
  }
  // the vales of blossom, the canyons, and black ground around one or two old volcanoes
  newlands(B, m) {
    const N = this.n, V = N + 1, T = N * N, s = this.seed, u = noise(s + 818), r = rng(s + 819), set = (k, id) => { const P = BIOMES[B[id]], i = k % N, j = k / N | 0; this.biome[k] = B[id]; this.base[k] = this.wet[k] = clamp(P.wet + (this.wet[k] - .5) * .25, .05, 1); this.tree[k] = this.wd[k] < .05 && this.th[k] > .3 && this.ts[k] < 1.7 && hash(k, 1) < P.trees * clamp((m(i * .11 + 60, j * .11, 2) - .27) * 3.4, 0, 1.35) ? .55 + hash(k, 2) * .45 : 0; };
    if (this.red) for (let k = 0; k < T; k++) { const i = k % N, j = k / N | 0; if (this.red[j * V + i] > .45 && this.th[k] > .3 && this.biome[k] !== B.snow && this.biome[k] !== B.marsh && this.biome[k] !== B.beach) set(k, 'mesa'); }
    const L = [], ok = k => { const b = this.biome[k], t = this.temp[k]; return (b === B.forest || b === B.plains) && t > .36 && this.th[k] < 9; }; for (let k = 7; k < T; k += 23) if (ok(k)) L.push(u((k % N) * .014, (k / N | 0) * .014, 3)); if (L.length > 30) { L.sort((a, b) => b - a); const cut = L[Math.floor(L.length * .27)]; for (let k = 0; k < T; k++) if (ok(k) && u((k % N) * .014, (k / N | 0) * .014, 3) + (hash(k, 77) - .5) * .012 > cut) set(k, 'blossom'); }
    const C = []; for (let n = 0; n < 5000 && C.length < 2; n++) { const k = r() * T | 0, i = k % N, j = k / N | 0; if (i < 25 || j < 25 || i > N - 25 || j > N - 25 || this.th[k] < (n < 3000 ? 14 : 6) || this.temp[k] < .02 || C.some(q => Math.hypot(q[0] - i, q[1] - j) < 130)) continue; C.push([i, j, 17 + r() * 8]); }
    this.vents = C; for (const [x, z, R] of C) this.each(x, z, R * 1.4, (i, j, k, d) => { if (this.th[k] > .3 && this.biome[k] !== B.beach && this.biome[k] !== B.marsh && (d + (u(i * .07, j * .07, 3) - .5) * 26) < R) set(k, 'ash'); });
  }
  climate() {
    const N = this.n, V = N + 1;
    const s = this.seed, m = noise(s + 404), t = noise(s + 505), T = N * N, dist = new Float32Array(T).fill(99), q = this.queue; let a = 0, b = 0;
    for (let k = 0; k < T; k++) if (this.wd[k] > .05 && this.th[k] > -.1) { dist[k] = 0; q[b++] = k; }
    while (a < b) { const k = q[a++], i = k % N, d = dist[k] + 1; if (d > 9) continue; if (i && dist[k - 1] > d) { dist[k - 1] = d; q[b++] = k - 1; } if (i < N - 1 && dist[k + 1] > d) { dist[k + 1] = d; q[b++] = k + 1; } if (k >= N && dist[k - N] > d) { dist[k - N] = d; q[b++] = k - N; } if (k < T - N && dist[k + N] > d) { dist[k + N] = d; q[b++] = k + N; } }
    const B = Object.fromEntries(BIOMES.map((x, i) => [x.id, i])), G = this.G, ax = G ? Math.cos(G.axis) : 0, az = G ? Math.sin(G.axis) : 1;
    for (let k = 0; k < T; k++) {
      const i = k % N, j = k / N | 0, y = this.th[k], sl = this.ts[k], tp = .5 + (G ? ((i / N - .5) * ax + (j / N - .5) * az) * 1.25 * G.span + G.temp : (j / N - .5) * 1.25) + (t(i * .018, j * .018, 3) - .5) * .5 - Math.max(0, y - 3) * .021; this.temp[k] = tp;
      const mo = clamp((m(i * .017, j * .017, 4) - .5) * 2.3 + .5 + (G ? G.damp : 0), 0, 1), river = Math.max(0, 1 - dist[k] / 7); let id;
      if (y < 0) id = 'sea'; else if (tp < .02 || y > 25) id = 'snow'; else if (sl > 1.9 || y > 15) id = 'rock'; else if (y < .45 && dist[k] > 2 && tp > .1) id = 'beach';
      else if (mo > .66 && y < 2.2 && sl < .35 && dist[k] < 6 && tp > .3) id = 'marsh'; else if (tp < .2) id = 'tundra'; else if (tp < .4) id = mo > .36 ? 'taiga' : 'plains'; else if (tp < .66) id = mo > .52 ? 'forest' : mo < .2 ? 'savanna' : 'plains'; else id = mo > .62 ? 'jungle' : mo > .43 ? 'savanna' : 'desert';
      const bi = this.biome[k] = B[id], P = BIOMES[bi]; this.base[k] = this.wet[k] = clamp(P.wet + (mo - .5) * .2 + river * .4, .05, 1);
      const grove = clamp((m(i * .11 + 60, j * .11, 2) - .27) * 3.4, 0, 1.35), dens = P.trees * grove + (id === 'desert' || id === 'savanna' || id === 'plains' ? river * .16 : 0);
      if (this.wd[k] < .05 && y > .3 && sl < 1.7 && hash(k, 1) < dens) this.tree[k] = .55 + hash(k, 2) * .45;
    }
    if (this.opts?.nb) this.newlands(B, m);
    this.tree0.set(this.tree);
  }
  y(x, z) {
    x = clamp(x, 0, N - .001); z = clamp(z, 0, N - .001); const i = x | 0, j = z | 0, u = x - i, w = z - j, a = j * V + i, h = this.h;
    return u + w <= 1 ? h[a] + (h[a + 1] - h[a]) * u + (h[a + V] - h[a]) * w : h[a + V + 1] + (h[a + V] - h[a + V + 1]) * (1 - u) + (h[a + 1] - h[a + V + 1]) * (1 - w);
  }
  inside(i, j) { return i >= 0 && j >= 0 && i < N && j < N; }
  tile(x, z) { return clamp(z | 0, 0, N - 1) * N + clamp(x | 0, 0, N - 1); }
  surface(x, z) { const k = this.tile(x, z); return this.wd[k] > .02 ? this.th[k] + this.wd[k] : this.y(x, z); }
  okTile(k) { return this.wd[k] < .8 && this.th[k] > -.6 && this.ts[k] < 3.6; }
  walk(i, j) { return this.inside(i, j) && this.okTile(j * N + i); }
  dry(i, j) { return this.walk(i, j) && this.wd[j * N + i] < .06; }
  canBuild(i, j) { if (!this.dry(i, j)) return false; const k = j * N + i; return !this.at[k] && this.th[k] > .2 && this.ts[k] < 2.3 && !this.fire[k]; }
  // one shovelful at one corner of the ground. Refused if it would leave a place nobody could walk
  dig(a, d) { const i = a % V, j = a / V | 0; if (i < 2 || j < 2 || i > N - 2 || j > N - 2) return false; const T4 = [(j - 1) * N + i - 1, (j - 1) * N + i, j * N + i - 1, j * N + i], ok = T4.map(k => this.okTile(k)), was = this.h[a]; this.h[a] += d; this.refresh(i - 1, j - 1, i, j); if (T4.some((k, n) => ok[n] && !this.okTile(k))) { this.h[a] = was; this.refresh(i - 1, j - 1, i, j); return false; } for (const k of T4) { if (this.tree[k]) this.setTree(k, 0); if (this.wd[k] < .05) this.trail[k] = Math.max(this.trail[k], .42); } this.dug.add(a); return true; }
  // let water stand at one corner, and make the ground around it green
  pour(a, l, way = 0) { for (const s of [0, 1, -1, V, -V, V + 1, V - 1, 1 - V, -1 - V]) { const q = a + s; if (s === 0 || this.wl[q] < -50 && this.h[q] > l - .5) { this.wl[q] = l; if (way) { this.flow[q * 2] = Math.abs(way) === 1 ? way : 0; this.flow[q * 2 + 1] = Math.abs(way) === V ? Math.sign(way) : 0; } } } const i = a % V, j = a / V | 0; this.refresh(i - 2, j - 2, i + 1, j + 1); this.wlV++; this.moisten(i, j); this.dug.add(a); }
  moisten(i, j) { this.each(i, j, 4, (x, z, k, d) => { if (this.damp[k] || this.th[k] < .05) return; this.damp[k] = 1; this.base[k] = Math.min(1, this.base[k] + .34 * (1 - d / 6)); }); }
  setTree(k, v) { this.tree[k] = v; this.dirty.add(((k / N | 0) / CH | 0) * (N / CH) + ((k % N) / CH | 0)); }
  // which places can be walked between. Most digging changes nothing about that, so the ground is looked over first and the slow part only done when it did
  findRegions() {
    const T = N * N, m = this.mask2 || (this.mask2 = new Uint8Array(T)), o = this.mask || (this.mask = new Uint8Array(T).fill(255)), wd = this.wd, th = this.th, ts = this.ts, sp = this.span; let same = this.maskW === this.wlV, wet = !same;
    for (let k = 0; k < T; k++) { const d = wd[k]; m[k] = (d < .8 && th[k] > -.6 && ts[k] < 3.6 ? 1 : 0) | (d > .3 ? 2 : 0) | (d > .42 ? 4 : 0) | (d >= 1 ? 8 : 0); } if (sp) for (const k of sp.keys()) m[k] |= 1;
    for (let k = 0; k < T; k++) if (m[k] !== o[k]) { same = false; if ((m[k] ^ o[k]) & 6) { wet = true; break; } } if (same) return false; this.mask = m; this.mask2 = o; this.maskW = this.wlV; if (wet) this.wetV = (this.wetV || 0) + 1;
    const r = this.region, q = this.queue; r.fill(0); this.sizes = [0]; let id = 0;
    for (let s = 0; s < T; s++) { if (r[s] || !(m[s] & 1)) continue; let a = 0, b = 0; id++; q[b++] = s; r[s] = id;
      while (a < b) { const k = q[a++], i = k % N; if (i && !r[k - 1] && m[k - 1] & 1) { r[k - 1] = id; q[b++] = k - 1; } if (i < N - 1 && !r[k + 1] && m[k + 1] & 1) { r[k + 1] = id; q[b++] = k + 1; } if (k >= N && !r[k - N] && m[k - N] & 1) { r[k - N] = id; q[b++] = k - N; } if (k < T - N && !r[k + N] && m[k + N] & 1) { r[k + N] = id; q[b++] = k + N; } } this.sizes[id] = b; }
    return true;
  }
  shape(x, z, r, amount, replay) {
    for (let j = Math.max(1, Math.ceil(z - r)); j <= Math.min(N - 1, z + r); j++) for (let i = Math.max(1, Math.ceil(x - r)); i <= Math.min(N - 1, x + r); i++) { const d = Math.hypot(i - x, j - z) / r; if (d < 1) { const f = 1 - d * d; this.h[j * V + i] = clamp(this.h[j * V + i] + amount * f * f, -7, MAXH); } }
    this.touched(x, z, r, replay);
  }
  touched(x, z, r, replay) { this.refresh(x - r - 1 | 0, z - r - 1 | 0, x + r + 1 | 0, z + r + 1 | 0); this.each(x, z, r + 1, (i, j, k) => this.suit(k));
    if (!replay) { this.each(x, z, r + 1, (i, j, k) => { if (this.tree[k] && (this.wd[k] > .1 || this.ts[k] > 2.4)) this.setTree(k, 0); else if (this.tree[k]) this.setTree(k, this.tree[k]); }); this.findRegions(); }
  }
  // ground lifted out of the sea takes the climate of its latitude; ground sunk below it becomes sea
  suit(k) { const y = this.th[k], b = this.biome[k]; if (y > .05 && b === 0) { const t = this.temp[k]; this.dye(k, y < .4 && t > .1 ? 1 : t < .02 ? 11 : t < .2 ? 8 : t < .4 ? 7 : t < .7 ? 2 : 6); } else if (y < -.05 && b !== 0) this.dye(k, 0); }
  dye(k, b) { const t = [null, .5, .5, .52, .82, .86, .68, .28, .12, .5, .35, -.15, .52, .76, .5][b]; this.biome[k] = b; this.dyed[k] = b + 1; if (t !== null) this.temp[k] = t; this.base[k] = this.wet[k] = BIOMES[b].wet; }
  // brush: pull the ground toward a height, or toward the average around it
  toward(x, z, r, to, k = .5) { if (to === undefined) { let s = 0, n = 0; for (let j = Math.max(1, Math.ceil(z - r)); j <= Math.min(N - 1, z + r); j++) for (let i = Math.max(1, Math.ceil(x - r)); i <= Math.min(N - 1, x + r); i++) if (Math.hypot(i - x, j - z) < r) { s += this.h[j * V + i]; n++; } to = s / Math.max(1, n); } for (let j = Math.max(1, Math.ceil(z - r)); j <= Math.min(N - 1, z + r); j++) for (let i = Math.max(1, Math.ceil(x - r)); i <= Math.min(N - 1, x + r); i++) { const d = Math.hypot(i - x, j - z) / r, a = j * V + i; if (d < 1) this.h[a] += (to - this.h[a]) * k * (1 - ss(.45, 1, d)); } this.touched(x, z, r); }
  // what the player has changed, packed small: height differences and repainted climate
  saveLand() { const o = []; let last = 0; for (let a = 0; a < V * V; a++) { const d = Math.round((this.h[a] - this.h0[a]) * 50); if (d) { o.push((a - last).toString(36) + '.' + d.toString(36)); last = a; } } const p = []; let v = this.dyed[0], n = 0; for (const x of this.dyed) { if (x === v) n++; else { p.push(v + '.' + n.toString(36)); v = x; n = 1; } } p.push(v + '.' + n.toString(36)); const q = []; last = 0; for (let a = 0; a < V * V; a++) if (this.wl[a] !== this.wl0[a]) { q.push((a - last).toString(36) + '.' + Math.round(this.wl[a] * 50).toString(36)); last = a; } return [o.join(','), p.join(','), q.join(',')]; }
  loadLand([h, p, wl]) { const W = []; if (wl) { let a = 0; for (const q of wl.split(',')) { const [g, d] = q.split('.'); a += parseInt(g, 36); this.wl[a] = parseInt(d, 36) / 50; W.push(a); } } let a = 0; if (h) for (const q of h.split(',')) { const [g, d] = q.split('.'); a += parseInt(g, 36); this.h[a] = this.h0[a] + parseInt(d, 36) / 50; } this.refresh(0, 0, N - 1, N - 1); let k = 0; for (const q of p.split(',')) { const [v, n] = q.split('.'), e = k + parseInt(n, 36); if (+v) for (let m = k; m < e; m++) this.dye(m, v - 1); k = e; } for (const a of W) this.moisten(a % V, a / V | 0); }
  // cut a shelf into a steep place so a village can stand on it
  level(x, z, r, to, replay) { for (let j = Math.max(1, Math.ceil(z - r * 1.6)); j <= Math.min(N - 1, z + r * 1.6); j++) for (let i = Math.max(1, Math.ceil(x - r * 1.6)); i <= Math.min(N - 1, x + r * 1.6); i++) { const d = Math.hypot(i - x, j - z) / r, a = j * V + i, f = 1 - ss(.75, 1.6, d); this.h[a] += (to + (this.h[a] - to) * .25 - this.h[a]) * f; } this.refresh(x - r * 1.6 - 1 | 0, z - r * 1.6 - 1 | 0, x + r * 1.6 + 1 | 0, z + r * 1.6 + 1 | 0); if (!replay) this.findRegions(); }
  each(x, z, r, fn) { const J = Math.min(N - 1, z + r), I = Math.min(N - 1, x + r), i0 = Math.max(0, Math.floor(x - r)); for (let j = Math.max(0, Math.floor(z - r)); j <= J; j++) for (let i = i0; i <= I; i++) { const u = i + .5 - x, v = j + .5 - z, d = Math.sqrt(u * u + v * v); if (d <= r) fn(i, j, j * N + i, d); } }
  clear(x0, z0, x1, z1) { const d = Math.sqrt((x1 - x0) ** 2 + (z1 - z0) ** 2), n = Math.ceil(d * 2); for (let s = 1; s <= n; s++) { const i = Math.floor(x0 + (x1 - x0) * s / n), j = Math.floor(z0 + (z1 - z0) * s / n); if (!this.dry(i, j) || this.block[j * N + i]) return false; } return true; }
  // straight line when possible, otherwise A* over tiles (people wade shallow rivers but would rather not)
  path(x0, z0, x1, z1, max = 14000) {
    if (this.clear(x0, z0, x1, z1)) return [[x1, z1]];
    const s = this.tile(x0, z0), t = this.tile(x1, z1); if (!this.region[s] || this.region[s] !== this.region[t]) return null;
    const g = new Map([[s, 0]]), from = new Map(), room = max > 20000 ? 260000 : 40000, heap = new Heap(room), tx = t % N, tz = t / N | 0, done = new Set(); heap.push(0, s);
    while (heap.n && heap.n < room - 100) {
      const k = heap.pop(); if (done.has(k)) continue; done.add(k); if (done.size > max) return null;
      if (k === t) { const out = [[x1, z1]]; let c = from.get(k); while (c !== undefined && c !== s) { out.push([c % N + .5, (c / N | 0) + .5]); c = from.get(c); } return out.reverse(); }
      const i = k % N, j = k / N | 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b || !this.walk(i + a, j + b)) continue; if (a && b && (!this.walk(i + a, j) || !this.walk(i, j + b))) continue; const q = k + b * N + a, c = g.get(k) + (a && b ? 1.41 : 1) + (this.wd[q] > .06 ? 3 : 0) + this.ts[q] * .5 + (this.block[q] ? 30 : 0) - (this.trail[q] > .3 ? .15 : 0); if (c < (g.get(q) ?? 1e9)) { g.set(q, c); from.set(q, k); heap.push(c + Math.hypot(i + a - tx, j + b - tz), q); } }
    }
    return null;
  }
}
