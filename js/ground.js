// Footprints: how much ground everything takes up, so nothing is built through anything else and every floor sits flush on level earth.
import { N } from './config.js';
const V = N + 1, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = (a, b) => Math.sqrt(a * a + b * b);
// half width, how far it reaches behind, how far in front (steps and awnings included)
const FOOT = { 'w:colossus': [1, 1, 1], 'w:liberty': [1, 1, 1], 'w:arch': [1.05, .52, .52], 'w:clock': [.56, .56, .56], 'w:spire': [.9, .9, .9], 'w:needle': [.55, .55, .55], 'w:pagoda': [1.18, 1.18, 1.18], house: [.9, .72, .94], manor63: [1.58, .95, 1.05], hall: [1.65, 1.5, 1.72], shrine: [1.18, 1.05, 1.18], center: [1, 1, 1], farm: [.49, .49, .49], camp: [1.72, 1.6, 1.55], post: [1.26, 1, 1.32], jail: [.67, .55, .57], healer: [.54, .6, .64], brewery: [.72, .48, .52], bank: [.66, .54, .82], smith: [.76, .6, .78], armory: [.86, .6, .9], butcher: [.7, .62, .88], works: [.73, .57, .94], tavern: [.78, .64, .95], fishery: [.7, .55, .72], mill: [.8, .46, .65], waterworks: [.45, .45, .5], lumber: [.95, .6, .75], mine: [.8, .62, .95], park: [1.28, 1.28, 1.28], bath: [.92, .62, .92], lighthouse: [.44, .44, .5], library: [.95, .6, .98], court: [.98, .62, .98], observatory: [.62, .62, .85], playground: [.92, .85, .75], lab: [.92, .62, .75], mail: [.75, .52, .75], firehouse: [.82, .55, .75], museum: [1.05, .65, 1], greenhouse: [.92, .66, .78], stadium: [1.62, 1.42, 1.5], arena: [2.72, 2.6, 1.95], power: [1.1, .6, .75], field: [.52, .42, .5], ranch: [.72, .52, .62], orchard: [.42, .34, .4], coop: [.44, .34, .4], cookhouse: [.82, .52, 1.22], granary: [.78, .6, .7], smokehouse: [.62, .5, .66], bakery: [.78, .54, .98], restaurant: [.86, .56, 1.24], dairy: [.78, .56, .72], cannery: [1, .6, .74] , potter: [.8, .58, .64], apothecary: [.57, .47, .77], stable: [.92, .4, 1], tailor: [.61, .48, .82], inn: [.77, .57, .9], gym: [.72, .45, 1.04], barber: [.52, .45, .8], dice: [.75, .54, 1], orphans: [.77, .51, 1.13], press: [.72, .55, .82], zoo: [1.37, 1.12, 1.12], radio: [.58, .49, .7] }, SHOP = [.9, .72, .92], BIG = [1.42, 1.42, 1.62];
export const footOf = k => FOOT[k] || (k.startsWith('w:') ? BIG : SHOP);
// how much larger than its model each landmark is built. A grown person is .3 tall, so a lighthouse of 5 is nearly thirty metres
export const SIZE = { zoo: 1.15, lighthouse: 2.1, observatory: 1.3, power: 1.45, stadium: 1.5, arena: 1.2, museum: 1.4, park: 1.2, greenhouse: 1.2, court: 1.3, school: 1.3, library: 1.35, bank: 1.3, bath: 1.3, clinic: 1.25, healer: 1.2, tavern: 1.15, inn: 1.25, works: 1.3, cannery: 1.25, lab: 1.2, firehouse: 1.15, police: 1.2, armory: 1.12, brewery: 1.15, jail: 1.15, orphans: 1.2, gym: 1.15, press: 1.15, store: 1.12, radio: 1.15, 'w:circle': 1.35, 'w:idol': 1.7, 'w:ziggurat': 1.8, 'w:pyramid': 2.3, 'w:colossus': 2, 'w:liberty': 2.1, 'w:arena': 1.7, 'w:pagoda': 1.35, 'w:library': 1.2, 'w:cathedral': 1.5, 'w:arch': 1.15, 'w:domes': 1.35, 'w:clock': 1.15, 'w:glass': 1.35, 'w:opera': 1.3, 'w:spire': 1.6, 'w:needle': 1.8, 'w:stadium': 1.8 };
export function box(kind, x, z, face = 0, pad = 0, sz = SIZE[kind] || 1) { let [w, b, f] = footOf(kind); w *= sz; b *= sz; f *= sz; const s = Math.sin(face), c = Math.cos(face), m = (f - b) / 2; return { x: x + s * m, z: z + c * m, s, c, w: w + pad, d: (f + b) / 2 + pad }; }
export const boxOf = (b, pad = 0) => box(b.es63?.r > 1 ? 'manor63' : b.kind, b.x, b.z, b.kind === 'farm' ? 0 : b.face || 0, pad, b.sz || 1);
export function inside(q, x, z, pad = 0) { const u = x - q.x, v = z - q.z; return Math.abs(u * q.c - v * q.s) < q.w + pad && Math.abs(u * q.s + v * q.c) < q.d + pad; }
export function hit(a, b) { // do two turned boxes overlap
  const X = b.x - a.x, Z = b.z - a.z; if (X * X + Z * Z > (a.w + a.d + b.w + b.d) ** 2) return false; const c = Math.abs(a.c * b.c + a.s * b.s), s = Math.abs(a.s * b.c - a.c * b.s);
  return Math.abs(X * a.c - Z * a.s) < a.w + b.w * c + b.d * s && Math.abs(X * a.s + Z * a.c) < a.d + b.w * s + b.d * c && Math.abs(X * b.c - Z * b.s) < b.w + a.w * c + a.d * s && Math.abs(X * b.s + Z * b.c) < b.d + a.w * s + a.d * c;
}
const at = (q, u, v) => [q.x + u * q.w * q.c + v * q.d * q.s, q.z - u * q.w * q.s + v * q.d * q.c], RIM = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
const GRID = []; for (let u = -3; u <= 3; u++) for (let v = -3; v <= 3; v++) GRID.push([u / 3, v / 3]);
const STEEP = .55;
export const stepRun = dy => Math.min(.6, .1 + dy * .85);
const LEVEL = new Set(['mine', 'stadium', 'arena', 'park', 'camp', 'post', 'power', 'greenhouse', 'fishery', 'jetty', 'outpost', 'cemetery', 'plaza']);
export function rise(w, q) { let a = 1e9, b = -1e9; for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) { const p = at(q, u / 2, v / 2), y = w.y(p[0], p[1]); if (y < a) a = y; if (y > b) b = y; } return [a, b]; }
// the outline of a standing building, worked out once
const BOXES = new WeakMap(), kept = b => { let e = BOXES.get(b); if (!e || e.x !== b.x || e.z !== b.z || e.f !== b.face || e.s !== b.sz || e.k !== b.kind || e.r !== b.es63?.r) BOXES.set(b, e = { x: b.x, z: b.z, f: b.face, s: b.sz, k: b.kind, r: b.es63?.r, q: boxOf(b) }); return e.q; };
export function grounding(Sim) {
  Object.assign(Sim.prototype, {
    // may this stand here without touching a building, a wall, a street, a statue or a grave
    clear(c, kind, x, z, face = 0, o = {}) {
      const w = this.world, B = box(kind, x, z, face, .07), farm = kind === 'farm';
      const far = B.w + B.d; for (const b of this.builds) if (b !== o.me && Math.abs(b.x - x) < 11 && Math.abs(b.z - z) < 11 && !(farm && b.kind === 'farm')) { const q = kept(b), u = q.x - B.x, v = q.z - B.z, r = far + q.w + q.d; if (u * u + v * v < r * r && !o.over?.(b) && hit(B, q)) return false; }
      if (!o.me && !o.steep && !farm && kind !== 'mine') { const [lo, hi] = rise(w, B); if (hi - lo > (kind.startsWith('w:') ? 2.2 : 1)) return false; }
      const G = B.w + B.d > 3.2 ? GRID : RIM; if (!o.dry) for (const [u, v] of G) { if (kind === 'fishery' && v > 0) continue; const [a, b] = at(B, u, v); if (!w.dry(a | 0, b | 0) || w.th[w.tile(a, b)] < .12) return false; }
      for (const q of this.civs) { if (q.gone || hyp(q.x - x, q.z - z) > 26) continue; const P = this.plan(q), h = P.where(x - q.x, z - q.z); for (const [u, v] of G) { const [a, b] = at(B, u, v), e = P.where(a - q.x, b - q.z); if (e.ring !== h.ring || e.wall < .46) return false; }
        if (q.yard && hit(B, { x: q.yard[0], z: q.yard[1], s: 0, c: 1, w: 2.3, d: 2.4 })) return false; if (q.statues) for (const s of q.statues) if (inside(B, s[0], s[1], .36 * (s[7] || 1))) return false;
        if (!o.lanes && P.lots && !(kind === 'hall' || o.me)) for (const l of P.lots) if (inside(B, q.x + l[0], q.z + l[1], 1.9)) return false; if (!o.roads) { let n = o.lanes || 0; for (const s of P.street) if (inside(B, q.x + s[0], q.z + s[1], .26) && --n < 0) return false; } }
      return true;
    },
    // room for something small and round: a statue, a lamp, a grave
    open(x, z, r, roads) { for (const b of this.builds) if (Math.abs(b.x - x) < 9 && Math.abs(b.z - z) < 9 && inside(boxOf(b), x, z, r)) return false; for (const q of this.civs) { if (q.gone || hyp(q.x - x, q.z - z) > 26) continue; const P = this.plan(q); if (P.where(x - q.x, z - q.z).wall < r + .25) return false; if (P.lots) for (const l of P.lots) if (hyp(q.x + l[0] - x, q.z + l[1] - z) < 2.1 + r) return false; if (roads) for (const s of P.street) if (hyp(q.x + s[0] - x, q.z + s[1] - z) < r + .3) return false; } return true; },
    // which tiles lie under roofs: no trees, rocks or grass there
    shade(b, n) { const w = this.world, q = boxOf(b, .3), r = q.w + q.d; for (let j = Math.floor(q.z - r); j <= q.z + r; j++) for (let i = Math.floor(q.x - r); i <= q.x + r; i++) { if (!w.inside(i, j) || !hit(q, { x: i + .5, z: j + .5, s: 0, c: 1, w: .5, d: .5 })) continue; const k = j * N + i; w.cover[k] += n; if (n > 0) w.setTree(k, 0); } },
    touch(x, z, r) { const q = this.reshaped; if (!q) this.reshaped = [x, z, r]; else { const d = hyp(q[0] - x, q[1] - z); if (d + r > q[2]) q[2] = d + r; } this.terrainV++; },
    // the ground each corner should have so a floor lies flat on it
    bed(b, spill = 1.1, soft = 0) {
      const w = this.world, q = boxOf(b), R = hyp(q.w, q.d) + .8 + spill, O = this.builds.filter(o => o !== b && o.kind !== 'farm' && Math.abs(o.x - b.x) < 11 && Math.abs(o.z - b.z) < 11).map(o => boxOf(o)), L = [], d0 = (i, j) => { const u = i - q.x, v = j - q.z; return Math.max(Math.abs(u * q.c - v * q.s) - q.w, Math.abs(u * q.s + v * q.c) - q.d) - .72; }; let to = 0, n = 0; for (const [u, v] of RIM) { const p = at(q, u, v); to += w.y(p[0], p[1]); n++; } to /= n; { let m = 1; for (const o of O) if (hyp(o.x - q.x, o.z - q.z) < 3.2) { const y = w.y(o.x, o.z); if (Math.abs(y - to / m) < .7) { to += y; m++; } } to = Math.max(.16, to / m); }
      for (let j = Math.ceil(q.z - R); j <= q.z + R; j++) for (let i = Math.ceil(q.x - R); i <= q.x + R; i++) { if (i < 2 || j < 2 || i > N - 2 || j > N - 2) continue; const a = j * V + i; if (w.wl[a] > w.h[a] || d0(i, j) > -.7 && O.some(o => inside(o, i, j, .1)) || soft && O.some(o => inside(o, i, j, .6))) continue; const u = i - q.x, v = j - q.z, d = Math.max(Math.abs(u * q.c - v * q.s) - q.w, Math.abs(u * q.s + v * q.c) - q.d) - .72, f = d <= 0 ? 1 : 1 - d / spill; if (f <= 0) continue; const near = O.length && d > -.7 && O.some(o => inside(o, i, j, .72)); L.push([a, w.h[a] + (to - w.h[a]) * (near ? f * .55 : f)]); }
      return L;
    },
    // on flat or gently sloping land a building simply stands on the ground, which is smoothed under it. Only where the hill is truly steep does it get posts or a stone base
    levelSite() { },
    lifts(b) { return b.kind === 'house' || b.kind === 'hall' || b.kind === 'shrine' || !!b.trade && !LEVEL.has(b.kind) && !b.kind.startsWith('w:'); },
    settle(b) {
      const w = this.world, q = boxOf(b), [lo, hi] = rise(w, q), gap = hi - lo; if (gap <= Math.max(.05, (b.flat || 0) + .08)) return false; const up = gap > STEEP && this.lifts(b), ease = up ? 1 - .44 / gap : 1; let a = N, d = N, e = 0, f = 0;
      for (const [k, y] of this.bed(b, up ? .6 : 1.1, up)) { const i = k % V, j = k / V | 0; w.h[k] += (y - w.h[k]) * ease; w.dug.add(k); a = Math.min(a, i); d = Math.min(d, j); e = Math.max(e, i); f = Math.max(f, j); } if (e) w.refresh(a - 1, d - 1, e + 1, f + 1); const r = rise(w, q); b.flat = Math.round((r[1] - r[0]) * 100) / 100; b.lift = up && b.flat > .2 ? 1 : 0; this.touch(b.x, b.z, 5.5); this.buildV++; return true;
    },
    // the floors that stand above the ground, tile by tile, with the steps that lead up to them
    decks() {
      if (this.dk0 && this.t - this.dkT < 1.5 && this.dkV === this.buildV) return this.dk0; this.dkT = this.t; this.dkV = this.buildV; const M = this.dk0 = new Map(), w = this.world; for (const b of this.builds) { if (!b.lift || b.done < .17) continue; const q = boxOf(b, -.05), y = rise(w, boxOf(b))[1], g = w.y(q.x + q.s * (q.d + .16), q.z + q.c * (q.d + .16)); q.y = y; q.run = y - g < .045 ? 0 : stepRun(y - g); const r = q.w + q.d + .7; for (let j = Math.floor(q.z - r); j <= q.z + r; j++) for (let i = Math.floor(q.x - r); i <= q.x + r; i++) if (w.inside(i, j)) { const k = j * N + i; (M.get(k) || M.set(k, []).get(k)).push(q); } } return M;
    },
    // how far above the soil somebody stands at this spot: on a deck, on its steps, or not at all
    aloft(x, z) { const L = this.decks().get(this.world.tile(x, z)); if (!L) return 0; const g = this.world.y(x, z); let t = 0; for (const q of L) { const X = x - q.x, Z = z - q.z, u = Math.abs(X * q.c - Z * q.s), v = X * q.s + Z * q.c; if (u < q.w && Math.abs(v) < q.d) t = Math.max(t, q.y - g); else if (q.run && u < .2 && v >= q.d && v < q.d + q.run) t = Math.max(t, (q.y - g) * (1 - (v - q.d) / q.run)); } return t; },
    // a few finished buildings are checked each second; if the earth under one has moved, it is made level again
    footing(all) { let n = 0; const B = this.builds, m = all ? B.length : Math.min(B.length, 12); for (let k = 0; k < m; k++) { const b = B[(this.fi = ((this.fi || 0) + 1) % B.length)]; if (b.done > .03 && b.kind !== 'farm' && this.settle(b)) n++; if (!all && n > 1) break; } if (n) this.world.findRegions(); },
    // older worlds: move apart whatever was built into something else
    tidy() {
      const rank = b => b.kind === 'center' ? 0 : b.kind === 'hall' ? 1 : b.kind.startsWith('w:') ? 2 : b.kind === 'camp' ? 3 : 4, L = [...this.builds].sort((a, b) => rank(a) - rank(b) || a.id - b.id), ok = new Set();
      for (const b of L) { const c = this.civ(b.civ); if (b.face === undefined) b.face = c ? Math.atan2(c.x - b.x, c.z - b.z) : 0; if (b.kind === 'center') b.face = .4; const o = { me: b, over: q => !ok.has(q), roads: 1, dry: 1 }; if (rank(b) && !this.clear(c, b.kind, b.x, b.z, b.face, o)) { let best = null; for (let r = .15; r < 2.6 && !best; r += .15) for (let a = 0; a < 16 && !best; a++) { const x = b.x + Math.cos(a * .3927) * r, z = b.z + Math.sin(a * .3927) * r, k = this.world.tile(x, z), t = this.world.at[k]; if (rank(b) > 3 && t && t !== b) continue; if (this.clear(c, b.kind, x, z, b.face, { ...o, dry: 0 })) best = [x, z]; }
          if (!best) { for (const k of this.tiles(b)) if (this.world.at[k] === b) this.world.at[k] = null; this.builds.splice(this.builds.indexOf(b), 1); continue; } for (const k of this.tiles(b)) if (this.world.at[k] === b) this.world.at[k] = null; b.x = best[0]; b.z = best[1]; b.i = b.x | 0; b.j = b.z | 0; for (const k of this.tiles(b)) this.world.at[k] = b; } ok.add(b); }
      for (const c of this.civs) if (c.statues) c.statues = c.statues.filter(s => this.open(s[0], s[1], .3));
    },
  });
}
