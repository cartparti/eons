// People who want to live. In battle each picks one opponent and leaves the rest to their comrades, keeps the shield up between
// blows, does not run alone into a crowd, and falls back to bind a bad wound. At home the wounded see to themselves or find help.
import { is } from './lives.js';
import { LIGHT } from './happen.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
const CRY = { cover: ['Cover me!', 'I am hit! Take my place!', 'Hold them off me!'], in: ['I have this one!', 'Your turn to rest!', 'Behind me. Go!'], back: ['I am all right. I can still fight.', 'It is bound. Let me through.'], wait: ['Not alone. Wait for the others.', 'Together! Stay together!'], give: ['I yield! I yield!', 'Enough! I have children!', 'I put it down! Look, I put it down!'] };
const HURT = { self: ['Hold still. Just hold still.', 'It is not that deep. It is not that deep.', 'I need cloth. Anything.'], go: ['I need the healer.', 'Somebody help me to the healer.', 'It will not stop bleeding.'], help: ['Sit down. Let me look at that.', 'Who did this to you?', 'Press here. Hard.', 'Do not look at it. Look at me.'], ty: ['Thank you. I could not see it myself.', 'That feels better already.'] };
// what may not be interrupted, not even for this
const KEEP = new Set(['labour', 'born', 'cell', 'held', 'led', 'chained', 'captive', 'accused', 'condemned', 'lined', 'bed', 'cure', 'mend9', 'aid9', 'yield9', 'hide', 'flee9', 'self', 'trek', 'buried', 'snatch', 'spy', 'bandit', 'strikeback', 'tryst9', 'pow', 'headsman', 'delve', 'voyage', 'fans9', 'olymp']);
export function wits(Sim, War, Society, DO) {
  const S0 = Sim.prototype, W = War.prototype, P = Society.prototype, old = { pulse: W.pulse, soldier: W.soldier, second: S0.second };
  const fresh = p => !p.run && !p.shy9 && !p.down && !p.tank && !p.up && !p.climb && !p.crew && !p.post;
  Object.assign(W, {
    pulse(a, M) { old.pulse.call(this, a, M); if (a.state === 'fight' || a.state === 'siege' && a.stormed) this.pair9(a, M); else if (a.paired) { a.paired = 0; for (const p of M) { p.duel9 = undefined; p.aid8 = 0; } } },
    // who takes whom. One on one as long as there are enough of both; after that never more than two on the same enemy
    pair9(a, M) {
      const S = this.sim, E = (this.foesOf?.get(a.id) || []).filter(q => S.byId.has(q.id) && !q.down && (q.army || q.mil9)), L = M.filter(p => fresh(p) && !p.bow && !p.fall8), C = []; a.paired = 1; if (!E.length) { for (const p of L) p.duel9 = undefined; return; }
      for (const p of L) for (const q of E) { if (Math.abs((q.up || 0) - (p.up || 0)) > .3) continue; const d = hyp(q.x - p.x, q.z - p.z); if (d < 11) C.push([d + (q.run ? 5 : 0) - (p.duel9 === q.id ? .9 : 0) - (p.nem9 === q.id ? 6 : 0) - (q.duel9 === p.id ? .6 : 0), p, q]); } C.sort((x, y) => x[0] - y[0]);
      const had = new Map(), who = new Map(); for (const [, p, q] of C) if (!who.has(p.id) && !had.get(q.id)) { who.set(p.id, q); had.set(q.id, 1); }
      // the ones left over: help where a comrade is losing or where the enemy is strong, otherwise stand ready behind the line
      const bad = q => { const m = L.find(p => who.get(p.id) === q); return (m ? (m.hp < .6 ? 1.6 : 0) + ((q.me?.sol?.xp || 0) - (m.me.sol?.xp || 0)) * 2 : 0) + (q.nem9 ? .5 : 0) + (q.tank ? 9 : 0); };
      for (const [d, p, q] of C) if (!who.has(p.id) && had.get(q.id) < (q.tank ? 6 : 2) && (bad(q) > .7 || d < .75 || L.length > E.length * 2.2)) { who.set(p.id, q); had.set(q.id, had.get(q.id) + 1); }
      for (const p of L) { const q = who.get(p.id), was = p.duel9; p.duel9 = q ? q.id : 0; if (q && was === 0 && S.rand() < .12) S.lives.say(p, pickOf(CRY.in, S.rand), 3); if (!q) { let m = null, bd = 6; for (const o of L) if (o !== p && who.has(o.id)) { const d = hyp(o.x - p.x, o.z - p.z) + (o.back8 && o.back8 !== p.id ? 2 : 0); if (d < bd) { bd = d; m = o; } } p.aid8 = m ? m.id : 0; if (m) m.back8 = p.id; } else p.aid8 = 0; }
    },
    soldier(p, a, dt) {
      const S = this.sim, R = S.rand, hot = a.state === 'fight' || a.state === 'siege' && a.stormed; if (!hot || p.id === S.me || p.tank || p.up || p.climb || p.post || p.crew || p.run || p.shy9 || p.stun > 0 || p.burn > 0 || p.lo9 || p.vic8) { if (!hot && p.fall8) p.fall8 = 0; return old.soldier.call(this, p, a, dt); }
      const E = this.foesOf?.get(a.id) || [], see = () => { let n = null, d = 99, k = 0; for (const q of E) { if (q.down || !S.byId.has(q.id) || q.run) continue; const e = hyp(q.x - p.x, q.z - p.z); if (e < 1.3) k++; if (e < d) { d = e; n = q; } } p.n8 = n; p.nd8 = d; p.nk8 = k; }; if ((p.look8 = (p.look8 || 0) - dt) <= 0) { p.look8 = .2 + R() * .1; see(); let f = 0, x = 0, z = 0; for (const q of this.men(a)) if (q !== p && !q.run && !q.down) { const e = hyp(q.x - p.x, q.z - p.z); if (e < 1.8) f++; if (e < 6) { x += q.x; z += q.z; p.fn8 = (p.fn8 || 0) + 1; } } p.ff8 = f; p.fx8 = p.fn8 ? [x / p.fn8, z / p.fn8] : [a.x, a.z]; p.fn8 = 0; }
      const n = p.n8, nd = n && S.byId.has(n.id) && !n.down ? hyp(n.x - p.x, n.z - p.z) : 99, base = () => { p.job = 'war'; p.hit = (p.hit || 0) - dt; p.anim = null; }, face = q => { p.dir = Math.atan2(q.x - p.x, q.z - p.z); }, away = v => { const b = p.fx8, ux = n ? (p.x - n.x) / (nd || 1) : -Math.sin(a.dir), uz = n ? (p.z - n.z) / (nd || 1) : -Math.cos(a.dir), h = hyp(b[0] - p.x, b[1] - p.z) || 1, bx = ux * 1.2 + (h > .6 ? (b[0] - p.x) / h * .5 : 0), bz = uz * 1.2 + (h > .6 ? (b[1] - p.z) / h * .5 : 0), x0 = p.x, z0 = p.z; this.steer(p, p.x + bx, p.z + bz, v, dt); if (n && nd < 2.2) face(n); return hyp(p.x - x0, p.z - z0); };
      // badly hurt: get out of it, bind it, come back if it holds
      if (!p.fall8 && p.hp < .4 && !p.sw && (p.bind8 || 0) < 2 && !p.nem9 && !(p.wr9 > S.t) && !p.corner8 && R() < dt * (is(p, 'stubborn') || is(p, 'brave') ? 1.6 : 4)) { p.fall8 = S.t + 15; p.fb8 = 0; p.bound8 = 0; p.duel9 = 0; if (R() < .5) S.lives.say(p, pickOf(CRY.cover, R), 3); }
      if (p.fall8) {
        base(); p.sw = null; if (S.t > p.fall8 || p.hp > .72) { p.fall8 = 0; p.bind8 = 2; return; } if (nd < .55) { p.fb8 += dt; if (p.fb8 > 1.6) { p.fall8 = 0; p.corner8 = S.t + 5; if (this.give9(p, a, n)) return; } } else p.fb8 = Math.max(0, p.fb8 - dt);
        if (nd < 2.3) { p.bound8 = 0; p.pose = nd < 1.4 ? 5 : 0; away(nd < 1.2 ? 1.75 : 1.4); return; } p.mv = 0; p.pose = 0; p.anim = 'pat'; p.bound8 += dt; if (p.bound8 > 4.2) { S.bound(p); p.hp = Math.min(.7, p.hp + .24); p.fall8 = 0; p.bind8 = (p.bind8 || 0) + 1; p.nv = Math.max(p.nv || 0, .45); if (R() < .4) S.lives.say(p, pickOf(CRY.back, R), 3); } return;
      } if (p.corner8 && p.corner8 < S.t) p.corner8 = 0;
      if (p.hp < .3 && p.nk8 > 1 && p.ff8 < 1 && !p.sw && R() < dt * .5 && this.give9(p, a, n)) return;
      if (p.bow) return old.soldier.call(this, p, a, dt);
      // surrounded: give ground towards your own until it is even again
      if (p.nk8 > p.ff8 + 1 && !p.sw && !p.nem9 && !(p.gap8 > S.t) && !(p.wr9 > S.t)) { if (!(p.step8 > S.t)) { p.step8 = S.t + .9; p.gap8 = 0; } } if (p.step8) { if (p.step8 > S.t && nd < 1.5 && !p.sw) { base(); p.pose = 5; away(1.2); return; } p.step8 = 0; p.gap8 = S.t + 2.4; }
      const t = p.duel9 ? S.byId.get(p.duel9) : null;
      if (p.duel9 === 0 && !p.nem9 && !p.sw) {
        if (n && nd < .5) { p.foe = n; p.seek = .5; } // nobody waits for their turn with a blade at the throat
        else { const m = p.aid8 && S.byId.get(p.aid8), q = m?.duel9 && S.byId.get(m.duel9); base(); if (!m || !q || m.down) { if (n && nd < 3.4) { p.mv = 0; p.pose = 5; face(n); if (nd > 2) this.steer(p, n.x, n.z, 1, dt); return; } return old.soldier.call(this, p, a, dt); } const d = hyp(q.x - m.x, q.z - m.z) || 1, s = p.id % 2 ? .22 : -.22, x = m.x - (q.x - m.x) / d * .62 + (q.z - m.z) / d * s, z = m.z - (q.z - m.z) / d * .62 - (q.x - m.x) / d * s; if (hyp(x - p.x, z - p.z) > .22) { p.pose = 0; this.steer(p, x, z, hyp(x - p.x, z - p.z) > 1.4 ? 1.9 : .9, dt); } else { p.mv = 0; p.pose = 5; face(q); } return; }
      } else if (t && !t.down) {
        if (p.foe !== t && !p.sw) p.foe = t; p.seek = .5; const d = hyp(t.x - p.x, t.z - p.z);
        // do not be the first and only one to reach their line
        if (d > 1 && d < 3.6 && p.ff8 < 1 && !p.nem9 && !(p.go8 > S.t)) { let k = 0; for (const q of E) if (q !== t && !q.down && !q.run && hyp(q.x - t.x, q.z - t.z) < 1.4) k++; if (k > 1) { p.hold8 = (p.hold8 || 0) + dt; if (p.hold8 < 2.6) { if (p.hold8 <= dt * 1.5 && R() < .15) S.lives.say(p, pickOf(CRY.wait, R), 3); base(); p.pose = 5; p.mv = 0; face(t); return; } p.go8 = S.t + 6; p.hold8 = 0; } } else p.hold8 = 0;
      }
      old.soldier.call(this, p, a, dt); if (!p.army || p.down) return;
      // between two blows the guard goes up, and the feet do not stand still
      const f = p.foe; if (f && !p.sw && !p.bare && p.hit > .22 && !(p.dodge > S.t) && !p.anim) { const d = hyp(f.x - p.x, f.z - p.z); if (d < .8) { if (p.pose !== 5) p.pose = 5; const o = Math.sin(S.t * .9 + p.id * 1.7), u = Math.atan2(f.x - p.x, f.z - p.z), v = (d < .27 ? -.32 : 0) * dt, w = S.world, x = p.x + (Math.cos(u) * o * .16 * dt) + Math.sin(u) * v, z = p.z - (Math.sin(u) * o * .16 * dt) + Math.cos(u) * v, k = w.tile(x, z); if (w.okTile(k) && !w.block[k]) { p.x = x; p.z = z; } } }
    },
    // hands up. It is up to the other side what happens next
    give9(p, a, q) {
      const S = this.sim, e = q && this.army(q.army), R = S.rand; if (!e || p.id === S.me || p.id === a.cap || p.hp > .42 || p.wr9 > S.t || is(p, 'stubborn') || R() < (is(p, 'brave') ? .75 : is(p, 'proud') ? .6 : .3)) return false; S.lives.say(p, pickOf(CRY.give, R), 4); p.act = { k: 'yield', t: S.t }; const got = this.capture(e, S.civ(e.civ), S.civ(p.civ), [p], 1); if (got?.length) { p.duel9 = undefined; p.fall8 = 0; S.lives.log(p, `Surrendered to the ${S.civ(e.civ).name} to stay alive`); S.jot?.(`${p.name} lays down their weapon and is taken prisoner.`, p.civ, p); return true; } return false;
    },
  });
  // ---- away from the battlefield
  const bad = p => p.hp < .5 || p.gore > .45, clean = p => { p.gore = 0; };
  Object.assign(DO, { mend9: (p, q) => q.s === 'go' ? 'Going to the healer with a wound' : q.s === 'wait' ? 'Waiting for the healer' : 'Binding a wound', aid9: (p, q, S) => `Seeing to ${S.byId.get(q.id)?.name || 'somebody'}'s wounds` });
  Object.assign(S0, {
    // somebody who knows how, or at least a roof where such things are kept
    healerFor(p) { const c = this.civ(p.civ); let b = null, d = 40; for (const o of this.builds) if ((o.kind === 'healer' || o.kind === 'clinic') && o.done >= 1 && o.civ === p.civ) { const e = hyp(o.x - p.x, o.z - p.z); if (e < d) { d = e; b = o; } } if (b) return [b.x + Math.sin(b.face || 0) * 1.15, b.z + Math.cos(b.face || 0) * 1.15, 'b']; let q = null; d = 24; for (const o of this.people) if (o !== p && o.civ === p.civ && o.me.craft === 'healer' && !o.down && !o.army && !o.deep && !o.in && this.society.free(o)) { const e = hyp(o.x - p.x, o.z - p.z); if (e < d) { d = e; q = o; } } return q ? [q.x + .25, q.z, 'p', q.id] : null; },
    second() {
      old.second.call(this); this.later(() => {
        const so = this.society, R = this.rand; for (const p of this.people) {
          if (!(p.gore > .12) && p.hp > .62 || p.down || p.sea || p.deep || p.in || p.up || p.tend || p.id === this.me || p.age < 5 || p.hp <= 0 || p.scared > this.t || p.run || p.babe && p.hp > .4) continue; const W9 = this.openWounds(p); if (!W9.length && !(p.gore > .5) || p.mend8 > this.t) continue; if (p.stun > 0 || p.sw) continue;
          if (p.army) { const a = this.war.army(p.army); if (!a || ['fight', 'siege', 'rout', 'sack', 'form'].includes(a.state) || p.tank) continue; if (R() < .4) { p.mend8 = this.t + 25; p.patch8 = this.t + 4; } continue; } if (p.mission) { this.bound(p); p.hp = Math.min(1, p.hp + .08); p.mend8 = this.t + 40; continue; }
          const q = p.plot; if (q && KEEP.has(q.k) || p.held || p.me.pow || p.job === 'event' && !bad(p)) continue; if (!bad(p) && q && !LIGHT.has(q.k) && R() > .25) continue; const wolf = this.fauna.list.some(b => b.man === p.id); if (wolf || so.danger(this.civ(p.civ) || {})) continue;
          p.carry = null; p.path = null; if (q) so.end(p); so.begin(p, { k: 'mend9', s: 'bind' }); p.mend8 = this.t + 30;
        }
      });
    },
  });
  { const act = W.act; W.act = function (p, dt) { if (p.patch8 > this.sim.t && p.army && !p.sw) { p.mv = 0; p.anim = 'pat'; if (p.patch8 - this.sim.t < dt * 1.5) { p.patch8 = 0; this.sim.bound(p); p.hp = Math.min(1, p.hp + .14); p.anim = null; } return; } return act.call(this, p, dt); }; }
  P.on_mend9 = function (p, q, c, dt) {
    const S = this.sim, R = this.R; if (q.t > 130) return this.end(p); p.mv = 0; if (q.s === 'bind') {
      if (!q.c) { q.c = 1; if (R() < .4) this.say(p, pickOf(HURT.self, R), 4); // whoever stands near and cares comes over
        const h = S.people.find(o => o !== p && o.age > 13 && o.id !== S.me && this.free(o) && hyp(o.x - p.x, o.z - p.z) < 5 && !S.war.hostile(o.civ, p.civ) && ((p.me.ties[o.id] || 0) > .2 || o.me.craft === 'healer' || is(o, 'kind'))); if (h) { this.begin(h, { k: 'aid9', id: p.id }); q.by = h.id; } }
      const h = q.by && S.byId.get(q.by); if (h?.plot?.k === 'aid9' && h.plot.id === p.id) { p.anim = 'sit'; if (q.t > 26) q.by = 0; return; } q.b = (q.b || 0) + dt; p.anim = q.b < 1 ? 'squat' : 'pat'; if (q.b < 5) return; const med = (p.me.bag || []).findIndex(i => i.t === 'med'); if (med >= 0) { S.takeOut?.(p, p.me.bag[med]); p.hp = Math.min(1, p.hp + .5); S.bound(p); return this.end(p); } S.bound(p); p.hp = Math.min(1, p.hp + .12); if (p.hp > .6) return this.end(p); const t = S.healerFor(p); if (!t) { p.mend8 = S.t + 60; return this.end(p); } q.s = 'go'; q.x = t[0] + R() * .3; q.z = t[1] + R() * .3; q.doc = t[3] || 0; q.t = 0; if (R() < .5) this.say(p, pickOf(HURT.go, R), 4); return;
    }
    if (q.s === 'go') { if (q.lost || p.stuck > 5) return this.end(p); if (this.walk(p, q.x, q.z, Math.min(.7, S.gait(p) * .7), dt) || q.doc && hyp(q.x - p.x, q.z - p.z) < .6) { q.s = 'wait'; q.w = 0; let d = q.doc && S.byId.get(q.doc); if (!d) d = S.people.filter(o => o.civ === p.civ && o !== p && o.me.craft === 'healer' && !o.in && this.free(o) && o.id !== S.me).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0]; if (d && this.free(d) && d.id !== S.me) { this.begin(d, { k: 'aid9', id: p.id, doc: 1 }); q.by = d.id; } } return; }
    q.w += dt; p.anim = 'sit'; const h = q.by && S.byId.get(q.by); if (h?.plot?.k === 'aid9' && q.w < 40) return; if (q.w > 9) { p.hp = Math.min(1, p.hp + .25); clean(p); S.lives.feel(p, 'I slept at the healer until the pain let go', .05); this.end(p); }
  };
  P.on_aid9 = function (p, q, c, dt) {
    const S = this.sim, R = this.R, v = S.byId.get(q.id); if (!v || v.plot?.k !== 'mend9' || v.down || q.t > 45 || q.lost) return this.end(p); if (!q.at) { if (this.walk(p, v.x + .24, v.z + .04, 1.35, dt) || hyp(v.x - p.x, v.z - p.z) < .36) { q.at = q.t; if (R() < .7) this.say(p, pickOf(HURT.help, R), 4); } return; }
    p.mv = 0; p.dir = Math.atan2(v.x - p.x, v.z - p.z); v.dir = p.dir + Math.PI; p.anim = 'gather'; if (q.t - q.at < 6) return; const doc = p.me.craft === 'healer'; S.bound(v); v.hp = Math.min(1, v.hp + (doc ? .5 : .28)); if (doc) p.me.healed = (p.me.healed || 0) + 1; S.lives.tie(v, p, .14); S.lives.tie(p, v, .06); S.lives.feel(v, `${p.name} took care of my wounds`, .12); if (R() < .5) this.say(v, pickOf(HURT.ty, R), 4); this.end(v); this.end(p);
  };
}
