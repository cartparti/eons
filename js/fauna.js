import { Beast } from './soul.js';
// Wild animals. They live in herds, graze, breed, flee and hunt one another.
import { N, ANIMALS, BIOMES, MAX_ANIMALS } from './config.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b);
const byId = Object.fromEntries(ANIMALS.map((a, i) => [a.id, i])), homes = ANIMALS.map(a => new Set(a.home.map(h => BIOMES.findIndex(b => b.id === h)))), preyOf = ANIMALS.map(a => new Set((a.eats || []).map(e => byId[e])));
export class Fauna {
  constructor(sim) { this.sim = sim; this.list = []; this.herds = []; this.next = 1; this.clock = 0; }
  count(sp) { let n = 0; for (const a of this.list) if (a.sp === sp) n++; return n; }
  ok(x, z) { const w = this.sim.world, k = w.tile(x, z); return x > 1 && z > 1 && x < N - 1 && z < N - 1 && w.wd[k] < .3 && w.th[k] > 0 && w.ts[k] < 3.6; }
  spot(sp) { const w = this.sim.world, R = this.sim.rand; for (let n = 0; n < 500; n++) { const x = R() * N, z = R() * N, k = w.tile(x, z); if (homes[sp].has(w.biome[k]) && this.ok(x, z) && !this.sim.civs.some(c => !c.gone && hyp(c.x - x, c.z - z) < 14)) return [x, z]; } return null; }
  herd(sp, x, z, n) { const R = this.sim.rand, h = { id: this.next++, sp, x, z, tx: x, tz: z, wait: R() * 20 }; this.herds.push(h); for (let k = 0; k < n; k++) this.birth(h, x + (R() - .5) * 4, z + (R() - .5) * 4); return h; }
  birth(h, x, z) { if (!this.ok(x, z)) { x = h.x; z = h.z; } this.list.push(new Beast({ id: this.next++, sp: h.sp, h: h.id, x, z, dir: this.sim.rand() * 6.28, tx: x, tz: z, wait: this.sim.rand() * 4, food: .5 + this.sim.rand() * .5, size: .6, run: 0, moving: false })); }
  populate() { ANIMALS.forEach((A, sp) => { const groups = Math.max(1, Math.round(A.cap * .6 / A.herd)); for (let g = 0; g < groups; g++) { const s = this.spot(sp); if (s) this.herd(sp, s[0], s[1], A.herd); } }); for (const a of this.list) a.size = .8 + this.sim.rand() * .2; }
  release(id, x, z, n) { const sp = byId[id]; this.herd(sp, x, z, n || ANIMALS[sp].herd); }
  gift(x, z) { const b = this.sim.world.biome[this.sim.world.tile(x, z)]; let set = ANIMALS.map((A, i) => i).filter(i => homes[i].has(b) && !ANIMALS[i].eats); if (!set.length) set = [byId.rabbit, byId.goat]; const sp = set[this.sim.rand() * set.length | 0]; this.herd(sp, x, z, Math.min(6, ANIMALS[sp].herd)); }
  remove(a) { a.gone = 1; const i = this.list.indexOf(a); if (i >= 0) this.list.splice(i, 1); }
  scare(x, z, r) { for (const a of [...this.list]) { const d = hyp(a.x - x, a.z - z); if (d < r) this.remove(a); else if (d < r * 3) this.flee(a, x, z); } }
  flee(a, x, z) { const d = Math.atan2(a.x - x, a.z - z) + (this.sim.rand() - .5); a.tx = a.x + Math.sin(d) * 8; a.tz = a.z + Math.cos(d) * 8; a.run = 3; a.wait = 0; }
  quarry(c, r) { let b = null, bd = r; for (const a of this.list) { if (preyOf[a.sp].size || ANIMALS[a.sp].id === 'elephant') continue; const d = hyp(a.x - c.x, a.z - c.z); if (d < bd) { bd = d; b = a; } } return b; }
  kill(id, p) { const a = this.list.find(a => a.id === id); if (!a || hyp(a.x - p.x, a.z - p.z) > 5 || this.sim.rand() < .25) { if (a) this.flee(a, p.x, p.z); return 0; } this.remove(a); for (const q of this.list) if (q.h === a.h) this.flee(q, p.x, p.z); return ANIMALS[a.sp].meat; }
  step(dt) {
    const w = this.sim.world, R = this.sim.rand;
    for (const h of this.herds) { if ((h.wait -= dt) > 0) continue; if (h.march) { const m = h.march, dx = m[0] - h.x, dz = m[1] - h.z, d = hyp(dx, dz); h.wait = 3; if (d < 5 || (m[2] -= 3) < 0) { h.march = null; continue; } let g = 0; for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const q = Math.atan2(dx, dz) + o, x = h.x + Math.sin(q) * 4.5, z = h.z + Math.cos(q) * 4.5; if (this.ok(x, z)) { h.x = x; h.z = z; g = 1; break; } } if (!g) h.march = null; continue; } const a = R() * 6.28, d = 6 + R() * 16, x = h.x + Math.sin(a) * d, z = h.z + Math.cos(a) * d; h.wait = 1; if (this.ok(x, z) && (w.ts[w.tile(x, z)] < 1.6 || ANIMALS[h.sp].id === 'goat') && (homes[h.sp].has(w.biome[w.tile(x, z)]) || R() < .06)) { h.x = x; h.z = z; h.wait = 14 + R() * 26; } }
    const f = this.sim.focus, tk = this.tk = (this.tk || 0) + 1, dt0 = dt; for (const a of this.list) {
      // far from any eye the beasts take longer strides, less often
      if (f && !a.man && (f.d > 90 || Math.abs(a.x - f.x) > f.r || Math.abs(a.z - f.z) > f.r)) { if ((tk + a.id) % 4) continue; dt = dt0 * 4; } else dt = dt0;
      if (a.man && this.stalk(a, dt)) continue;
      if (a.prey) { const q = a.prey; if (!this.alive(q) || hyp(q.x - a.x, q.z - a.z) > 18) a.prey = null; else { a.tx = q.x; a.tz = q.z; a.run = 1; a.wait = 0; if (hyp(q.x - a.x, q.z - a.z) < .7) { this.felled?.(q); this.remove(q); a.food = 1; a.prey = null; a.run = 0; a.wait = 6; this.sim.fx.push({ kind: 'dust', x: q.x, z: q.z }); } } }
      if (a.wait > 0) { a.wait -= dt; a.moving = false; continue; } a.run = Math.max(0, a.run - dt);
      const A0 = ANIMALS[a.sp].id, dx = a.tx - a.x, dz = a.tz - a.z, d = hyp(dx, dz), s = ANIMALS[a.sp].speed * (a.run ? .62 : .17) * dt * (A0 === 'goat' ? 1 : 1 / (1 + Math.max(0, w.ts[w.tile(a.x, a.z)] - .6) * .6));
      if (d < .15 || d <= s) { a.moving = false; const h = this.hmap?.get(a.h), r = h?.march ? 2.6 : R() < .3 ? 1 : 3.2; if (h) { a.tx = h.x + (R() - .5) * 2 * r; a.tz = h.z + (R() - .5) * 2 * r; } a.wait = h?.march ? 0 : 1 + R() * 6; if (h?.march) a.run = 3; continue; }
      const nx = a.x + dx / d * s, nz = a.z + dz / d * s; if (!this.ok(nx, nz) && this.ok(a.x, a.z)) { const q = R() * 6.28; a.tx = a.x + Math.sin(q) * 3; a.tz = a.z + Math.cos(q) * 3; a.wait = .2; a.prey = null; continue; }
      a.x = nx; a.z = nz; a.dir = Math.atan2(dx, dz); a.moving = true;
    }
  }
  alive(a) { return !a.gone; }
  second() {
    const S = this.sim, w = S.world, R = S.rand, n = ANIMALS.map(() => 0), left = new Map(); this.hmap = new Map(this.herds.map(h => [h.id, h])); for (const a of this.list) { n[a.sp]++; left.set(a.h, (left.get(a.h) || 0) + 1); } this.herds = this.herds.filter(h => left.has(h.id)); this.counts = n;
    // animals sorted by the patch of land they stand on, so each only has to look at its neighbours
    const near = new Map(), key = (x, z) => (x >> 3) * 1000 + (z >> 3), prowl = new Set(); for (const a of this.list) { const k = key(a.x, a.z), l = near.get(k); if (l) l.push(a); else near.set(k, [a]); if (ANIMALS[a.sp].eats && a.food < .55) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) prowl.add(((a.x >> 3) + i) * 1000 + (a.z >> 3) + j); }
    const L = [...this.list], parts = S.drip ? 6 : 1, size = Math.ceil(L.length / parts); for (let q = 1; q < parts; q++) S.later(() => this.graze(L.slice(q * size, (q + 1) * size), n, near, key, prowl)); this.graze(parts > 1 ? L.slice(0, size) : L, n, near, key, prowl);
    // when a kind nearly dies out, a few wander in from beyond the hills
    if (++this.clock % 30 === 0) ANIMALS.forEach((A, sp) => { if ((this.caps?.[sp] ?? 1) && n[sp] < Math.max(2, A.herd) && R() < .4) { const s = this.spot(sp); if (s) this.herd(sp, s[0], s[1], A.herd); } });
  }
  graze(L, n, near, key, prowl) {
    const S = this.sim, w = S.world, R = S.rand; for (const a of L) { if (a.gone) continue;
      const A = ANIMALS[a.sp], k = w.tile(a.x, a.z); a.size = Math.min(1, a.size + .012); if (a.rogue) a.size = a.myth || 1.45; if (w.wd[k] > .9 || w.fire[k] > .3) { this.remove(a); continue; }
      if (A.eats) {
        // the dead are an easy meal
        if (a.food < .85 && !a.prey && S.war.bodies.length) { let b = null, bd = 24; for (const q of S.war.bodies) { if (q.held || q.flesh < .08) continue; const d = hyp(q.x - a.x, q.z - a.z); if (d < bd && (d < 1.2 || R() < .3) && !S.people.some(p => Math.abs(p.x - q.x) < 3 && Math.abs(p.z - q.z) < 3)) { bd = d; b = q; } } if (b) { if (bd < .9) { b.flesh -= .07; a.food = Math.min(1, a.food + .06); a.wait = 1.2; a.dir = Math.atan2(b.x - a.x, b.z - a.z); S.fx.push({ kind: 'blood', x: b.x, z: b.z, n: 4 }); if (R() < .2 && b.lost < 15) b.lost |= 1 << (R() * 4 | 0); } else { a.tx = b.x; a.tz = b.z; a.run = bd > 6 ? 2 : .5; a.wait = 0; } a.food -= .003; continue; } }
        a.food -= .004; if (a.rogue) { a.food = Math.max(.1, a.food); continue; } if (a.food <= 0) { this.remove(a); continue; }
        if (a.food < .55 && !a.prey) { let b = null, bd = 14; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) { const l = near.get(((a.x >> 3) + i) * 1000 + (a.z >> 3) + j); if (l) for (const q of l) if (!q.gone && preyOf[a.sp].has(q.sp)) { const d = hyp(q.x - a.x, q.z - a.z); if (d < bd) { bd = d; b = q; } } } a.prey = b; }
        if (a.food > .75 && n[a.sp] < (this.caps?.[a.sp] ?? A.cap) && this.list.length < MAX_ANIMALS && R() < .004) this.birth(this.hmap.get(a.h) || a, a.x, a.z);
      } else {
        a.food += (w.wet[k] - .12) * .02; a.food = Math.min(1, a.food); if (a.food <= 0 && R() < .02) { this.remove(a); continue; } a.food = Math.max(0, a.food);
        if (prowl.has(key(a.x, a.z))) seen: for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = near.get(((a.x >> 3) + i) * 1000 + (a.z >> 3) + j); if (l) for (const q of l) if (q.food < .55 && ANIMALS[q.sp].eats && !q.gone && preyOf[q.sp].has(a.sp) && Math.abs(q.x - a.x) < 4 && Math.abs(q.z - a.z) < 4) { this.flee(a, q.x, q.z); break seen; } }
        if (a.food > .5 && n[a.sp] < (this.caps?.[a.sp] ?? A.cap) && this.list.length < MAX_ANIMALS && R() < .0035) { const h = this.hmap.get(a.h); if (h) this.birth(h, a.x, a.z); }
      }
    }
  }
  save() { const r = v => Math.round(v * 10) / 10; return { next: this.next, herds: this.herds.map(h => [h.id, h.sp, r(h.x), r(h.z)]), list: this.list.map(a => [a.sp, a.h, r(a.x), r(a.z), r(a.food), r(a.size), ...(a.cal ? [a.cal] : [])]) }; }
  load(d) { this.herds = d.herds.map(h => ({ id: h[0], sp: h[1], x: h[2], z: h[3], wait: 5 })); this.next = d.next; this.list = d.list.map(a => new Beast({ id: this.next++, sp: a[0], h: a[1], x: a[2], z: a[3], food: a[4], size: a[5], ...(a[6] ? { cal: a[6] } : {}), dir: 0, tx: a[2], tz: a[3], wait: Math.random() * 4, run: 0, moving: false })); }
}
