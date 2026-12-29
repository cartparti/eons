// What somebody can do, apart from who they are: strength, wits, speed, toughness and charm. Born with it, partly from each parent, and grown into.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, r2 = v => Math.round(v * 100) / 100, hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const ABLE = [
  ['Strength', ['Feeble', 'Weak', 'Average', 'Strong', 'Mighty'], 'Hits harder, wins wrestling, carries more home'],
  ['Intelligence', ['Slow', 'Simple', 'Average', 'Bright', 'Brilliant'], 'Learns a craft faster and brings their people new discoveries'],
  ['Agility', ['Clumsy', 'Stiff', 'Average', 'Quick', 'Swift'], 'Moves faster and slips away from the worst of a blow'],
  ['Endurance', ['Frail', 'Delicate', 'Average', 'Tough', 'Unbreakable'], 'Survives wounds and fights off sickness'],
  ['Charm', ['Awkward', 'Shy', 'Average', 'Charming', 'Magnetic'], 'People like them, listen to them and fall for them'],
];
export const ableWord = (i, v) => ABLE[i][1][Math.min(4, v * 5 | 0)];
// the five numbers of one person, made up from who they are the first time anybody asks
export const giftsOf = p => p.me.ab || (p.me.ab = ABLE.map((_, i) => r2(clamp((hash(p.id * 1.7 + i * 9.1) + hash(p.id * 3.1 + i * 4.7) + hash(p.id * .9 + i * 2.3)) / 3 * 1.5 - .25 + (i ? 0 : ((p.me.w || 1) - 1) * .5), .04, .97))));
// what is left of it at this age: a child is not strong yet, the old are not quick anymore
export const able = (p, i) => { const v = giftsOf(p)[i], a = p.age; return clamp(v * (a < 18 ? .35 + a / 18 * .65 : 1) * (i === 0 || i === 2 || i === 3 ? 1 - Math.max(0, a - 48) * .012 : 1), .02, 1); };
export function gifts(Sim, War, Lives) {
  const S0 = Sim.prototype, W = War.prototype, L0 = Lives.prototype, old = { soul: L0.soul, pull: L0.pull, strong: S0.strong, gait: S0.gait, infect: S0.infect, sway: S0.sway, skillful: S0.skillful, wound: W.wound };
  L0.soul = function (p, mom, dad) { const o = old.soul.call(this, p, mom, dad), R = this.R, M = [mom, dad].filter(Boolean).map(giftsOf); p.me.ab = 0; const own = giftsOf(p); if (M.length) p.me.ab = own.map((v, i) => r2(clamp(M.reduce((a, q) => a + q[i], 0) / M.length * .75 + v * .25 + (R() + R() - 1) * .2, .04, .97))); return o; };
  L0.pull = function (p, q) { return clamp(old.pull.call(this, p, q) + (able(q, 4) - .5) * .22, 0, 1); };
  S0.strong = function (p) { return Math.max(0, old.strong.call(this, p) + (able(p, 0) - .5) * .5); };
  S0.gait = function (p) { return old.gait.call(this, p) * (p.age > 13 && !p.ride ? .92 + giftsOf(p)[2] * .16 : 1); };
  S0.sway = function (p) { return clamp(old.sway.call(this, p) + (able(p, 4) - .5) * .16, 0, 1); };
  S0.skillful = function (p, r) { const h = p.me.hand || 0, q = old.skillful.call(this, p, r); p.me.hand = r2(clamp(h + (p.me.hand - h) * (.5 + able(p, 1)), 0, 1)); return q; };
  S0.infect = function (p, k, how) { if (k !== 'cold' && this.rand() < (able(p, 3) - .4) * .5) return false; const r = old.infect.call(this, p, k, how); if (r !== false && p.id === this.me && p.sick) this.tellYou?.(p, 'You feel ill. Look at Health to see what it is.'); return r; };
  // how much a town's thinkers think: 1 in an ordinary town
  S0.wits = function (F) { let n = 0, s = 0; for (const p of F) if (p.age > 15) { n++; s += giftsOf(p)[1]; } return n ? .6 + s / n * .8 : 1; };
  W.wound = function (q, dmg, p, c, how, back, shot, cut, blew) { if (dmg > 0 && q?.me && !q.tank) { if (p?.me && p !== q && !shot && !blew && p.id !== this.sim.me) dmg *= .84 + able(p, 0) * .32; dmg *= 1.2 - able(q, 3) * .28 - (blew ? 0 : able(q, 2) * .12); } return old.wound.call(this, q, dmg, p, c, how, back, shot, cut, blew); };
}
