// The world's memory: a log of everything that happens, sorted by kind, the lines of rulers, and the people the player wants to keep an eye on.
import { YEAR } from './config.js';
import { illName } from './health.js';
const BIG = 420, SMALL = 200, FEED = 70, MAX = 12;
export const TOPICS = [['main', 'Main events'], ['all', 'Everything'], ['war', 'War and peace'], ['rule', 'Leaders'], ['town', 'Towns'], ['life', 'Lives'], ['faith', 'Faith'], ['crime', 'Crime'], ['wild', 'Nature']];
const CRIME = /murder|arrest|on trial|accused|stolen|thief|found dead|is missing|ransom|dies today|smashes up|jail|in chains|revenge|raid .* in|whisper about|behind bars|torches|outlaws|[Rr]obbers|robbers|had enough of the|are no more/i, RULE = /\bvote|crown|rules? the|oath|leader|chosen|chooses|promised|rising in|riot|revolt|the hall break|led them|a crowd to the door|shutters|into the crowd|kneel|will not have|fill the square|soldiers behind|speech|keeps (his|her) seat|listens, and promises/i, WILD = /tornado|volcano|earth shakes|star falls|rains?\b|storm\b|flood|drowned|fever|sickness|sick\b|cough|plague|influenza|spreads through|illness|vaccine|fire breaks|lightning|drought|attacks|forest is growing|hurricane|blizzard|ground trembles|star falls|fallen star|Stars rain|sun goes black|light dances|mountain|hillside|wildfire|great herd|stalks|pack of wolves|locusts|whale|Warm water|fields are bursting|in the wild/i, FAITH = /holy|pilgrim|temple|shrine|saint|pray|faithful/i, LIFE = /\bwed\b|born|child|statue of|songs of|hero|home again|sleeps on the street/i;
export const topic = (t, mood) => /holy ground/.test(t) ? 'faith' : /is ruined:|golden age/i.test(t) ? 'town' : /oath and join|envoy|talks begin|embassy|breaks its alliance/i.test(t) ? 'war' : CRIME.test(t) ? 'crime' : RULE.test(t) ? 'rule' : WILD.test(t) && !/army|siege|walls of/i.test(t) ? 'wild' : mood === 'war' ? 'war' : FAITH.test(t) ? 'faith' : /army|soldiers|outpost|siege|battle|alliance|prisoner|war\b|allies|spy|truce|peace|tribute/i.test(t) ? 'war' : LIFE.test(t) ? 'life' : 'town';
// what is worth keeping to draw a face once somebody is gone
const FACE = ['sex', 'skin', 'cut', 'brd', 'eye', 'hair', 'grey', 'house', 'craft', 'kids', 'kills', 'h', 'w'];
export function annals(Sim, Lives) {
  const S0 = Sim.prototype, L0 = Lives.prototype, old = { log: L0.log, die: S0.die, second: S0.second, save: S0.save, load: Sim.load, addCiv: S0.addCiv };
  S0.note = function (text, civ, x, z, mood) { const e = { y: this.year, t: Math.round(this.t), text, civ: civ ? civ.id : 0, x: x === undefined ? x : Math.round(x * 10) / 10, z: z === undefined ? z : Math.round(z * 10) / 10, mood, k: topic(text, mood) }; this.log.push(e); if (this.log.length > BIG) this.log.shift(); this.fx.push({ kind: 'news', ...e }); };
  Object.assign(S0, {
    // small things: births, weddings and quiet deaths, kept apart so they never crowd out history
    jot(text, civ, p, more) { const L = this.small || (this.small = []); L.push({ y: this.year, t: Math.round(this.t), text, civ, x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, k: 'life', who: p.id, ...more }); if (L.length > SMALL) L.shift(); },
    fav(id) { return this.favs?.find(f => f.id === id); },
    // start or stop keeping track of someone. Returns whether they are kept now, or null when the list is full
    favor(p) {
      const L = this.favs || (this.favs = []), i = L.findIndex(f => f.id === p.id); if (i >= 0) { L.splice(i, 1); return false; } if (L.length >= MAX) return null;
      const f = { id: p.id, name: p.name, civ: p.civ, since: this.year, new: 0, feed: p.me.life.map(([y, t]) => [y, t]) }; L.push(f); f.at = this.look(p); return true;
    },
    unfavor(id) { this.favs = (this.favs || []).filter(f => f.id !== id); },
    tell(p, text, quiet) { const f = this.fav(p.id); if (!f || f.dead) return; if (f.feed.length && f.feed[f.feed.length - 1][1] === text) return; f.feed.push([this.year, text]); if (f.feed.length > FEED) f.feed.splice(1, 1); if (quiet) return; f.new++; this.fx.push({ kind: 'news', text: `${p.name}: ${text}`, civ: p.civ, x: p.x, z: p.z, fav: p.id }); },
    look(p) { const m = p.me; return { civ: p.civ, craft: m.craft || '', ill: p.sick ? illName(p) : '', due: m.due ? 1 : 0, jail: m.jail ? 1 : 0, down: p.down ? 1 : 0, kills: m.kills || 0, court: m.court ? m.court[1] : '', mate: m.mate ? m.mate[1] : '', goal: m.goal ?? -1, age: Math.floor(p.age), pow: m.pow ? 1 : 0 }; },
    // once a second: what has changed for the people being watched
    watchFavs() {
      for (const f of this.favs || []) { if (f.dead) continue; const p = this.byId.get(f.id); if (!p) continue; const a = f.at || this.look(p), b = this.look(p), say = (t, q) => this.tell(p, t, q); f.at = b; f.civ = p.civ;
        if (a.civ !== b.civ) say(`Now lives in ${this.civ(b.civ)?.name}`); if (b.craft !== a.craft && b.craft) say(`Now works as a ${this.lives.craft(p).toLowerCase()}`); if (b.ill && !a.ill) say(`Fell ill: ${b.ill.toLowerCase()}`); if (!b.ill && a.ill) say('Is well again'); if (b.due && !a.due) say('Is expecting a child'); if (b.jail && !a.jail) say(`Locked up for ${p.me.jail.what}`); if (b.pow && !a.pow) say('Taken prisoner'); if (b.down && !a.down) say('Badly wounded'); if (b.kills > a.kills) say(`Killed ${b.kills - a.kills === 1 ? 'an enemy' : `${b.kills - a.kills} enemies`} in battle, ${b.kills} in all`); if (b.court && b.court !== a.court && !b.mate) say(`Is seeing ${b.court}`); if (a.court && !b.court && !b.mate) say(`No longer seeing ${a.court}`); for (const [n, t] of [[5, 'Is five years old now'], [16, 'Is sixteen, and grown up'], [60, 'Turned sixty'], [80, 'Turned eighty']]) if (a.age < n && b.age >= n) say(t); if (b.goal !== a.goal && b.goal >= 0) { const g = this.lives.about(p).goal; if (g) say(`Now wants to ${g[0]}`, true); } }
    },
    // who ruled, from when to when
    line(c) { const g = c.gov, p = g?.id && this.byId.get(g.id), R = c.rulers || (c.rulers = []), last = R[R.length - 1]; if (p) { if (!last || last[0] !== p.id || last[4]) { if (last && !last[4]) last[4] = this.year; R.push([p.id, p.name, this.realm.title(c, p), g.since || this.year, 0]); if (R.length > 14) R.shift(); } else last[2] = this.realm.title(c, p) || last[2]; } else if (last && !last[4]) last[4] = this.year; },
    // all towns of one people: a mother town and those its settlers founded share a banner
    realmOf(c) { return this.civs.filter(q => !q.gone && q.color === c.color).sort((a, b) => a.id - b.id); },
  });
  S0.addCiv = function (i, j, n, from, ...r) { const d = old.addCiv.call(this, i, j, n, from, ...r); if (d) { d.born = this.year; if (from) d.from = [from.id, from.name]; } return d; };
  S0.second = function () { old.second.call(this); this.later(() => { this.watchFavs(); for (const c of this.civs) if (!c.gone && c.gov) this.line(c); }); };
  const tally = (c, k) => { if (c) { c.tally = c.tally || { b: 0, d: 0, w: 0 }; c.tally[k]++; } };
  L0.log = function (p, text) {
    old.log.call(this, p, text); const S = this.sim, c = S.civ(p.civ); if (text.startsWith('Born to')) { tally(c, 'b'); S.jot(`${p.name} is born in ${c?.name}, to ${text.slice(8)}.`, p.civ, p); } else if (text.startsWith('Married ')) { const l = S.small?.[S.small.length - 1]; if (!(l?.pair && l.pair === p.me.mate?.[0])) S.jot(`${p.name} and ${text.slice(8)} marry in ${c?.name}.`, p.civ, p, { pair: p.id }); } if (S.favs?.length) S.tell(p, text);
  };
  S0.die = function (p, how, by, ...r) {
    const c = this.civ(p.civ), at = this.people.includes(p), fight = !!p.army || /battle|the wall/.test(how || ''), f = this.fav(p.id); if (at) { tally(c, 'd'); if (fight) tally(c, 'w');
      const l = this.small?.[this.small.length - 1]; if (fight) { if (l?.fell === p.civ && this.t - l.t < 40) { l.n++; l.text = `${l.n} fighters of ${c?.name} fall in battle.`; } else this.jot(`${p.name} of ${c?.name} falls in battle.`, p.civ, p, { fell: p.civ, n: 1 }); } else this.jot(`${p.name} of ${c?.name} dies at ${Math.floor(p.age)}: ${how || 'nobody knows why'}.`, p.civ, p);
      if (f && !f.dead) { this.tell(p, `Died at ${Math.floor(p.age)}: ${how || 'nobody knows why'}`); f.dead = [this.year, Math.floor(p.age), how || 'unknown']; f.x = p.x; f.z = p.z; f.me = {}; for (const k of FACE) if (p.me[k] !== undefined) f.me[k] = p.me[k]; } }
    return old.die.call(this, p, how, by, ...r);
  };
  S0.save = function () { const d = old.save.call(this); d.small = this.small || []; d.favs = this.favs || []; return d; };
  Sim.load = d => { const s = old.load.call(Sim, d); s.small = [...(d.small || [])]; s.favs = JSON.parse(JSON.stringify(d.favs || [])); for (const e of s.log) if (!e.k) e.k = topic(e.text, e.mood); return s; };
}
// everything of one kind, newest first
export function history(s, kind, civ) { let L = kind === 'main' ? s.log : kind === 'all' || kind === 'life' ? [...s.log, ...(s.small || [])] : s.log; if (kind !== 'main' && kind !== 'all') L = L.filter(e => e.k === kind); if (civ) L = L.filter(e => e.civ === civ.id || e.text.includes(civ.name)); return L.map((e, i) => [e, i]).sort((a, b) => (b[0].t ?? (b[0].y - 1 - (s.y0 || 0)) * YEAR) - (a[0].t ?? (a[0].y - 1 - (s.y0 || 0)) * YEAR) || b[1] - a[1]).map(q => q[0]); }
