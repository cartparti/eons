// How each people is ruled, who rules, and what happens when they have had enough.
import { is, him } from './lives.js';
import { YEAR } from './config.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, best = (l, f) => { let b = null, s = -1e9; for (const q of l) { const v = f(q); if (v > s) { s = v; b = q; } } return b; };
const loved = (S, p, F) => F.reduce((a, q) => a + (q.me.ties[p.id] || 0), 0), might = p => (p.guard ? 3 : 0) + p.me.kills + (is(p, 'brave') ? 1.5 : 0) + (is(p, 'cruel') ? 1 : 0) + p.me.w * 2;
export const RULE = {
  elders:   { name: 'Council of elders', t: ['Elder', 'Elder'], how: 'The oldest speak for everyone.', war: .55, from: 0, pick: (S, F) => best(F, p => p.age) },
  chief:    { name: 'Chiefdom', t: ['Chief', 'Chief'], how: 'The strongest and best liked leads.', war: 1.1, from: 0, pick: (S, F) => best(F, p => might(p) + loved(S, p, F)) },
  mother:   { name: 'Matriarchy', t: ['Great Mother', 'Great Mother'], how: 'The mother of the largest family leads.', war: .6, from: 0, pick: (S, F) => best(F, p => (p.me.sex ? 5 : 0) + p.me.kids.length * 2 + p.age * .05) },
  crown:    { name: 'Monarchy', t: ['King', 'Queen'], how: 'The crown passes from parent to child.', war: 1.1, from: 1, pick: (S, F, old) => { const kids = (old?.me.kids || []).map(k => S.byId.get(k[0])).filter(k => k && F.includes(k)); return kids.length ? best(kids, k => k.age) : best(F, p => (old && p.me.house === old.me.house ? 9 : 0) + might(p) + loved(S, p, F) * .5 + (is(p, 'proud') ? 1 : 0)); } },
  speaker:  { name: 'Republic', t: ['Speaker', 'Speaker'], how: 'Everyone votes for a speaker every six years.', war: .65, from: 1, pick: (S, F) => best(F, p => loved(S, p, F) * 1.4 + (is(p, 'ambitious') ? 1.5 : 0) + (is(p, 'kind') ? .7 : 0) + S.rand() * 2) },
  temple:   { name: 'Theocracy', t: ['High Priest', 'High Priestess'], how: 'The holiest speaks with the voice of their god.', war: .9, from: 1, pick: (S, F) => best(F, p => (p.me.craft === 'priest' ? 4 : 0) + (is(p, 'devout') ? 2 : 0) + p.faith * 3) },
  dictator: { name: 'Dictatorship', t: ['Warlord', 'Warlord'], how: 'One rules by fear, and fears everyone.', war: 1.8, from: 1, pick: (S, F) => best(F, p => might(p) * 1.3 + (is(p, 'ambitious') ? 3 : 0) + (is(p, 'cruel') ? 2 : 0)) },
  guild:    { name: 'Merchant league', t: ['First Merchant', 'First Merchant'], how: 'The richest traders share the rule.', war: .5, from: 2, pick: (S, F) => best(F, p => (p.me.craft === 'trader' ? 4 : 0) + (is(p, 'greedy') ? 2 : 0) + (is(p, 'ambitious') ? 1 : 0) + S.rand()) },
};
export const LATE = { elders: 'Head of the Council', chief: 'Governor', speaker: 'President', dictator: 'Dictator', guild: 'Chairman of the League' };
export class Realm {
  constructor(sim) { this.sim = sim; }
  title(c, p) { return p ? c.age >= 5 && LATE[c.gov.kind] || RULE[c.gov.kind].t[p.me.sex] : ''; }
  ruler(c) { return c.gov && this.sim.byId.get(c.gov.id); }
  start(c) { const R = this.sim.rand; if (!c.mind) c.mind = { war: R(), holy: R(), free: R(), gold: R(), kin: R(), wit: .75 + R() * .6 }; if (!c.gov) { c.gov = { kind: this.choose(c), id: 0, since: this.sim.year, trust: .6, next: 0 }; this.seat(c, null, true); } }
  choose(c, not) { const m = c.mind, R = this.sim.rand, v = { elders: .5 + m.kin * .5 - c.age * .15, chief: .4 + m.war * .6 - c.age * .12, mother: .1 + m.kin, crown: .3 + c.age * .2 + (1 - m.free) * .6, speaker: m.free * 1.4 - .2, temple: m.holy * 1.3 - .15, dictator: m.war * .9 - m.free * .5, guild: m.gold * 1.4 - .3 }; if (c.age > 4) { v.crown -= .7; v.elders -= .3; v.chief -= .5; v.mother -= .4; v.temple -= .3; } for (const q of this.sim.civs) if (q !== c && !q.gone && q.gov) v[q.gov.kind] -= .3; for (const k in v) v[k] = RULE[k].from > c.age || k === not ? -9 : v[k] + R() * .5; return best(Object.keys(v), k => v[k]); }
  seat(c, old, quiet) { const S = this.sim, F = S.folk(c).filter(p => p !== old && p.age >= 16); if (!F.length) { c.gov.id = 0; return null; } const p = RULE[c.gov.kind].pick(S, F, old), g = c.gov; g.id = p.id; g.since = S.year; g.next = S.t + YEAR * 6; g.trust = clamp(.55 + S.rand() * .2, 0, 1); S.lives.log(p, `Became ${this.title(c, p)} of the ${c.name}`); S.lives.feel(p, `I lead the ${c.name} now`, .4); if (!quiet) S.note(`${p.name} is now ${this.title(c, p)} of the ${c.name}.`, c, p.x, p.z); return p; }
  change(c, kind, text) { const old = this.ruler(c); c.gov.kind = kind; const p = this.seat(c, old, true); if (p) { this.sim.note(text(old, p, this.title(c, p)), c, c.x, c.z); this.sim.moment('crown', p.x, p.z, 7, `${p.name} takes power`, p.id); this.sim.fx.push({ kind: 'age', x: p.x, z: p.z }); } }
  grew(c) { if (!c.gov) return; const k = this.choose(c, null); if (k !== c.gov.kind && this.sim.rand() < .7) this.change(c, k, (o, p, t) => `A new age, a new order: the ${c.name} choose a ${RULE[k].name.toLowerCase()}. ${p.name} becomes ${t}.`); }
  second(c, F) {
    const S = this.sim, R = S.rand; if (!c.gov) this.start(c); const g = c.gov; if (!(g.trust >= 0)) g.trust = .5; let p = this.ruler(c); if (!p || p.civ !== c.id) { const old = g.last && g.last.id === g.id ? g.last : null; p = this.seat(c, old); if (!p) return; } g.last = p;
    const k = RULE[g.kind], hungry = c.food <= 1 ? -1 : c.food > (c.pop || 8) ? .3 : 0, wars = S.war.foes(c).length, want = .52 + hungry * .3 + (is(p, 'kind') ? .12 : 0) + (is(p, 'cruel') ? -.14 : 0) + (is(p, 'generous') ? .08 : 0) + (is(p, 'greedy') ? -.1 : 0) - wars * .08 + (g.glory || 0) * .25 + (g.kind === 'temple' ? ((c.faith ?? .4) - .4) * .4 : 0) + (g.kind === 'dictator' ? -.12 : 0); g.trust = clamp(g.trust + (want - g.trust) * .012 + (R() - .5) * .012, 0, 1); if (g.glory) g.glory *= .995; if (g.kind === 'temple') for (const q of F) q.faith = Math.min(1, q.faith + .0004);
    if (g.kind === 'speaker' && S.t > g.next) { const old = p, n = this.seat(c, null, true); S.note(n === old ? `The ${c.name} vote, and keep ${n.name} as Speaker.` : `The ${c.name} vote out ${old.name}. ${n.name} is the new Speaker.`, c, c.x, c.z); S.moment('crown', c.x, c.z, 5, `The ${c.name} vote for a Speaker`, n.id); return; }
    this.unrest(c, F, p); if (c.revolt || this.ruler(c) !== p) return;
    if (g.kind !== 'dictator' && c.age > 0 && R() < .0004 + c.mind.war * .0006 * wars) { const q = F.find(q => q !== p && q.guard && is(q, 'ambitious') && (q.me.kills > 0 || is(q, 'cruel'))); if (q) { S.fx.push({ kind: 'blood', x: p.x, z: p.z, n: 14 }); q.me.kills++; S.die(p, `the blade of ${q.name}`, c.name); g.kind = 'dictator'; g.id = q.id; g.since = S.year; g.trust = .5; S.lives.log(q, `Killed ${p.name} and seized power`); S.note(`${q.name} murders ${p.name} and rules the ${c.name} by force.`, c, q.x, q.z); S.moment('crown', q.x, q.z, 8, `${q.name} seizes power`, q.id); } }
  }
}
export { him };
