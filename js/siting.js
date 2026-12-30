// A sense of place. Landmarks are as large as such things really are, and each looks for the kind of spot it belongs in:
// lights on the headland, giants at the harbour mouth, tombs on open ground, statues where people gather and roads meet.
import { N, YEAR } from './config.js';
import { box, boxOf, SIZE } from './ground.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), r2 = v => Math.round(v * 100) / 100;
// where each great work belongs
export const ADDRESS = { colossus: 'shore', liberty: 'shore', circle: 'wild', idol: 'hill', ziggurat: 'wild', pyramid: 'wild', pagoda: 'hill', needle: 'hill', arena: 'edge', stadium: 'edge', arch: 'gate', cathedral: 'heart', library: 'heart', domes: 'heart', clock: 'heart', opera: 'heart', glass: 'park', spire: 'heart' };
// how large a statue stands: kind 1 a ruler, 2 a hero, 3 a god, 4 old carved stones, 9 a fountain
const SPOTS = { 1: { hall: 6, plaza: 5, park: 2, gate: 2 }, 2: { gate: 6, plaza: 4, park: 3, square: 3 }, 3: { hill: 6, temple: 6, shore: 3, plaza: 2 }, 4: { hill: 5, wild: 5, gate: 2 }, 5: { graves: 9, park: 4, gate: 3, plaza: 2 }, 9: { square: 6, plaza: 6, park: 4 } }, GROW = { hill: 3.2, shore: 3, wild: 2.4, temple: 2.1, gate: 2.1, hall: 2, plaza: 2, park: 1.9, graves: 1.8, square: 1.7 };
// a basin has to stand level, and well back from any bank
const level = (w, x, z) => { let a = 99, b = -99; for (let k = 0; k < 8; k++) { const X = x + Math.sin(k * .785) * 1.1, Z = z + Math.cos(k * .785) * 1.1, y = w.y(X, Z); if (w.wd[w.tile(X, Z)] > .02) return false; a = Math.min(a, y); b = Math.max(b, y); } return b - a < .5; };
export function siting(Sim, Society, War) {
  const S0 = Sim.prototype, old = { site: S0.site, load: Sim.load, tiles: S0.tiles, place: S0.place };
  // a large building fills every tile it stands on
  S0.tiles = function (b) { if (!(b.sz > 1.15)) return old.tiles.call(this, b); const q = boxOf(b), r = Math.ceil(q.w + q.d), o = [b.j * N + b.i]; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = b.i + i, z = b.j + j; if (!i && !j || x < 1 || z < 1 || x > N - 2 || z > N - 2) continue; const u = x + .5 - q.x, v = z + .5 - q.z; if (Math.abs(u * q.c - v * q.s) < q.w && Math.abs(u * q.s + v * q.c) < q.d) o.push(z * N + x); } return o; };
  S0.place = function (c, kind, ...r) { this.sizing = SIZE[kind]; try { return old.place.call(this, c, kind, ...r); } finally { this.sizing = 0; } };
  Object.assign(S0, {
    // how much open sea or lake can be seen close by, and how far the water is
    outlook(x, z, R = 5) { const w = this.world; let n = 0, near = 99; for (let a = 0; a < 24; a++) for (let r = 1; r <= R; r++) { const k = w.tile(x + Math.sin(a * .2618) * r, z + Math.cos(a * .2618) * r); if (w.wd[k] > .5 || w.th[k] < -.2) { n++; near = Math.min(near, r); } } return [n / 24 / R, near]; },
    // how far a spot stands above the land around it
    crest(x, z) { const w = this.world; let s = 0; for (let a = 0; a < 12; a++) s += w.y(x + Math.sin(a * .5236) * 5, z + Math.cos(a * .5236) * 5); return w.y(x, z) - s / 12; },
    // the best place for a landmark within reach of its town
    landmark(c, kind, want) {
      const w = this.world, R = this.rand, P = this.plan(c), reg = w.region[w.tile(c.x, c.z)], mine = this.builds.filter(b => b.civ === c.id), great = mine.filter(b => b.kind.startsWith('w:') || b.kind === 'stadium' || b.kind === 'arena' || b.kind === 'lighthouse'), sz = SIZE[kind] || 1, homes = mine.filter(b => b.kind === 'house'), port = c.port, C = []; let b = null, bs = -1e9;
      if (want === 'gate') { // over the main road, just inside or outside the wall
        for (const p of P.roads) for (let i = 1; i < p.length - 1; i++) { const [x, z] = p[i], e = P.where(x, z), r = hyp(x, z); if (r < 4.2 || r > 21 || e.wall < 1 || e.wall > 4.5) continue; const dx = p[i + 1][0] - p[i - 1][0], dz = p[i + 1][1] - p[i - 1][1], bend = i > 3 && i < p.length - 4 ? Math.abs(Math.sin(Math.atan2(p[i + 3][0] - x, p[i + 3][1] - z) - Math.atan2(x - p[i - 3][0], z - p[i - 3][1]))) : 1; C.push([c.x + x, c.z + z, Math.atan2(dx, dz), 4 - e.wall - bend * 4 - r * .12]); }
        for (const [x, z, f, v0] of C) { const k = w.tile(x, z), v = v0 - w.ts[k] * 2 - Math.max(0, w.ts[k] - .9) * 9 + R(); if (v > bs && w.region[k] === reg && this.clear(c, kind, x, z, f, { roads: 1 })) { bs = v; b = [x | 0, z | 0, f, x, z]; } } return b;
      }
      if (want === 'heart' || want === 'park') for (const [lx, lz] of P.lots || []) { const x = c.x + lx, z = c.z + lz, f = Math.atan2(-lx, -lz); if (this.clear(c, kind, x, z, f, { lanes: 14 })) return [x | 0, z | 0, f, x, z]; }
      const far = { shore: 34, wild: 34, hill: 30, edge: 24, heart: 21, park: 21 }[want], low = { shore: 7, wild: 15, hill: 11, edge: 10, heart: 4, park: 6 }[want];
      for (let n = 0; n < 900; n++) { const at = (want === 'shore' || want === 'light') && port && n % 2 ? port.at : [c.x, c.z], a = R() * 6.2832, d = at === port?.at ? 1.5 + R() * 16 : low + R() * (far - low), x = at[0] + Math.sin(a) * d, z = at[1] + Math.cos(a) * d; if (!w.inside(x - 5 | 0, z - 5 | 0) || !w.inside(x + 5 | 0, z + 5 | 0)) continue; const k = w.tile(x, z); if (w.region[k] !== reg || w.at[k] || w.cover[k] || w.wd[k] > .03 || w.th[k] < .15 || w.ts[k] > 1.9) continue; const e = P.where(x - c.x, z - c.z), r = hyp(x - c.x, z - c.z), out = e.ring > 1; if (this.civs.some(o => o !== c && !o.gone && hyp(o.x - x, o.z - z) < Math.max(16, r * .8))) continue;
        if (['shore', 'wild', 'hill'].includes(want) && (!out || e.wall < 1.2 + sz * .8) || want === 'edge' && (e.ring < 1 || e.wall < .8) || want === 'park' && out || want === 'heart' && out && e.wall < 1.4) continue; let v = (want === 'heart' && out ? -4 : 0) + R() * 1.2 - w.ts[k] * (sz > 1.4 ? 2.4 : 1.3) - (['shore', 'wild', 'hill'].includes(want) ? r * .09 : r * .16);
        for (const o of great) v -= Math.max(0, 8 - hyp(o.x - x, o.z - z)) * .7; if (c.yard) v -= Math.max(0, 5 - hyp(c.yard[0] - x, c.yard[1] - z));
        if (want === 'shore') { const [s, m] = this.outlook(x, z, 6); if (s < .12 || m > 4 + sz * 1.3) continue; v += s * 9 - m * .8 + (port ? Math.max(0, 9 - hyp(port.at[0] - x, port.at[1] - z)) * .35 : 0) + Math.min(1.5, w.th[k]) * .8; } else if (want === 'hill') v += this.crest(x, z) * 3.2 + Math.min(4, w.th[k] - w.th[w.tile(c.x, c.z)]) * .8; else if (want === 'wild') v -= Math.abs(this.crest(x, z)) * 2 + (w.wet[k] > .7 ? 1 : 0); else if (want === 'park') { v -= Math.min(6, ...mine.filter(b => b.kind === 'park' || b.kind === 'greenhouse').map(b => hyp(b.x - x, b.z - z))) * .6; } else if (want === 'heart' && kind === 'w:cathedral') v += Math.min(2, w.th[k]) * .5;
        if (v <= bs) continue; let f; if (want === 'shore') { let sx = 0, sy = 0; for (let q = 0; q < 16; q++) for (const m of [2, 4, 6]) { const s = Math.sin(q * .3927), o = Math.cos(q * .3927), t = w.tile(x + s * m, z + o * m); if (w.wd[t] > .3) { sx += s; sy += o; } } f = Math.atan2(sx, sy); } else { let g = null, gd = 5; for (const s of P.street) { const q = hyp(c.x + s[0] - x, c.z + s[1] - z); if (q < gd) { gd = q; g = s; } } f = g && gd > .4 ? Math.atan2(c.x + g[0] - x, c.z + g[1] - z) : Math.atan2(c.x - x, c.z - z); } if (this.clear(c, kind, x, z, f, { lanes: (want === 'heart' || want === 'park') && r > 4.5 ? 12 : 0 })) { bs = v; b = [x | 0, z | 0, f, x, z]; } }
      return b;
    },
    wonderSite(c, k) { const a = ADDRESS[k] || 'heart'; return this.landmark(c, 'w:' + k, a) || (a === 'shore' ? this.landmark(c, 'w:' + k, 'hill') : null); },
    site(c, kind) {
      if (kind === 'lighthouse') { if (!this.harbour?.(c)) return null; const s = this.landmark(c, kind, 'shore'); return s; } if (kind === 'stadium' || kind === 'arena') return this.landmark(c, kind, 'edge'); if (kind === 'observatory') return this.landmark(c, kind, 'hill') || old.site.call(this, c, kind); if (kind === 'power') return this.landmark(c, kind, 'edge') || old.site.call(this, c, kind); return old.site.call(this, c, kind);
    },
    // a statue wants eyes on it: a square, the hall steps, the road through the gate, a temple court, a hill, the harbour
    statueSpot(c, t) {
      const w = this.world, R = this.rand, P = this.plan(c), T = SPOTS[t] || SPOTS[2], mine = this.builds.filter(b => b.civ === c.id && b.done >= 1), C = [], add = (k, x, z, f, v = 0) => { if (T[k]) C.push([k, x, z, f, T[k] + v]); }, toC = (x, z) => Math.atan2(c.x - x, c.z - z);
      if (T.plaza) for (let a = 0; a < 20; a++) for (const r of [2.1, 2.6, 3.2]) { const x = c.x + Math.sin(a * .314) * r, z = c.z + Math.cos(a * .314) * r; add('plaza', x, z, toC(x, z), -r * .3); }
      for (const b of mine) { const k = b.kind === 'hall' ? 'hall' : b.kind === 'shrine' || b.kind === 'w:cathedral' || b.kind === 'w:pagoda' ? 'temple' : ['park', 'museum', 'library', 'court'].includes(b.kind) ? 'park' : 0; if (!k || !T[k]) continue; const q = boxOf(b); for (const u of [0, -1, 1]) for (const g of [.75, 1.1, 1.5]) { const s = u * (q.w + .1), v = q.d + g; add(k, q.x + q.c * s + q.s * v, q.z - q.s * s + q.c * v, b.face || 0, u ? .4 : 0); } }
      if (T.gate) P.walls.forEach((ring, n) => { if (!(c.walls?.[n] > 0) && n) return; for (const g of ring) if (g.gate) { const l = hyp(g.x, g.z), ux = g.x / l, uz = g.z / l; for (const o of [1.7, 2.3, -1.7]) for (const s of [-1.1, 1.1, -1.6, 1.6]) add('gate', c.x + g.x + ux * o + uz * s, c.z + g.z + uz * o - ux * s, o > 0 ? Math.atan2(ux, uz) : Math.atan2(-ux, -uz), o > 0 ? .5 : 0); } });
      if (T.square) for (let i = 0; i < P.street.length; i += 3) { const s = P.street[i], n = P.street.filter(q => hyp(q[0] - s[0], q[1] - s[1]) < 1.5).length; if (n < 6 || hyp(s[0], s[1]) < 3 || s[2] > (c.outer ? 1 : 0)) continue; const m = t === 9 ? 1.6 : 1.15; for (let a = 0; a < 6; a++) { const x = c.x + s[0] + Math.sin(a * 1.047) * m, z = c.z + s[1] + Math.cos(a * 1.047) * m; add('square', x, z, Math.atan2(c.x + s[0] - x, c.z + s[1] - z), n * .12 - hyp(s[0], s[1]) * .15); } }
      if (T.graves && c.yard) for (const s of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const x = c.yard[0] + s[0] * 3.1, z = c.yard[1] + s[1] * 3.1; add('graves', x, z, toC(x, z)); }
      for (const k of ['hill', 'wild', 'shore']) if (T[k]) for (let n = 0; n < 160; n++) { const a = R() * 6.2832, d = 9 + R() * 15, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (!w.inside(x - 5 | 0, z - 5 | 0) || !w.inside(x + 5 | 0, z + 5 | 0) || P.where(x - c.x, z - c.z).ring < 2) continue; if (k === 'shore') { const [s, m] = this.outlook(x, z, 5); if (s > .2 && m < 4) add(k, x, z, toC(x, z), s * 3 - d * .05); } else { const h = this.crest(x, z); if (k === 'hill' ? h > .35 : Math.abs(h) < .4) add(k, x, z, toC(x, z), (k === 'hill' ? h * 1.6 : 0) - d * .06); } }
      let b = null, bs = -99; for (const [k, x, z, f, v0] of C) { const q = w.tile(x, z), sc = (t === 9 ? 1.2 : GROW[k]) * (c.age < 2 ? .7 : c.age < 3 ? .88 : 1), v = v0 - w.ts[q] * 1.5 + R() * 1.5 - (c.statues || []).reduce((a, s) => a + Math.max(0, 6 - hyp(s[0] - x, s[1] - z)) * 1.4, 0); if (v <= bs || w.at[q] || w.cover[q] || w.wd[q] > .04 || w.th[q] < .25 || w.ts[q] > 1.3 || !this.open(x, z, (t === 9 ? .7 : .3) * sc, 1) || (c.statues || []).some(s => hyp(s[0] - x, s[1] - z) < 3.6) || t === 9 && !level(w, x, z)) continue; bs = v; b = [r2(x), r2(z), sc * (.93 + R() * .14), r2(f)]; } return b;
    },
    raise1(c, name, why, t, look = t) { const s = this.statueSpot(c, t); if (!s) return null; const w = this.world, q = [s[0], s[1], name, why, this.year, .05, look, r2(s[2]), s[3]]; (c.statues = c.statues || []).push(q); this.settle({ kind: 'lighthouse', x: s[0], z: s[1], face: s[3], sz: (t === 9 ? 1.3 : .5) * s[2] / 1.1, civ: c.id }); w.each(s[0], s[1], 1.5, (i, j, k) => { if (w.tree[k]) w.setTree(k, 0); }); return q; },
  });
  War.prototype.statue = function (c, name, why) { const S = this.sim; c.statues = c.statues || []; if (c.statues.length > 7 || c.statues.some(s => s[2] === name)) return; const s = S.raise1(c, name, why, /^The Lost/.test(name) ? 5 : 2, 2); if (s) S.note(`${c.name} will carve a statue of ${name}, ${why}.`, c, s[0], s[1], 'peace'); };
  // worlds from before: lights and statues that stood in odd places are set up again where they belong
  Sim.load = function (d) {
    const s = old.load.call(this, d); if (d.sited) return s; for (const b of [...s.builds]) if (b.kind === 'lighthouse' && !b.sz) { const k = s.fx.length; s.raze(b, 'clear'); s.fx.length = k; } for (const c of s.civs) if (!c.gone && c.statues?.length) { const L = c.statues; c.statues = []; for (const q of L) { const n = s.raise1(c, q[2], q[3], /^The Lost/.test(q[2]) ? 5 : q[6] || 2, q[6] || 2); if (n) { n[4] = q[4]; n[5] = q[5] ?? 1; } } } return s;
  };
  const save = S0.save; S0.save = function () { const d = save.call(this); d.sited = 1; return d; };
}
// ------------------------------------------------ quarters: what stands beside what inside a town
const QUARTER = {}; for (const [q, l] of Object.entries({ heart: 'shrine bank store tavern show court library museum mail restaurant bakery cookhouse tailor inn barber dice press apothecary', work: 'smith armory works butcher brewery granary smokehouse dairy cannery firehouse jail potter stable', calm: 'school lab clinic healer bath gym orphans radio', green: 'park playground greenhouse zoo', well: 'waterworks' })) for (const k of l.split(' ')) QUARTER[k] = q;
export function quarters(Sim) {
  const S0 = Sim.prototype, old = { site: S0.site }, turnTo = (a, b) => Math.abs(((a - b) % 6.2832 + 9.4248) % 6.2832 - 3.1416);
  Object.assign(S0, {
    // the working end of town lies by one gate, the quiet end across from it
    ends(c) { if (c.ends) return c.ends; const w = this.world, g = this.plan(c).walls[0].filter(s => s.gate); let b = 0, bs = -99; for (const s of g) { const a = Math.atan2(s.x, s.z); let v = 0; for (let r = 7; r < 15; r++) { const k = w.tile(c.x + Math.sin(a) * r, c.z + Math.cos(a) * r); v += w.wd[k] > .1 ? .4 : .2 - w.ts[k] * .2; } if (v > bs) { bs = v; b = a; } } return c.ends = [r2(b), r2(b + 3.1416)]; },
    // every place along the streets where a building of this size could stand with its door on the road
    fronts(c, kind) {
      const P = this.plan(c), B = box(kind, 0, 0, 0), front = B.z + B.d, out = []; for (const p of P.roads) for (let i = 1; i < p.length - 1; i++) { const [x, z] = p[i], r = hyp(x, z); if (r > 19 || r < 1.5) continue; const dx = p[i + 1][0] - p[i - 1][0], dz = p[i + 1][1] - p[i - 1][1], l = hyp(dx, dz) || 1; for (const s of [-1, 1]) { const nx = dz / l * s, nz = -dx / l * s, d = front + .46; out.push([x + nx * d, z + nz * d, Math.atan2(-nx, -nz)]); } } return out;
    },
    // how well a building would stand in line with those already there
    inRow(L, x, z, f) { let n = 0; for (const b of L) { const d = hyp(b.x - x, b.z - z); if (d > 3.1) continue; if (turnTo(b.face || 0, f) < .4) { const s = Math.abs((b.x - x) * Math.sin(f) + (b.z - z) * Math.cos(f)); n += s < .45 ? 1.2 : .1; } else if (turnTo(b.face || 0, f) > 2.6) n += .4; else n -= .35; } return Math.min(2.4, n); },
    site(c, kind) {
      const Q = kind === 'house' ? 'home' : QUARTER[kind]; if (!Q) return old.site.call(this, c, kind); const w = this.world, P = this.plan(c), reg = w.region[w.tile(c.x, c.z)], mine = this.builds.filter(b => b.civ === c.id && b.kind !== 'center' && b.kind !== 'field'), of = q => mine.filter(b => q === 'home' ? b.kind === 'house' : QUARTER[b.kind] === q), homes = of('home'), same = Q === 'home' ? homes : of(Q), loud = of('work'), faith = mine.filter(b => b.kind === 'shrine'), E = this.ends(c), min = (L, x, z, m = 9) => L.reduce((v, b) => Math.min(v, hyp(b.x - x, b.z - z)), m), C = [];
      for (const [x, z, f, own] of Q === 'home' ? [...P.slots[0].map(s => [...s, 1]), ...P.slots[1].map(s => [...s, 1])] : this.fronts(c, kind)) {
        const X = c.x + x, Z = c.z + z; if (!w.inside(X - 2 | 0, Z - 2 | 0) || !w.inside(X + 2 | 0, Z + 2 | 0)) continue; const k = w.tile(X, Z); if (w.region[k] !== reg || !w.canBuild(X | 0, Z | 0) || w.ts[k] > 1.8) continue; const e = P.where(x, z); if (e.ring > 1) continue; const r = hyp(x, z), a = Math.atan2(x, z), W = turnTo(a, E[0]), K = turnTo(a, E[1]);
        let v = -w.ts[k] * .8 - (e.ring ? c.outer || Q === 'work' || Q === 'green' ? 1.2 : 5 : 0) + this.inRow(mine, X, Z, f) * 1.1 + this.rand() * .25;
        if (Q === 'home') v += -r * .32 - (r < 4.3 && c.age ? 4 : 0) - Math.max(0, .75 - W) * 3 - Math.max(0, 2.6 - min(loud, X, Z)) * .8 - (homes.length ? min(homes, X, Z) * .3 : 0);
        else if (Q === 'heart') { v += -r * .75 - Math.max(0, 3.5 - min(loud, X, Z)) * .4; if (kind === 'shrine') v += w.th[k] - Math.max(0, 9 - min(faith, X, Z)) * 1.4; else if (kind === 'store' || kind === 'tavern' || kind === 'bakery' || kind === 'restaurant') v -= Math.max(0, 6 - min(mine.filter(b => b.kind === kind), X, Z)) * .6; }
        else if (Q === 'work') v += -W * 2.4 - Math.max(0, 5.4 - r) * 1.4 - r * .12 - Math.max(0, 2.4 - min(homes, X, Z)) * .3 - Math.max(0, 5 - min(faith, X, Z)) * .5 - (same.length ? min(same, X, Z) * .35 : 0);
        else if (Q === 'calm') v += -K * 1.2 - r * .3 - Math.max(0, 5 - min(loud, X, Z)) * .8 - (same.length ? min(same, X, Z) * .2 : 0); else if (Q === 'green') v += -min(homes, X, Z) * .5 - r * .15 - Math.max(0, 4 - min(loud, X, Z)) * .5 - Math.max(0, 5 - min(same, X, Z)) * .4 - (r < 4 ? 2 : 0); else v += -r * .3 - (r < 4.2 ? 5 : 0) + w.th[k] * .6;
        C.push([v, X, Z, f]);
      }
      C.sort((a, b) => b[0] - a[0]); for (const [, x, z, f] of C) if (this.clear(c, kind, x, z, f)) return [x | 0, z | 0, f, x, z];
      if (Q === 'home') return null; if (Q === 'green') { const s = this.landmark(c, kind, 'park'); if (s) return s; } return old.site.call(this, c, kind);
    },
  });
}
