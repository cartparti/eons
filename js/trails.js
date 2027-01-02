// Every road leads somewhere. Loose ends are joined to the nearest street or road, neighbors who get on are linked for good, and a house on a hillside
// gets a proper way up: bends that follow the slope, and steps cut into the ground where bends are not enough.
import { N, YEAR } from './config.js';
import { grade, GRADE } from './slopes.js';
import { MAKE } from './roads.js';
import { V } from './world.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), r2 = v => Math.round(v * 100) / 100, STAIR = .95, FLAT = new Set(['center', 'post', 'camp', 'field', 'farm', 'lighthouse']);
// the steepest stretch of a walk, measured over two paces
export const pitch = (w, L) => { let m = 0; for (let n = 2; n < L.length; n++) { const a = L[n - 2], b = L[n], d = hyp(a[0] - b[0], a[1] - b[1]); if (d > 1) m = Math.max(m, Math.abs(w.y(a[0], a[1]) - w.y(b[0], b[1])) / d); } return m; };
export function trails(Sim, World, Society) {
  const S0 = Sim.prototype, P = Society.prototype, old = { link: S0.link9, busy: S0.busy, site: S0.site, town: P.town, bench: S0.bench, save: S0.save, steep: S0.tooSteep, pave: P.on_pave, load: Sim.load };
  const fit = (w, x, z) => { const k = w.tile(x, z); return w.region[k] && !w.at[k] && !w.cover[k] && !w.block[k]; };
  Object.assign(S0, {
    // a way that would rather go round than up
    easy9(x0, z0, x1, z1, c, max = 26000) {
      const w = this.world, Q = c && this.plan(c), L = w.path(x0, z0, x1, z1, max, (k, up) => { const x = k % N + .5, z = (k / N | 0) + .5; let v = w.road[k] ? 0 : (up < .24 ? 0 : up < GRADE ? (up - .24) ** 1.5 * 34 : 22 + (up - GRADE) * 60) + (w.ts[k] > 1.9 ? 25 : 0) + (w.at[k] || w.cover[k] ? 60 : 0) + (w.wd[k] > .06 ? 2 : 0); if (Q && !w.road[k] && hyp(x - c.x, z - c.z) < 18) { const e = Q.where(x - c.x, z - c.z); if (e.wall < .8 && (c.walls?.[0] > 0 || c.walls?.[1] > 0) && !Q.walls.some(r => r.some(g => g.gate && hyp(c.x + g.x - x, c.z + g.z - z) < 1.3))) v += 14; } return v; });
      return L && L.length ? [[x0, z0], ...L] : null;
    },
    // round the corners off, but never by cutting straight up the hill
    smooth9(pts) {
      const w = this.world; for (let n = 0; n < 3; n++) { const q = pts.map(p => [...p]); for (let i = 1; i < pts.length - 1; i++) { const x = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, z = (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4; if (!fit(w, x, z)) continue; const g0 = grade(w, pts, i, i + 2), g1 = grade(w, [pts[i - 1], [x, z], pts[i + 1]]); if (g1 < .4 || g1 <= g0) q[i] = [x, z]; } pts = q; } return pts;
    },
    // the closest point of anything paved: another road, or a street of a town that is in use
    joint9(x, z, r, R = 30) {
      let b = null, bd = R; const see = (X, Z, o, f = 0) => { const d = hyp(X - x, Z - z) + f; if (d < bd) { bd = d; b = [X, Z, o]; } };
      for (const o of this.roads) { if (o === r || o.ln === r?.id || r?.ln === o.id || o.br && !o.lv || !o.lv && !o.done) continue; const L = o.pts; for (let i = 0; i < L.length; i++) { if (Math.abs(L[i][0] - x) > bd || Math.abs(L[i][1] - z) > bd) continue; see(L[i][0], L[i][1], o); const n = L[i + 1]; if (!n) continue; const ux = n[0] - L[i][0], uz = n[1] - L[i][1], l = ux * ux + uz * uz, t = l && ((x - L[i][0]) * ux + (z - L[i][1]) * uz) / l; if (t > 0 && t < 1) see(L[i][0] + ux * t, L[i][1] + uz * t, o); } }
      for (const c of this.civs) if (!c.gone && !c.trek && hyp(c.x - x, c.z - z) < bd + 20) { const ring = c.outer ? 1 : 0; for (const s of this.plan(c).street) if (s[2] <= ring) see(c.x + s[0], c.z + s[1], c, .2); see(c.x, c.z + 1.4, c, .4); }
      return b && [...b, bd];
    },
    addRoad9(c, pts, o) { const r = { id: this.next++, civ: c.id, pts: pts.map(p => [r2(p[0]), r2(p[1])]), lv: 0, to: Math.max(1, MAKE[c.age] || 1), done: 0, a: c.id, b: 0, t: Math.round(this.t), ...o }; this.roads.push(r); return r; },
    // look at both ends of a road and carry them on to where they should have gone
    knit9(r) {
      const c = this.civ(r.civ), w = this.world; r.kn = Math.round(this.t); if (!c || c.gone || r.br) return 0; let n = 0;
      for (const e of [0, 1]) {
        if (r.dp && !e) continue; const p = e ? r.pts[r.pts.length - 1] : r.pts[0], j = this.joint9(p[0], p[1], r), near = hyp(c.x - p[0], c.z - p[1]) < 46; if (j && j[3] < .3) continue;
        if (j && j[3] < 1.3) { const q = [r2(j[0]), r2(j[1])]; if (hyp(q[0] - p[0], q[1] - p[1]) < .05) continue; const full = r.done >= r.pts.length; if (r.ht) e ? r.ht.push(r2(w.y(q[0], q[1]))) : r.ht.unshift(r2(w.y(q[0], q[1]))); if (e) { r.pts.push(q); if (full) r.done = r.pts.length; } else { r.pts.unshift(q); if (r.done > 0) r.done++; } n++; continue; }
        const t = j || (near ? [c.x, c.z + 1.4] : null); if (!t || this.roads.some(o => o.ln === r.id && o.e9 === e)) continue; let L = this.easy9(p[0], p[1], t[0], t[1], c); if (!L || L.length > 70 || L.length > hyp(t[0] - p[0], t[1] - p[1]) * 2.6 + 8) continue;
        // stop at the first road it meets on the way
        const x = L.findIndex((q, i) => i > 1 && i < L.length - 1 && w.road[w.tile(q[0], q[1])] && !r.pts.some(o => hyp(o[0] - q[0], o[1] - q[1]) < 1.6)); if (x > 0) { const m = this.joint9(L[x][0], L[x][1], r, 2); L = L.slice(0, x + 1); if (m) L.push([m[0], m[1]]); }
        const bad = L.findIndex((q, i) => i && i < L.length - 1 && !fit(w, q[0], q[1])); if (bad > 0 || L.length < 2) continue; L = this.smooth9(L); if (grade(w, L) > STAIR) continue; this.addRoad9(c, L, { ln: r.id, e9: e, to: r.lv || r.to }); n++;
      }
      return n;
    },
    // two towns that are on good terms and have no road between them
    trunk9(c) {
      const T = this.towns().filter(o => o !== c && o.age > 0 && hyp(o.x - c.x, o.z - c.z) < 110 && !this.war.hostile(o.id, c.id) && (this.war.between(c, o).v ?? 0) > -.1).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z)).slice(0, 3); const o = T.find(o => !this.joined9(c, o)); if (!o) return null; const w = this.world, L = this.easy9(c.x, c.z + 1.4, o.x, o.z + 1.4, c, 90000); if (!L) return null;
      // only the stretch that has no road yet
      let a = 0, b = L.length - 1; while (a < b && (w.road[w.tile(...L[a])] || this.inTown(...L[a]) === c)) a++; while (b > a && (w.road[w.tile(...L[b])] || this.inTown(...L[b]) === o)) b--; const seg = L.slice(Math.max(0, a - 1), b + 2); if (seg.length < 6) { (c.jn9 = c.jn9 || {})[o.id] = 1; return null; } if (seg.length > 190 || seg.some((q, i) => i && i < seg.length - 1 && !fit(w, q[0], q[1]))) { (c.jn9 = c.jn9 || {})[o.id] = 2; return null; } const S = this.smooth9(seg); (c.jn9 = c.jn9 || {})[o.id] = 1; if (grade(w, S) > GRADE + .16) return null;
      return this.addRoad9(c, S, { b: o.id, tk: 1 });
    },
    joined9(a, b) { return !!(a.jn9?.[b.id] || b.jn9?.[a.id] || this.roads.some(r => r.b === b.id && r.a === a.id || r.b === a.id && r.a === b.id)); },
    // the way from a door. On a slope it winds; where even that is too steep there are steps
    link9(c, b) {
      const w = this.world, before = this.roads.length, K = old.link.call(this, c, b); if (FLAT.has(b.kind) || b.x === undefined) return K; const mine = this.roads.length > before ? this.roads[this.roads.length - 1] : null, [x, z] = this.door9(b, .5), L = w.path(x, z, c.x, c.z + 1.4, 16000); if (L && pitch(w, L) < .46) return K; if (this.roads.some(r => r.dp === b.id && r !== mine)) return K;
      const p0 = this.easy9(x, z, c.x, c.z + 1.4, c); if (!p0) return K; let p = p0; const free = (q, i) => { const k = w.tile(q[0], q[1]); return w.region[k] && !w.at[k] && !w.block[k] && (!w.cover[k] || i < 4); }, was = L ? pitch(w, L) : 9;
      // it ends at the first road, if the rest of the way is good
      const i = p.findIndex((q, i) => i > 1 && w.road[w.tile(q[0], q[1])] && pitch(w, p.slice(i)) < .6); if (i > 0) { const m = this.joint9(p[i][0], p[i][1], mine, 2); p = p.slice(0, i + 1); if (m) p.push([m[0], m[1]]); } const cut = p.findIndex((q, i) => i && !free(q, i)); if (cut > 0) { if (cut < p.length - 4) return K; p = p.slice(0, cut); } if (p.length < 4 || p.length > 90) return K; p = this.smooth9(p); if (pitch(w, p) > 1.7 || pitch(w, p) > was + .15) return K;
      if (mine) this.roads.pop(); this.addRoad9(c, p, { dp: b.id, hl: 1, to: Math.max(1, (MAKE[c.age] || 1) - 1) }); const O = p.map(q => w.tile(q[0], q[1])); for (const k of O) { w.trail[k] = Math.max(w.trail[k], .8); w.use[k] = Math.max(w.use[k], 9); } return O;
    },
    // whoever has the longest way round decides where it is cut
    cliff9(c) { const w = this.world; let best = null, bv = 12; for (const b of this.builds) { if (b.civ !== c.id || b.done < 1 || FLAT.has(b.kind)) continue; const [x, z] = this.door9(b, .5), d = hyp(b.x - c.x, b.z - c.z); if (d > 20 || Math.abs(w.y(x, z) - w.y(c.x, c.z)) < 2.5) continue; const L = w.path(x, z, c.x, c.z + 1.4, 20000), v = L ? L.length - d * 3 : 0; if (v > bv) { bv = v; best = [b, L]; } } return best && this.ramp9(c, ...best); },
    // half a town above a cliff and half below: the people cut a sloping road into the face of it
    ramp9(c, b, L, ez) { if (!ez) return this.ramp9(c, b, L, 1) || this.ramp9(c, b, L, 2);
      const w = this.world, [hx, hz] = this.door9(b, .5), y0 = w.y(hx, hz), y1 = w.y(c.x, c.z + 1.4), hi = Math.max(y0, y1), lo = Math.min(y0, y1), T = [], B = [], mx = (hx + c.x) / 2, mz = (hz + c.z) / 2; if (hi - lo < 2.5 || this.roads.some(r => r.rp && r.pts.some(p => hyp(p[0] - mx, p[1] - mz) < 12))) return null; const top = w.region[w.tile(hx, hz)]; w.each(mx, mz, 17, (i, j, k) => { if (w.region[k] !== top || !fit(w, i + .5, j + .5) || w.wd[k] > .05 || w.ts[k] > 1 + ez * .9) return; const y = w.th[k]; if (y > hi - ez * 1.6 && y < hi + 1.5) T.push([i + .5, j + .5, y]); else if (y < lo + ez * 1.6 && y > lo - 1.5) B.push([i + .5, j + .5, y]); });
      const edge = (P, up) => P.filter(p => { let n = 0; for (let a = 0; a < 8; a++) for (const d of [2, 3.5]) { const y = w.y(p[0] + Math.sin(a * .785) * d, p[1] + Math.cos(a * .785) * d) - p[2]; if (up ? y > 2 : y < -2) n++; } return n; }), At = edge(T, 0), Bt = edge(B, 1), H = y0 > y1 ? [hx, hz] : [c.x, c.z], G = y0 > y1 ? [c.x, c.z] : [hx, hz]; const C = []; let best = null, bs = 1e9;
      for (const p of At) for (const q of Bt) { const d = hyp(p[0] - q[0], p[1] - q[1]), up = p[2] - q[2]; if (d < up / (ez > 1 ? 1.25 : .8) || d > up / .42 + 6 || d > 30) continue; const s0 = d + hyp(p[0] - H[0], p[1] - H[1]) + hyp(q[0] - G[0], q[1] - G[1]); if (s0 >= L.length * .75) continue; let v = s0, bad = 0; const n = Math.ceil(d), nx = (q[1] - p[1]) / d, nz = -(q[0] - p[0]) / d; for (let i = 0; i <= n && !bad; i++) { const t = i / n, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; for (const o of ez > 1 ? [-.2, .2] : [-.6, 0, .6]) { const k = w.tile(x + nx * o, z + nz * o); if (w.at[k] || w.road[k] && i > 1 && i < n - 1 || w.cover[k] && ez < 2 || w.wd[k] > .1 || w.block[k] && w.ts[k] < 1.5) { bad = 1; break; } } v += Math.abs(w.y(x, z) - (p[2] - up * t)) * .5; } if (!bad) C.push([v, p, q, n]); }
      // both ends must lead on to where people actually want to go
      C.sort((a, b) => a[0] - b[0]); const near = (a, b) => { const L = w.path(a[0], a[1], b[0], b[1], 5000); return L && L.length < hyp(a[0] - b[0], a[1] - b[1]) * 1.8 + 7; }, tried = []; for (const [v, p, q, n] of C) { if (tried.some(t => hyp(t[0] - p[0], t[1] - p[1]) + hyp(t[2] - q[0], t[3] - q[1]) < 3)) continue; if (tried.length > 14) break; tried.push([p[0], p[1], q[0], q[1]]); if (near(p, H) && near(q, G)) { bs = v; best = [p, q, n]; break; } }
      if (!best || bs > L.length * .75) return null; const [p, q, n] = best, pts = [], ht = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); ht.push(r2(p[2] + (q[2] - p[2]) * t)); } return this.addRoad9(c, pts, { rp: 1, ht });
    },
    // how high the bed of a hill road should lie at every pace: as even as the two ends allow, without digging deeper than people can
    bed9(r) {
      const w = this.world, L = r.pts, n = L.length, g = L.map(p => w.y(p[0], p[1])), h = [...g], l = L.map((p, i) => i ? Math.max(.2, hyp(p[0] - L[i - 1][0], p[1] - L[i - 1][1])) : 0); if (grade(w, L) < .4) return;
      for (let t = 0; t < 300; t++) { let m = 0; for (let i = 1; i < n; i++) { const d = h[i] - h[i - 1], M = .4 * l[i], e = Math.abs(d) - M; if (e <= .01) continue; m = 1; const f = Math.sign(d) * e / 2, a = i === 1 ? 0 : 1, b = i === n - 1 ? 0 : 1; if (a) h[i - 1] += f * (b ? 1 : 2); if (b) h[i] -= f * (a ? 1 : 2); } for (let i = 1; i < n - 1; i++) h[i] = Math.min(g[i] + 2.2, Math.max(g[i] - 2.2, h[i])); if (!m) break; } r.ht = h.map(r2);
    },
    // cut and fill for one pace of such a road
    carve9(r, i) {
      const w = this.world, [x, z] = r.pts[i] || [], y = r.ht?.[i]; if (y === undefined) return; const a0 = r.pts[Math.max(0, i - 1)], b0 = r.pts[Math.min(r.pts.length - 1, i + 1)], l = hyp(b0[0] - a0[0], b0[1] - a0[1]) || 1, ux = (b0[0] - a0[0]) / l, uz = (b0[1] - a0[1]) / l, g = (r.ht[Math.min(r.ht.length - 1, i + 1)] - r.ht[Math.max(0, i - 1)]) / l;
      for (let j = Math.floor(z - 2); j <= z + 2.2; j++) for (let e = Math.floor(x - 2); e <= x + 2.2; e++) { if (e < 2 || j < 2 || e > N - 2 || j > N - 2) continue; const dx = e - x, dz = j - z, s = dx * ux + dz * uz, d = Math.abs(dx * uz - dz * ux); if (Math.abs(s) > .75 || d > 1.7) continue; const v = j * V + e, T = [(j - 1) * N + e - 1, (j - 1) * N + e, j * N + e - 1, j * N + e]; if (w.wl[v] > w.h[v] || T.some(k => w.at[k] || w.wd[k] > .1) || d > .8 && T.some(k => w.cover[k])) continue; const f = d < 1 ? 1 : (1.7 - d) / .7 * .5, m = (y + g * s - w.h[v]) * f; if (Math.abs(m) < .02) continue; w.h[v] += m; w.dug.add(v); }
      w.refresh(Math.floor(x) - 3, Math.floor(z) - 3, Math.floor(x) + 3, Math.floor(z) + 3); this.touch(x, z, 3);
    },
    bench(r, i) { if ((r.hl || r.ln) && !r.ht && !r.bd) { r.bd = 1; this.bed9(r); } return r.ht ? this.carve9(r, i) : old.bench.call(this, r, i); },
    // a last pass with the shovel, until the bed is even
    evenBed(r) { const w = this.world; if (r.br || r.ht) return; for (let n = 0; n < 2 && grade(w, r.pts) > .5; n++) for (let i = 0; i < r.pts.length; i++) old.bench.call(this, r, i); },
    tooSteep(r) { return !(r.rp || r.hl || r.ln) && old.steep.call(this, r); },
    busy(r) { if (r.rp) return 3; const v = old.busy.call(this, r); return r.ln && this.roads.some(o => o.id === r.ln) || r.tk ? Math.max(2, v) : v; },
    // a site that no sensible path can reach is no site
    site(c, kind, ...a) {
      const s = old.site.call(this, c, kind, ...a); if (!s || FLAT.has(kind) || !this.civs.includes(c) || c.trek) return s; const w = this.world, X = s[3] ?? s[0] + .5, Z = s[4] ?? s[1] + .5, d = hyp(X - c.x, Z - c.z); if (d < 4 || Math.abs(w.y(X, Z) - w.y(c.x, c.z)) < d * .16 && w.ts[w.tile(X, Z)] < .7) return s;
      const [x, z] = this.door9({ kind, x: X, z: Z, face: s[2] || 0 }, .5), L = this.easy9(x, z, c.x, c.z + 1.8, c, 14000); if (L && pitch(w, L) < .8) return s; c.hi9 = (c.hi9 || 0) + 1; return c.hi9 % 4 ? null : s;
    },
  });
  P.on_pave = function (p, q, c, dt) { const S = this.sim, r = S.roads.find(o => o.id === q.r), was = r ? r.done : 0; old.pave.call(this, p, q, c, dt); if (!r || r.done <= was) return; if (r.ht && (r.done | 0) !== (was | 0) && (r.done | 0) % 4 === 0) S.world.findRegions(); if (r.done >= r.pts.length && (r.hl || r.ln || r.rp)) { S.evenBed(r); S.world.findRegions(); if (r.wd63) { S.knit9(r); S.wdV = (S.wdV || 0) + 1; } else if (r.rp) { S.knit9(r); S.note(`${c.name} finishes a road cut into the cliff. The upper and the lower town are one again.`, c, p.x, p.z, 'build'); } S.relay(); } };
  S0.save = function () { const d = old.save.call(this); d.tr9 = 1; return d; };
  // worlds from before this: put what is missing in place at once
  Sim.load = function (d) {
    const s = old.load.call(this, d); if (d.tr9) return s; const w = s.world, open = r => { r.done = r.pts.length; r.lv = r.to; s.lay(r); if (r.hl || r.ln || r.rp) { for (let i = 0; i < r.pts.length; i++) s.bench(r, i); s.evenBed(r); } };
    try { for (const c of s.civs) { if (c.gone || c.trek) continue; for (const r of s.roads.filter(r => r.civ === c.id && (r.lv || r.done >= r.pts.length))) { const n = s.roads.length; s.knit9(r); for (const o of s.roads.slice(n)) open(o); }
      for (let t = 0; t < 2; t++) { const r = s.cliff9(c); if (!r) break; open(r); w.findRegions(); const n = s.roads.length; s.knit9(r); for (const o of s.roads.slice(n)) open(o); s.relay(); }
      for (const b of s.builds) if (b.civ === c.id && b.done >= 1 && !FLAT.has(b.kind) && !s.roads.some(r => r.dp === b.id) && hyp(b.x - c.x, b.z - c.z) < 60) { const [x, z] = s.door9(b, .5), L = w.path(x, z, c.x, c.z + 1.4, 16000); if (!L || pitch(w, L) < .46) continue; const n = s.roads.length; b.k9 = s.link9(c, b) || b.k9; for (const o of s.roads.slice(n)) open(o); b.hl9 = 1; } } w.findRegions(); s.relay(); } catch (e) { console.warn(e); } return s;
  };
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R; if (c.trek || c.camp9 || !F.length || !(S.t > (c.kn9 || 0))) return; c.kn9 = S.t + 4 + R() * 3; const w = S.world, mine = S.roads.filter(r => r.civ === c.id);
    // one road at a time gets looked at, and again every few years, because towns grow
    const r = mine.find(r => (r.lv || r.done >= r.pts.length) && !(S.t - (r.kn ?? -1e9) < YEAR * 1.5)); if (r && mine.filter(o => o.ln && o.done < o.pts.length).length < 3) { if (S.knit9(r)) S.relay(); }
    // the street from the square to where a road comes in stays trodden, so it stays a street
    else if (mine.length && R() < .5) { const q = mine[R() * mine.length | 0]; if (!q.dp) for (const p of [q.pts[0], q.pts[q.pts.length - 1]]) if (hyp(p[0] - c.x, p[1] - c.z) < 26) { const L = w.path(p[0], p[1], c.x, c.z + 1.4, 5000); if (L) for (const [x, z] of L) { const k = w.tile(x, z); if (!w.at[k] && !w.cover[k]) { w.use[k] = Math.max(w.use[k], 5); w.trail[k] = Math.max(w.trail[k], .7); } } } }
    else if (c.age > 1 && c.pop > 14 && R() < .25 && !this.danger(c) && !mine.some(r => r.done < r.pts.length && !r.dp)) S.trunk9(c);
    // older houses up on a slope get their way down as well
    const b = S.builds.find(b => b.civ === c.id && b.done >= 1 && b.k9 && !b.hl9 && !FLAT.has(b.kind)); if (b) { b.hl9 = 1; if (!S.roads.some(r => r.dp === b.id) && hyp(b.x - c.x, b.z - c.z) < 60) { const [x, z] = S.door9(b, .5), L = w.path(x, z, c.x, c.z + 1.8, 12000); if (L && L.length > hyp(b.x - c.x, b.z - c.z) * 3 + 12 && hyp(b.x - c.x, b.z - c.z) < 20 && !(c.rm9 > 5)) { c.rm9 = (c.rm9 || 0) + 1; const r = S.cliff9(c); if (r) S.lives.say(F[0], 'We walk half a day round that cliff. Let us cut a road into it!', 6); } else if (L && pitch(w, L) > .46) b.k9 = S.link9(c, b) || b.k9; } }
    // hill paths come first, whatever the era: somebody has to carry the shopping up there
    if (!this.night && !this.danger(c) && R() < .6) { const on = r => F.reduce((n, p) => n + (p.plot?.k === 'pave63' && p.plot.r === r.id ? 1 : 0), 0), h = mine.find(r => (r.hl || r.ln || r.rp) && r.done < r.pts.length && on(r) < 3); if (h) { const [x, z] = h.pts[Math.min(h.pts.length - 1, h.done | 0)], p = F.filter(p => p.age > 15 && p.age < 62 && p.id !== S.me && this.free(p) && !p.carry && !p.deep && !p.sick && p.job !== 'event' && hyp(p.x - x, p.z - z) < 34).sort((p, q) => hyp(p.x - x, p.z - z) - hyp(q.x - x, q.z - z))[0]; if (p) this.begin(p, { k: 'pave63', r: h.id, i: on(h), up: h.lv }); } }
  };
}
