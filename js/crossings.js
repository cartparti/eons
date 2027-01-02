// Getting to the other side. Nobody swims home if they can help it: the way round over a ford or a bridge counts as nearer,
// towns build on the bank they live on, and where people keep getting wet they put down stones, logs or a real bridge.
import { N } from './config.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), R0 = 34, W9 = R0 * 2 + 1, FAR = 1e9, WET = .24;
const SPORT = new Set(['fun', 'fish', 'sailor', 'pilgrim', 'habit9', 'act9', 'lode']), SAY = { ask: ['I am tired of wet feet. We need a way across.', 'We lose somebody in that river one day.', 'A few good logs, and nobody has to swim.', 'Why do we all swim? Let us build something.'], first: ['Dry feet! Look at that!', 'And nobody had to swim.', 'It holds! Come over, it holds!'] };
export function crossings(Sim, World, Society) {
  const S0 = Sim.prototype, W0 = World.prototype, P = Society.prototype, old = { path: W0.path, second: S0.second, place: S0.place, clear: S0.clear, town: P.town, pave: P.on_pave };
  // too far round to search in full: then, and only then, straight through the water
  W0.path = function (...a) { this.quit9 = 0; const L = old.path.apply(this, a); if (L || !this.quit9) return L; this.swim9 = 1; try { return old.path.apply(this, a); } finally { this.swim9 = 0; } };
  // does the straight line there lead through water too deep to stand in
  W0.wade9 = function (x0, z0, x1, z1) { const n = Math.ceil(hyp(x1 - x0, z1 - z0) * 1.6); for (let s = 1; s < n; s++) { const k = this.tile(x0 + (x1 - x0) * s / n, z0 + (z1 - z0) * s / n); if (this.wd[k] > WET && !this.span?.has(k) && !(this.road[k] && this.wd[k] < .3)) return true; } return false; };
  const maps = new WeakMap(), Q = new Int32Array(W9 * W9 * 12);
  Object.assign(S0, {
    // how far everything near a town is on dry feet
    reach9(c) {
      const w = this.world, key = w.regV + '|' + (w.span?.size || 0) + '|' + (w.wlV || 0); let m = maps.get(c); if (m && m.key === key && this.t - m.t < 40) return m; const x0 = (c.x | 0) - R0, z0 = (c.z | 0) - R0; m = { key, t: this.t, x0, z0, D: m?.D || new Float32Array(W9 * W9) }; maps.set(c, m); const D = m.D.fill(FAR); let h = 0, n = 0;
      const ok = k => w.region[k] && w.ts[k] < 3 && (w.span?.has(k) || w.road[k] && w.wd[k] < .3 || w.wd[k] <= WET); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = R0 + i, b = R0 + j; if (ok(w.tile(c.x + i, c.z + j))) { D[b * W9 + a] = hyp(i, j); Q[n++] = b * W9 + a; } }
      while (h < n) { const q = Q[h++], i = q % W9, j = q / W9 | 0, d = D[q]; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const u = i + a, v = j + b; if (!a && !b || u < 0 || v < 0 || u >= W9 || v >= W9) continue; const X = x0 + u, Z = z0 + v; if (X < 1 || Z < 1 || X > N - 2 || Z > N - 2) continue; const e = d + (a && b ? 1.41 : 1), o = v * W9 + u; if (e < D[o] - .5 && ok(Z * N + X) && n < Q.length) { D[o] = e; Q[n++] = o; } } } return m;
    },
    dry9(c, x, z) { const m = this.reach9(c), i = (x | 0) - m.x0, j = (z | 0) - m.z0; return i < 0 || j < 0 || i >= W9 || j >= W9 ? 60 : m.D[j * W9 + i]; },
    clear(c, kind, x, z, ...a) { return !(this.near9 && this.dry9(c, x, z) >= FAR) && old.clear.call(this, c, kind, x, z, ...a); },
    // the best spot for a crossing: short, close, and where it saves the most swimming
    crossing9(c) {
      const w = this.world, m = this.reach9(c), D = m.D, far = [4.6, 6, 8, 10, 12, 14, 16, 19][c.age] || 6, wetK = k => w.wd[k] > WET && !w.span?.has(k), land = (x, z) => { const k = w.tile(x, z); return x > 2 && z > 2 && x < N - 2 && z < N - 2 && w.region[k] && w.wd[k] < .12 && w.ts[k] < 2.4 && !w.at[k] && !w.cover[k] && !w.block[k]; }, B = this.builds.filter(b => b.civ === c.id && hyp(b.x - c.x, b.z - c.z) < 36), swum = c.swum || [], spans = this.roads.filter(r => r.br).map(r => r.pts[r.pts.length >> 1]); let best = null, bs = 4.5;
      for (let q = 0; q < D.length; q++) {
        const d = D[q]; if (d > 42) continue; const i = m.x0 + q % W9, j = m.z0 + (q / W9 | 0), k = j * N + i; if (!land(i + .5, j + .5) || !(wetK(k + 1) || wetK(k - 1) || wetK(k + N) || wetK(k - N))) continue; const x = i + .5, z = j + .5; if (spans.some(p => hyp(p[0] - x, p[1] - z) < 5) || this.civs.some(o => o !== c && !o.gone && hyp(o.x - x, o.z - z) < 11)) continue;
        for (let a = 0; a < 16; a++) { const ux = Math.sin(a * .3927), uz = Math.cos(a * .3927); if (!wetK(w.tile(x + ux * 1.1, z + uz * 1.1))) continue; let l = 1.6; for (; l < far; l += .4) if (land(x + ux * l, z + uz * l) && land(x + ux * (l + 1), z + uz * (l + 1))) break; if (l >= far) continue; const X = x + ux * l, Z = z + uz * l, e = this.dry9(c, X, Z), gain = Math.min(80, e) - d - l; if (gain < 8) continue;
          let v = 1 - l * .9 - d * .12, s = 0; for (const p of swum) if (hyp(p[0] - x - ux * l / 2, p[1] - z - uz * l / 2) < 7) s++; v += Math.min(14, s * 1.1); let n = 0; for (const b of B) { const t = hyp(b.x - X, b.z - Z); if (t < 15 && this.dry9(c, b.x + Math.sin(b.face || 0), b.z + Math.cos(b.face || 0)) > d + l + t * 1.3 + 12) n += b.kind === 'house' ? 4 : 3; } v += Math.min(26, n); if (c.want9 && hyp(c.want9[0] - X, c.want9[1] - Z) < 14) v += 7; if (v > bs) { bs = v; best = [x, z, X, Z, l, ux, uz]; } }
      }
      if (!best) return null; const [x, z, , , l, ux, uz] = best, bow = l > 4 ? Math.sin(c.id * 7 + x) * Math.min(.8, l * .08) : 0, M = Math.max(4, Math.ceil((l + 1.6) / .6)), pts = []; for (let i = 0; i <= M; i++) { const t = i / M, d = -.7 + t * (l + 1.6), s = Math.sin(t * 3.1416) ** 2 * bow; pts.push([x + ux * d + uz * s, z + uz * d - ux * s]); }
      if (pts.some(([a, b]) => { const k = w.tile(a, b); return w.at[k] || w.cover[k] || w.block[k]; })) return null; const deep = Math.max(...pts.map(p => w.wd[w.tile(p[0], p[1])])); return { pts: this.arch9(pts, l, c.age ? .14 : 0), l, look: c.age || (deep < .75 ? 0 : 1) };
    },
    place(c, kind, i, j, ...r) { if (this.dry9(c, i, j) >= FAR && this.civs.includes(c)) c.want9 = [i, j]; return old.place.call(this, c, kind, i, j, ...r); },
    second() {
      old.second.call(this); for (const p of this.people) { if (!p.wet) { p.was9 = 0; continue; } if (p.was9) continue; p.was9 = 1; if (p.army || p.mission || p.sea || SPORT.has(p.plot?.k)) continue; const c = this.civ(p.civ); if (!c || hyp(p.x - c.x, p.z - c.z) > 38) continue; const L = c.swum || Object.defineProperty(c, 'swum', { value: [], enumerable: false, configurable: true }).swum; L.push([Math.round(p.x), Math.round(p.z)]); if (L.length > 40) L.shift(); }
    },
  });
  // look for a site on this side of the water first
  const site = S0.site; S0.site = function (c, kind, ...a) { if (this.near9) return site.call(this, c, kind, ...a); this.near9 = 1; let s; try { s = site.call(this, c, kind, ...a); } finally { this.near9 = 0; } return s || site.call(this, c, kind, ...a); };
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim; if (c.trek || c.pop < 8 || this.night || this.danger(c) || c.camp9) return; const mine = S.roads.filter(r => r.civ === c.id), job = mine.find(r => r.br && r.done < r.pts.length);
    if (job) { // more hands: everybody wants this one finished
      const on = F.filter(p => p.plot?.k === 'pave63' && p.plot.r === job.id), a = job.pts[Math.min(job.pts.length - 1, job.done | 0)]; if (on.length < 3) { const p = F.filter(p => this.free(p) && p.age > 15 && p.age < 60 && !p.guard && p.job !== 'event' && p.id !== c.gov?.id && p.id !== S.me).sort((q, o) => hyp(q.x - a[0], q.z - a[1]) - hyp(o.x - a[0], o.z - a[1]))[0]; if (p) this.begin(p, { k: 'pave63', r: job.id, i: on.length, up: 0 }); } return; }
    if (c.crT > S.t) return; c.crT = S.t + 18 + this.R() * 10; if (mine.filter(r => r.br).length >= 2 + (c.age > 2) + (c.pop / 30 | 0)) return; const q = S.crossing9(c); if (!q) return; const k = c.age > 2 ? 'stone' : 'wood', cost = Math.round(3 + q.l * 1.1); if (c[k] < cost + 2) return; c[k] -= cost; const w = S.world; for (const p of q.pts) { const t = w.tile(p[0], p[1]); if (w.tree[t]) w.setTree(t, 0); }
    S.roads.push({ id: S.next++, civ: c.id, br: 1, look: q.look, pts: q.pts, lv: 0, to: Math.max(1, Math.min(5, c.age)), done: 0, a: c.id, b: 0, t: Math.round(S.t) }); const v = c.swum?.length && F.find(p => this.free(p) && p.age > 14); if (v) this.say(v, SAY.ask[this.R() * SAY.ask.length | 0], 5); if (c.swum) c.swum.length = 0; delete c.want9; S.note(`${c.name} is tired of wet feet and starts on ${S.BRIDGE9[q.look]}.`, c, q.pts[0][0], q.pts[0][1]);
  };
  P.on_pave = function (p, q, c, dt) { const r = this.sim.roads.find(o => o.id === q.r), was = r?.br && !r.lv; old.pave.call(this, p, q, c, dt); if (was && r.lv && this.R() < .8) this.say(p, SAY.first[this.R() * SAY.first.length | 0], 5); };
}
