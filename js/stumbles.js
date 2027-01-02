// Feet slip, runners trip, shoulders meet, pots break and apples fall. Small accidents of bodies and things with weight.
import { BIOMES, N } from './config.js';
import { LOOSE } from './loose.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const OUCH = ['Ow!', 'My knee...', 'I am fine. I am fine.', 'Who put that there?', 'Nobody saw that.', 'Ow, ow, ow.'], BUMP = ['Watch it!', 'Hey!', 'Mind where you run!', 'Oi!', 'Slow down!'], ICY = ['Whoa!', 'Ice!', 'Careful, it is slippery!'], LAUGH = ['Ha! Did you see that?', 'Are you all right?', 'Up you get!'];
// bk: how hard it can be hit before it breaks, bits: what flies
Object.assign(LOOSE, { pot: { r: .075, m: .9, roll: .6, hop: .1, n: 'pot', tip: 1, bk: 1.7 }, basket: { r: .085, m: .5, roll: .7, up: 1, hop: .3, n: 'basket', tip: 1 }, bucket: { r: .075, m: .9, roll: .5, up: 1, hop: .25, n: 'bucket', tip: 1 }, apple: { r: .028, m: .08, roll: .5, up: 1, hop: .35, n: 'apple' }, coconut: { r: .04, m: .3, roll: .4, up: 1, hop: .3, n: 'coconut' }, wheel: { r: .13, m: 2, roll: .22, up: 1, hop: .3, n: 'wheel', tip: 1 } });
LOOSE.pumpkin.bk = 2.6; LOOSE.crate.bk = 3.4; LOOSE.barrel.bk = 4; const FRUIT = { oak: 'apple', palm: 'coconut', cherry: 'apple' };
export function stumbles(Sim) {
  const S0 = Sim.prototype, old = { live: S0.live, slip: S0.slip, second: S0.second, phys8: S0.phys8 };
  Object.assign(S0, {
    // off their feet. d: which way they are thrown, v: how hard, more: how long they stay down
    topple61(p, d, v = 1, more = 0) {
      if (p.down || p.deep || p.in || p.sea || p.tank || p.mount || p.ride || p.up > .2 || p.babe || p.me.due || p.hp <= 0 || p.act?.k === 'thrown' && this.t - p.act.t < 2.4) return false;
      p.act = { k: 'thrown', t: this.t, d, v, more }; p.sw = null; p.kb8 = [Math.sin(d) * v * .7, Math.cos(d) * v * .7]; (this.kn8 || (this.kn8 = new Set())).add(p); if (p.army) p.stun = Math.max(p.stun || 0, 1.9 + more);
      if (p.carry && !p.army) { const k = { food: 'basket', wood: 'log', stone: 'rock', goods: 'crate' }[p.carry[0]]; if (k && this.drop8 && this.rand() < .7) this.drop8(k, p.x, p.z, { y: this.world.y(p.x, p.z) + .2, vx: Math.sin(d) * 1.2, vz: Math.cos(d) * 1.2, vy: .9, s: k === 'rock' ? .5 : .8 }); } return true;
    },
    floored61(p) { return p.act?.k === 'thrown' && this.t < p.act.t + 2.05 + (p.act.more || 0); },
    live(p, dt) {
      if (p.act && !p.army && this.floored61(p) && p.hp > 0 && !p.down) { p.mv = 0; p.age += dt / 215; return; }
      old.live.call(this, p, dt); if (p.hp <= 0 || p.down || p.deep || p.sea || p.in || !p.mv || p.up > .1) return;
      const fast = (p.run || p.scared > this.t || p.fgt && 0) && !p.mount && !p.ride, R = this.rand; if (!fast && !(p.drunk > .6) && !(p.age < 9) && !(p.wp > .2)) return;
      const g = Math.abs(p.gr || 0), ice = this.icy61(p), odds = (fast ? .006 + g * .02 : .0007 + g * .003) * (ice ? 3 : 1) * (p.drunk > .6 ? 6 : 1) * (p.age < 9 && fast ? 2 : 1) * (p.age > 62 ? 2 : 1); if (p.id === this.me) { if (!(fast && (ice || g > .8)) || R() > dt * odds * 2) return; } else if (R() > dt * odds) return;
      if (!this.topple61(p, (p.dir || 0), fast ? 1.5 : .8, R() * .5)) return; this.fx.push({ kind: 'dust', x: p.x, z: p.z, n: 4 }); if (!this.afar(p.x, p.z)) { this.lives.say(p, pickOf(ice ? ICY : OUCH, R), 2.6); const q = this.people.find(q => q !== p && !q.army && !q.plot && !q.mv && !q.sayU && q.age > 6 && hyp(q.x - p.x, q.z - p.z) < 1.6); if (q) { q.dir = Math.atan2(p.x - q.x, p.z - q.z); q.act = { k: R() < .5 ? 'laugh' : 'point', t: this.t + .6 }; this.later(() => this.lives.say(q, pickOf(LAUGH, R), 2.6)); } }
    },
    icy61(p) { const w = this.world, W = this.weather, k = Math.min(63, p.z / N * 64 | 0) * 64 + Math.min(63, p.x / N * 64 | 0); return (W.snowpack[k] > .25 || W.damp[k] > .75) && w.temp[w.tile(p.x, p.z)] < .5; },
    slip(p, g) { old.slip.call(this, p, g); if (p.hp > 0 && !p.dead) { const w = this.world, e = .6, gx = w.y(p.x + e, p.z) - w.y(p.x - e, p.z), gz = w.y(p.x, p.z + e) - w.y(p.x, p.z - e); this.topple61(p, Math.atan2(-gx, -gz), 2.4, 1); } },
    // those who run into somebody: a shoulder, a stagger, now and then both on the ground
    bumps61() {
      const R = this.rand, T = this.t, near = []; for (const p of this.people) if (!p.deep && !p.in && !p.sea && !p.down && !(p.up > .1) && !this.afar(p.x, p.z)) near.push(p); if (near.length > 500) return;
      for (const p of near) { if (!p.mv || !(p.run || p.scared > T || p.id === this.me && p.fast61) || p.bm61 > T || p.army) continue; for (const q of near) { if (q === p || Math.abs(q.x - p.x) > .17 || Math.abs(q.z - p.z) > .17 || q.bm61 > T || q.army || q.id === this.me && !p.run || q.arms || q.babe || q.plot && /bed|labour|held|cell|wed|love/.test(q.plot.k)) continue; const d = hyp(q.x - p.x, q.z - p.z); if (d > .17 || Math.cos(Math.atan2(q.x - p.x, q.z - p.z) - (p.dir || 0)) < .2) continue;
        p.bm61 = T + 1.4; q.bm61 = T + 2.5; const a = p.dir || 0; if (q.age < 60 && R() < .1) this.topple61(q, a, 1.2); else if (!q.act || T - q.act.t > 1) { q.jolt61 = [Math.sin(a) * 2.2, Math.cos(a) * 2.2, T]; } p.jolt61 = [-Math.sin(a) * 1.4, -Math.cos(a) * 1.4, T]; if (!(q.scared > T) && R() < .5) this.lives.say(q, pickOf(BUMP, R), 2.2); break; } }
    },
    phys8(dt) {
      const L = this.loose8, was = []; if (L) for (const q of L) if (q.on && LOOSE[q.k].bk) was.push(q, q.vx, q.vy, q.vz, this.byId.size); old.phys8.call(this, dt);
      for (let i = 0; i < was.length; i += 5) { const q = was[i], dv = hyp(hyp(q.vx - was[i + 1], q.vz - was[i + 3]), Math.max(0, q.vy - was[i + 2])); if (dv > LOOSE[q.k].bk && !q.wet) this.smash61(q); }
      for (const e of this.fx) if ((e.kind === 'boom' || e.kind === 'breach') && !e.b61) { e.b61 = 1; for (const q of [...this.loose8 || []]) if (LOOSE[q.k].bk && hyp(q.x - e.x, q.z - e.z) < (e.r || 1) * 1.1) this.smash61(q); }
      if ((this.bt61 = (this.bt61 || 0) + dt) > .18) { this.bt61 = 0; this.bumps61(); }
    },
    smash61(q) { const i = this.loose8.indexOf(q); if (i < 0) return; this.loose8.splice(i, 1); this.cell8 = null; this.fx.push({ kind: 'smash61', x: q.x, z: q.z, y: q.y, k: q.k, vx: q.vx, vz: q.vz }); if (q.k === 'crate' && this.rand() < .6 || q.k === 'barrel' && this.rand() < .3) for (let k = 0; k < 3; k++) this.drop8('apple', q.x, q.z, { y: q.y, vx: (this.rand() - .5) * 2, vz: (this.rand() - .5) * 2, vy: 1 + this.rand() }); },
    second() {
      old.second.call(this); this.later(() => {
        const L = this.loose8 || (this.loose8 = []), w = this.world, R = this.rand, f = this.focus; for (let i = L.length - 1; i >= 0; i--) if ((L[i].k === 'apple' || L[i].k === 'coconut') && !L[i].on && this.t - L[i].t > 70 && R() < .05) { L.splice(i, 1); this.cell8 = null; }
        // ripe fruit lets go, more of it in a wind
        if (f && f.d < 60 && this.season > .42 && this.season < .8 && L.length < 130) for (let n = 0; n < 5; n++) { const x = f.x + (R() - .5) * 22, z = f.z + (R() - .5) * 22; if (!(x > 2 && z > 2 && x < N - 2 && z < N - 2)) continue; const k = w.tile(x, z), K = BIOMES[w.biome[k]].kinds.find(s => FRUIT[s]); if (!K || w.tree[k] < .6 || R() > .12 + this.weather.rough(x, z) * .5) continue; this.drop8(FRUIT[K], x, z, { y: w.y(x, z) + .8 + R() * .4, s: .9 + R() * .3, vx: (R() - .5) * .3, vz: (R() - .5) * .3 }); break; }
        // what stands about in town
        const T = this.towns(); if (T.length && R() < .3) { const c = pickOf(T, R), B = this.builds.filter(b => b.civ === c.id && b.done >= 1 && ['house', 'market', 'store', 'bakery', 'workshop', 'restaurant', 'stable', 'farm'].includes(b.kind)), b = B.length && pickOf(B, R); if (b && L.filter(q => q.c === c.id).length < Math.min(24, 4 + (c.pop || 0) / 6)) { const k = pickOf(b.kind === 'workshop' || b.kind === 'stable' ? c.age > 1 ? ['wheel', 'bucket'] : ['bucket'] : b.kind === 'market' || b.kind === 'store' || b.kind === 'bakery' ? ['basket', 'pot', 'basket'] : ['pot', 'bucket', 'basket', 'pot'], R), a = (b.face || 0) + (R() < .5 ? 1.2 : -1.2), d = .75 + R() * .2, x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d, t = w.tile(x, z); if (!w.block[t] && w.wd[t] < .05 && !w.road[t] && w.ts[t] < .8 && !this.solid(x, z) && L.every(e => hyp(e.x - x, e.z - z) > .2)) { const q = this.drop8(k, x, z, { c: c.id, s: .85 + R() * .3 }); q.on = 0; } } }
      });
    },
  });
}
