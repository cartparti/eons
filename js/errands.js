// The board on the square. People pin up what they need, neighbours do it for each other, and whoever is played can lend a hand
// and slowly becomes somebody in that town.
import { YEAR, ANIMALS } from './config.js';
import { boardAt } from './yards.js';
import { placeOf } from './access.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0], HUNTER = new Set(['wolf', 'bear', 'lion', 'tiger', 'croc']);
export const STAND = [[0, 'A stranger here'], [1, 'A known face'], [3, 'A good neighbor'], [6, 'Trusted by everyone'], [10, 'A pillar of the town']];
const SAY = {
  food: ['The pantry is empty again. Could someone bring food?', 'Two mouths to feed and nothing in the pot.', 'I cannot leave the house and I am hungry.'], med: ['I need something for this wound.', 'Herbs, please. Whatever you have.', 'The fever will not go down.'], pelt: ['I am sewing for the cold months and short one hide.', 'Looking for a good pelt. I pay fairly.'],
  word: ['Could someone tell {o} that I am sorry?', 'Tell {o} I am thinking of them.', 'Somebody tell {o} supper is at my place tonight.', '{o} has not come by in days. Could someone look in?'], carry: ['This needs to get to {o}, and my back is bad.', 'A parcel for {o}. Handle it gently.'], hunt: ['Something with teeth is out there. I heard it last night.', 'Keep the beasts away from our children.'],
  build: ['We need more hands on {b}.', '{B} will not finish itself.'], visit: ['I am old and the evenings are long. Come and sit with me.', 'Nobody tells me the news anymore.'],
}, NAME = { food: 'Bring {a} some food', med: 'Bring {a} medicine', pelt: 'Bring {a} a pelt', word: 'Take a message to {o}', carry: 'Carry a parcel to {o}', hunt: 'Hunt a beast near the town', build: 'Help build {b}', visit: 'Keep {a} company' };
const THANKS = ['You came! I had given up hope.', 'I will not forget this.', 'There are still good people.', 'Bless your hands.', 'Here, take this. No, take it!'], GOT = ['They said that? Thank you for coming all this way.', 'For me? Truly?', 'You walked here just for this?', 'Tell them yes. Tell them of course.'];
const FITS = { food: i => i.t === 'food', med: i => i.t === 'med', pelt: i => i.t === 'pelt' };
export function errands(Sim, Society, Fauna, DO) {
  const S0 = Sim.prototype, P = Society.prototype, F0 = Fauna.prototype, old = { town: P.town, around: S0.around, deed: S0.deed, slain: F0.slain, price: S0.priceOf };
  const live = (S, e) => { const a = S.byId.get(e.by), c = S.civ(e.c); return !!(a && c && !c.gone && a.civ === c.id && !(e.to && !S.byId.has(e.to)) && !(e.b && !S.builds.some(b => b.id === e.b && b.done < 1)) && S.t < e.t0 + YEAR * 1.3); };
  Object.assign(S0, {
    board51(c) { const L = c.want51 || (c.want51 = []); for (let i = L.length; i--;) if (!live(this, L[i])) { const q = this.byId.get(L[i].w); if (q?.me.err51 === L[i].id) { q.me.err51 = 0; if (q.id === this.me) this.tellYou?.(q, 'The errand is no longer needed.'); } L.splice(i, 1); } return L; },
    mine51(p) { if (!p?.me.err51) return null; for (const c of this.civs) { const e = c.want51?.find(e => e.id === p.me.err51); if (e) { if (live(this, e)) return e; this.board51(c); break; } } p.me.err51 = 0; return null; },
    fill51(e, t) { const c = this.civ(e.c), b = e.b && this.builds.find(b => b.id === e.b), bn = b ? placeOf(b, c?.age || 0) : 'the building', o = this.byId.get(e.to)?.name || 'someone'; return t.replace('{a}', this.byId.get(e.by)?.name || 'someone').replace('{o}', o).replace('{b}', bn).replace('{B}', bn[0].toUpperCase() + bn.slice(1)); },
    name51(e) { return this.fill51(e, NAME[e.k]); },
    text51(e) { return this.fill51(e, SAY[e.k][e.s % SAY[e.k].length]); },
    good51(c, p) { return c.good51?.[p.id] || 0; },
    stand51(c, p) { const g = this.good51(c, p); let k = 0; while (STAND[k + 1] && g >= STAND[k + 1][0]) k++; return [k, STAND[k][1], STAND[k + 1]?.[0] - g || 0, STAND[k + 1]?.[1]]; },
    // where to go for it, and what is still missing
    goal51(p, e) {
      const at = q => { const h = q.deep && q.me.home && this.builds.find(b => b.id === q.me.home); if (h) { const d = this.door9(h, .3); return [d[0], d[1]]; } return [q.x, q.z]; }, a = this.byId.get(e.by), o = this.byId.get(e.to); if (FITS[e.k]) { const i = this.packOf(p).find(FITS[e.k]); return { need: i ? '' : { food: 'You need food in your backpack. Buy, hunt or pick some.', med: 'You need medicine or healing herbs in your backpack.', pelt: 'You need a pelt in your backpack. Hunt an animal or buy one.' }[e.k], to: at(a), who: a.name, act: `Give ${i ? i.n.toLowerCase() : 'it'} to ${a.name}`, item: i }; }
      if (e.k === 'word') return { to: at(o), who: o.name, act: `Give ${o.name} the message` }; if (e.k === 'visit') return { to: at(a), who: a.name, act: `Sit with ${a.name}` };
      if (e.k === 'carry') return e.st ? { to: at(o), who: o.name, act: `Hand the parcel to ${o.name}` } : { to: at(a), who: a.name, act: `Take the parcel from ${a.name}` };
      if (e.k === 'build') { const b = this.builds.find(b => b.id === e.b), d = this.door9(b, .35); return { to: d, who: placeOf(b, this.civ(e.c).age), act: 'Lend a hand' }; } const c = this.civ(e.c); let g = null, bd = 60; for (const q of this.fauna.list) if (HUNTER.has(this.kind51(q))) { const d = hyp(q.x - c.x, q.z - c.z); if (d < bd) { bd = d; g = q; } } return { to: g ? [g.x, g.z] : [c.x, c.z], who: g ? 'where it was seen' : c.name, hunt: 1, need: g ? 'Find it and bring it down.' : 'It has moved on for now. Keep your eyes open.' };
    },
    take51(p, e) { if (e.w) return 'Somebody is already on it.'; if (p.me.err51) return 'Finish the errand you have first.'; e.w = p.id; p.me.err51 = e.id; return ''; },
    drop51(p) { const e = this.mine51(p); if (e) { e.w = 0; e.st = 0; } p.me.err51 = 0; },
    done51(p, e) {
      const c = this.civ(e.c), a = this.byId.get(e.by), L = c.want51, R = this.rand, mine = p.id === this.me, before = this.stand51(c, p)[0]; p.me.err51 = 0; const i = L.indexOf(e); if (i >= 0) L.splice(i, 1); (c.board51d || (c.board51d = [])).unshift([p.id, p.name, this.name51(e), Math.round(this.t)]); c.board51d.length = Math.min(6, c.board51d.length); const G = c.good51 || (c.good51 = {}); G[p.id] = (G[p.id] || 0) + 1;
      const g = Math.min(e.g, Math.max(1, Math.floor((a?.me.gold || 0) + 2))); p.me.gold = (p.me.gold || 0) + g; if (a) { a.me.gold = Math.max(0, (a.me.gold || 0) - g); this.lives.tie(a, p, .14); this.lives.tie(p, a, .08); this.lives.feel(a, `${p.name} helped me when I asked`, .2); } this.lives.feel(p, 'It is good to be needed', .12);
      if (!mine) return; this.fx.push({ kind: 'earn', v: g }); const k = this.stand51(c, p); this.tellYou?.(p, `Done. ${g} gold${k[0] > before ? `, and in ${c.name} you are now: ${k[1].toLowerCase()}` : ''}.`); if (k[0] > before) { this.lives.log(p, `Became ${k[1].toLowerCase()} in ${c.name}`); for (const q of this.people) if (q.civ === c.id && q !== p && q.age > 5 && R() < .25 * k[0]) this.lives.tie(q, p, .06); if (k[0] === 4) { p.me.gold += 40; this.note(`${c.name} thanks ${p.name}, who never says no to a neighbor, with a purse of 40 gold`, c, p.x, p.z, 'gold'); } }
    },
    kind51(a) { return ANIMALS[a.sp]?.id || ''; },
    priceOf(p, v, i, buy) { const r = old.price.call(this, p, v, i, buy), c = this.nearest?.(p.x, p.z, 20), k = c ? this.stand51(c, p)[0] : 0; return buy && k ? Math.max(.5, Math.round(r * (1 - k * .04) * 10) / 10) : r; },
    around(p) {
      const o = old.around.call(this, p); if (p.deep || p.army || p.age < 6 || p.sea) return o; const e = this.mine51(p); let n = 0;
      if (e) { const g = this.goal51(p, e); if (!g.hunt && !g.need && hyp(g.to[0] - p.x, g.to[1] - p.z) < 1.15) { o.push([-.6, 'err51', g.act, e]); n = 1; } }
      for (const c of this.civs) if (!c.gone && !c.trek && Math.abs(c.x - p.x) < 4 && Math.abs(c.z - p.z) < 4 && !this.war.hostile(c.id, p.civ)) { const b = boardAt(this, c), d = hyp(b[0] - p.x, b[1] - p.z); if (d < 1) { o.push([d - .45, 'board51', 'Read the notice board', c]); n = 1; } } return n ? o.sort((a, b) => a[0] - b[0]) : o;
    },
    deed(p, k, v) {
      if (k !== 'err51') return old.deed.call(this, p, k, v); const e = this.mine51(p); if (!e) return 'That is no longer needed.'; const g = this.goal51(p, e), a = this.byId.get(e.by), o = this.byId.get(e.to), R = this.rand, q = e.k === 'word' || e.k === 'carry' && e.st ? o : a, near = q && !q.deep && hyp(q.x - p.x, q.z - p.z) < 1.6, face = () => { if (near) { p.dir = Math.atan2(q.x - p.x, q.z - p.z); q.dir = p.dir + Math.PI; } }; face();
      const say = (w, L, t = 4) => { if (w && this.byId.has(w.id)) this.lives.say(w, pickOf(L, R), t); };
      if (e.k === 'build') { const b = this.builds.find(b => b.id === e.b); return this.busy7(p, 'Lending a hand', 'hammer', 11, () => { if (b.done < .97) b.done = Math.min(.97, b.done + .12); this.done51(p, e); }); }
      if (e.k === 'carry' && !e.st) return this.busy7(p, 'Taking the parcel', 'gather', 2.2, () => { e.st = 1; say(a, ['Careful with it. And thank you.', `${o?.name} will be so happy.`]); this.tellYou?.(p, `Now bring it to ${o?.name}.`); });
      if (e.k === 'visit') { const L = ['When I was young this was all woods.', 'You have your mother’s walk, did you know?', 'They never listen. You listen.', 'Stay a little longer.']; say(a, L, 5); return this.busy7(p, `Sitting with ${a.name}`, 'sit', 12, () => { say(a, ['Come again. Any day. Every day.', 'That was the best part of my week.'], 5); this.done51(p, e); }); }
      if (FITS[e.k]) { const i = g.item; if (!i) return g.need; return this.busy7(p, `Giving it to ${a.name}`, 'give', 2, () => { if (!this.packOf(p).includes(i)) return; this.takeOut(p, i); if (e.k === 'food') { a.me.full = 1; a.me.fed = Math.round(this.t + 120); } if (e.k === 'med') { a.hp = Math.min(1, a.hp + .5); a.gore = 0; if (a.sick) a.sick = Math.max(1, a.sick * .4); } say(a, THANKS); this.done51(p, e); }); }
      if (e.k === 'word' && near) this.lives.say(p, `${a?.name} sends you a message.`, 3); return this.busy7(p, `Talking to ${o.name}`, 'talk', 3, () => { say(o, GOT); if (a && o) { this.lives.tie(a, o, .1); this.lives.tie(o, a, .1); } this.done51(p, e); });
    },
  });
  F0.slain = function (a, p) { const S = this.sim, h = HUNTER.has(S.kind51(a)), r = old.slain.call(this, a, p), e = h && p?.me && S.byId.has(p.id) && S.mine51(p); if (e && e.k === 'hunt') S.done51(p, e); return r; };
  // what the town needs, and who of the neighbours has time
  const make = (S, c, F, R) => {
    const L = S.board51(c), home = F.filter(p => !p.army && !p.mission && !p.plot?.k?.startsWith?.('pilg') && hyp(p.x - c.x, p.z - c.z) < 22), ad = home.filter(p => p.age > 15 && p.id !== S.me && !L.some(e => e.by === p.id)); if (ad.length < 4) return; const k = pickOf(['food', 'med', 'pelt', 'word', 'word', 'carry', 'carry', 'hunt', 'build', 'visit'], R), e = { id: S.next++, c: c.id, k, t0: Math.round(S.t), s: R() * 9 | 0, g: 3 + (R() * 4 | 0) + c.age }; if (L.filter(q => q.k === k).length > 1) return; let a;
    if (k === 'food') a = ad.filter(p => (p.me.full ?? 1) < .55 || p.me.kids.length > 1 && R() < .3).sort((p, q) => (p.me.full ?? 1) - (q.me.full ?? 1))[0]; else if (k === 'med') a = ad.find(p => p.sick || p.hp < .7); else if (k === 'visit') a = ad.filter(p => p.age > 58)[0]; else a = pickOf(ad, R); if (!a) return; e.by = a.id;
    if (k === 'word' || k === 'carry') { const o = pickOf(home.filter(p => p !== a && p.age > 12 && p.id !== S.me && p.me.mate?.[0] !== a.id), R); if (!o || L.some(q => q.to === o.id)) return; e.to = o.id; } if (k === 'build') { const b = S.builds.find(b => b.civ === c.id && b.done < .8 && b.done > .02 && b.kind !== 'farm' && hyp(b.x - c.x, b.z - c.z) < 22); if (!b) return; e.b = b.id; }
    if (k === 'hunt') { if (!S.fauna.list.some(q => HUNTER.has(S.kind51(q)) && hyp(q.x - c.x, q.z - c.z) < 34)) return; e.g += 6; } L.push(e);
  };
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R; if (c.trek || c.gone || this.danger(c)) return; const L = S.board51(c); if (L.length < 5 && R() < .3) make(S, c, F, R); if (R() > .22) return;
    const e = L.find(e => !e.w && e.k !== 'hunt' && S.t - e.t0 > 70), p = e && F.filter(p => p.id !== S.me && p.id !== e.by && p.id !== e.to && p.age > 11 && p.age < 64 && !p.me.err51 && this.free(p)).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0]; if (!p) return; e.w = p.id; p.me.err51 = e.id; this.begin(p, { k: 'err51', e: e.id, s: 0 });
  };
  DO.err51 = (p, q, S) => { const e = S.mine51(p); return !q.s ? 'Reading the notice board' : e ? S.name51(e) : 'Helping a neighbor'; };
  P.on_err51 = function (p, q, c, dt) {
    const S = this.sim, e = S.mine51(p); if (!e || !c || q.t > 150 || q.lost || this.danger(c)) { S.drop51(p); return this.end(p); }
    const stay = (x, z, r) => hyp(x - p.x, z - p.z) < r || this.walk(p, x, z, S.gait(p), dt) || p.stuck > 3;
    if (!q.s) { const b = boardAt(S, c), x = b[0] + Math.sin(b[2] + Math.PI) * -.55, z = b[1] + Math.cos(b[2] + Math.PI) * -.55; if (!q.at) { if (stay(x, z, .2)) q.at = q.t; return; } p.mv = 0; p.dir = Math.atan2(b[0] - p.x, b[1] - p.z); p.anim = 'listen'; if (q.t - q.at > 4) { q.s = 1; q.at = 0; } return; }
    const a = S.byId.get(e.by), b = e.b && S.builds.find(b => b.id === e.b), o = e.k === 'word' || e.k === 'carry' && e.st ? S.byId.get(e.to) : a, g = b ? S.door9(b, .35) : o.deep && o.me.home && S.builds.find(h => h.id === o.me.home) ? S.door9(S.builds.find(h => h.id === o.me.home), .3) : [o.x, o.z];
    if (!q.at) { if (stay(g[0], g[1], b ? .2 : .6)) { q.at = q.t; if (!b && !o.deep) { S.lives.say(p, e.k === 'word' ? `${a.name} sends you a message.` : e.k === 'carry' ? e.st ? 'This is for you.' : 'I came for the parcel.' : e.k === 'visit' ? 'I saw your note. May I sit?' : 'I saw your note. Here.', 3); } } return; }
    p.mv = 0; if (b) { p.dir = Math.atan2(b.x - p.x, b.z - p.z); p.anim = 'hammer'; } else { p.dir = Math.atan2(o.x - p.x, o.z - p.z); p.anim = e.k === 'visit' ? 'sit' : 'talk'; } const n = b ? 9 : e.k === 'visit' ? 12 : 3.5; if (q.t - q.at < n) return;
    if (e.k === 'carry' && !e.st) { e.st = 1; q.at = 0; return; } if (e.k === 'food') a.me.full = Math.max(a.me.full ?? 0, .9); if (e.k === 'med') { a.hp = Math.min(1, a.hp + .35); if (a.sick) a.sick = Math.max(1, a.sick * .5); } if (b && b.done < .97) b.done = Math.min(.97, b.done + .05); if (!b && !o.deep) S.lives.say(o, pickOf(e.k === 'word' || e.k === 'carry' ? GOT : THANKS, this.R), 4); if (e.k === 'word' && o) { S.lives.tie(a, o, .06); S.lives.tie(o, a, .06); } S.done51(p, e); this.end(p);
  };
}
