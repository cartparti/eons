// Fight mode for the person you play: a real stance, swings that go where you face, shots that go where you aim,
// a guard that has to be up at the right moment, and cover that has to stand between you and them.
import { klass } from './pack.js';
import { boxOf, inside } from './ground.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const FAR = new Set(['bow', 'gun', 'pistol']), MOVES = { fists: ['jab', 'cross', 'jab', 'kick'], knife: ['slash', 'thrust', 'back'], sword: ['slash', 'back', 'chop'], spear: ['thrust', 'thrust', 'slash'], axe: ['chop', 'slash', 'back'], club: ['slash', 'back', 'chop'], bow: ['cross', 'kick'], gun: ['thrust', 'back'], pistol: ['back', 'kick'] };
const LANDS = { jab: .16, cross: .24, slash: .3, chop: .38, thrust: .3, back: .28, kick: .3, shove: .27 }, LAST = { jab: .34, cross: .5, slash: .62, chop: .8, thrust: .6, back: .56, kick: .7, shove: .55 }, COST = { jab: .05, cross: .08, chop: .15, kick: .12, shove: .12 };
const RANGE = { bow: 8, gun: 10, pistol: 6.5 }, LOAD = [0, 0, 0, 0, 0, 2.6, 1.5, .7], BITES = [.3, .34, .38, .42, .46, .62, .55, .45];
export function stances(Sim, War) {
  const S0 = Sim.prototype, W = War.prototype, old = { live: S0.live, swing: S0.swing, embody: S0.embody, land: S0.land, strike: W.strike, shoot: W.shoot, wound: W.wound };
  const arm = p => p.me.arm ? klass(p.me.arm.n) : 'fists';
  Object.assign(S0, {
    // into the stance and out of it again
    fightMode(on) {
      const p = this.byId.get(this.me), F = this.fight; if (!on) { this.fight = null; if (p) { p.fgt = null; p.pose = 0; p.sw = null; p.drawn = 0; } return ''; } if (F) return ''; if (!p) return ''; if (p.age < 14) return 'You are too young to fight.'; if (p.down || p.sea || p.cart || p.mount || p.job === 'swim') return 'You cannot fight right now.'; if (this.duo) this.unface?.();
      const k = arm(p); this.fight = p.fgt = { aim: p.dir || 0, face: p.dir || 0, guard: false, crouch: false, trig: false, st: 1, n: 0, cool: 0, draw: 0, gT: -9, k, far: FAR.has(k) && !p.deep, cover: false, lock: null, back: false }; if (!p.army && !p.mission && p.plot && p.plot.k !== 'self') this.society.end(p); if (p.plot?.k === 'self') p.plot.do = null; return '';
    },
    embody(p) { if (this.fight) this.fightMode(false); return old.embody.call(this, p); },
    // is there something solid here that stops a blade or a bullet
    solid(x, z) { const w = this.world, k = w.tile(x, z); if (w.block[k] || w.tree[k] > .45 && hyp((x % 1) - .5, (z % 1) - .5) < .34) return true; const b = w.at[k]; return !!(b && b.kind !== 'center' && b.kind !== 'field' && b.kind !== 'farm' && b.kind !== 'ranch' && b.kind !== 'park' && b.done > .3 && inside(boxOf(b), x, z)); },
    // how far a line runs before it hits something
    clear9(x, z, a, len) { const s = Math.sin(a), c = Math.cos(a); for (let d = .2; d < len; d += .12) if (this.solid(x + s * d, z + c * d)) return d; return len; },
    // everyone a line could hit, nearest to it first. wide: how far off the line still counts, in radians
    before(p, a, range, wide) {
      const L = []; const add = (q, kind, r) => { const dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz); if (d > range || d < .01) return; const off = Math.abs(wrap(Math.atan2(dx, dz) - a)); if (off > wide + Math.atan2(r, d)) return; L.push([off * Math.min(2, d) + d * .12 + (kind === 'man' && this.war.hostile(q.civ, p.civ) || q.man === p.id || q.plot?.id === p.id && q.plot.k === 'strikeback' ? -.6 : 0) + (q.down ? 1 : 0), q, kind, d]); };
      if (p.deep) { const V = this.caveOf(p.deep); if (V?.beast?.hp > 0) add(V.beast, 'lair', .2); } for (const q of this.people) if (q !== p && !this.friend9(p, q) && !q.sea && !q.hid && !q.arms && (q.deep || 0) === (p.deep || 0) && Math.abs(q.x - p.x) < range && Math.abs(q.z - p.z) < range) add(q, 'man', .13); if (!p.deep) for (const b of this.fauna.list) if (Math.abs(b.x - p.x) < range && Math.abs(b.z - p.z) < range) add(b, 'beast', .15 * (b.size || 1)); return L.sort((u, v) => u[0] - v[0]);
    },
    // your own people and their allies are never in the way of your blade: only whoever is truly against you is
    friend9(p, q) { if (q.man === p.id || q.foe === p || q.foe9 === p.id || q.plot && ['strikeback', 'stalk', 'rob', 'murder', 'brawl', 'arrest', 'mob'].includes(q.plot.k) && (q.plot.id === p.id || q.plot.v === p.id)) return false; if (q.civ === p.civ) return true; const a = this.civ(q.civ), b = this.civ(p.civ); return !!(a && b) && !this.war.hostile(q.civ, p.civ) && this.war.between(a, b).s === 'ally'; },
    // where a shot would go this instant, for the sight on the screen
    sight() { const p = this.byId.get(this.me), F = this.fight; if (!F || !F.far) return null; const r = RANGE[F.k], t = this.before(p, F.face, r, .02).find(t => this.clear9(p.x, p.z, F.face, t[3]) >= t[3] - .15), d = t ? t[3] : this.clear9(p.x, p.z, F.face, Math.min(r, 6)); return { x: p.x + Math.sin(F.face) * d, z: p.z + Math.cos(F.face) * d, on: !!t, up: t?.[1].up || 0, ready: F.k === 'bow' ? Math.min(1, F.draw / .85) : F.cool > 0 ? 0 : 1 }; },
    live(p, dt) {
      const F = this.fight; if (!F || p.id !== this.me) return old.live.call(this, p, dt); if (p.down || p.sea || p.cart || p.mount || p.hp <= 0 || p.job === 'swim' || this.auto) { this.fightMode(false); return old.live.call(this, p, dt); }
      const I = this.inp || (this.inp = { x: 0, z: 0 }), m = Math.min(1, hyp(I.x, I.z)), a = m > .12 ? Math.atan2(I.x, I.z) : F.face, k = arm(p); if (k !== F.k) { F.k = k; F.draw = 0; } F.far = FAR.has(k) && !p.deep; p.drawn = this.t + 1; F.cool = Math.max(0, F.cool - dt); F.st = Math.min(1, F.st + dt * (F.guard ? .05 : m > .82 ? .1 : .22)); if (F.broke > 0) F.broke -= dt; if (F.load && this.t >= F.load) { F.load = 0; if (!F.trig) p.act = { k: 'reload', t: this.t }; }
      const up = F.guard && !(F.broke > 0) && !F.trig0 && p.age > 13; if (up && !F.up) F.gT = this.t; F.up = up; p.pose = up ? 5 : 0; if (!p.army && !p.mission && !p.deep && p.plot?.k !== 'self') { if (p.plot) this.society.end(p); this.society.begin(p, { k: 'self' }); }
      // face whoever is right in front of you, or else wherever you look
      let L = F.lock; if ((F.lt = (F.lt || 0) - dt) <= 0) { F.lt = .2; const t = this.before(p, F.aim, F.far && !F.close ? RANGE[k] : 2.2, F.far ? .1 : .7).find(t => !t[1].down && this.clear9(p.x, p.z, Math.atan2(t[1].x - p.x, t[1].z - p.z), t[3]) >= t[3] - .2); L = F.lock = t ? t[1] : null; F.lk = t?.[2]; F.cover = F.crouch && this.solid9(p, F.aim); } if (L && !this.there9(L, F.lk)) L = F.lock = null; F.face = L ? Math.atan2(L.x - p.x, L.z - p.z) : F.aim;
      if (p.stun > 0) { p.stun -= dt; I.x = I.z = 0; } else this.press9(p, F, dt); const slow = up || F.trig ? .3 : F.crouch ? .24 : 1, x = I.x, z = I.z; if (m > .12 && slow < 1) { const f = slow / m; I.x *= f; I.z *= f; } p.dir = F.face; const r = old.live.call(this, p, dt); I.x = x; I.z = z; if (this.fight && this.byId.has(p.id) && !p.down) { F.back = m > .12 && Math.cos(a - F.face) < -.2; if (!(m > .82 && slow === 1 && !L && Math.cos(a - F.face) > -.2)) p.dir = F.face; } return r;
    },
    there9(q, kind) { return kind === 'beast' ? this.fauna.list.includes(q) : kind === 'lair' ? q.hp > 0 : this.byId.has(q.id); },
    // something solid within arm's reach on this side
    solid9(p, a) { for (const o of [0, .35, -.35]) for (const d of [.25, .45, .7]) if (this.solid(p.x + Math.sin(a + o) * d, p.z + Math.cos(a + o) * d)) return true; return false; },
    // the button: tap for a blow, hold and let go for a shot
    press9(p, F, dt) {
      const near = F.lock && hyp(F.lock.x - p.x, F.lock.z - p.z) < .5; F.hold = F.trig ? F.trig0 ? F.hold + dt : 0 : F.hold; if (F.far && near && !F.guard && !F.trig && (F.tap || F.trig0) && (F.hold || 0) < .3) { F.tap = 0; F.draw = 0; this.blow9(p, F); } else if (F.far && !F.guard) {
        if (F.k === 'bow') { if (F.trig || F.tap) { if (!F.draw && F.cool <= 0) { F.draw = .001; } if (F.draw) F.draw = Math.min(1.6, F.draw + dt); if (!F.trig && F.draw >= .85) { F.tap = 0; this.loose(p, F, 1); } } else if (F.draw) { if (F.draw > .3) this.loose(p, F, Math.min(1, F.draw / .85)); else F.tap = 1; } } else if (F.trig0 && !F.trig || F.tap) { if (F.cool <= 0) { F.tap = 0; this.loose(p, F, 1); } else F.tap = 0; }
      } else { F.draw = 0; if (F.trig && !F.trig0 || F.tap) { F.tap = 0; this.blow9(p, F); } } F.trig0 = F.trig;
    },
    blow9(p, F) {
      if (p.sw || F.cool > .12) { if (F.cool < .3) F.tap = 1; return; } const L = MOVES[F.k], k = F.guard ? p.me.wear?.shield ? 'shove' : 'kick' : F.st < .12 ? L[0] : L[F.n++ % L.length], tired = F.st < .12 ? 1.5 : 1; F.st = Math.max(0, F.st - (COST[k] || .1)); F.cool = LAST[k] * tired; const T = this.before(p, F.face, .85, .75), t = T.find(t => !t[1].down) || T[0]; if (t && t[3] > .3) { p.x += Math.sin(F.face) * .05; p.z += Math.cos(F.face) * .05; } p.act = { k, t: this.t }; p.sw = { k, at: this.t + LANDS[k] * tired, b: t?.[1], kind: t?.[2] || '' }; F.guard0 = 0;
    },
    loose(p, F, pull) {
      const R = this.rand, A = p.me.arm, e = A?.a || 0, moving = hyp(this.inp.x, this.inp.z) > .12, skill = p.me.craft === 'archer' || p.me.craft === 'hunter' ? .7 : 1, sway = (F.k === 'gun' ? .03 : .05) * (moving ? 2.2 : 1) * (F.crouch ? .6 : 1) * skill * (F.k === 'bow' ? 1.6 - pull * .6 - Math.min(.3, Math.max(0, F.draw - .85)) : 1) * (p.me.lost & 3 ? 2 : 1), a = F.face + (R() + R() - 1) * sway * 1.6, range = RANGE[F.k] * (.45 + pull * .55); F.draw = 0; F.cool = F.k === 'bow' ? .35 : F.k === 'pistol' ? Math.min(1, LOAD[e] || .6) : LOAD[e] || 1.2; p.act = { k: F.k === 'bow' ? 'loose' : 'fire', t: this.t }; if (F.k !== 'bow' && F.cool > 1.4) F.load = this.t + .5;
      const t = this.before(p, a, range, 0).sort((u, v) => u[3] - v[3])[0], free = this.clear9(p.x, p.z, a, t ? t[3] : range), hit = t && free >= t[3] - .15, d = hit ? t[3] : free; const ok = hit && !(t[1].fgt?.crouch); this.fx.push({ kind: F.k === 'bow' ? 'arrow' : 'shot', x: p.x, z: p.z, x1: p.x + Math.sin(a) * d, z1: p.z + Math.cos(a) * d, y0: p.up || 0, y1: hit ? t[1].up || 0 : 0, d, ok }); if (F.k !== 'bow') this.fauna.scare?.(p.x, p.z, .3); if (!ok) { if (!hit && free < range) this.fx.push({ kind: 'thud', x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d, soft: 1 }); return; }
      const dmg = (BITES[e] || .3) * (.8 + R() * .7) * (.45 + pull * .55) * (F.k === 'pistol' ? .8 : 1), v = t[1], c = this.civ(p.civ); p.dir = a; if (t[2] === 'beast') return this.gash(p, v, dmg * 1.15 * (1 + this.strong(p) * .5)); if (t[2] !== 'man' || !c) return; const foe = this.war.hostile(v.civ, p.civ), Q = Object.assign(Object.create(c), { age: F.k === 'bow' ? Math.min(4, Math.max(1, e)) : Math.max(5, e) }); this.war.wound(v, dmg * (1 + this.strong(p) * .4), p, Q, foe ? null : null, Math.cos((v.dir || 0) - a) > .4, true); this.blame(p, v, foe);
    },
    // an animal that has been hit: it falls, it turns on you, or it runs
    gash(p, b, dmg) { if (!this.fauna.list.includes(b)) return; b.hurt = (b.hurt || 0) + dmg; this.fx.push({ kind: 'blood', x: b.x, z: b.z, n: 7, dir: p.dir }); if (b.hurt > .55 * (b.size || 1) * (b.rogue ? 4 : 1)) { this.fauna.slain(b, p); this.fx.push({ kind: 'earn', v: 2 }); p.me.gold = (p.me.gold || 0) + 2; } else if (b.man !== p.id) this.fauna.flee(b, p.x, p.z); },
    swing(p) { const F = this.fight; if (F && p.id === this.me) { F.tap = 1; return ''; } return old.swing.call(this, p); },
    land(p) { const F = this.fight, s = p.sw; if (F && p.id === this.me && s && !s.far && s.b && !this.there9(s.b, s.kind)) { p.sw = null; return; } return old.land.call(this, p); },
  });
  // your guard, held toward the blow, stops it. Raised at the last moment it throws them off balance
  const catches = (S, q, x, z) => { const F = S.fight; return F && q.id === S.me && q.fgt === F && F.up && !(q.stun > 0) && Math.cos(Math.atan2(x - q.x, z - q.z) - F.face) > .15; };
  const stop = (S, q, cost, x, z) => { const F = S.fight, clean = S.t - F.gT < .4; F.st -= clean ? 0 : cost * (q.me.wear?.shield ? .6 : 1); q.act = { k: 'parry', t: S.t }; S.fx.push({ kind: 'clash', x: (q.x + x) / 2, z: (q.z + z) / 2, y0: q.up || 0 }); if (F.st <= 0) { F.st = 0; F.broke = 1.4; q.stun = .6; q.act = { k: 'hit', t: S.t }; S.tellYou?.(q, 'Your guard is broken. Get your breath back.'); } return clean; };
  W.strike = function (p, q, a, c, k) { const S = this.sim; if (p !== q && catches(S, q, p.x, p.z)) { const clean = stop(S, q, k === 'kick' || k === 'shove' ? .4 : k === 'chop' ? .32 : .24, p.x, p.z); if (clean) { p.stun = 1; p.sw = null; p.act = { k: 'hit', t: S.t }; } p.hit = Math.max(p.hit || 0, .3); return; } return old.strike.call(this, p, q, a, c, k); };
  W.wound = function (q, dmg, p, c, how, back, shot, cut, blew) {
    const S = this.sim, F = S.fight; if (F && q.id === S.me && how && !blew && !shot && !/fall|drown|fever|sick|bleed|hunger|cold|poison|fire|burn/.test(how)) { const b = p && p !== q ? p : S.fauna.list.find(b => b.man === q.id && hyp(b.x - q.x, b.z - q.z) < 1.6); if (b && catches(S, q, b.x, b.z)) { const clean = stop(S, q, .3, b.x, b.z); if (clean || q.me.wear?.shield) return; dmg *= .3; } }
    if (F && p && p.id === S.me && p !== q && !shot && !p.me.arm) { cut = false; dmg *= .7; } return old.wound.call(this, q, dmg, p, c, how, back, shot, cut, blew);
  };
  W.shoot = function (p, q, d, c) { const S = this.sim, F = S.fight; if (F && q.id === S.me && F.crouch && !p.tank) { const a = Math.atan2(p.x - q.x, p.z - q.z), hid = !F.trig && S.solid9(q, a); if (hid ? S.rand() < .93 : S.rand() < .35) { const r = hid ? .4 : -.3; S.fx.push({ kind: c.age > 4 ? 'shot' : 'arrow', x: p.x, z: p.z, x1: q.x + Math.sin(a) * r + (S.rand() - .5) * .3, z1: q.z + Math.cos(a) * r + (S.rand() - .5) * .3, y0: p.up || 0, y1: 0, d, ok: false }); return; } } return old.shoot.call(this, p, q, d, c); };
}
