// Nobody marches out in shining steel because the calendar says so. Every spear, helmet and shield was made by someone, bought from
// someone, or taken off someone who does not need it any more. What a soldier holds and wears is what decides the fight.
import { ARMS, GRADE } from './forge.js';
import { klass, label } from './pack.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v, low = t => t[0].toLowerCase() + t.slice(1);
const FAR = new Set(['bow', 'gun', 'pistol']), SLOTS = ['body', 'head', 'shield'];
// what each kind of weapon does to a body, how far it reaches, how quick it is
export const CLASS = { knife: [.82, 'Short', 'Fast'], club: [.84, 'Medium', 'Medium'], axe: [1.1, 'Medium', 'Slow'], spear: [1, 'Long', 'Medium'], sword: [1.06, 'Medium', 'Fast'], bow: [.95, 'Shoots far', 'Slow'], gun: [1.02, 'Shoots very far', 'Medium'], pistol: [.8, 'Shoots', 'Fast'] };
const HEFT = { body: [.01, .02, .05, .06, .08, .05, .05, .04], head: [0, 0, .01, .01, .015, .01, .01, .01], shield: [.01, .01, .02, .02, .03, .01, 0, 0] };
const LEARN = ['bone and hide', 'copper and leather', 'bronze', 'iron', 'steel', 'fine steel and gunpowder', 'rifled barrels', 'modern arms'];
const might = a => a ? (1 + (a.a || 0) * .14) * (CLASS[klass(a.n)]?.[0] || 1) * (1 + ((a.q || 1) - 1) * .06) : .5;
export const damage = a => Math.round(might(a) * 20), heft = i => (HEFT[i.s]?.[i.a || 0] || 0);
export const facts9 = i => i.t === 'wear' ? [['Stops', `${Math.round(i.d * 100)}%`], ['Weight', heft(i) < .02 ? 'Light' : heft(i) < .055 ? 'Medium' : 'Heavy']] : [['Damage', damage(i)], ['Reach', CLASS[klass(i.n)][1]], ['Speed', CLASS[klass(i.n)][2]]];
export function arsenal(Sim, War, Society, DO) {
  const S0 = Sim.prototype, W = War.prototype, P = Society.prototype, old = { stow: S0.stow, rack: S0.rack, smithing: S0.smithing, die: S0.die, raise: W.raise, disband: W.disband, home: W.home, command: W.command, fall: W.fall, soldier: W.soldier, strike: W.strike, shoot: W.shoot, aim: W.aim, duel: W.duel, edge: W.edge, steer: W.steer, town: P.town, swept: S0.equip };
  DO.make9 = (p, q) => q.at ? `Making a ${low(q.n || 'spear')} for the town` : 'Looking for a place to work';
  const unkey = k => { const [n, a, q] = k.split('|'); return { n, a: +a, q: +q }; }, best = (R, f) => { let b = null, v = 0; for (const k in R) if (R[k] > 0) { const s = f(k); if (s > v) { v = s; b = k; } } return b; }, take = (R, k) => { if (--R[k] <= 0) delete R[k]; };
  Object.assign(S0, {
    // the armory: every single piece, how many of each
    rack(c) {
      const k = old.rack.call(this, c); if (k.w) return k; k.w = {}; k.g = {}; const a = k.n > 0 || c.age > 1 ? Math.max(0, c.age - 1) : 0; k.know = k.n > 0 ? c.age : a; k.ex = 0; const n = c.age && (c.pop || 0) > 10 ? Math.max(k.n, Math.round(this.armsWant(c) * .6)) : k.n; k.n = 0; for (let i = 0; i < n; i++) { const x = `${pickOf(ARMS[a], this.rand)}|${a}|${clamp(Math.round(k.q || 1), 1, 3)}`; k.w[x] = (k.w[x] || 0) + 1; k.n++; if (i % 3 === 0) { const y = `${SLOTS[i / 3 % 3]}|${a}|1`; if (this.guardItem(SLOTS[i / 3 % 3], a, 1)) k.g[y] = (k.g[y] || 0) + 1; } } return k;
    },
    // the best the smiths of this town can make today. A new age does not teach anyone's hands by itself, and metal needs ore
    know9(c) { const k = this.rack(c), l = Math.min(c.age, k.know || 0); return l > 1 && (c.ore || 0) < .5 && !((c.mk?.s?.iron || 0) > .5) ? 1 : l; },
    tutor9(c, n = 1, how) { const k = this.rack(c); if (k.know >= c.age) return; k.ex = (k.ex || 0) + n; if (k.ex < 7 + k.know * 2) return; k.ex = 0; k.know++; this.note(how ? `The smiths of ${c.name} take captured weapons apart and learn to work with ${LEARN[k.know]}.` : `After many bad blades the smiths of ${c.name} learn to work with ${LEARN[k.know]}.`, c, c.x, c.z, 'tech'); },
    stow(c, a, n = 1) { const k = this.rack(c); if (a.t === 'wear') { const x = `${a.s}|${a.a || 0}|${a.q || 1}`; k.g[x] = (k.g[x] || 0) + n; return; } old.stow.call(this, c, a, n); const e = a.a ?? Math.max(0, Math.min(c.age, k.know ?? 0)), x = `${a.n || pickOf(ARMS[e], this.rand)}|${e}|${a.q || 1}`; k.w[x] = (k.w[x] || 0) + n; },
    guards9(c) { const g = this.rack(c).g; let n = 0; for (const k in g) n += g[k]; return n; },
    // what the town is short of, and so what goes on the anvil next
    order9(c) {
      const k = this.rack(c), R = this.rand, a = this.know9(c), n = { body: 0, head: 0, shield: 0 }; for (const x in k.g) n[x.split('|')[0]] += k.g[x]; const s = SLOTS.filter(s => this.guardItem(s, a, 1)).sort((x, y) => n[x] - n[y])[0]; if (s && n[s] < k.n * .5 && R() < .55) return { t: 'wear', s, a, n: this.guardItem(s, a, 1).n };
      let far = 0; for (const x in k.w) if (FAR.has(klass(x))) far += k.w[x]; const L = ARMS[a], F = L.filter(n => FAR.has(klass(n))), T = F.length && far < k.n * (a > 4 ? .85 : .3) ? F : L.filter(n => !FAR.has(klass(n))); return { t: 'arm', a, n: pickOf(T.length ? T : L, R) };
    },
    smithing(p, c, extra = 0) { const a = old.smithing.call(this, p, c, extra), l = this.know9(c); if (a.a !== l && !a.nm) { a.a = l; a.n = pickOf(ARMS[l], this.rand); } this.tutor9(c); return a; },
    // one weapon out of the store, the best there is for this pair of hands
    rackArm(p, c, far, iss = 1) { const k = this.rack(c), now = p.me.arm ? might(p.me.arm) : 0, x = best(k.w, x => { const a = unkey(x), f = FAR.has(klass(a.n)); if (far !== undefined && f !== far) return 0; return might(a); }); if (!x) return false; const a = unkey(x); if (might(a) <= now * 1.03 && !(far !== undefined && p.me.arm && FAR.has(klass(p.me.arm.n)) !== far)) return false; take(k.w, x); k.n = Math.max(0, k.n - 1); if (p.me.arm) { if (p.me.arm.iss) this.stow(c, p.me.arm); else p.me.arm0 = p.me.arm; } p.me.arm = { ...a, by: '', y: this.year, iss }; return true; },
    rackWear(p, c, iss = 1) { const k = this.rack(c), w = p.me.wear || (p.me.wear = {}); for (const s of SLOTS) { if (s === 'shield' && (p.bow || p.tank)) continue; const have = w[s]?.d || 0, x = best(k.g, x => { const [t, a, q] = x.split('|'); return t === s ? this.guardItem(t, +a, +q)?.d || 0 : 0; }); if (!x) continue; const [t, a, q] = x.split('|'), i = this.guardItem(t, +a, +q); if (i.d <= have + .004) continue; take(k.g, x); if (w[s]) { if (w[s].iss) this.stow(c, w[s]); else if (p.me.bag) this.putIn(p, w[s]); } w[s] = { ...i, iss }; } p.heft9 = undefined; },
    // the store hands out what it has. Whoever comes too late gets a club
    issue9(a, c) {
      const M = this.war.men(a), k = this.rack(c), era = c.age; if (!M.length) return; M.sort((p, q) => (q.id === a.cap) - (p.id === a.cap) || (q.me.sol?.r || 0) - (p.me.sol?.r || 0) || q.guard - p.guard); let real = 0;
      for (const p of M) { if (p.tank) { p.era9 = undefined; real++; continue; } const m = p.me; if (era > 4) { if (!(m.arm && FAR.has(klass(m.arm.n)) && m.arm.a >= era - 1)) this.rackArm(p, c); p.bow = m.arm && FAR.has(klass(m.arm.n)) && !(p.mount && p.bow === 0) ? 1 : 0; } else if (p.bow) { if (!(m.arm && klass(m.arm.n) === 'bow') && !this.rackArm(p, c, true) && era) { p.bow = 0; this.rackArm(p, c, false); } else if (m.arm && klass(m.arm.n) === 'bow' && era) this.rackArm(p, c, true); } else this.rackArm(p, c, false);
        if (!m.arm) m.arm = { n: this.rand() < .5 ? 'Wooden club' : 'Bone spear', q: 1, a: 0, by: '', y: this.year, iss: 1 }; else if (m.arm.n !== 'Wooden club') real++; this.rackWear(p, c); p.era9 = m.arm.a || 0; }
      a.real9 = real; if (a.aim !== 'defend') { if (real > 4) this.moment('arms', c.x, c.z, 3, `${real} weapons leave the armory of ${c.name}`); if (real < M.length * .5 && era) this.note(`${c.name} has weapons for only ${real} of ${M.length} fighters. The rest march with clubs and bone spears.`, c, c.x, c.z, 'war'); }
    },
    // everything a dead person still has on them
    gear9(b) { const L = []; if (b.arm) L.push(this.asItem({ ...b.arm, iss: undefined })); for (const s in b.wear || {}) if (b.wear[s]) L.push({ ...b.wear[s], iss: undefined, t: 'wear' }); b.arm = null; b.wear = null; return L; },
    strip(p, b) {
      if (b.looted) return; b.looted = 1; this.packOf(p); const R = this.rand, m = p.me, c = this.civ(p.civ), a = p.army && this.war.army(p.army); m.gold = Math.round(((m.gold || 0) + 1 + (R() * 3 | 0)) * 10) / 10; const L = this.gear9(b);
      for (const i of L) { if (a) { const w = m.wear || (m.wear = {}); if (i.t === 'arm') { if (!p.bow && !FAR.has(klass(i.n)) && might(i) > might(m.arm) || (c?.age > 4 && FAR.has(klass(i.n)) && !p.bow && i.a > 4)) { const o = m.arm; const { t, v, ...x } = i; m.arm = { ...x, tk: 1 }; p.era9 = x.a || 0; if (FAR.has(klass(x.n))) p.bow = 1; if (o && o.n !== 'Wooden club') (a.loot9 = a.loot9 || []).push(this.asItem(o)); if (R() < .3) this.lives.say(p, pickOf(['He will not need this now.', 'Look at this one. Better than mine.', 'Now it is my turn to carry it.'], R), 3.5); } else (a.loot9 = a.loot9 || []).push(i); } else if (!(w[i.s]?.d >= i.d) && !(i.s === 'shield' && p.bow)) { if (w[i.s]) (a.loot9 = a.loot9 || []).push({ ...w[i.s], t: 'wear' }); w[i.s] = i; p.heft9 = undefined; } else (a.loot9 = a.loot9 || []).push(i); } else this.putIn(p, i); } if (!a) this.dress(p);
    },
    die(p, ...r) { const a = p.army && p.me?.arm; if (a) p.me.arm = null; const g = a && { a, w: p.me.wear }; if (g) this.dead9 = g; const o = old.die.call(this, p, ...r); this.dead9 = null; if (a && this.byId.has(p.id)) p.me.arm = a; return o; },
  });
  // copy of a people as seen by one weapon: a bronze spear fights like bronze, whatever year it is
  const eyes = new Map(), as9 = (S, p, c) => { const e = p.me?.arm ? p.me.arm.a || 0 : p.army ? p.era9 : undefined; const b = S.civ(p.civ); if (e === undefined || !b || p.tank || e === b.age) return c; const k = b.id * 16 + e; let o = eyes.get(k); if (!o || Object.getPrototypeOf(o) !== b) eyes.set(k, o = Object.create(b, { age: { value: e, writable: true } })); return o; };
  Object.assign(W, {
    raise(c, foe, aim, x, z) {
      const S = this.sim, k = S.rack(c); if ((aim === 'war' || aim === 'conquer') && c.age && (c.pop || 0) > 14 && k.n < c.pop * .17 && S.rand() < .75) { if (!(c.bare9 > S.t)) { c.bare9 = S.t + 240; S.note(`${c.name} wants war with the ${foe.name}, but the armory is nearly empty. First the smiths have work to do.`, c, c.x, c.z, 'war'); } return null; }
      const a = old.raise.call(this, c, foe, aim, x, z); if (a) this.sim.issue9(a, c); return a;
    },
    fall(p, ...r) { const n = this.bodies.length, o = old.fall.call(this, p, ...r), b = this.bodies[this.bodies.length - 1], g = this.sim.dead9; if (b && b.id === p.id && this.bodies.length) { if (g) { b.arm = g.a; b.wear = g.w; } else { if (p.me.arm && p.me.arm.q < 3) b.arm = p.me.arm; b.wear = p.me.wear; } } return o; },
    // go over the field before going home
    command(a, dt) { const was = a.state; old.command.call(this, a, dt); if (was === 'fight' && a.state !== 'fight' && a.state !== 'rout' && this.armies.includes(a)) this.glean9(a); },
    home(a) { if (a.state === 'sack') this.glean9(a); return old.home.call(this, a); },
    glean9(a) {
      const S = this.sim; { const M = this.men(a).filter(p => !p.down && !p.run && !p.tank && p.id !== S.me); for (const b of this.bodies) { if (b.looted || b.held || !b.id || hyp(b.x - a.x, b.z - a.z) > 11) continue; let q = null, d = 7; for (const p of M) { if (p.lo9) continue; const e = hyp(p.x - b.x, p.z - b.z); if (e < d) { d = e; q = p; } } if (q) { q.lo9 = b; q.loT = S.t + 13; } } }
    },
    soldier(p, a, dt) {
      if (p.pose || p.sw) p.drawn = this.sim.t + 3; if (p.lo9) { const S = this.sim, b = p.lo9; if (a.state === 'fight' || a.state === 'rout' || b.looted || S.t > p.loT || p.stun > 0 || p.run) p.lo9 = null; else { p.job = 'war'; p.pose = 0; if (hyp(b.x - p.x, b.z - p.z) > .4) { p.anim = null; this.steer(p, b.x, b.z, 1.6, dt); return; } p.mv = 0; p.anim = 'gather'; p.dir = Math.atan2(b.x - p.x, b.z - p.z); if (!(p.loA > 0)) p.loA = S.t + 2.2; if (S.t > p.loA) { p.loA = 0; p.lo9 = null; p.anim = null; S.strip(p, b); } return; } }
      return old.soldier.call(this, p, a, dt);
    },
    // home again: what belongs to the town goes back on the racks, and what was won goes there too
    disband(a) {
      const S = this.sim, c = S.civ(a.civ), M = this.men(a), here = c && !c.gone && hyp(a.x - c.x, a.z - c.z) < 18; if (here) { const sum = {}; for (const i of a.loot9 || []) { S.stow(c, i); const n = i.t === 'arm' ? i.n : i.n; sum[n] = (sum[n] || 0) + 1; if ((i.a || 0) > (S.rack(c).know || 0)) S.tutor9(c, 2, 1); } const L = Object.entries(sum).sort((x, y) => y[1] - x[1]), n = L.reduce((s, x) => s + x[1], 0); if (n > 2) S.note(`The fighters of ${c.name} bring home ${n} captured pieces of war gear, ${L[0][1] > 1 ? `${L[0][1]} of them ${/s$/.test(L[0][0]) || /armor|mail/i.test(L[0][0]) ? low(L[0][0]) : low(L[0][0]) + 's'}` : `one of them a ${low(L[0][0])}`}.`, c, c.x, c.z, 'war');
        for (const p of M) { const m = p.me, w = m.wear || {}; p.era9 = undefined; p.lo9 = null; if (m.arm?.iss && !p.guard) { if (m.arm.n !== 'Wooden club' && m.arm.n !== 'Bone spear') S.stow(c, m.arm); m.arm = m.arm0 || null; m.arm0 = undefined; } else if (m.arm) delete m.arm.iss; for (const s in w) if (w[s]?.iss) { if (p.guard) delete w[s].iss; else { S.stow(c, w[s]); delete w[s]; } } p.heft9 = undefined; } } a.loot9 = null; return old.disband.call(this, a);
    },
    strike(p, q, a, c, k) { this.vs9 = q; const r = old.strike.call(this, p, q, a, as9(this.sim, p, c), k); this.vs9 = null; return r; },
    shoot(p, q, d, c) { return old.shoot.call(this, p, q, d, as9(this.sim, p, c)); }, aim(p, q, d, c) { return old.aim.call(this, p, q, d, as9(this.sim, p, c)); }, duel(p, q, a, c, dt) { return old.duel.call(this, p, q, a, as9(this.sim, p, c), dt); },
    // axes and clubs dent plate, knives slide off it, spears stop horses
    edge(p) { const m = p.me?.arm, k = m && klass(m.n), q = this.vs9; let e = old.edge.call(this, p) * (m ? CLASS[k]?.[0] || 1 : p.army ? .7 : .75); if (q && m) { const b = q.me?.wear?.body; if (b && b.a > 1 && b.a < 6) e *= k === 'axe' || k === 'club' ? 1.14 : k === 'knife' ? .78 : 1; else if (!b && (k === 'sword' || k === 'knife')) e *= 1.08; if (q.mount && k === 'spear') e *= 1.35; } return e; },
    // iron is heavy
    steer(p, x, z, v, dt) { let h = p.heft9; if (h === undefined) { h = 0; const w = p.me?.wear; if (w) for (const s of SLOTS) if (w[s]) h += heft(w[s]); p.heft9 = h; } return old.steer.call(this, p, x, z, h ? v * (1 - h) : v, dt); },
  });
  S0.equip = function (p, i) { const r = old.swept.call(this, p, i); p.heft9 = undefined; return r; };
  Object.assign(P, {
    // no forge yet: somebody sits down by the fire with a stone and a stick
    town(c, F) {
      old.town.call(this, c, F); if (c.trek || !F.length) return; const S = this.sim, R = this.R, k = S.rack(c), want = S.armsWant(c), F0 = S.forgeOf(c); if (!k.ex && k.know === undefined) k.know = Math.max(0, c.age - 1);
      if (c.age < 2 && k.know < c.age && F0) k.know = c.age; if (R() < .3 && !this.danger(c) && c.food > (c.pop || 0) * .6 && c.wood > 3 && c.stone > 1 && (k.n < want * (c.age && F0 ? .4 : 1) || S.guards9(c) < want * .5) && F.filter(p => p.plot?.k === 'make9').length < 1 + (S.war.foes(c).length ? 2 : 0)) { const p = F.find(p => p.age > 15 && p.age < 65 && p.id !== S.me && this.free(p) && !p.carry && !p.deep && R() < .25); if (p) { const w = S.guards9(c) < k.n * .6 && R() < .5, s = pickOf(SLOTS, R), e = Math.min(1, c.age, k.know || 0); this.begin(p, w ? { k: 'make9', s, a: e, n: S.guardItem(s, e, 1).n } : { k: 'make9', a: e, n: pickOf(e ? [...ARMS[0], 'Short bow'] : ARMS[0], R) }); } }
      if (R() < .2) { const p = pickOf(F, R); if (p.guard && !p.army && p.age > 15 && p.id !== S.me) S.rackWear(p, c, 0); }
      for (const p of F) if (p.guard && !p.army && !p.me.arm && p.age > 15) { S.rackArm(p, c, undefined, 0) || (p.me.arm = { n: 'Bone spear', q: 1, a: 0, by: '', y: S.year }); }
    },
    on_make9(p, q, c, dt) {
      const S = this.sim, R = this.R; if (!c || q.t > 90 || q.lost || this.danger(c)) return this.end(p); if (!q.at) { if (q.x === undefined) { const a = R() * 6.28, d = 1.7 + R() * 1.2; q.x = c.x + Math.sin(a) * d; q.z = c.z + Math.cos(a) * d; } if (this.walk(p, q.x, q.z, S.gait(p), dt) || p.stuck > 2) q.at = q.t; return; }
      p.mv = 0; p.anim = q.s ? 'weave' : 'carve'; if (q.t - q.at < 16) return; c.wood = Math.max(0, c.wood - .5); c.stone = Math.max(0, c.stone - .3); const a = q.n === 'Short bow' ? 1 : ARMS[0].includes(q.n) ? 0 : q.a, u = R() < .25 ? 2 : 1; S.stow(c, q.s ? S.guardItem(q.s, q.a, u) : { n: q.n, a, q: u }, 2); if (R() < .25) this.say(p, pickOf(['That will do.', 'Let us hope nobody ever needs it.', 'Sharp. Mind your fingers.', 'One more for the pile.'], R), 3.5); this.end(p);
    },
  });
  // for the menus: what is in the store, best first
  S0.armory9 = function (c) { const k = this.rack(c); return { know: k.know || 0, learn: LEARN[Math.min(7, this.know9(c))], next: k.know < c.age ? LEARN[k.know + 1] : '', ex: clamp((k.ex || 0) / (7 + (k.know || 0) * 2), 0, 1), w: Object.entries(k.w).map(([x, n]) => ({ ...unkey(x), c: n, t: 'arm' })).sort((a, b) => might(b) - might(a)), g: Object.entries(k.g).map(([x, n]) => { const [s, a, q] = x.split('|'); return { ...this.guardItem(s, +a, +q), c: n }; }).sort((a, b) => b.d - a.d) }; };
  S0.carried9 = function (a) { const M = this.war.men(a), w = {}, g = {}; let d = 0, s = 0; for (const p of M) { if (p.tank) { w['Fighting vehicle'] = (w['Fighting vehicle'] || 0) + 1; continue; } if (p.me.arm) { w[p.me.arm.n] = (w[p.me.arm.n] || 0) + 1; d += damage(p.me.arm); } const x = p.me.wear?.body; if (x) { g[x.n] = (g[x.n] || 0) + 1; } s += Math.min(.7, this.shield9(p)); } const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, k]) => `${k} ${low(n)}${k > 1 && !/s$|armor|mail/i.test(n) ? 's' : ''}`).join(', '); return { w: top(w), g: top(g), d: M.length ? Math.round(d / M.length) : 0, s: M.length ? s / M.length : 0 }; };
}
