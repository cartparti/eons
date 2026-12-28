// A land full of animals: how many each stretch of country can feed, herds that shy away from people, and hunters on four legs that do not.
import { N, ANIMALS, BIOMES, MAX_ANIMALS } from './config.js';
import { is } from './lives.js';
const hyp = Math.hypot, pickOf = (l, r) => l[r() * l.length | 0], ID = Object.fromEntries(ANIMALS.map((a, i) => [a.id, i]));
// open ground one animal needs. Good country is crowded, rock and ice are not
const ROOM = { snow: 120, rock: 95, desert: 90, tundra: 62, beach: 300 }, BOLD = new Set(['bison', 'elephant', 'boar', 'moose', 'horse', 'giraffe', 'camel']), CHARGE = { bison: .05, elephant: .05, boar: .07, moose: .06 }, FIERCE = new Set(['wolf', 'bear', 'lion', 'tiger', 'croc']);
const SAY = { charge: ['Look out! It is coming!', 'Why did you go so close?', 'Climb something!'], maul: ['Get it off me!', 'HELP!', 'Back! Back, you devil!'], beat: ['And stay away!', 'It is dead. It is really dead.', 'Did you see that? DID YOU SEE THAT?'], flee: ['Look at them go.', 'We scared them.'] };
export function wildlife(Sim, Fauna) {
  const F = Fauna.prototype, S0 = Sim.prototype, old = { second: F.second, load: F.load, populate: F.populate };
  Object.assign(F, {
    measure() {
      const w = this.sim.world, area = BIOMES.map(() => 0), caps = ANIMALS.map(() => 0); for (let k = 0; k < w.biome.length; k++) if (w.th[k] > 0 && w.wd[k] < .3) area[w.biome[k]]++; let all = 0;
      BIOMES.forEach((b, i) => { const H = ANIMALS.map((a, n) => n).filter(n => ANIMALS[n].home.includes(b.id)), sum = H.reduce((s, n) => s + ANIMALS[n].cap, 0); for (const n of H) { const v = area[i] / (ROOM[b.id] || 36) * ANIMALS[n].cap / sum; caps[n] += v; all += v; } });
      const f = Math.min(1, MAX_ANIMALS / Math.max(1, all)); this.caps = caps.map((v, n) => v < .5 ? 0 : Math.max(ANIMALS[n].herd, Math.round(v * f))); return this.caps;
    },
    // fill the land up to a share of what it can carry
    fill(share) { const n = ANIMALS.map(() => 0); for (const a of this.list) n[a.sp]++; for (let sp = 0; sp < ANIMALS.length; sp++) { let tries = 0; while (n[sp] < this.caps[sp] * share && tries++ < 60) { const s = this.spot(sp); if (!s) break; const h = this.herd(sp, s[0], s[1], this.band(sp)); n[sp] += this.list.filter(a => a.h === h.id).length; } } },
    band(sp) { const A = ANIMALS[sp]; return Math.max(1, Math.round(A.herd * (.6 + this.sim.rand() * .9))); },
    populate() { this.measure(); this.fill(.8); for (const a of this.list) a.size = .75 + this.sim.rand() * .25; },
    load(d) { old.load.call(this, d); this.measure(); if (!d.dense) this.fill(.7); },
    // people walking up to animals, and animals that take an interest in people
    wary() {
      const S = this.sim, R = S.rand, f = S.focus, cell = new Map(), key = (x, z) => (x >> 2) * 1000 + (z >> 2); for (const p of S.people) { if (p.sea || p.dead) continue; const k = key(p.x, p.z), l = cell.get(k); if (l) l.push(p); else cell.set(k, [p]); }
      for (const a of this.list) {
        if (a.rogue || f && !((this.clock + a.id) % 3 === 0) && (Math.abs(a.x - f.x) > f.r || Math.abs(a.z - f.z) > f.r)) continue; const A = ANIMALS[a.sp], fierce = FIERCE.has(A.id); let b = null, bd = fierce ? 5 : BOLD.has(A.id) ? 1.5 : 2.5, n = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of cell.get(((a.x >> 2) + i) * 1000 + (a.z >> 2) + j) || []) { const d = hyp(p.x - a.x, p.z - a.z); if (d < 4) n++; if (p.army && !fierce && d < 4.5 && d / 2 < bd) { bd = d / 2; b = p; } else if (d < bd) { bd = d; b = p; } } if (!b) continue;
        if (fierce) { if (n > 4) { if (!a.run) this.flee(a, b.x, b.z); a.prey = null; } else if (n < 4 && S.t > (this.calm || 0) && a.food < .4 && !a.prey && !b.army && !b.up && b.age > 14 && !(a.shy > S.t) && R() < .3) { a.man = b.id; a.manT = S.t + 9; this.calm = S.t + 50; } continue; }
        if (b.plot?.k === 'hunt' || b.plot?.k === 'herd') continue; if (CHARGE[A.id] && bd < 1.5 && b.age > 14 && R() < CHARGE[A.id]) { b.hp -= .16; b.how = 'a charging ' + A.name.toLowerCase(); b.act = { k: 'hit', t: S.t }; b.scared = S.t + 5; S.lives.say(b, pickOf(SAY.charge, R), 3); S.lives.feel(b, `A ${A.name.toLowerCase()} nearly killed me`, -.1); a.dir = Math.atan2(b.x - a.x, b.z - a.z); this.flee(a, b.x, b.z); continue; }
        if (!a.run) { this.flee(a, b.x, b.z); const h = this.hmap?.get(a.h); if (h && !h.march && R() < .1) { h.x += (h.x - b.x) * .3; h.z += (h.z - b.z) * .3; if (!this.ok(h.x, h.z)) { h.x = a.x; h.z = a.z; } } }
      }
    },
    // a hungry beast goes for someone, and they fight back
    stalk(a, dt) {
      const S = this.sim, p = S.byId.get(a.man), A = ANIMALS[a.sp], R = S.rand; if (!p || S.t > a.manT || p.sea || p.hp <= 0 || p.meet) { a.man = 0; a.shy = S.t + 40; return false; } const dx = p.x - a.x, dz = p.z - a.z, d = hyp(dx, dz); a.dir = Math.atan2(dx, dz); a.moving = d > .45;
      if (d > .45) { const v = Math.min(d, A.speed * .62 * dt), x = a.x + dx / d * v, z = a.z + dz / d * v; if (!this.ok(x, z)) { a.man = 0; return false; } a.x = x; a.z = z; a.run = 1; if (d < 3 && !p.gaze && !p.army) p.gaze = [a.x, a.z, S.t + 1.2, 'ready']; return true; }
      if ((a.bite || 0) > S.t) return true; a.bite = S.t + 1.5; const big = a.rogue ? 1.35 : 1, hard = { wolf: .13, croc: .3, bear: .3, lion: .28, tiger: .32 }[A.id] || .12; S.war.wound(p, hard * big * (.7 + R() * .6), p, S.civ(p.civ), 'a ' + (a.rogue ? 'man-eating ' : '') + A.name.toLowerCase()); if (!S.byId.has(p.id) || p.down) { a.food = Math.min(1, a.food + .5); a.man = 0; a.shy = S.t + 60; a.kills = (a.kills || 0) + 1; const c = S.civ(p.civ); if (c) S.note(`A ${A.name.toLowerCase()} ${p.down ? 'leaves' : 'kills'} ${p.name} of ${c.name}${p.down ? ' for dead' : ''} in the wild.`, c, p.x, p.z); return true; }
      if (R() < .5) S.lives.say(p, pickOf(SAY.maul, R), 2); S.lives.show?.(p, 'terror', 6); const help = S.people.filter(o => o !== p && o.age > 15 && !o.down && hyp(o.x - a.x, o.z - a.z) < 2.6).slice(0, 4), all = [p, ...help]; let hit = 0; for (const o of all) { if (o.sea) continue; o.dir = Math.atan2(a.x - o.x, a.z - o.z); o.act = { k: 'thrust', t: S.t + R() * .3 }; if (R() < (o.guard || o.me.craft === 'hunter' ? .5 : is(o, 'brave') ? .36 : .22)) hit++; }
      a.hurt = (a.hurt || 0) + hit; if (hit) S.fx.push({ kind: 'blood', x: a.x, z: a.z, n: 8, dir: a.dir }); const tough = { wolf: 2, croc: 3, bear: 4, lion: 3, tiger: 3 }[A.id] * (a.rogue ? 2.2 : 1); if (a.hurt >= tough) { this.slain(a, all[R() * all.length | 0]); return true; } if (a.hurt && R() < (a.rogue ? .1 : .4)) { a.man = 0; a.shy = S.t + 60; this.flee(a, p.x, p.z); S.lives.feel(p, `I fought off a ${A.name.toLowerCase()}`, .1); S.lives.log(p, `Fought off a ${A.name.toLowerCase()} in the wild`); } return true;
    },
    slain(a, p) { const S = this.sim, A = ANIMALS[a.sp], c = S.civ(p.civ); this.remove(a); S.war.spill(a.x, a.z, .25); S.fx.push({ kind: 'dust', x: a.x, z: a.z, n: 6 }); S.lives.say(p, pickOf(SAY.beat, S.rand), 4); p.act = { k: 'cheer', t: S.t }; S.lives.log(p, `Killed a ${A.name.toLowerCase()} by hand`); S.lives.feel(p, 'I am still shaking', .15); c.food += A.meat; if (a.rogue) S.beastDown?.(a, p, c); else S.jot?.(`${p.name} of ${c.name} kills an attacking ${A.name.toLowerCase()}.`, c.id, p); },
    second() { if (!this.caps) this.measure(); old.second.call(this); this.wary(); if (this.clock % 240 === 0) this.measure(); if (this.clock % 6 === 0) { const R = this.sim.rand, L = ANIMALS.map((a, i) => i).filter(i => (this.counts?.[i] || 0) < this.caps[i] * .62), sp = L.length ? pickOf(L, R) : -1, s = sp >= 0 && this.spot(sp), f = this.sim.focus; if (s && !(f && f.d < 70 && hyp(s[0] - f.x, s[1] - f.z) < f.r * .7)) this.herd(sp, s[0], s[1], this.band(sp)); } },
  });
  const save = F.save; F.save = function () { return { ...save.call(this), dense: 1 }; };
}
