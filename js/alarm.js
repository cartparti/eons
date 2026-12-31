// Nobody walks past a blade. People who see an enemy run, hide, pick up whatever is at hand, or go down on their knees.
// And whoever wins has to decide what to do with those who gave up.
import { is, him } from './lives.js';
import { klass } from './pack.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
const FAR = new Set(['bow', 'gun', 'pistol']), BOUND = new Set(['captive', 'pow', 'lined', 'held', 'labour', 'chained', 'led', 'cell', 'accused', 'condemned', 'yield9', 'strikeback', 'trek', 'buried']);
const SAY = {
  run: ['Soldiers! SOLDIERS!', 'Run! Get inside!', 'They are here!', 'Leave it! Leave everything!', 'Take the children!', 'Bar the door!', 'Do not look back!'], kid: ['Mama!', 'Where is my father?', 'I am scared!', 'Wait for me!'],
  fight: ['Not my town!', 'Get out of here!', 'Stand with me!', 'Grab anything!', 'For our homes!', 'You will not touch them!', 'Come on, then!'], yield: ['Please! Please, no more!', 'We give up!', 'I have children!', 'Do not hurt us!', 'I am unarmed!', 'Mercy!'],
  spare: ['Stay down and you live.', 'On your knees. Do not move.', 'Look at the ground.', 'We only want the grain.'], bind: ['This one comes with us.', 'Hands. Give me your hands.', 'On your feet. You belong to us now.'], kill: ['Orders are orders.', 'No one is left to tell.', 'Look away.'], safe: ['Are they gone?', 'Is everyone alive?', 'I can hear nothing. I think it is over.'],
};
export function alarms(Sim, War, Society, DO) {
  const S0 = Sim.prototype, W = War.prototype, P = Society.prototype, old = { second: S0.second, guard: W.guard, soldier: W.soldier, command: W.command, home: W.home, end: P.end };
  Object.assign(DO, { flee9: (p, q) => q.in ? 'Hiding from the enemy' : 'Running from the enemy', mil9: () => 'Fighting for their home', yield9: p => 'On their knees, begging for their life' });
  // how far this commander will go. The same scale as for prisoners
  const harsh = (S, c, cap) => { const l = S.realm.ruler(c), f = (p, k) => p && is(p, k) ? 1 : 0; return clamp((cap ? 1 - (cap.me.mo ?? .5) : .5) * .55 + (l ? 1 - (l.me.mo ?? .5) : .5) * .3 + f(cap, 'cruel') * .3 - f(cap, 'kind') * .25 + (c.gov?.kind === 'dictator' ? .12 : 0), 0, 1); };
  Object.assign(S0, {
    second() { old.second.call(this); if (this.war.armies.length) this.later(() => this.alarm9()); },
    // every armed enemy who can be seen, wherever they are
    alarm9() {
      const W = this.war, R = this.rand; for (const a of W.armies) {
        if (a.sea || a.lie || a.state === 'muster') continue; const M = W.men(a).filter(p => !p.down && !p.guise && !p.deep); if (!M.length) continue; const away = a.state === 'back' || a.state === 'rout', T = [];
        for (const p of this.people) if (!p.army && Math.abs(p.x - a.x) < 24 && Math.abs(p.z - a.z) < 24 && W.hostile(p.civ, a.civ)) T.push(p); if (!T.length) continue;
        for (const p of T) { if (p.down || p.sea || p.mission || p.arms || p.id === this.me) { if (p.id === this.me && !(this.foe9 > this.t) && M.some(q => hyp(q.x - p.x, q.z - p.z) < 9)) { this.foe9 = this.t + 90; this.tellYou?.(p, `Soldiers of the ${this.civ(a.civ).name} are close. Run, hide or fight.`); } continue; } if (p.plot && BOUND.has(p.plot.k) || p.deep && p.plot?.k !== 'flee9') continue; let q = null, d = away ? 3.5 : 8; for (const o of M) { const e = hyp(o.x - p.x, o.z - p.z); if (e < d) { d = e; q = o; } } if (q) this.meet9(p, q, d, a, M, T); }
      }
    },
    // one pair of eyes, one enemy: what now
    meet9(p, q, d, a, M, T) {
      const R = this.rand, so = this.society, k = p.plot?.k, c = this.civ(p.civ), nearF = M.filter(o => hyp(o.x - p.x, o.z - p.z) < 4).length, nearA = T.filter(o => o !== p && o.age > 15 && !o.down && o.plot?.k === 'mil9' && hyp(o.x - p.x, o.z - p.z) < 4).length + this.war.armies.reduce((n, e) => n + (e.civ === p.civ && !['rout', 'back'].includes(e.state) && hyp(e.x - p.x, e.z - p.z) < 6 ? this.war.men(e).length : 0), 0);
      // caught, alone and beaten: some go down on their knees
      if (d < 1.1 && k !== 'mil9' && p.age > 11 && R() < .3 + (is(p, 'timid') ? .25 : 0) - (is(p, 'brave') ? .2 : 0) || k === 'mil9' && p.hp < .5 && nearF > nearA + 1 && R() < .35) return this.giveUp9(p);
      if (k === 'flee9' || k === 'mil9') return; const fit = p.age > 16 && p.age < 62 && !p.me.due && !p.babe && !p.sick && p.hp > .5 && !(p.me.lost & 5);
      let v = !fit ? -9 : .38 + (p.guard ? .45 : 0) + (is(p, 'brave') ? .35 : 0) + (is(p, 'hot-tempered') ? .15 : 0) - (is(p, 'timid') ? .45 : 0) - (is(p, 'calm') ? .03 : 0) + (p.me.arm ? .15 : 0) + (/warrior|archer|hunter|smith|butcher/.test(p.me.craft) ? .15 : 0) + (c && hyp(p.x - c.x, p.z - c.z) < 14 ? .12 : -.1) + (p.me.kids?.length ? .06 : 0) + clamp((nearA - nearF) * .06, -.35, .25); if (!this.war.may9(p)) v -= .2; if (this.war.serve9(p, c, 'defend') < 0) v -= .6; if (this.war.civY9 === c && c?.white9) v -= .5;
      this.drop9a(p); if (R() < v) { so.begin(p, { k: 'mil9' }); if (!p.me.arm) this.rackArm?.(p, c); p.act = null; if (R() < .5) this.lives.say(p, pickOf(SAY.fight, R), 3.5); this.lives.show?.(p, 'furious', 12); }
      else { so.begin(p, { k: 'flee9' }); p.scared = this.t + 14; if (R() < .4) this.lives.say(p, pickOf(p.age < 13 ? SAY.kid : SAY.run, R), 3.5); this.lives.show?.(p, 'terror', 14); }
    },
    // whatever they were doing, and whatever they were carrying, is not important any more
    drop9a(p) { if (p.plot) this.society.end(p); p.path = null; p.carry = null; p.haul = 0; p.tend = 0; p.pull = 0; p.anim = null; p.act = null; p.hid = 0; p.restT = 0; if (p.job === 'event') p.anim = null; },
    giveUp9(p) { const R = this.rand; this.drop9a(p); this.society.begin(p, { k: 'yield9' }); p.mil9 = 0; p.sw = null; if (p.bow9) p.bow = p.bow9 = 0; if (R() < .7) this.lives.say(p, pickOf(SAY.yield, R), 4); this.lives.show?.(p, 'terror', 20); },
  });
  // roofs to hide under, never past the enemy
  const refuge = (S, p, c, E) => { let b = null, bs = -99; const L = S.builds; for (const o of L) { if (o.civ !== p.civ || o.done < 1 || o.burnt || !['house', 'hall', 'shrine', 'school', 'library'].includes(o.kind)) continue; const d = hyp(o.x - p.x, o.z - p.z); if (d > 16) continue; let e = 99, side = 0; for (const q of E) { e = Math.min(e, hyp(q.x - o.x, q.z - o.z)); } const n = E[0]; if (n && d > .5) side = ((n.x - p.x) * (o.x - p.x) + (n.z - p.z) * (o.z - p.z)) / d / Math.max(.3, hyp(n.x - p.x, n.z - p.z)); const v = Math.min(e, 7) - d * .7 - Math.max(0, side) * 5 + (o.own === p.id || o.own === p.me.mate?.[0] ? 1.5 : 0) + (o.kind === 'hall' ? 1 : 0) + p.id % 5 * .2; if (e > 2.5 && v > bs) { bs = v; b = o; } } return b; };
  const enemies = (S, p, r) => { const L = []; for (const a of S.war.armies) if (S.war.hostile(a.civ, p.civ) && a.state !== 'muster' && Math.abs(a.x - p.x) < r + 12 && Math.abs(a.z - p.z) < r + 12) for (const q of S.war.men(a)) { const d = hyp(q.x - p.x, q.z - p.z); if (d < r) L.push([d, q, a]); } return L.sort((x, y) => x[0] - y[0]); };
  Object.assign(P, {
    end(p) { if (p.plot?.k === 'mil9') { p.mil9 = 0; p.pose = 0; p.sw = null; p.nock = 0; if (p.bow9) p.bow = p.bow9 = 0; } if (p.plot?.k === 'flee9' && p.deep) this.sim.surface(p); return old.end.call(this, p); },
    on_flee9(p, q, c, dt) {
      const S = this.sim; if (!c) return this.end(p); if ((q.look = (q.look || 0) - dt) <= 0) { q.look = .8 + this.R() * .4; q.E = enemies(S, p, 10).map(e => e[1]); if (!q.E.length) q.calm = (q.calm || 0) + 1; else { q.calm = 0; p.scared = S.t + 3; } }
      if (q.calm > (q.in ? 9 : 5) || q.t > 200) { if (this.R() < .2) this.say(p, pickOf(SAY.safe, this.R), 4); return this.end(p); }
      if (q.in) { p.mv = 0; p.anim = 'cower'; const b = S.builds.find(b => b.id === q.b); if (!b || b.burnt || S.world.fire[S.world.tile(b.x, b.z)] > .1) { if (p.deep) S.surface(p); q.in = 0; q.b = 0; q.x = undefined; } return; }
      if (q.x === undefined || (q.re = (q.re || 0) - dt) <= 0 && !q.b) { q.re = 2.5; const E = q.E || [], b = E.length && refuge(S, p, c, E) || !E.length && refuge(S, p, c, []); q.way = null; if (b) { const f = b.face || 0, r = S.denOf(b)?.room.d ?? .75; q.b = b.id; q.x = b.x + Math.sin(f) * (r + .2); q.z = b.z + Math.cos(f) * (r + .2); } else { const n = E[0], w = S.world, g = n ? Math.atan2(p.x - n.x, p.z - n.z) : this.R() * 6.28; for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4]) { const x = p.x + Math.sin(g + o) * 7, z = p.z + Math.cos(g + o) * 7; if (w.inside(x | 0, z | 0) && w.walk(x | 0, z | 0) && w.wd[w.tile(x, z)] < .2 && w.ts[w.tile(x, z)] < 2) { q.x = x; q.z = z; break; } } if (q.x === undefined) { q.x = p.x; q.z = p.z; } } }
      // a door the enemy reached first is no door at all
      if (q.b && q.E?.[0] && hyp(q.E[0].x - q.x, q.E[0].z - q.z) < 1.4 && hyp(p.x - q.x, p.z - q.z) > 1) { q.b = 0; q.x = undefined; return; }
      const at = this.walk(p, q.x, q.z, S.gait(p), dt); p.mover = 1; if (q.lost) { q.lost = 0; q.b = 0; q.x = undefined; q.re = 1; return; } if (!at && hyp(p.x - q.x, p.z - q.z) > .4) { if (p.stuck > 4) { p.stuck = 0; q.b = 0; q.x = undefined; } return; }
      if (q.b) { const b = S.builds.find(b => b.id === q.b), V = S.denOf(b); q.in = 1; p.mv = 0; if (V) S.enter(p, V); else p.dir = (b?.face || 0) + 3.14; } else q.x = undefined;
    },
    on_mil9(p, q, c, dt) {
      const S = this.sim, W = S.war; if (!c || p.down) return this.end(p); p.mil9 = 1; p.drawn = S.t + 2; p.hit = (p.hit || 0) - dt; p.pose = 0; p.anim = null; if (p.stun > 0) { p.stun -= dt; p.mv = 0; return; } const far = p.me.arm && FAR.has(klass(p.me.arm.n)) || !p.me.arm && /hunter|archer/.test(p.me.craft) && c.age < 5; if (far && !p.bow) p.bow = p.bow9 = 1;
      if ((q.look = (q.look || 0) - dt) <= 0) { q.look = .5; const L = enemies(S, p, 11); q.foe = L.sort((x, y) => x[0] + (x[1].tgt || 0) * .2 - y[0] - (y[1].tgt || 0) * .2)[0]?.[1] || S.people.find(o => o.mil9 && W.hostile(o.civ, p.civ) && hyp(o.x - p.x, o.z - p.z) < 8) || null; if (q.foe) q.idle = 0; else q.idle = (q.idle || 0) + 1; if (p.hp < .34 && this.R() < .4 || L.length > 3 && p.hp < .6 && this.R() < .04) { S.drop9a(p); this.begin(p, { k: 'flee9' }); p.scared = S.t + 10; return; } }
      const f = q.foe; if (q.idle > 7 || q.t > 160) { if (this.R() < .3) this.say(p, pickOf(['And stay out!', 'Is that all of them?', 'I am still standing.'], this.R), 4); return this.end(p); } if (!f || !S.byId.has(f.id) || f.down) { q.foe = null; p.mv = 0; p.pose = 3; return; }
      const d = hyp(f.x - p.x, f.z - p.z); if (Math.abs((f.up || 0) - (p.up || 0)) > .3 && !p.bow) { p.mv = 0; p.pose = 3; p.dir = Math.atan2(f.x - p.x, f.z - p.z); return; } if (!f.army && !f.mil9 && !f.plot?.k?.includes('9') && this.free(f)) this.begin(f, { k: 'mil9' });
      if (p.bow && d < 6 && d > 1) { p.mv = 0; p.dir = Math.atan2(f.x - p.x, f.z - p.z); p.pose = 4; if (p.hit <= 0) W.aim(p, f, d, c); return; } if (d < .36 || p.sw) { if (p.sw && d > 1) p.sw = null; else return W.duel(p, f, null, c, dt); } W.steer(p, f.x, f.z, 1.85 * (p.me.lost & 12 ? .5 : 1), dt); if (p.stuck > 5) this.end(p);
    },
    on_yield9(p, q, c, dt) {
      const S = this.sim, R = this.R; p.mv = 0; p.anim = 'yield'; p.held = 0; if ((q.look = (q.look || 0) - dt) > 0) return; q.look = 1; const E = enemies(S, p, 9); if (!E.length) { if ((q.n = (q.n || 0) + 1) > 6) { S.lives.feel(p, 'I knelt in the dirt and lived', -.2); this.end(p); } return; } q.n = 0; p.dir = Math.atan2(E[0][1].x - p.x, E[0][1].z - p.z); if (R() < .05) this.say(p, pickOf(SAY.yield, R), 4);
      if (!q.said && E[0][0] < 1.6) { q.said = 1; const a = E[0][2], m = S.war.fate9(a); if (m === 'leave' && R() < .5) S.lives.say(E[0][1], pickOf(SAY.spare, R), 4); }
    },
  });
  Object.assign(W, {
    // enslave them, kill them, or let them kneel there while the houses are emptied. Decided once, and everyone hears it
    fate9(a) {
      if (a.fate9) return a.fate9; const S = this.sim, c = S.civ(a.civ), f = S.civ(a.foe), cap = S.byId.get(a.cap), R = S.rand; if (!c || !f) return 'leave'; const d = harsh(S, c, cap) + (R() - .5) * .3 - (f.white9 === a.id ? .15 : 0) - (c.age > 5 ? .08 : 0) + (a.aim === 'raze' ? .2 : 0); return a.fate9 = d > .72 ? 'kill' : d > .42 ? 'enslave' : 'leave';
    },
    word9(a) { if (a.told9) return; a.told9 = 1; const S = this.sim, c = S.civ(a.civ), f = S.civ(a.foe), n = S.byId.get(a.cap)?.name || 'The commander';
      S.note({ kill: `"Leave nobody," says ${n} of the ${c.name}. Those who knelt in ${f.name} are put to the sword.`, enslave: `${n} of the ${c.name} has the people who gave up in ${f.name} bound and counted. They are slaves now.`, leave: `${n} of the ${c.name} lets those who kneel in ${f.name} live, and takes everything else.` }[this.fate9(a)], c, a.x, a.z, 'war');
    },
    guard(c) {
      const S = this.sim, R = S.rand; if (c.pop && !(c.broke > S.t) && !this.armies.some(a => a.civ === c.id && a.aim === 'defend')) {
        const e = this.armies.find(a => a.foe === c.id && !a.night && !a.prey && ['march', 'form', 'siege', 'sack'].includes(a.state) && hyp(a.x - c.x, a.z - c.z) < 24 && a.ask9 !== c.id); if (e) { e.ask9 = c.id; const F = S.folk(c).filter(p => p.age > 17 && p.age < 56 && p.hp > .5), l = S.realm.ruler(c), us = F.reduce((n, p) => n + (p.guard ? 1.5 : .6), 0) * (1 + c.age * .3) * (c.walls[0] >= 1 ? 1.5 : 1), foe = S.civ(e.civ), them = this.men(e).length * 1.5 * (1 + (foe?.age || 0) * .3), odds = us / Math.max(1, them);
          if (odds < .55 && R() < (.62 - odds) * 1.3 + (l && is(l, 'timid') ? .25 : 0) + (l && is(l, 'kind') ? .1 : 0) - (l && (is(l, 'brave') || is(l, 'proud')) ? .35 : 0)) { c.white9 = e.id; c.broke = S.t + 80; e.stormed = 1; if (e.state === 'siege' || e.state === 'form') { e.state = 'march'; e.t = 0; e.sg = null; e.path = S.world.path(e.x, e.z, c.x, c.z, 140000); } S.note(`White cloth hangs from the houses of ${c.name}. ${l ? S.realm.title(c, l) + ' ' + l.name + ' gives up' : 'They give up'} the town to the ${foe?.name} without a fight.`, c, c.x, c.z, 'war'); S.moment('siege', c.x, c.z, 8, `${c.name} surrenders`, l?.id); if (c.gov) c.gov.trust = clamp(c.gov.trust - .12, 0, 1); for (const p of F) if (!p.army && !p.mission && !p.deep && !p.down && p.id !== S.me && hyp(p.x - c.x, p.z - c.z) < 14 && R() < .6 && !(p.plot && BOUND.has(p.plot.k))) S.giveUp9(p); return; } }
      }
      return old.guard.call(this, c);
    },
    home(a) { const c = this.sim.civ(a.foe); if (c?.white9 === a.id) c.white9 = 0; return old.home.call(this, a); },
    command(a, dt) {
      old.command.call(this, a, dt); if (a.state !== 'sack' || !this.armies.includes(a) || (a.y9 = (a.y9 || 0) - dt) > 0) return; a.y9 = 1; const S = this.sim, R = S.rand, c = S.civ(a.civ), foe = S.civ(a.foe); if (!c || !foe) return; const Y = S.people.filter(p => p.plot?.k === 'yield9' && p.civ === a.foe && Math.abs(p.x - a.x) < 16 && Math.abs(p.z - a.z) < 16); if (!Y.length) return; this.word9(a); const f = this.fate9(a), M = this.men(a);
      if (f === 'enslave') { const n = S.people.filter(p => p.plot?.k === 'captive' && p.plot.a === a.id).length, max = Math.ceil(M.length * .7); for (const v of Y) { if (n >= max || v.age < 17) break; const s = M.find(p => !p.foe && hyp(p.x - v.x, p.z - v.z) < 1.1); if (s) { const got = this.capture(a, c, foe, [v], 1); if (got.length) { v.me.pow.i = n; s.act = { k: 'shove', t: S.t }; if (R() < .4) S.lives.say(s, pickOf(SAY.bind, R), 3.5); S.lives.log(v, `Taken as a slave by the ${c.name}`); } break; } } }
      if (f !== 'leave') { const busy = new Set(M.map(p => p.vic8)); for (const v of Y) { if (v.age < 17 || busy.has(v.id)) continue; const s = M.filter(p => !p.vic8 && !p.sw && !p.run && p.id !== S.me && !(f === 'kill' && is(p, 'kind')) && hyp(p.x - v.x, p.z - v.z) < 9).sort((x, y) => hyp(x.x - v.x, x.z - v.z) - hyp(y.x - v.x, y.z - v.z))[0]; if (s) { s.vic8 = v.id; s.v8t = S.t + 14; } } }
    },
    soldier(p, a, dt) {
      const S = this.sim; if (p.vic8) { const v = S.byId.get(p.vic8); if (a.state !== 'sack' || p.stun > 0 || p.run || !v || v.plot?.k !== 'yield9' || S.t > p.v8t || p.foe && p.foe.army && hyp(p.foe.x - p.x, p.foe.z - p.z) < 1.5) p.vic8 = 0; else { p.job = 'war'; p.hit = (p.hit || 0) - dt; p.pose = 0; p.anim = null; const d = hyp(v.x - p.x, v.z - p.z); if (d > .3) { this.steer(p, v.x, v.z, 1.5, dt); return; } p.mv = 0; p.dir = Math.atan2(v.x - p.x, v.z - p.z); if (this.fate9(a) === 'enslave') return; if (!p.fin) { p.fin = S.t + .5; p.act = { k: 'finish', t: S.t }; if (S.rand() < .3) S.lives.say(p, pickOf(SAY.kill, S.rand), 3); return; } if (S.t >= p.fin) { p.fin = 0; p.hit = 1; p.vic8 = 0; v.hp = 0; this.wound(v, .5, p, S.civ(p.civ), 'execution after surrender', false, false, true); } return; } }
      return old.soldier.call(this, p, a, dt);
    },
  });
}
