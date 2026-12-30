// Small gifts and small burdens. What a people is good at, and what it never quite learns, comes from its land and its ways.
import { lend, OWN } from './newlands.js';

// name, what it means, what it changes
const LAND = lend({
  snow: [['Children of the cold', 'Snow and frost hardly slow them', { cold: 1 }], ['Long dark winters', 'Fields give 12% less', { veg: .88 }]],
  pine: [['Born with an axe', '15% more timber', { wood: 1.15 }], ['Few words', 'Envoys are 10% less convincing', { word: -.1 }]],
  mountain: [['Stone in their bones', '15% more stone, and they climb with ease', { stone: 1.15, climb: 1 }], ['Thin soil', 'Fields give 12% less', { veg: .88 }]],
  desert: [['Sun-hardened', 'Heat and sand do not tire them', { hot: 1 }], ['Every plank is precious', '15% less timber', { wood: .85 }]],
  savanna: [['Long legs', 'They walk 7% faster', { walk: 1.07 }], ['Grass burns', 'Buildings take 10% longer to put up', { build: .9 }]],
  plains: [['Deep black soil', 'Fields give 12% more', { veg: 1.12 }], ['Nowhere to hide', 'They take 6% more harm in battle', { tough: 1.06 }]],
  forest: [['The forest feeds them', '18% more from hunting and gathering', { wild: 1.18 }], ['Lost in the open', 'They walk 4% slower', { walk: .96 }]],
  jungle: [['Know every leaf', 'Sickness catches them 25% less often', { sick: .75 }], ['Everything rots', 'Buildings take 10% longer to put up', { build: .9 }]],
  marsh: [['Mud between the toes', '15% more fish, and sickness finds them less', { fish: 1.15, sick: .9 }], ['Soft ground', '12% less stone', { stone: .88 }]],
  coast: [['Salt in the blood', '15% more fish and faster ships', { fish: 1.15, sail: 1.15 }], ['Eyes on the horizon', '10% less from hunting and gathering', { wild: .9 }]],
}, OWN.perks);
const WAYS = [ // what in their culture brings it, the gift, the burden
  [q => q.arm === 'spear', ['Wall of spears', 'They take 6% less harm in battle', { tough: .94 }]], [q => q.arm === 'axe', ['Heavy hands', '6% harder blows', { hit: 1.06 }]], [q => q.arm === 'hammer', ['Hammer and anvil', 'Buildings go up 10% faster', { build: 1.1 }]], [q => q.arm === 'glaive', ['Long reach', '6% harder blows', { hit: 1.06 }]], [q => q.arm === 'club', ['Thick skulls', 'They take 6% less harm in battle', { tough: .94 }]],
];
const RITE = [[/sing|drum|dance|verse/, ['Never a quiet evening', 'People are happier', { joy: .0006 }]], [/smoke|water|candle|walk/, ['Calm hearts', 'Envoys are 12% more convincing', { word: .12 }]], [/fast|fire|paint|stone|carved/, ['Iron discipline', '6% harder blows', { hit: 1.06 }]], [/./, ['Good listeners', 'They discover things 6% faster', { know: 1.06 }]]];
const FLAW = { hunters: ['Restless hands', 'They discover things 5% slower', { know: .95 }], growers: ['Slow to anger', '5% softer blows', { hit: .95 }], builders: ['Always one more wall', '8% less from hunting and gathering', { wild: .92 }], scholars: ['Heads in the clouds', '5% softer blows', { hit: .95 }], devout: ['The old ways are best', 'They discover things 5% slower', { know: .95 }], hardy: ['Stubborn', 'Envoys are 10% less convincing', { word: -.1 }], kin: ['Too many cousins', 'Sickness catches them 12% more often', { sick: 1.12 }] };
const BASE = { wood: 1, stone: 1, veg: 1, wild: 1, fish: 1, build: 1, know: 1, walk: 1, hit: 1, tough: 1, sick: 1, sail: 1, word: 0, joy: 0, cold: 0, hot: 0, climb: 0 };
export function perks(Sim, War, Society) {
  const S0 = Sim.prototype, W = War.prototype, P = Society.prototype, old = { gain: S0.gain, haul: S0.haul9, learn: S0.learn9, gait: S0.gait, infect: S0.infect, edge: W.edge, wound: W.wound, construct: P.on_construct, second: S0.second, live: S0.live };
  // the gifts and burdens of a people: [good, name, text]
  S0.perks9 = function (c) {
    const key = c.id + ':' + c.culture.region + (c.x | 0) + ',' + (c.z | 0) + (c.trek ? 1 : 0); let m = (this.pk9 = this.pk9 || new Map()).get(c.id); if (m?.key === key) return m; const w = this.world, q = c.culture, L = [], M = { ...BASE }; const add = (good, p) => { if (!p || L.some(l => l[1] === p[0])) return; L.push([good, p[0], p[1]]); for (const k in p[2]) M[k] = k === 'word' || k === 'joy' || k === 'cold' || k === 'hot' || k === 'climb' ? M[k] + p[2][k] : M[k] * p[2][k]; };
    const [g, b] = LAND[q.region] || LAND.plains; add(1, g); add(1, WAYS.find(v => v[0](q))?.[1]); add(1, RITE.find(v => v[0].test(q.rite || ''))[1]);
    // the very spot they live on
    let sea = 0, river = 0, high = w.y(c.x, c.z), trees = 0, n = 0; w.each(c.x, c.z, 13, (i, j, k) => { n++; if (w.wd[k] > .2) w.th[k] < -.3 ? sea++ : river++; if (w.tree[k] > .3) trees++; });
    if (!c.trek) { if (sea > n * .3) add(1, ['Harbor folk', 'Ships are 10% faster', { sail: 1.1 }]); else if (river > 12) add(1, ['River gardens', 'Fields give 6% more', { veg: 1.06 }]); else if (high > 9) add(1, ['Mountain air', 'Sickness catches them 12% less often', { sick: .88 }]); if (trees < n * .02) add(0, ['Not a tree in sight', '6% less timber', { wood: .94 }]); }
    const SPARE = [['Suspicious of strangers', 'Envoys are 8% less convincing', { word: -.08 }], ['Late sleepers', 'They walk 4% slower', { walk: .96 }], ['Superstitious', 'They discover things 5% slower', { know: .95 }]], up = k => k === 'word' ? M[k] > 0 : k === 'sick' || k === 'tough' ? M[k] < 1 : M[k] > 1, bad = p => add(0, p && Object.keys(p[2]).some(up) ? SPARE.find(s => !Object.keys(s[2]).some(up)) : p); bad(b); bad(FLAW[q.gift]); m = { key, L, M }; this.pk9.set(c.id, m); return m;
  };
  S0.perk9 = function (c, k) { return c?.culture ? this.perks9(c).M[k] : BASE[k]; };
  S0.gain = function (c, kind, n) { const M = this.perks9(c).M; return old.gain.call(this, c, kind, n * (kind === 'fish' ? M.fish : kind === 'veg' || kind === 'grain' || kind === 'fruit' ? M.veg : kind === 'meat' || kind === 'forage' ? M.wild : 1)); };
  S0.haul9 = function (c) { return old.haul.call(this, c) * (this.load9 ? this.perk9(c, this.load9) : 1); };
  S0.learn9 = function (c, ...a) { return old.learn.call(this, c, ...a) * this.perk9(c, 'know'); };
  S0.live = function (p, dt) { this.load9 = p.job === 'home' && (p.carry?.[0] === 'wood' || p.carry?.[0] === 'stone') ? p.carry[0] : 0; old.live.call(this, p, dt); this.load9 = 0; };
  S0.gait = function (p) { const c = this.civ(p.civ), v = old.gait.call(this, p); if (!c?.culture) return v; const M = this.perks9(c).M; return v * M.walk * (p.wp > .15 && (M.cold && (p.wx === 'snow' || p.wx === 'blizzard') || M.hot && (p.wx === 'heat' || p.wx === 'sand')) ? 1.12 : 1); };
  S0.infect = function (p, k, how) { const m = this.perk9(this.civ(p.civ), 'sick'); if (m < 1 && this.rand() > m) return false; const r = old.infect.call(this, p, k, how); if (r !== false && m > 1) p.sick *= m; return r; };
  W.edge = function (p) { return old.edge.call(this, p) * this.sim.perk9(this.sim.civ(p.civ), 'hit'); };
  W.wound = function (q, dmg, p, ...r) { return old.wound.call(this, q, p && dmg > 0 ? dmg * this.sim.perk9(this.sim.civ(q.civ), 'tough') : dmg, p, ...r); };
  P.on_construct = function (p, q, c, dt) { return old.construct.call(this, p, q, c, dt * (c && q.s === 'work' ? this.sim.perk9(c, 'build') : 1)); };
  S0.second = function () { old.second.call(this); for (const p of this.people) { const j = this.perk9(this.civ(p.civ), 'joy'); if (j) p.me.mood = Math.min(1, p.me.mood + j); } };
}
