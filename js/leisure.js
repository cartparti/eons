// What people do with an hour to themselves: swim, run, climb, nap, read, fool about. Each pastime is a place to go and a string of things to do there.
import { N } from './config.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0], AR = (a, d) => [Math.sin(a) * d, Math.cos(a) * d];
// name: [what it looks like from outside, who and when, movements with their lengths, how it felt]
export const FUN = {
  dip: ['Having a swim', 'water warm', null, ['The water is perfect', 'I floated and thought of nothing']],
  stones: ['Skipping stones', 'bank', null, ['Seven skips! Nobody saw it']],
  sun: ['Lying in the sun', 'warm day', [['lie', 14]], ['The sun is good for my bones']],
  nap: ['Taking a nap under a tree', 'tree day', [['lie', 16], ['stretch', 3]], ['Best sleep in weeks', 'I dreamed I could fly']],
  tree: ['Climbing a tree', 'tree young', null, ['You can see everything from up there', 'I nearly fell. I will not tell anyone']],
  stretch: ['Stretching', 'any', [['stretch', 10]], ['My back finally cracked']],
  drillself: ['Getting stronger', 'fit', [['pushup', 8], ['stretch', 5], ['pushup', 6]], ['I am getting stronger', 'Everything hurts. Good']],
  run: ['Out for a run', 'fit', null, ['My legs are on fire and I feel wonderful']],
  tricks: ['Showing off', 'young', [['handstand', 3.4], ['jump', .8], ['handstand', 3.4], ['clap', 1.5]], ['They all watched me do it']],
  read: ['Reading', 'letters', [['read', 18]], ['One more chapter', 'That book said something I always thought']],
  picnic: ['Eating outdoors', 'day', [['eat', 12], ['sit', 5]], ['Everything tastes better outside']],
  sweep: ['Sweeping the doorstep', 'home', [['sweep', 10], ['stretch', 3]], ['A clean step at last']],
  step: ['Sitting on the doorstep', 'home', [['sit', 14]], ['I like watching the street go by']],
  cook: ['Cooking outside', 'home', [['cook', 11], ['eat', 5]], ['I got the seasoning right this time']],
  fire: ['Warming up by the fire', 'cold', [['warm', 12]], ['I can feel my fingers again']],
  stars: ['Looking at the stars', 'night', [['lie', 16]], ['How many of them are there?', 'The sky was so clear I forgot the time']],
  flowers: ['Picking flowers', 'warm day', [['gather', 5], ['gather', 4], ['hold', 3]], ['I found the blue ones']],
  dance: ['Dancing alone', 'any', [['dance', 9]], ['Nobody was looking. I danced anyway']],
  rain: ['Dancing in the rain', 'rain', [['dance', 7], ['cheer', 2], ['dance', 5]], ['Soaked through and laughing']],
  snow: ['Throwing snowballs', 'snow', null, ['Right in the back of the head']],
  snowman: ['Building a snowman', 'snow', null, ['He has my father\'s nose']],
  ball: ['Playing ball', 'young day', null, ['We won. Nobody was counting, but we won']],
  tag: ['Playing tag', 'young', null, ['Nobody could catch me']],
  kite: ['Flying a kite', 'young letters day', null, ['It pulled so hard I thought I would go up with it']],
  play: ['Playing a tune', 'music', [['lute', 14]], ['I nearly have that song right']],
  juggle: ['Practising juggling', 'music', [['juggle', 9], ['laugh', 2], ['juggle', 5]], ['Four at once!']],
  drum: ['Beating a drum', 'music', [['drum', 14], ['clap', 3]], ['Three of them started tapping their feet']],
  flute: ['Playing the flute', 'music', [['flute', 15]], ['The birds answered me']],
  jig: ['Dancing a jig', 'any', [['jig', 8], ['twirl', 5], ['laugh', 2]], ['I still have it in my knees']],
  whittle: ['Carving a piece of wood', 'fit', [['carve', 16], ['lookout', 3]], ['It was meant to be a horse']],
  wash: ['Washing in the river', 'bank', [['wash', 12], ['stretch', 3]], ['Clean, and wide awake']],
  spin: ['Weaving by hand', 'home', [['weave', 15], ['stretch', 3]], ['The pattern came out just as I saw it']],
  scrub: ['Scrubbing the washing', 'home day', [['scrub', 12], ['brow', 3], ['wash', 5]], ['Everything smells of the sun']],
  hop: ['Hopping about', 'young', [['hop', 8], ['twirl', 4], ['clap', 2]], ['Nineteen hops without falling']],
  watch: ['Squatting by the path', 'day', [['squat', 12], ['lookout', 4]], ['You learn a lot by sitting still']],
  water: ['Watering the flowers', 'home day', [['pour', 10], ['hips', 4]], ['Two new buds today']],
  think: ['Lost in thought', 'any', [['folded', 6], ['scratch', 3], ['wring', 4]], ['I nearly had it, and then someone sneezed']],
  siesta: ['Fast asleep outside', 'warm day', [['yawn', 4], ['asleep', 16], ['stretch', 4]], ['I meant to close my eyes for a moment']],
  write: ['Writing something down', 'letters', [['write', 12]], ['I wrote it all down before I forgot']],
};
export function leisure(Sim, Society, DO) {
  const P = Society.prototype, town = P.town; DO.fun = (p, q) => q.f === 'dip' && !q.wet ? 'Off for a swim' : FUN[q.f]?.[0] || 'Enjoying themselves';
  const near = (w, p, r, ok, R) => { const L = []; w.each(p.x, p.z, r, (i, j, k, d) => { if (ok(k, i, j)) L.push([i + .5, j + .5, k]); }); return L.length ? pickOf(L, R) : null; };
  Object.assign(P, {
    // the state of the day around one person, as a set of words
    mood0(p, c) {
      const S = this.sim, w = S.world, k = w.tile(p.x, p.z), t = S.heat9(p.x, p.z), st = S.weather.at(p.x, p.z), wet = st && S.weather.strength(st) > .3 ? st.type : '', T = new Set(['any']); if (this.night) T.add('night'); else T.add('day'); if (t > 16) T.add('warm'); if (t < 5 || this.night) T.add('cold'); if (t < -3 || wet === 'snow' || S.weather.snowpack[(p.z / 5 | 0) * 64 + (p.x / 5 | 0)] > .35) T.add('snow'); if (wet === 'rain' || wet === 'storm') { T.add('rain'); T.delete('day'); }
      if (p.age < 16) T.add('young'); if (p.age > 13 && p.age < 55 && !(p.me.lost & 15)) T.add('fit'); if (c.age > 2 && p.age > 7) T.add('letters'); if (['teller', 'minstrel'].includes(p.me.craft) || p.me.role === 'entertainer' || is(p, 'funny')) T.add('music'); return T;
    },
    pastime(p, c, want) {
      const S = this.sim, w = S.world, R = this.R, T = this.mood0(p, c), L = []; for (const f in FUN) { const need = FUN[f][1].split(' '); if (need.every(n => T.has(n) || ['water', 'bank', 'tree', 'home'].includes(n))) L.push(f); if (need[0] === 'rain' || need[0] === 'snow' || need[0] === 'young' && p.age < 16) if (L[L.length - 1] === f) L.push(f, f); }
      const f = want || pickOf(L, R), need = FUN[f][1], reg = w.region[w.tile(p.x, p.z)], q = { k: 'fun', f, n: 0 }, dry = k => w.region[k] === reg && w.wd[k] < .05 && !w.at[k] && !w.cover[k] && !w.block[k] && !w.road[k] && w.ts[k] < 1.2;
      if (/water|bank/.test(need)) { const b = this.bank(c); if (!b.length) return false; const e = pickOf(b.slice(0, 8), R); q.x = e[1]; q.z = e[2]; q.d = e[3]; if (f === 'dip') { const [a, o] = AR(e[3], 1.2), k = w.tile(e[1] + a, e[2] + o); if (w.wd[k] < .2 || w.wd[k] > .8) return false; } }
      else if (/tree/.test(need)) { const t = near(w, p, 9, (k, i, j) => w.tree[k] > .75 && w.region[k] === reg, R); if (!t) return false; q.x = t[0] + (f === 'tree' ? .12 : .32); q.z = t[1] + .1; q.tx = t[0]; q.tz = t[1]; }
      else if (/home/.test(need)) { const b = S.builds.find(b => b.own?.includes?.(p.id) || b.own === p.id); if (!b || b.done < 1) return false; const a = b.face || 0, u = (R() - .5) * .9; q.x = b.x + Math.sin(a) * 1.02 + Math.cos(a) * u; q.z = b.z + Math.cos(a) * 1.02 - Math.sin(a) * u; q.d = a; }
      else if (f === 'fire') { const a = R() * 6.28; q.x = c.x + Math.sin(a) * .62; q.z = c.z + Math.cos(a) * .62; q.d = a + 3.1416; }
      else { const t = near(w, p, 6, dry, R); if (!t) return false; q.x = t[0] + R() * .6 - .3; q.z = t[1] + R() * .6 - .3; q.d = R() * 6.28; }
      this.begin(p, q);
      // some things are better with company
      if (['ball', 'tag', 'snow', 'picnic', 'sun', 'stars', 'dip', 'snowman', 'run'].includes(f)) { const F = S.people.filter(o => o !== p && o.civ === p.civ && this.free(o) && o.job !== 'event' && (o.age < 16) === (p.age < 16) && o.age > 4 && hyp(o.x - p.x, o.z - p.z) < 11).slice(0, f === 'ball' ? 5 : f === 'tag' || f === 'snow' ? 3 : 1); F.forEach((o, i) => { const [a, b] = AR(i * 2.2 + 1, f === 'dip' ? .5 : .55); this.begin(o, { ...q, x: q.x + (f === 'dip' ? Math.cos(q.d) * (i ? -.5 : .5) : a), z: q.z + (f === 'dip' ? -Math.sin(q.d) * (i ? -.5 : .5) : b), with: p.id }); }); if (['ball', 'tag', 'snow'].includes(f) && !F.length) { this.end(p); return false; } if (f === 'ball') (S.balls = S.balls || []).push({ x: q.x, z: q.z, vx: 0, vz: 0, h: 0, a: 0, id: p.id, X: q.x, Z: q.z }); }
      return true;
    },
    town(c, F) {
      town.call(this, c, F); if (this.danger(c) || c.revolt) return; const R = this.R, S = this.sim; for (const p of F) if (p.age > 5 && R() < (p.age < 16 ? .022 : c.food > c.pop * .7 ? .007 : .002) && this.free(p) && p.job !== 'event' && !p.carry && !p.me.jail && !p.me.street && hyp(p.x - c.x, p.z - c.z) < 16) this.pastime(p, c);
    },
    joy(p, q) { p.me.mood = Math.min(1, p.me.mood + .1); if (this.R() < .4) this.sim.lives.feel(p, pickOf(FUN[q.f][3], this.R), .12); },
    on_fun(p, q, c, dt) {
      const S = this.sim, w = S.world, R = this.R; if (q.t > 70 || this.danger(c)) { p.up = 0; return this.end(p); }
      if (!q.at) { if (this.walk(p, q.x, q.z, S.gait(p) * (p.age < 16 ? 1.25 : 1), dt) || q.lost || p.stuck > 2) { if (hyp(p.x - q.x, p.z - q.z) > 1.2) return this.end(p); q.at = q.t; p.mv = 0; if (q.d !== undefined) p.dir = q.d; } return; }
      const e = q.t - q.at, mate = q.with && S.byId.get(q.with), done = () => { p.up = 0; this.joy(p, q); this.end(p); };
      switch (q.f) {
        case 'dip': { // in with a jump, a few lengths, a float on the back, and out again
          if (!q.wet) { q.wet = 1; q.w = q.t; const [a, b] = AR(q.d, 1); q.sx = p.x; q.sz = p.z; q.gx = p.x + a; q.gz = p.z + b; S.hop(p, .16, 'leap'); p.act = { k: 'leap', t: S.t }; q.in = 0; return; }
          const u = q.t - q.w; if (u < .6) { p.x = q.sx + (q.gx - q.sx) * u / .6; p.z = q.sz + (q.gz - q.sz) * u / .6; p.mv = 0; return; } if (!q.in) { q.in = 1; S.fx.push({ kind: 'splash', x: p.x, z: p.z }, { kind: 'splash', x: p.x, z: p.z }); }
          if (u > 15 + (p.id % 5)) { p.anim = null; S.move(p, q.sx, q.sz, .75 * dt); p.mv = 1; if (hyp(p.x - q.sx, p.z - q.sz) < .1) done(); return; }
          if (u > 7 && u < 12) { p.anim = 'float'; p.mv = 0; return; } p.anim = null; p.mv = 1; if (!q.g || hyp(p.x - q.g[0], p.z - q.g[1]) < .15) { q.g = null; for (let n = 0; n < 6 && !q.g; n++) { const x = q.gx + (R() - .5) * 3, z = q.gz + (R() - .5) * 3, k = w.tile(x, z); if (w.wd[k] > .2 && w.wd[k] < .8) q.g = [x, z]; } if (!q.g) q.g = [q.gx, q.gz]; } const x = p.x + Math.sign(q.g[0] - p.x) * .05, z = p.z, k = w.tile(p.x, p.z); S.move(p, q.g[0], q.g[1], .5 * dt); if (w.wd[w.tile(p.x, p.z)] < .15) q.g = [q.gx, q.gz]; if (R() < dt * .8) S.fx.push({ kind: 'splash', x: p.x, z: p.z }); return;
        }
        case 'stones': p.mv = 0; p.dir = q.d; if (!(q.next > q.t)) { if (q.n++ > 4) return done(); q.next = q.t + 2.4; p.anim = null; p.act = { k: 'throw', t: S.t }; q.fly = q.t + .45; q.s = 0; } if (q.fly && q.t > q.fly + q.s * .22) { q.s++; const [a, b] = AR(q.d, .8 + q.s * .5); S.fx.push({ kind: 'splash', x: p.x + a, z: p.z + b }); if (q.s > 1 + (p.id + q.n) % 4) q.fly = 0; } return;
        case 'tree': { p.mv = 0; p.dir = Math.atan2(q.tx - p.x, q.tz - p.z); if (e < 3) { p.anim = 'climb'; p.up = .01 + e * .17; return; } if (e < 13) { p.anim = 'sit'; p.up = .52; p.dir += 3.1416; return; } if (e < 15.4) { p.anim = 'climb'; p.up = Math.max(.01, .52 - (e - 13) * .21); return; } return done(); }
        case 'run': if (q.n > 5) return done(); if (!q.g) { const [a, b] = AR(q.n * 1.25 + p.id % 6, 3.2); q.g = [q.x + a, q.z + b]; } if (this.walk(p, q.g[0], q.g[1], 1.75, dt) || q.lost || (q.gt = (q.gt || 0) + dt) > 6) { q.lost = 0; q.g = null; q.gt = 0; q.n++; } return;
        case 'tag': { // whoever is it chases the others, then the roles swap
          const L = S.people.filter(o => o.plot?.k === 'fun' && o.plot.f === 'tag' && (o === p || o.id === q.with || o.plot.with === (q.with || p.id))); if (L.length < 2 || e > 24) return done(); const it = L.find(o => o.plot.it) || (L[0].plot.it = 1, L[0]); if (p === it) { const v = L.filter(o => o !== p && o.plot.at).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0]; if (!v || q.rest > q.t) { p.mv = 0; p.anim = 'laugh'; return; } this.walk(p, v.x, v.z, 1.55, dt); if (hyp(v.x - p.x, v.z - p.z) < .34) { q.it = 0; v.plot.it = 1; v.plot.rest = v.plot.t + 1.4; p.act = { k: 'shove', t: S.t }; if (R() < .5) this.say(p, pickOf(['Got you!', 'You are it!', 'Tag!'], R)); } return; }
          const d = hyp(it.x - p.x, it.z - p.z); if (d > 2.6) { p.mv = 0; p.dir = Math.atan2(it.x - p.x, it.z - p.z); p.anim = 'cheer'; return; } if (!q.g || hyp(q.g[0] - p.x, q.g[1] - p.z) < .3 || (q.gt = (q.gt || 0) + dt) > 1.5) { q.gt = 0; const a = Math.atan2(p.x - it.x, p.z - it.z) + (R() - .5) * 1.6, [x, z] = AR(a, 2); q.g = hyp(p.x + x - q.x, p.z + z - q.z) > 5 ? [q.x, q.z] : [p.x + x, p.z + z]; } this.walk(p, q.g[0], q.g[1], 1.6, dt); if (R() < dt * .3) S.hop(p, .1); return;
        }
        case 'ball': { const b = S.balls?.find(b => b.id === (q.with || p.id)); if (!b || e > 26) { if (b && !q.with) S.balls.splice(S.balls.indexOf(b), 1); return done(); } b.t = S.t; const L = S.engaged('fball').filter(o => o.plot?.f === 'ball' && (o.id === b.id || o.plot.with === b.id)), d = hyp(b.x - p.x, b.z - p.z), first = !L.some(o => o !== p && hyp(b.x - o.x, b.z - o.z) < d); if (!first || q.rest > q.t) { p.dir = Math.atan2(b.x - p.x, b.z - p.z); const i = L.indexOf(p), [a, o] = AR(i * 6.283 / L.length + .5, 1.5), x = b.X + a, z = b.Z + o; if (hyp(x - p.x, z - p.z) > .3) this.walk(p, x, z, 1.1, dt); else { p.mv = 0; p.anim = null; } return; } if (d > .24) { this.walk(p, b.x, b.z, 1.6, dt); return; } p.mv = 0; q.rest = q.t + 1; const o = pickOf(L.filter(o => o !== p), R) || p, a = Math.atan2(o.x - b.x, o.z - b.z) + (R() - .5) * .5; p.dir = a; p.act = { k: 'kick', t: S.t - .12 }; const v = 1.7 + R() * 1.3; b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v; b.vy = .7 + R() * 1.1; return; }
        case 'snow': { const L = S.engaged('fsnow').filter(o => o !== p && o.plot?.f === 'snow' && o.plot.at && hyp(o.x - p.x, o.z - p.z) < 5); if (!L.length && e > 5 || e > 22) return done(); p.mv = 0; const v = L[(p.id + q.n) % (L.length || 1)]; if (!v) { p.anim = 'gather'; return; } p.dir = Math.atan2(v.x - p.x, v.z - p.z); if (!(q.next > q.t)) { q.n++; q.next = q.t + 2.6 + R(); p.act = { k: 'throw', t: S.t }; q.hit = q.t + .75; q.v = v.id; } else if (q.hit && q.t > q.hit) { q.hit = 0; const o = S.byId.get(q.v); if (o) { S.fx.push({ kind: 'snowball', x: o.x, z: o.z, from: [p.x, p.z] }); if (R() < .6) { o.act = { k: 'hit', t: S.t }; if (R() < .3) this.say(o, pickOf(['Down my neck!', 'You will pay for that!', 'Hey!'], R)); } } } else if (q.next - q.t < 1.4) p.anim = 'gather'; else p.anim = null; return; }
        case 'snowman': { p.mv = 0; p.anim = 'gather'; const T = S.toys || (S.toys = []); let m = T.find(t => t.k === 'snowman' && hyp(t.x - q.x, t.z - q.z) < 1.4); if (!m) T.push(m = { k: 'snowman', x: q.x + Math.sin(p.dir) * .3, z: q.z + Math.cos(p.dir) * .3, t: S.t, s: .2, a: R() * 6.28 }); m.s = Math.min(1, m.s + dt * .05); p.dir = Math.atan2(m.x - p.x, m.z - p.z); if (m.s >= 1 || e > 24) { p.anim = 'cheer'; if ((q.fin = q.fin || q.t) < q.t - 2) done(); } return; }
        case 'kite': { if (e > 24) { p.kite = 0; return done(); } p.kite = S.t; if (!q.g || (q.gt = (q.gt || 0) + dt) > 3.5) { q.gt = 0; const [a, b] = AR((q.n++) * 2.1, 2); q.g = [q.x + a, q.z + b]; } if (hyp(q.g[0] - p.x, q.g[1] - p.z) > .3 && q.gt < 2) this.walk(p, q.g[0], q.g[1], 1.3, dt); else { p.mv = 0; p.anim = 'wave'; } return; }
      }
      // everything else is a string of movements
      p.mv = 0; let u = e; for (const [k, t] of FUN[q.f][2]) { if (u < t) { if (['jump', 'handstand'].includes(k)) { if (q.last !== k + t + q.n) { q.last = k + t + q.n; p.act = { k, t: S.t }; if (k === 'jump') { p.hopT = 0; S.hop(p, .15); } } p.anim = null; } else p.anim = k; return; } u -= t; } if (q.f === 'flowers' && p.me.mate) { const m = S.byId.get(p.me.mate[0]); if (m && hyp(m.x - p.x, m.z - p.z) < 14) S.lives.feel(m, `${p.name} brought me flowers`, .2); } return done();
    },
  });
  // balls roll, bounce and stop; snowmen melt
  const step = Sim.prototype.step; Sim.prototype.step = function (dt) { step.call(this, dt); if (this.balls?.length) for (let i = this.balls.length - 1; i >= 0; i--) { const b = this.balls[i], w = this.world; if (this.t - (b.t || this.t) > 8) { this.balls.splice(i, 1); continue; } b.t = b.t || this.t; const x = b.x + b.vx * dt, z = b.z + b.vz * dt, k = w.tile(x, z); if (w.wd[k] > .1 || w.at[k] && w.at[k].kind !== 'farm') { b.vx *= -.5; b.vz *= -.5; } else { b.a += hyp(x - b.x, z - b.z) * 18; b.x = x; b.z = z; } b.vy = (b.vy || 0) - 4 * dt; b.h += b.vy * dt; if (b.h < 0) { b.h = 0; b.vy = Math.abs(b.vy) > .3 ? -b.vy * .55 : 0; } const f = Math.max(0, 1 - dt * (b.h > 0 ? .2 : 1.3)); b.vx *= f; b.vz *= f; } if (this.toys?.length && this.toys.length && this.t - this.toys[0].t > 90) this.toys.shift(); };
}
