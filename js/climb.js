// High ground is hard. Steep slopes slow everyone down, tire them and sometimes throw them off, so people look for the way round,
// and before a bad climb they ask whether the thing on the other side is worth it.
import { YEAR, grow } from './config.js';
import { N } from './config.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0];
// what the thing at the far end is worth, in sweat. Whatever is not here is never weighed: going home, for one
const WORTH = { hunt: 34, fish: 22, dream: 26, lode: 70, travel: 80, pilgrim: 230, honor: 60, gawk: 40, fell: 24, crew: 24, date: 6, visitplace: 6, posse: 170, seek: 400 };
const WHY = { trade: 75, bard: 60, love: 170, match: 260, pilgrim: 200, visit: 60 }, JOBS = { wood: 16, stone: 22, gather: 16, food: 16, hunt: 26 };
const SAY = { no: ['Over that? Not for this.', 'Look at that slope. No. We go home.', 'My legs say no, and I agree with them.', 'It is not worth breaking a neck for.', 'There must be some other day for this.'], yes: ['Over the mountain, then.', 'No way round. Up we go.', 'One foot, then the other.', 'It had better be worth it.', 'Do not look down.'], rest: ['Wait. Let me breathe.', 'Give me a moment.', 'Who put this mountain here?', 'My chest is on fire.', 'Is that the top? That is not the top.'], slip: ['Whoa!', 'The rock is loose!', 'I am all right. I am all right.', 'Hold on!'], top: ['Look at that. You can see everything.', 'We made it. We actually made it.', 'I can see the smoke of home from here.'] };
export function climbing(Sim, World, War, Society) {
  const W0 = World.prototype, S0 = Sim.prototype, P = Society.prototype, R0 = War.prototype, old = { path: W0.path, move: S0.move, live: S0.live, go: S0.go, steer: R0.steer, along: R0.along, raise: R0.raise, send: R0.send, walk: P.walk };
  // what one stretch of ground costs whoever has to cross it
  W0.steep = function (k) { const s = this.ts[k]; return s < .7 ? s * .5 : (.35 + Math.pow(s - .7, 1.5) * 4.2) * (this.road[k] ? .35 : this.trail[k] > .4 ? .75 : 1); };
  W0.gentle = function (x0, z0, x1, z1) { const n = Math.ceil(hyp(x1 - x0, z1 - z0)); for (let s = 0; s <= n; s++) { const k = this.tile(x0 + (x1 - x0) * s / n, z0 + (z1 - z0) * s / n); if (this.ts[k] > 1.25 || this.fear?.[k] > .3) return false; } return true; };
  W0.path = function (...a) { const L = old.path.apply(this, a); if (!L) return L; let toil = 0, top = 0; for (const [x, z] of L) { const k = this.tile(x, z), v = this.steep(k); if (v > .6) toil += v - .4; if (this.th[k] > top) top = this.th[k]; } L.toil = toil; L.top = top; return L; };
  // how the ground slopes under someone, and what that leaves of their pace
  const grade = (w, x, z, tx, tz) => { const k = w.tile(x, z); if (w.ts[k] < .5 || w.deck.has(k)) return 0; const d = hyp(tx - x, tz - z); if (d < .05) return 0; const g = (w.y(x + (tx - x) / d * .4, z + (tz - z) / d * .4) - w.y(x, z)) / .4; return w.road[k] ? g * .45 : g; };
  const ease = g => g > 0 ? Math.max(.2, 1 / (1 + Math.pow(g / .7, 1.6))) : g < -.6 ? Math.max(.4, 1 + (g + .6) * .6) : 1;
  S0.heave = function (p, tx, tz) { const g = grade(this.world, p.x, p.z, tx, tz); p.gr = g; return g ? ease(g) * (g > .4 && (p.carry || p.mat || p.pull || p.haul) ? .75 : 1) : 1; };
  S0.move = function (p, x, z, s) { return old.move.call(this, p, x, z, s * this.heave(p, x, z)); };
  R0.steer = function (p, x, z, v, dt) { return old.steer.call(this, p, x, z, v * this.sim.heave(p, x, z), dt); };
  R0.along = function (o, v, dt) { const t = o.path?.[0]; return old.along.call(this, o, t ? v * ease(grade(this.sim.world, o.x, o.z, t[0], t[1])) : v, dt); };
  // strength for a climb: the old, the sick, the loaded and those with child think twice
  S0.legs = function (p) { const w = this.world; return (p.age > 60 ? .35 : p.age > 48 ? .7 : p.age < 14 ? .4 : 1) * (p.sick ? .3 : 1) * (p.me.due ? .25 : 1) * (p.babe ? .5 : 1) * (p.me.lost & 12 ? .3 : 1) * (is(p, 'brave') ? 1.35 : is(p, 'timid') ? .65 : 1) * (is(p, 'stubborn') ? 1.4 : is(p, 'lazy') ? .5 : 1) * (this.season > .75 ? .7 : 1) * (p.wp > .3 ? .6 : 1) * Math.max(.4, p.hp); };
  S0.shirk = function (p) { if (this.t < (p.grumT || 0)) return; p.grumT = this.t + 30; this.lives.say(p, pickOf(SAY.no, this.rand), 5); this.lives.feel(p, 'Looked up at the mountain, and turned round', 0); };
  P.walk = function (p, x, z, v, dt) {
    const q = p.plot, w0 = q.way, r = old.walk.call(this, p, x, z, v, dt), L = q.way; if (L && L !== w0 && L.toil > 6 && p.plot === q) { const S = this.sim, back = q.s === 'back' || q.home, W = q.k === 'travel' ? WHY[q.why] ?? 80 : WORTH[q.k];
      if (W && !q.lead && !back && !q.exile && !q.sworn && L.toil > W * S.legs(p)) { q.way = null; q.lost = 1; p.mv = 0; S.shirk(p); return false; } q.sworn = 1; if (L.toil > 26) { p.trekUp = L.toil; if (S.t > (p.grumT || 0)) { p.grumT = S.t + 40; S.lives.say(p, pickOf(SAY.yes, S.rand), 5); } } }
    return r;
  };
  S0.go = function (p, x, z, job, ...a) { const ok = old.go.call(this, p, x, z, job, ...a); if (!ok) return ok; const w = this.world, W = JOBS[job]; if (W && (p.path.toil > W * this.legs(p) || w.fear?.[w.tile(x, z)] > .45)) { if (p.path.toil > W * this.legs(p) && this.rand() < .2) this.shirk(p); p.path = null; p.job = 'idle'; p.timer = 1; p.goal = null; return false; } return ok; };
  // breath, rest and falls
  S0.live = function (p, dt) {
    if (p.restT) { if (p.restT > this.t && p.hp > 0 && !p.down && !p.bolt && !p.sea && !p.meet && !(p.scared > this.t)) { p.mv = 0; p.anim = p.restK; p.age += dt / YEAR * grow(p.age); return; } p.restT = 0; p.anim = null; }
    p.gr = 0; const x = p.x, z = p.z; old.live.call(this, p, dt); const g = p.gr; if (!g) { if (p.wind < 1) { p.wind = Math.min(1, p.wind + dt * .03); if (p.trekUp && p.wind > .9) p.trekUp = 0; } return; } if (p.dead || p.x === x && p.z === z) return;
    const up = Math.max(0, g); if (up > .35) { p.wind = (p.wind ?? 1) - dt * .035 * up / Math.max(.35, this.legs(p)); if (p.wind <= 0) { p.wind = .7; if (!p.army && !p.mission && !p.ride) { const R = this.rand; p.restT = this.t + 3.5 + R() * 3; p.restK = p.age > 45 || R() < .4 ? 'sit' : 'slump'; if (R() < .5) this.lives.say(p, pickOf(SAY.rest, R), 3.5); } else if (p.hp > .5) p.hp -= .01; } }
    else if (p.trekUp && p.wind < .8 && g < 0) { p.trekUp = 0; if (this.rand() < .6) { this.lives.say(p, pickOf(SAY.top, this.rand), 5); this.lives.feel(p, 'I climbed over the mountain. My legs are still shaking', .15); this.lives.log(p, 'Crossed the mountains on foot'); } }
    if (Math.abs(g) > 1 && !p.ride && !p.army && this.rand() < dt * .0022 * Math.abs(g) * (p.wx && p.wp > .2 ? 2.5 : 1) * (p.age > 58 ? 1.6 : 1)) this.slip(p, g);
  };
  S0.slip = function (p, g) {
    const R = this.rand, s = (g > 0 ? -1 : 1) * (.3 + R() * .5), w = this.world, x = p.x + Math.sin(p.dir) * s, z = p.z + Math.cos(p.dir) * s, k = w.tile(x, z); if (w.okTile(k) && !w.block[k]) { p.x = x; p.z = z; } const hurt = .05 + R() * R() * .5; p.hp -= hurt; p.how = 'a fall in the mountains'; this.tumble?.(p, hurt, `a fall of about ${Math.round(3 + hurt * 40)} m`); p.act = { k: 'hit', t: this.t }; p.restT = this.t + 3 + hurt * 10; p.restK = 'slump'; this.fx.push({ kind: 'dust', x: p.x, z: p.z, n: 5 }); this.lives.say(p, pickOf(SAY.slip, R), 3); if (hurt > .2) { this.lives.feel(p, 'I fell on the mountain. I thought it was the end', -.15); this.lives.log(p, 'Hurt in a fall on the mountain'); this.fx.push({ kind: 'blood', x: p.x, z: p.z, n: 4 }); }
  };
  // a range of mountains between two peoples is as good as a wall, and generals know it
  R0.ridge = function (a, b) { const S = this.sim, r = this.between(a, b); if (!r.rg || S.t - r.rg[1] > 400) { const L = S.world.path(a.x, a.z, b.x, b.z, 140000); r.rg = [L ? Math.round(L.toil) : 0, Math.round(S.t)]; } return r.rg[0]; };
  R0.raise = function (a, b, aim, ...z) { const S = this.sim, r = b && aim !== 'aid' && aim !== 'defend' ? this.ridge(a, b) : 0, cold = S.season > .75 ? 1.6 : 1; if (r * cold > 22 && S.rand() < Math.min(.85, r * cold / 100)) { const q = this.between(a, b); q.cool = Math.max(q.cool || 0, S.t + 30); if (S.t - (q.rgT || -999) > 300) { q.rgT = S.t; S.note(`The captains of ${a.name} look at the mountains on the way to ${b.name}, and say: not this season.`, a, a.x, a.z); } return; } return old.raise.call(this, a, b, aim, ...z); };
  R0.send = function (a, b, kind) { if (kind === 'trade' && this.ridge(a, b) > 45) return; return old.send.call(this, a, b, kind); };
}
