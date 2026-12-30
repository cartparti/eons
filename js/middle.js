// The Games ground. No single town owns it: it lies in the middle of the world, where the road is fair for everyone. Friendly peoples
// each send a few builders, who raise a great arena together, and every eight years their best athletes meet there.
import { YEAR, N } from './config.js';
import { SIZE } from './ground.js';
import { YEARS9, PLACE, ready9 } from './games.js';
import { WHY } from './society.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0], r2 = v => Math.round(v * 100) / 100;
export const OLY = -9, WIDE = 1.65;
const NAMES = ['Concord Field', 'Crown Meadow', 'Truce Hill', 'Old Oak Field', 'Summer Field', 'Seven Roads', 'Laurel Field', 'Fair Meadow'];
export function commons(Sim, War, Society, Lives, DO) {
  const S0 = Sim.prototype, W = War.prototype, P = Society.prototype, old = { civ: S0.civ, between: W.between, call: S0.callGames, play: S0.playGames, field: S0.fieldOf, end: S0.endGames, act: P.act, arrive: P.arrive, pend: P.end, doing: P.doing, save: S0.save, load: Sim.load, journey: P.journey };
  WHY.raise = 'to help build the Games ground'; const FREE = { a: OLY, b: OLY, s: 'peace', since: 0, dead: [0, 0], cool: 0, tribute: 0, until: 0 };
  Object.assign(W, { between(a, b) { return a?.id === OLY || b?.id === OLY ? { ...FREE, v: .3 } : old.between.call(this, a, b); } });
  Object.assign(S0, {
    // the ground answers like a town with nobody living in it, dressed the way the people who chose it dress their own
    civ(id) { if (id !== OLY) return old.civ.call(this, id); const o = this.olym; if (!o) return undefined; if (!o.c || o.c.x !== o.x) { const f = old.civ.call(this, o.f) || this.civs[0]; if (!f) return undefined; o.c = Object.assign(Object.create(f), { id: OLY, name: o.name, x: o.x, z: o.z, pop: 0, gone: false, ghost: 0, trek: null, event: null, food: 60, wood: 60, stone: 60, gold: 0, know: 0, statues: [], walls: [0, 0], breach: [], port: null, revolt: null, holy: null, gov: null, race: null, bug: null, shut: 0, heldG: 0 }); } return o.c; },
    // the largest circle of towns that can all stand each other and can walk to the same place
    circle9() { const w = this.world, reg = c => w.region[w.tile(c.x, c.z)], T = this.towns().filter(c => !c.trek && c.age > 0 && c.pop > 11 && !this.society.danger(c)); let B = []; for (const a of T) { const L = [a]; for (const o of T.filter(o => o !== a && reg(o) === reg(a)).sort((x, y) => this.war.between(a, y).v - this.war.between(a, x).v)) if (L.every(q => this.onTerms(q, o))) L.push(o); if (L.length > B.length) B = L; } return B; },
    // open, level, dry land, far from every wall and about equally far from everyone
    midst9(T) {
      const w = this.world, reg = w.region[w.tile(T[0].x, T[0].z)], C = []; for (let x = 14; x < N - 14; x += 5) for (let z = 14; z < N - 14; z += 5) { const k = w.tile(x, z); if (w.region[k] !== reg || w.wd[k] > .02 || w.th[k] < .3 || w.ts[k] > .9) continue; const D = T.map(c => hyp(c.x - x, c.z - z)); if (this.civs.some(c => !c.gone && hyp(c.x - x, c.z - z) < 24)) continue; C.push([Math.max(...D) + D.reduce((a, b) => a + b, 0) / D.length * .7, x, z]); } C.sort((a, b) => a[0] - b[0]); let b = null, bs = 1e9;
      for (const [d, x, z] of C.slice(0, 260)) { if (d > bs) break; let ok = 1, lo = 1e9, hi = -1e9, tr = 0; w.each(x, z, 7, (i, j, k) => { if (w.wd[k] > .03 || w.at[k] || w.cover[k] || w.region[k] !== reg) ok = 0; const h = w.th[k]; if (h < lo) lo = h; if (h > hi) hi = h; if (w.tree[k] > .3) tr++; }); if (!ok) continue; const v = d + (hi - lo) * 14 + tr * .08; if (v < bs) { bs = v; b = [x, z]; } } return b;
    },
    found9() {
      const T = this.circle9(); if (T.length < 2) return null; const at = this.midst9(T); if (!at) return null; const R = this.rand, f = T.sort((a, b) => b.age - a.age || b.pop - a.pop)[0], used = new Set(this.civs.map(c => c.name)), o = this.olym = { x: at[0] + .5, z: at[1] + .5, f: f.id, name: pickOf(NAMES.filter(n => !used.has(n)), R), y: this.year }, c = this.civ(OLY);
      const was = SIZE.arena; SIZE.arena = WIDE; try { const face = Math.PI, b = this.place(c, 'arena', at[0], at[1], 0, face, o.x, o.z); b.sz = WIDE; b.trade = 1; o.b = b.id; } finally { SIZE.arena = was; } this.note(`${T.slice(0, 3).map(c => c.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}${T.length > 3 ? ' and others' : ''} choose a place in the middle of the world for their Games. They call it ${o.name}, and each will send builders.`, c, o.x, o.z, 'peace'); this.moment('games', o.x, o.z, 8, `The peoples choose ${o.name}`); return o;
    },
    // every friendly town sends two or three pairs of hands
    crew9() {
      const o = this.olym, so = this.society, R = this.rand, c = this.civ(OLY), S = [], sent = o.sent || (o.sent = {}); for (const t of this.circle9()) { if (sent[t.id] > this.t || t.food < t.pop * .15) continue; const L = this.folk(t).filter(p => p.age > 17 && p.age < 52 && ready9(so, p) && !p.army && !p.sick && !p.me.due && !p.me.lost && p.id !== this.me && p.id !== t.gov?.id && p.job !== 'event' && !p.in && hyp(p.x - t.x, p.z - t.z) < 24).sort((a, b) => (b.me.craft === 'builder' ? 1 : 0) - (a.me.craft === 'builder' ? 1 : 0) || a.age - b.age).slice(0, t.pop > 40 ? 4 : t.pop > 24 ? 3 : 2); if (!L.length) continue; sent[t.id] = Math.round(this.t + 600); L.forEach((p, i) => { p.carry = null; if (p.plot) so.end(p); so.begin(p, { k: 'travel', to: OLY, why: 'raise', s: 'out', lead: i ? L[0].id : 0, i }); this.lives.log(p, `Went to help build ${o.name}`); this.lives.feel(p, 'We are building something for the whole world', .15); }); S.push(t.name); so.say(L[0], pickOf(['Bring the good hammer.', 'We build it together. With THEM. Imagine that.', 'My father would never have believed this.'], R), 5); } if (S.length) this.jot(`Builders from ${S.join(', ').replace(/, ([^,]*)$/, ' and $1')} set out for ${o.name}.`, OLY, c); return S.length;
    },
    siteOf9() { const o = this.olym; if (!o) return null; const L = this.builds.filter(b => b.civ === OLY); return L.find(b => b.kind === 'arena' && b.done < 1) || L.find(b => b.done < 1) || null; },
    // guest houses go up around the arena once it stands
    lodges9() { const o = this.olym, c = this.civ(OLY), w = this.world; if (o.lodge) return; o.lodge = 1; for (let i = 0, n = 0; i < 40 && n < 5; i++) { const a = .5 + i * 2.4, r = 7.4 + (i % 4) * .8, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r, k = w.tile(x, z); let ok = w.ts[k] < 1; w.each(x, z, 1.6, (a, b, k) => { if (w.at[k] || w.wd[k] > .03 || w.cover[k]) ok = false; }); if (!ok) continue; this.place(c, 'house', x | 0, z | 0, 0, Math.atan2(o.x - x, o.z - z), x, z); n++; } },
    ground9() {
      let o = this.olym; if (o && !this.builds.some(b => b.id === o.b)) { this.olym = o = null; } if (!o) { this.found9(); return false; } const a = this.builds.find(b => b.id === o.b); if (a.done >= 1) return true; this.crew9(); return false;
    },
    // the call goes out from the ground. Where fewer than two peoples get along, a town holds its own small Games instead
    callGames(open) {
      const T = this.circle9(); if (T.length < 2) return old.call.call(this, open); if (!this.ground9()) return null; const c = this.civ(OLY), o = this.olym, R = this.rand, b = this.builds.find(b => b.id === o.b), w = this.world, G = T.filter(t => w.region[w.tile(t.x, t.z)] === w.region[w.tile(o.x, o.z)] || true); const g = { id: this.next++, y: 0, host: OLY, b: b.id, x: b.x, z: b.z, face: b.face || 0, sz: b.sz || 1, open: r2(open), st: 'call', T: G.slice(0, 9).map(t => ({ c: t.id, go: r2(open - 215 - hyp(t.x - o.x, t.z - o.z) * 1.45), sent: 0, ids: [] })), ev: [], res: [], med: {} };
      const F = ['run', 'jump', 'disc', 'spear'], B = ['wrestle', 'box', 'lift']; for (const l of [F, B]) for (let i = l.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } g.ev = [0, 1, 2].map(i => [F[i], B[i]]); this.games9.push(g); const out = this.towns().filter(t => !G.includes(t)); this.note(`The next Games will be held at ${o.name}. ${G.length} peoples are invited.${out.length ? ` ${out.map(t => t.name).slice(0, 2).join(' and ')} will not come. There is too much bad blood.` : ''}`, c, o.x, o.z, 'peace'); return g;
    },
    fieldOf(g) { return old.field.call(this, g).filter(p => !p.plot.fan); },
    playGames(dt) {
      const L = this.games9 || (this.games9 = []); old.play.call(this, dt); const o = this.olym; if ((this.m9 = (this.m9 || 0) + dt) < 1) return; this.m9 = 0;
      // while the ground is not ready, look again soon instead of in years
      if (!L.length && this.nextG > this.t + 30 && (!o || this.siteOf9()?.kind === 'arena') && this.nextG - this.t <= YEAR + 1) this.nextG = this.t + 25;
      for (const g of L) if (g.host === OLY && g.st === 'call') for (const T of g.T) if (T.sent && !T.fans && !T.off) { T.fans = 1; const t = this.civ(T.c), l = this.byId.get(T.ids[0]); if (!t || !l || l.plot?.why !== 'sport') continue; const so = this.society, F = t.food < t.pop * .3 || t.eco?.st === 'bust' ? [] : this.folk(t).filter(p => p.age > 14 && p.age < 66 && ready9(so, p) && !p.army && !p.sick && !p.me.due && p.id !== this.me && p.id !== t.gov?.id && !p.in && hyp(p.x - t.x, p.z - t.z) < 24 && !this.lives.kidsOf(p).some(k => k.age < 6)).sort((a, b) => (b.me.ties[l.id] || 0) - (a.me.ties[l.id] || 0) + (is(b, 'cheerful') || is(b, 'curious') ? .2 : 0)).slice(0, clamp(Math.round(t.pop / 12), 1, 5)); F.forEach((p, i) => { p.carry = null; if (p.plot) so.end(p); so.begin(p, { k: 'travel', to: OLY, why: 'sport', fan: 1, s: 'out', lead: l.id, i: T.ids.length + i, g: g.id }); }); }
    },
    save() { const d = old.save.call(this); if (this.olym) { const { c, fz, sz8, ...o } = this.olym; d.olym = o; } d.mid9 = 1; return d; },
  });
  Sim.load = d => {
    // the ground has to be there before the buildings that stand on it
    const pre = d.olym ? { ...d.olym } : null, get = S0.civ; let s; if (pre) S0.civ = function (id) { if (id === OLY && !this.olym) this.olym = { ...pre }; return get.call(this, id); }; try { s = old.load.call(Sim, d); } finally { S0.civ = get; } s.olym = pre ? { ...pre, sent: {} } : null;
    if (!d.mid9) { s.games9 = []; if (s.hall9?.length) { const h = s.hall9.at(-1); s.nextG = Math.max(s.t + 60, s.t + (YEARS9 - 4 - (s.year - h.y)) * YEAR); } else s.nextG = Math.max(s.t + 40, 200); } return s;
  };
  const taken = (S, g) => { const u = new Set(); for (const p of S.people) if (p.plot?.f9?.g === g) u.add(p.plot.f9.seat); else if (p.plot?.k === 'fans9' && p.plot.g === g) u.add(p.plot.seat); return u; };
  P.act = function (p, dt) {
    const S = this.sim, q = p.plot; if (q?.k !== 'travel' || q.to !== OLY || q.s !== 'stay') return old.act.call(this, p, dt); const c = S.civ(p.civ);
    if (q.why === 'raise') {
      const b = S.siteOf9(); q.t += dt; p.mover = 1; p.job = 'plot'; if (!b || !S.olym || (q.w9 = (q.w9 || 0) + dt) > 900) { const a = S.olym && S.builds.find(b => b.id === S.olym.b); if (a?.done >= 1 && !S.olym.lodge) { S.lodges9(); if (S.siteOf9()) return; } q.s = 'back'; q.way = null; p.anim = null; return; } if (q.on !== b.id || q.t > (q.mvT || 0)) { q.on = b.id; q.mvT = q.t + 9 + this.R() * 9; const a = this.R() * 6.283, r = b.kind === 'arena' ? 2.75 * (b.sz || 1) : .95; q.tx = b.x + Math.sin(a) * r; q.tz = b.z + Math.cos(a) * r; q.near = 0; }
      if (!q.near) { if (this.walk(p, q.tx, q.tz, .95, dt) || p.stuck > 2) q.near = 1; q.lost = 0; return; } p.mv = 0; p.dir = Math.atan2(b.x - p.x, b.z - p.z); p.anim = ['hammer', 'wood', 'hammer', 'dig'][(p.id + (q.mvT | 0)) % 4]; if (this.R() < dt * .5) S.fx.push({ kind: 'dirt', x: p.x + Math.sin(p.dir) * .3, z: p.z + Math.cos(p.dir) * .3, stone: 1 }); const was = b.done; b.done = Math.min(1, b.done + dt * (b.kind === 'arena' ? .00095 : .006)); if ((was * 12 | 0) !== (b.done * 12 | 0)) S.buildV++;
      if (was < 1 && b.done >= 1) { b.age = Math.max(b.age, S.civ(OLY).age || 0); S.grade(b); S.buildV++; if (b.kind === 'arena') { const o = S.olym; o.done = S.year; S.nextG = S.t + YEAR * .6; S.note(`The great arena of ${o.name} is finished. Hands from many towns laid its stones.`, S.civ(OLY), o.x, o.z, 'peace'); S.moment('games', o.x, o.z, 9, `The arena of ${o.name} is finished`); const M = S.people.filter(p => p.plot?.why === 'raise'); for (const m of M) { m.act = { k: 'cheer', t: S.t + this.R() * .5 }; S.lives.feel(m, 'We built it. All of us, together', .4); S.lives.log(m, `Helped build the great arena of ${o.name}`); } const C = [...new Set(M.map(m => m.civ))].map(i => S.civ(i)).filter(Boolean); for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const r = S.war.between(C[i], C[j]); r.v = clamp(r.v + .1, -1, 1); } } } else if (this.R() < dt * .012) this.say(p, pickOf(['A bit to the left!', 'Where I come from we do this differently.', 'Pass me that stone, friend.', 'Your people sing while they work? I like that.', 'This will still stand when we are gone.'], this.R), 4); return;
    }
    const g = q.fan && S.gameBy(q.g); if (g && g.st !== 'over' && g.st !== 'call') { q.stay = Math.max(q.stay || 0, 20); q.t += dt; p.mover = 1; p.job = 'plot'; if (!q.f9) { const u = taken(S, g.id); let s = 0; for (let n = 0; n < 40; n++) { s = this.R() * PLACE.seats * 4 | 0; if (!u.has(s)) break; } q.f9 = { g: g.id, seat: s, t: 0 }; } q.f9.t = Math.min(390, q.f9.t + dt); this.on_fans9(p, q.f9, c, dt); return; }
    if (q.f9) { p.up = 0; q.f9 = null; } return old.act.call(this, p, dt);
  };
  P.arrive = function (p, q, c, to) { if (q.why !== 'raise') return old.arrive.call(this, p, q, c, to); this.sim.jot(`Builders from ${c.name} reach ${to.name}.`, c.id, p); };
  P.doing = function (p) { const q = p.plot, S = this.sim; if (q?.k === 'travel' && q.to === OLY && q.s === 'stay' && S.olym) return q.why === 'raise' ? `Building ${S.siteOf9()?.kind === 'house' ? 'guest houses' : 'the great arena'} at ${S.olym.name}` : q.fan ? S.gameBy(q.g)?.st === 'call' ? 'Waiting for the Games to begin' : 'Watching the Games' : old.doing.call(this, p); return old.doing.call(this, p); };
}
