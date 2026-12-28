// Farmland without corners. A field, pasture or orchard is a patch of ground that starts beside a barn and spreads a step at a time over the best soil
// it can find: round hills, along streams, never through houses or streets. It grows with the town and falls back to grass when nobody needs it.
import { N } from './config.js';
import { boxOf, hit } from './ground.js';
const SPARE = new WeakMap(); // which tiles around a town its plan leaves free, worked out once
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const LAND = new Set(['field', 'ranch', 'orchard', 'coop']);
const STEEP = { field: 1.15, orchard: 1.8, ranch: 2.1, coop: 1.3 };
// membership as a smooth hill: above .5 is inside. A little unevenness keeps every edge hand made
export function cover(b, x, z) { const S = members(b), u = x - .5, v = z - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, m = (p, q) => S.has((j + q) * N + i + p) ? 1 : 0; return (m(0, 0) * (1 - a) + m(1, 0) * a) * (1 - c) + (m(0, 1) * (1 - a) + m(1, 1) * a) * c + (Math.sin(x * 1.9 + z * .8 + b.id) + Math.sin(z * 2.3 - x * .7 + b.id * 2)) * .055; }
export function members(b) { const y = b.yd; if (!b._s || b._s.v !== (y.v || 0) || b._s.T !== y.T) Object.defineProperty(b, '_s', { value: { v: y.v || 0, T: y.T, S: new Set(y.T) }, writable: true, configurable: true, enumerable: false }); return b._s.S; }
export function bounds(b) { let a = 1e9, c = 1e9, d = -1e9, e = -1e9; for (const k of b.yd.T) { const i = k % N, j = k / N | 0; a = Math.min(a, i); d = Math.max(d, i); c = Math.min(c, j); e = Math.max(e, j); } return [a - .5, c - .5, d + 1.5, e + 1.5]; }
// the line around it, as short stretches, leaving a gate on the side facing home and a gap where the barn stands
export function outline(b, sx, sz) {
  const [x0, z0, x1, z1] = bounds(b), d = .5, L = []; for (let z = z0; z < z1; z += d) for (let x = x0; x < x1; x += d) { const f = [cover(b, x, z), cover(b, x + d, z), cover(b, x + d, z + d), cover(b, x, z + d)].map(v => v - .5), P = [], P4 = [[x, z], [x + d, z], [x + d, z + d], [x, z + d]]; for (let e = 0; e < 4; e++) { const g = (e + 1) % 4; if (f[e] > 0 === f[g] > 0) continue; const t = f[e] / (f[e] - f[g]); P.push([P4[e][0] + (P4[g][0] - P4[e][0]) * t, P4[e][1] + (P4[g][1] - P4[e][1]) * t]); } for (let k = 0; k + 1 < P.length; k += 2) if (hyp(P[k][0] - P[k + 1][0], P[k][1] - P[k + 1][1]) > .03) L.push([...P[k], ...P[k + 1]]); }
  const q = boxOf(b, -.02), box = s => { const X = (s[0] + s[2]) / 2 - q.x, Z = (s[1] + s[3]) / 2 - q.z; return Math.abs(X * q.c - Z * q.s) < q.w && Math.abs(X * q.s + Z * q.c) < q.d; }; let g = null, gd = 1e9; for (const s of L) { const e = hyp(s[0] - sx, s[1] - sz) + (box(s) ? 9 : 0); if (e < gd) { gd = e; g = s; } } const gate = g ? [(g[0] + g[2]) / 2, (g[1] + g[3]) / 2] : null; return { gate, L: L.filter(s => !box(s) && !(gate && hyp((s[0] + s[2]) / 2 - gate[0], (s[1] + s[3]) / 2 - gate[1]) < .3)) };
}
// where the plants stand: rows that run along the slope and bend with it
export function rows(b, gap = .36, step = .27) {
  const y = b.yd, S = new Map(y.T.map((k, n) => [k, n])), [x0, z0, x1, z1] = bounds(b), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, s = Math.sin(y.a), c = Math.cos(y.a), R = hyp(x1 - x0, z1 - z0) / 2 + 1, o = []; for (let v = -R; v < R; v += gap) for (let u = -R; u < R; u += step) { const w = v + Math.sin(u * .55 + b.id) * .3, x = cx + s * u + c * w, z = cz + c * u - s * w; if (cover(b, x, z) < .56) continue; const n = S.get((z | 0) * N + (x | 0)); if (n === undefined) continue; o.push([x, z, n, y.a + Math.cos(u * .55 + b.id) * .16]); } return o;
}
export function lands(Sim) {
  const S0 = Sim.prototype, old = { site: S0.site, tiles: S0.tiles, shade: S0.shade, place: S0.place };
  Object.assign(S0, {
    tiles(b) { const o = old.tiles.call(this, b); return LAND.has(b.kind) && b.yd?.T ? o.concat(b.yd.T) : o; },
    shade(b, n) { old.shade.call(this, b, n); if (LAND.has(b.kind) && b.yd?.T) for (const k of b.yd.T) { this.world.cover[k] += n; if (n > 0) this.world.setTree(k, 0); } },
    // whatever is built takes its ground from the farms around it
    place(c, kind, i, j, done, face, x = i + .5, z = j + .5) { const b = old.place.call(this, c, kind, i, j, done, face, x, z), q = boxOf(b, .3); for (const f of this.builds) if (f !== b && f.yd?.T && hyp(f.x - x, f.z - z) < 16) for (const k of [...f.yd.T]) if (hit(q, { x: k % N + .5, z: (k / N | 0) + .5, s: 0, c: 1, w: .5, d: .5 })) this.cede(f, k); return b; },
    cede(b, k) { const y = b.yd, n = y.T.indexOf(k); if (n < 0) return; const w = this.world; y.T.splice(n, 1); y.v = (y.v || 0) + 1; w.cover[k]--; if (w.at[k] === b) w.at[k] = null; },
    // may this tile be farmed
    arable(c, b, k, kind = b.kind) {
      const w = this.world, i = k % N, j = k / N | 0, x = i + .5, z = j + .5; if (i < 3 || j < 3 || i > N - 4 || j > N - 4 || w.at[k] || w.cover[k] && !(b && w.cover[k] === 1 && hit(boxOf(b, .3), { x, z, s: 0, c: 1, w: .5, d: .5 })) || w.block[k] || w.rim[k] || w.road?.[k] || w.wd[k] > .04 || w.th[k] < .1 || w.ts[k] > STEEP[kind] || w.region[k] !== w.region[w.tile(c.x, c.z)] || hyp(x - c.x, z - c.z) < 4.6) return false;
      const P = this.plan(c); let G = SPARE.get(c); if (!G || G.P !== P || G.x !== c.x || G.z !== c.z) SPARE.set(c, G = { P, x: c.x, z: c.z, m: new Map() }); let v = G.m.get(k); if (v === undefined) { v = P.where(x - c.x, z - c.z).wall >= .95 && !P.street.some(s => hyp(c.x + s[0] - x, c.z + s[1] - z) < .85) && !P.slots.some(g => g.some(s => hyp(c.x + s[0] - x, c.z + s[1] - z) < 1.35)); G.m.set(k, v); } if (!v) return false; if (c.yard && hyp(c.yard[0] - x, c.yard[1] - z) < 3.4) return false; if (c.statues) for (const s of c.statues) if (hyp(s[0] - x, s[1] - z) < .9) return false; return true;
    },
    // add the best piece of ground next to it
    spread(c, b) {
      const w = this.world, y = b.yd, S = members(b), R = this.rand, C = new Set(), s = Math.sin(y.a), o = Math.cos(y.a); const from = y.T.length ? y.T : [b.j * N + b.i]; for (const k of from) for (const d of [1, -1, N, -N]) if (!S.has(k + d)) C.add(k + d); if (y.T.length < 2) for (const d of [N + 1, N - 1, 1 - N, -N - 1, 2, -2, 2 * N, -2 * N]) C.add(b.j * N + b.i + d); let best = -1, bs = -1e9; const h0 = w.th[w.tile(b.x, b.z)];
      for (const k of C) { if (!this.arable(c, b, k)) continue; const x = k % N + .5, z = (k / N | 0) + .5, u = (x - b.x) * s + (z - b.z) * o, v = (x - b.x) * o - (z - b.z) * s; let n = 0; for (const d of [1, -1, N, -N]) if (S.has(k + d)) n++; const e = w.wet[k] * (b.kind === 'ranch' ? 1 : 2.4) - w.ts[k] * 1.5 + n * .75 - hyp(u * .75, v * 1.15) * .22 - Math.abs(w.th[k] - h0) * .5 - (w.tree[k] ? .35 : 0) + R() * .9; if (e > bs) { bs = e; best = k; } }
      if (best < 0) { y.full = this.t + 60; return false; } if (w.tree[best]) { w.setTree(best, 0); c.wood += .5; } y.T.push(best); y.v = (y.v || 0) + 1; w.at[best] = b; w.cover[best]++; return true;
    },
    // let the piece farthest out go wild again
    shed(b) { const y = b.yd; let k = -1, m = -1; const S = members(b); for (const t of y.T) { let n = 0; for (const d of [1, -1, N, -N]) if (S.has(t + d)) n++; const e = hyp(t % N + .5 - b.x, (t / N | 0) + .5 - b.z) - n * 1.2; if (e > m || k < 0) { m = e; k = t; } } if (k >= 0) this.cede(b, k); },
    sortRows(b) { const y = b.yd, s = Math.sin(y.a), o = Math.cos(y.a), f = k => { const x = k % N, z = k / N | 0; return Math.round(x * o - z * s) * 100 + (x * s + z * o); }; y.T.sort((p, q) => f(p) - f(q)); y.v = (y.v || 0) + 1; },
    // a first look at a new farm: which way the slope runs, then the first few pieces
    stake(c, b, n) { const w = this.world, gx = w.y(b.x + 2.5, b.z) - w.y(b.x - 2.5, b.z), gz = w.y(b.x, b.z + 2.5) - w.y(b.x, b.z - 2.5); b.yd.a = hyp(gx, gz) > .25 ? Math.atan2(-gz, gx) : (b.face || 0) + 1.5708 + (this.rand() - .5) * .8; b.yd.a = Math.round(b.yd.a * 100) / 100; for (let k = 0; k < n; k++) if (!this.spread(c, b)) break; this.sortRows(b); },
    // how much land a farm should have
    wants(c, b, n) { const pop = c.pop || 9, k = b.kind, hungry = c.food < pop ? 1.25 : c.food > pop * 5.5 ? .72 : 1; return Math.round(clamp(k === 'field' ? pop * .46 * hungry / n : k === 'ranch' ? 8 + pop * .16 / n : k === 'orchard' ? 6 + pop * .1 / n : 3 + pop * .025, k === 'coop' ? 3 : 6, k === 'field' ? 32 : k === 'ranch' ? 26 : k === 'orchard' ? 18 : 6)); },
    tending(c, b, n) {
      const y = b.yd, w = this.world, idle = b.kind !== 'field' || y.g <= 0 && y.t <= .5; for (const k of y.T) if (w.wd[k] > .3 || w.block[k] || w.rim[k] || w.at[k] !== b) { this.cede(b, k); break; }
      if (!idle || (y.nx || 0) > this.t) return; y.nx = Math.round(this.t + 5 + this.rand() * 5); const want = this.wants(c, b, n), m = y.T.length; if (m < want && !(y.full > this.t)) { if (this.spread(c, b)) { if (b.kind === 'field') { y.t *= m / (m + 1); this.sortRows(b); } } } else if (m > want * 1.35 + 2) { this.shed(b); }
    },
    // good ground for a farm: gentle, green, near water, outside the crowd
    site(c, kind) {
      if (!LAND.has(kind)) return old.site.call(this, c, kind); const w = this.world, R = this.rand, coop = kind === 'coop'; let b = null, bs = -1e9; const mine = this.builds.filter(b => b.civ === c.id);
      for (let n = 0; n < 420; n++) { const a = R() * 6.283, d = (coop ? 4.5 : 6.5) + Math.sqrt(R()) * (n > 220 ? 24 : coop ? 9 : 15), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d, i = x | 0, j = z | 0; if (!w.inside(i - 4, j - 4) || !w.inside(i + 4, j + 4)) continue; const k = j * N + i; if (!w.canBuild(i, j) || !this.arable(c, null, k, kind)) continue; let good = 0, wet = 0, flat = 0, r = coop ? 1 : 2; for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) { const t = k + q * N + p; if (w.wd[t] < .04 && w.ts[t] < STEEP[kind] && !w.at[t] && !w.cover[t] && !w.rim[t]) good++; wet += w.wet[t]; flat += w.ts[t]; } const A = (2 * r + 1) ** 2; if (good < A * .62) continue; const e = this.plan(c).where(x - c.x, z - c.z), v = -(e.ring ? e.ring > 1 ? 0 : coop ? .5 : 2 : 7) + good / A * 4 + wet / A * (kind === 'ranch' ? 1 : 3.4) - flat / A * (kind === 'orchard' ? .4 : 1.3) - d * (coop ? .16 : .09) + (kind === 'ranch' ? Math.min(3, near(mine, 'house', x, z)) * .2 : 0) + R() * .7; if (v <= bs) continue; { let ok = 0; for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) if (this.arable(c, null, k + q * N + p, kind)) ok++; if (ok < A * .6) continue; } const face = Math.atan2(c.x - x, c.z - z); if (!this.clear(c, kind, x, z, face)) continue; bs = v; b = [i, j, face, x, z]; } return b;
    },
  });
  const near = (L, k, x, z) => { let m = 9; for (const b of L) if (b.kind === k) m = Math.min(m, hyp(b.x - x, b.z - z)); return m; };
}
