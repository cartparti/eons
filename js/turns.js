// Turning points in the life of a town, and the choice that comes with each one. When you live there, people ask what you think.
import { YEAR, AGES, N } from './config.js';
import { TURNS8 } from './turnlist.js';
import { SCENES8 } from './scenelist.js';
import { is } from './lives.js';
import { EVENTS } from './society.js';
EVENTS.turn8 = ['Town meeting', ['listen', 'talk', 'folded', 'point', 'listen', 'rage', 'talk']];
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
const SOFT = new Set(['social', 'chatter', 'habit9', 'fun', 'gawk', 'play8', 'visitplace', 'homework', 'errand', 'drill', 'pave', 'field', 'fell', 'watch', 'epo8', 'wall9', 'construct', 'lode', 'mine', 'quarry', 'fish', 'home']);
export function turnings(Sim, Society) {
  const S0 = Sim.prototype, P = Society.prototype, old = { town: P.town };
  Object.assign(S0, {
    // which one is next: none comes twice in the same age until all have been
    pick8(c) { const T = TURNS8[c.age], H = c.tp8 || (c.tp8 = { a: c.age, had: [] }); if (H.a !== c.age) { H.a = c.age; H.had = []; } let L = T.map((_, i) => i).filter(i => !H.had.includes(i)); if (!L.length) { H.had = []; L = T.map((_, i) => i); } const seen = new Set(this.civs.filter(o => o !== c && !o.gone && o.tp8?.a === c.age).flatMap(o => o.tp8.had.slice(-2))), F = L.filter(i => !seen.has(i)); return pickOf(F.length ? F : L, this.rand); },
    turn8(c, i = this.pick8(c)) {
      const T = TURNS8[c.age][i], H = c.tp8 || (c.tp8 = { a: c.age, had: [] }), text = T[1].replace('{c}', c.name), h = this.hero, mine = h && h.civ === c.id && h.age > 11 && !h.down && !h.army; H.had.push(i); H.on = { i, a: c.age, t: this.t, end: this.t + (mine ? 85 : 46 + this.rand() * 16), ask: mine ? 1 : 0 }; const q = this.stage49?.(c, H.on), X = q?.x ?? c.x, Z = q?.z ?? c.z; this.note(text, c, X, Z); this.moment('event', X, Z, 7, `${T[0]}, in ${c.name}`); this.react(X, Z, 15, T[7], 9, null, .55); if (q) { if (!c.event) this.meet49(c); this.cast49(c); } else if (!c.event) { this.society.start(c, 'turn8', null, null, this.realm.ruler(c)); if (c.event) { c.event.end = H.on.end + 16; this.gather8(c); } }
      if (mine) this.fx.push({ kind: 'court', a: 'turn8', id: h.id, civ: c.id }); return 1;
    },
    // whoever can leave what they are doing comes to the square
    gather8(c) {
      const E = c.event, so = this.society; if (E?.k !== 'turn8') return; const F = this.folk(c); let n = F.filter(p => p.job === 'event').length; const want = Math.min(18, Math.max(5, Math.round(F.length * .34))), L = F.filter(p => p.job !== 'event' && p.id !== this.me && p.age > 9 && !p.army && !p.mission && !p.carry && !p.down && !p.haul && !p.tend && !p.sick && !p.babe && !p.deep && !p.sea && !p.in && !p.hid && !p.up && !p.run && !p.scared && (!p.plot || SOFT.has(p.plot.k)) && hyp(p.x - E.x, p.z - E.z) < 26).sort((a, b) => hyp(a.x - E.x, a.z - E.z) - hyp(b.x - E.x, b.z - E.z));
      for (const p of L) { if (n >= want) break; if (p.plot) so.end(p); if (so.attend(p, c)) n++; }
    },
    card8(id) { const c = this.civ(id), o = c?.tp8?.on; if (!o) return null; const T = TURNS8[o.a][o.i], lead = c.gov?.id === this.me; return [T[0], `${T[1].replace('{c}', c.name)} ${lead ? 'They are waiting for your word.' : 'People are arguing about it, and somebody asks what you think.'}`, T[2], T[3]]; },
    // your word: a ruler decides, anyone else is heard as far as their name carries
    word8(id, first) { const c = this.civ(id), h = this.hero, o = c?.tp8?.on; if (!o || !h) return ''; const lead = c.gov?.id === h.id, weight = lead ? 1 : clamp(.5 + (this.sway ? this.sway(h) : .2) * .5, .5, .92), heard = this.rand() < weight; this.lives.say(h, pickOf(['Listen to me.', 'I will tell you what I think.', 'We should not waste this.'], this.rand), 4); const r = this.decide8(c, heard ? first : !first, h); return heard ? r : `They hear you out, and do the opposite. ${r}`; },
    // what it brings, and what it costs
    pay8(c, E, line, who, title = 'trouble') {
      const F = this.folk(c), n = F.length, L = this.lives, R = this.rand, nx = AGES[c.age + 1], span = nx ? nx.need - AGES[c.age].need : 0;
      if (E.food) c.food = Math.max(0, c.food + E.food * n); if (E.know && nx) c.know = clamp(c.know + E.know * span * .4, AGES[c.age].need, nx.need); if (E.trust && c.gov) c.gov.trust = clamp((c.gov.trust ?? .5) + E.trust, 0, 1); if (E.wood) c.wood = Math.max(0, c.wood + E.wood); if (E.stone && c.age) c.stone = Math.max(0, c.stone + E.stone);
      if (E.v) for (const q of this.towns()) if (q !== c && hyp(q.x - c.x, q.z - c.z) < 170) { const r = this.war.between(c, q); if (r.s === 'peace' || r.s === 'ally') r.v = clamp(r.v + E.v, -1, 1); }
      for (const p of F) { if (E.gold && p.age > 15) p.me.gold = Math.max(0, Math.round(((p.me.gold || 0) + E.gold) * 100) / 100); if (E.faith) p.faith = clamp(p.faith + E.faith, 0, 1); if (E.joy && p.age > 4) L.feel(p, line, E.joy); }
      if (E.sick > 0) for (const p of F.filter(p => p.age > 14 && !p.sick && p.id !== this.me).sort(() => R() - .5).slice(0, E.sick)) this.infect(p, c.age < 3 ? 'fever' : 'flu'); if (E.sick < 0) { let k = -E.sick; for (const p of F) if (p.sick && k-- > 0) { p.sick = 0; p.cured = this.t + 60; p.hp = Math.min(1, p.hp + .2); } }
      if (E.guard && c.age) for (const p of F.filter(p => p.age > 17 && p.age < 40 && !p.guard && p.id !== this.me && !p.army && !p.mission && !p.plot?.lead && !(p.me.lost & 15) && this.war.bent9(p) > 0).sort((a, b) => this.war.bent9(b) - this.war.bent9(a)).slice(0, E.guard)) this.war.enrol9(p, c, `Took up arms: ${title.toLowerCase()}`);
      if (who && E.hurt) { who.hp = Math.max(.14, who.hp - E.hurt); this.fx.push({ kind: 'dust', x: who.x, z: who.z, n: 3 }); L.show?.(who, 'sad', 4); } if (who && E.mine) { who.me.gold = Math.max(0, (who.me.gold || 0) + E.mine); }
    },
    decide8(c, first, who) {
      const o = c.tp8.on, T = TURNS8[o.a][o.i], w = first === 2 ? 2 : first ? 0 : 1, V = SCENES8[o.a][o.i].t, E = w === 2 ? V[5] : T[4 + w], end = w === 2 ? V[3] : T[6][w], F = this.folk(c), L = this.lives, R = this.rand, X = o.sc?.x ?? c.x, Z = o.sc?.z ?? c.z; c.tp8.on = null;
      this.pay8(c, E, w === 2 ? `${who.name} stepped in, and it worked` : end.split('. ')[0].replace(/\.$/, ''), who, T[0]);
      this.after49?.(c, o, w, who); this.note(w === 2 ? `${T[0]}, in ${c.name}. ${this.told49(c, o.a, o.i, 2, who.name)}` : `${T[2 + w]}: that is what ${c.name} chose. ${end}`, c, X, Z, 'peace'); (c.turns8 = c.turns8 || []).push(w === 2 ? [this.year, o.a, o.i, 2, who.name] : [this.year, o.a, o.i, w]); if (c.turns8.length > 30) c.turns8.shift(); this.react(X, Z, 14, (E.joy || 0) < -.03 ? ['slump', 'brow', 'talk'] : ['cheer', 'clap', 'talk'], 6, null, .5); if (c.event?.k === 'turn8') { c.event.end = this.t + (o.sc ? 15 : 9); c.event.now = (E.joy || 0) < -.03 ? ['slump', 'brow', 'talk', 'folded'] : w === 2 ? ['cheer', 'clap', 'laugh', 'jump', 'hug'] : ['cheer', 'clap', 'talk', 'nod']; for (const p of F) if (p.job === 'event') p.role = pickOf((E.joy || 0) < -.03 ? ['slump', 'brow', 'talk', 'folded'] : ['cheer', 'clap', 'talk', 'nod'], R); } if (who) { L.log(who, w === 2 ? `Stepped in when nobody else did: ${T[0].toLowerCase()}` : `Had a say in it: ${T[0].toLowerCase()}`); if (w === 2) this.feat(who, 'turn49', 3.4 + (E.fame || 0) * .9, { s: T[0] }); } return end;
    },
  });
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R; if (c.gone || c.trek) return; const H = c.tp8, o = H?.on; if (!o && c.sc49) S.tick49(c, F);
    if (o) { if (o.a !== c.age) { H.on = null; return; } S.tick49?.(c, F); if (S.t < o.end) { S.gather8(c); return; } if (S.brave49?.(c, o, F)) return; const l = S.realm.ruler(c), T = TURNS8[o.a][o.i], a = T[4], b = T[5], val = E => (E.joy || 0) * (l && is(l, 'kind') ? 2.4 : 1) + (E.trust || 0) * 1.4 + (E.know || 0) * (l && is(l, 'curious') ? 3 : 1.6) + (E.faith || 0) * (l && is(l, 'devout') ? 3 : .7) + (E.gold || 0) * (l && is(l, 'greedy') ? .4 : .12) + (E.food || 0) * (c.food < c.pop ? .8 : .2) - (E.sick || 0) * .05 + (E.guard || 0) * (l && is(l, 'brave') ? .08 : .03) + (E.v || 0) * (l && is(l, 'cruel') ? -.3 : .4); S.decide8(c, val(a) + (R() - .5) * .3 > val(b), l && l.id !== S.me ? l : null); return; }
    if (F.length < 8 || this.night || this.danger(c) || c.event || c.revolt) return; if (c.nt8 === undefined) c.nt8 = S.t + YEAR * (.4 + R() * 2); if (S.t < c.nt8) return; if (S.t < (S.lt8 || 0)) return; S.lt8 = S.t + 35; const h = S.hero; c.nt8 = S.t + YEAR * (h && h.civ === c.id ? 1.7 + R() * 1.3 : 2.4 + R() * 2.4); S.turn8(c);
  };
}
