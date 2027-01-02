// Feet on the ground. How deep the water is exactly where somebody stands, how steep the next step is, and what a person
// makes of it: wade where they can stand, swim only out of their depth, go round what is too steep, and scramble when there is no way round.
const N1 = 399.999, hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const UPHILL = 1.15, DOWNHILL = 1.6, STAND = .3;
export function footing(Sim, World, War) {
  const W0 = World.prototype, S0 = Sim.prototype, R0 = War.prototype, old = { steer: R0.steer, step: S0.step, live: S0.live, go: S0.go };
  Object.assign(W0, {
    // where the water stands at one exact spot, -99 for dry land
    level61(x, z) {
      x = clamp(x, 0, N1); z = clamp(z, 0, N1); const V = this.n + 1, i = x | 0, j = z | 0, u = x - i, v = z - j, a = j * V + i, L = this.wl; let s = 0, n = 0; const A = L[a], B = L[a + 1], C = L[a + V], D = L[a + V + 1]; let g = (1 - u) * (1 - v); if (A > -50) { s += A * g; n += g; } g = u * (1 - v); if (B > -50) { s += B * g; n += g; } g = (1 - u) * v; if (C > -50) { s += C * g; n += g; } g = u * v; if (D > -50) { s += D * g; n += g; } return n > .02 ? Math.max(0, s / n) : 0;
    },
    depth61(x, z) { const k = this.tile(x, z); if (!(this.wd[k] > .02) || this.deck.has(k) || this.span?.has(k) || this.road[k] && this.wd[k] < .3) return 0; return Math.max(0, this.level61(x, z) - this.y(x, z)); },
    // does the straight line lead up or down something nobody walks
    rough61(x0, z0, x1, z1) { const d = hyp(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d * 2)), e = d / n; if (e < .05) return false; let y0 = this.y(x0, z0); for (let s = 1; s <= n; s++) { const x = x0 + (x1 - x0) * s / n, z = z0 + (z1 - z0) * s / n, y = this.y(x, z), g = (y - y0) / e; if ((g > 1.05 || g < -1.45) && !this.deck.has(this.tile(x, z))) return true; y0 = y; } return false; },
    // one step: too steep to take, or out of one's depth
    bar61(x0, z0, x1, z1, wet) { const k = this.tile(x1, z1); if (this.ts[k] < .8 && this.wd[k] < .2 || this.deck.has(k) || this.span?.has(k)) return false; const d = hyp(x1 - x0, z1 - z0); if (d < 1e-5) return false; if (this.ts[k] >= .8 && !this.road[k]) { const g = (this.y(x1, z1) - this.y(x0, z0)) / d; if (g > UPHILL || g < -DOWNHILL) return true; } return !wet && this.wd[k] >= .2 && this.depth61(x1, z1) > STAND; },
  });
  S0.step = function (...a) { this.bud61 = 8; return old.step.apply(this, a); };
  // children do not wander off into deep water
  S0.go = function (p, x, z, job, ...a) { return p.age < 13 && !p.plot && this.world.depth61(x, z) > .15 && this.world.depth61(p.x, p.z) < .15 ? false : old.go.call(this, p, x, z, job, ...a); };
  // whoever is left standing in deep water, or somewhere no path leads to, makes for the nearest bank
  S0.ashore61 = function (p) { const w = this.world; for (const r of [6, 16, 40, 90]) { let b = null, bd = 1e9; w.each(p.x, p.z, r, (i, j, k, d) => { if (d < bd && w.region[k] && w.wd[k] < .12 && w.ts[k] < 2.2 && !w.block[k] && !w.at[k]) { bd = d; b = [i + .5, j + .5]; } }); if (b) return b; } return null; };
  S0.live = function (p, dt) {
    if (p.sea || p.deep || p.in || p.down || p.dead || p.up || p.army || p.cart || p.ghost || p.climb || p.tank || p.id === this.me && !this.auto || !(p.hp > 0)) { p.sh61 = null; return old.live.call(this, p, dt); } const w = this.world;
    if (!p.sh61 && (this.t * 10 + p.id | 0) % 11 === 0) { const k = w.tile(p.x, p.z), lost = !w.region[k] && !w.span?.has(k) && !w.deck.has(k); if (lost || w.wd[k] > .2 && !p.plot && !p.path?.length && !p.mission && w.depth61(p.x, p.z) > STAND * (p.age < 14 ? .7 : 1)) p.sh61 = this.ashore61(p); }
    const g = p.sh61; if (!g) return old.live.call(this, p, dt); const d = hyp(g[0] - p.x, g[1] - p.z); if (d < .3) { p.sh61 = null; p.path = null; if (p.plot) p.plot.way = null; if (!p.plot) { p.job = 'idle'; p.timer = 0; } return old.live.call(this, p, dt); }
    const v = Math.min(d, dt * (p.wet ? .6 : .55)); p.wet = w.depth61(p.x, p.z) > STAND * (p.age < 14 ? .5 + p.age * .035 : 1) ? 1 : 0; p.dir = Math.atan2(g[0] - p.x, g[1] - p.z); p.x += (g[0] - p.x) / d * v; p.z += (g[1] - p.z) / d * v; p.mover = 1; p.mv = 1; p.anim = null; p.restT = 0; p.gr = (w.y(p.x + Math.sin(p.dir) * .3, p.z + Math.cos(p.dir) * .3) - w.y(p.x, p.z)) / .3;
  };
  // walking straight at something: look before every step, and ask for the way round when it is not clear
  R0.steer = function (p, x, z, v, dt) {
    const S = this.sim, w = S.world; if (p.way?.length || p.st61 > S.t || p.climb || p.ghost || p.sea || p.deep || p.up) return old.steer.call(this, p, x, z, v, dt); const x0 = p.x, z0 = p.z, r = old.steer.call(this, p, x, z, v, dt); if (p.x === x0 && p.z === z0 || !w.bar61(x0, z0, p.x, p.z, p.wet)) return r;
    // try to slip past it on either side
    const s = hyp(p.x - x0, p.z - z0), a = Math.atan2(x - x0, z - z0), own = w.block[w.tile(x0, z0)], h = p.id % 2 ? 1 : -1; p.x = x0; p.z = z0; for (const o of [.5, -.5, 1, -1, 1.5, -1.5]) { const q = a + o * h, X = x0 + Math.sin(q) * s, Z = z0 + Math.cos(q) * s, k = w.tile(X, Z); if (!w.okTile(k) || w.block[k] && !own || w.bar61(x0, z0, X, Z, p.wet)) continue; p.x = X; p.z = Z; p.dir = q; p.mv = 1; break; }
    if (p.x === x0 && p.z === z0) p.mv = 0; p.sk61 = (p.sk61 || 0) + dt; if (p.sk61 > .7 && this.sim.bud61 > 0) { this.sim.bud61--; p.sk61 = 0; const L = w.path(x0, z0, x, z, 9000); if (L && L.length > 1) p.way = L.slice(0, 40); else p.st61 = S.t + 5; } return false;
  };
}
