// One network for every town. Streets, roads from outside and front doors used to be drawn each for itself, and ended wherever they happened to end.
// Here the whole town is asked once: what is the easiest way from the square to everywhere? Every door, every street and every road then follows that way home,
// so whatever is paved hangs together, goes round houses instead of through them, and shares its last stretch with its neighbours.
import { boxOf, inside } from './ground.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), H = .5, R = 30, W = R * 4 + 1, M = W * W, FAR = 1e9;
const D = new Float32Array(M), UP = new Int32Array(M), OFF = new Uint8Array(M), PAVED = new Uint8Array(M), FLOW = new Uint16Array(M), ADD = new Uint8Array(M), SHUT = new Uint8Array(M), Y = new Float32Array(M);
const OPEN = new Set(['farm', 'field', 'ranch', 'orchard', 'coop', 'center', 'camp', 'outpost', 'post', 'ruin', 'lighthouse']);
// a small heap of cells by distance
let hk = new Int32Array(M * 8), hv = new Float32Array(M * 8), hn = 0;
const push = (v, k) => { if (hn >= hk.length) return; let i = hn++; while (i) { const p = (i - 1) >> 1; if (hv[p] <= v) break; hv[i] = hv[p]; hk[i] = hk[p]; i = p; } hv[i] = v; hk[i] = k; };
const pop = () => { const r = hk[0], v = hv[--hn], k = hk[hn]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= hn) break; if (c + 1 < hn && hv[c + 1] < hv[c]) c++; if (hv[c] >= v) break; hv[i] = hv[c]; hk[i] = hk[c]; i = c; } hv[i] = v; hk[i] = k; return r; };
// bits: [line, stuff, half width, heights?, , town street of]. New ways are added to it, streets that lead nowhere are cut back
export function* weave(s, bits, stairs, make, shuts) {
  const w = s.world;
  for (const c of s.civs) {
    if (c.gone || c.trek || c.age < 1) continue; const mine = s.builds.filter(b => b.done >= 1 && hyp(b.x - c.x, b.z - c.z) < R - 1), own = mine.filter(b => b.civ === c.id && !OPEN.has(b.kind)); if (own.length < 3) continue; yield;
    const x0 = c.x - R, z0 = c.z - R, cell = (x, z) => { const i = Math.round((x - x0) / H), j = Math.round((z - z0) / H); return i < 1 || j < 1 || i > W - 2 || j > W - 2 ? -1 : j * W + i; }, X = k => x0 + k % W * H, Z = k => z0 + (k / W | 0) * H, shut = shuts.get(c.id);
    OFF.fill(0); PAVED.fill(0); FLOW.fill(0); ADD.fill(0); 
    for (let k = 0; k < M; k++) { const x = X(k), z = Z(k); if (!w.inside(x | 0, z | 0)) { OFF[k] = 1; continue; } const t = w.tile(x, z); Y[k] = w.y(x, z); if ((w.wd[t] > .05 || w.th[t] < .02) && !w.road[t] && !w.span?.has(t)) OFF[k] = 1; else if (w.tree[t] > .3) OFF[k] = 2; } yield;
    for (const b of s.builds) { if (b.kind === 'center' || b.kind === 'field' || Math.abs(b.x - c.x) > R || Math.abs(b.z - c.z) > R) continue; const q = boxOf(b), r = hyp(q.w, q.d) + .3; for (let j = Math.floor((q.z - r - z0) / H); j <= (q.z + r - z0) / H; j++) for (let i = Math.floor((q.x - r - x0) / H); i <= (q.x + r - x0) / H; i++) if (i > 0 && j > 0 && i < W - 1 && j < W - 1 && inside(q, x0 + i * H, z0 + j * H, .16)) OFF[j * W + i] = 1; }
    if (shut) for (let k = 0; k < M; k++) if (!OFF[k] && hyp(X(k) - c.x, Z(k) - c.z) < 20 && shut(X(k), Z(k))) OFF[k] = 1; yield;
    // what is paved already is the cheapest to follow
    const local = bits.filter(b => b[0].some(p => cell(p[0], p[1]) >= 0)); for (const b of local) for (let n = 0; n < b[0].length; n++) { const p = b[0][n], k = cell(p[0], p[1]); if (k < 0) continue; PAVED[k] = 1; if (OFF[k] > 1 || b[3]) OFF[k] = 0; }
    const flood = function* () {
      D.fill(FAR); UP.fill(-1); SHUT.fill(0); hn = 0; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (hyp(i, j) * H < 1.7) { const k = (R * 2 + j) * W + R * 2 + i; D[k] = 0; PAVED[k] = 1; OFF[k] = 0; push(0, k); }
      let turn = 0; while (hn) { const k = pop(); if (SHUT[k]) continue; SHUT[k] = 1; if (++turn % 2000 === 0) yield; const d = D[k], i = k % W, j = k / W | 0; if (i < 1 || j < 1 || i > W - 2 || j > W - 2) continue;
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const q = k + b * W + a; if (SHUT[q] || OFF[q] === 1 || a && b && (OFF[k + a] === 1 || OFF[k + b * W] === 1)) continue; const l = a && b ? H * 1.414 : H, g = Math.abs(Y[q] - Y[k]) / l; if (g > 1.5 && !PAVED[q]) continue; const e = d + l * (PAVED[q] && PAVED[k] ? .4 : (1 + (g > .25 ? (g - .25) * 5 : 0) + (OFF[q] ? 1.2 : 0)) / (1 + Math.min(1.1, FLOW[q] * .3))); if (e < D[q] - 1e-4) { D[q] = e; UP[q] = k; push(e, q); } } }
    }; yield* flood();
    yield;
    // everybody who has to get home: doors, both ends of every street and road
    const T = []; for (const b of own) { const q = boxOf(b); for (let n = 0; n < 5; n++) { const e = q.d + .22 + n * .22, x = q.x + q.s * e, z = q.z + q.c * e, k = cell(x, z); if (k >= 0 && OFF[k] !== 1 && D[k] < FAR) { T.push({ k, x: q.x + q.s * (q.d + .02), z: q.z + q.c * (q.d + .02), door: ['hall', 'temple', 'bank', 'store', 'school', 'clinic', 'show'].includes(b.kind) ? 3 : 1 }); break; } } }
    for (const b of local) { let best = null; for (const p of b[0]) { const k = cell(p[0], p[1]); if (k >= 0 && D[k] < FAR && (!best || D[k] < D[best.k])) best = { k, x: p[0], z: p[1] }; } if (best) T.push({ ...best, b }); for (const p of [b[0][0], b[0][b[0].length - 1]]) { const k = cell(p[0], p[1]); if (k >= 0 && D[k] < FAR) T.push({ k, x: p[0], z: p[1], b }); } }
    // once to see which ways many would take, and again with those ways made attractive: neighbours then share one path instead of walking side by side
    for (const t of T) for (let k = t.k, n = 0; k >= 0 && n < 900; k = UP[k], n++) FLOW[k]++; yield* flood(); FLOW.fill(0);
    for (const t of T) for (let k = t.k, n = 0; k >= 0 && n < 900; k = UP[k], n++) { FLOW[k] += t.door || 1; if (!PAVED[k]) ADD[k] = 1; }
    // draw what is missing, the longest ways first; a way ends where another begins
    const P = new Map(), see = (x, z, b) => { const k = Math.floor(x) * 4096 + Math.floor(z); let L = P.get(k); if (!L) P.set(k, L = []); L.push([x, z, b]); }, meet = (x, z, no, r) => { let g = null, gd = r; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const q of P.get((Math.floor(x) + i) * 4096 + Math.floor(z) + j) || []) { if (q[2] === no) continue; const d = hyp(q[0] - x, q[1] - z); if (d < gd) { gd = d; g = q; } } return g; };
    for (const b of local) for (const p of b[0]) see(p[0], p[1], b); T.sort((a, b) => (a.door ? 1 : 0) - (b.door ? 1 : 0) || D[b.k] - D[a.k]); yield; const made = [], mineL = local.filter(b => b[5] === c.id).map(b => b[1]).sort(), lv = mineL.length ? mineL[mineL.length >> 1] : Math.max(1, (make[c.age] || 1) - (c.age > 1 ? 1 : 0));
    const emit = (L, on) => { if (L.length < 2) return; for (let n = 0; n < 3; n++) { const q = L.map(p => [...p]); for (let i = 1; i < L.length - 1; i++) { const x = (L[i - 1][0] + L[i][0] * 2 + L[i + 1][0]) / 4, z = (L[i - 1][1] + L[i][1] * 2 + L[i + 1][1]) / 4, k = cell(x, z); if (k >= 0 && OFF[k] !== 1) q[i] = [x, z, L[i][2]]; } L = q; } let f = 0; for (const p of L) f = Math.max(f, p[2] || 0); const b = [L.map(p => [p[0], p[1]]), on ? on[1] : f > 7 ? Math.max(lv, make[c.age] || 1) : lv, on ? on[2] : Math.min(.27, .13 + f * .014), undefined, undefined, 0]; bits.push(b); made.push(b); for (const p of b[0]) see(p[0], p[1], b);
      for (let i = 1; i < L.length; i++) { const [a, d] = [L[i - 1], L[i]], l = hyp(d[0] - a[0], d[1] - a[1]), g = l > .1 ? Math.abs(w.y(a[0], a[1]) - w.y(d[0], d[1])) / l : 0; if (g > .42) stairs.push([(a[0] + d[0]) / 2, (a[1] + d[1]) / 2, Math.atan2(d[0] - a[0], d[1] - a[1]), c.age, g]); } };
    for (const t of T) { let L = null, n = 0; if (t.door && PAVED[t.k]) { const g = meet(t.x, t.z, null, 1.2); if (g && hyp(g[0] - t.x, g[1] - t.z) > .25) emit([[t.x, t.z, 1], [(t.x + g[0]) / 2, (t.z + g[1]) / 2, 1], [g[0], g[1], 1]]); }
      for (let k = t.k; k >= 0 && n < 900; k = UP[k], n++) { if (ADD[k] === 1) { if (!L) { L = []; if (!n) L.push([t.x, t.z, t.door || 1]); else { const p = meet(X(k), Z(k), null, 1.3); if (p) L.push([p[0], p[1], FLOW[k]]); } } ADD[k] = 2; L.push([X(k), Z(k), FLOW[k]]); } else if (L) { const p = ADD[k] ? [X(k), Z(k)] : meet(X(k), Z(k), null, 1.2) || [X(k), Z(k)]; L.push([p[0], p[1], 1]); emit(L, t.b); L = null; } } if (L) emit(L, t.b); }
    yield;
    // a street that runs on past the last door is cut back to it
    for (const b of local) { if (b[5] !== c.id) continue; const L = b[0]; let a = -1, z = -1; const doors = own.length && T.filter(t => t.door); for (let i = 0; i < L.length; i++) { const [x, y] = L[i]; if (hyp(x - c.x, y - c.z) < 2 || meet(x, y, b, .42) || doors.some(t => hyp(t.x - x, t.z - y) < .8)) { if (a < 0) a = i; z = i; } } if (a < 0 || z - a < 2) b[6] = 1; else b[0] = L.slice(a, z + 1); }
  }
  for (let i = bits.length - 1; i >= 0; i--) if (bits[i][6]) bits.splice(i, 1);
}
