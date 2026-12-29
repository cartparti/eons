// Shaping the land with a steady hand: a brush that builds up slowly, a level tool, a way to take water away, and undo.
import { N } from './config.js';
const V = N + 1, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const FORCE = [['Gentle', .12], ['Normal', .3], ['Strong', .75]];
const KEYS = ['h', 'wl', 'biome', 'dyed', 'temp', 'base', 'wet', 'tree'], LAND = new Set(['land', 'climate', 'nature']);
export function brushes(Sim, World) {
  const S0 = Sim.prototype, W0 = World.prototype, cast = S0.cast, toward = W0.toward, shape = W0.shape;
  // how firmly the ground gives way. Only the player's own brush is ever softened
  W0.toward = function (x, z, r, to, k = .5) { return toward.call(this, x, z, r, to, this.soft9 ? Math.min(.9, k * this.soft9 * 1.2) : k); };
  W0.shape = function (x, z, r, amount, replay) { return shape.call(this, x, z, r, this.soft9 && r > 0 ? amount * this.soft9 : amount, replay); };
  // no water here any more: rivers and lakes are filled to their banks, the sea bed rises to low dry land
  W0.drain = function (x, z, r, k) {
    let any = false; for (let j = Math.max(1, Math.ceil(z - r)); j <= Math.min(N - 1, z + r); j++) for (let i = Math.max(1, Math.ceil(x - r)); i <= Math.min(N - 1, x + r); i++) {
      const d = Math.hypot(i - x, j - z) / r, a = j * V + i; if (d >= 1) continue; const lake = this.wl[a] > -50, top = Math.max(lake ? this.wl[a] : -99, 0) + .22; if (!lake && this.h[a] >= .2) continue; if (this.h[a] >= top) { if (lake) { this.wl[a] = -99; any = true; } continue; }
      this.h[a] += Math.max(.02, (top - this.h[a]) * k) * (1 - ss(.55, 1, d)); any = true; if (lake && (this.h[a] > top - .3 || d < .5 && k > .5)) { this.wl[a] = -99; if (this.flow) this.flow[a * 2] = this.flow[a * 2 + 1] = 0; }
    } if (any) { this.wlV++; this.touched(x, z, r); } return any;
  };
  S0.cast = function (id, x, z, size = 1, soft = 0, at) {
    const w = this.world; if (id === 'drain' || id === 'level') {
      if (x < 1 || z < 1 || x > N - 1 || z > N - 1) return 'That is beyond the edge of the world'; const r = 6 * size, k = soft || .5; if (id === 'drain') { if (!w.drain(x, z, r, clamp(k * 1.3, .1, .9))) return ''; } else toward.call(w, x, z, r, at ?? w.y(x, z), clamp(k, .08, .8));
      this.terrainV++; this.buildV++; this.reshaped = [x, z, r + 2]; for (const p of this.people) if (p.path && Math.hypot(p.x - x, p.z - z) < 25) { p.path = null; p.job = 'idle'; p.timer = 0; } return '';
    }
    w.soft9 = ['raise', 'lower', 'flat', 'land', 'water'].includes(id) ? soft : 0; try { return cast.call(this, id, x, z, size); } finally { w.soft9 = 0; }
  };
}
// one press of the finger is one stroke, and a stroke can be taken back
export class Strokes {
  constructor() { this.L = []; this.was = null; }
  clear() { this.L = []; this.was = null; }
  begin(sim, tab) { if (!LAND.has(tab)) return; if (this.sim !== sim) { this.clear(); this.sim = sim; } this.was = KEYS.map(k => sim.world[k]?.slice()); }
  end() {
    const A = this.was; this.was = null; if (!A) return; const w = this.sim.world, D = []; let n = 0; let x0 = 1e9, x1 = -1, z0 = 1e9, z1 = -1; KEYS.forEach((k, q) => { const a = A[q], b = w[k]; if (!a) return; const I = [], O = [], M = k === 'h' || k === 'wl' ? V : N; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { if ((k === 'wet' || k === 'tree') && Math.abs(a[i] - b[i]) < .06) continue; I.push(i); O.push(a[i]); const x = i % M, z = i / M | 0; if (k !== 'wet' && k !== 'tree' && k !== 'base') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); n++; } } if (I.length) D.push([k, I, O]); });
    if (D.some(d => d[0] !== 'wet') || n) { this.L.push({ D, box: x1 < 0 ? null : [x0, z0, x1, z1] }); if (this.L.length > 20) this.L.shift(); }
  }
  undo() {
    const e = this.L.pop(), s = this.sim, w = s?.world; if (!e) return false; for (const [k, I, O] of e.D) { if (k === 'tree') I.forEach((i, n) => w.setTree(i, O[n])); else { const a = w[k]; I.forEach((i, n) => { a[i] = O[n]; }); } }
    const [a, b, c, d] = e.box || [0, 0, 0, 0]; if (e.box) { w.refresh(a - 2, b - 2, c + 2, d + 2); w.wlV++; w.findRegions(); s.terrainV++; s.buildV++; s.reshaped = [(a + c) / 2, (b + d) / 2, Math.max(c - a, d - b) * .75 + 3]; } return true;
  }
}
