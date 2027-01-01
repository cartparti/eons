// Nobody just walks off across the world. A long trip is decided on, packed for and only then begun: food for the road, goods tied down, a tame animal
// fetched from the pen, a word with the family. Animals have to be caught and bred first. And nobody is a trader overnight:
// it starts behind a stall at home, goes on with short rounds to the neighbours, and only the experienced take the long roads.
import { lend, OWN } from './newlands.js';
import { BIOMES, ANIMALS, YEAR } from './config.js';
import { GOODS } from './bazaar.js';
import { LIGHT } from './happen.js';
import { WHY } from './society.js';
import { TRAITS } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0], is = (p, t) => p.me.tr.some(i => TRAITS[i] === t);
const LONG = new Set(['travel', 'tour', 'pilgrim', 'embassy9']), KINDS = lend({ desert: 'camel', snow: 'caribou', tundra: 'caribou', taiga: 'caribou' }), BEAST = { horse: ['horse', 'horses'], camel: ['camel', 'camels'], caribou: ['reindeer', 'reindeer'] };
export const RANK = ['Apprentice trader', 'Peddler', 'Merchant', 'Master merchant'], REACH = [0, 115, 190, 999], NEEDS = [3, 7, 14, 1e9];
const FOOTSORE = 125; // further than this nobody goes without an animal to carry the load
const SAY = {
  plan: ['It is a long way. We pack today and leave when everything is ready.', 'Food first. Then the water skins. Then everything else.', 'Who has the good rope?', 'We do this properly or not at all.', 'Count the days there. Now count them twice.'],
  food: ['Bread, dried meat, and a little more bread.', 'That should last us there and back.', 'Fill the skins to the top.', 'Better to carry it home again than to run out.'],
  load: ['Heavy things at the bottom.', 'Tie it again. Tighter.', 'If this breaks, we walked for nothing.', 'One more sack fits. It has to.'],
  pack: ['A warm cloak, a dry shirt, a knife.', 'Where did I put my good boots?', 'I will not need that. Or will I?'],
  horse: ['Easy. Easy now. We have a long day.', 'Give me your foot. Good.', 'This one never bites. Hardly ever.', 'You and me again, old friend.'],
  bye: ['Look after each other until I am back.', 'I will be home before you miss me.', 'Keep the fire going for me.', 'Be good. Help your mother.'],
  go: ['Everything is tied down. Let us go!', 'The road is dry and the day is young.', 'One last look back. Now, forward.', 'Ready? Then we leave.'],
  wait: ['We leave at first light.', 'Not in this weather.', 'Sleep now. Tomorrow we walk.'],
  camp: ['We stop here for the night.', 'Get the fire going before it is dark.', 'My feet are finished. Good spot, this.', 'Tie up the animals. We go on in the morning.'],
  fire: ['Look at all those stars.', 'What is that noise?', 'Pass me the bread.', 'Tell the one about the bear again.', 'Half the way is done.', 'I miss my own bed.'],
  hungry: ['The bags are empty.', 'We should have packed more.', 'Nothing left but crumbs.'],
  stall: ['Come and look! Looking costs nothing!', 'Two for you, because you smile.', 'Feel that. That is quality.', 'My price is fair. Ask anyone.', 'Last one! Well, almost.'],
  no: ['That far on foot? With all this? No.', 'Without an animal to carry it, it cannot be done.', 'Let us wait until we have a beast for the load.'],
};
export function journeys(Sim, War, Society, Lives, DO) {
  const S0 = Sim.prototype, W = War.prototype, P = Society.prototype, old = { second: S0.second, step: S0.step, begin: P.begin, act: P.act, end: P.end, doing: P.doing, die: S0.die, arrive: P.arrive, send: W.send, travel: W.travel, wact: W.act, haste: W.haste, journey: P.journey };
  const say = (S, p, k, ch = 1, n = 5) => { if (S.rand() < ch) S.lives.say(p, pickOf(SAY[k], S.rand), n); };
  DO.tame9 = (p, q, S) => { const n = BEAST[q.sp][0]; return q.s === 'back' ? `Leading a ${q.sp === 'horse' ? 'wild horse' : n} home` : q.s === 'at' ? `Winning the trust of a wild ${n}` : `Out to catch a wild ${n}`; };
  DO.stall9 = p => (p.me.mer9?.[0] || 0) < 1 ? 'Learning to sell at the market' : 'Selling at the market';
  Object.assign(S0, {
    // ---- the animals a town keeps to ride and to carry
    herd9(c) {
      if (!c.stud9) { const w = this.world, sp = KINDS[BIOMES[w.biome[w.tile(c.x, c.z)]].id] || 'horse'; c.stud9 = { sp, n: c.age && !c.trek ? Math.min(14, Math.max(1, Math.round((c.pop || 6) * (.03 + .015 * Math.min(4, c.age))))) : 0 }; } return c.stud9;
    },
    tame9(c) { const h = this.herd9(c); let out = 0; for (const p of this.people) if (p.civ === c.id && p.plot?.beast9) out += p.plot.beast9; for (const m of this.war.missions) if (m.from === c.id) out += m.beast9 || 0; return Math.max(0, h.n - out); },
    // ---- a trader's standing
    rank9(p) {
      const m = p.me; if (!m.mer9) { const n = m.trips || 0; const A = this.civ(p.civ)?.age || 0; m.mer9 = p.age < 21 ? [0, 0] : n > 4 && p.age > 45 ? [3, 14] : A > 1 && p.age > 27 || n > 2 ? [2, 8] : p.age > 24 ? [1, 4] : [0, 1]; } return m.mer9[0];
    },
    practise9(p) {
      const s = this.rank9(p), t = p.me.mer9; if (++t[1] < NEEDS[s]) return; t[0] = s + 1; const c = this.civ(p.civ), w = ['', 'Bought a pack of their own and became a peddler', 'Became a merchant who travels between the towns', 'Became a master merchant, known on every road'][t[0]]; this.lives.log(p, w); this.lives.feel(p, ['', 'My own goods, my own road', 'They know my name in other towns now', 'I started with one basket'][t[0]], .3); if (t[0] === 3 && c) this.note(`${p.name} of ${c.name} started behind a market stall, and is now a master merchant.`, c, p.x, p.z, 'peace');
    },
    trader9(c, far) { return this.people.filter(p => p.civ === c.id && p.me.craft === 'trader' && p.age > 17 && p.age < 64 && p.id !== c.gov?.id && (this.society.free(p) || LIGHT.has(p.plot?.k) || p.plot?.k === 'stall9') && !p.army && !p.mission && !p.sea && !p.down && !p.haul && !p.tend && !p.meet && !p.up && !p.sick && !p.me.jail && !p.me.pow && hyp(p.x - c.x, p.z - c.z) < 26 && REACH[this.rank9(p)] >= far).sort((a, b) => b.me.mer9[0] - a.me.mer9[0] + (this.rand() - .5) * 1.4)[0]; },
    // somebody decides to learn it
    learner9(c) {
      const F = this.people.filter(p => p.civ === c.id), T = F.filter(p => p.me.craft === 'trader'); if (T.length >= Math.max(1, Math.round(F.length / 24)) || F.length < 9) return; const p = F.filter(p => p.age > 15 && p.age < 38 && p.id !== this.me && p.id !== c.gov?.id && ['forager', 'cutter', 'worker', 'farmer', 'teller'].includes(p.me.craft) && this.society.free(p) && !p.me.due).sort((a, b) => is(b, 'greedy') * 2 + is(b, 'curious') + is(b, 'ambitious') - is(a, 'greedy') * 2 - is(a, 'curious') - is(a, 'ambitious'))[0]; if (!p) return;
      const m = T.filter(q => this.rank9(q) > 0)[0]; p.me.craft = 'trader'; p.guard = false; p.me.mer9 = [0, 0]; this.lives.log(p, m ? `Began to learn trading from ${m.name}` : 'Began to learn trading at the market'); this.lives.feel(p, 'One day I will see where these things come from', .2); if (m) this.lives.bond(p, m, .2);
    },
    // where in town a thing is kept
    spot9(c, kinds, p) { let b = null, d = 1e9; for (const k of kinds) { for (const o of this.builds) if (o.civ === c.id && o.kind === k && o.done >= 1) { const e = hyp(o.x - p.x, o.z - p.z); if (e < d) { d = e; b = o; } } if (b) break; } if (!b) return [c.x + Math.sin(p.id) * 1.3, c.z + Math.cos(p.id) * 1.3, c.x, c.z]; const [x, z] = this.door9(b, .5 + p.id % 3 * .12); return [x, z, b.x, b.z]; },
    // ---- the plan: how far, how much to carry, and what will carry it
    plan9(p, q, c, n) {
      const to = q.k === 'pilgrim' ? this.sacred(q.to) : this.civ(q.to), d = to ? hyp(to.x - c.x, to.z - c.z) : 60, load = q.why === 'trade' || q.type === 'caravan' ? 2 : q.k === 'embassy9' || q.type === 'circus' ? 1 : 0, h = this.herd9(c), free = q.sea ? 0 : this.tame9(c), A = c.age, K = { d: Math.round(d), n, load, sp: h.sp, how: 'foot', beast: 0 };
      if (q.k === 'travel' && !q.sea) {
        if (A > 5 && load) { q.rk = A > 6 ? 'van' : (p.me.gold || 0) > 30 ? 'motor' : 0; if (q.rk) K.how = 'motor'; }
        if (K.how === 'foot' && free) {
          if (load && A > 1 && h.sp === 'horse') { q.rk = 'wagon'; K.how = 'wagon'; K.beast = 1; }
          else if (load) { K.how = 'pack'; K.beast = Math.min(free, n, 3); }
          else if (A > 0 && A < 7 && free >= n && (d > 38 || q.why === 'truce')) { K.how = 'ride'; K.beast = n; q.rk = 'horse'; }
          else if (d > 38) { K.how = 'pack'; K.beast = 1; }
        }
        // from the time of carriages on, those with money buy their way there
        if (K.how === 'foot' && A > 3 && !load) K.how = 'own'; else if (K.how === 'foot') q.rk = 0;
      } else if (!q.sea && free) {
        if (q.k === 'embassy9' && A > 0) { K.how = 'ride'; K.beast = 1; } else if (d > 38 || load) { K.how = 'pack'; K.beast = Math.min(free, load > 1 ? 3 : 1); }
      }
      K.far = K.how === 'foot' && load && d > FOOTSORE && A < 6 && !q.sea; const need = n * d / 60 * (K.how === 'ride' || K.how === 'wagon' ? .8 : 1.1), got = Math.min(need, Math.max(0, c.food - (c.pop || 9) * .35)); c.food -= got; K.food = d * 1.6 * (need ? .35 + .65 * got / need : 1); return K;
    },
  });
  // ------------------------------------------------ getting ready
  P.begin = function (p, plot) {
    old.begin.call(this, p, plot); const q = p.plot, S = this.sim; if (LONG.has(q.k) && (q.s === 'out' || q.s === 'go') && !q.exile && !q.flee && !q.isle && !q.ready9 && q.why !== 'leave' && q.why !== 'match') { const c = S.civ(p.civ); if (c && !c.trek && hyp(p.x - c.x, p.z - c.z) < 30) q.prep9 = { t: 0, i: 0, s: 0 }; }
  };
  const crew = (S, p) => S.people.filter(o => o === p || o.plot?.prep9 && o.plot.lead === p.id && o.plot.k === p.plot.k);
  const VERB = { food: 'Packing food and water', load: 'Loading the goods', pack: 'Packing their bag', horse: 0, bye: 'Saying goodbye', meet: 'Waiting for the others' };
  const label = (S, p, a, sp, how, to) => a === 'horse' ? `${how === 'wagon' ? 'Hitching the wagon' : how === 'ride' ? `Saddling the ${BEAST[sp][1]}` : `Fetching a ${BEAST[sp][0]} to carry the load`}` : a === 'night' ? 'Waiting for morning to set out' : a === 'storm' ? 'Waiting for better weather to set out' : VERB[a] || 'Planning a journey';
  // one errand after another. true when all are done
  const errands = function (so, p, J, c, K, dt) {
    const S = so.sim, R = S.rand; J.t += dt; const a = J.L[J.i]; if (!a) return true; if (!J.at) { if (a === 'bye') { const o = S.people.filter(o => o !== p && o.civ === p.civ && !o.army && !o.hid && (o.id === p.me.mate?.[0] || o.me.mom?.[0] === p.id || o.me.dad?.[0] === p.id) && hyp(o.x - p.x, o.z - p.z) < 22).sort((x, y) => hyp(x.x - p.x, x.z - p.z) - hyp(y.x - p.x, y.z - p.z))[0]; if (!o) { J.i++; return false; } J.o = o.id; J.at = [o.x + .22, o.z, o.x, o.z]; } else if (a === 'pack') { const b = S.homeOf(p); J.at = b ? [...S.door9(b, .4), b.x, b.z] : S.spot9(c, ['house'], p); } else J.at = S.spot9(c, a === 'food' ? ['granary', 'cookhouse', 'store'] : a === 'load' ? ['store', 'granary'] : ['ranch', 'camp'], p); J.w = 0; J.do = 0; p.way = null; if (p.plot) { p.plot.way = null; p.plot.lost = 0; } p.stuck = 0; }
    J.w += dt; if (!J.do) { const go = p.plot ? so.walk(p, J.at[0], J.at[1], S.gait(p), dt) || p.plot.lost : S.war.steer(p, J.at[0], J.at[1], 1, dt); if (go || hyp(p.x - J.at[0], p.z - J.at[1]) < .5 || J.w > 24 || p.stuck > 2.5) { J.do = 1; J.w = 0; say(S, p, a, a === 'bye' ? .9 : .45); if (a === 'bye') { const o = S.byId.get(J.o); if (o) { o.path = null; o.dir = p.dir + Math.PI; if (so.free(o)) { o.job = 'talk'; o.goal = p.id; o.timer = 5; } S.lives.feel(o, `${p.name} is going on a long journey`, -.05); } } } return false; }
    p.mv = 0; p.dir = Math.atan2(J.at[2] - p.x, J.at[3] - p.z); p.anim = a === 'bye' ? 'talk' : a === 'horse' ? J.w % 5 < 2.6 ? 'hammer' : 'hold' : J.w % 4 < 2.4 ? 'gather' : 'hold'; if (J.w < (a === 'load' ? 8 : a === 'bye' ? 5 : 6)) return false;
    if (a === 'load') p.mat = 'goods'; if (a === 'horse' && (K.how === 'ride' || K.how === 'pack')) lead9(S, p, K.sp, K.how === 'pack' && K.load); J.i++; J.at = 0; p.anim = null; return false;
  };
  // an animal on a rope, a pace behind whoever holds it
  const lead9 = (S, p, sp, load) => { p.led9 = { sp, load: load ? 1 : 0, id: p.id, size: 1, dir: p.dir || 0, x: p.x - Math.sin(p.dir || 0) * .5, z: p.z - Math.cos(p.dir || 0) * .5 }; (S.train9 || (S.train9 = new Set())).add(p); };
  const JOBS = (K, i, n) => { const all = ['food', ...(K.load ? ['load'] : []), ...(K.beast && K.how !== 'motor' ? ['horse'] : [])], mine = n === 1 ? all : all.filter((a, k) => k % n === i % n || a === 'load' && K.load && i < 3 || a === 'horse' && (K.how === 'ride' || K.how === 'pack' && i < K.beast)); return [...(mine.length < 2 || !K.n ? ['pack'] : []), ...mine, 'bye']; };
  P.ready9 = function (p, q, dt) {
    const S = this.sim, c = S.civ(p.civ), J = q.prep9, L = q.lead ? S.byId.get(q.lead) : p, g = L?.plot; if (!c || !g || g.k !== q.k || L !== p && !g.kit9 && J.t > 9) return this.end(p); if (L !== p && !g.prep9 && g.kit9) { q.prep9 = 0; return; }
    if (this.danger(c) || q.k === 'travel' && S.war.hostile(p.civ, q.to) && q.why !== 'truce') { if (p === L) back9(S, q, c); return this.end(p); }
    if (!g.kit9) { if (p !== L) { J.t += dt; p.mv = 0; p.anim = 'listen'; return; } const M = crew(S, p), K = q.kit9 = S.plan9(p, q, c, M.length); if (K.far) { say(S, p, 'no'); S.lives.feel(p, 'Too far to carry it all on my own back', -.05); back9(S, q, c); if (c.stud9) c.stud9.want = 1; for (const o of M) this.end(o); return; } q.beast9 = K.beast; say(S, p, 'plan', .8, 7); }
    const K = g.kit9; if (!J.L) { J.L = JOBS(K, q.i || 0, K.n); J.t = 0; } if (!errands(this, p, J, c, K, dt)) { if (J.t < 170) return; J.i = J.L.length; }
    // everyone comes together, and they leave by daylight
    J.done = 1; if (!g.meet9) { const a = L.id * 1.7; g.meet9 = [c.x + Math.sin(a) * 2.4, c.z + Math.cos(a) * 2.4]; } const i = q.i || 0, a = i * 6.283 / Math.max(1, K.n), r = K.n > 1 ? .45 : 0, x = g.meet9[0] + Math.sin(a) * r, z = g.meet9[1] + Math.cos(a) * r; if (!J.met && !(this.walk(p, x, z, S.gait(p), dt) || q.lost || p.stuck > 2 || hyp(p.x - x, p.z - z) < .3)) { if ((J.mt = (J.mt || 0) + dt) < 40) return; } if (!J.met) { J.met = 1; q.lost = 0; q.way = null; } p.mv = 0; J.wt = (J.wt || 0) + dt; const dark = S.society.night && J.wt < 80, storm = S.weather.threat(c.x, c.z) > .45 && J.wt < 60; J.why = dark ? 'night' : storm ? 'storm' : 0; p.dir = a + Math.PI; p.anim = dark || storm ? ['sit', 'doze', 'sit', 'eat'][(p.id + (J.wt / 9 | 0)) % 4] : 'hold';
    if (p !== L) return; if (dark || storm) { if (!J.told) { J.told = 1; say(S, p, 'wait'); } return; } const M = crew(S, p); if (M.some(o => !o.plot.prep9.met) && J.wt < 80) return; this.setout9(p, q, c, M, K);
  };
  // goods that never left go back on the shelf
  const back9 = (S, q, c) => { if (q.g && q.n && c.mk) { c.mk.s[q.g] = (c.mk.s[q.g] || 0) + q.n; q.g = 0; q.n = 0; } };
  P.setout9 = function (p, q, c, M, K) {
    const S = this.sim, to = q.k === 'pilgrim' ? S.sacred(q.to) : S.civ(q.to), how = { ride: `on ${K.sp === 'horse' ? 'horseback' : 'the backs of ' + BEAST[K.sp][1]}`, wagon: 'with a loaded wagon', pack: `with ${K.beast > 1 ? K.beast + ' ' + BEAST[K.sp][1] : 'a ' + BEAST[K.sp][0]} to carry the load` }[K.how] || ''; q.food9 = K.food; q.px9 = p.x; q.pz9 = p.z;
    for (const o of M) { const e = o.plot; e.prep9 = 0; e.ready9 = 1; e.t = 0; e.way = null; e.lost = 0; o.anim = null; o.stuck = 0; if (K.how === 'ride') { e.rode9 = K.sp; o.steed9 = K.sp; o.led9 = null; if (o !== p || q.k === 'embassy9') o.ride = 'horse'; } }
    if (q.rk) p.ride = q.rk; say(S, p, 'go', .9); if (q.k !== 'pilgrim' && to) { S.lives.log(p, `${q.sea ? 'Sailed' : 'Set out'} for ${to.name}${WHY[q.why] ? ' ' + WHY[q.why] : ''}${how ? ', ' + how : ''}`); S.moment('travel', p.x, p.z, 3, `${p.name} sets out for ${to.name}${how ? ' ' + how : ''}`, p.id); }
  };
  // ------------------------------------------------ on the road: food that runs out, and a fire at night
  P.road9 = function (p, q, dt) {
    const S = this.sim, L = q.lead ? S.byId.get(q.lead) : p, g = L?.plot, c = S.civ(p.civ); if (!g || !c || g.k !== q.k || p.sea) return false; const moving = q.s === 'out' || q.s === 'back' || q.k === 'tour' && g.s === 'go';
    if (q.rode9) { if (!moving) { if (q.i && p.ride && !q.park) { q.park = [p.x, p.z, p.dir, 'horse']; p.ride = 0; } } else if (p !== L && !g.camp9 && (L.ride || g.k !== 'travel') && !p.ride) { p.ride = 'horse'; q.park = 0; } }
    if (!moving) { if (q.camp9) q.camp9 = 0; if (p === L) q.food9 = Math.max(q.food9 || 0, (q.kit9?.d || 60) * 1.5); return false; }
    if (p === L && !q.camp9) {
      const m = hyp(p.x - (q.px9 ?? p.x), p.z - (q.pz9 ?? p.z)); q.px9 = p.x; q.pz9 = p.z; if (m < 3) q.food9 = (q.food9 ?? 200) - m;
      if ((q.k9 = (q.k9 || 0) - dt) < 0) { q.k9 = 1.5; const to = q.k === 'pilgrim' ? S.sacred(q.to) : S.civ(q.to), dh = hyp(p.x - c.x, p.z - c.z), dt9 = to ? hyp(p.x - to.x, p.z - to.z) : 99, wild = Math.min(dh, dt9) > 17 && !S.towns().some(o => hyp(o.x - p.x, o.z - p.z) < 17), car = ['motor', 'car', 'van', 'moto'].includes(p.ride), night = Math.floor(S.t / 150 + .12);
        if (wild && !car && S.society.night && q.night9 !== night && S.world.wd[S.world.tile(p.x, p.z)] < .05 && !S.world.deck?.has(S.world.tile(p.x, p.z))) { q.night9 = night; q.camp9 = { x: p.x, z: p.z, t: 0 }; (S.camps9 || (S.camps9 = new Set())).add(p); if (p.ride) { q.park = [p.x + .9, p.z + .3, p.dir, p.ride]; p.ride = 0; } say(S, p, 'camp', .8); }
        else if (q.food9 < 0 && !q.forage9) { q.forage9 = 9; say(S, p, 'hungry', .9); if (q.k === 'travel' && q.s === 'out' && dh < dt9 * .6 && !q.sea) { q.s = 'back'; q.way = null; S.lives.log(p, 'Ran out of food on the road and turned back'); for (const o of S.people) if (o.plot?.lead === p.id && o.plot.k === 'travel') { o.plot.s = 'back'; o.plot.way = null; } } }
      }
      if (q.forage9 > 0) { q.forage9 -= dt; p.mv = 0; p.anim = 'gather'; if (q.forage9 <= 0) { q.forage9 = 0; q.food9 = 45; p.anim = null; } return true; }
    }
    const C = g.camp9; if (!C) { if (q.incamp9) { q.incamp9 = 0; q.way = null; p.anim = null; if (q.park && p !== L) { p.ride = q.park[3]; q.park = 0; } } return false; }
    if (p === L) { C.t += dt; if (!S.society.night && C.t > 10 || C.t > 60) { q.camp9 = 0; S.camps9.delete(p); if (q.park) { p.ride = q.park[3]; q.park = 0; } p.anim = null; q.way = null; return false; } }
    if (!q.incamp9) { q.incamp9 = 1; p.cart = 0; if (p !== L && p.ride) { q.park = [p.x + .5, p.z + .5, p.dir, p.ride]; p.ride = 0; } } const i = q.i || 0, a = i * 6.283 / Math.max(1, g.kit9?.n || 4) + 1, x = C.x + Math.sin(a) * .42, z = C.z + Math.cos(a) * .42; q.t -= dt; if (hyp(p.x - x, p.z - z) > .14 && C.t < 14) { S.war.steer(p, x, z, .9, dt); p.anim = null; return true; }
    p.mv = 0; p.mover = 1; p.dir = Math.atan2(C.x - p.x, C.z - p.z); p.anim = C.t > 34 ? 'doze' : ['sit', 'eat', 'sit', 'talk'][(p.id + (C.t / 7 | 0)) % 4]; if (S.rand() < dt * .035 && C.t < 34) say(S, p, 'fire'); return true;
  };
  P.act = function (p, dt) {
    const q = p.plot; if (q && LONG.has(q.k)) { if (q.prep9) { p.mover = 1; p.job = 'plot'; if (p.stuck < 0) p.stuck = Math.min(0, p.stuck + dt); this.ready9(p, q, dt); if (p.plot !== q || q.prep9) return; } if (q.ready9 && this.road9(p, q, dt)) { p.mover = 1; p.job = 'plot'; return; } } return old.act.call(this, p, dt);
  };
  P.end = function (p) { const S = this.sim, q = p.plot; if (p.led9) { p.led9 = null; S.train9?.delete(p); } if (q?.camp9) S.camps9?.delete(p); if (p.steed9) p.steed9 = 0; if (q?.prep9 && !q.lead) { const c = S.civ(p.civ); if (c) back9(S, q, c); } return old.end.call(this, p); };
  P.doing = function (p) { const q = p.plot; if (q?.prep9 && LONG.has(q.k)) { const S = this.sim, L = q.lead ? S.byId.get(q.lead) : p, K = L?.plot?.kit9, J = q.prep9, to = q.k === 'pilgrim' ? S.sacred(q.to) : S.civ(q.to), a = J.why || (J.done ? 'meet' : J.L?.[J.i]); return `${label(S, p, a, K?.sp, K?.how)}${to ? ` (for ${to.name})` : ''}`; } if (q?.incamp9) return 'Camping for the night on the road'; return old.doing.call(this, p); };
  P.arrive = function (p, q, c, to) { const o = old.arrive.call(this, p, q, c, to), S = this.sim; if (q.why === 'trade') for (const m of S.people) if ((m === p || m.plot?.lead === p.id && m.plot.k === 'travel') && m.me.craft === 'trader') S.practise9(m); return o; };
  // an animal whose rider dies on the road is lost to the town
  S0.die = function (p, ...a) { const n = p.plot?.beast9, q = p.plot, c = n && this.civ(p.civ), far = c && hyp(p.x - c.x, p.z - c.z) > 16, x = p.x, z = p.z; if (p.led9) { p.led9 = null; this.train9?.delete(p); } this.camps9?.delete(p); const o = old.die.call(this, p, ...a); if (far && !q.prep9 && c.stud9 && !this.byId.has(p.id)) { c.stud9.n = Math.max(0, c.stud9.n - n); if (this.fauna.list.length < 900 && this.fauna.ok(x, z)) this.fauna.release(c.stud9.sp, x, z, 1); } return o; };
  // ------------------------------------------------ catching the wild ones
  P.on_tame9 = function (p, q, c, dt) {
    const S = this.sim, a = q.a, L = q.lead ? S.byId.get(q.lead) : p; if (!c || q.t > 260 || this.danger(c) && q.t < 20 || L !== p && L?.plot?.k !== 'tame9' && q.s !== 'back') return this.end(p); if (L !== p && L?.plot?.s === 'back') q.s = 'back';
    if (q.s === 'back') { if (this.walk(p, c.x + Math.sin(p.id) * 2.4, c.z + Math.cos(p.id) * 2.4, .85, dt) || q.lost || hyp(p.x - c.x, p.z - c.z) < 3.2) { if (p.led9 && hyp(p.x - c.x, p.z - c.z) < 9) { const h = S.herd9(c); h.n++; h.want = 0; const nm = BEAST[q.sp]; S.lives.log(p, `Caught and tamed a wild ${nm[0]}`); S.lives.feel(p, 'It eats out of my hand', .3); if (h.n === 1 && !h.first) { h.first = S.year; S.note(`${p.name} leads the first tame ${nm[0]} into ${c.name}. The far places feel nearer tonight.`, c, p.x, p.z, 'tech'); S.moment('tame', p.x, p.z, 5, `${c.name} tames its first ${nm[0]}`, p.id); } } this.end(p); } return; }
    if (!a || a.gone || hyp(a.x - c.x, a.z - c.z) > 110) { q.s = 'back'; q.way = null; return; } const d = hyp(a.x - p.x, a.z - p.z); if (q.s === 'out') { if (d < 1.3 + (q.i || 0) * .3) { q.s = 'at'; q.at = 0; q.way = null; return; } if (d < 7) S.war.steer(p, a.x, a.z, d > 3 ? 1.5 : .9, dt); else { if (q.way && (q.see = (q.see || 0) - dt) < 0) { q.see = 7; q.way = null; } this.walk(p, a.x, a.z, 1.05, dt); if (q.lost) { q.s = 'back'; q.lost = 0; } } return; }
    a.moving = 0; a.run = 0; a.wait = .7; q.at += dt; p.mv = 0; p.dir = Math.atan2(a.x - p.x, a.z - p.z); if (d > 2.4) { q.s = 'out'; return; } p.anim = q.at % 7 < 3 ? 'squat' : 'hold'; if (p !== L || q.at < 13) return; if (S.rand() < .62 + is(p, 'calm') * .15 + (p.me.craft === 'rancher') * .15) { const sp = q.sp; S.fauna.remove(a); lead9(S, p, sp, 0); p.led9.x = a.x; p.led9.z = a.z; q.s = 'back'; q.way = null; S.lives.say(p, pickOf(['There. You trust me now.', 'Gently. We are going home.', 'Look at that. It follows!'], S.rand), 5); } else { S.lives.say(p, pickOf(['It is off again!', 'So close. Again.', 'Ow! It kicked me.'], S.rand), 4); q.at = -4; q.fail = (q.fail || 0) + 1; if (q.fail > 2) { q.s = 'back'; q.way = null; } }
  };
  // the first step of every trader: standing behind a cloth with a few things on it
  P.on_stall9 = function (p, q, c, dt) {
    const S = this.sim; if (!c || q.t > 75 || this.danger(c)) return this.end(p); if (!q.at) { const b = S.builds.find(b => b.civ === c.id && b.kind === 'store' && b.done >= 1); if (!q.to) { const f = b ? b.face || 0 : p.id, o = p.id % 5 * .22 - .44, [x, z] = b ? S.door9(b, .95) : [c.x + Math.sin(f) * 2.1, c.z + Math.cos(f) * 2.1]; q.to = [x + Math.cos(f) * o, z - Math.sin(f) * o]; q.f = f; } p.mat = 'goods'; if (this.walk(p, q.to[0], q.to[1], S.gait(p), dt) || q.lost || hyp(p.x - q.to[0], p.z - q.to[1]) < .3) { q.at = q.t; } return; }
    p.mat = 0; p.mv = 0; p.dir = q.f; const u = q.t - q.at; p.anim = ['hold', 'talk', 'wave', 'nod', 'hold', 'talk'][(u / 3.4 + p.id | 0) % 6]; if (S.rand() < dt * .12) say(S, p, 'stall'); if (S.rand() < dt * .16) { const o = S.people.find(o => o.civ === c.id && !o.gaze && o.age > 9 && this.free(o) && hyp(o.x - p.x, o.z - p.z) < 5 && o !== p); if (o) o.gaze = [p.x, p.z, S.t + 6, pickOf(['listen', 'nod', 'hold', 'point'], S.rand)]; }
    if (u > 24) { p.me.gold = Math.round(((p.me.gold || 0) + .4 + S.rand() * .8) * 10) / 10; const r = S.rank9(p); if (r < 1 || r < 2 && S.rand() < .4) S.practise9(p); this.end(p); }
  };
  S0.second = function () {
    old.second.call(this); const t = this.t | 0, R = this.rand, so = this.society; for (const c of this.towns()) {
      if (t % 5 !== c.id % 5 || c.trek) continue; const h = this.herd9(c), pop = c.pop || 0, want = Math.min(14, 1 + Math.ceil(pop * .07)); if (h.n > 1 && h.n < want && R() < 5 / YEAR * (this.builds.some(b => b.civ === c.id && b.kind === 'ranch' && b.done >= 1) ? 1.5 : .7)) h.n++;
      if (so.night || so.danger(c)) continue; if (R() < .2) this.learner9(c);
      const T = this.people.filter(p => p.civ === c.id && p.me.craft === 'trader' && p.id !== this.me && p.age > 13 && p.age < 70 && so.free(p) && !p.sick && !p.up && hyp(p.x - c.x, p.z - c.z) < 22); if (T.length && !this.engaged('stall9').some(p => p.civ === c.id)) { const p = T.sort((a, b) => this.rank9(a) - this.rank9(b))[0]; if (R() < (this.rank9(p) ? .06 : .22)) so.begin(p, { k: 'stall9' }); }
      if (pop > 9 && c.food > pop * .5 && h.n < Math.max(2, want * .5) && !(h.wait > this.t) && !this.engaged('tame9').some(p => p.civ === c.id) && R() < (h.want ? .5 : .2)) { h.wait = this.t + 25; const sp = ANIMALS.findIndex(a => a.id === h.sp), w = this.world, reg = w.region[w.tile(c.x, c.z)]; let a = null, bd = 90; for (const e of this.fauna.list) if (e.sp === sp && !e.rogue) { const d = hyp(e.x - c.x, e.z - c.z); if (d < bd && w.region[w.tile(e.x, e.z)] === reg) { bd = d; a = e; } } if (a) { const M = this.call(c, 2, { k: 'tame9', s: 'out', sp: h.sp }, p => is(p, 'calm') + is(p, 'brave') + (p.me.craft === 'hunter' || p.me.craft === 'rancher') * 1.5); for (const p of M) p.plot.a = a; if (M.length) { h.wait = this.t + 90; this.lives.say(M[0], `I saw ${BEAST[h.sp][1]} out there. If one would carry for us...`, 6); } } else if (!h.near && c.age && R() < .12) { h.near = 1; h.n++; } else h.wait = this.t + 60; }
    }
  };
  S0.step = function (dt) {
    old.step.call(this, dt); if (this.train9?.size) for (const p of this.train9) { const o = p.led9; if (!o) { this.train9.delete(p); continue; } const dx = p.x - o.x, dz = p.z - o.z, d = hyp(dx, dz); if (d > 6) { o.x = p.x - .4; o.z = p.z; } else if (d > .52) { const m = d - .52; o.x += dx / d * m; o.z += dz / d * m; o.dir = Math.atan2(dx, dz); } o.moving = p.mv && d > .5 ? 1 : 0; o.run = 0; }
  };
  // ------------------------------------------------ goods are taken by those who know how
  S0.dispatch = function () {
    const R = this.rand, L = (this.links || []).filter(l => !l.shut && !l.sea && l.v > .5 && !(l.wait > this.t)); if (!L.length) return; const out = this.people.filter(p => p.plot?.k === 'travel' && p.plot.why === 'trade' && !p.plot.lead).length; if (out > 2 + this.towns().length * .8) return;
    const l = L.map(l => [l.v * (.5 + R()) / (1 + l.d / 90), l]).sort((a, b) => b[0] - a[0])[0][1]; let a = this.civ(l.a), b = this.civ(l.b), g = l.g; if (!g || l.h && R() < .4) { [a, b] = [b, a]; g = l.h; } l.wait = this.t + 30; if (!a || !b || a.gone || b.gone || a.pop < 9 || a.food < a.pop * .4 || this.society.night || this.people.filter(p => p.civ === a.id && p.plot?.k === 'travel').length > a.pop * .09 + 1) return;
    const T = this.trader9(a, l.d); if (!T) { l.wait = this.t + 16; if (R() < .3) this.learner9(a); return; } const free = this.tame9(a); if (l.d > FOOTSORE && !free && a.age < 6) { this.herd9(a).want = 1; l.wait = this.t + 45; return; }
    const m = this.shelf(a), cap = (free ? 7 : 4) + (free && a.age > 1 ? 6 : 0) + a.age * 1.5, qty = Math.min(m.s[g] * .5, cap); if (!(qty >= 1.5)) return; const n = a.pop < 14 ? 2 : 2 + (l.d > 90) + (qty > 9), M = this.call(a, n, { k: 'travel', to: b.id, why: 'trade', s: 'out', goods: 1 }, p => p === T ? 99 : (p.me.craft === 'trader') * 3 + (l.d > 80 && p.guard ? 1.5 : 0) + (T.me.ties[p.id] || 0) - (p.me.kids?.length || 0) * .3); if (M[0] !== T) { for (const p of M) this.society.end(p); return; }
    T.plot.g = g; T.plot.n = Math.round(qty * 10) / 10; m.s[g] -= qty; this.lives.log(T, `Began to plan a journey to ${b.name} with ${GOODS[g].n.toLowerCase()}`); this.lives.say(T, pickOf([`${GOODS[g].n} for ${b.name}. We pack today.`, `They pay double for ${GOODS[g].n.toLowerCase()} in ${b.name}. It is worth the road.`], R), 6);
  };
  // ------------------------------------------------ envoys
  W.send = function (a, b, kind) {
    const n = this.missions.length; const o = old.send.call(this, a, b, kind), m = this.missions[this.missions.length - 1]; if (this.missions.length > n && m.from === a.id && m.state === 'out' && !m.kit9) {
      const S = this.sim, h = S.herd9(a), free = S.tame9(a), k = m.ids.length, d = hyp(a.x - b.x, a.z - b.z), how = a.age > 5 ? 'motor' : a.age > 2 && free && h.sp === 'horse' ? 'wagon' : a.age > 0 && free >= k ? 'ride' : free ? 'pack' : 'foot'; m.kit9 = { how, sp: h.sp, n: k, load: 1, d: Math.round(d), beast: how === 'ride' ? k : how === 'wagon' || how === 'pack' ? 1 : 0 }; m.beast9 = m.kit9.beast; m.state = 'ready9'; m.t = 0; a.food = Math.max(0, a.food - Math.min(a.food * .2, k * d / 60)); const e = S.byId.get(m.ids[0]); if (e) say(S, e, 'plan', .8, 7);
    } return o;
  };
  W.haste = function (o) { return old.haste.call(this, o) * (o.kit9?.how === 'ride' && o.ids ? 1.4 : 1); };
  W.travel = function (m, dt) {
    const S = this.sim, a = S.civ(m.from), b = S.civ(m.to);
    if (m.state === 'ready9') {
      const M = m.ids.map(i => S.byId.get(i)).filter(p => p && p.mission === m.id), e = M[0]; if (!e || !a || a.gone || !b || b.gone || S.society.danger(a) && m.kind !== 'peace') { for (const p of M) free9(S, p); this.missions = this.missions.filter(q => q !== m); return; } m.t += dt; m.x = a.x + 1.6; m.z = a.z + 1.6; const all = M.every(p => p.j9?.id === m.id && p.j9.met); if (!(all || m.t > 190)) return; if (m.t < 260 && (S.society.night || S.weather.threat(a.x, a.z) > .45)) { m.hold9 = S.society.night ? 'night' : 'storm'; return; }
      m.hold9 = 0; m.state = 'out'; m.t = 0; const path = S.world.path(m.x, m.z, b.x, b.z, 140000); if (path) m.path = path; for (const p of M) { p.anim = null; p.mat = 0; } say(S, e, 'go', .9); S.moment('travel', e.x, e.z, 4, `${e.name} sets out from ${a.name} to speak with the ${b.name}`, e.id); return;
    }
    if (m.state === 'out' || m.state === 'back') { const night = Math.floor(S.t / 150 + .12); if (m.camp9) { m.camp9.t += dt; if (!S.society.night && m.camp9.t > 10 || m.camp9.t > 60) { m.camp9 = 0; S.camps9?.delete(m); } else return; } else if (m.kit9 && m.kit9.how !== 'motor' && S.society.night && m.night9 !== night && !m.meet && a && b && !S.towns().some(o => hyp(o.x - m.x, o.z - m.z) < 17) && S.world.wd[S.world.tile(m.x, m.z)] < .05) { m.night9 = night; m.camp9 = { x: m.x, z: m.z, t: 0 }; (S.camps9 || (S.camps9 = new Set())).add(m); const e = S.byId.get(m.ids[0]); if (e) say(S, e, 'camp', .8); return; } }
    const ids = m.ids; old.travel.call(this, m, dt); if (!this.missions.includes(m)) { S.camps9?.delete(m); for (const i of ids) { const p = S.byId.get(i); if (p && !p.mission) free9(S, p); } }
  };
  const free9 = (S, p) => { p.mission = 0; p.job = 'idle'; p.timer = 1; p.j9 = null; p.ride = 0; p.mount = 0; p.steed9 = 0; p.anim = null; p.mat = 0; if (p.led9) { p.led9 = null; S.train9?.delete(p); } };
  W.act = function (p, dt) {
    const m = p.mission && this.missions.find(q => q.id === p.mission); if (!m || !m.kit9) return old.wact.call(this, p, dt); const S = this.sim, K = m.kit9, i = m.ids.indexOf(p.id), a = S.civ(m.from), so = S.society;
    if (m.state === 'ready9') { if (!a) return; p.job = 'envoy'; if (!p.j9 || p.j9.id !== m.id) p.j9 = { id: m.id, t: 0, i: 0, L: JOBS(K, i, K.n) }; const J = p.j9; if (J.met) { p.mv = 0; p.anim = m.hold9 ? ['sit', 'doze', 'eat'][(p.id + (J.t / 9 | 0)) % 3] : 'hold'; J.t += dt; return; } if (!errands(so, p, J, a, K, dt)) return; J.done = 1; J.mt = (J.mt || 0) + dt; const x = m.x + i * .4 - .3, z = m.z + (i % 2) * .4; p.anim = null; if (this.steer(p, x, z, 1, dt) || hyp(p.x - x, p.z - z) < .4 || p.stuck > 2 || J.mt > 30) { J.met = 1; p.mv = 0; p.stuck = 0; } return; }
    if (m.camp9) { const C = m.camp9, r = i * 6.283 / K.n + 1, x = C.x + Math.sin(r) * .42, z = C.z + Math.cos(r) * .42; p.job = 'envoy'; if (p.ride) p.ride = 0; if (hyp(p.x - x, p.z - z) > .14 && C.t < 14) { p.anim = null; this.steer(p, x, z, .9, dt); return; } p.mv = 0; p.dir = Math.atan2(C.x - p.x, C.z - p.z); p.anim = C.t > 34 ? 'doze' : ['sit', 'eat', 'sit', 'talk'][(p.id + (C.t / 7 | 0)) % 4]; if (S.rand() < dt * .035 && C.t < 34) say(S, p, 'fire'); return; }
    if (['sit', 'doze', 'eat', 'hold'].includes(p.anim) && m.state !== 'talk') p.anim = null; if (K.how === 'ride' && !m.meet) { const on = m.state !== 'talk'; if (on && !p.ride) { p.ride = 'horse'; p.steed9 = K.sp; if (p.led9) { p.led9 = null; S.train9?.delete(p); } } else if (!on && p.ride) p.ride = 0; if (on) { const c = Math.cos(m.dir), s = Math.sin(m.dir), r = i ? i === 1 ? -.5 : .5 : 0, f = i ? -.7 : 0; p.job = 'envoy'; if (this.steer(p, m.x + r * c + f * s, m.z - r * s + f * c, 2.5 * this.pace(a || { age: 0 }), dt)) p.dir = m.dir; return; } }
    return old.wact.call(this, p, dt);
  };
  const craft = Lives.prototype.craft; Lives.prototype.craft = function (p, c) { return p.me.craft === 'trader' ? RANK[this.sim.rank9(p)] : craft.call(this, p, c); };
  S0.stable9 = function (c) { const h = this.herd9(c), n = h.n; return n ? `${n} tame ${BEAST[h.sp][n > 1 ? 1 : 0]}` : 'No tame animals yet'; };
}
