// Worlds saved when the map was smaller: every place that was written down by its number gets the number it has on the bigger map.
import { N } from './config.js';
const b36 = s => parseInt(s, 36);
export function widen(d, n0) {
  if (!n0 || n0 >= N) return d; const V = N + 1, V0 = n0 + 1, tile = k => (k / n0 | 0) * N + k % n0, corner = a => (a / V0 | 0) * V + a % V0, c = JSON.parse(JSON.stringify(d));
  // gaps between numbers, then a value
  const gaps = (s, to) => { if (!s) return s; let k = 0, l = 0; return s.split(',').map(q => { const i = q.indexOf('.'); k += b36(q.slice(0, i)); const e = to(k), g = e - l; l = e; return g.toString(36) + q.slice(i); }).join(','); };
  // runs of the same value, row by row, with nothing written in the new part
  const runs = (s, a, b, dot, base) => { if (!s) return s; const row = [], out = []; let x = 0, y = 0; const add = (v, n) => { const l = out[out.length - 1]; if (l && l[0] === v) l[1] += n; else out.push([v, n]); }; for (const q of s.split(',')) { const [v, m] = q.split(dot); let n = m === undefined ? 1 : parseInt(m, base); while (n > 0) { const t = Math.min(n, a - x); add(v, t); x += t; n -= t; if (x === a) { add('0', b - a); x = 0; y++; } } } void row; if (y < b) add('0', (b - y) * b); return out.map(([v, n]) => dot === '*' && n < 2 ? v : v + dot + n.toString(base)).join(','); };
  const g0 = n0 / 8, g1 = N / 8;
  if (c.land) c.land = [gaps(c.land[0], corner), runs(c.land[1], n0, N, '.', 36), gaps(c.land[2], corner)];
  c.trees = gaps(c.trees, tile); c.trail = gaps(c.trail, tile); c.use = gaps(c.use, tile); c.terr = c.terr && runs(c.terr, g0, g1, '.', 10);
  for (const p of c.past || []) if (typeof p[1] === 'string') p[1] = runs(p[1], g0, g1, '*', 36);
  for (const b of c.builds || []) if (b.yd?.T) b.yd.T = b.yd.T.map(tile);
  for (const q of c.civs || []) { if (q.cut) q.cut = q.cut.map(tile); for (const w of q.works || []) { w.cells = w.cells.map(([a, y]) => [corner(a), y]); if (w.path) w.path = w.path.map(([a, y]) => [corner(a), y]); } }
  if (c.stumps) c.stumps = c.stumps.map(([k, ...r]) => [tile(k), ...r]); c.size = N; return c;
}
