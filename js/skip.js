// Skipping ahead: let the world run as fast as this device can until a season, some years or something worth seeing has gone by, then stop
// and tell what was missed.
import { YEAR } from './config.js';
const LOUD = /enter the|Uprising|Riot|murders|crown|falls|gone|massacre|executed|spreads through|breaks out|flag|Games|holy|found|marr|war |peace|earthquake|volcano|flood/i;
export function skipper(X) {
  const { $, el, btn, fact, play } = X, S = () => X.sim; let run = null; const bar = el('div', 'skip8'), say = el('span'), fill = el('i'), track = el('div', 'track'), halt = btn('Stop', () => { play.tap(); done('Stopped'); }); track.append(fill); bar.append(say, track, halt); bar.hidden = true; $('hud').append(bar);
  const alive = () => S().civs.filter(c => !c.gone), wars = () => Object.entries(S().war.rel).filter(([, r]) => r.s === 'war').map(([k]) => k);
  // name, how long at most, what to look for. A look that returns text means it has come to pass
  const UNTIL = {
    season: ['The next season', YEAR / 4, () => { const q = Math.floor(S().season * 4); return () => Math.floor(S().season * 4) !== q && 'A new season'; }], y1: ['One year', YEAR, () => () => 0], y5: ['Five years', YEAR * 5, () => () => 0], y10: ['Ten years', YEAR * 10, () => () => 0],
    birth: ['A child is born', YEAR * 10, () => { const n = S().stats.born; return () => S().stats.born > n && 'A child is born'; }],
    war: ['A war breaks out', YEAR * 10, () => { const W = new Set(wars()); return () => wars().some(k => !W.has(k)) && 'War has broken out'; }],
    era: ['A people enters a new era', YEAR * 25, () => { const A = new Map(alive().map(c => [c.id, c.age])); return () => { const c = alive().find(c => A.has(c.id) && c.age > A.get(c.id)); return c && `${c.name} enters a new era`; }; }],
    lead: ['Somebody new takes power', YEAR * 10, () => { const A = new Map(alive().map(c => [c.id, c.gov?.id])); return () => { const c = alive().find(c => c.gov?.id && A.has(c.id) && c.gov.id !== A.get(c.id)); return c && `${c.name} has a new leader`; }; }],
    fav: ['News of a favorite', YEAR * 10, () => () => run.fav && 'News of a favorite'],
  };
  function start(k) {
    if (X.hero.on || run) return; const s = S(), [name, most, make] = UNTIL[k]; X.closeSheet(); X.still(); X.saved(); run = { s, k, name, t: s.t, most, y: s.year, born: s.stats.born, died: s.stats.died, pop: new Map(alive().map(c => [c.id, [c.name, s.folk(c).length, c.age]])), news: [], n: 0 }; run.hit = make(); bar.hidden = false; $('hud').classList.add('skipping');
  }
  function drop() { run = null; bar.hidden = true; $('hud').classList.remove('skipping'); }
  function done(why, e) {
    if (!run) return; const r = run, s = S(); drop(); if (s !== r.s) return; X.pause(); X.saved(); const T = alive().map(c => { const o = r.pop.get(c.id), n = s.folk(c).length; return [c, o ? n - o[1] : null, n]; }).sort((a, b) => Math.abs(b[1] ?? 99) - Math.abs(a[1] ?? 99)), lost = [...r.pop].filter(([i]) => !alive().some(c => c.id === i)).map(([, o]) => o[0]), big = r.news.filter(e => e.fav || e.mood === 'war' || e.mood === 'age' || e.mood === 'peace' || LOUD.test(e.text)), L = (big.length > 5 ? big : r.news).slice(-14).reverse(), years = (s.t - r.t) / YEAR;
    const go = e => () => { X.closeSheet(); if (e.x !== undefined) X.view.goto(e.x, e.z, 22); }; if (e?.x !== undefined) X.view.goto(e.x, e.z, 24);
    X.openSheet('skip', years < .95 ? 'What you missed' : `Year ${r.y} to year ${s.year}`, [el('p', 'lead', why + '.'), X.stats([[s.stats.born - r.born, 'born'], [s.stats.died - r.died, 'died'], [s.people.length, 'people now']]), X.head('Towns'), X.list(T.map(([c, d, n]) => X.line({ flag: c, dot: c.color, t: c.name, s: d === null ? 'New since then' : c.age > r.pop.get(c.id)[2] ? 'Entered a new era' : '', v: n, u: d === null || !d ? 'people' : d > 0 ? `up ${d}` : `down ${-d}` }, () => X.town(c)))), ...(lost.length ? [fact('No longer there', lost.join(', '))] : []), ...(L.length ? [X.head('What happened'), X.list(L.map(e => X.line({ dot: s.civ(e.civ)?.color, t: e.text, s: `Year ${e.y ?? s.year}` }, go(e))))] : []), X.row(btn('Skip again', () => { play.tap(); start(r.k); }), btn('Play', () => { play.tap(); X.closeSheet(); X.go(); }, 'main'))]);
  }
  function open() {
    if (run) return done('Stopped'); if (X.hero.on) return X.news('Leave the person you are playing first', null, true); if (!alive().length) return X.news('Place some people first', null, true); const pick = (k) => btn(UNTIL[k][0], () => { play.tap(); start(k); }), grid = L => { const d = el('div', 'skip7'); d.append(...L.map(pick)); return d; };
    X.openSheet('skip', 'Skip ahead', [el('p', 'lead', 'The world runs as fast as this device can. When it stops, you see what you missed.'), X.head('For a while'), grid(['season', 'y1', 'y5', 'y10']), X.head('Until something happens'), grid(['birth', 'war', 'era', 'lead', ...(S().favs?.some(f => !f.dead) ? ['fav'] : [])])]);
  }
  // called with every picture while skipping. Gives true while it is at work
  function frame() {
    if (!run) return false; const s = S(); if (s !== run.s) { drop(); return false; } const end = performance.now() + 34; let why = 0; s.drip = false; do { s.step(.1); run.n++; for (const e of s.fx.splice(0)) if (e.kind === 'news') { run.news.push(e); if (run.news.length > 400) run.news.shift(); if (e.fav) run.fav = 1; } if (run.n % 5 === 0) why = run.hit(); } while (!why && s.t - run.t < run.most && performance.now() < end);
    if (run.n % 3 === 0 || why) { const y = Math.floor((s.t - run.t) / YEAR * 10) / 10; say.textContent = `Year ${s.year}`; fill.style.width = Math.min(100, (s.t - run.t) / run.most * 100) + '%'; void y; }
    if (!alive().length) done('Nobody is left alive'); else if (why) { const n = run.news.length, e = run.news.slice(-6).reverse().find(e => e.x !== undefined && (run.k !== 'fav' || e.fav) && (run.k !== 'war' || e.mood === 'war')); void n; done(why, ['season'].includes(run.k) ? null : e); } else if (s.t - run.t >= run.most) done(/^(y|s)/.test(run.k) ? `${run.name} ${run.k === 'y1' ? 'has' : 'have'} gone by` : `${Math.round(run.most / YEAR)} years went by, and it did not happen`); return true;
  }
  return { open, frame, drop, get on() { return !!run; } };
}
