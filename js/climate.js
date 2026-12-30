// How warm it is, anywhere and at any moment: from how far north a place lies, how high, how near the sea, the time of the year,
// the hour, and the weather passing over. Warm lands have a rainy and a dry season, the rest have four. Everything that
// grows, freezes, melts or gets dressed asks here.
import { lend, OWN, STONY } from './newlands.js';
import { N, YEAR, BIOMES, ANIMALS } from './config.js';
import { WET } from './weather.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0];
const ID = BIOMES.map(b => b.id), COASTAL = new Set(['sea', 'beach', 'marsh']), DAILY = lend({ desert: 8, savanna: 6, jungle: 2.5, sea: 1.5, beach: 3, marsh: 3 });
// the year's middle temperature, and how far summer and winter swing away from it, in degrees Celsius
export const mean = t => t < .88 ? -10 + 44 * t : 28.7 + (t - .88) * 7;
export const swing = (t, b) => clamp(18.5 - 15.5 * t, 2.2, 18.5) * (COASTAL.has(b) ? .72 : 1) + (b === 'desert' ? 4.5 : 0);
export const tropical = (t, b) => t > .66 && b !== 'desert' && b !== 'snow';
// 1 in the middle of the summer, -1 in the middle of the winter
export const tilt = s => Math.cos((s - .375) * 6.2832);
// how far into the rains it is, 0 to 1
export const rains = s => .5 + .5 * Math.cos((s - .4) * 6.2832);
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const FOLKCOLD = lend({ snow: 1, mountain: 1, pine: 1 }), FOLKHOT = lend({ desert: 1, jungle: 1, savanna: 1, coast: 1 });
const HOT = ['I should have left the furs at home.', 'Off with this coat. How do people live here?', 'It is so warm here. I packed all wrong. No, I packed right.'], CHILL = ['Wait. I need my warm things.', 'I knew I would need the thick one.', 'Nobody told me it would be this cold.'];
export function climate(Sim, Weather, Fauna) {
  const P = Sim.prototype, W = Weather.prototype;
  Object.assign(P, {
    // the temperature of the season alone, without the hour or the weather
    norm9(k, s = this.season) { const w = this.world, t = w.temp[k], b = ID[w.biome[k]]; return mean(t) + swing(t, b) * tilt(s); },
    // right now, on this spot
    heat9(x, z) {
      const w = this.world, k = w.tile(clamp(x, 0, N - 1), clamp(z, 0, N - 1)), b = ID[w.biome[k]], day = (this.t / 150 + .09) % 1; return this.norm9(k) + Math.sin(day * 6.2832) * (DAILY[b] || 4.5) + this.sway9(x, z);
    },
    // what the weather adds or takes away
    sway9(x, z) { const W = this.weather, c = W.at(x, z); if (!c) return 0; const s = W.strength(c) * (.4 + .6 * c.p); return s * ({ drizzle: -2, rain: -4, storm: -6, monsoon: -4, hurricane: -5, hail: -7, snow: -3, blizzard: -11, fog: -2, sand: 2, heat: 11 }[c.type] || 0); },
    // how much of a winter this place is having, 0 to 1. The warm lands have none
    chill(k) { return clamp((13 - this.norm9(k)) / 11, 0, 1); },
    // how well things grow: too cold and nothing does; in the warm lands it is the rains that count
    sprout(k) { const w = this.world; return tropical(w.temp[k], ID[w.biome[k]]) ? .62 + .5 * rains(this.season) : 1.08 - .9 * this.chill(k); },
    // the name of the season on this spot, how far through it is, and where it stands on the dial
    seasonOf(k) {
      const w = this.world, s = this.season; if (tropical(w.temp[k], ID[w.biome[k]])) { const r = s >= .15 && s < .65; return { n: r ? 'Rainy season' : 'Dry season', k: r ? 'rain' : 'dry', u: r ? (s - .15) / .5 : ((s + .35) % 1) / .5, left: (r ? .65 - s : s < .15 ? .15 - s : 1.15 - s) * YEAR, next: r ? 'Dry season' : 'Rainy season', wet: 1 }; }
      const i = s * 4 | 0; return { n: SEASONS[i], k: ['spring', 'summer', 'autumn', 'winter'][i], u: s * 4 - i, left: ((i + 1) / 4 - s) * YEAR, next: SEASONS[(i + 1) % 4], wet: 0 };
    },
  });
  // snow or rain: decided by the season on the spot
  W.cold = function (k) { return this.sim.norm9(k) < 1.8; };
  // which weather a season brings
  W.sway = function (type, k) {
    const S = this.sim, w = S.world, b = ID[w.biome[k]], s = S.season; if (tropical(w.temp[k], b)) { const v = rains(s); return { drizzle: .35 + 1.5 * v, rain: .2 + 2 * v, storm: .3 + 1.6 * v, monsoon: 2.6 * v * v, heat: 1.9 - 1.8 * v, fog: 1.2 - .6 * v, cloud: 1.3 - .4 * v }[type] ?? 1; }
    const near = m => Math.max(0, Math.cos((s - m) * 6.2832)); return { drizzle: .7 + near(.12) + .5 * near(.62), rain: .75 + .7 * near(.14) + .5 * near(.64), storm: .35 + 1.3 * near(.32), fog: .5 + 1.6 * near(.68), hail: .2 + 1.8 * near(.24), heat: 2 * near(.4), sand: .6 + near(.18), cloud: .85 + .4 * near(.7), snow: .5 + 1.1 * near(.875), blizzard: .3 + 1.6 * near(.9) }[type] ?? 1;
  };
  // what everybody has on: light things, everyday things, thick things or furs, and something against the rain. People take their
  // whole wardrobe with them, and those who grew up in the snow open their collars sooner than those from the desert
  P.dress9 = function (p, c, s) {
    const cv = this.civ(p.civ), R = cv?.culture.region, k = this.world.tile(p.x, p.z), T = p.tc = this.norm9(k) + this.sway9(p.x, p.z) + (FOLKCOLD[R] ? 3 : FOLKHOT[R] ? -2.5 : 0) + (p.id * 37 % 100) / 33 - 1.5, L = [22, 12, 3], old = p.clad;
    let n = T > L[0] ? 0 : T > L[1] ? 1 : T > L[2] ? 2 : 3; if (old !== undefined && n !== old && Math.abs(T - L[Math.min(n, old)]) < 1.3 && Math.abs(n - old) < 2) n = old; const wet = c && WET.has(c.type) && s > .1 && n < 4 ? 1 : 0;
    if (old !== undefined && Math.abs(n - (p.cl0 ?? n)) > 1) { p.cl0 = n; if (cv && p.age > 12 && !p.army && hyp(p.x - cv.x, p.z - cv.z) > 24 && this.rand() < .3) this.lives.say(p, pickOf(n < 2 ? HOT : CHILL, this.rand), 4); } else if (p.cl0 === undefined) p.cl0 = n;
    p.clad = n; p.wetc = wet; p.brolly = wet && cv?.age > 4 && p.id % 5 < 3 && p.age > 12 && !p.carry && !p.army && !p.guard && !p.babe && p.job !== 'build' && p.job !== 'work' && c.type !== 'hurricane' && !p.sea ? 1 : 0;
    // hard frost bites those with nowhere to go
    if (T < -9 && !p.hid && !p.in && !p.sick && (p.army || p.me.street) && this.rand() < .0035) this.infect(p, 'frost');
  };
  const second = W.second; W.second = function () { second.call(this); const S = this.sim; for (const p of S.people) S.dress9(p, p.sea ? null : this.at(p.x, p.z), p.wp || 0); };
  // bears sleep through the winter, and herds drift to where it is milder
  const step = Fauna.prototype.step, BEAR = 'bear'; Fauna.prototype.step = function (dt) {
    const S = this.sim; if ((this.sl9 = (this.sl9 || 0) - dt) < 0) { this.sl9 = 2; const w = S.world; for (const a of this.list) if (ANIMALS[a.sp].id === BEAR && !a.rogue && !a.man && !a.prey && S.chill(w.tile(a.x, a.z)) > .82) { a.wait = 3; a.food = Math.max(a.food, .6); } }
    step.call(this, dt);
  };
}
