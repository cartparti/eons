// Nerve. Nobody is brave all the time. Fear runs along a line of soldiers from one to the next, and so does courage:
// people waver, step back, are pulled together by whoever they trust, or break and run. And somebody has to give the orders.
import { is } from './lives.js';
import { rankOf } from './army.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
const HOT = new Set(['form', 'fight', 'siege']);
export const ORDERS = { charge: ['Charge', 'Charge! All of you, charge!'], hold: ['Hold', 'Hold the line! Nobody moves!'], follow: ['Follow me', 'With me! Stay close!'], flank: ['Flank', 'Around the side! Go, go!'], volley: ['Volley', 'Ready... all together... NOW!'], back: ['Fall back', 'Back! Slowly! Faces to the enemy!'], retreat: ['Go home', 'It is over. Everyone home!'] };
const LAST = { charge: 14, hold: 45, follow: 60, flank: 18, volley: 2, back: 9 };
const CRY = { waver: ['There are too many!', 'I cannot feel my hands.', 'We have to go!', 'Did you see what they did to him?', 'I want to go home.'], back: ['I am here. I am here.', 'All right. Once more.', 'Back in line!', 'Sorry. I am sorry. I am back.'], rally: ['Look at me! Breathe! Now get back in line!', 'On your feet! They bleed like we do!', 'Stay with me and you will live!', 'I am scared too. Come on!'], wrath: ['You will PAY for that!', 'NO! No, no, no!', 'I will kill every one of you!'], aye: ['Aye!', 'With you!', 'You heard them!', 'Right behind you!'], flee: ['Run! RUN!', 'It is lost!', 'I will not die here!'] };
export const mood9 = v => v > .72 ? 'Fearless' : v > .52 ? 'Steady' : v > .36 ? 'Uneasy' : v > .2 ? 'Wavering' : 'Close to breaking';
export function nerves(Sim, War) {
  const W = War.prototype, S0 = Sim.prototype, old = { raise: W.raise, command: W.command, soldier: W.soldier, shaken: W.shaken, edge: W.edge, disband: W.disband, second: S0.second, home: W.home };
  Object.assign(W, {
    // how steady someone is when nothing has happened yet
    grit(p, a) { const s = p.me.sol; return .55 + (is(p, 'brave') ? .2 : 0) - (is(p, 'timid') ? .2 : 0) + (is(p, 'loyal') ? .05 : 0) + (is(p, 'cruel') || is(p, 'hot-tempered') ? .05 : 0) + (s ? s.xp * .22 + s.r * .035 : 0) + (a?.aim === 'defend' ? .1 : 0) - (a?.hung > 0 ? .14 : 0) - (1 - clamp(p.hp, 0, 1)) * .28; },
    fright(p, d) { if (p.nv === undefined) p.nv = .6; p.nv = clamp(p.nv + d, 0, 1); },
    raise(...x) { const a = old.raise.apply(this, x); if (a) for (const p of this.men(a)) { p.nv = clamp(this.grit(p, a), .2, 1); p.shy9 = 0; p.wr9 = 0; p.ord9 = null; } return a; },
    disband(a) { for (const p of this.men(a)) { p.shy9 = p.wr9 = 0; p.ord9 = null; } return old.disband.call(this, a); },
    // twice a second: what everyone in this line sees, and what it does to them
    pulse(a, M) {
      const S = this.sim, R = S.rand, E = this.foesOf?.get(a.id) || [], hot = a.state === 'fight' || a.state === 'siege' && a.stormed, lead = M.filter(p => (p.id === a.cap || p.me.sol?.r > 1) && !p.shy9 && !p.run); let sum = 0, shy = 0;
      for (const p of M) {
        if (p.nv === undefined) p.nv = this.grit(p, a); let near = 0, foe = 0, run = 0, boss = 0; for (const q of M) { if (q === p) continue; const dx = q.x - p.x, dz = q.z - p.z; if (dx * dx + dz * dz < 3.2) { near++; if (q.shy9 || q.run) run++; } } for (const q of E) { const dx = q.x - p.x, dz = q.z - p.z; if (dx * dx + dz * dz < 3.2 && !q.run) foe++; } for (const q of lead) if (q !== p && hyp(q.x - p.x, q.z - p.z) < (q.id === a.cap ? 4.2 : 2.6)) boss = Math.max(boss, q.id === a.cap ? .15 : .1);
        let to = this.grit(p, a) + boss + Math.min(.08, near * .015) - (hot && !near ? .1 : 0) - run * .05 - (foe > near + 1 ? .09 : 0) + (p.wr9 > S.t ? .4 : 0) + (p.ord9?.k === 'charge' ? .12 : 0) + (E.length && M.length > E.length * 1.6 ? .07 : E.length > M.length * 1.6 ? -.09 : 0); if (p.id === S.me) to = .7; p.nv += (clamp(to, 0, 1) - p.nv) * .06; sum += p.nv; if (p.shy9) shy++;
        // too much: they step out of the line
        if (hot && !p.shy9 && !p.run && !p.stand && !p.tank && p.id !== a.cap && p.id !== S.me && !p.up && !p.climb && p.nv < .27 && R() < .4) { p.shy9 = S.t + 6 + R() * 5; p.sw = null; if (R() < .45) S.lives.say(p, pickOf(CRY.waver, R), 4); S.lives.show?.(p, 'terror', 10); for (const q of M) if (q !== p && hyp(q.x - p.x, q.z - p.z) < 1.9) this.fright(q, -.035); }
      }
      // whoever they trust gets hold of them
      for (const p of M) if (p.shy9 && !p.run) { const b = lead.find(b => b.nv > .42 && hyp(b.x - p.x, b.z - p.z) < 3); if (b && R() < .22) { p.shy9 = 0; p.nv = .55; p.ord9 = null; if (b.me.sol) b.me.sol.xp = Math.min(1, b.me.sol.xp + .006); if (b.id !== S.me && R() < .6) { S.lives.say(b, pickOf(CRY.rally, R), 4); b.act = { k: 'point', t: S.t }; } else if (R() < .6) S.lives.say(p, pickOf(CRY.back, R), 3); S.lives.tie(p, b, .06); } else if (S.t > p.shy9) { if (p.nv > .34 || a.aim === 'defend' || a.hold) { p.shy9 = 0; p.nv = Math.max(p.nv, .45); } else { p.shy9 = 0; p.run = 1; p.fled = 1; if (p.me.sol) p.me.sol.co++; if (R() < .6) S.lives.say(p, pickOf(CRY.flee, R), 3); for (const q of M) if (q !== p && hyp(q.x - p.x, q.z - p.z) < 2.2) this.fright(q, -.05); } } }
      a.spirit = sum / M.length; a.shy = shy; if (hot && a.spirit < .36) a.nerve -= .005; if (hot && shy > M.length * .4) a.nerve -= .02;
      if (hot && a.cap !== S.me && S.t > (a.say9 || 0) && E.length > 2) { a.say9 = S.t + 9 + R() * 8; this.lead9(a, M, E); }
    },
    // what a commander nobody plays decides in the heat of it
    lead9(a, M, E) {
      const S = this.sim, R = S.rand, cap = S.byId.get(a.cap); if (!cap || cap.down || cap.shy9) return; const e = this.army(E[0].army), bows = M.filter(p => p.bow).length, k = a.spirit < .42 ? 'rally' : e?.spirit < .4 && !a.hold ? 'charge' : bows > 3 && R() < .45 ? 'volley' : !a.hold && M.length > 9 && a.tactic !== 'shield' && R() < .5 ? 'flank' : a.tactic === 'shield' || a.hold ? 'hold' : R() < .5 ? 'charge' : ''; if (!k) return;
      if (k === 'rally') { S.lives.say(cap, pickOf(CRY.rally, R), 5); cap.act = { k: 'cheer', t: S.t }; for (const p of M) if (hyp(p.x - cap.x, p.z - cap.z) < 5) this.fright(p, .1 + (cap.me.sol?.r || 0) * .012); return; } if (k === 'hold') return; this.order(cap, a, k, k === 'flank' ? M.filter(p => p.sq === (R() < .5 ? 1 : 2) && !p.bow) : null);
    },
    // step into the line of an army that is already standing
    enlist(p) { const S = this.sim, a = this.armies.find(a => a.civ === p.civ && hyp(a.x - p.x, a.z - p.z) < 14 && !['back', 'rout'].includes(a.state)); if (!a) return 'There is no army of yours nearby.'; if (p.army || p.mission || p.down || p.sea || p.deep || p.mount) return 'You cannot join them right now.'; if (S.fight) S.fightMode(false); if (p.plot) S.society.end(p); const s = 0; a.men.push([p.id, s, a.men.filter(m => m[1] === s).length]); a.n++; Object.assign(p, { army: a.id, sq: s, sl: a.men.at(-1)[2], path: null, carry: null, job: 'war', goal: null, anim: null, act: null, show: 0, mat: 0, tank: 0, hit: 0, bow: S.civ(p.civ).age > 4 ? 1 : 0, run: 0, shy9: 0, nv: .7 }); S.lives.log(p, 'Joined the army of their own free will'); return ''; },
    // who listens to this person: everyone, a squad, or nobody
    may(p, a = this.army(p?.army)) { if (!a || !p) return ''; const c = this.sim.civ(p.civ); return a.cap === p.id || c?.gov?.id === p.id || (p.me.sol?.r || 0) >= 4 ? 'all' : (p.me.sol?.r || 0) >= 2 ? 'squad' : ''; },
    squad(p, a) { const M = this.men(a); let L = (p.sq9 || []).map(i => this.sim.byId.get(i)).filter(q => q && q.army === a.id && !q.down && !q.run); if (L.length < 3) { L = M.filter(q => q !== p && q.id !== a.cap && !q.run && !(q.me.sol?.r > 2)).sort((q, r) => hyp(q.x - p.x, q.z - p.z) - hyp(r.x - p.x, r.z - p.z)).slice(0, (p.me.sol?.r || 0) > 2 ? 9 : 5); p.sq9 = L.map(q => q.id); } return L; },
    order(p, a, k, who) {
      const S = this.sim, R = S.rand, may = who ? 'all' : this.may(p, a); if (!a || !may) return 'Nobody takes orders from you yet. Fight well and you will rise.'; if (k === 'retreat') { if (may !== 'all') return 'Only the commander can call it off.'; if (a.aim === 'defend') return 'This is your home. There is nowhere to go.'; S.lives.say(p, ORDERS.retreat[1], 5); this.home(a); return ''; }
      const L = (who || (may === 'all' ? this.men(a) : this.squad(p, a))).filter(q => q !== p && !q.run && !q.tank && !q.post && !q.climb && !q.up), E = this.foesOf?.get(a.id) || []; if (!L.length) return 'There is nobody left to follow you.'; if (!HOT.has(a.state) && k !== 'follow' && k !== 'hold') return 'There is no enemy in sight.'; S.lives.say(p, ORDERS[k][1], 4); p.act = { k: k === 'charge' ? 'cheer' : 'point', t: S.t }; if (k === 'charge') S.fx.push({ kind: 'charge', x: p.x, z: p.z });
      let ex = p.x + Math.sin(p.dir) * 5, ez = p.z + Math.cos(p.dir) * 5; if (E.length) { ex = E.reduce((s, q) => s + q.x, 0) / E.length; ez = E.reduce((s, q) => s + q.z, 0) / E.length; } const d = hyp(ex - p.x, ez - p.z) || 1, ux = (ex - p.x) / d, uz = (ez - p.z) / d, mx = L.reduce((s, q) => s + q.x, 0) / L.length, mz = L.reduce((s, q) => s + q.z, 0) / L.length, side = (mx - p.x) * uz - (mz - p.z) * ux > 0 ? 1 : -1, trust = p.id === S.me ? .06 + (p.me.sol?.r || 0) * .02 : .05;
      if (k === 'volley') { for (const q of L) if (q.bow) { q.hit = .7; q.nock = 0; q.vol9 = S.t + 1.4; } } else { const hx = k === 'back' ? mx - ux * 4.5 : p.id === S.me ? p.x + ux * .4 : mx, hz = k === 'back' ? mz - uz * 4.5 : p.id === S.me ? p.z + uz * .4 : mz; L.sort((q, r) => (q.bow || 0) - (r.bow || 0)).forEach((q, i) => { q.ord9 = { k, t: S.t, end: S.t + LAST[k], by: p.id, x: k === 'flank' ? ex + uz * side * 3.4 - ux * .4 : hx, z: k === 'flank' ? ez - ux * side * 3.4 - uz * .4 : hz, a: Math.atan2(ux, uz), i, n: L.length }; q.sw = q.sw || null; }); }
      for (const q of L) { this.fright(q, k === 'back' ? -.02 : trust); if (q.shy9 && R() < .4) q.shy9 = 0; } const v = pickOf(L, R); if (R() < .7) (S.due9 = S.due9 || []).push([S.t + .9, () => { if (S.byId.has(v.id) && !v.down) S.lives.say(v, pickOf(CRY.aye, R), 2.5); }]);
      if (may === 'all') { a.ord = k; a.ordT = S.t; if (k === 'charge' && a.state === 'form') { a.state = 'fight'; a.t = 0; } } if (p.id === S.me) S.led9 = (S.led9 || 0) + 1; return '';
    },
    command(a, dt) {
      const c0 = a.cap, S = this.sim; old.command.call(this, a, dt); if (!this.armies.includes(a)) return; if (a.cap !== c0 && a.cap === S.me) S.tellYou?.(S.hero, 'Your commander is dead, and everyone is looking at you. The army is yours.'); if (HOT.has(a.state) && (a.pt = (a.pt || 0) - dt) <= 0) { a.pt = .5; const M = this.men(a); if (M.length) this.pulse(a, M); }
    },
    // a friend falls: it takes the heart out of some, and puts fire into others
    shaken(q) {
      old.shaken.call(this, q); const S = this.sim, R = S.rand, a = this.army(q.army); if (!a) return; for (const p of this.men(a)) { if (p === q) continue; const d = hyp(p.x - q.x, p.z - q.z); if (d > 3) continue; const v = p.me.ties[q.id] || 0, kin = S.lives.kin(p, q) || p.me.mate?.[0] === q.id; if ((v > .5 || kin) && !(p.wr9 > S.t)) { if (is(p, 'brave') || is(p, 'hot-tempered') || R() < .35) { p.wr9 = S.t + 14; p.shy9 = 0; this.fright(p, .35); S.lives.say(p, pickOf(CRY.wrath, R), 4); S.lives.show?.(p, 'furious', 14); } else this.fright(p, -.4); } else this.fright(p, (d < 1.7 ? -.19 : -.09) * (is(p, 'timid') ? 1.4 : is(p, 'brave') ? .6 : 1)); } if (a.cap === q.id) for (const p of this.men(a)) this.fright(p, -.13);
      for (const e of this.armies) if (e !== a && this.hostile(e.civ, a.civ) && hyp(e.x - a.x, e.z - a.z) < 14) for (const p of this.men(e)) if (hyp(p.x - q.x, p.z - q.z) < 2.4) this.fright(p, .05);
    },
    edge(p) { const e = old.edge.call(this, p); return p.army && p.nv !== undefined ? e * (.84 + p.nv * .3) * (p.wr9 > this.sim.t ? 1.22 : 1) * (p.ord9?.flk ? 1.2 : 1) : e; },
    soldier(p, a, dt) {
      const S = this.sim; if (p.run || p.stun > 0 || p.burn > 0 || p.tank || !HOT.has(a.state)) { if (!HOT.has(a.state)) { p.shy9 = 0; if (p.ord9 && p.ord9.k !== 'follow') p.ord9 = null; } return old.soldier.call(this, p, a, dt); }
      const E = this.foesOf?.get(a.id) || []; if (p.shy9) { // backing off with their hands up, a few steps from the line
        p.job = 'war'; p.hit = (p.hit || 0) - dt; p.pose = 5; const s = Math.sin(a.dir), c = Math.cos(a.dir), o = (p.id % 9 - 4) * .4, x = a.x - s * 4 + c * o, z = a.z - c * 4 - s * o; if (hyp(x - p.x, z - p.z) > .5) { p.anim = null; this.steer(p, x, z, 1.7, dt); } else { p.mv = 0; p.anim = 'cower'; } return; }
      const o = p.ord9; if (o && (S.t > o.end || !S.byId.has(o.by))) { p.ord9 = null; } else if (o && p.id !== S.me && !p.post && !p.climb && !(p.up > 0) && !p.crew) {
        if ((p.lk = (p.lk || 0) - dt) <= 0) { p.lk = .4; let b = null, bd = 99; for (const q of E) { if (!S.byId.has(q.id) || !(q.army || q.mil9) || q.down) continue; const d = hyp(q.x - p.x, q.z - p.z) + (q.run ? 3 : 0); if (d < bd) { bd = d; b = q; } } if (b) p.foe = b; }
        const q = p.foe, d = q && S.byId.has(q.id) && (q.army || q.mil9) && !q.down ? hyp(q.x - p.x, q.z - p.z) : 99, go = (x, z, v) => { p.job = 'war'; p.hit = (p.hit || 0) - dt; p.anim = null; p.pose = 0; return this.steer(p, x, z, v, dt); }, L = S.byId.get(o.by);
        if (d < .5 || p.sw) return old.soldier.call(this, p, a, dt); if (p.bow && d < 5 && ['hold', 'follow', 'back'].includes(o.k) && p.hit < .3) return old.soldier.call(this, p, a, dt);
        const row = o.i / 5 | 0, col = o.i % 5 - Math.min(4, o.n - 1 - row * 5) / 2, slot = (x, z, r) => [x + Math.cos(o.a) * col * .34 - Math.sin(o.a) * (row * .4 + r), z - Math.sin(o.a) * col * .34 - Math.cos(o.a) * (row * .4 + r)];
        if (o.k === 'hold' || o.k === 'back') { if (o.k === 'hold' && d < .95 && !p.bow) return old.soldier.call(this, p, a, dt); const [x, z] = slot(o.x, o.z, 0); if (hyp(x - p.x, z - p.z) > .14) go(x, z, o.k === 'back' ? 1.1 : 1.8); else { p.job = 'war'; p.hit = (p.hit || 0) - dt; p.mv = 0; } p.dir = o.a; p.pose = p.bow ? 3 : 5; return; }
        if (o.k === 'follow' && L) { if (d < 1.1 && !p.bow) return old.soldier.call(this, p, a, dt); o.a = L.dir || 0; const [x, z] = slot(L.x, L.z, .55); if (hyp(x - p.x, z - p.z) > .3) go(x, z, 2.4); else { p.job = 'war'; p.hit = (p.hit || 0) - dt; p.mv = 0; p.dir = o.a; p.pose = 3; } return; }
        if (o.k === 'flank' && !o.flk) { if (d < .8 || hyp(o.x - p.x, o.z - p.z) < .8 || S.t - o.t > 9) { o.flk = 1; o.end = S.t + 10; } else { go(o.x + (p.id % 5 - 2) * .2, o.z + (p.id % 3 - 1) * .2, 2.2); return; } } if ((o.k === 'charge' || o.flk) && q && d < 14 && !p.bow) { go(q.x, q.z, 2.3); return; }
      } return old.soldier.call(this, p, a, dt);
    },
  });
  // the one you play hears about it when they rise
  S0.second = function () { old.second.call(this); const p = this.me && this.byId.get(this.me), r = p?.me?.sol?.r; if (!p) return; if (this.rk9?.[0] === p.id && r > this.rk9[1]) { const n = rankOf(this.civ(p.civ), r); this.tellYou?.(p, r === 2 ? `You are a ${n.toLowerCase()} now. Five fighters follow your orders in battle.` : r > 3 ? `You are a ${n.toLowerCase()} now. The whole army listens to you.` : `You are a ${n.toLowerCase()} now.${r === 3 ? ' Nine fighters follow your orders.' : ''}`); } this.rk9 = [p.id, r ?? 0]; };
}
