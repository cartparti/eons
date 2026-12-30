// Food, from the soil to the table. Fields are ploughed, sown and reaped row by row; pens and hen houses are fed and milked;
// orchards picked; grain ground and baked; meals cooked and eaten together. What a town stores, how varied it is and how well it keeps decide how far it goes.
import { lend, OWN } from './newlands.js';
import { N, YEAR } from './config.js';
import { is } from './lives.js';
import { LAND } from './land.js';
export { LAND };
const max0 = y => y.T.length * (y.h === 'hen' ? 2.6 : .62) + 2, hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// era it can first be built, people needed, how far out it likes to stand, names early and late: the same shape as the civic places
export const FOODS = {
  cookhouse: [1, 9, 2, 9, 'Cookhouse', 'Canteen'], field: [1, 10, 6, 22, 'Field', 'Great field'], ranch: [1, 12, 6, 22, 'Animal pen', 'Ranch'], coop: [1, 14, 3, 14, 'Hen house', 'Poultry yard'], granary: [1, 18, 2, 12, 'Granary', 'Grain silos'], smokehouse: [1, 20, 3, 13, 'Smokehouse', 'Cold store'],
  orchard: [2, 22, 6, 20, 'Orchard', 'Orchard'], bakery: [2, 20, 2, 10, 'Bakehouse', 'Bakery'], restaurant: [2, 26, 2, 9, 'Cookshop', 'Restaurant'], dairy: [3, 30, 3, 14, 'Dairy', 'Creamery'], cannery: [5, 44, 5, 16, 'Cannery', 'Cannery'],
};

export const KINDS = { grain: 'grain', bread: 'bread', veg: 'vegetables', fruit: 'fruit', forage: 'berries and roots', meat: 'meat', fish: 'fish', eggs: 'eggs', dairy: 'milk and cheese', meal: 'cooked meals', tins: 'tinned food' };
const FRESH = { fruit: 1, forage: 1.1, meat: 1.5, fish: 1.7, eggs: .7, dairy: 1.1, meal: 1.6, veg: .6, bread: .7 }, RAW = ['meat', 'fish', 'veg', 'eggs', 'grain', 'forage', 'dairy'];
export const CROPS = { wheat: ['Wheat', 'grain', 1], corn: ['Corn', 'grain', 1.05], rice: ['Rice', 'grain', 1.15], potato: ['Potatoes', 'veg', 1.1], beans: ['Beans', 'veg', .95], pumpkin: ['Pumpkins', 'veg', 1] };
const SUITS = lend({ jungle: ['rice', 'corn', 'beans'], marsh: ['rice', 'potato'], desert: ['beans', 'corn', 'wheat'], savanna: ['corn', 'beans', 'pumpkin'], snow: ['potato'], tundra: ['potato', 'wheat'], taiga: ['potato', 'wheat', 'pumpkin'] });
const HERD = lend({ desert: 'camel', snow: 'caribou', tundra: 'caribou', rock: 'goat', beach: 'goat' });
export const STOCK = { cow: ['Cattle', 7, .016], sheep: ['Sheep', 4.5, .011], pig: ['Pigs', 6, 0], goat: ['Goats', 4, .012], camel: ['Camels', 8, .012], caribou: ['Reindeer', 6, .012] };
// where people sit: tables in front of the kitchen, sideways and outwards
export const COSTS = { field: [4, 0], orchard: [6, 0], ranch: [7, 0], coop: [5, 0], cookhouse: [7, 1], arena: [16, 7] };
export const SEATS = { center: [.6, 1.3, 1.95, 2.7, 3.55, 4.3, 5, 5.7].map(a => [Math.sin(a) * .82, Math.cos(a) * .82, a + 3.1416]), restaurant: [-.52, 0, .52].flatMap(u => [[u - .17, .88, 1.5708], [u + .17, .88, -1.5708], [u, 1.06, 3.1416]]), cookhouse: [-.45, -.15, .15, .45].flatMap(u => [[u, .72, 0], [u, 1.06, 3.1416]]) };
const WORKS = new Set(['field', 'herd', 'pick', 'kitchen', 'bakes']), SAY = {
  field: ['Straight rows. My mother taught me straight rows.', 'The soil is good this year.', 'Mind the seedlings!', 'If the rain holds off we finish today.', 'My back will remember this field.'],
  herd: ['Easy now. Easy.', 'That one always kicks.', 'Come on, breakfast!', 'This one has your eyes.', 'Stop eating my sleeve.'], kitchen: ['Needs salt.', 'Taste this. Honestly.', 'Two more minutes!', 'Who took my good knife?', 'Hands off until it is ready.'], bakes: ['First loaves are the best loaves.', 'Smell that!', 'Up before the birds, every day.', 'The oven is moody today.'],
  dine: ['I could eat this every day.', 'Is there more?', 'Who made this? Marry them.', 'You are not going to finish that, are you?', 'Better than my mother makes. Do not tell her.', 'Pass the bread.', 'I needed this.', 'It is hot, it is hot!'],
};
export function larders(Sim, Lives, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, town = P.town, end = P.end;
  Object.assign(DO, { field: (p, q) => ({ till: 'Ploughing the field', tend: 'Weeding the rows', reap: 'Bringing in the harvest' })[q.m], herd: (p, q) => ({ feed: 'Feeding the animals', milk: 'Milking', cull: 'Slaughtering for the table', eggs: 'Collecting eggs' })[q.m], pick: () => 'Picking fruit', kitchen: (p, q) => q.serve ? 'Serving at the tables' : 'Cooking for the town', bakes: () => 'Baking bread', dine: (p, q) => q.at ? 'Having a meal' : 'Going to eat' });
  const loc = (b, u, v) => { const f = b.face || 0, s = Math.sin(f), o = Math.cos(f); return [b.x + o * u + s * v, b.z - s * u + o * v]; };
  Object.assign(S0, {
    foodCap(c) { const h = k => c.has?.includes(k), n = c.pop || 10; return 60 + n * (3.5 + (h('granary') ? 3 : 0) + (h('smokehouse') ? 1 : 0) + (h('cannery') ? 2.5 : 0)) + (h('granary') ? 50 : 0); },
    gain(c, kind, n) { const L = c.larder || (c.larder = {}), add = Math.min(n, Math.max(0, this.foodCap(c) - c.food)); c.food += add; L[kind] = (L[kind] || 0) + add; return add; },
    // which food place a people should raise next, or nothing
    foodPlan(c, mine, pop) {
      if (!c.age || mine.some(b => FOODS[b.kind] && b.done < 1)) return null; const n = k => mine.reduce((a, b) => a + (b.kind === k ? 1 : 0), 0), no = k => c.no?.[k] > this.t, open = k => c.age >= FOODS[k][0] && pop >= FOODS[k][1] && !no(k), poor = c.food < pop * 2;
      if (open('field') && n('field') < Math.min(4, Math.ceil(pop / 38))) return 'field'; if (open('cookhouse') && !n('cookhouse')) return 'cookhouse'; if (open('ranch') && n('ranch') < Math.min(3, Math.ceil(pop / 60))) return 'ranch'; if (open('coop') && !n('coop')) return 'coop'; if (c.food < pop * .8) return null; for (const k of ['granary', 'smokehouse', 'bakery', 'orchard', 'restaurant', 'dairy', 'cannery']) if (open(k) && !n(k)) return k; if (pop > 60 && open('restaurant') && n('restaurant') < 2) return 'restaurant'; if (pop > 55 && open('orchard') && n('orchard') < 2) return 'orchard'; return null;
    },
    // the state of a piece of farmland. t: how much is ploughed, g: growth, l: what is left to bring in, n: animals, fed: how full they are
    yard(b, c) {
      if (b.yd) return b.yd; const R = this.rand, id = c.culture.region; let y; if (b.kind === 'field') { const o = this.builds.filter(q => q.civ === c.id && q.yd?.c).map(q => q.yd.c), L = SUITS[id] || ['wheat', 'corn', 'potato', 'beans', 'pumpkin', 'wheat'], f = L.filter(k => !o.includes(k)); y = { c: pickOf(f.length ? f : L, R), t: 0, g: 0, l: 1, x: 0 }; }
      else if (b.kind === 'ranch') { const o = this.builds.filter(q => q.civ === c.id && q.yd?.h).map(q => q.yd.h), L = (HERD[id] ? [HERD[id], 'sheep'] : ['cow', 'sheep', 'pig']).filter(k => !o.includes(k)); y = { h: L.length ? pickOf(L, R) : 'cow', n: 4, fed: .5, m: 0 }; }
      else y = b.kind === 'coop' ? { h: 'hen', n: 5, fed: .5, m: 0 } : { t: 1, g: .3, l: 1, x: 0 };
      b.yd = y; y.T = []; this.stake(c, b, b.kind === 'coop' ? 3 : b.kind === 'field' ? Math.min(12, Math.max(6, Math.round((c.pop || 9) * .3))) : 6); return y;
    },
    larderSecond(c, F, B) {
      const w = this.world, L = c.larder || (c.larder = {}), has = k => c.has.includes(k); c.has = [...new Set(B.map(b => b.kind))]; let sum = 0; for (const k in L) sum += L[k];
      if (c.food > sum + .01) L.forage = (L.forage || 0) + c.food - sum; else if (sum > c.food + .01) for (const k in L) L[k] *= c.food / sum;
      // what is fresh goes off, unless it is smoked, chilled or tinned
      const keep = .0011 * (has('smokehouse') ? c.age > 4 ? .3 : .5 : 1) * (1 - this.chill(this.world.tile(c.x, c.z)) * .45); for (const k in L) { const v = L[k] * keep * (FRESH[k] || (has('granary') ? .05 : .25)); L[k] -= v; c.food -= v; if (L[k] < .02) delete L[k]; } c.food = Math.max(0, c.food);
      let kinds = 0; for (const k in L) if (L[k] > c.food * .04) kinds++; c.diet = clamp((kinds - 1) / 5, 0, 1) * (c.food > c.pop * .3 ? 1 : 0); c.eat = 1 - .24 * c.diet; if (c.diet > .5) for (const p of F) if (p.hp < 1 && !p.sick) p.hp = Math.min(1, p.hp + .004);
      if (has('dairy') && L.dairy > 1) { this.gain(c, 'dairy', .02); } if (has('cannery')) for (const k of ['fish', 'meat', 'veg', 'fruit']) if (L[k] > c.pop * .3) { L[k] -= .12; c.food -= .12; this.gain(c, 'tins', .15); }
      const num = {}; for (const b of B) num[b.kind] = (num[b.kind] || 0) + 1; for (const b of B) { if (!LAND.has(b.kind)) continue; const y = this.yard(b, c), k = b.j * N + b.i; this.tending(c, b, num[b.kind]); const wet = Math.max(.35, w.wet[k]);
        if (b.kind === 'field' || b.kind === 'orchard') { if (y.t >= 1 && y.g < 1) { y.g = Math.min(1, y.g + (b.kind === 'field' ? .015 : .011) * (.45 + wet * .85) * (has('greenhouse') ? Math.max(.7, this.sprout(this.world.tile(b.x, b.z))) : this.sprout(this.world.tile(b.x, b.z))) * (has('greenhouse') ? 1.15 : 1)); if (y.g >= 1) y.l = 1; } }
        else { if (y.n > max0(y)) y.n = Math.max(2, max0(y)); y.fed = Math.max(0, y.fed - .009); const s = STOCK[y.h], max = max0(y) - 2; if (y.fed > .25) { y.m = Math.min(1, y.m + .02); if (y.n < max) y.n = Math.min(max, y.n + (y.h === 'hen' ? .03 : .014) * (y.n / 6)); } else if (y.fed <= 0 && y.n > 2) y.n -= .01; if (s && s[2] === 0) y.m = 0; } }
    },
  });
  // hands for the land and the kitchens, more of them the emptier the stores
  P.crew = function (b, k) { let n = 0; for (const p of this.sim.engaged(k)) if (p.plot?.k === k && p.plot.b === b.id) n++; return n; };
  P.town = function (c, F) {
    const S = this.sim, R = this.R, B = S.builds.filter(b => b.civ === c.id && b.done >= 1); S.larderSecond(c, F, B); town.call(this, c, F); if (this.danger(c)) return;
    const pop = F.length, L = c.larder, need = clamp(1.25 - c.food / (pop * 3.2), 0, 1), storm = S.weather.threat(c.x, c.z) > .4, craft = { field: 'farmer', pick: 'farmer', herd: 'rancher', bakes: 'baker', kitchen: 'cook' }; let busy = 0; const hands = []; for (const p of F) { if (p.plot && WORKS.has(p.plot.k)) busy++; else if (p.age > 12 && p.age < 68 && !p.carry && p.job !== 'event' && p.job !== 'shop' && !p.me.jail && !p.me.street && this.free(p) && hyp(p.x - c.x, p.z - c.z) < 30) hands.push(p); }
    const max = 1 + pop * (.1 + .26 * need), jobs = []; if (!storm && hands.length && busy < max) {
      for (const b of B) { const y = b.yd; switch (b.kind) {
        case 'field': { const n = this.crew(b, 'field'); if (y.t < 1) { if (!y.T.length) break; if (S.chill(S.world.tile(b.x, b.z)) < .75 && n < 2 + y.T.length / 8) jobs.push([5 + need * 4, { k: 'field', m: 'till', b: b.id }]); } else if (y.g >= 1) { if (n < 3 + y.T.length / 7) jobs.push([9 + need * 5, { k: 'field', m: 'reap', b: b.id }]); } else if (n < 1 && R() < .06) jobs.push([1.5, { k: 'field', m: 'tend', b: b.id }]); break; }
        case 'orchard': if (y.g >= 1 && this.crew(b, 'pick') < 3) jobs.push([7 + need * 4, { k: 'pick', b: b.id }]); break;
        case 'ranch': case 'coop': { if (this.crew(b, 'herd') > 0) break; const s = STOCK[y.h]; if (y.fed < .45) jobs.push([8, { k: 'herd', m: 'feed', b: b.id }]); else if (y.m >= 1) jobs.push([6 + need * 4, { k: 'herd', m: s ? 'milk' : 'eggs', b: b.id }]); else if (s && y.n > (need > .7 ? 4.5 : 8.5)) jobs.push([5 + need * 4, { k: 'herd', m: 'cull', b: b.id }]); break; }
        case 'bakery': if (L.grain > 3 && this.crew(b, 'bakes') < (c.age > 4 ? 2 : 1)) jobs.push([6, { k: 'bakes', b: b.id }]); break;
        case 'cookhouse': case 'restaurant': if (c.food > 4 && (L.meal || 0) < pop * .6 && this.crew(b, 'kitchen') < (b.kind === 'restaurant' ? 2 : 1)) jobs.push([5.5, { k: 'kitchen', b: b.id, r: b.kind }]); break;
      } }
      { const heart = c.age < 2 && !c.has.includes('cookhouse') && B.find(b => b.kind === 'center'); if (heart && c.food > 4 && (L.meal || 0) < pop * .5 && this.crew(heart, 'kitchen') < 1) jobs.push([5.5, { k: 'kitchen', b: heart.id }]); }
      // no fields to speak of: parties go out to hunt and fish instead
      if (need > .3) { let out = 0; for (const p of F) if (p.plot && (p.plot.k === 'hunt' || p.plot.k === 'fish')) out++; const lack = Math.min(3, Math.ceil(pop * .14 * need) - out); hands.sort((a, b) => (b.me.craft === 'hunter' || b.me.craft === 'fisher') - (a.me.craft === 'hunter' || a.me.craft === 'fisher')); for (let n = 0; n < lack; n++) { const i = hands.findIndex(p => p.age > 14 && p.age < 60); if (i < 0) break; const p = hands.splice(i, 1)[0]; if (!(R() < .5 && p.me.craft !== 'fisher' ? this.goHunt(p, c) || this.goFish(p, c) : this.goFish(p, c) || this.goHunt(p, c))) break; } }
      jobs.sort((a, b) => b[0] - a[0] + R() - .5); for (let n = 0; n < Math.min(jobs.length, 1 + pop / 30, max - busy) && hands.length; n++) { const q = jobs[n][1], b = S.builds.find(o => o.id === q.b), t = craft[q.k]; let k = 0, bs = 1e9; hands.forEach((p, i) => { const s = hyp(p.x - b.x, p.z - b.z) - (p.me.craft === t ? 40 : 0) + (['warrior', 'priest', 'healer', 'teacher', 'builder'].includes(p.me.craft) ? 15 : 0); if (s < bs) { bs = s; k = i; } }); const p = hands.splice(k, 1)[0]; this.begin(p, { ...q, n: 0 }); }
    }
    // mealtimes
    if (c.food > pop * .25 && !storm) { const K = B.filter(b => SEATS[b.kind] && (b.kind !== 'center' || c.age < 2)), hour = Math.sin(S.t * .21 + c.id) > .2 ? 1 : .25; if (K.length) for (const p of hands) { if (R() > .02 * hour * (p.me.full < .35 ? 4 : p.me.full < .6 ? 1.6 : .12)) continue; const rich = (p.me.gold || 0) > 1.5, b = K.find(b => (b.kind === 'restaurant') === (rich && R() < .8)) || K.find(b => b.kind === 'cookhouse') || K.find(b => b.kind === 'center') || rich && K[0]; if (!b) continue; const seat = this.seat(b); if (seat < 0) continue; this.begin(p, { k: 'dine', b: b.id, i: seat }); const o = hands.find(o => o !== p && !o.plot && (o.id === p.me.mate?.[0] || (p.me.ties?.[o.id] || 0) > .35)); if (o) { const s = this.seat(b, seat); if (s >= 0) this.begin(o, { k: 'dine', b: b.id, i: s }); } } }
  };
  P.seat = function (b, not = -1) { const T = new Set([not]); for (const p of this.sim.people) if (p.plot?.k === 'dine' && p.plot.b === b.id) T.add(p.plot.i); const n = SEATS[b.kind].length, o = this.R() * n | 0; for (let k = 0; k < n; k++) if (!T.has((o + k) % n)) return (o + k) % n; return -1; };
  const quit = (so, p) => { p.up = 0; p.rig = 0; p.mat = 0; so.end(p); }, carryHome = (so, p, c, kind, n) => { p.up = 0; p.rig = 0; so.end(p); p.carry = ['food', n, kind]; if (!so.sim.go(p, c.x + so.R() * 1.6 - .8, c.z + so.R() * 1.6 - .8, 'home', .4)) p.timer = 1; };
  P.end = function (p) { p.rig = 0; end.call(this, p); };
  // up and down the rows: by hand, behind an ox, or on a tractor. One piece of ground at a time, following the lie of the land
  P.on_field = function (p, q, c, dt) {
    const S = this.sim, b = S.builds.find(o => o.id === q.b), y = b?.yd; if (!b || !y?.T.length || q.t > 170 || this.danger(c)) return quit(this, p); const n = y.T.length, rig = q.m === 'tend' ? 0 : c.age > 4 ? 2 : c.age > 1 && q.m === 'till' ? 1 : 0;
    if (!q.w) { const done = q.m === 'till' ? y.t : q.m === 'reap' ? 1 - y.l : this.R(), i0 = Math.min(n - 1, Math.floor(done * n + .01)), i = Math.min(n - 1, i0 + (q.m === 'tend' ? 0 : Math.max(0, this.crew(b, 'field') - 1) % Math.max(1, n - i0))), k = y.T[i], cx = k % N + .5, cz = (k / N | 0) + .5, s = Math.sin(y.a), o = Math.cos(y.a), at = (u, v) => [cx + s * u + o * v, cz + o * u - s * v], f = y.x++ % 2 ? 1 : -1; q.w = rig === 2 ? [at(-.6 * f, -.2), at(.6 * f, -.2), at(.6 * f, .2), at(-.6 * f, .2)] : [at(-.5 * f, -.34), at(.5 * f, -.34), at(.5 * f, 0), at(-.5 * f, 0), at(-.5 * f, .34), at(.5 * f, .34)]; q.at = 0; q.i = 0; }
    if (!q.at) { const [x, z] = q.w[0]; if (this.walk(p, x, z, S.gait(p), dt) || hyp(p.x - x, p.z - z) < .2) { q.at = 1; q.i = 1; if (q.n === 0 && this.R() < .15) this.say(p, pickOf(SAY.field, this.R), 5); } else if (q.lost || p.stuck > 4) return quit(this, p); return; }
    const [x, z] = q.w[q.i], d = hyp(x - p.x, z - p.z), v = Math.min(d, (rig === 2 ? .8 : rig ? .36 : q.m === 'tend' ? .24 : .28) * dt); if (d > .01) { let a = Math.atan2(x - p.x, z - p.z) - (q.dir ?? p.dir); a = ((a + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; q.dir = (q.dir ?? p.dir) + a * Math.min(1, dt * (rig ? 5 : 9)); p.dir = q.dir; p.x += (x - p.x) / d * v; p.z += (z - p.z) / d * v; }
    p.rig = rig; p.mv = 0; p.up = rig === 2 ? .15 : 0; p.anim = rig === 2 ? 'steer' : rig ? 'push' : q.m === 'reap' ? 'reap' : q.m === 'till' ? 'hoe' : p.id % 2 ? 'rake' : 'pour'; if (this.R() < dt * (rig ? 3 : 1)) S.fx.push({ kind: 'dirt', x: p.x, z: p.z }); if (d > .06 || ++q.i < q.w.length) return;
    if (q.m === 'till') { y.t = Math.min(1, y.t + 1 / n); if (y.t > .985) { y.t = 1; y.g = 0; y.l = 1; } } else if (q.m === 'tend') y.g = Math.min(1, y.g + .035); else if (y.g >= 1 && y.l > 0) {
      y.l -= 1 / n; const C = CROPS[y.c] || CROPS.wheat, m = 4.5 * C[2] * (1 + c.age * .13) * (c.culture.gift === 'growers' ? 1.35 : 1) * (.7 + S.world.wet[S.world.tile(p.x, p.z)] * .5); q.got = (q.got || 0) + m; if (y.l < .5 / n) { y.l = 0; y.g = 0; y.t = c.age > 5 ? .5 : 0; y.x = 0; if (this.R() < .3) S.lives.feel(p, 'The last row is in. What a harvest', .2); } }
    q.n++; q.w = null; const more = q.m === 'till' ? y.t < 1 : q.m === 'reap' && y.g >= 1 && y.l > 0; if (more && q.n < (rig === 2 ? 5 : 3)) return; if (q.got) return carryHome(this, p, c, CROPS[y.c]?.[1] || 'grain', q.got); quit(this, p);
  };
  P.on_pick = function (p, q, c, dt) {
    const S = this.sim, b = S.builds.find(o => o.id === q.b), y = b?.yd; if (!b || !y?.T.length || q.t > 70 || q.lost || y.g < 1 && !q.got) return quit(this, p); const n = y.T.length; if (q.s === undefined) { q.s = y.T[Math.min(n - 1, Math.floor((1 - y.l) * n + .01))]; q.at = 0; } const x = q.s % N + .5 + .24, z = (q.s / N | 0) + .5 + .16; if (!q.at) { if (this.walk(p, x, z, S.gait(p), dt) || p.stuck > 3) q.at = q.t; return; }
    p.mv = 0; p.dir = Math.atan2(-.24, -.16) + (q.n % 2) * .5; p.anim = 'pluck'; if (q.t - q.at < 5) return; y.l -= 1 / n; q.got = (q.got || 0) + 3.2 * (1 + c.age * .1); if (y.l < .5 / n) { y.l = 1; y.g = 0; } q.s = undefined; if (++q.n < 3 && y.g >= 1) return; carryHome(this, p, c, 'fruit', q.got);
  };
  P.on_herd = function (p, q, c, dt) {
    const S = this.sim, R = this.R, b = S.builds.find(o => o.id === q.b), y = b?.yd; if (!b || !y?.T.length || q.t > 80 || q.lost) return quit(this, p); if (q.u === undefined) { const k = pickOf(y.T, R); q.u = Math.round((k % N + .3 + R() * .4) * 100) / 100; q.v = Math.round(((k / N | 0) + .3 + R() * .4) * 100) / 100; if (q.m === 'feed') p.mat = 'goods'; } const x = q.u, z = q.v;
    if (!q.at) { if (this.walk(p, x, z, S.gait(p), dt) || p.stuck > 3) { q.at = q.t; p.mat = 0; if (R() < .15) this.say(p, pickOf(SAY.herd, R), 5); } return; } p.mv = 0; p.anim = { cull: 'chop', milk: 'milk', feed: 'sow' }[q.m] || 'gather'; if (q.t - q.at < (q.m === 'cull' ? 4 : 5)) return; const s = STOCK[y.h];
    if (q.m === 'feed') { y.fed = 1; return quit(this, p); } if (q.m === 'milk' && y.m >= 1) { y.m = 0; return carryHome(this, p, c, 'dairy', y.n * s[2] * 58 * (1 + c.age * .1)); } if (q.m === 'eggs' && y.m >= 1) { y.m = 0; return carryHome(this, p, c, 'eggs', y.n * .42 * (1 + c.age * .12)); }
    if (q.m === 'cull' && y.n > 4) { const k = c.age > 3 ? 2 : 1; y.n -= k; S.war.spill(p.x, p.z, .12); S.fx.push({ kind: 'blood', x: p.x, z: p.z, n: 6 }); if (is(p, 'kind') && R() < .3) S.lives.feel(p, 'I thanked the animal first. I always do', -.05); return carryHome(this, p, c, 'meat', s[1] * k * (c.has?.includes('butcher') ? 1.5 : 1.2)); } quit(this, p);
  };
  // raw food goes further once somebody cooks it
  const turn = (S, c, from, to, n, gain) => { const L = c.larder || {}, a = Math.min(n, (L[from] || 0)); if (a <= 0) return 0; L[from] -= a; c.food -= a; S.gain(c, to, a * gain); return a; };
  P.on_bakes = function (p, q, c, dt) { const S = this.sim, b = S.builds.find(o => o.id === q.b); if (!b || q.lost || q.t > 90) return quit(this, p); const [x, z] = loc(b, .32, .86); if (!q.at) { if (this.walk(p, x, z, S.gait(p), dt) || p.stuck > 3) q.at = q.t; return; } p.mv = 0; const e = q.t - q.at; p.dir = (b.face || 0) + (e % 12 < 7 ? 3.1416 : -1.5708); p.anim = e % 12 < 7 ? 'knead' : 'gather'; if (e > (q.n + 1) * 12) { q.n++; turn(S, c, 'grain', 'bread', 4 + c.age * 1.6, c.has?.includes('mill') ? 1.6 : 1.4); p.me.gold = (p.me.gold || 0) + .15; if (this.R() < .12) this.say(p, pickOf(SAY.bakes, this.R), 5); if (q.n >= 3) quit(this, p); } };
  P.on_kitchen = function (p, q, c, dt) {
    const S = this.sim, R = this.R, b = S.builds.find(o => o.id === q.b); if (!b || q.lost || q.t > 120) return quit(this, p); const T = SEATS[b.kind], [x, z] = q.serve ? loc(b, T[q.s][0] * .8, T[q.s][1] - .1) : b.kind === 'center' ? loc(b, 0, .56) : loc(b, .3 * ((p.id % 3) - 1), .55);
    if (!q.at) { if (this.walk(p, x, z, S.gait(p), dt) || p.stuck > 3) q.at = q.t; else return; } p.mv = 0; const e = q.t - q.at; if (q.serve) { p.anim = 'hold'; if (e > 1.4) { q.serve = 0; q.at = 0; p.mat = 0; if (q.n >= 4) quit(this, p); } return; }
    p.dir = (b.face || 0) + (b.kind === 'center' ? 3.1416 : 0); p.anim = ['cook', 'chop', 'cook', 'pour'][(q.n + p.id) % 4]; if (e < 8) return; q.n++; const L = c.larder || {}; let k = null; for (const r of RAW) if ((L[r] || 0) > (L[k] || 0) * (r === 'grain' ? 2 : 1)) k = r; if (k) turn(S, c, k, 'meal', 2.4 + c.age * .7, b.kind === 'restaurant' ? 1.45 : 1.32); if (R() < .1) this.say(p, pickOf(SAY.kitchen, R), 5);
    const G = S.people.filter(o => o.plot?.k === 'dine' && o.plot.b === b.id && o.plot.at && !o.plot.got); if (G.length) { q.serve = 1; q.s = G[0].plot.i; G[0].plot.got = 1; q.at = 0; p.mat = 'goods'; } else { q.at = q.t; if (q.n >= 5) quit(this, p); }
  };
  P.on_dine = function (p, q, c, dt) {
    const S = this.sim, R = this.R, b = S.builds.find(o => o.id === q.b); if (!b || q.lost || q.t > 90 || this.danger(c)) return quit(this, p); const t = SEATS[b.kind][q.i], [x, z] = loc(b, t[0], t[1]); if (!q.at) { if (this.walk(p, x, z, S.gait(p), dt) || p.stuck > 3) { if (hyp(p.x - x, p.z - z) > .9) return quit(this, p); q.at = q.t; p.x = x; p.z = z; } return; }
    p.mv = 0; p.dir = (b.face || 0) + t[2]; p.up = b.kind === 'center' ? 0 : .045; const e = q.t - q.at; if (!q.got && e < 9) { p.anim = 'sit'; return; } q.t0 = q.t0 || q.t; p.anim = (q.t - q.t0) % 9 < 6 ? 'eat' : 'sit'; if (!q.said && R() < dt * .05) { q.said = 1; this.say(p, pickOf(SAY.dine, R), 5); } if (q.t - q.t0 < 13) return;
    p.me.ate = Math.round(S.t); p.hp = Math.min(1, p.hp + .06); p.me.mood = Math.min(1, p.me.mood + .07); if (b.kind === 'restaurant') { p.me.gold = Math.max(0, (p.me.gold || 0) - .4); const k = S.people.find(o => o.plot?.k === 'kitchen' && o.plot.b === b.id); if (k) k.me.gold = (k.me.gold || 0) + .4; } if (R() < .1) S.lives.feel(p, pickOf(['A proper meal, sitting down', 'Good food and nobody shouting', 'I ate too much. Worth it'], R), .1); quit(this, p);
  };
}
