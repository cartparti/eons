// How a people moves forward: full stores first, then what it knows, which it works out itself, learns from others, or loses years over.
import { N, AGES, YEAR } from './config.js';
import { WORKS8 } from './epochlist.js';
import { boxOf, inside } from './ground.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, pickOf = (l, r) => l[r() * l.length | 0];
// years each era takes a people that is doing well enough, neither thriving nor struggling, and how many people it is used to
const SPAN = [23, 29, 33, 36, 38, 38, 40, 60], SIZE = [16, 22, 28, 34, 40, 46, 50, 54];
// what a discovery changes, in plain words for the town's page
export const GIVES = {
  'Tending fire': 'Warm nights and cooked food', 'Flint blades': 'Skins, meat and wood cut clean', 'Sewn hides': 'Winter is easier to bear', 'Spoken stories': 'Nothing learned is lost', 'The spear thrower': 'Hunters strike from further away', Pottery: 'Jars keep more food for longer', Weaving: 'Cloth for clothes and bandages', 'The bow': 'Hunters bring home more meat', 'Planting seeds': 'Fields give more', 'Tamed animals': 'More milk, eggs and meat',
  'The wheel': 'Carts carry a fifth more home', 'Ditches for water': 'Fields grow in dry summers', Writing: 'Ideas are not forgotten', Sails: 'Fishers go further out', Bronze: 'Better axes and hammers', Iron: 'Strong tools, quicker building', Coins: 'Trade brings more wealth', 'The stone arch': 'Bigger, steadier buildings', 'Written law': 'Trust in the leaders', 'Riding horses': 'News travels faster',
  'The printing press': 'Everyone learns faster', Gunpowder: 'A new kind of war', 'The compass': 'Travelers find their way', 'The scientific method': 'Discoveries come faster', 'The steam engine': 'Machines help the builders', Railways: 'Goods move by the ton', 'The telegraph': 'Ideas cross the land in a day', Photography: 'Faces are remembered', 'Electric light': 'Work goes on after dark', 'The petrol engine': 'Loads move themselves', Radio: 'News in every home', 'Powered flight': 'The world gets smaller', Antibiotics: 'Fewer die of sickness', Plastics: 'Cheap goods for everyone', 'The transistor': 'Small machines that think', 'Home computers': 'Everyone learns faster', 'Video tape': 'Films at home', Satellites: 'Storms are seen coming', 'Mobile phones': 'Everyone within reach', 'The compact disc': 'Music everywhere',
  'Bone needles': 'Clothes that fit', 'Fish hooks': 'More fish on the line', 'Cave painting': 'The young learn by looking', 'Smoked meat': 'Meat keeps for weeks', 'The tame wolf': 'Dogs help on the hunt',
  'Basket making': 'Everyone carries more home', 'Herb lore': 'Sickness passes sooner', 'Grinding stones': 'Grain becomes bread', 'Dugout canoes': 'Fishing in deep water', 'The calendar': 'Seeds go in on the right day',
  'Fired brick': 'Houses go up quicker', 'The plough': 'Fields give much more', 'Weights and measures': 'Fair trade, more gold', Copper: 'The first metal tools', 'The potter\'s wheel': 'Bigger jars, fuller stores',
  'Paved roads': 'Loads move quicker', Glass: 'Fine goods to sell', 'Water mills': 'Flour without tired arms', 'Healing houses': 'The sick are looked after', 'The horse collar': 'Horses pull the plough',
  Windmills: 'The wind grinds the grain', Steel: 'Tools that never bend', 'Crop rotation': 'The soil stays rich', Clockwork: 'Work begins on time', Spectacles: 'The old go on teaching',
  'Canned food': 'Food that keeps for years', 'Clean water': 'Far fewer people fall ill', 'The sewing machine': 'Clothes for everyone, and some to sell', 'Painless surgery': 'More people survive the doctor', 'The telephone': 'Questions answered at once',
  'Assembly lines': 'Everything is built faster', Refrigeration: 'Food stays fresh', Tractors: 'One farmer feeds the street', Vaccines: 'Old sicknesses stay away', Television: 'The world in the living room',
  'Microwave ovens': 'Dinner in two minutes', 'Gene science': 'Better crops, better medicine', 'Fast trains': 'Goods arrive the same day', 'Arcade machines': 'Coins, coins, coins', 'The early internet': 'Everyone can ask everyone',
};
export const WHY = { war: 'after the war', plague: 'after the sickness', hunger: 'after the hungry years', loss: 'after losing so many' };
const WHERE = {}; AGES.forEach((a, i) => (a.tech || []).forEach((t, k) => { WHERE[t] = [i, k]; }));
export const knows = (S, c, t) => { const w = WHERE[t]; return !!w && !!c && (c.age > w[0] || c.age === w[0] && S.tech(c).n > w[1]); };
// what the newer discoveries add, part by part
const PLUS = { food: { 'Fish hooks': .06, 'The tame wolf': .06, 'Grinding stones': .05, 'Dugout canoes': .05, 'The calendar': .05, 'The plough': .1, 'Water mills': .06, 'The horse collar': .06, Windmills: .05, 'Crop rotation': .08, Tractors: .12, 'Gene science': .08 }, store: { 'Smoked meat': .15, 'The potter\'s wheel': .1, 'Canned food': .2, Refrigeration: .2 }, care: { 'Herb lore': .1, 'Healing houses': .1, 'Clean water': .2, 'Painless surgery': .1, Vaccines: .2 }, build: { 'Fired brick': .08, Copper: .05, Steel: .08, 'Assembly lines': .15 }, haul: { 'Basket making': .08, 'Paved roads': .1, 'Fast trains': .1 }, learn: { 'Cave painting': .03, Spectacles: .04, 'The telephone': .03, Television: .02, 'The early internet': .06 }, gold: { 'Weights and measures': .1, Glass: .05, 'The sewing machine': .06, 'Arcade machines': .06 } };
// a town's own sum of what it knows and what it has built together, remembered until either changes
export const lift = (S, c, part) => { const n = c.age * 100 + S.tech(c).n * 10 + (c.mk9?.length || 0) * 1000; let v = c._lift; if (!v || v.n !== n) { v = { n }; for (const k in PLUS) { v[k] = 0; for (const t in PLUS[k]) if (knows(S, c, t)) v[k] += PLUS[k][t]; } for (const m of c.mk9 || []) { const W = WORKS8[m[0]]?.[m[1]]; if (W) v[W[7][0]] = (v[W[7][0]] || 0) + W[7][1]; } Object.defineProperty(c, '_lift', { value: v, enumerable: false, configurable: true, writable: true }); } return v[part] || 0; };
const FOOD = { meat: ['The bow', 1.2], veg: ['Planting seeds', 1.15], grain: ['Planting seeds', 1.15], fruit: ['Ditches for water', 1.15], fish: ['Sails', 1.2], dairy: ['Tamed animals', 1.15], eggs: ['Tamed animals', 1.15] };
export function growth(Sim, Society) {
  const S0 = Sim.prototype, P = Society.prototype, old = { gain: S0.gain, foodCap: S0.foodCap, care: S0.care, foodPlan: S0.foodPlan, town: P.town };
  Object.assign(S0, {
    // the further a people is from full stores, the further its people go for every load
    gain(c, kind, n) { const pop = c.pop || 1, F = FOOD[kind]; if (F && knows(this, c, F[0])) n *= F[1]; n *= 1 + lift(this, c, 'food'); if ((kind === 'veg' || kind === 'grain') && knows(this, c, 'Ditches for water')) n *= 1.1; if (pop < 70) n *= 1 + clamp(1.5 - c.food / pop, 0, 1.2) * (c.age ? .5 : .75); return old.gain.call(this, c, kind, n); },
    foodCap(c) { return old.foodCap.call(this, c) * (knows(this, c, 'Pottery') ? 1.25 : 1) * (1 + lift(this, c, 'store')); },
    care(c) { return old.care.call(this, c) * (knows(this, c, 'Antibiotics') ? .6 : 1) * Math.max(.4, 1 - lift(this, c, 'care')); },
    // what tools add to a day of building
    tools9(c) { return 1 + lift(this, c, 'build') + (knows(this, c, 'Bronze') ? .08 : 0) + (knows(this, c, 'Iron') ? .1 : 0) + (knows(this, c, 'The steam engine') ? .1 : 0); },
    haul9(c) { return 1 + lift(this, c, 'haul') + (knows(this, c, 'The wheel') ? .2 : 0) + (knows(this, c, 'The petrol engine') ? .2 : 0); },
    // the first gardens come before the first real houses
    foodPlan(c, mine, pop) { if (!c.age) return !c.trek && c.know > 14 && pop > 11 && !(c.no?.field > this.t) && mine.filter(b => b.kind === 'field').length < Math.min(3, Math.ceil(pop / 15)) && mine.filter(b => b.kind === 'house' && b.done >= 1).length > 2 ? 'field' : null; return old.foodPlan.call(this, c, mine, pop); },
    // the peoples this one has something to do with, by land or by sea
    ties9(c) { if (c._t9 && this.t - c._t9.t < 12 && this.t >= c._t9.t) return c._t9; const L = this.civs.filter(o => o !== c && !o.gone && !o.trek && (r => r.s === 'peace' || r.s === 'ally' || r.v > .05)(this.war.between(c, o)) && this.war.between(c, o).s !== 'war'); let gap = 0; for (const o of L) gap = Math.max(gap, (o.know - c.know) / Math.max(40, (AGES[c.age + 1]?.need || 4600) - AGES[c.age].need)); const v = { t: this.t, n: L.length, gap: clamp(gap, 0, 2.5), L }; Object.defineProperty(c, '_t9', { value: v, enumerable: false, configurable: true, writable: true }); return v; },
    // how well a people learns now: 1 is an ordinary year. Every part has a name so the town's page can say why
    learning(c, F, mine) {
      const pop = F.length, B = mine.filter(b => b.done >= 1), has = k => B.some(b => b.kind === k), T = this.ties9(c), homes = B.filter(b => b.kind === 'house').length, fed = clamp(c.food / Math.max(1, pop), 0, 1.5);
      const P0 = [['Enough hands', clamp(.55 + .45 * pop / SIZE[c.age], .6, 1.3)], ['Food', .72 + fed * .24], ['Homes', clamp(.7 + .45 * homes / Math.max(2, pop / 4), .75, 1.12)], ['Bright people', this.wits(F) * (c.mind?.wit ? .7 + .3 * c.mind.wit : 1) * (c.culture.gift === 'scholars' ? 1.2 : 1)],
        ['Schools and writing', 1 + (has('school') ? .1 : 0) + (has('library') ? .06 : 0) + (has('lab') ? .08 : 0) + (has('shrine') ? .03 : 0) + (knows(this, c, 'Writing') ? .03 : 0) + (knows(this, c, 'The printing press') ? .05 : 0) + lift(this, c, 'learn') + (knows(this, c, 'The scientific method') ? .05 : 0) - (c.age > 3 && !has('school') ? .15 : 0)],
        ['Ideas from others', T.n ? 1 + Math.min(.06, T.n * .02) + T.gap * .4 : c.age ? .82 : .95], ['Peace', this.war.foes(c).length ? .9 : 1.02], ['Setback', c.halt ? .3 : 1]];
      let q = 1; for (const [, v] of P0) q *= v; c.lrn = Math.round(clamp(q, .12, 1.8) * 100) / 100; c.lrnW = P0.filter(p => p[0] !== 'Setback').sort((a, b) => a[1] - b[1]).filter((p, i, L) => i === 0 && p[1] < .97 || i === L.length - 1 && p[1] > 1.04).map(p => [p[0], p[1] < 1 ? 0 : 1]); return c.lrn;
    },
    // knowledge gained in one second
    learn9(c, F, mine) { const n = AGES[c.age + 1], span = n ? n.need - AGES[c.age].need : 1300; this.setback(c, F); const v = span / (SPAN[c.age] * YEAR) * this.learning(c, F, mine) * this.haste; if (!n) return v; const g = this.years8?.(c) || SPAN[c.age], at = (this.t - (c.since ?? this.t)) / YEAR * this.haste / g, f = (c.know - AGES[c.age].need) / span; return v * (f > at + .1 ? .12 : f > at + .03 ? .5 : 1); },
    // what a people never expected: a war, a plague or hunger that costs years
    setback(c, F) {
      const pop = F.length; c.peak = c.peak === undefined ? pop : Math.max(pop, c.peak - c.peak * .00022 * 1); c.thin = c.food < pop * .06 ? (c.thin || 0) + 1 : Math.max(0, (c.thin || 0) - 3);
      if (c.halt && this.t > c.halt.t) { const w = c.halt.why; c.halt = null; c.peak = pop; c.eased = Math.round(this.t); this.note(`Life in ${c.name} finds its feet again ${WHY[w]}.`, c, c.x, c.z, 'peace'); }
      if (c.halt || c.trek) return; const lost = c.peak > 13 && pop < c.peak * .74, why = lost ? this.war.foes(c).length || c.tally?.w > (c.w9 || 0) + c.peak * .1 ? 'war' : c.bug || c.shut ? 'plague' : c.thin > 20 ? 'hunger' : 'loss' : c.thin > 110 && pop > 12 && !(this.t < (c.eased || -999) + YEAR * 5) ? 'hunger' : 0; if (c.tally && !lost && !(this.t % 60 | 0)) c.w9 = c.tally.w || 0; if (!why) return;
      const deep = lost ? clamp((1 - pop / c.peak) * 2.4, .6, 2) : .6; c.halt = { why, t: this.t + YEAR * (1 + deep * (1 + this.rand())), y: this.year }; c.w9 = c.tally?.w || 0; c.thin = 0; const n = AGES[c.age]; if (lost) c.know = Math.max(n.need, c.know - ((AGES[c.age + 1]?.need || n.need + 1300) - n.need) * .06);
      this.note({ war: `The war has cost ${c.name} too much. For years nobody there thinks of anything but the next day.`, plague: `The sickness has emptied ${c.name}. What the dead knew is gone with them.`, hunger: `Nobody in ${c.name} has time for new ideas. Everyone is looking for food.`, loss: `Too many are gone from ${c.name}. It will take years to recover.` }[why], c, c.x, c.z, 'war');
    },
    // somebody has seen how others live, and comes home with it
    ideas(c, o, p) {
      if (!c || !o || o.gone) return; const T = this.tech(c), full = AGES[c.age + 1]; c.know += .25; if (!full || o.know <= c.know) return; const span = full.need - AGES[c.age].need; c.know = Math.min(full.need, c.know + span * clamp((o.know - c.know) / span * .05, .008, .05)); const now = this.tech(c); if (now.n <= T.n) { if (p && this.rand() < .3) this.lives.feel(p, `In ${o.name} they do things we only talk about`, .1); return; }
      const w = now.last; if (p) { this.lives.log(p, `Brought ${w.toLowerCase()} home from ${o.name}`); this.lives.feel(p, `They laughed, and then they tried it`, .3); this.lives.say(p, pickOf([`In ${o.name} they all have this. Look!`, 'I have seen it work. With my own eyes!', 'Sit down. I will show you how they do it.'], this.rand), 5); p.me.gold = (p.me.gold || 0) + 3; } c.told9 = now.n; (c.finds = c.finds || []).push([this.year, w, p?.name || '']); if (c.finds.length > 50) c.finds.shift(); this.note(`${p ? p.name : 'A traveler'} brings ${w.toLowerCase()} home to ${c.name}. They saw it in ${o.name}.`, c, c.x, c.z, 'tech'); if (p) this.moment('find', p.x, p.z, 3, `${p.name} brings ${w.toLowerCase()} from ${o.name}`, p.id);
    },
  });
  // stores before the cold: when they are low, or winter is coming, more people go out for food
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R, pop = F.length; if (c.trek || pop < 6 || this.danger(c) || !S.dayshift() || S.weather.threat(c.x, c.z) > .5) return; const s = S.season, aim = s > .45 && s < .8 ? 2.6 : 1.5; if (c.food > pop * aim) return;
    const lack = clamp(1 - c.food / (pop * aim), 0, 1), out = F.filter(p => p.job === 'food' || p.job === 'farm' || ['hunt', 'fish', 'field', 'herd', 'pick', 'spoil'].includes(p.plot?.k)).length; if (out >= pop * (.14 + lack * .28)) return;
    const can = F.filter(p => p.id !== S.me && p.age > 13 && p.age < 64 && this.free(p) && !p.carry && !p.babe && !p.me.due && p.job !== 'event' && hyp(p.x - c.x, p.z - c.z) < 26).sort((a, b) => (/hunter|fisher|forager|farmer/.test(b.me.craft) ? 1 : 0) - (/hunter|fisher|forager|farmer/.test(a.me.craft) ? 1 : 0)); const p = can[0]; if (!p) return; if (R() < .5) this.goFish(p, c) || this.goHunt(p, c); else this.goHunt(p, c) || this.goFish(p, c);
  };
}
// where a town puts what it has just learned to make: beside its own buildings, off the paths, and there it stays
export function stand(S, c, name, taken) {
  const w = S.world, keep = c.kit9 || (c.kit9 = {}), all = S.builds.filter(b => b.civ === c.id && hyp(b.x - c.x, b.z - c.z) < 18), Q = all.map(b => boxOf(b, .3)), field = new Set(all.flatMap(b => b.yd?.T || []));
  const ok = (x, z) => { const i = x | 0, j = z | 0, k = j * N + i; return i > 1 && j > 1 && i < N - 2 && j < N - 2 && w.dry(i, j) && !w.road[k] && !w.fire[k] && !w.block[k] && w.tree[k] < .3 && w.ts[k] < 1.2 && !field.has(k) && !Q.some(q => inside(q, x, z)); }, q = keep[name]; if (q) { if (ok(q[0], q[1])) { taken.push(q); return q; } if (q[3] > S.t) return null; delete keep[name]; }
  let h = 0; for (const s of name) h = h * 31 + s.charCodeAt(0) >>> 0; let best = null, bs = 1e9; const B = all.filter(b => b.done >= 1 && b.kind !== 'post' && !b.kind.startsWith('w:') && !['field', 'ranch', 'orchard', 'coop', 'park', 'cemetery', 'plaza'].includes(b.kind)).sort((a, b) => (a.kind === 'house') * 9 - (b.kind === 'house') * 9 + hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z));
  // along the sides and the back, never in front of the door
  for (const [n, b] of B.slice(0, 20).entries()) { const o = boxOf(b, .36); for (const [u, v, a] of [[1, .3, 1.5708], [-1, .3, -1.5708], [1, -.5, 1.5708], [-1, -.5, -1.5708], [.4, -1, 3.1416], [-.4, -1, 3.1416]]) { const x = o.x + u * o.w * o.c + v * o.d * o.s, z = o.z - u * o.w * o.s + v * o.d * o.c; if (taken.some(t => hyp(t[0] - x, t[1] - z) < 1.1) || !ok(x, z)) continue; const e = n + (h >> n % 9) % 4 + Math.min(3, w.trail[(z | 0) * N + (x | 0)]); if (e < bs) { bs = e; best = [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(((b.face || 0) + a) * 100) / 100]; } } }
  if (best) { keep[name] = best; taken.push(best); } else keep[name] = [-9, -9, 0, S.t + 60]; return best;
}
