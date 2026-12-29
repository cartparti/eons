// Teeth in the grass. Hunters on four legs notice people, weigh them up, creep closer and strike, and people who know the country read the signs,
// keep their distance, stay together and run for the houses when it goes wrong.
import { N, ANIMALS } from './config.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0], cap = t => t[0].toUpperCase() + t.slice(1);
// how far they see, how much of a fight one of them is, how they go about it, and how much of a show they make before they mean it
const KIND = { wolf: { see: 9, pow: 1.3, way: 'pack', bluff: .2 }, lion: { see: 9, pow: 2.6, way: 'pack', bluff: .35 }, tiger: { see: 8, pow: 3.4, way: 'creep', bluff: .1 }, bear: { see: 6.5, pow: 3.6, way: 'warn', bluff: .5 }, croc: { see: 3.6, pow: 2.6, way: 'creep', bluff: 0 } }, IDX = ANIMALS.map(a => KIND[a.id]);
const SAY = {
  spot: ['[A]. Over there. Walk slowly.', 'Do not run. [A], straight ahead.', 'Not that way. I saw a [a].', 'Stay close. There is a [a] about.', 'Quiet. A [a]. We go round.'], bolt: ['RUN!', 'It has seen us! Run!', 'To the houses! Go!', 'It is coming!'], stand: ['Come on, then!', 'Stand together! Make noise!', 'Behind me!', 'Back! Get back!'], turn: ['Not with a [a] sitting there.', 'It can wait. I am not going near that [a].', 'We come back when the [a] is gone.'],
};
const BOLD = new Set(['posse', 'stalk', 'snatch']), STAY = new Set(['labour', 'held', 'captive', 'cell', 'pow', 'home', 'lost']);
export function prowling(Sim, Fauna, World) {
  const F = Fauna.prototype, S0 = Sim.prototype, old = { second: F.second, stalk: F.stalk, live: S0.live };
  Object.assign(F, {
    // where the danger is: the country round every hunter, and places where someone was caught not long ago
    dread(sp, x, z, r, v) { const w = this.sim.world, f = w.fear; w.each(x, z, r, (i, j, k, d) => { const q = v * (1 - d / (r + .5)); if (q > f[k]) f[k] = q; }); },
    second() {
      const w = this.sim.world; if (!w.fear) w.fear = new Float32Array(N * N); const f = w.fear, o = this.fq = ((this.fq || 0) + 1) % 8; for (let k = o; k < N * N; k += 8) if (f[k] > .02) f[k] *= .72; else f[k] = 0; old.second.call(this); this.sim.later(() => this.prowl());
    },
    // one look round for every hunter in the land
    prowl() {
      const S = this.sim, R = S.rand, T = S.t, cell = new Map(), H = this.list.filter(a => IDX[a.sp]), night = ((T / 150 + .12) % 1) > .52; let busy = 0; for (const p of S.people) { if (p.sea || p.dead || p.up || p.in) continue; const k = (p.x >> 3) * 1000 + (p.z >> 3), l = cell.get(k); if (l) l.push(p); else cell.set(k, [p]); } for (const a of H) if (a.man && !a.join) busy++; const most = 2 + S.people.length / 140;
      const towns = S.civs.filter(c => !c.gone && !c.trek);
      for (const a of H) {
        const K = IDX[a.sp], A = ANIMALS[a.sp]; a.low = 0; a.rear = 0; this.dread(a.sp, a.x, a.z, a.rogue ? 6.5 : 5, a.rogue ? 1.5 : 1); const L = []; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) for (const p of cell.get(((a.x >> 3) + i) * 1000 + (a.z >> 3) + j) || []) { const d = hyp(p.x - a.x, p.z - a.z); if (d < K.see) L.push([d, p]); } if (!L.length) continue; L.sort((x, y) => x[0] - y[0]);
        this.seen(a, A, K, L); if (a.man || a.rogue && a.shy > T) continue; const t = L.find(q => q[1].age > 14 && !q[1].meet && !((q[1].down || q[1].mauled > T) && q[0] > 1.5) && !(q[1].army && q[0] > 2)); if (!t) continue; const [d, p] = t, near = L.filter(q => hyp(q[1].x - p.x, q[1].z - p.z) < 4.5), str = near.reduce((n, q) => n + (q[1].age < 14 ? .2 : q[1].army || q[1].guard ? 1.8 : q[1].me.craft === 'hunter' ? 1.6 : .9), 0), pack = K.way === 'pack' ? H.filter(o => o !== a && o.sp === a.sp && !o.man && !(o.shy > T) && hyp(o.x - a.x, o.z - a.z) < 9).slice(0, 3) : [], town = towns.some(c => hyp(c.x - p.x, c.z - p.z) < (c.outer ? 15 : 9));
        const dare = K.pow * (1 + pack.length * .8) * (1.15 - a.food * .55) * (night ? 1.3 : 1) - str - (town ? 2.2 : 0) + (d < 3 ? .8 : 0) + (a.rogue ? 3 : 0);
        // too many of them, or too close to the houses: slink away
        if (dare < 0) { if (d < 6 && !a.run) { a.prey = null; this.flee(a, p.x, p.z); const h = this.hmap?.get(a.h); if (h && !h.march && R() < .3) { const x = h.x + (a.x - p.x) * 1.5, z = h.z + (a.z - p.z) * 1.5; if (this.ok(x, z)) { h.x = x; h.z = z; h.wait = 20; } } } continue; }
        if (busy >= most || a.shy > T || a.food > .9 && d > 4 || a.prey) { if (d < 6 && !a.prey) { a.dir = Math.atan2(p.x - a.x, p.z - a.z); a.wait = 1.4; a.moving = false; a.low = d > 3 ? 1 : 0; } continue; }
        busy++; a.man = p.id; a.manT = T + 34; a.mode = K.way === 'warn' ? 'warn' : 'creep'; a.modeT = T; a.join = 0; a.bites = 0; pack.forEach((o, i) => { o.man = p.id; o.manT = T + 34; o.mode = 'creep'; o.modeT = T; o.join = a.id; o.side = i % 2 ? -1 : 1; o.bites = 0; o.prey = null; });
      }
    },
    // what the people round about make of it
    seen(a, A, K, L) {
      const S = this.sim, R = S.rand, T = S.t, nm = A.name.toLowerCase(), so = S.society, say = (p, l, n) => { const G = S.warn9 || (S.warn9 = new Map()), g = p.civ + ':' + (p.x / 8 | 0) + ',' + (p.z / 8 | 0) + nm; if (G.get(g) > T - 30) return; G.set(g, T); if (G.size > 200) G.clear(); return S.lives.say(p, pickOf(l, R).replace('[A]', cap(nm)).replace('[a]', nm), n); };
      for (const [d, p] of L) {
        if (p.army || p.mission && d > 3 || p.bolt || p.down || p.sick && p.job === 'home' || STAY.has(p.plot?.k)) continue; const hunted = a.man === p.id && (a.mode === 'charge' || d < 3), knows = p.eyed?.[0] === a.id && T - p.eyed[1] < 14; if (!knows && !hunted && R() > (1.15 - d / K.see) * (a.low || A.id === 'croc' ? .4 : .85) * (p.me.craft === 'hunter' || is(p, 'timid') ? 1.5 : 1)) continue; const first = !knows; p.eyed = [a.id, T];
        const pals = L.filter(q => q[1] !== p && q[1].age > 14 && hyp(q[1].x - p.x, q[1].z - p.z) < 3.5).length, fighter = p.guard || p.me.craft === 'hunter' || is(p, 'brave'); if (BOLD.has(p.plot?.k)) { continue; }
        if (hunted || d < 2.6) { if (p.age > 15 && (fighter && pals || pals > 2)) { p.gaze = [a.x, a.z, T + 1.6, 'ready']; if (R() < .4) say(p, SAY.stand, 3); } else { const c = S.civ(p.civ), toT = c && !c.gone && hyp(c.x - p.x, c.z - p.z) < 26 && (c.x - p.x) * (a.x - p.x) + (c.z - p.z) * (a.z - p.z) < 0, g = toT ? Math.atan2(c.x - p.x, c.z - p.z) : Math.atan2(p.x - a.x, p.z - a.z) + (R() - .5) * .7; p.scared = T + 8; p.gaze = null; p.restT = 0; p.bolt = [p.x + Math.sin(g) * 9, p.z + Math.cos(g) * 9, T + 6]; S.lives.show?.(p, 'terror', 9); if (R() < .6) say(p, SAY.bolt, 3); } continue; }
        if (!first) continue; if (R() < .55) say(p, SAY.spot, 4); S.lives.show?.(p, 'terror', 4); if (!p.meet) p.gaze = [a.x, a.z, T + 1.3, 'lookout']; if (R() < .12) S.lives.feel(p, `Saw a ${nm} out in the wild`, -.03);
        // look for another way, or think again
        const q = p.plot; if (q?.way) { const e = q.way[q.way.length - 1]; q.way = null; q.for = 0; if (e && hyp(e[0] - a.x, e[1] - a.z) < 5 && !q.lead && q.s !== 'back' && ['fell', 'crew', 'fish', 'dream', 'visitplace', 'date', 'lode', 'honor', 'gawk', 'fun'].includes(q.k)) { q.lost = 1; say(p, SAY.turn, 4); } } else if (p.path?.length && !q) { const e = p.path[p.path.length - 1]; if (hyp(e[0] - a.x, e[1] - a.z) < 5) { p.path = null; p.job = 'idle'; p.timer = 1.5; p.goal = null; say(p, SAY.turn, 4); } else { const way = S.world.path(p.x, p.z, e[0], e[1]); if (way) p.path = way; } }
        for (const [, o] of L) if (o !== p && !o.army && hyp(o.x - p.x, o.z - p.z) < 5) o.eyed = o.eyed || [a.id, T];
      }
    },
    // creep, warn, close in from the sides. The strike itself is the old one
    stalk(a, dt) {
      const S = this.sim, R = S.rand, T = S.t, p = S.byId.get(a.man), A = ANIMALS[a.sp], K = IDX[a.sp]; if (!p || !K || !a.mode || p.sea || p.hp <= 0) return old.stalk.call(this, a, dt); const dx = p.x - a.x, dz = p.z - a.z, d = hyp(dx, dz), age = T - a.modeT, off = shy => { a.man = 0; a.mode = 0; a.low = a.rear = 0; a.shy = T + shy; for (const o of this.list) if (o.join === a.id) { o.man = 0; o.mode = 0; o.join = 0; o.shy = T + shy; } }, charge = () => { a.mode = 'charge'; a.modeT = T; a.low = a.rear = 0; if (!a.join) { S.fx.push({ kind: 'growl', x: a.x, z: a.z }); S.moment('beast', a.x, a.z, 7, `A ${A.name.toLowerCase()} goes for ${p.name}`, p.id); } };
      if (T > a.manT || d > 16 || p.in) { off(25 + R() * 25); return false; } if (d > .5) a.dir = Math.atan2(dx, dz);
      if (a.mode === 'warn') { a.moving = false; a.rear = 1; a.low = 0; if (d > K.see) { off(14); return true; } if (age > 2.6 && d < 5.5) { if (R() < K.bluff * dt * .6) off(20); else if (age > 4 || d < 2.2) charge(); } return true; }
      if (a.mode === 'creep') { const lead = a.join && this.list.find(o => o.id === a.join); if (a.join && (!lead || lead.mode === 'charge')) { charge(); return true; } a.low = 1; const g = a.side ? Math.atan2(-dx, -dz) + a.side * 1.5 : 0, tx = a.side ? p.x + Math.sin(g) * 2.6 : p.x, tz = a.side ? p.z + Math.cos(g) * 2.6 : p.z, e = hyp(tx - a.x, tz - a.z), v = Math.min(e, A.speed * (d > 5 ? .26 : .15) * dt), x = a.x + (tx - a.x) / (e || 1) * v, z = a.z + (tz - a.z) / (e || 1) * v; a.moving = e > .1; a.run = 0; if (this.ok(x, z)) { a.x = x; a.z = z; } else if (d > 2.5) { off(20); return true; } if (!a.join && (d < (A.id === 'croc' ? 1.6 : 2.7) || p.bolt && d < 6 || age > 16 && d < 5)) charge(); return true; }
      if (age > 7.5) { off(30 + R() * 30); return false; } const hp = p.hp, r = old.stalk.call(this, a, dt); if (a.man && p.hp < hp - .01) { a.bites = (a.bites || 0) + 1; p.mauled = T + 90; this.dread(a.sp, a.x, a.z, 8, 2); if (!a.rogue && R() < (a.food > .45 ? .6 : .3)) { off(45 + R() * 40); this.flee(a, p.x, p.z); S.lives.feel(p, `A ${A.name.toLowerCase()} mauled me and let me go`, -.2); S.lives.log(p, `Mauled by a ${A.name.toLowerCase()}, and lived`); } } if (!a.man) { a.mode = 0; a.low = a.rear = 0; if (!S.byId.has(p.id) || p.down) this.hue(a, p); } return r;
    },
    // someone was taken near a town: its hunters go out after the beast
    hue(a, p) { const S = this.sim, c = S.nearest?.(p.x, p.z, 34), A = ANIMALS[a.sp]; if (!c || c.trek || c.hue > S.t || a.rogue || !this.alive(a) || S.society.danger(c)) return; c.hue = S.t + 150; const L = S.call(c, 5, { k: 'posse', beast: a.id, s: 'out' }, q => !!q.guard * 2 + (q.me.craft === 'hunter') * 3 + is(q, 'brave')); if (L.length < 3) { for (const q of L) S.society.end(q); return; } S.note(`${L.length} hunters leave ${c.name} to find the ${A.name.toLowerCase()} that attacked ${p.name}.`, c, a.x, a.z); },
  });
}
