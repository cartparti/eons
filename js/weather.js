// Weather drifts with the wind and belongs to its place: blizzards in the cold, sandstorms in the desert, monsoons in
// the jungle, hurricanes born on warm seas. Every system has a power p from 0, barely there, to 1, the worst of a lifetime.
import { lend, OWN } from './newlands.js';
import { N, YEAR, BIOMES } from './config.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0];
export const WET = new Set(['drizzle', 'rain', 'storm', 'monsoon', 'hurricane', 'hail']);
// what falls where. sum: extra in summer, win: extra in winter
const SKY = lend({
  cold: [['cloud', 4], ['snow', 5], ['fog', 1], ['blizzard', .5, 0, 2]], desert: [['cloud', 2], ['heat', 1.6, 3], ['sand', 3.2], ['rain', .3, 0, .6], ['storm', .2]], savanna: [['cloud', 3], ['heat', 1, 2.4], ['rain', 1, 1], ['storm', .8, 1.6], ['monsoon', .1, .7]], jungle: [['cloud', 2], ['drizzle', 2], ['rain', 3], ['storm', 1.6, 1], ['monsoon', .7, 1.6], ['fog', 1.2]], marsh: [['cloud', 2], ['fog', 3, 0, 1], ['drizzle', 2], ['rain', 2], ['storm', .8, .8]], plains: [['cloud', 4], ['drizzle', 1.4], ['rain', 2.4], ['storm', .9, 1.8], ['hail', .4, .8], ['heat', 0, 1], ['fog', .8, 0, 1]], forest: [['cloud', 3.4], ['drizzle', 2], ['rain', 2.6], ['storm', .9, 1], ['fog', 1.4, 0, .8], ['hail', .2, .4]], taiga: [['cloud', 3.4], ['drizzle', 2], ['rain', 1.6], ['fog', 1.6], ['storm', .5, .6]], rock: [['cloud', 3], ['fog', 1.6], ['rain', 1.4], ['storm', 1.4], ['hail', .8]], beach: [['cloud', 3], ['drizzle', 1.6], ['rain', 1.8], ['storm', 1.2, .6], ['fog', 1.2]], sea: [['cloud', 3], ['rain', 1.6], ['storm', 1.5, .5], ['fog', 1]],
});
const SEVERE = { blizzard: 1, hail: .9, storm: .55, sand: .8, monsoon: .55, hurricane: 1.15, heat: .5, snow: .3, rain: .22 };           // how much people fear it
const HARM = { blizzard: [.009, 'the blizzard'], hail: [.011, 'giant hail'], sand: [.0016, 'a sandstorm'], heat: [.0018, 'the heat'], hurricane: [.006, 'the hurricane'] };
const NAME = { cloud: ['Thin cloud', 'Drifting cloud', 'Grey skies'], fog: ['Mist', 'Fog', 'Blinding fog'], drizzle: ['A few drops', 'Drizzle', 'Steady drizzle'], rain: ['Light rain', 'Rain', 'Downpour'], storm: ['Distant thunder', 'Thunderstorm', 'Violent thunderstorm'], hail: ['Light hail', 'Hail', 'Giant hail'], snow: ['Flurries', 'Snowfall', 'Heavy snow'], blizzard: ['Driving snow', 'Blizzard', 'Deadly blizzard'], sand: ['Blowing dust', 'Sandstorm', 'Black sandstorm'], heat: ['Warm spell', 'Heatwave', 'Killing heat'], monsoon: ['Monsoon rain', 'Monsoon', 'Drowning monsoon'], hurricane: ['Tropical storm', 'Hurricane', 'Monster hurricane'] };
export const nameOf = c => NAME[c.type]?.[c.p < .34 ? 0 : c.p < .72 ? 1 : 2] || 'Clear';
export const G = 64, GS = N / G;
export class Weather {
  constructor(sim) { this.sim = sim; this.cells = []; this.wind = 1; this.next = 1; this.snowpack = new Float32Array(G * G); this.damp = new Float32Array(G * G); }
  get mood() { return this.sim.rules?.weather || 'natural'; }
  get summer() { return Math.max(0, Math.cos((this.sim.season - .375) * 6.2832)); }
  power(R) { const m = this.mood, r = R(); return m === 'calm' ? Math.pow(r, 2) * .5 : m === 'wild' ? .3 + .7 * Math.pow(r, .75) : Math.pow(r, 1.35); }
  add(type, x, z, r, life, still, p = .6) { const c = { id: this.next++, type, x, z, r, life, age: 0, still: !!still, zap: 4, p }; this.cells.push(c); return c; }
  populate() { for (let k = 0; k < 9; k++) { this.spawn(true); const c = this.cells[this.cells.length - 1]; if (c) c.age = 6; } }
  spawn(anywhere) {
    const S = this.sim, R = S.rand, w = S.world, x = anywhere ? R() * N : N / 2 - Math.cos(this.wind) * N * .3 + (R() - .5) * N, z = anywhere ? R() * N : N / 2 + Math.sin(this.wind) * N * .3 + (R() - .5) * N, k = w.tile(clamp(x, 0, N - 1), clamp(z, 0, N - 1)), b = BIOMES[w.biome[k]].id, summer = this.summer, winter = S.winter;
    const p = this.power(R), harsh = { calm: .25, natural: 1, wild: 2.4 }[this.mood], L = this.cold(k) && b !== 'desert' ? SKY.cold : SKY[b] || SKY.plains; let sum = 0; const W = L.map(([t, v, s = 0, f = 0]) => { const q = (v + s * summer + f * winter) * (SEVERE[t] > .5 ? harsh : 1) * this.sway(t, k); sum += q; return q; }); let r = R() * sum, i = 0; while (i < L.length - 1 && (r -= W[i]) > 0) i++; let type = L[i][0];
    if (b === 'sea' && w.temp[k] > .5 && S.season > .33 && S.season < .72 && harsh > .5 && R() < .045 * harsh && !this.cells.some(c => c.type === 'hurricane')) type = 'hurricane';
    const big = type === 'hurricane' ? 27 + R() * 12 : type === 'heat' || type === 'monsoon' ? 24 + R() * 16 : type === 'hail' ? 8 + R() * 8 : 14 + R() * 20; return this.add(type, x, z, big, (type === 'hurricane' ? 130 : 70) + R() * 90, false, type === 'hurricane' ? .45 + p * .55 : p);
  }
  cold(k) { return this.sim.world.temp[k] < .14; }
  strength(c) { return clamp(Math.min(c.age / 6, (c.life - c.age) / 6), 0, 1); }
  at(x, z) { let b = null, bs = 0; for (const c of this.cells) { if (c.type === 'cloud' || Math.abs(c.x - x) > c.r || Math.abs(c.z - z) > c.r || hyp(c.x - x, c.z - z) > c.r) continue; const s = (SEVERE[c.type] || .1) * (.2 + c.p); if (s > bs) { bs = s; b = c; } } return b; }
  wetAt(x, z) { const c = this.at(x, z); return c && WET.has(c.type); }
  // how badly anyone would want a roof here, 0 to 1
  threat(x, z) { const c = this.at(x, z); let t = c ? (SEVERE[c.type] || 0) * c.p * this.strength(c) : 0; for (const q of this.sim.twisters) if (hyp(q.x - x, q.z - z) < 12) t = 1; return t; }
  // how wild the water is
  rough(x, z) { const c = this.at(x, z); return c ? ({ storm: .85, hurricane: 1.3, monsoon: .55, rain: .3, sand: .4, blizzard: .7 }[c.type] || 0) * (.25 + .75 * c.p) * this.strength(c) : 0; }
  step(dt) {
    this.wind += dt * .004; const vx = Math.cos(this.wind) * 1.1, vz = -Math.sin(this.wind) * 1.1, w = this.sim.world;
    for (const c of this.cells) { c.age += dt; if (c.still) continue; if (c.type === 'hurricane') { // born at sea, drawn to the land, starved by it
      if (c.hx === undefined) { const o = this.sim.civs.filter(q => !q.gone).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0], a = o && hyp(o.x - c.x, o.z - c.z) < 150 ? Math.atan2(o.x - c.x, o.z - c.z) + (this.sim.rand() - .5) * .8 : Math.atan2(N / 2 - c.x, N / 2 - c.z); c.hx = Math.sin(a); c.hz = Math.cos(a); } c.x += c.hx * 1.25 * dt; c.z += c.hz * 1.25 * dt; if (c.x > 0 && c.z > 0 && c.x < N && c.z < N && w.th[w.tile(c.x, c.z)] > 0) c.p = Math.max(.15, c.p - dt * .005); } else { const q = { storm: 1.5, fog: .25, heat: .3, monsoon: .5, blizzard: 1.4, sand: 1.6 }[c.type] ?? 1; c.x += vx * q * dt; c.z += vz * q * dt; } }
    this.cells = this.cells.filter(c => c.age < c.life && c.x > -45 && c.z > -45 && c.x < N + 45 && c.z < N + 45);
  }
  second() {
    const S = this.sim, w = S.world, R = S.rand, wild = this.mood === 'wild'; if (this.cells.length < (wild ? 15 : this.mood === 'calm' ? 9 : 12) && R() < (wild ? .2 : .12)) this.spawn();
    // snow lies and melts, ground gets wet and dries
    for (let k = (this.gk = ((this.gk || 0) + 1) % 4); k < G * G; k += 4) { const t = w.tile((k % G + .5) * GS, ((k / G | 0) + .5) * GS), cold = this.cold(t); this.snowpack[k] = Math.max(0, this.snowpack[k] - (cold ? .006 : clamp(this.sim.norm9(t) * .007, .012, .09))); this.damp[k] = Math.max(0, this.damp[k] - .07); }
    for (const c of this.cells) {
      if (c.type === 'cloud') continue; const s = this.strength(c) * (.25 + .75 * c.p), inside = c.x > 0 && c.z > 0 && c.x < N && c.z < N, b = w.tile(clamp(c.x, 0, N - 1), clamp(c.z, 0, N - 1)), biome = BIOMES[w.biome[b]].id, T = c.type;
      if (!c.still && inside) { const cold = this.cold(b); if (cold && (T === 'rain' || T === 'drizzle' || T === 'monsoon')) c.type = 'snow'; else if (cold && T === 'storm' && R() < .1) c.type = 'blizzard'; else if (!cold && T === 'snow') c.type = 'rain'; else if (!cold && T === 'blizzard') c.type = 'storm'; else if (T === 'heat' && S.norm9(b) < 17) c.type = 'cloud'; else if (T === 'sand' && biome !== 'desert' && R() < .1) c.p > .1 ? c.p -= .06 : c.type = 'cloud'; else if ((T === 'rain' || T === 'drizzle') && biome === 'desert' && R() < .1) c.type = 'cloud'; else if (T === 'rain' && c.p > .55 && this.summer > .4 && R() < .01) c.type = 'storm'; }
      const some = n => { const a = R() * 6.283, d = Math.sqrt(R()) * c.r; return [c.x + Math.cos(a) * d, c.z + Math.sin(a) * d]; }, drench = { drizzle: .03, rain: .07, storm: .08, hail: .04, monsoon: .13, hurricane: .13, heat: -.06 }[c.type];
      if (drench) for (let n = c.r * c.r * .5 | 0; n > 0; n--) { const [x, z] = some(); if (w.inside(x | 0, z | 0)) { const k = (z | 0) * N + (x | 0); w.wet[k] = clamp(w.wet[k] + drench * (drench > 0 ? .5 + s : s * w.wet[k]), .03, 1); } }
      const lay = c.type === 'snow' ? .035 : c.type === 'blizzard' ? .09 : 0, film = WET.has(c.type) ? .12 + s * .25 : 0; if (lay || film) for (let j = Math.max(0, (c.z - c.r) / GS | 0); j <= Math.min(G - 1, (c.z + c.r) / GS | 0); j++) for (let i = Math.max(0, (c.x - c.r) / GS | 0); i <= Math.min(G - 1, (c.x + c.r) / GS | 0); i++) if (hyp((i + .5) * GS - c.x, (j + .5) * GS - c.z) < c.r * .95) { const k = j * G + i; if (lay) this.snowpack[k] = Math.min(1, this.snowpack[k] + lay * s); else this.damp[k] = Math.min(1, this.damp[k] + film * s); }
      if ((c.type === 'storm' || c.type === 'monsoon' || c.type === 'hurricane') && --c.zap <= 0) { c.zap = (3 + R() * 12) * (1.5 - c.p); const [x, z] = some(); if (x > 0 && z > 0 && x < N && z < N) { S.fx.push({ kind: 'cast', id: 'bolt', x, z, r: 2, wild: true }); if (w.wd[w.tile(x, z)] < .05) { S.ignite(x | 0, z | 0, .3); for (const p of S.people) if (hyp(p.x - x, p.z - z) < .8 && !p.hid) { p.hp -= .7; p.how = 'lightning'; } } } }
      if (c.type === 'storm' && !c.still && c.p > .7 && ['plains', 'savanna', 'forest', 'marsh'].includes(biome) && S.twisters.length < 2 && R() < .006 * (wild ? 2 : 1) * (.4 + this.summer)) { const [x, z] = some(); if (w.dry(clamp(x | 0, 1, N - 2), clamp(z | 0, 1, N - 2))) { S.twisters.push({ x, z, a: R() * 6.28, life: 14 + R() * 26 * c.p }); const o = S.civs.find(q => !q.gone && hyp(q.x - x, q.z - z) < 26); S.note(`A tornado touches down${o ? ` near ${o.name}` : ''}.`, o, x, z); S.moment('storm', x, z, 7, 'A tornado touches down'); } }
      if (c.type === 'heat' && c.p > .5 && R() < c.p * .025) { const [x, z] = some(); if (w.inside(x | 0, z | 0) && w.wet[(z | 0) * N + (x | 0)] < .3) S.ignite(x | 0, z | 0, .8); }
      // wind and ice break things
      const gale = c.type === 'hurricane' ? s : c.type === 'storm' && c.p > .75 ? (s - .7) * .7 : c.type === 'blizzard' && c.p > .8 ? .1 : 0; if (gale > 0) for (let n = 0; n < 3; n++) { const [x, z] = some(); if (!w.inside(x | 0, z | 0)) continue; const k = (z | 0) * N + (x | 0); if (w.tree[k] > .3 && R() < gale * .5) w.setTree(k, 0); }
      if (gale > 0 || c.type === 'hail' || c.type === 'monsoon' || c.type === 'heat') for (const q of S.builds) { if (q.done < 1 || hyp(q.x - c.x, q.z - c.z) > c.r) continue; if (q.kind === 'farm') q.ripe = Math.max(0, q.ripe - ({ hail: .03, hurricane: .04, monsoon: .012, heat: .014 }[c.type] || 0) * s); else if (gale > 0 && R() < gale * .03) S.strike(q, .08 + R() * .4 * gale, R() * 6.28); }
      if (c.p * this.strength(c) * (SEVERE[c.type] || 0) > .42) for (const o of S.civs) { if (o.gone || hyp(o.x - c.x, o.z - c.z) > c.r * .8 || c.told?.includes(o.id)) continue; (c.told = c.told || []).push(o.id); const what = nameOf(c).toLowerCase(), text = { blizzard: `A ${what} closes over ${o.name}. Nobody can see their own hands.`, hail: `${nameOf(c)} hammers ${o.name}.`, sand: `A ${what} swallows ${o.name}.`, hurricane: `A ${what} makes landfall at ${o.name}.`, monsoon: `The monsoon breaks over ${o.name}. The fields are lakes.`, storm: `A ${what} rolls over ${o.name}.`, heat: `${nameOf(c)} settles on ${o.name}. The wells run low.` }[c.type]; if (text) { S.note(text, o, o.x, o.z); S.moment('storm', o.x, o.z, 5 + c.p * 3, text); } }
    }
    // everyone out in it feels it
    for (const p of S.people) { const c = p.sea ? null : this.at(p.x, p.z), s = c ? this.strength(c) * c.p : 0; p.wx = c ? c.type : 0; p.wp = s; const h = c && s > .3 && HARM[c.type]; if (!h || s < .55 || p.hid || p.in || p.up) continue; const tough = p.age < 9 || p.age > 60 ? 1.7 : 1; if (R() < .5) { p.hp -= h[0] * 2 * s * s * tough; if (p.hp < .4) p.how = h[1]; } }
  }
  save() { const r = Math.round; return { wind: this.wind, cells: this.cells.map(c => [c.type, r(c.x), r(c.z), r(c.r), r(c.life), r(c.age), r(c.p * 100) / 100]) }; }
  load(d) { this.wind = d.wind; for (const c of d.cells) if (NAME[c[0]]) this.add(c[0], c[1], c[2], c[3], c[4], false, c[6] ?? .5).age = c[5]; }
}
// Getting out of it: people run for the nearest roof and wait, and talk about nothing else.
const RUN = { blizzard: ['Inside! Now!', 'I cannot see the door!', 'Take my hand, follow the wall!'], hail: ['Ow! OW!', 'Cover your head!', 'It is raining stones!'], storm: ['Did you see that one?', 'Away from the trees!', 'That was close.'], sand: ['Cover your mouth!', 'Shut every window!', 'Here it comes!'], monsoon: ['The street is a river!', 'Get the food off the floor!', 'I am wet to the bones.'], hurricane: ['Leave it! Leave it all!', 'Where are the children?', 'Hold on to something!'], heat: ['I need shade.', 'The ground burns.', 'Water. Any water.'], tornado: ['RUN!', 'Get down! Get inside!', 'It is coming this way!'] };
export function sheltering(Sim, Society, DO) {
  DO.shelter = (p, q) => q.at ? 'Waiting out the weather' : 'Running for shelter'; const P = Society.prototype, town = P.town, gait = Sim.prototype.gait, end = P.end;
  P.end = function (p) { p.hid = 0; end.call(this, p); };
  P.town = function (c, F) {
    const S = this.sim, t = S.weather.threat(c.x, c.z); if (t > .42 && !this.danger(c)) { const roofs = S.builds.filter(b => b.civ === c.id && b.done >= 1 && (b.kind === 'house' || b.kind === 'hall' || b.kind === 'shrine')); if (roofs.length) for (const p of F) { if (p.plot ? !['fun', 'chatter', 'homework', 'visitplace', 'drink', 'date', 'pave', 'dig', 'deal', 'perform'].includes(p.plot.k) : !this.free(p)) continue; if (hyp(p.x - c.x, p.z - c.z) > 26 || this.R() > .3 + t * .5) continue; let b = null, bd = 1e9; for (const o of roofs) { const d = hyp(o.x - p.x, o.z - p.z) + (o.id * 7 + p.id * 3) % 5; if (d < bd) { bd = d; b = o; } } if (p.plot) this.end(p); this.begin(p, { k: 'shelter', b: b.id }); p.run = 1; if (this.R() < .2) this.say(p, pickOf(RUN[S.twisters.length ? 'tornado' : S.weather.at(c.x, c.z)?.type] || ['Everyone inside!'], this.R), 4); } if (c.event && t > .55) this.over(c, F); if (t > .55) return; }
    town.call(this, c, F);
  };
  P.on_shelter = function (p, q, c, dt) { const S = this.sim, b = S.builds.find(b => b.id === q.b), t = S.weather.threat(p.x, p.z); if (!b || q.t > 110 || t < .24 && q.t > 4) { return this.end(p); } if (!q.at) { const f = b.face || 0, r = b.kind === 'house' ? .62 : 1.15; if (this.walk(p, b.x + Math.sin(f) * r, b.z + Math.cos(f) * r, 1.35, dt) || p.stuck > 2 || q.lost) { q.at = 1; p.hid = 1; p.run = 0; } return; } p.mv = 0; p.hid = 1; p.anim = 'sit'; };
  Sim.prototype.gait = function (p) { const v = gait.call(this, p); return p.wp > .2 && p.wx !== 'fog' && p.wx !== 'rain' && p.wx !== 'drizzle' ? v * (1 - Math.min(.5, p.wp * .55)) : v; };
}
