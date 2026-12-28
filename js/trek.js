// How a people begins: a few couples with everything they own on their backs, walking until they find the place they will call home.
import { N, BIOMES } from './config.js';
import { is } from './lives.js';
import { REGION_NAME } from './culture.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0], G = 8;
const SAY = {
  walk: ['Is it far now?', 'My feet have opinions.', 'There is water past that rise. I can smell it.', 'We carried too many pots.', 'Whoever packed this bag owes me an apology.', 'One foot. Then the other.', 'I will not miss that old valley.', 'Look at all this sky.', 'Keep close. Keep together.', 'Somewhere out here is our front door.', 'Shall I take that for a while?', 'Did we bring the flint?'],
  rest: ['Sit. Just for a moment.', 'Share the water round.', 'I dreamed of the place. There were trees.', 'Half the dried meat is left.', 'Rub my feet and I will love you forever.', 'What will we call it?'],
  look: ['Water. Trees. Flat ground. This is it.', 'Here. We stop here.', 'Can you see it? Houses there. A fire here.', 'This is the place.'], glad: ['Home!', 'Put it all down. We are home.', 'I am never walking anywhere again.', 'Then let us get to work.', 'Our children will be born here.'],
};
export function treks(Sim, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, old = { govern: S0.govern, choose: S0.choose };
  DO.trek = (p, q, S) => ({ rest: 'Resting on the road', look: 'Looking over the land' })[S.civ(p.civ)?.trek?.s] || (q.i ? 'Walking to a new home' : 'Leading the way to a new home');
  Object.assign(S0, {
    // good ground to live on: level, with water and trees in reach, and nobody else about
    wish(x, z, near, far) {
      const w = this.world, reg = w.region[w.tile(x, z)]; let best = null, bs = -1e9; for (let n = 0; n < 220; n++) { const a = this.rand() * 6.283, d = near + this.rand() * (far - near), i = x + Math.sin(a) * d | 0, j = z + Math.cos(a) * d | 0; if (!w.inside(i, j) || i < 8 || j < 8 || i > N - 9 || j > N - 9 || w.region[j * N + i] !== reg || !w.canBuild(i, j) || this.civs.some(q => !q.gone && hyp((q.trek?.x ?? q.x) - i, (q.trek?.z ?? q.z) - j) < 24)) continue; let s = 0, wet = 0, wood = 0; w.each(i, j, 7, (u, v, k, r) => { s += (r < 5 ? 1 : .45) * (w.canBuild(u, v) && w.ts[k] < 1.1 ? 1 - Math.max(0, w.ts[k] - .4) * 1.4 : -1.2); if (w.wd[k] > .1) wet++; if (w.tree[k] > .5) wood++; }); s += (wet ? 14 : 0) + Math.min(12, wood * .4) + w.base[j * N + i] * 12 - w.ts[j * N + i] * 6; if (s > bs) { bs = s; best = [i, j]; } } return best;
    },
    // twelve people, a few of them already in love, and what they can carry. At the start of a world the good place is known and they come from afar; placed by hand, they go looking for one
    band(i, j, known) {
      const w = this.world, R = this.rand; let from = null, to = null; if (known) { to = this.wish(i, j, 0, 15) || [i, j]; i = to[0]; j = to[1]; const reg = w.region[j * N + i]; for (let n = 0; n < 160 && !from; n++) { const a = R() * 6.283, d = 18 + R() * 9 - n * .06, x = i + Math.sin(a) * d | 0, z = j + Math.cos(a) * d | 0; if (w.inside(x, z) && w.region[z * N + x] === reg && w.canBuild(x, z)) { const q = w.path(x + .5, z + .5, i + .5, j + .5, 40000); if (q && q.length < d * 1.5) from = [x, z]; } } from = from || to; } else { from = [i, j]; to = this.wish(i, j, 8, 20) || from; }
      const c = this.addCiv(to[0], to[1], 0, null, [from[0] + .5, from[1] + .5]); if (!c) return null; const L = this.lives, F = []; for (let n = 0; n < 12; n++) { const a = n * .52, p = this.addPerson(c, c.x + Math.sin(a) * .8, c.z + Math.cos(a) * .8, 18 + R() * 12); for (let t = 0; t < 30 && !!p.me.sex !== !!(n % 2); t++) L.soul(p); F.push(p); if (n % 2) { const q = F[n - 1]; if (!!p.me.sex !== !!q.me.sex && n < 6) { p.age = Math.max(18, q.age + R() * 4 - 2); p.me.mate = [q.id, q.name]; q.me.mate = [p.id, p.name]; p.me.ties[q.id] = q.me.ties[p.id] = .95; } } }
      for (const p of F) { p.guard = p.guard || 0; for (let n = 0; n < 4; n++) { const o = pickOf(F, R); if (o !== p && !p.me.ties[o.id]) { const v = Math.max(.1, L.suits(p, o)); L.tie(p, o, v); L.tie(o, p, v * .8); } } L.log(p, 'Set out with eleven others to find a new home'); } c.pop = 12; c.trek = { x: to[0] + .5, z: to[1] + .5, s: 'walk', w: this.t + 30 + R() * 14, T: [] }; return c;
    },
    trekking(c) {
      const T = c.trek, F = this.folk(c), R = this.rand; if (!F.length) { c.gone = true; this.note(`The ${c.name} never found their home.`, c, c.x, c.z); return; } c.pop = F.length; let lead = this.byId.get(T.lead); if (!lead || lead.civ !== c.id) { lead = [...F].sort((a, b) => (is(b, 'brave') + is(b, 'ambitious') + is(b, 'curious')) - (is(a, 'brave') + is(a, 'ambitious') + is(a, 'curious')))[0]; T.lead = lead.id; const m = lead.me.mate && this.byId.get(lead.me.mate[0]); T.order = [lead.id, ...(m ? [m.id] : []), ...F.filter(p => p !== lead && p !== m).map(p => p.id)]; T.T = []; }
      c.x = lead.x; c.z = lead.z; F.forEach(p => { if (!p.plot && !p.down && p.age > 1.2) { const i = T.order.indexOf(p.id); this.society.begin(p, { k: 'trek', i: i < 0 ? 12 : i, g: i < 1 ? 1 : i % 6 }); } });
      if (T.s === 'walk' && this.t > T.w && hyp(c.x - T.x, c.z - T.z) > 7) { T.s = 'rest'; T.w = this.t + 15; } else if (T.s === 'rest' && this.t > T.w && !F.some(p => p.plot?.k === 'labour')) { T.s = 'walk'; T.w = this.t + 45; } else if (T.s === 'look' && this.t > T.w) return this.homestead(c, F, lead);
      if (R() < .2) this.lives.say(pickOf(F, R), pickOf(SAY[T.s] || SAY.walk, R), 5);
    },
    // the bags come down and the first fire is lit
    homestead(c, F, lead) {
      const w = this.world; let i = c.trek.x | 0, j = c.trek.z | 0; if (hyp(lead.x - i, lead.z - j) > 4 || !w.canBuild(i, j)) { let b = 99; w.each(lead.x, lead.z, 8, (a, q, k, d) => { if (d < b && w.canBuild(a, q)) { b = d; i = a; j = q; } }); }
      delete c.trek; delete c.form; c.x = i + .5; c.z = j + .5; c.food = 62; c.wood = 34; c.since = this.t; c.quiet = 20 + this.rand() * 15; this.place(c, 'center', i, j, 1); this.terr[(j / G | 0) * (N / G) + (i / G | 0)] = c.id; this.terrV++; this.buildV++; for (const p of F) { if (p.plot?.k === 'trek') this.society.end(p); this.lives.feel(p, 'We are home', .35); this.lives.log(p, `Helped to found ${c.name}`); if (this.rand() < .4) this.lives.say(p, pickOf(SAY.glad, this.rand), 5); p.act = { k: 'cheer', t: this.t }; }
      this.fx.push({ kind: 'dust', x: c.x, z: c.z, n: 6 }); this.note(`The ${c.name} set down their bags and light their first fire in ${REGION_NAME[c.culture.region]}.`, c, c.x, c.z, 'peace'); this.moment('founding', c.x, c.z, 9, `The ${c.name} have found their home`, lead.id);
    },
    govern(c) { return c.trek ? this.trekking(c) : old.govern.call(this, c); },
    choose(p, c) { if (c.trek) { p.job = 'idle'; p.timer = 1; return; } return old.choose.call(this, p, c); },
  });
  P.on_trek = function (p, q, c, dt) {
    const S = this.sim, T = c.trek, w = S.world; if (!T) return this.end(p); const lead = S.byId.get(T.lead); if (!lead) { p.mv = 0; p.anim = 'lookout'; return; } const n = q.t + p.id * 1.7;
    if (T.s !== 'walk') { // a circle on the grass, or eyes on the view
      const a = q.i * .5236, r = T.s === 'look' ? .55 + (q.i % 3) * .22 : .62 + (q.i % 2) * .16; if (q.k2 !== T.s + T.w) { q.k2 = T.s + T.w; q.at = 0; q.rt = q.t; q.sx = c.x + Math.sin(a) * r; q.sz = c.z + Math.cos(a) * r; if (p === lead) { q.sx = p.x; q.sz = p.z; } }
      if (!q.at) { if (this.walk(p, q.sx, q.sz, .7, dt) || q.t - q.rt > 5 || p.stuck > 1) q.at = q.t; return; } p.mv = 0; p.dir = T.s === 'look' ? p === lead ? (n * .3) % 6.28 : Math.atan2(lead.x - p.x, lead.z - p.z) : a + 3.1416; p.anim = T.s === 'look' ? p === lead ? n % 6 < 3 ? 'lookout' : 'point' : ['nod', 'hips', 'lookout', 'stretch', 'hug', 'brow'][q.i % 6] : ['sit', 'eat', 'doze', 'drink', 'talk', 'laces', 'sit', 'stretch', 'eat', 'squat', 'lookout', 'sit'][(q.i + (n / 9 | 0)) % 12]; return;
    }
    if (p === lead) {
      const d = hyp(T.x - p.x, T.z - p.z), lag = S.people.some(o => o.plot?.k === 'trek' && o.civ === c.id && hyp(o.x - p.x, o.z - p.z) > 5.5); if (d < .5 || q.lost && q.t > 3) { T.s = 'look'; T.w = S.t + 10; S.lives.say(p, pickOf(SAY.look, this.R), 6); return; }
      if (lag) { p.mv = 0; p.anim = 'waving'; p.anim = 'wave'; return; } this.walk(p, T.x, T.z, .74, dt); const L = T.T, e = L[L.length - 1]; if (!e || hyp(e[0] - p.x, e[1] - p.z) > .15) { L.push([Math.round(p.x * 100) / 100, Math.round(p.z * 100) / 100]); if (L.length > 60) L.shift(); } return;
    }
    const row = q.i >> 1, L = T.T, e = L[L.length - 1 - Math.round((row * .46 + (q.i % 2) * .08) / .15)] || L[0], side = (q.i % 2 ? .13 : -.13) + Math.sin(p.id * 3.1 + q.t * .15) * .07; if (!e) { p.mv = 0; p.anim = 'stretch'; return; } const f = lead.dir || 0, x = e[0] + Math.cos(f) * side, z = e[1] - Math.sin(f) * side, d = hyp(x - p.x, z - p.z);
    if (d > 3) { this.walk(p, x, z, .95, dt); return; } if (d > .05) { S.war.steer(p, x, z, Math.min(1.5, .55 + d * 1.6), dt); p.anim = null; if (d < .25) p.dir = f; } else { p.mv = lead.mv; p.dir = f; p.anim = p.mv ? null : 'hips'; }
  };
}
