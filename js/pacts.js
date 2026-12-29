// The long game between peoples: treaties with terms and a price for breaking them, ambassadors who stay, demands with a deadline,
// councils that stand up to a bully, and one hall that steps between two others.
import { YEAR } from './config.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0], cap = s => s[0].toUpperCase() + s.slice(1);
export const TREATY = { truce: ['Truce', 'Neither may attack the other', 6], trade: ['Trade pact', 'Goods and ideas move freely', 10], pass: ['Open roads', 'Travelers and armies may cross in peace', 10], arms: ['Arms deal', 'One sells the other its spare weapons', 4], guard: ['Protection', 'The stronger shields the weaker, for a yearly gift', 8] };
const KIN = ['trade', 'pass', 'arms', 'guard', 'truce'], ENDED = 60;
export const honorText = v => v > .8 ? 'Their word is gold' : v > .55 ? 'Usually keep their word' : v > .3 ? 'Bend their promises' : 'Oathbreakers';
export function pacts(Sim, War, Society, DO) {
  const S0 = Sim.prototype, W = War.prototype, P = Society.prototype, old = { save: S0.save, load: Sim.load, second: W.second, weigh: W.weigh, declare: W.declare, prepare: W.prepare, settle: W.settle, words: W.words, send: W.send, peace: W.peace, end: P.end };
  const other = (S, r, c) => S.civ(r.a === c.id ? r.b : r.a), nm = (S, c) => { const l = S.realm.ruler(c); return l ? `${S.realm.title(c, l)} ${l.name}` : `the ${c.name}`; };
  DO.embassy9 = (p, q, S) => q.s === 'back' ? 'Going home after years abroad' : q.s === 'out' ? `On the way to serve as ambassador in ${S.civ(q.to)?.name || 'a far town'}` : `Ambassador in ${S.civ(q.to)?.name || 'a far town'}`;
  Object.assign(S0, {
    honor9(c) { return c.hon9 ?? .7; },
    // word gets around: every hall remembers who breaks a promise
    shame9(c, v, why) { c.hon9 = clamp(this.honor9(c) + v, 0, 1); if (v < -.1) { for (const [o, r] of this.war.known(c)) r.v = clamp(r.v + v * .4, -1, 1); this.note(`Word travels that the ${c.name} ${why}. In other halls people stop believing them.`, c, c.x, c.z, 'war'); } },
    treaties9(c) { const o = []; for (const [q, r] of this.war.known(c)) for (const t of r.tr || []) if (t.end > this.t) o.push({ ...t, o: q, r }); return o; },
    pact9(a, b, k) { const r = this.war.between(a, b); return (r.tr || []).find(t => t.k === k && t.end > this.t); },
    sign9(a, b, k, by) { const r = this.war.between(a, b), T = TREATY[k]; r.tr = (r.tr || []).filter(t => t.k !== k && t.end > this.t); r.tr.push({ k, t: this.t, end: this.t + T[2] * YEAR, by: a.id }); r.v = clamp(r.v + .12, -1, 1); if (r.s === 'none') { r.s = 'peace'; r.since = this.t; }
      this.note(`${by || `${a.name} and ${b.name}`} sign a treaty: ${T[0].toLowerCase()} for ${T[2]} years. ${T[1]}.`, a, a.x, a.z, 'peace'); this.moment('treaty', b.x, b.z, 6, `${a.name} and ${b.name} sign a treaty`); },
    // what a treaty is worth, year after year
    yearly9(a, b, r, t) {
      if (t.k === 'trade') { for (const [x, y] of [[a, b], [b, a]]) { x.know += .8; if (x.eco) x.eco.w = Math.min(100, x.eco.w + 1.5); if (x.food > x.pop * 1.4 && y.food < y.pop) { x.food -= 8; y.food += 9; } } r.v = clamp(r.v + .05, -1, 1); }
      if (t.k === 'guard') { const weak = (a.pop || 0) < (b.pop || 0) ? a : b, strong = weak === a ? b : a, f = Math.min(12, weak.food * .1); weak.food -= f; strong.food += f; r.v = clamp(r.v + .03, -1, 1); }
      if (t.k === 'arms') this.arms9(a, b);
    },
    arms9(a, b) { const A = this.rack?.(a), B = this.rack?.(b); if (!A || !B) return 0; const n = o => Object.values(o.w || {}).reduce((s, v) => s + v, 0); const [x, y, from, to] = n(A) >= n(B) ? [A, B, a, b] : [B, A, b, a]; let m = 0; for (const k of Object.keys(x.w || {}).sort((p, q) => q.split('|')[1] - p.split('|')[1])) while (x.w[k] > 0 && m < 5 && n(x) > n(y) + 1 && n(x) > (from.pop || 0) * .12) { x.w[k]--; y.w[k] = (y.w[k] || 0) + 1; if (!x.w[k]) delete x.w[k]; m++; if (!x.w[k]) break; } if (m) { const f = Math.min(to.food * .25, m * 3); to.food -= f; from.food += f; this.note(`Carts leave ${from.name} for ${to.name} with ${m} ${m === 1 ? 'weapon' : 'weapons'} under the canvas, as agreed.`, from, from.x, from.z); } return m; },
    // the envoy of one town who lives in another
    ambassador9(a, b) { return this.people.find(p => p.civ === a.id && p.plot?.k === 'embassy9' && p.plot.to === b.id && p.plot.s === 'stay'); },
    post9(a, b) {
      const so = this.society, L = this.folk(a).filter(p => p.age > 23 && p.age < 62 && p.id !== this.me && p.id !== a.gov?.id && so.free(p) && !p.army && !p.mission && !p.sick && !p.me.due && !p.babe && !this.lives.kidsOf(p).some(k => k.age < 12)).sort((x, y) => (y.me.craft === 'envoy') - (x.me.craft === 'envoy') + (is(y, 'calm') - is(x, 'calm')) + (is(y, 'curious') - is(x, 'curious'))); const p = L[0]; if (!p) return false;
      so.begin(p, { k: 'embassy9', to: b.id, s: 'out', y: this.year }); this.lives.log(p, `Sent as ambassador to ${b.name}`); this.note(`${p.name} packs a trunk and moves to ${b.name}, to speak for ${a.name} there.`, a, a.x, a.z, 'peace'); return true;
    },
    // do this, or else
    demand9(a, b) {
      const R = this.rand, r = this.war.between(a, b), what = b.food > b.pop * 1.3 ? 'food' : this.realm.ruler(b) && r.v < -.3 && R() < .4 ? 'sorry' : R() < .5 && b.stone > 14 ? 'stone' : 'land'; a.dem9 = this.t + YEAR * 2.5; r.ult = { by: a.id, what, until: this.t + YEAR * .6, t: this.t }; const T = { food: 'a third of their stores', sorry: 'an apology, on their knees', stone: 'half their stone', land: 'the fields along the border' }[what];
      this.note(`${cap(nm(this, a))} of ${a.name} sends ${b.name} an ultimatum: ${T}, or war. They have until the season turns.`, b, b.x, b.z, 'war'); this.moment('ultimatum', b.x, b.z, 8, `${a.name} threatens ${b.name}`); for (const p of this.folk(b)) if (p.age > 10 && R() < .4) this.lives.feel(p, `${a.name} wants ${T}. And if we refuse?`, -.1); if (b.id === this.civ(this.byId.get(this.me)?.civ)?.id && b.gov?.id === this.me) this.society.tellYou?.(this.byId.get(this.me), `${a.name} demands ${T}. Answer them in the Diplomacy tab.`);
    },
    // yes or no to an ultimatum
    answer9(b, yes) {
      const e = this.war.known(b).find(([, r]) => r.ult && r.ult.by !== b.id); if (!e) return false; const [a, r] = e, u = r.ult; r.ult = null; if (yes) {
        if (u.what === 'food') { const f = b.food * .33; b.food -= f; a.food += f; } if (u.what === 'stone') { const f = b.stone * .5; b.stone -= f; a.stone += f; } if (u.what === 'land') this.border9?.(a, b); const lead = this.realm.ruler(b); if (b.gov) b.gov.trust = clamp(b.gov.trust - .1, 0, 1); r.v = clamp(r.v + .1, -1, 1); r.cool = this.t + YEAR * 3; a.gov && (a.gov.glory = 1);
        this.note(`${lead ? lead.name : 'The ' + b.name} gives in. ${a.name} gets what it asked for, and ${b.name} will not forget it.`, b, b.x, b.z); return true;
      }
      this.note(`${b.name} sends the messenger home with one word: no.`, b, b.x, b.z, 'war'); const F = this.war.force(a), G = this.war.force(b) + this.war.known(b).filter(([o, q]) => q.s === 'ally' || o.id !== a.id && this.pact9(o, b, 'guard')).reduce((s, [o]) => s + this.war.force(o) * .6, 0);
      if (F > G * .8 || this.rand() < .25) this.war.declare(a, b, 'an ultimatum refused'); else { this.shame9(a, -.08, 'threaten and then do nothing'); r.cool = this.t + YEAR * 2; this.note(`${a.name} counts the spears on the other side and lets the deadline pass in silence.`, a, a.x, a.z); } return true;
    },
    border9(a, b) { const T = this.terr, TN = Math.sqrt(T.length) | 0; let n = 0, L = []; for (let k = 0; k < T.length; k++) if (T[k] === b.id) { const near = [1, -1, TN, -TN].some(d => T[k + d] === a.id); if (near) L.push(k); } for (const k of L.slice(0, 6)) { T[k] = a.id; n++; } if (n) this.terrV = (this.terrV || 0) + 1; return n; },
    // everyone who is afraid of the same neighbor sits down at one table
    council9(host, bully, L) { const all = [host, ...L]; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const r = this.war.between(all[i], all[j]); if (r.s === 'war') continue; r.v = clamp(Math.max(r.v, .2) + .2, -1, 1); if (r.s !== 'ally' && this.rand() < .8) { r.s = 'ally'; r.since = this.t; r.vs = bully.id; } } (this.council = this.council || []).push({ host: host.id, m: all.map(c => c.id), vs: bully.id, y: this.year, t: this.t }); if (this.council.length > 8) this.council.shift();
      this.note(`Council at ${host.name}: ${all.map(c => c.name).join(', ')} swear to stand together against ${bully.name}.`, host, host.x, host.z, 'peace'); this.moment('council', host.x, host.z, 9, `A league against ${bully.name}`); const lead = this.realm.ruler(host); if (lead) { lead.me.deeds = (lead.me.deeds || 0) + 2; this.lives.log(lead, `Brought ${all.length} peoples to one table against ${bully.name}`); } this.react?.(host.x, host.z, 14, ['cheer', 'clap', 'listen'], 8, 'stars', 0); },
    // what a ruler may do about another people, and doing it
    may9(c, o, r) { const w = this.war, O = [], busy = w.missions.some(m => m.from === c.id); if (r.s === 'war') { if (!busy) O.push(['peace', 'Ask for peace']); return O; } if (!busy) { for (const k of KIN) if (!this.pact9(c, o, k) && (k !== 'arms' || c.age > 0)) O.push(['pact9:' + k, `Offer: ${TREATY[k][0].toLowerCase()}`]); if (r.s !== 'ally') O.push(['ally', 'Offer an alliance']); if (r.v < 0) O.push(['mend', 'Cool tempers']); if (c.food < (c.pop || 9)) O.push(['aid', 'Ask for food']); } if (!this.ambassador9(c, o)) O.push(['post', 'Send an ambassador']); const y = w.foes(o).find(y => y !== c && !w.hostile(y.id, c.id)); if (y) O.push(['mediate', `End their war with ${y.name}`]); if (!r.ult && r.s !== 'ally') O.push(['demand', 'Send an ultimatum']); if ((r.tr || []).some(t => t.end > this.t)) O.push(['tear', 'Tear up the treaties']); O.push(['war', 'Declare war']); return O; },
    decree9(c, o, k) {
      const w = this.war, l = this.realm.ruler(c), n = w.missions.length; if (k === 'war') { w.declare(c, o, `${l?.name || 'their ruler'} ordered it`); return `You declare war on ${o.name}.`; } if (k === 'post') return this.post9(c, o) ? `An ambassador leaves for ${o.name}.` : 'Nobody fit for it can be spared right now.'; if (k === 'demand') { this.demand9(c, o); return `Your demand is on its way to ${o.name}.`; }
      if (k === 'tear') { const r = w.between(c, o); r.tr = []; this.shame9(c, -.25, `tore up their treaty with the ${o.name}`); return 'Everyone will hear about this.'; } if (k === 'mediate') { const y = w.foes(o).find(y => y !== c && !w.hostile(y.id, c.id)); return !y ? 'That war is already over.' : (c.med9 || 0) > this.t ? 'They need time before they will listen to you again.' : (c.med9 = this.t + YEAR, w.mediate9(c, o, y, l)) ? 'They listened to you. The war is over.' : 'Nobody at the table would look at the other.'; }
      w.send(c, o, k); return w.missions.length > n ? `Your envoy leaves for ${o.name}.` : 'No envoy can be spared, or there is no way there on foot.';
    },
    menace9(c) { return this.war.foes(c).length * .35 + this.war.known(c).filter(([, r]) => r.tribute && r.until > this.t && r.tribute !== c.id).length * .3 + (.7 - this.honor9(c)) * .8 + clamp((c.pop || 0) / 90, 0, .5) - .3; },
    save() { const d = old.save.call(this); d.council = this.council; return d; },
  });
  Sim.load = function (d) { const s = old.load.call(this, d); s.council = d.council || []; return s; };
  Object.assign(W, {
    second() {
      old.second.call(this); const S = this.sim, R = S.rand; this.tk9 = (this.tk9 || 0) + 1; const C = S.civs.filter(c => !c.gone && !c.trek && (c.pop || 0) > 7);
      for (const r of Object.values(this.rel)) {
        if (!r.tr?.length && !r.ult) continue; const a = S.civ(r.a), b = S.civ(r.b); if (!a || !b || a.gone || b.gone) { r.tr = []; r.ult = null; continue; }
        for (const t of r.tr || []) { const y = Math.floor((S.t - t.t) / YEAR); if (y > (t.y || 0) && t.end > S.t) { t.y = y; S.yearly9(a, b, r, t); } if (t.end <= S.t && !t.done) { t.done = 1; for (const c of [a, b]) c.hon9 = clamp(S.honor9(c) + .06, 0, 1); if (r.v > .05 && R() < .75) { S.sign9(a, b, t.k); break; } else S.note(`The ${TREATY[t.k][0].toLowerCase()} between ${a.name} and ${b.name} runs out. Both sides kept it to the last day.`, a, a.x, a.z, 'peace'); } } if (r.tr) r.tr = r.tr.filter(t => t.end > S.t - ENDED);
        if (r.ult) { const by = S.civ(r.ult.by), to = by === a ? b : a; if (r.s === 'war' || r.s === 'ally') r.ult = null; else if (S.t > r.ult.until || to.gov?.id !== S.me && S.t > r.ult.t + 14 && R() < .06) { const l = S.realm.ruler(to), odds = this.force(by) / Math.max(1, this.force(to)), will = .35 + clamp((odds - 1) * .35, -.3, .5) + (l && is(l, 'timid') ? .25 : 0) - (l && (is(l, 'proud') || is(l, 'brave')) ? .25 : 0); S.answer9(to, R() < will); } }
      }
      if (this.tk9 % 4 || C.length < 2) return; const a = pickOf(C, R), la = S.realm.ruler(a); if (!la || S.society.danger(a)) return; const K = this.known(a).filter(([o, r]) => (o.pop || 0) > 7 && !o.trek && this.reach(a, o)); if (!K.length) return; const [b, r] = pickOf(K, R), lead = S.me === la.id;
      // an ambassador where things go well, or where they must not go wrong
      if (r.s !== 'war' && (r.v > .12 || r.s === 'ally') && a.pop > 20 && !lead && R() < .1 && !S.people.some(p => p.civ === a.id && p.plot?.k === 'embassy9' && p.plot.to === b.id) && S.people.filter(p => p.civ === a.id && p.plot?.k === 'embassy9').length < 2) S.post9(a, b);
      // a threat first, before the spears
      if (!lead && r.s === 'peace' && r.v < -.2 && !r.ult && !(a.dem9 > S.t) && S.t > r.cool && a.age > 0 && a.pop > 20 && !S.pact9(a, b, 'truce') && this.force(a) > this.force(b) * 1.15 && (is(la, 'greedy') || is(la, 'ambitious') || is(la, 'cruel') || is(la, 'proud')) && R() < .12) S.demand9(a, b);
      // the ones who are afraid find each other
      if (!lead && a.age > 0 && R() < .1 && !(S.council || []).some(q => S.t - q.t < YEAR * 7)) { const B = K.filter(([, q]) => q.v < .1 && q.s !== 'ally').sort((x, y) => S.menace9(y[0]) - S.menace9(x[0]))[0]?.[0]; if (B && S.menace9(B) > .32) { const L = K.map(q => q[0]).filter(o => o !== B && !this.hostile(o.id, a.id) && this.between(a, o).v > -.1 && this.between(o, B).v < .2 && this.between(o, B).s !== 'ally'); if (L.length) S.council9(a, B, L.slice(0, 4)); } }
      // two others bleed, and someone they both listen to steps in
      if (!lead && R() < .16 && S.honor9(a) > .5 && (is(la, 'kind') || is(la, 'calm') || is(la, 'wise') || a.gov?.kind === 'speaker' || R() < .3)) for (const [x, q] of K) { const y = q.s !== 'war' && this.foes(x).find(y => y !== a && !this.hostile(y.id, a.id) && this.between(a, y).s !== 'none'); if (!y || q.v < -.05 || this.between(a, y).v < -.05 || S.t - this.between(x, y).since < YEAR * .6 || this.armies.some(m => m.state === 'fight' && [x.id, y.id].includes(m.civ))) continue; this.mediate9(a, x, y, la); break; }
    },
    mediate9(a, x, y, la) {
      const S = this.sim, r = this.between(x, y), tired = (r.dead[0] + r.dead[1]) / Math.max(12, x.pop + y.pop) + (S.t - r.since) / (YEAR * 6), ok = S.rand() < .2 + tired + S.honor9(a) * .25 + S.perk9(a, 'word') + (S.ambassador9(a, x) ? .1 : 0) + (S.ambassador9(a, y) ? .1 : 0), w = nm(S, a);
      if (ok) { this.peace(x, y, `${cap(w)} of ${a.name} brings ${x.name} and ${y.name} to one table. By morning the war is over.`); S.sign9(x, y, 'truce'); S.lives.log(la, `Ended the war between ${x.name} and ${y.name}`); la.me.deeds = (la.me.deeds || 0) + 3; a.hon9 = clamp(S.honor9(a) + .1, 0, 1); for (const o of [x, y]) { const q = this.between(a, o); q.v = clamp(q.v + .2, -1, 1); } S.moment('peace', a.x, a.z, 9, `${a.name} ends a war between others`, la.id); }
      else { S.note(`${cap(w)} of ${a.name} tries to end the war between ${x.name} and ${y.name}. Nobody at the table will look at the other.`, a, a.x, a.z); } return ok;
    },
    weigh(a, b) {
      const S = this.sim, r = this.between(a, b), R = S.rand; if (r.s !== 'war' && r.s !== 'none' && S.realm.ruler(a) && S.me !== a.gov?.id) { r.v = clamp(r.v + (S.honor9(b) - .6) * .012 + (S.ambassador9(a, b) ? .014 : 0) + (S.ambassador9(b, a) ? .014 : 0), -1, 1); const busy = this.missions.some(m => m.from === a.id); const free = KIN.filter(k => !S.pact9(a, b, k) && (k !== 'truce' || r.v < .1) && (k !== 'guard' || Math.max(a.pop, b.pop) > Math.min(a.pop, b.pop) * 1.7 && this.known(a).some(([, q]) => q.v < -.25)) && (k !== 'arms' || a.age > 0 && r.v > .2)); if (!busy && a.pop > 14 && r.v > -.3 && (r.tr || []).filter(t => t.end > S.t).length < 2 && free.length && R() < .09) return this.send(a, b, 'pact9:' + pickOf(free, R)); }
      return old.weigh.call(this, a, b);
    },
    send(a, b, kind) { if (!kind.startsWith('pact9:')) return old.send.call(this, a, b, kind); const n = this.missions.length; old.send.call(this, a, b, 'trade'); const m = this.missions[this.missions.length - 1]; if (this.missions.length > n && m.from === a.id) { m.kind = kind; const e = this.sim.byId.get(m.ids[0]); this.sim.note(`${e?.name || 'An envoy'} leaves ${a.name} for ${b.name} with a treaty under one arm: ${TREATY[kind.slice(6)][0].toLowerCase()}.`, a, a.x, a.z); return m; } },
    words(m, a, b, e, q) {
      if (!m.kind.startsWith('pact9:')) return old.words.call(this, m, a, b, e, q); const n = q ? q.name : 'friends';
      return { truce: [`No more graves on that border, ${n}.`, 'And who watches that you keep it?', 'Everyone. That is why it is written down.', 'Read it to me again. Slowly.'], trade: ['You have what we lack. We have what you lack.', 'And what do you take for yourself?', 'A fair price. Look at the scale yourself.', 'Then let the carts roll.'], pass: ['Our people walk your roads anyway. Let them do it in daylight.', 'With knives under their coats?', 'With bread under their coats.', 'We will see at the gate.'], arms: ['Our smiths made more than we need.', 'And why would you arm us?', 'Because you are not the ones I am afraid of.', 'Show me the blades.'], guard: ['A small house is safer beside a big one.', 'And what does the big one want?', 'A little each year. Less than a war costs.', 'My father would hate this. I will think about it.'] }[m.kind.slice(6)];
    },
    settle(m, a, b, e, q) {
      if (!m.kind.startsWith('pact9:')) { this.wit9 = this.sim.perk9(a, 'word'); const r0 = this.between(a, b).v; if (this.wit9) this.between(a, b).v = clamp(r0 + this.wit9, -1, 1); const out = old.settle.call(this, m, a, b, e, q); if (this.wit9) this.between(a, b).v = clamp(this.between(a, b).v - this.wit9, -1, 1); return out; }
      const S = this.sim, r = this.between(a, b), k = m.kind.slice(6), luck = S.rand() * .8 - .3 + r.v + S.perk9(a, 'word') + (S.honor9(a) - .55) * .9 + (is(e, 'calm') ? .12 : 0) + (e.me.craft === 'envoy' ? .2 : 0) + (q ? (is(q, 'kind') ? .15 : 0) - (is(q, 'cruel') ? .2 : 0) : 0) + (S.ambassador9(a, b) ? .15 : 0); if (r.s === 'war') return;
      if (luck > .05) { S.sign9(a, b, k, `${e.name} of ${a.name} and ${q ? q.name : 'the ' + b.name}`); S.lives.log(e, `Signed a treaty with ${b.name}`); if (k === 'arms') S.arms9(a, b); } else { r.v = clamp(r.v - .03, -1, 1); S.note(S.honor9(a) < .45 ? `${b.name} hands the treaty back unsigned. A promise from ${a.name} is worth nothing here.` : `${b.name} reads the treaty from ${a.name} twice, and does not sign.`, b, b.x, b.z); }
    },
    declare(a, b, why, quiet) {
      const S = this.sim, r = this.between(a, b); if (r.s === 'war') return; const T = (r.tr || []).filter(t => t.end > S.t), ally = r.s === 'ally', was = r.ult; old.declare.call(this, a, b, why, quiet); r.tr = []; r.ult = null; if (T.length || ally) S.shame9(a, ally ? -.35 : -.25, ally ? `attacked their own allies, the ${b.name}` : `tore up their ${TREATY[T[0].k][0].toLowerCase()} with the ${b.name}`); else if (!was && !quiet) a.hon9 = clamp(S.honor9(a) - .03, 0, 1);
      for (const p of S.people) if (p.plot?.k === 'embassy9' && (p.civ === a.id && p.plot.to === b.id || p.civ === b.id && p.plot.to === a.id)) { p.plot.s = 'back'; p.plot.way = null; S.lives.say(p, 'I have to leave. Tonight.', 5); }
      for (const [o] of this.known(b)) if (o !== a && S.pact9(o, b, 'guard') && (o.pop || 0) > (b.pop || 0) && !this.hostile(o.id, a.id) && this.between(o, a).s !== 'ally') { if (S.rand() < .4 + S.honor9(o) * .5) { S.note(`${o.name} promised to protect ${b.name}, and keeps its word.`, o, o.x, o.z, 'war'); this.declare(o, a, `the ${b.name} are under their protection`, true); o.hon9 = clamp(S.honor9(o) + .1, 0, 1); } else S.shame9(o, -.25, `left ${b.name} to die after swearing to protect them`); }
    },
    // treaties hold most rulers back. Not all of them
    prepare(a, b, ...r) { const S = this.sim, T = S.pact9(a, b, 'truce') || S.pact9(a, b, 'guard') || S.pact9(a, b, 'trade'); if (T && S.rand() < .55 + S.honor9(a) * .4) return; return old.prepare.call(this, a, b, ...r); },
  });
  // living among strangers: a room, a desk, and dinner with people who smile too much
  const SAY = ['My people see it another way.', 'I will write home about this.', 'Between us? They will never agree.', 'The food is better here. Do not tell anyone.', 'I am only here to listen.', 'Let us not say things we cannot unsay.', 'At home we would shake on it.', 'A lovely town. I miss mine.'];
  P.on_embassy9 = function (p, q, c, dt) {
    const S = this.sim, R = this.R, to = S.civ(q.to); if (!c || q.s === 'back' || !to || to.gone) { q.s = 'back'; if (!c || this.walk(p, c.x + Math.sin(p.id) * 2, c.z + Math.cos(p.id) * 2, S.gait(p), dt) || hyp(p.x - c.x, p.z - c.z) < 4 || q.lost) { if (q.lost && c) { p.x = c.x + 1; p.z = c.z + 1; } this.end(p); } return; }
    if (q.s === 'out') { if (this.walk(p, to.x + Math.sin(p.id) * 2.4, to.z + Math.cos(p.id) * 2.4, S.gait(p), dt) || hyp(p.x - to.x, p.z - to.z) < 4) { q.s = 'stay'; q.w = 0; q.way = null; S.note(`${p.name} takes up residence in ${to.name} as the voice of ${c.name}.`, to, p.x, p.z, 'peace'); } else if (q.lost || q.t > 400) { q.s = 'back'; q.lost = 0; q.way = null; } return; }
    if (S.year - q.y > 9 || p.age > 70) { q.s = 'back'; q.way = null; S.lives.log(p, `Came home after years in ${to.name}`); return; }
    if (p.me.full !== undefined && p.me.full < .45) { p.me.full = .9; to.food = Math.max(0, to.food - .4); }
    if (q.tx === undefined) { const h = S.builds.filter(b => b.civ === to.id && b.done >= 1 && ['hall', 'store', 'tavern', 'shrine', 'house'].includes(b.kind)), b = this.night ? null : R() < .4 ? h.find(b => b.kind === 'hall') : h.length ? pickOf(h, R) : null, f = b?.face || 0; q.tx = b ? b.x + Math.sin(f) * (b.kind === 'hall' ? 2.2 : 1.1) + R() * .6 - .3 : to.x + R() * 4 - 2; q.tz = b ? b.z + Math.cos(f) * (b.kind === 'hall' ? 2.2 : 1.1) + R() * .6 - .3 : to.z + R() * 4 - 2; q.w = 8 + R() * 14; }
    if (!q.on && !(this.walk(p, q.tx, q.tz, .72, dt) || p.stuck > 1.5 || q.lost)) return; q.on = 1; q.lost = 0; p.mv = 0; p.anim = this.night ? 'sit' : ['talk', 'listen', 'hold'][(p.id + (q.t / 9 | 0)) % 3]; q.w -= dt; if (R() < dt * .03) { S.lives.say(p, pickOf(SAY, R), 5); const o = S.people.find(o => o.civ === to.id && o.age > 17 && this.free(o) && hyp(o.x - p.x, o.z - p.z) < 3); if (o) { S.lives.tie(p, o, .05); S.lives.tie(o, p, .05); } } if (q.w < 0) { q.tx = undefined; q.on = 0; q.way = null; }
  };
}
