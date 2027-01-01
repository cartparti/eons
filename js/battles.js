// Battles worth remembering. Every age has its own ways to draw up for a fight, each strong against some and weak against others;
// commanders read the field and change their minds halfway. And every battle gets a name, a count of its dead and a place in history.
import { YEAR } from './config.js';
import { is } from './lives.js';
import { TACTICS } from './war.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
// name on the button, what it is, which ages know it, what it beats, and what the commander shouts
export const FORMS = {
  horde: ['Horde', 'Rush them all together and drown them in bodies', [0, 1], ['square', 'ranks'], ['All at once! Go!', 'Over them! Over them!']],
  shield: ['Shield wall', 'Hold a tight wall and let the archers work', [1, 4], ['horde', 'loose', 'feint'], ['Shields! Close up!', 'Shoulder to shoulder!']],
  wedge: ['Wedge', 'One hard spearhead at their commander', [0, 4], ['line', 'envelop', 'loose'], ['Form on me! Through the middle!', 'Spearhead! Follow me in!']],
  phalanx: ['Phalanx', 'Deep files behind a hedge of spears', [1, 3], ['horde', 'wedge', 'line'], ['Spears down! Step together!', 'Files deep! Push!']],
  envelop: ['Horns', 'Pin the front and swing around both sides', [0, 7], ['shield', 'phalanx', 'ranks'], ['Wings out! Around them!', 'Take their sides!']],
  square: ['Square', 'Face outward on all sides and give no flank', [2, 5], ['envelop', 'feint', 'wedge'], ['Square! Form square!', 'Backs together! Nobody gets behind us!']],
  ranks: ['Ranks', 'Three ranks deep, each firing in turn', [5, 5], ['horde', 'wedge', 'shield', 'phalanx'], ['First rank, fire!', 'Hold the line and fire by rank!']],
  loose: ['Loose order', 'Spread out, use cover, keep shooting', [3, 7], ['ranks', 'phalanx', 'square'], ['Spread out! Find cover!', 'Do not bunch up!']],
  rushes: ['Fire and move', 'One half shoots while the other runs forward', [6, 7], ['ranks', 'loose', 'square'], ['First squad, move! Second, cover them!', 'Keep their heads down!']],
};
for (const k in FORMS) if (!TACTICS[k]) TACTICS[k] = FORMS[k][1];
const known = age => Object.keys(FORMS).filter(k => age >= FORMS[k][2][0] && age <= FORMS[k][2][1]);
export const beats = (a, b) => FORMS[a]?.[3].includes(b) ? 1 : FORMS[b]?.[3].includes(a) ? -1 : 0;
const HOT = new Set(['fight', 'siege', 'sack']), frac = v => v - Math.floor(v);
export function battles(Sim, War) {
  const W = War.prototype, S0 = Sim.prototype, old = { plan: W.plan, spot: W.spot, edge: W.edge, aim: W.aim, second: W.second, declare: W.declare, die: S0.die, save: S0.save, load: Sim.load };
  Object.assign(W, {
    forms50(a) { const c = this.sim.civ(a.civ); return c ? known(c.age) : []; },
    plan(a, e) {
      const t = old.plan.call(this, a, e), S = this.sim, R = S.rand, c = S.civ(a.civ), cap = S.byId.get(a.cap); if (!c || t === 'hill' && R() < .6) return t; const n = a.men.length, m = e?.men?.length || n, wise = cap ? (is(cap, 'calm') || is(cap, 'curious') ? .3 : 0) + Math.min(.3, (cap.me.kills || 0) * .02) + (a.eyes ? .25 : 0) : 0;
      let b = t, bv = -9; for (const k of known(c.age)) { const v = R() * .9 + (k === t ? .25 : 0) + (k === 'envelop' ? n > m * 1.15 ? .5 : -.5 : 0) + (k === 'square' || k === 'shield' ? n < m ? .4 : -.1 : 0) + (k === 'wedge' && cap && is(cap, 'brave') ? .4 : 0) + (k === 'horde' && cap && is(cap, 'hot-tempered') ? .4 : 0) + (k === 'phalanx' && c.culture.arm === 'spear' ? .45 : 0) + (k === 'ranks' ? .7 : 0) + (k === 'rushes' ? .5 : 0) + (e?.tactic ? beats(k, e.tactic) * wise * 1.4 : 0); if (v > bv) { bv = v; b = k; } }
      a.hill = null; return b;
    },
    // a new order of battle, called out loud
    form50(a, k) { const S = this.sim, cap = S.byId.get(a.cap), F = FORMS[k]; if (!F || a.tactic === k) return ''; a.tactic = k; a.hill = null; a.chg50 = S.t; a.vsT = 0; if (cap) S.lives.say(cap, pickOf(F[4], S.rand), 4); const B = this.battleOf(a); if (B) this.turn50(B, `The ${S.civ(a.civ).name} change to ${F[0].toLowerCase()}`); return `${F[0]}! ${F[1]}.`; },
    spot(a, p) {
      const k = a.tactic; if (!(a.state === 'form' || a.state === 'fight') || a.hold || !['horde', 'phalanx', 'square', 'ranks', 'rushes'].includes(k)) return old.spot.call(this, a, p);
      const c = Math.cos(a.dir), s = Math.sin(a.dir), at = (r, f) => [a.x + r * c + f * s, a.z - r * s + f * c], q = p.sq * 11 + p.sl, n = Math.max(4, a.men.length), back = k === 'square' ? 0 : k === 'horde' ? .5 : -1.1; if (p.id === a.cap) return at(0, back);
      if (k === 'horde') { const h = frac(Math.sin(p.id * 12.99) * 437.5), g = frac(Math.sin(p.id * 78.2) * 917.3), r = Math.sqrt(h) * (.5 + Math.sqrt(n) * .22); return at(Math.sin(g * 6.28) * r * 1.3, Math.cos(g * 6.28) * r * .8); }
      if (k === 'phalanx') { const w = Math.max(4, Math.ceil(n / 4)); return at((q % w - (w - 1) / 2) * .22, -Math.floor(q / w) * .25); }
      if (k === 'ranks') { const w = Math.max(4, Math.ceil(n / 3)); return at((q % w - (w - 1) / 2) * .27, -Math.floor(q / w) * .3); }
      if (k === 'rushes') { const w = Math.max(3, Math.ceil(n / 2)), half = Math.floor(q / w) % 2, go = a.state === 'fight' ? (Math.floor(this.sim.t / 3.5) % 2 === half ? .9 : -.3) : 0; return at((q % w - (w - 1) / 2) * .62 + half * .3, go - half * .3); }
      const side = Math.max(1, Math.ceil(n / 4)), e = Math.floor(q / side) % 4, u = (q % side + .5) / side * 2 - 1, r = .35 + side * .15; return e === 0 ? at(u * r, r) : e === 1 ? at(r, -u * r) : e === 2 ? at(-u * r, -r) : at(-r, u * r);
    },
    edge(p) { const v = old.edge.call(this, p), a = p.army && this.army(p.army); return a?.vs50 && a.state === 'fight' ? v * (1 + a.vs50 * .13) : v; },
    // riflemen in ranks wait for their turn, so the volleys roll along the line
    aim(p, q, d, c) { const a = p.army && this.army(p.army); if (a?.tactic === 'ranks' && c.age === 5 && a.state === 'fight') { const w = Math.max(4, Math.ceil(a.men.length / 3)), row = Math.floor((p.sq * 11 + p.sl) / w) % 3, t = this.sim.t / 1.25; if (Math.floor(t) % 3 !== row || frac(t) > .85) return; } return old.aim.call(this, p, q, d, c); },
    battleOf(a) { return (this.sim.war50 || []).find(B => !B.t1 && (B.a === a.civ && B.b === a.foe || B.b === a.civ && B.a === a.foe)); },
    turn50(B, t) { if (B.turn.length < 9 && B.turn.at(-1)?.[1] !== t) B.turn.push([Math.round(this.sim.t - B.t0), t]); },
    second() {
      old.second.call(this); const S = this.sim, L = S.war50 || (S.war50 = []);
      for (const a of this.armies) {
        if (!HOT.has(a.state)) { a.vs50 = 0; continue; } const c = S.civ(a.civ), f = S.civ(a.foe); if (!c || !f) continue; let e = null, ed = 14; for (const o of this.armies) if (o !== a && o.state !== 'rout' && o.state !== 'back' && this.hostile(a.civ, o.civ)) { const d = hyp(o.x - a.x, o.z - a.z); if (d < ed) { ed = d; e = o; } }
        if (a.state === 'fight' && e) { a.vs50 = beats(a.tactic, e.tactic); const cap = S.byId.get(a.cap); if (cap && cap.id !== S.me && a.t > 6 && S.t - (a.chg50 || -99) > 14 && !a.hold && (a.vs50 < 0 || (a.spirit ?? 1) < .42) && S.rand() < (is(cap, 'stubborn') ? .05 : is(cap, 'calm') || is(cap, 'curious') ? .3 : .15)) { const K = known(c.age).filter(k => k !== a.tactic && beats(k, e.tactic) > 0); if (K.length) this.form50(a, pickOf(K, S.rand)); } }
        if (a.state === 'fight' && !(e || a.en > 0)) continue;
        let B = L.find(B => !B.t1 && (B.a === a.civ && B.b === e?.civ || B.b === a.civ && B.a === e?.civ)) || this.battleOf(a); if (!B) { const r = e ? this.between(c, S.civ(e.civ)) : this.between(c, f), o = e ? S.civ(e.civ) : f; B = this.open50(a, c, o, r); if (!B) continue; } B.seen = S.t; if (a.state === 'siege' && !B.siege) { B.siege = 1; if (B.near) B.name = `The siege of ${B.near}`; } if (a.state === 'sack' && !B.sack) { B.sack = a.civ; this.turn50(B, `The ${c.name} break into ${f.name}`); }
        const i = B.a === a.civ ? 0 : 1, m = this.men(a).length; B.n[i] = Math.max(B.n[i], m + B.dead[i]); B.now[i] = m; B.tac[i] = a.tactic; B.will[i] = Math.round((a.spirit ?? a.nerve ?? 1) * 100) / 100; B.cap[i] = B.cap[i] || a.cap; if (B.will[i] < .38 && !B.low[i]) { B.low[i] = 1; this.turn50(B, `The ${c.name} begin to waver`); }
      }
      for (const B of L) { if (B.t1) continue; [B.a, B.b].forEach((id, i) => { let m = 0; for (const a of this.armies) if (a.civ === id && hyp(a.x - B.x, a.z - B.z) < 24) m += this.men(a).length; B.now[i] = m; B.n[i] = Math.max(B.n[i], m + B.dead[i]); }); for (const a of this.armies) if (a.state === 'rout' && (a.civ === B.a || a.civ === B.b) && B.rout == null && hyp(a.x - B.x, a.z - B.z) < 20) { B.rout = a.civ; this.turn50(B, `The ${S.civ(a.civ).name} line breaks`); } if (S.t - B.seen > 7) this.close50(B); }
      if (L.length > 60) { const i = L.findIndex(B => B.t1); if (i >= 0) L.splice(i, 1); }
    },
    open50(a, c, o, r) {
      const S = this.sim, w = S.world; if (!o || !r) return null; const x = a.x, z = a.z, T = [...S.civs].filter(q => !q.gone).sort((p, q) => hyp(p.x - x, p.z - z) - hyp(q.x - x, q.z - z))[0], d = T ? hyp(T.x - x, T.z - z) : 99; let wet = 0, wood = 0, hi = 0; w.each(x, z, 5, (i, j, k) => { if (w.wd[k] > .2) wet++; if (w.tree[k] > .4) wood++; if (w.th[k] > 6) hi++; }); const land = wet > 12 ? w.th[w.tile(x, z)] < 1 ? 'Shore' : 'River' : hi > 30 ? 'Mountain' : wood > 14 ? 'Woods' : w.th[w.tile(x, z)] > 3 ? 'Hill' : 'Field';
      const near = d < 19 ? T.name : '', n = L => S.war50.filter(B => B.name.startsWith(L)).length, base = near ? `The battle of ${near}` : `The battle of ${T ? T.name + ' ' : ''}${land}`, k = n(base), B = { id: (S.war50.at(-1)?.id || 0) + 1, a: c.id, b: o.id, an: c.name, bn: o.name, ac: c.color, bc: o.color === c.color ? '#e8e8ee' : o.color, x: Math.round(x), z: Math.round(z), t0: S.t, y: S.year, era: Math.max(c.age, o.age), name: k ? `${['', 'The second', 'The third', 'The fourth', 'The fifth'][k] || 'Another'} ${base.slice(4)}` : base, near, n: [0, 0], now: [0, 0], dead: [0, 0], d0: [r.a, [...(r.dead || [0, 0])]], tac: [], will: [1, 1], cap: [0, 0], low: [0, 0], kills: {}, turn: [], seen: S.t }; S.war50.push(B); this.turn50(B, `The ${c.name} and the ${o.name} meet`); return B;
    },
    close50(B) {
      const S = this.sim; B.t1 = S.t; const A = S.civ(B.a), O = S.civ(B.b), tot = B.dead[0] + B.dead[1]; if (tot < 1 && B.rout == null) { S.war50 = S.war50.filter(q => q !== B); return; } const left = i => B.n[i] - B.dead[i]; B.win = B.sack ? B.sack : B.rout != null ? B.rout === B.a ? B.b : B.a : Math.abs(B.dead[0] - B.dead[1]) < 2 ? 0 : B.dead[0] < B.dead[1] ? B.a : B.b;
      const top = Object.entries(B.kills).sort((p, q) => q[1] - p[1])[0], h = top && top[1] > 1 && S.byId.get(+top[0]); if (h) B.hero = [h.id, h.name, top[1], h.civ]; B.kills = 0; B.now = [Math.max(0, left(0)), Math.max(0, left(1))]; delete B.d0; if (!A || !O) return; const w = B.win && S.civ(B.win); if (B.win) { const r = this.between(A, O); r.score = r.score || {}; r.score[B.win] = (r.score[B.win] || 0) + 1 + tot * .05; }
      if (tot > 2) { S.note(`${B.name} is over. ${w ? `The ${w.name} hold the field` : 'Neither side can call it a victory'}. ${tot} dead.`, w || A, B.x, B.z, 'war'); for (const c of [A, O]) if (c.gov) c.gov.glory = clamp((c.gov.glory || 0) + (B.win === c.id ? .12 : B.win ? -.1 : 0), -1, 1); if (h && top[1] > 2) { S.lives.log(h, `Killed ${top[1]} in ${B.name.replace(/^The/, 'the')}`); S.lives.feel(h, `They will speak of me after ${B.name.replace(/^The/, 'the')}`, .12); } }
    },
  });
  Object.assign(S0, {
    die(p, how, by, ...a) {
      if (this.war50?.length && (p.army || p.down || p.mil9)) { const B = this.war50.find(B => !B.t1 && (B.a === p.civ || B.b === p.civ) && hyp(B.x - p.x, B.z - p.z) < 26); if (B) { const i = B.a === p.civ ? 0 : 1; B.dead[i]++; const k = p.killed?.by; if (k) B.kills[k] = (B.kills[k] || 0) + 1; if (p.id === B.cap[i]) { this.war.turn50(B, `${p.name}, who led the ${this.civ(p.civ).name}, falls`); B.cap[i] = 0; } } } return old.die.call(this, p, how, by, ...a);
    },
    save() { const d = old.save.call(this); d.war50 = this.war50 || []; return d; },
  });
  Sim.load = d => { const s = old.load.call(Sim, d); s.war50 = JSON.parse(JSON.stringify(d.war50 || [])); return s; };
}
export const when50 = (s, B) => `Year ${Math.max(1, Math.round(B.y))}`;
