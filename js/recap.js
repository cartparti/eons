// Where was I? When you come back to a world after a while: who you were, what was going on, and what has happened lately.
import { YEAR } from './config.js';
const LOUD = /enter the|Uprising|Riot|murder|crown|falls|gone|massacre|executed|spreads through|breaks out|Games|found|marr|war |peace|earthquake|volcano|flood|dies|born|finish|leader|legend/i;
const since = ms => { const m = ms / 60000, h = m / 60, d = h / 24, n = (v, t) => `${Math.round(v)} ${t}${Math.round(v) === 1 ? '' : 's'} ago`; return m < 90 ? n(Math.max(1, m), 'minute') : h < 36 ? n(h, 'hour') : d < 60 ? n(d, 'day') : n(d / 30, 'month'); };
// what the save remembers about the evening it was made on
export function look49(s, view, hero, from) { const l = view.look, r = v => Math.round(v * 10) / 10; return { at: Date.now(), t: Math.round(s.t), from: Math.round(from), me: hero.p?.id || 0, x: r(l.x), z: r(l.z), d: r(Math.min(120, l.d)) }; }
export function recall49(s) {
  const q = s.look49 || {}, from = Math.min(q.from ?? 1e12, s.t - YEAR * 1.5), now = [], alive = s.civs.filter(c => !c.gone), big = [...alive].sort((a, b) => (b.pop || 0) - (a.pop || 0));
  for (const r of Object.values(s.war.rel)) if (r.s === 'war') { const a = s.civ(r.a), b = s.civ(r.b); if (a && b && !a.gone && !b.gone) { const A = s.war.armies.find(m => m.civ === a.id || m.civ === b.id); now.push({ c: a, t: `${a.name} and ${b.name} are at war`, s: A ? 'An army is in the field' : 'No army is out right now', x: A?.x ?? a.x, z: A?.z ?? a.z }); } }
  for (const c of big) { const o = c.tp8?.on; if (o?.sc) { const V = s.scene49(c.id); now.push({ c, t: V?.title || 'A turning point', s: `${c.name} has to decide`, x: o.sc.x, z: o.sc.z }); } }
  for (const c of big) { const o = c.ep9?.on; if (o) now.push({ c, t: `${c.name} is building something great`, s: 'Everyone is helping', x: o.x, z: o.z }); }
  for (const c of alive) if (c.trek) now.push({ c, t: `${c.name} is still looking for a home`, s: 'On the road', x: s.byId.get(c.trek.lead)?.x ?? c.x, z: s.byId.get(c.trek.lead)?.z ?? c.z });
  const seen = new Set(), L = [...s.log].reverse().filter(e => (e.t ?? (e.y - 1) * YEAR) >= from), pick = []; for (const P of [e => e.mood === 'war' || e.mood === 'peace' || e.mood === 'age' || LOUD.test(e.text), () => 1]) for (const e of L) { if (pick.length > 5) break; const k = e.civ + (e.k || '') + e.text.slice(0, 14); if (pick.includes(e) || seen.has(k) || !P(e)) continue; seen.add(k); pick.push(e); }
  return { ago: q.at > 1e6 ? since(Date.now() - q.at) : '', now: now.slice(0, 5), log: pick.sort((a, b) => (b.t ?? b.y * YEAR) - (a.t ?? a.y * YEAR)), favs: (s.favs || []).filter(f => s.byId.has(f.id) && f.feed.length).slice(0, 3), me: s.byId.get(s.me || 0) || null, was: !s.me && s.byId.get(q.me) || null };
}
export function recap(X) {
  const { el, btn, row, play } = X; let held = 0;
  function open() {
    const s = X.sim, R = recall49(s), K = X.kit(), p = R.me || R.was, out = [], go = (x, z, d = 16) => () => { play.tap(); X.close(); X.view.follow = null; X.view.goto(x, z, d); };
    out.push(el('p', 'lead', `${X.when()}.${R.ago ? ` You were last here ${R.ago}.` : ''}`));
    if (p) { const t = s.stepAt?.(p), b = el('div', 'who'), i = el('div'), m = el('div'); i.innerHTML = X.portrait(p); m.append(el('b', '', p.name), el('span', '', `${Math.floor(p.age)}, ${s.lives.craft(p, s.civ(p.civ)).toLowerCase()} in ${s.civ(p.civ)?.name || 'the wild'}`)); if (t) m.append(el('span', '', `Goal: ${t[0].charAt(0).toLowerCase() + t[0].slice(1)}`)); b.append(i, m); out.push(K.head(R.me ? 'You were' : 'You last played as'), b, btn(`Carry on as ${p.name}`, () => { play.tap(); X.close(); X.hero.begin(p); }, 'wide main')); }
    if (R.now.length) out.push(K.head('Going on right now'), K.list(R.now.map(q => K.line({ flag: q.c, dot: q.c.color, t: q.t, s: q.s }, go(q.x, q.z)))));
    if (R.log.length) out.push(K.head('Lately'), K.list(R.log.map(e => K.line({ dot: s.civ(e.civ)?.color || '#888', t: e.text, s: `Year ${e.y}` }, e.x === undefined ? () => { const c = s.civ(e.civ); if (c && !c.gone) go(c.x, c.z, 26)(); } : go(e.x, e.z)))));
    if (R.favs.length) out.push(K.head('Your favorites'), K.list(R.favs.map(f => { const q = s.byId.get(f.id), n = f.feed.at(-1); return K.line({ pic: X.portrait(q), t: f.name, s: `Year ${n[0]}: ${n[1]}` }, () => { play.tap(); X.close(); X.view.goto(q.x, q.z, 8); X.view.follow = q; }); })));
    out.push(row(btn(p ? 'Just watch for now' : 'Go on', () => { play.tap(); X.close(); }, p ? '' : 'main'))); X.openSheet('recap', 'Where was I?', out, null, 'tall'); if (X.speed) { held = 1; X.pause(true); }
  }
  // time stands still while you read, and goes on as soon as you are done
  const frame = () => { if (held && X.open !== 'recap') { held = 0; X.pause(false); } };
  return { open, frame };
}
