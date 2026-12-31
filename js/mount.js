// A mount of your own when you play as somebody: buy one, or walk up to a wild one and win it over. Later eras have wheels.
import { YEAR } from './config.js';
import { ANIMALS } from './config.js';
import { RIDE } from './travel.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, r1 = v => Math.round(v * 10) / 10;
const PACE = { horse: 4.4, camel: 3.9, caribou: 4.1, bike: 3.5, moto: 6.2, motor: 5, car: 6.6 }, NAME = { horse: 'horse', camel: 'camel', caribou: 'reindeer', bike: 'bicycle', moto: 'motorbike', motor: 'motor car', car: 'car' }, BEAST = new Set(['horse', 'camel', 'caribou']), WHEELS = [['bike', 14, 5], ['moto', 45, 7], ['motor', 60, 6, 6], ['car', 80, 7]], SIDE = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
const kind = m => BEAST.has(m.sp) ? 'horse' : m.sp;
export function mounts(Sim, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, old = { step: S0.step, end: P.end, around: S0.around, deed: S0.deed, resolve: S0.resolve, die: S0.die, embody: S0.embody, gait: S0.gait, save: S0.save, faceUp: S0.faceUp, doing: P.doing };
  Object.assign(S0, {
    // how fast you go while you are up there, or nothing on foot
    pace9(p) { return p.rd47 && p.me.mnt9 ? PACE[p.me.mnt9.sp] : 0; },
    gait(p) { return p.id === this.me && p.plot?.own47 && p.ride && p.me.mnt9 ? PACE[p.me.mnt9.sp] * .85 : old.gait.call(this, p); },
    up9(p) { const m = p.me.mnt9; if (!m) return; p.rd47 = 1; p.park9 = null; p.ride = kind(m); p.steed9 = kind(m) === 'horse' ? m.sp : 0; },
    down9(p) { const m = p.me.mnt9; if (!p.rd47) return; p.rd47 = 0; p.ride = 0; p.steed9 = 0; if (m) { m.x = r1(p.x); m.z = r1(p.z); m.d = r1(p.dir || 0); const s = (p.dir || 0) + 1.57, w = this.world, x = p.x + Math.sin(s) * .4, z = p.z + Math.cos(s) * .4, k = w.tile(x, z); if (!w.block[k] && w.wd[k] < .2) { p.x = x; p.z = z; } } },
    rideWord9(p) { const m = p.me.mnt9; if (!m || p.age < 8 || p.deep || p.sea || p.in || p.down || p.army || p.mission || this.duo || this.fight) return ''; if (p.rd47) return 'Get off'; const d = hyp(m.x - p.x, m.z - p.z); return d < 1.7 ? 'Get on' : BEAST.has(m.sp) && !m.call && d < 170 ? `Call your ${NAME[m.sp]}` : ''; },
    // the one button
    ride9(p) {
      const m = p.me.mnt9, w = this.world; if (!m) return 'You have no mount.'; if (p.rd47) { this.down9(p); return ''; } if (p.deep || p.sea || p.in) return 'Not in here.'; if (p.army || p.mission) return 'You are with the army now.'; if (p.down) return 'You cannot get up.'; const d = hyp(m.x - p.x, m.z - p.z);
      if (d < 1.7) { if (w.wd[w.tile(p.x, p.z)] > .4) return 'Not in the water.'; const so = this.society; if (this.duo) this.unface(); if (p.plot?.k !== 'self') { if (p.plot) so.end(p); so.begin(p, { k: 'self' }); } if (p.plot) p.plot.do = null; p.x = m.x; p.z = m.z; m.call = 0; this.up9(p); return ''; }
      if (!BEAST.has(m.sp)) return this.where9(p, m); if (d > 170) return `Your ${NAME[m.sp]} is too far away to hear you. ${this.where9(p, m)}`; m.call = 1; m.ct = this.t; if (d > 26) { const a = Math.atan2(m.x - p.x, m.z - p.z); for (let r = 24; r > 4; r -= 3) { const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, k = w.tile(x, z); if (!w.inside(x | 0, z | 0) || w.wd[k] > .2 || w.block[k]) continue; m.x = x; m.z = z; break; } } this.lives.say(p, 'Come here! Come!', 3); return '';
    },
    where9(p, m) { const d = hyp(m.x - p.x, m.z - p.z), a = (Math.atan2(m.x - p.x, -(m.z - p.z)) / 6.2832 + 1) % 1; return `It stands ${Math.round(d)} steps ${SIDE[Math.round(a * 8) % 8]} of you.`; },
    // what can be had here: a line of text, or something to press
    mounts47(p) {
      const m = p.me.mnt9, c = this.nearest?.(p.x, p.z, 26) || null, O = [], home = this.civ(p.civ), g = p.me.gold || 0, so = this.society; if (p.age < 8) return [{ t: 'You are too small to ride.' }];
      if (m) { const n = NAME[m.sp]; O.push({ t: p.rd47 ? `You are on your ${n}.` : `Your ${n}. ${this.where9(p, m)}` }); if (!p.rd47 && hyp(m.x - p.x, m.z - p.z) < 1.7) O.push({ n: `Get on your ${n}`, f: () => this.ride9(p) }); else if (!p.rd47 && BEAST.has(m.sp)) O.push({ n: `Call your ${n}`, f: () => this.ride9(p) }); if (c && !c.gone) O.push({ n: `Sell it to ${c.name} (${this.worth9(m)} gold)`, f: () => { this.down9(p); const v = this.worth9(m); p.me.mnt9 = null; p.park9 = null; if (BEAST.has(m.sp)) { const h = this.herd9(c); if (h.sp === m.sp) h.n++; } p.me.gold = r1(g + v); this.fx.push({ kind: 'earn', v }); return ''; }, ok: 'Sold.' }); return O; }
      if (c && !c.gone && !this.war.hostile(c.id, p.civ)) { const A = c.age || 0, buy = (sp, cost) => ({ n: `Buy a ${NAME[sp]} in ${c.name} (${cost} gold)`, f: () => { if ((p.me.gold || 0) < cost) return `That costs ${cost} gold. You have ${r1(p.me.gold || 0)}.`; if (p.deep || p.in) return 'Go outside first.'; if (BEAST.has(sp)) { const h = this.herd9(c); if (this.tame9(c) < 1) return 'They have none left.'; h.n--; } p.me.gold = r1(p.me.gold - cost); this.own47(p, sp); this.lives.feel(p, BEAST.has(sp) ? 'We are going to see the world, the two of us' : 'Look at it shine', .25); return ''; }, ok: `It is yours. Press Get on.` });
        const n = this.tame9(c), sp = this.herd9(c).sp; if (n > 0) O.push(buy(sp, Math.max(6, 10 + A * 2 - Math.min(4, n)))); for (const [k, cost, a, z = 9] of WHEELS) if (A >= a && A <= z) O.push(buy(k, cost)); if (!n) O.push({ t: `${c.name} has no tame animals to sell.` }); } else O.push({ t: 'Go to a friendly town to buy one.' });
      const a = this.wild47(p); O.push({ t: a ? `Or tame a wild one: ${ANIMALS[a.sp].name.toLowerCase().replace(/^wild /, '')}, ${Math.round(hyp(a.x - p.x, a.z - p.z))} steps ${SIDE[Math.round((Math.atan2(a.x - p.x, -(a.z - p.z)) / 6.2832 + 1) % 1 * 8) % 8]} of you. Walk up slowly.` : 'Wild horses, camels and reindeer can be tamed too, if you find one.' }); return O;
    },
    worth9(m) { return BEAST.has(m.sp) ? 7 : Math.round((WHEELS.find(w => w[0] === m.sp)?.[1] || 10) * .5); },
    own47(p, sp) { const w = this.world; let x = p.x, z = p.z; for (let n = 0; n < 12; n++) { const a = n * .9, X = p.x + Math.sin(a) * .8, Z = p.z + Math.cos(a) * .8, k = w.tile(X, Z); if (!w.block[k] && !w.at[k] && w.wd[k] < .2) { x = X; z = Z; break; } } p.me.mnt9 = { sp, x: r1(x), z: r1(z), d: 0, y: this.year }; this.lives.log(p, `Got a ${NAME[sp]} of their own`); },
    wild47(p, r = 130) { let b = null, d = r; for (const a of this.fauna.list) { if (!BEAST.has(ANIMALS[a.sp].id) || a.rogue || a.gone) continue; const e = hyp(a.x - p.x, a.z - p.z); if (e < d) { d = e; b = a; } } return b; },
    around(p) { const o = old.around.call(this, p); if (p.deep || p.age < 12 || p.id !== this.me || p.rd47 || p.me.mnt9 || p.army) return o; const a = this.wild47(p, 3.2); if (a) { o.push([-.6, 'win47', `Tame the ${ANIMALS[a.sp].name.toLowerCase()}`, a]); o.sort((a, b) => a[0] - b[0]); } return o; },
    deed(p, k, v) {
      if (p.rd47 && k !== 'talk' && k !== 'greet8') this.down9(p); if (k !== 'win47') return old.deed.call(this, p, k, v); const so = this.society, a = v, id = ANIMALS[a.sp].id; if (p.plot?.k !== 'self') { if (p.plot) so.end(p); so.begin(p, { k: 'self' }); }
      p.plot.do = { say: `Winning the trust of a wild ${NAME[id]}`, anim: 'hold', len: 9, t: 0, n: 0, end() {}, tick: (q, dt) => { const D = q.plot?.do; if (!D) return; if (!this.fauna.list.includes(a)) { q.plot.do = null; return; } const d = hyp(a.x - q.x, a.z - q.z); a.moving = 0; a.run = 0; a.wait = .7; q.dir = Math.atan2(a.x - q.x, a.z - q.z); q.anim = D.t % 6 < 3 ? 'squat' : 'hold'; if (d > 1) { q.x += (a.x - q.x) / d * dt * .5; q.z += (a.z - q.z) / d * dt * .5; q.mv = 1; q.anim = null; } if (D.t < D.len) return; q.plot.do = null; q.anim = null; if (this.rand() < .7 + (q.me.craft === 'rancher' ? .2 : 0)) { this.fauna.remove(a); this.own47(q, id); q.me.mnt9.x = r1(a.x); q.me.mnt9.z = r1(a.z); this.lives.feel(q, 'It eats out of my hand', .3); this.tellYou(q, `The ${NAME[id]} trusts you now. It is yours.`); } else { this.lives.say(q, 'Ow! It kicked me.', 3); a.wait = 0; this.tellYou(q, 'It shies away. Try again, gently.'); } } }; return '';
    },
    faceUp(p, o) { if (p.rd47) this.down9(p); return old.faceUp.call(this, p, o); },
    // a long way on your own animal: no packing, no waiting for others
    resolve(p, k, v) {
      const m = p.me.mnt9, near = m && (p.rd47 || hyp(m.x - p.x, m.z - p.z) < 14), w = this.world; if (k === 'travel' && v && this.war.hostile(v.id, p.civ)) return `You are at war with ${v.name}. They would not let you in.`; if (k !== 'travel' || !near || !v || w.region[w.tile(v.x, v.z)] !== w.region[w.tile(p.x, p.z)] || p.army || p.deep || p.in) { if (p.rd47 && k !== 'auto') this.down9(p); return old.resolve.call(this, p, k, v); }
      const so = this.society; p.rd47 = 0; if (p.plot) so.end(p); so.begin(p, { k: 'travel', to: v.id, why: 'visit', s: 'out', i: 0, ready9: 1, own47: 1, rk: kind(m), food9: 999 }); if (p.plot?.k !== 'travel') return 'Not right now.'; p.park9 = null; m.call = 0; p.ride = kind(m); p.steed9 = kind(m) === 'horse' ? m.sp : 0; this.auto = true; return '';
    },
    step(dt) {
      old.step.call(this, dt); const p = this.hero; if (!p) return; const m = p.me.mnt9; if (!m) { if (p.rd47) { p.rd47 = 0; p.ride = 0; p.steed9 = 0; } p.park9 = null; return; } const q = p.plot;
      if (q?.own47) { p.park9 = null; const k = q.park; if (k) { m.x = r1(k[0]); m.z = r1(k[1]); m.d = r1(k[2]); } else { m.x = r1(p.x); m.z = r1(p.z); m.d = r1(p.dir || 0); if (p.ride && kind(m) === 'horse') p.steed9 = m.sp; } return; }
      if (p.rd47) { if (this.auto || p.deep || p.sea || p.in || p.down || p.army || p.mission || this.duo || this.fight || q && (q.k !== 'self' || q.do)) this.down9(p); else { p.ride = kind(m); p.steed9 = kind(m) === 'horse' ? m.sp : 0; m.x = r1(p.x); m.z = r1(p.z); m.d = r1(p.dir || 0); if (p.anim) p.anim = null; return; } }
      if (m.call) { const d = hyp(p.x - m.x, p.z - m.z), w = this.world; if (d < 1 || this.t - m.ct > 25 || p.deep || p.in) m.call = 0; else { const s = Math.min(d, 2.6 * dt), a = Math.atan2(p.x - m.x, p.z - m.z); let ok = 0; for (const e of [0, .6, -.6, 1.2, -1.2, 1.7, -1.7]) { const x = m.x + Math.sin(a + e) * s, z = m.z + Math.cos(a + e) * s, k = w.tile(x, z), f = w.tile(x + Math.sin(a + e) * .3, z + Math.cos(a + e) * .3); if (w.block[k] || w.block[f] || w.wd[k] > .5) continue; m.x = x; m.z = z; m.d = a + e; ok = 1; break; } if (!ok) { m.x += Math.sin(a) * s; m.z += Math.cos(a) * s; } } }
      const k = p.park9; if (k) { k[0] = m.x; k[1] = m.z; k[2] = m.d; k[3] = kind(m); k[4] = m.call; } else p.park9 = [m.x, m.z, m.d, kind(m), m.call];
    },
    // whoever carries on after you gets it
    die(p, ...a) { const m = p.id === this.me ? p.me.mnt9 : null, r = old.die.call(this, p, ...a); if (m) this.left47 = [m, p, this.t]; return r; },
    embody(p) { const o = this.hero; if (o?.rd47) this.down9(o); if (o) o.park9 = null; const r = old.embody.call(this, p), L = this.left47; if (p && L && this.t - L[2] < 400) { const d = L[1]; if (!p.me.mnt9 && (this.lives.kin(p, d) || p.me.mate?.[0] === d.id || d.me.mate?.[0] === p.id)) p.me.mnt9 = L[0]; this.left47 = null; } return r; },
    save() { const m = this.hero?.me.mnt9, c = m?.call, x = m?.x, z = m?.z; if (m) { m.call = 0; m.x = r1(x); m.z = r1(z); } const d = old.save.call(this); if (m) { m.call = c; m.x = x; m.z = z; } return d; },
  });
  P.doing = function (p) { return p.rd47 && p.me.mnt9 && p.plot?.k === 'self' ? `Riding ${kind(p.me.mnt9) === 'horse' ? `their ${NAME[p.me.mnt9.sp]}` : `on their ${NAME[p.me.mnt9.sp]}`}` : old.doing.call(this, p); };
  // taking the reins again in the middle of a journey: you stay in the saddle
  P.end = function (p) { const q = p.plot, up = q?.own47 && p.ride && p.id === this.sim.me && !p.down && !p.dead; const r = old.end.call(this, p); if (up && p.me.mnt9) { p.rd47 = 1; p.ride = kind(p.me.mnt9); p.steed9 = p.ride === 'horse' ? p.me.mnt9.sp : 0; } return r; };
}
