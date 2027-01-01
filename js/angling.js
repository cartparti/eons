// Fishing that is worth the wait. Which fish live in which water, how hard they fight, the big old ones with a name, the record book and the fishing day.
import { spare54 } from './cases.js';
import { YEAR, N } from './config.js';
import { mean } from './climate.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0], first = n => String(n || '').split(' ')[0];
// id: name, water (f fresh, s sea, a any), warmth it likes, kg, how common, fight, color, belly, when (n night, r rain, d dusk), shape
export const FISH57 = {
  minnow: ['Minnow', 'f', -9, 26, .02, .08, 9, .05, '#8d9a8b', '#e6e6dc'], perch: ['Perch', 'f', -9, 19, .1, 1.6, 9, .25, '#7f8f3c', '#e8c27a'], trout: ['Trout', 'f', -12, 15, .3, 5, 7, .45, '#a07f4a', '#efd9b0'], carp: ['Carp', 'f', 6, 28, 1, 15, 6, .5, '#9a7a3c', '#e3c98a'],
  pike: ['Pike', 'f', -9, 18, 1, 14, 4, .7, '#5f7448', '#e6e2c0', 'd', 1], eel: ['River eel', 'f', 4, 27, .3, 4, 4, .4, '#4a4636', '#c9bd8f', 'n', 2], salmon: ['Salmon', 'f', -12, 12, 2, 20, 4, .75, '#8a93a0', '#e99a86'], catfish: ['Catfish', 'f', 8, 30, 2, 40, 3, .8, '#5b5348', '#cfc6b2', 'n'],
  grayling: ['Grayling', 'f', -14, 6, .3, 2.4, 6, .35, '#7f8aa0', '#dfe3ea'], tigerfish: ['Tigerfish', 'f', 18, 34, 1, 12, 3, .85, '#b0aa84', '#e88a3c'], arowana: ['Dragonfish', 'f', 21, 34, .8, 5, 1.5, .7, '#c99a3a', '#f0d78a', '', 1], sturgeon: ['Sturgeon', 'f', -6, 15, 10, 140, 1, .95, '#5d6166', '#c9cbc8', '', 1],
  herring: ['Herring', 's', -14, 18, .1, .6, 9, .1, '#5f7f9a', '#eef2f4'], mackerel: ['Mackerel', 's', -4, 24, .3, 2.4, 8, .35, '#2f6f7f', '#e9eef0'], cod: ['Cod', 's', -14, 12, 1, 25, 6, .5, '#8a7a50', '#e9e2cc'], flounder: ['Flounder', 's', -6, 22, .3, 5, 5, .25, '#7d6a4a', '#f0eadc', '', 3], bass: ['Sea bass', 's', 4, 26, .6, 8, 6, .55, '#7c8a92', '#eef0ee', 'd'], snapper: ['Red snapper', 's', 18, 34, .8, 9, 6, .5, '#c4483c', '#f3b9a4'],
  parrot: ['Parrotfish', 's', 21, 34, .6, 6, 5, .35, '#2fa59a', '#ef86a0'], grouper: ['Grouper', 's', 17, 34, 3, 60, 3, .75, '#7a5a42', '#d9b893'], barracuda: ['Barracuda', 's', 17, 34, 2, 24, 3, .8, '#8494a2', '#f2f4f4', '', 1], tuna: ['Bluefin tuna', 's', 4, 30, 20, 260, 1.4, 1, '#27486e', '#dfe6ea'], halibut: ['Halibut', 's', -14, 9, 6, 120, 2, .85, '#5e5a45', '#f1ecdc', '', 3],
  sailfish: ['Sailfish', 's', 20, 34, 15, 90, 1, 1, '#2b4f9a', '#dce6f2', '', 1], oarfish: ['Oarfish', 's', -9, 34, 15, 110, .35, .8, '#b9c6d2', '#d9564a', 'n', 2], lantern: ['Lanternfish', 's', -9, 34, .05, .4, 2, .15, '#30364a', '#8fe0d8', 'n'],
};
const OLD = { f: [['Old Grandfather', 'catfish'], ['The Gray Lady', 'sturgeon'], ['Whistling Tom', 'pike']], s: [['The Widowmaker', 'tuna'], ['Father Halibut', 'halibut'], ['The Blue Ghost', 'sailfish']] }, ROD = ['a bone hook and a sinew line', 'a hand-carved rod', 'an ash rod', 'a long ash rod', 'a split-cane rod', 'a split-cane rod with a reel', 'a steel reel and a good line', 'a carbon rod'];
const kgs = v => v < 1 ? `${Math.max(10, Math.round(v * 1000 / 10) * 10)} g` : `${v < 10 ? Math.round(v * 10) / 10 : Math.round(v)} kg`; export const weigh57 = kgs;

export function angling(Sim, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, old = { second: S0.second, save: S0.save, load: Sim.load, town: P.town, deed: S0.deed };
  const salt = (w, x, z) => { const k = clamp(z | 0, 0, N - 1) * (N + 1) + clamp(x | 0, 0, N - 1); return w.wl[k] < -50; }, wet = (w, x, z) => w.wd[w.tile(x, z)] > .2, cell = (x, z) => (z >> 3) * 100 + (x >> 3);
  Object.assign(S0, {
    rod57(p) { return ROD[clamp(Math.floor(this.civ(p.civ)?.age || 0), 0, 7)]; },
    skill57(p) { const f = p.me.fish57; return clamp((f?.n || 0) / 45 + (p.me.craft === 'fisher' ? .35 : 0), 0, 1); },
    // too many lines in one place, and it goes quiet for a while
    quiet57(x, z) { const q = this.fished57?.[cell(x, z)]; return q ? Math.max(0, q[0] - (this.t - q[1]) / 45) : 0; },
    oldOnes57() { return this.old57 || (this.old57 = { got: [] }); },
    // what lives here, right now, with how likely it is
    shoal57(x, z) {
      const w = this.world, s = salt(w, x, z), k = w.tile(x, z), T = mean(w.temp[k]), sun = Math.sin((this.t / 150 + .12) % 1 * 6.283), dusk = Math.abs(sun) < .3, night = sun < -.15, rain = this.weather.wetAt(x, z), L = []; for (const id in FISH57) { const f = FISH57[id]; if (f[1] !== (s ? 's' : 'f') || T < (f[2] < -8 ? -99 : f[2]) || T > (f[3] > 33 ? 99 : f[3])) continue; const h = f[9]; L.push([id, f[6] * (h === 'n' ? night ? 2.4 : .15 : h === 'd' ? dusk ? 2.2 : .8 : 1) * (rain && f[7] > .5 ? 1.35 : 1)]); } if (!L.length) L.push([s ? 'herring' : 'minnow', 1]); return L;
    },
    hook57(p, x, z, far = .5) {
      const R = this.rand, L = this.shoal57(x, z), k = this.skill57(p), B = L.map(([id, v]) => [id, v * (FISH57[id][7] > .6 ? .5 + far * .9 + k * .8 : 1)]), t = B.reduce((a, q) => a + q[1], 0); let u = R() * t, id = B[0][0]; for (const q of B) if ((u -= q[1]) <= 0) { id = q[0]; break; } const s = salt(this.world, x, z), O = this.oldOnes57(), leg = p.id === this.me && R() < .012 + k * .02 + far * .01 && OLD[s ? 's' : 'f'].find(q => !O.got.some(g => g[0] === q[0]) && L.some(l => l[0] === q[1]));
      const g = FISH57[leg ? leg[1] : id]; return { id: leg ? leg[1] : id, kg: leg ? g[5] * (1.15 + R() * .2) : g[4] + (g[5] - g[4]) * Math.pow(R(), 3.1 - k * .8 - far * .5), name: leg?.[0] || '' };
    },
    // the book: what somebody has caught, and who holds the record in the whole world
    book57(p, f, x, z) {
      const B = p.me.fish57 || (p.me.fish57 = { n: 0, L: {} }), W = this.rec57 || (this.rec57 = {}), kg = Math.round(f.kg * 1000) / 1000, e = B.L[f.id], r = W[f.id], out = { nw: !e, pb: e && kg > e[1], rec: !r || kg > r.kg, was: r }; B.n++; B.L[f.id] = [(e?.[0] || 0) + 1, Math.max(kg, e?.[1] || 0)]; if (out.rec) W[f.id] = { kg, i: p.id, n: p.name, c: this.civ(p.civ)?.name || '', y: this.year };
      const C = this.fished57 || (this.fished57 = {}), c = cell(x, z); C[c] = [this.quiet57(x, z) + 1, Math.round(this.t)]; if (out.rec && r && kg > 3 && kg > r.kg * 1.05) { this.jot?.(`${p.name} lands a ${FISH57[f.id][0].toLowerCase()} of ${kgs(kg)}. Nobody has ever seen a bigger one.`, p.civ, p); this.lives.log(p, `Caught the biggest ${FISH57[f.id][0].toLowerCase()} anybody has seen, ${kgs(kg)}`); }
      const h = this.civs.find(c => c.fest57 && !c.fest57.done && hyp(c.x - p.x, c.z - p.z) < 30), q = h && this.civ(p.civ) && !this.war.hostile(h.id, p.civ) && h.fest57; if (q) { const b = q.E[p.id]; if (!b || kg > b[1]) { q.E[p.id] = [p.name, kg, f.id]; out.day = Object.values(q.E).filter(e => e[1] > kg).length + 1; } } return out;
    },
    // a fisher of the town takes something out of the water
    landed57(p) { const x = p.x + Math.sin(p.dir) * 1.1, z = p.z + Math.cos(p.dir) * 1.1; if (!wet(this.world, x, z)) return; const f = this.hook57(p, x, z, .4), o = this.book57(p, f, x, z), n = FISH57[f.id][0].toLowerCase(); if (f.kg > 8 || o.rec && f.kg > 3) this.lives.say(p, pickOf([`A ${n}! ${kgs(f.kg)}, I swear it!`, 'Somebody help me lift this!', `Look at this ${n}! LOOK AT IT!`], this.rand), 4); },
    // ---- you, a rod, and the water
    line57(p, tile) {
      const w = this.world, x = tile % N + .5, z = (tile / N | 0) + .5; if (p.sick && p.hp < .3) return 'You are too weak to hold a rod.'; const r = this.busy7(p, 'Fishing', 'fish', 1e9, () => {}); const D = p.plot?.do; if (!D) return r || 'Not now.'; p.dir = Math.atan2(x - p.x, z - p.z); D.f57 = { st: 'aim', t: 0, k: tile }; D.tick = (p, dt) => this.tick57(p, D.f57, dt); return '';
    },
    at57(p) { const D = p?.plot?.k === 'self' && p.plot.do; return D && D.f57 || null; },
    cast57(p, q) {
      const F = this.at57(p), w = this.world, R = this.rand; if (!F || F.st !== 'aim') return; const s = Math.sin(p.dir), c = Math.cos(p.dir), want = .7 + q * (1.7 + Math.min(7, this.civ(p.civ)?.age || 0) * .14); let d = 0; for (let e = .4; e <= want; e += .1) if (wet(w, p.x + s * e, p.z + c * e)) d = e; if (!d) { const x = F.k % N + .5, z = (F.k / N | 0) + .5; F.x = x; F.z = z; d = hyp(x - p.x, z - p.z); } else { F.x = p.x + s * d; F.z = p.z + c * d; }
      F.far = clamp((d - .7) / 2, 0, 1); F.st = 'wait'; F.t = 0; F.bob = 0; const Q = this.quiet57(F.x, F.z), G = this.weather.wetAt(p.x, p.z) ? .75 : 1; F.at = (2.6 + R() * 6.5) * G * (1 + Q * .22) * (1.15 - this.skill57(p) * .3); F.nib = R() < .6 ? F.at * (.35 + R() * .4) : 0; F.quiet = Q > 5; p.act = { k: 'throw', t: this.t }; this.fx.push({ kind: 'splash', x: F.x, z: F.z });
    },
    // the one moment that counts
    strike57(p) { const F = this.at57(p); if (!F) return ''; if (F.st === 'wait') { F.st = 'aim'; F.t = 0; F.why = F.bob ? 'Too early. It was only tasting.' : 'You pull the line in.'; return F.why; } if (F.st !== 'bite') return ''; const f = F.f = this.hook57(p, F.x, F.z, F.far), g = FISH57[f.id], big = clamp(Math.log10(f.kg * 10 + 1) / 3.2, .05, 1); F.pow = clamp(g[7] * .55 + big * .6 + (f.name ? .12 : 0) - this.skill57(p) * .14 - Math.min(7, this.civ(p.civ)?.age || 0) * .012 - ((p.me.ab?.[0] ?? .5) - .5) * .12, .04, 1); F.st = 'reel'; F.t = 0; F.ten = .4; F.len = 1; F.wind = 1; F.run = 0; F.rt = .8; F.hold = 0; F.over = F.slack = 0; return ''; },
    tick57(p, F, dt) {
      const R = this.rand, D = p.plot.do; F.t += dt; p.anim = 'fish'; p.mv = 0; if (F.st === 'aim' || F.st === 'got' || F.st === 'gone') return; if (F.x !== undefined) p.dir = Math.atan2(F.x - p.x, F.z - p.z);
      if (F.st === 'wait') { F.bob = F.nib && F.t > F.nib && F.t < F.nib + .7 ? 1 : 0; if (F.bob && !F.nbd) { F.nbd = 1; F.cue = 'nib'; } if (F.t > F.at) { F.st = 'bite'; F.t = 0; F.cue = 'bite'; this.fx.push({ kind: 'splash', x: F.x, z: F.z }); } return; }
      if (F.st === 'bite') { if (F.t > 1.15 + this.skill57(p) * .35) { F.st = 'gone'; F.why = pickOf(['It took the bait and left.', 'Too slow. It is laughing down there.', 'Gone, and the bait with it.'], R); F.t = 0; F.cue = 'gone'; } return; }
      // it runs, it rests, it runs again, a little weaker every time
      if ((F.rt -= dt) <= 0) { F.run = F.run ? 0 : 1; F.rt = F.run ? .6 + R() * 1.3 * (.4 + F.pow) : .7 + R() * 1.3; if (F.run) { F.cue = 'run'; if (R() < .5) this.fx.push({ kind: 'splash', x: F.x + R() * .4 - .2, z: F.z + R() * .4 - .2 }); } } F.wind = Math.max(.25, F.wind - dt * (.02 + (F.hold ? .03 : 0))); const pull = F.run * F.pow * F.wind; F.ten += dt * (F.hold ? .33 + pull * 1.02 : pull * .3 - .6); F.ten = clamp(F.ten, 0, 1.04); F.len += dt * (F.hold ? -(.2 - pull * .13) / (.6 + F.pow * .9) : pull * .1); F.len = clamp(F.len, 0, 1.15);
      const s = Math.sin(p.dir), c = Math.cos(p.dir), d = .45 + ((F.d0 || (F.d0 = hyp(F.x - p.x, F.z - p.z))) - .45) * Math.min(1, F.len), sw = Math.sin(F.t * 2.3) * .22 * F.pow; F.fx = p.x + s * d + c * sw; F.fz = p.z + c * d - s * sw; if (F.ten >= 1) { if ((F.over += dt) > .3) { F.st = 'gone'; F.t = 0; F.why = `The line snaps. ${F.f.kg > FISH57[F.f.id][5] * .5 || F.f.name ? 'Whatever that was, it was enormous.' : 'So close.'}`; F.cue = 'snap'; this.lives.say(p, pickOf(['No! NO!', 'It was this big. I swear.', 'Curse that line.'], R), 4); return; } } else F.over = 0;
      if (F.ten <= .015) { if ((F.slack += dt) > 1.5) { F.st = 'gone'; F.t = 0; F.why = 'The line went slack, and it shook the hook loose.'; F.cue = 'gone'; return; } } else F.slack = 0; if (F.len <= 0) this.land57(p, F);
    },
    land57(p, F) {
      const f = F.f, g = FISH57[f.id], R = this.rand, L = this.lives, o = F.o = this.book57(p, f, F.x, F.z); F.st = 'got'; F.t = 0; F.cue = 'got'; this.fx.push({ kind: 'splash', x: p.x + Math.sin(p.dir) * .5, z: p.z + Math.cos(p.dir) * .5 }); L.feel(p, f.name ? `I caught ${f.name}` : f.kg > 8 ? 'What a fish!' : 'Supper, and a quiet hour', f.name ? .6 : .1);
      if (f.name) { this.oldOnes57().got.push([f.name, p.id, p.name, this.year, Math.round(f.kg)]); L.log(p, `Caught ${f.name}, the ${g[0].toLowerCase()} nobody could catch, ${kgs(f.kg)}`); this.note(`${p.name} has caught ${f.name}, a ${g[0].toLowerCase()} of ${kgs(f.kg)}. People had told stories about that fish since they were children.`, this.civ(p.civ), p.x, p.z); if (p.me.fa || this.fame8) { this.fame8?.(p); const a = p.me.fa || (p.me.fa = { v: 0, b: 0, l: 0, y: this.year }); a.v = Math.round((a.v + .8) * 100) / 100; this.fm8 = null; } this.react?.(p.x, p.z, 8, ['cheer', 'clap', 'jump'], 4, [`It is ${f.name}!`, 'I do not believe it!', 'My father tried for years!'], .8); } else if (f.kg > 10) this.react?.(p.x, p.z, 5, ['clap', 'point'], 3, ['Look at the size of that!', 'Did you see that fish?'], .5);
    },
    // into the bag, or back into the water
    keep57(p, yes) {
      const F = this.at57(p), c = this.civ(p.civ); if (!F || F.st !== 'got' || F.kept) return ''; F.kept = 1; const f = F.f, g = FISH57[f.id], v = Math.round((1 + Math.pow(f.kg, .62) * (1 + g[7])) * (f.name ? 5 : 1) * 10) / 10; if (!yes) { this.lives.feel(p, 'I let it go, and it looked at me', .1); const q = this.fished57?.[cell(F.x, F.z)]; if (q) q[0] = Math.max(0, q[0] - 1); this.fx.push({ kind: 'splash', x: F.x, z: F.z }); return `The ${g[0].toLowerCase()} is gone with one flick of its tail.`; }
      const n = clamp(Math.round(f.kg / 2), 1, 6), ok = this.putIn(p, { t: 'food', n: f.name ? `Fresh ${f.name} steak` : `Fresh ${g[0].toLowerCase()}`, v: Math.round(v / n * 10) / 10, heal: .14, raw: 1, fs: 1, col: g[8] }, n); if (c) this.gain ? this.gain(c, 'fish', Math.min(10, .5 + f.kg * .25)) : c.food += 1; return ok ? '' : 'Your bag is full, so the town gets it.';
    },
    stop57(p) { if (this.at57(p)) { p.plot.do = null; p.anim = null; } },
    deed(p, k, v) { if (k === 'fish' && p.id === this.me && !this.auto) return this.line57(p, v); return old.deed.call(this, p, k, v); },
    second() {
      const r = old.second.call(this); for (const c of this.civs) { const f = c.fest57; if (!f || f.done) continue; if (c.gone || this.society.danger(c)) { c.fest57 = null; c.fd57 = this.year; continue; } if (this.t < f.end) continue; f.done = 1; c.fd57 = this.year; const L = Object.entries(f.E).sort((a, b) => b[1][1] - a[1][1]), w = L[0] && this.byId.get(+L[0][0]); f.L = L.slice(0, 5).map(q => q[1]); delete f.E; if (!w) { this.jot?.(`Nobody caught anything on the fishing day of ${c.name}.`, c.id, c); continue; }
        const e = L[0][1], g = 12 + Math.floor(c.age) * 4; w.me.gold = (w.me.gold || 0) + g; if (w.id === this.me) { this.fx.push({ kind: 'earn', v: g }); this.tellYou?.(w, `You win the fishing day of ${c.name} with a ${FISH57[e[2]][0].toLowerCase()} of ${kgs(e[1])}, and ${g} gold.`); } else { const m = f.L.findIndex(q => this.me && q[0] === this.byId.get(this.me)?.name); if (m > 0) this.tellYou?.(this.byId.get(this.me), `${w.name} wins the fishing day. You come in number ${m + 1}.`); } this.lives.log(w, `Won the fishing day of ${c.name} with a ${FISH57[e[2]][0].toLowerCase()} of ${kgs(e[1])}`); this.lives.feel(w, 'Mine was the biggest', .35); this.note(`${w.name} wins the fishing day of ${c.name} with a ${FISH57[e[2]][0].toLowerCase()} of ${kgs(e[1])}.`, c, w.x, w.z); this.moment('fishday', w.x, w.z, 6, `${w.name} wins the fishing day`, w.id); this.react?.(w.x, w.z, 9, ['cheer', 'clap'], 4, ['What a fish!', 'Same place next time!'], .7); } return r;
    },
    save() { const d = old.save.call(this); if (this.rec57) d.rec57 = this.rec57; if (this.old57?.got.length) d.old57 = this.old57; return d; },
  });
  Sim.load = d => { const s = old.load.call(Sim, d); if (d.rec57) s.rec57 = d.rec57; if (d.old57) s.old57 = d.old57; return s; };
  // once every few years the whole town goes down to the water
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R; if (c.trek || c.gone || F.length < 12 || this.night || this.danger(c)) return; const f = c.fest57; if (f && !f.done) { if (S.t < f.end - 25 && F.filter(p => p.plot?.k === 'fish').length < Math.min(9, F.length / 4)) { const L = F.filter(p => p.age > 8 && p.age < 75 && !p.guard && spare54(this, p) && hyp(p.x - c.x, p.z - c.z) < 20); if (L.length) { const p = pickOf(L, R); if (p.plot) this.end(p); p.job = 'idle'; this.goFish(p, c); } } return; }
    if (R() > .006 || c.age < 1 || c.event || c.food < F.length * .4 || S.year - (c.fd57 ?? S.year - 3) < 3 || S.weather.cold?.(S.world.tile(c.x, c.z)) || S.sky9?.(c)) return; const B = this.bank(c); if (B.length < 4) return; c.fest57 = { t: Math.round(S.t), end: Math.round(S.t + 75), E: {}, y: S.year }; S.note(`Fishing day in ${c.name}! The biggest fish before evening wins.`, c, B[0][1], B[0][2]); S.moment('fishday', B[0][1], B[0][2], 6, `Fishing day in ${c.name}`); const m = S.byId.get(S.me); if (m && hyp(m.x - c.x, m.z - c.z) < 34 && !S.war.hostile(c.id, m.civ)) S.tellYou?.(m, `Fishing day in ${c.name}! Go to the water and catch the biggest fish you can.`);
  };
}
