// Carrying a child, giving birth, and the first year of a life. A child is on its way for most of a year, comes into the world on a bed with people around it,
// and is carried in arms or on a back until it can sit up and crawl.
import { YEAR } from './config.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0];
export const TERM = YEAR * .75, BABE = 1.15;
// how far along: 0 at the start, 1 on the day
export const along = (p, t) => p.me.due ? Math.max(0, Math.min(1, 1 - (p.me.due - t) / TERM)) : 0;
const SAY = {
  carry: ['It kicked! Feel, here.', 'My back. My poor back.', 'I am eating for two. Pass that.', 'I cannot see my own feet.', 'If it is a girl, my grandmother\'s name.', 'Not long now, little one.', 'I sing to it at night. Do not tell anyone.', 'Everyone keeps touching my belly.', 'It hiccups. Did you know they hiccup?'],
  start: ['It is time. It is time!', 'Now. It is now!', 'Get someone. Quickly!', 'Oh. Oh, here we go.'], pain: ['Aaah!', 'I cannot!', 'Do not let go of my hand.', 'How much longer?', 'Never again!', 'Breathe... breathe...'],
  help: ['Breathe with me. In, and out.', 'I can see the head!', 'You are doing so well.', 'One more. One more push!', 'Fetch warm water.', 'I have done this many times. Look at me.'], mate: ['I am here. I am right here.', 'Squeeze as hard as you like.', 'You are the bravest person I know.', 'Is it meant to take this long?', 'Tell me what to do. Anything.'],
  born: ['Look at those tiny fingers.', 'Hello, you.', 'You were worth every second.', 'Shh, shh. I have got you.'], glad: ['It is a', 'We have a'], cry: ['Waaah!', 'Waaaaah!', 'Eh... eh... waaah!'],
};
export function births(Sim, Lives, Society, DO) {
  const L0 = Lives.prototype, S0 = Sim.prototype, P = Society.prototype, old = { birth: L0.birth, live: S0.live, second: P.second, end: P.end };
  Object.assign(DO, { labour: (p, q) => q.s === 'go' ? 'Going to lie down: the baby is coming' : q.s === 'lie' ? 'Giving birth' : 'Holding her newborn child', attend: (p, q, S) => `${q.i ? 'Holding the hand of' : 'Helping'} ${S.byId.get(q.id)?.name || 'a mother'}${q.i ? '' : ' give birth'}` });
  // a couple learn that a child is coming
  L0.birth = function (c, F) {
    const S = this.sim, R = this.R, L = F.filter(p => p.me.sex && p.age >= 18 && p.age < 45 && !p.me.due && !p.army && !p.mission && !p.down && this.ready(p) && !(p.me.last > S.t - YEAR * (c.pop < 45 ? .5 : .9))); if (!L.length) return null; { const n = F.filter(p => p.me.due).length; if (n > F.length * (c.pop < 45 ? .2 : .13) || c.pop + n >= c.room) return null; }
    const m = pickOf(L, R), d = this.loved(m); m.me.due = Math.round(S.t + TERM * (.9 + R() * .2)); m.me.sire = d?.id || 0; m.guard = m.guard && m.me.craft === 'warrior' ? m.guard : false; this.feel(m, 'I am going to have a child', .3); if (d) { this.feel(d, `${m.name} is with child. I am going to be a father`, .3); if (hyp(d.x - m.x, d.z - m.z) < 6) this.say(d, 'Really? Truly? Oh, come here.', 6); } return null;
  };
  // the child itself
  L0.deliver = function (m) {
    const S = this.sim, c = S.civ(m.civ), d = m.me.sire && S.byId.get(m.me.sire), mate = m.me.mate; m.me.mate = d ? [d.id, d.name] : null; const F = [m]; m.me.last = -9999; const r = this.sim.rand; let p; p = old.birth.call(this, c, F); m.me.mate = mate; if (!p) { p = S.addPerson(c, m.x, m.z, 0, m, d || undefined); m.me.kids.push([p.id, p.name]); p.me.ties[m.id] = m.me.ties[p.id] = 1; }
    m.me.due = 0; m.me.sire = 0; m.me.last = Math.round(S.t); p.x = m.x; p.z = m.z; p.age = 0; p.arms = m.id; m.babe = p.id; S.stats.born++; return p;
  };
  // who carries a little one now: the mother if she can, then the father, then kin, then anyone kind enough
  S0.bearer = function (p) {
    const ok = h => h && !h.dead && h.civ === p.civ && !h.army && !h.mission && !h.down && !h.held && !h.me.jail && (!h.babe || h.babe === p.id || !this.byId.has(h.babe) || this.byId.get(h.babe).arms !== h.id), g = i => { const h = i && this.byId.get(i); return ok(h) ? h : null; }; let h = g(p.arms); if (h && (h.id === p.me.mom?.[0] || this.t % 9 > .3)) return h;
    h = g(p.me.mom?.[0]) || g(p.me.dad?.[0]) || h; if (h) return h; let b = null, bs = 30; for (const q of this.people) if (q.civ === p.civ && q.age > 13 && ok(q)) { const s = hyp(q.x - p.x, q.z - p.z) - (this.lives.kin(p, q) ? 12 : 0) - (is(q, 'kind') ? 4 : 0) + (q.babe ? 99 : 0); if (s < bs) { bs = s; b = q; } } return b;
  };
  S0.live = function (p, dt) {
    if (p.age >= BABE) { if (p.arms) { const h = this.byId.get(p.arms); if (h?.babe === p.id) h.babe = 0; p.arms = 0; p.x += .16; p.job = 'idle'; p.timer = 3; } if (p.babe && !(this.byId.get(p.babe)?.arms === p.id)) p.babe = 0; return old.live.call(this, p, dt); }
    if (p.hp <= 0) return old.live.call(this, p, dt); const h = this.bearer(p); if (!h) { p.arms = 0; return old.live.call(this, p, dt); }
    const was = p.arms; if (was !== h.id) { const o = this.byId.get(was); if (o?.babe === p.id) o.babe = 0; p.arms = h.id; } h.babe = p.id; p.age += dt / YEAR; p.x = h.x; p.z = h.z; p.dir = h.dir; p.path = null; p.plot = null; p.job = 'idle'; p.sea = 0; p.mv = 0; p.me.care = Math.min(1, (p.me.care ?? .5) + dt * .004); if (this.rand() < dt * .006) this.lives.say(p, pickOf(SAY.cry, this.rand), 3);
  };
  Object.assign(P, {
    // where a mother lies down: the doctor's, her own door, or a quiet corner near the fire
    bedside(m, c) {
      const S = this.sim, w = S.world, B = S.builds.filter(b => b.civ === c.id && b.done >= 1), spot = (b, u, v) => { const f = b.face || 0, s = Math.sin(f), o = Math.cos(f); return { x: b.x + o * u + s * v, z: b.z - s * u + o * v, d: f }; }, busy = (x, z) => S.people.some(q => q !== m && q.plot?.k === 'labour' && hyp(q.plot.x - x, q.plot.z - z) < .7), free = (x, z) => { const k = w.tile(x, z); return w.wd[k] < .05 && !w.block[k] && !w.road[k] && !busy(x, z) && (!w.at[k] || w.at[k].kind === 'house' || w.at[k].kind === 'clinic' || w.at[k].kind === 'healer'); };
      const heal = B.find(b => b.kind === 'clinic' || b.kind === 'healer'), own = B.find(b => b.kind === 'house' && (b.own?.includes?.(m.id) || b.own === m.id)), near = B.filter(b => b.kind === 'house').sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[0];
      for (const b of [heal, own, near]) if (b && hyp(b.x - m.x, b.z - m.z) < 26) for (const u of [-.55, .55, 0]) for (const v of b === heal ? [1.25, 1.5] : [1.12, 1.3]) { const q = spot(b, u, v); if (free(q.x, q.z)) return q; }
      const X = c.trek ? m.x : c.x, Z = c.trek ? m.z : c.z; for (let n = 0; n < 40; n++) { const a = this.R() * 6.28, r = 1.7 + n * .09, x = X + Math.sin(a) * r, z = Z + Math.cos(a) * r; if (w.dry(x | 0, z | 0) && !w.at[w.tile(x, z)] && w.ts[w.tile(x, z)] < 1 && free(x, z)) return { x, z, d: a + 3.1416 }; } return { x: m.x, z: m.z, d: m.dir || 0 };
    },
    second() { old.second.call(this); this.sim.later(() => this.expecting()); },
    expecting() {
      const S = this.sim, R = this.R; for (const m of S.people) { if (!m.me.due) continue; const c = S.civ(m.civ); if (!c) continue; const u = along(m, S.t); if (u > .35 && !m.army && R() < .02) S.lives.say(m, pickOf(SAY.carry, R), 5); if (u > .7 && m.guard) m.guard = false;
        if (S.t < m.me.due || m.army || m.mission || m.sea || m.down || m.haul || m.plot && ['labour', 'held', 'captive', 'cell'].includes(m.plot.k) || c.trek && c.trek.s === 'walk' && !(c.trek.s = 'rest', c.trek.w = S.t + 45)) continue; if (this.danger(c) && S.t < m.me.due + 60) continue; this.confine(m, c); }
    },
    confine(m, c) {
      const S = this.sim, R = this.R, at = this.bedside(m, c); if (m.plot) this.end(m); m.carry = null; m.run = 0; m.up = 0; this.begin(m, { k: 'labour', s: 'go', x: at.x, z: at.z, d: at.d }); S.lives.say(m, pickOf(SAY.start, R), 6); S.moment('labour', at.x, at.z, 6, `${m.name}'s child is coming`, m.id);
      const F = S.people.filter(q => q.civ === c.id && q !== m && q.age > 17 && !q.army && !q.mission && !q.down && !q.babe && !q.me.due && !q.sea && hyp(q.x - at.x, q.z - at.z) < 26 && (!q.plot || ['fun', 'chatter', 'dine', 'date', 'trek', 'homework', 'dig'].includes(q.plot.k))), mate = F.find(q => q.id === m.me.mate?.[0]), wise = F.filter(q => q !== mate && !q.sick).sort((a, b) => (a.me.craft === 'healer' ? 0 : a.me.sex ? 3 : 14) + hyp(a.x - at.x, a.z - at.z) * .3 - (a.age > 34 ? 2 : 0) - (b.me.craft === 'healer' ? 0 : b.me.sex ? 3 : 14) - hyp(b.x - at.x, b.z - at.z) * .3 + (b.age > 34 ? 2 : 0))[0];
      [wise, mate].forEach((q, i) => { if (!q) return; if (q.plot) this.end(q); q.carry = null; this.begin(q, { k: 'attend', id: m.id, i }); if (i) S.lives.say(q, 'I am coming!', 4); });
    },
    on_labour(p, q, c, dt) {
      const S = this.sim, R = this.R; if (q.s === 'go') { if (this.walk(p, q.x, q.z, S.gait(p) * .7, dt) || q.lost || p.stuck > 3 || q.t > 45) { if (hyp(p.x - q.x, p.z - q.z) > .8) { q.x = p.x; q.z = p.z; } q.s = 'lie'; q.at = q.t; } return; }
      p.mv = 0; p.x = q.x; p.z = q.z; p.dir = q.d; p.up = .035; const u = q.t - q.at;
      if (q.s === 'lie') { p.anim = 'labour'; S.lives.show(p, 'pain', 2); if (R() < dt * .22) S.lives.say(p, pickOf(SAY.pain, R), 2.5); if (u > 17 + (p.id % 6)) this.born(p, q, c); return; }
      p.anim = 'nurse'; if (u > 14) { p.up = 0; this.end(p); }
    },
    born(p, q, c) {
      const S = this.sim, R = this.R, L = S.lives, k = L.deliver(p), aid = S.people.filter(o => o.plot?.k === 'attend' && o.plot.id === p.id && o.plot.at), wise = aid.find(o => !o.plot.i); q.s = 'born'; q.at = q.t; L.say(p, pickOf(SAY.born, R), 6); L.say(k, SAY.cry[1], 4); L.show(p, 'love', 14); S.fx.push({ kind: 'love', x: p.x, z: p.z }); for (const o of aid) { L.show(o, 'joyful', 10); if (o.plot.i) L.say(o, `${pickOf(SAY.glad, R)} ${k.me.sex ? 'daughter' : 'son'}!`, 5); else { L.log(o, `Brought ${k.name} into the world`); o.me.born = (o.me.born || 0) + 1; } }
      if (c.age < 5 && !(wise?.me.craft === 'healer') && R() < .007 * (p.sick ? 3 : 1)) { p.hp = 0; p.how = 'childbirth'; S.note(`${p.name} of ${c.name} dies bringing ${k.name} into the world.`, c, p.x, p.z); } else p.hp = Math.max(.35, p.hp - .15);
      const folk = S.people.filter(o => o.civ === c.id && o.age < 1).length; if (!c.first) { c.first = k.id; S.note(`${k.name} is the first child born to the ${c.name}.`, c, p.x, p.z, 'peace'); } else if (c.gov && [p.id, p.me.mate?.[0]].includes(c.gov.id)) S.note(`A child is born to the ruling family of ${c.name}: ${k.name}.`, c, p.x, p.z, 'peace'); return folk;
    },
    on_attend(p, q, c, dt) {
      const S = this.sim, R = this.R, m = S.byId.get(q.id), o = m?.plot; if (!m || o?.k !== 'labour' || q.lost || q.t > 90) return this.end(p); const f = o.d, s = Math.sin(f), n = Math.cos(f), [u, v] = q.i ? [.2, -.1] : [.05, .32], x = o.x + n * u + s * v, z = o.z - s * u + n * v;
      if (!q.at) { if (this.walk(p, x, z, S.gait(p) * 1.5, dt) || hyp(p.x - x, p.z - z) < .12 || p.stuck > 3) q.at = q.t; return; } p.mv = 0; p.dir = Math.atan2(o.x - s * .1 - p.x, o.z - n * .1 - p.z); if (o.s === 'born') { const e = o.t - (o.at || 0); p.anim = e < 3 ? 'clap' : q.i ? 'handhold' : e < 7 ? 'brow' : 'folded'; if (!q.i && e > 9) this.end(p); return; }
      p.anim = o.s === 'lie' ? q.i ? 'handhold' : 'midwife' : 'wring'; if (o.s === 'lie' && R() < dt * .1) this.say(p, pickOf(q.i ? SAY.mate : SAY.help, R), 3.5);
    },
    end(p) { const k = p.plot?.k; if (k === 'labour') p.up = 0; old.end.call(this, p); },
  });
}
