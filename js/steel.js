// The give and take of a fight. Everyone has footing: blows wear it down, a parry saves it, and whoever loses it reels for a moment,
// wide open. Heavy blows are slow and can be seen coming, so there is time to step aside. All of it holds for the person you play
// and for everybody else alike.
import { klass } from './pack.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
// how hard each kind of weapon knocks somebody off balance, and how it swings when all your weight is behind it
const PUSH = { fists: .55, knife: .6, sword: 1, spear: .85, axe: 1.35, club: 1.3, bow: .5, gun: .9, pistol: .6 }, HEAVY = { fists: 'cross', knife: 'thrust', sword: 'chop', spear: 'thrust', axe: 'chop', club: 'chop', bow: 'kick', gun: 'back', pistol: 'kick' }, LANDS = { slash: .3, chop: .38, thrust: .3, back: .28, kick: .3, shove: .27, cross: .24 };
export const REEL = 1.6;
export function steel(Sim, War) {
  const S0 = Sim.prototype, W = War.prototype, old = { duel: W.duel, strike: W.strike, wound: W.wound, press: S0.press9, before: S0.before, land: S0.land, live: S0.live, gash: S0.gash, mode: S0.fightMode, loose: S0.loose };
  let boost = 1, sever = false; const kind = p => p.me?.arm ? klass(p.me.arm.n) : 'fists';
  Object.assign(S0, {
    // footing right now: it comes back by itself when nobody is hitting you
    poise(p) { if (p.po === undefined) return 1; return clamp(p.po + Math.max(0, this.t - p.poT - .8) * .11, 0, 1); },
    sway50(q, n, by) { // true when this was the blow that made them reel
      if (!q.me || q.tank || q.down || q.up > .2 || q.reel > this.t) return false; const v = this.poise(q) - n * (1.25 - this.strong(q) * .5) * (q.guard ? .85 : 1); q.po = Math.max(0, v); q.poT = this.t; if (v > 0) return false;
      q.po = .75; q.reel = this.t + REEL; q.stun = Math.max(q.stun || 0, REEL); q.sw = null; q.nock = 0; q.hv = 0; q.act = { k: 'gut', t: this.t }; this.fx.push({ kind: 'reel50', x: q.x, z: q.z, y0: q.up || 0 }); if (q.id === this.me) this.tellYou?.(q, 'You are off balance!'); else if (by?.id === this.me && this.fight) this.fight.note = ['They are reeling. Finish it!', this.t + REEL]; return true;
    },
    // step out of the way. For a third of a second nothing that swings can touch you
    roll50(x, z) {
      const p = this.byId.get(this.me), F = this.fight; if (!F || !p || p.stun > 0 || F.roll > this.t - .25) return ''; if (F.st < .12) return 'Too tired to dodge.'; const m = hyp(x, z), a = m > .15 ? Math.atan2(x, z) : F.face + Math.PI; F.st = Math.max(0, F.st - .16); F.roll = this.t + .36; F.ra = a; F.charge = 0; F.tap = 0; p.sw = null; p.act = { k: 'dodge', t: this.t }; return '';
    },
    // pick the one you mean to fight
    mark50(q) { const F = this.fight; if (!F || !q) return; F.want = F.want === q.id ? 0 : q.id; F.lt = 0; },
    before(p, a, range, wide) { const L = old.before.call(this, p, a, range, wide), F = this.fight; if (F?.want && p.id === this.me) { const i = L.findIndex(t => t[1].id === F.want); if (i > 0) L.unshift(...L.splice(i, 1)); else if (i < 0 && !this.byId.has(F.want)) F.want = 0; } return L; },
    fightMode(on) { const p = this.byId.get(this.me); if (p) p.hv = 0; return old.mode.call(this, on); },
    live(p, dt) {
      const F = this.fight; if (F && p.id === this.me && F.roll > this.t && !p.down) { const w = this.world, v = dt * 1.9, x = p.x + Math.sin(F.ra) * v, z = p.z + Math.cos(F.ra) * v; if (!this.solid(x, z) && w.okTile(w.tile(x, z)) && Math.abs(w.y(x, z) - w.y(p.x, p.z)) < .12) { p.x = x; p.z = z; } } return old.live.call(this, p, dt);
    },
    // tap for a quick blow; keep holding and your weight gathers for a heavy one
    press9(p, F, dt) {
      if (this.clinch) return old.press.call(this, p, F, dt);
      if (F.roll > this.t) { F.tap = 0; F.trig0 = F.trig; return; } if (F.far && !(F.lock && hyp(F.lock.x - p.x, F.lock.z - p.z) < .5) || F.guard) { F.charge = 0; return old.press.call(this, p, F, dt); }
      if (F.trig && F.trig0 && F.cool < .15 && !p.sw) { F.hp = (F.hp || 0) + dt; if (F.hp > .22) { F.charge = Math.min(1, (F.charge || 0) + dt / .75); p.act = { k: 'ready', t: this.t }; F.st = Math.max(.02, F.st - dt * .05); } return; }
      if (!F.trig && F.trig0 && F.charge > .25) { const v = F.charge; F.charge = 0; F.hp = 0; F.trig0 = false; F.tap = 0; return this.heavy50(p, F, v); } if (!F.trig) { F.charge = 0; F.hp = 0; } return old.press.call(this, p, F, dt);
    },
    heavy50(p, F, v) { const k = HEAVY[F.k] || 'chop', tired = F.st < .15 ? 1.4 : 1, T = this.before(p, F.face, 1, .7), t = T.find(t => !t[1].down) || T[0]; F.st = Math.max(0, F.st - .2); F.cool = .8 * tired; if (t && t[3] > .28) { const d = Math.min(.16, t[3] - .24); p.x += Math.sin(F.face) * d; p.z += Math.cos(F.face) * d; } p.act = { k, t: this.t }; p.sw = { k, at: this.t + LANDS[k] * tired, b: t?.[1], kind: t?.[2] || '', h: .4 + v * .6 }; },
    loose(p, F, pull) { boost = F.note2 > this.t ? 1.2 : 1; const r = old.loose.call(this, p, F, pull); boost = 1; return r; },
    land(p) {
      const F = this.fight, s = p.sw; if (!F || p.id !== this.me || !s) return old.land.call(this, p); const q = s.b, h0 = q ? (q.hp ?? 0) - (q.hurt || 0) : 0, open = q?.reel > this.t; let v = s.h ? 1.15 + s.h * .75 : 1; if (F.rip > this.t) { v *= 1.6; F.rip = 0; } if (this.t - (F.cT || -9) > 1.7) F.combo = 0; if ((F.combo || 0) % 3 === 2) v *= 1.3; if (open) { v *= 2.3; sever = !!p.me.arm; p.act = { k: 'finish', t: this.t - .2 }; }
      if (q?.me && !open && s.kind === 'man' && !q.down && q.age > 15 && q.hp > 0) { const c = q.sw?.h || q.hv ? 0 : this.wary50(q) * (s.h ? 1.5 : .45); if (this.rand() < c && !(q.stun > 0)) { p.sw = null; this.aside50(q, p); F.combo = 0; return; } }
      boost = v; const heavy = s.h; try { old.land.call(this, p); } finally { boost = 1; sever = false; } const hit = q && ((q.hp ?? 0) - (q.hurt || 0) < h0 - .001 || q.hp <= 0); if (hit) { F.combo = (F.combo || 0) + 1; F.cT = this.t; this.fx.push({ kind: 'bite50', v: open ? 1 : heavy ? .7 : .35, x: q.x, z: q.z }); } else F.combo = 0;
    },
    gash(p, b, dmg) { return old.gash.call(this, p, b, dmg * boost); },
    // how likely somebody is to see a blow coming and step away from it
    wary50(q) { return clamp(.1 + Math.min(.16, (q.me.kills || 0) * .025) + (q.guard ? .08 : 0) + (is(q, 'calm') ? .07 : 0) + (is(q, 'clumsy') ? -.08 : 0) - (q.me.lost & 12 ? .2 : 0) - Math.max(0, .5 - q.hp) * .15, 0, .42); },
    aside50(q, p) { const a = Math.atan2(q.x - p.x, q.z - p.z) + (this.rand() < .5 ? .9 : -.9), x = q.x + Math.sin(a) * .22, z = q.z + Math.cos(a) * .22, w = this.world; if (w.okTile(w.tile(x, z)) && !this.solid(x, z)) { q.x = x; q.z = z; } q.act = { k: 'dodge', t: this.t }; q.sw = null; q.hit = Math.min(q.hit || 0, .25); q.dir = Math.atan2(p.x - q.x, p.z - q.z); },
  });
  W.duel = function (p, q, a, c, dt) {
    const S = this.sim, s0 = p.sw; if (s0?.h && !s0.go && S.t >= s0.at - (LANDS[s0.k] || .3)) { s0.go = 1; p.act = { k: s0.k, t: S.t }; } old.duel.call(this, p, q, a, c, dt); const s = p.sw; if (!s || s === s0 || p.hp < .25) return; const open = q.reel > S.t; if (open && q.reel - S.t > .35) { s.k = 'chop'; s.at = S.t + .4; p.act = { k: 'chop', t: S.t }; p.hv = 0; return; }
    if (['chop', 'slash', 'thrust', 'back'].includes(s.k) && S.rand() < (is(p, 'hot-tempered') || is(p, 'brave') ? .22 : .13)) { s.h = 1; s.at += .5; p.hv = 1; p.act = { k: 'ready', t: S.t }; p.hit = (p.hit || 0) + .55; if (q.id === S.me && S.fight) S.fight.warn = s.at; } else p.hv = 0;
  };
  W.strike = function (p, q, a, c, k) {
    const S = this.sim, F = S.fight, mine = q.id === S.me && F, hv = p.hv; p.hv = 0; if (mine && F.roll > S.t) { F.rip = S.t + .9; F.note = ['Clean dodge. Hit back!', S.t + .9]; return; } const open = q.reel > S.t && !q.down;
    if (hv && !mine && !open && !q.down && !(q.stun > 0) && !q.up && S.rand() < S.wary50(q) * 1.7) { S.aside50(q, p); return; }
    if (open) { boost = 2; sever = c.age < 6; p.act = { k: 'finish', t: S.t - .25 }; S.fx.push({ kind: 'thud', x: q.x, z: q.z, soft: 1 }); } else if (hv) boost = 1.55; const act0 = q.act, st0 = p.stun; try { old.strike.call(this, p, q, a, c, k); } finally { boost = 1; sever = false; }
    if (q.act !== act0 && (q.act?.k === 'parry' || q.act?.k === 'shove') && S.byId.has(q.id)) { S.sway50(q, (hv ? .42 : k === 'chop' ? .26 : .17) * (PUSH[kind(p)] || 1) * (q.me.wear?.shield || q.guard ? .7 : 1), p); S.sway50(p, .1, q); } if (k === 'shove' || k === 'kick') S.sway50(q, .3, p); if (mine && p.stun > (st0 || 0) + .5) { F.rip = S.t + 1.3; F.note = ['Parried! Hit back now.', S.t + 1.3]; S.sway50(p, .45, q); }
  };
  W.wound = function (q, dmg, p, c, how, back, shot, cut, blew) {
    const S = this.sim, me = q.id === S.me && S.fight; if (boost !== 1 && p && p !== q) { dmg *= boost; cut = cut || sever; } if (me && S.fight.roll > S.t && !shot && !blew && p && p !== q) return; const r = old.wound.call(this, q, dmg, p, c, how, back, shot, cut, blew); if (p && p !== q && S.byId.has(q.id) && !q.down && q.hp > 0) S.sway50(q, Math.min(.6, dmg * (shot ? .5 : .95) * (shot ? 1 : PUSH[kind(p)] || 1)), p); if (me && p && p !== q && p.x !== undefined) { S.fight.hurt = [Math.atan2(p.x - q.x, p.z - q.z), S.t]; } return r;
  };
}
