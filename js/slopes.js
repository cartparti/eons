// Nobody builds straight up a mountain. Roads look for the gentle way round, or climb in bends on a shelf cut out of the hillside. Houses keep to ground
// a floor can be laid on, walls stop where the cliff does their work for them, and feet cross a steep face at an angle.
import { N } from './config.js';
import { rise, box } from './ground.js';
const V = N + 1, hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const HIGH = new Set(['lighthouse', 'observatory', 'post', 'camp', 'mine', 'lumber', 'center', 'farm', 'outpost']);
export const CLIFF = 1.35, GRADE = .56; // a wall is useless above the first, no road is steeper than the second (rise per step)
export function grade(w, P, a = 0, b = P.length) { let m = 0; for (let i = Math.max(1, a); i < b; i++) { const d = hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d > .2) m = Math.max(m, Math.abs(w.y(P[i][0], P[i][1]) - w.y(P[i - 1][0], P[i - 1][1])) / d); } return m; }
export function slopes(Sim, World, Society) {
  const W0 = World.prototype, S0 = Sim.prototype, P = Society.prototype, old = { tread: W0.tread, clear: S0.clear, lay: S0.lay, load: Sim.load, pave: P.on_pave, build: W0.canBuild, second: S0.second };
  // sea, lake or rock face: the land itself keeps people out
  W0.sheer = function (t) { return this.wd[t] > .35 || this.th[t] < 0 || this.ts[t] > CLIFF && !this.road[t]; };
  W0.canBuild = function (i, j) { return this.ts[j * N + i] < 1.55 && old.build.call(this, i, j); };
  // boots leave no lasting track on a rock face
  W0.tread = function (k, dt, n) { const s = this.ts[k]; if (s < 1.15 || this.road[k]) return old.tread.call(this, k, dt, n); const t = this.trail[k], u = this.use[k], v = old.tread.call(this, k, dt, n); this.trail[k] = Math.min(t, .25); this.use[k] = u + dt * .15; return v; };
  Object.assign(S0, {
    clear(c, kind, x, z, face, o = {}) {
      if (!old.clear.call(this, c, kind, x, z, face, o)) return false; if (o.me || o.steep || HIGH.has(kind)) return true; const w = this.world, B = box(kind, x, z, face || 0, .07), [lo, hi] = rise(w, B), big = kind.startsWith('w:'); if (hi - lo > (big ? 1.35 : Math.min(.95, .34 * 2 * hyp(B.w, B.d)))) return false;
      if (c && !c.trek && c.z !== undefined) { const d = hyp(c.x - x, c.z - z); if (d > 3 && d < 40 && Math.abs(w.y(x, z) - w.y(c.x, c.z)) / d > .46) return false; } return true;
    },
    // a road surface needs a level bed: the uphill side is dug away and thrown down on the other
    bench(r, i) {
      const w = this.world, L = r.pts, q = L[i]; if (!q || r.br || w.wd[w.tile(q[0], q[1])] > .04) return; const [x, z] = q; if (w.ts[w.tile(x, z)] < .3) return; let y = 0, n = 0; for (let j = Math.max(0, i - 2); j <= Math.min(L.length - 1, i + 2); j++) { const g = j === i ? 2 : 1; y += w.y(L[j][0], L[j][1]) * g; n += g; } y /= n; let hit = 0;
      for (let b = Math.floor(z - 1.2); b <= z + 1.3; b++) for (let a = Math.floor(x - 1.2); a <= x + 1.3; a++) { if (a < 2 || b < 2 || a > N - 2 || b > N - 2) continue; const d = hyp(a - x, b - z); if (d > 1.25) continue; const v = b * V + a, T = [(b - 1) * N + a - 1, (b - 1) * N + a, b * N + a - 1, b * N + a]; if (w.wl[v] > w.h[v] || T.some(k => w.cover[k] || w.at[k] || w.wd[k] > .04 || w.block[k])) continue; const f = d < .75 ? .7 : .7 * (1.25 - d) / .5, m = clamp((y - w.h[v]) * f, -.4, .4); if (Math.abs(m) < .015) continue; w.h[v] += m; w.dug.add(v); hit = 1; }
      if (hit) { w.refresh(Math.floor(x) - 3, Math.floor(z) - 3, Math.floor(x) + 3, Math.floor(z) + 3); this.touch(x, z, 3); r.cut = (r.cut || 0) + 1; }
    },
    // steeper than wheels, or legs with a load, can manage
    tooSteep(r) { return !r.br && grade(this.world, r.pts) > GRADE + .16; },
  });
  P.on_pave = function (p, q, c, dt) { const S = this.sim, r = S.roads.find(o => o.id === q.r), was = r ? r.done | 0 : 0; old.pave.call(this, p, q, c, dt); if (!r || r.br || (r.done | 0) === was) return; S.bench(r, was); if (r.done >= r.pts.length) S.world.findRegions(); else if (!r.ht && (r.hd9 = r.hd9 === undefined || r.hd9 >> 3 !== (r.done | 0) ? (r.done | 0) << 3 : r.hd9 + 1) % 8 < 4 && S.world.ts[S.world.tile(...r.pts[Math.min(r.pts.length - 1, r.done | 0)])] > .7) r.done = Math.max(was + .02, r.done - .5); };
  // roads that older worlds laid straight over the hills are given up and grow back the sensible way
  Sim.load = function (d) { const s = old.load.call(this, d), n = s.roads.length; s.roads = s.roads.filter(r => !s.tooSteep(r)); if (s.roads.length < n) s.relay(); return s; };
}
