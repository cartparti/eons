// Bodies in a solid world. Nobody walks through a wall: people go round buildings, use the door, climb what is in the way, jump streams and swim where it is deep.
import { N } from './config.js';
import { boxOf } from './ground.js';
import { outline } from './land.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), OPEN = new Set(['farm', 'center', 'park', 'playground', 'camp', 'post', 'stadium', 'arena', 'orchard', 'w:arch', 'w:circle']), INNER = new Set(['bed', 'cell', 'led', 'held', 'hide', 'snatch', 'chained']);
export function bodies(Sim, Society) {
  const S0 = Sim.prototype, P = Society.prototype, live = S0.live, go = S0.go, walk = P.walk, end = P.end;
  S0.go = function (p, x, z, ...r) { [x, z] = this.beside(x, z, p); const ok = go.call(this, p, x, z, ...r); if (ok) { p.ax = x; p.az = z; } return ok; };
  P.walk = function (p, x, z, v, dt) { if (!INNER.has(p.plot?.k)) [x, z] = this.sim.beside(x, z, p); p.ax = x; p.az = z; return walk.call(this, p, x, z, v, dt); };
  P.end = function (p) { p.ax = undefined; end.call(this, p); };
  Object.assign(S0, {
    // which walls stand near each tile
    solids() {
      if (this.walls0 && this.t - this.wallT < 1.5) return this.walls0; this.wallT = this.t; const M = this.walls0 = new Map(), w = this.world, add = q => { const r = q.w + q.d; for (let j = Math.floor(q.z - r); j <= q.z + r; j++) for (let i = Math.floor(q.x - r); i <= q.x + r; i++) { if (!w.inside(i, j)) continue; const k = j * N + i; let L = M.get(k); if (!L) M.set(k, L = []); L.push(q); } };
      for (const b of this.builds) { if ((b.kind === 'ranch' || b.kind === 'coop') && b.done >= 1 && b.yd?.T?.length) { const c = this.civ(b.civ) || b; if (!b._f || b._f.v !== b.yd.v) Object.defineProperty(b, '_f', { value: { v: b.yd.v, L: outline(b, c.x, c.z).L }, writable: true, configurable: true, enumerable: false }); for (const [x0, z0, x1, z1] of b._f.L) { const l = hyp(x1 - x0, z1 - z0) || 1; add({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, s: -(z1 - z0) / l, c: (x1 - x0) / l, w: l / 2 + .01, d: .035, wall: 1 }); } }
      if (b.done < (b.lift ? .17 : .45) || OPEN.has(b.kind)) continue; if (b.lift) { const q = boxOf(b, -.04); q.id = b.id; q.lift = { house: .22, restaurant: .5, cookhouse: .48 }[b.kind] || .28; add(q); continue; } const q = boxOf(b, -.13), f = { house: .11, restaurant: .36, cookhouse: .34, bakery: .2 }[b.kind] || .15; q.x -= q.s * f; q.z -= q.c * f; q.d -= f; q.id = b.id; add(q); }
      for (const c of this.civs) if (!c.gone && c.statues) for (const s of c.statues) { const r = (s[6] === 9 ? .6 : .22) * (s[7] || 1), f = s[8] || 0; add({ x: s[0], z: s[1], s: Math.sin(f), c: Math.cos(f), w: r, d: r, post: 1 }); }
      for (const c of this.civs) if (!c.gone && c.walls && (c.walls[0] || c.walls[1])) this.plan(c).walls.forEach((ring, k) => { const n = Math.floor(c.walls[k] * ring.length + .001); for (let i = 0; i < n; i++) { const g = ring[i]; if (g.gate || c.breach?.includes(k * 1000 + i)) continue; const e = ring[(i + 1) % ring.length], x = c.x + (g.px + e.px) / 2, z = c.z + (g.pz + e.pz) / 2, dx = e.px - g.px, dz = e.pz - g.pz, l = hyp(dx, dz) || 1; if (w.wd[w.tile(x, z)] > .35 || w.ts[w.tile(x, z)] > 1.35) continue; add({ x, z, s: -dz / l, c: dx / l, w: l / 2, d: .13, wall: 1 }); } });
      return M;
    },
    // a spot that falls against a wall is moved just clear of it, on the side it is nearest to; a spot well inside means going in
    beside(x, z, p) { const L = this.solids().get(this.world.tile(x, z)); if (L) for (const q of L) { if (q.wall) continue; const X = x - q.x, Z = z - q.z; if (q.post) { const l = hyp(X, Z), r = q.w * 1.25 + .06; if (l < r) { const a = l > .01 ? Math.atan2(X, Z) : (p?.id || 0); x = q.x + Math.sin(a) * r; z = q.z + Math.cos(a) * r; } continue; } const u = X * q.c - Z * q.s, v = X * q.s + Z * q.c, a = q.w - Math.abs(u), b = q.d - Math.abs(v); if (a <= 0 || b <= 0 || Math.min(a, b) > .34) continue; let nu = u, nv = v; if (a < b) nu = Math.sign(u) * (q.w + .05); else nv = Math.sign(v) * (q.d + .05); x = q.x + nu * q.c + nv * q.s; z = q.z - nu * q.s + nv * q.c; } return [x, z]; },
    // keep one person out of what is solid. Going in or out of a building always happens at the door
    solid(p, ox, oz, dt) {
      const L = this.solids().get(this.world.tile(p.x, p.z)); if (!L) { p.in = 0; return; } let inn = 0;
      for (const q of L) {
        const X = p.x - q.x, Z = p.z - q.z; if (q.post) { const l = hyp(X, Z), r = q.w * 1.2; if (l >= r) continue; const mx = p.x - ox, mz = p.z - oz, side = X * mz - Z * mx > 0 ? 1 : -1, a = (l > .01 ? Math.atan2(X, Z) : p.id) - side * Math.min(.5, Math.max(hyp(mx, mz), dt * .3) / r); p.x = q.x + Math.sin(a) * r; p.z = q.z + Math.cos(a) * r; continue; } const u = X * q.c - Z * q.s, v = X * q.s + Z * q.c; if (Math.abs(u) >= q.w || Math.abs(v) >= q.d) continue; const A = ox - q.x, B = oz - q.z, u0 = A * q.c - B * q.s, v0 = A * q.s + B * q.c, was = Math.abs(u0) < q.w && Math.abs(v0) < q.d;
        if (q.wall) { if (p.army || was || p.hopT > this.t) continue; p.hopT = this.t + 1.3; p.hopH = .55; p.hop0 = this.t; p.act = { k: 'vault', t: this.t }; continue; }
        const t = p.path?.[0] || p.way?.[0] || p.plot?.way?.[0], own = p.ax !== undefined && !p.army && !p.mission, gx = own ? p.ax : t?.[0] ?? p.x + (p.x - ox) * 40, gz = own ? p.az : t?.[1] ?? p.z + (p.z - oz) * 40, G = gx - q.x, H = gz - q.z, gu = G * q.c - H * q.s, gv = G * q.s + H * q.c, aim = Math.abs(gu) < q.w && Math.abs(gv) < q.d, step = Math.max(hyp(p.x - ox, p.z - oz), dt * .3);
        const room = !q.lift || Math.abs(u) < q.w - .1 && v < q.d - q.lift && v > .1 - q.d ? q.id : 0; if (was) { inn = room; if (!aim && !INNER.has(p.plot?.k)) { const n = Math.min(q.d + .02, v0 + step * 2), m = u0 * Math.max(0, 1 - dt * 4); p.x = q.x + m * q.c + n * q.s; p.z = q.z - m * q.s + n * q.c; } continue; }
        if (p.pass === q.id && p.passT > this.t) { inn = room; continue; }
        if (aim && v0 >= q.d - .01 && Math.abs(u0) < .22) { inn = room; continue; }
        // slide along the wall toward the nearest way round
        const tu = aim ? 0 : gu, tv = aim ? q.d + .12 : gv; let nu, nv; if (Math.abs(v0) >= q.d) { nv = Math.sign(v0) * (q.d + .004); const s = aim && v0 > 0 ? Math.sign(tu - u0) : Math.abs(tu) > q.w && tv * v0 > 0 ? Math.sign(tu) : tv * v0 > 0 && Math.abs(tv) >= q.d ? Math.sign(tu - u0) : u0 < 0 ? -1 : 1; nu = u0 + s * step; } else { nu = Math.sign(u0) * (q.w + .004); nv = v0 + (tu * u0 < 0 && Math.abs(tv) < q.d + .1 ? (v0 + tv >= 0 ? 1 : -1) : Math.sign(tv - v0) || 1) * step; }
        p.x = q.x + nu * q.c + nv * q.s; p.z = q.z - nu * q.s + nv * q.c; if (p.slidB !== q.id) { p.slidB = q.id; p.slid = 0; } p.slid = (p.slid || 0) + dt; { const V = p.plot?.way; if (V?.length > 1) { const k = V[0], a = k[0] - q.x, b = k[1] - q.z; if (Math.abs(a * q.c - b * q.s) < q.w + .12 && Math.abs(a * q.s + b * q.c) < q.d + .12) V.shift(); } } if (p.path?.length > 1) { const k = p.path[0], a = k[0] - q.x, b = k[1] - q.z; if (Math.abs(a * q.c - b * q.s) < q.w + .1 && Math.abs(a * q.s + b * q.c) < q.d + .1) p.path.shift(); } if (p.slid > 7) { p.pass = q.id; p.passT = this.t + 3; p.slid = 0; this.passed = (this.passed || 0) + 1; if (this.log9) this.log9(p, q, aim); }
      }
      p.in = inn; if (p.slid) p.slid = Math.max(0, p.slid - dt * .5);
    },
    live(p, dt) {
      const x = p.x, z = p.z, w = this.world, k0 = w.tile(x, z); live.call(this, p, dt); if (p.dead || p.sea || p.cart || p.up || p.ghost || p.climb || p.tank) { p.wet = 0; return; }
      const k = w.tile(p.x, p.z), far = Math.abs(p.x - x) + Math.abs(p.z - z); if (far > 1.5) { p.in = 0; return; } if (far > 1e-4 || p.in) this.solid(p, x, z, dt);
      // water: wade in, swim where it is too deep to stand, leap what is narrow enough
      const d = w.depth61(p.x, p.z), tall = p.age < 14 ? .5 + p.age * .035 : 1; p.wet = d > (p.wet ? .25 : .3) * tall && !p.mount && !p.ride ? 1 : 0; if (k !== k0 && far > 1e-4 && !p.ride && !p.mount && !(p.hopT > this.t) && !p.down && !p.haul && p.age > 4 && p.age < 60) { if (d > .06 && d < .24 && w.wd[k0] < .06) this.hop(p, .13); else if (p.job === 'child' && this.rand() < .05) this.hop(p, .09); else if (p.run && this.rand() < .03) this.hop(p, .1); }
    },
    hop(p, h = .12, k = 'jump') { if (p.hopT > this.t) return; p.hop0 = this.t; p.hopT = this.t + .55; p.hopH = h; p.act = { k, t: this.t - .12 }; },
  });
}
// how high off the ground a leap has carried them
export const lift = (p, t) => { if (!(p.hopT > t)) return 0; const u = (t - p.hop0) / (p.hopT - p.hop0); return Math.sin(Math.min(1, Math.max(0, u)) * 3.1416) * p.hopH; };
