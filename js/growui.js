// Report cards and the state of the land: what a child is good at, who sits next to them, and what the hills around a town look like.
import { SUB56, pupil } from './schools.js';
import { LAW56 } from './wilds.js';
import { KIT } from './boardui.js';
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : '', GRADE = v => v > .75 ? 'Brilliant' : v > .5 ? 'Very good' : v > .3 ? 'Good' : v > .12 ? 'Getting there' : 'A beginning';
// one person's school years, for their own page and for anyone who looks them up
export function report56(X, p, K) {
  const S = X.sim, s = p.me.sch56, { fact, bar } = X, c = S.civ(p.civ); if (!s || !s.n && !s.b && !s.r) return []; const L = [K.head(p.age < 16 ? 'School' : 'School years')], who = (t, q, sub) => { if (!q) return; const o = S.byId.get(q[0]); L.push(K.list([K.line({ ...(o ? { pic: K.portrait(o) } : { dot: '#555' }), t: q[1], s: o ? t : `${t}, no longer here`, ...(sub ? { v: sub[0], u: sub[1] } : {}) }, o ? () => X.showPerson(o) : null)])); };
  for (const [k, n, col] of S.subs56(c)) if (s.m[k] > .03) { const b = bar(n, s.m[k], col); b.title = GRADE(s.m[k]); L.push(b); } if (s.p) L.push(fact('Best pupil of the year', s.p === 1 ? 'Once' : `${s.p} times`)); if (s.s > 2 && p.age < 16) L.push(fact('Skipped class', `${s.s} times`)); who('Favorite teacher', s.t); who(p.age < 16 ? 'Rival' : 'Rival since they were small', s.r, s.w ? [s.w, 'wins'] : 0); who(s.over ? 'Used to pick on them. That is over' : p.age < 16 ? 'Picks on them' : 'Made their childhood miserable', s.b); if (s.v) who(p.age < 16 ? 'The one they pick on' : 'Was the one they picked on', s.v); return L;
}
export function school56(X, c, K) {
  const S = X.sim, { fact } = X, F = S.folk(c), P = F.filter(pupil), H = S.house56(c), on = c.cls56 && S.t - c.cls56.t < 60 && !c.cls56.done; if (!P.length && !H) return []; const top = P.filter(p => S.best56(p)).sort((a, b) => S.best56(b)[1] - S.best56(a)[1])[0], T = F.find(p => p.me.craft === 'teacher') || on && S.byId.get(c.cls56.T);
  return [K.head('School'), fact('Lessons', H ? 'In the schoolhouse' : 'By the fire, with one of the elders'), fact('Children', P.length), ...(T ? [fact('Teacher', T.name)] : []), ...(on ? [fact('Right now', S.subs56(c).find(q => q[0] === c.cls56.sub)[1])] : []), ...(top ? [K.list([K.line({ pic: K.portrait(top), t: top.name, s: `Best in town at ${S.subs56(c).find(q => q[0] === S.best56(top)[0])[1].toLowerCase()}` }, () => X.showPerson(top))])] : [])];
}
// forest, soil and game around a town
export function land56(X, c, K) {
  const S = X.sim, { fact, bar, btn, el } = X, G = S.land56(c), L = c.land56 || { log: [] }, me = X.hero.p, lead = me && S.realm.ruler(c)?.id === me.id, col = v => v > .75 ? '#6fbf6a' : v > .5 ? '#e0b93c' : '#e06a3c', out = [K.head('The land around it')];
  if (!G.bare) out.push(bar('Forest', G.wood, col(G.wood))); out.push(bar('Soil', G.soil, col(G.soil)), bar('Wild animals', G.game, col(G.game))); const say = [G.hill > .22 ? 'The hills above are bare. Heavy rain could bring them down into the town.' : '', G.soil < .75 ? 'Fields give less where the soil is gone.' : '', G.game < .5 ? 'The herds stay away from here.' : ''].filter(Boolean); if (say.length) out.push(el('p', 'none', say.join(' ')));
  for (const [k, [n, t]] of Object.entries(LAW56)) { if (L[k]) out.push(fact(n, `Since year ${L[k]}`)); if (lead) { const b = btn(L[k] ? `End ${n.toLowerCase()}` : `Declare ${n.toLowerCase()}`, () => { X.play.tap(); X.news(S.law56(c, k, !L[k], me)); X.refresh?.(); }, 'wide'); out.push(b, el('p', 'none', t)); } }
  if (L.log.length) out.push(K.list(L.log.slice(0, 6).map(([y, t]) => K.line({ dot: /law/.test(t) ? '#7fd08a' : '#b0703c', t, s: `Year ${y}` }, null)))); return out;
}
export function growui(Hero) {
  const H = Hero.prototype, old = { court: H.court };
  Object.assign(H, {
    court(e) { if (e.a === 'trade56') return setTimeout(() => this.trade56(), 900); if (e.a === 'quiz56') return this.quiz56(e); return old.court.call(this, e); },
    // three questions, and the whole class listening
    quiz56(e) {
      const { X } = this, { el, btn, play } = X, s = X.sim, p = this.p; if (!p) return; const T = s.byId.get(e.id), Q = s.quiz56(p, e.sub), name = s.subs56(s.civ(p.civ)).find(q => q[0] === e.sub)[1]; if (!Q.length) return; let i = 0, right = 0; const box = el('div'), ask = () => {
        const q = Q[i], g = el('div', 'rule54'); let done = 0; for (const a of q.a) { const b = btn('', () => { if (done) return; done = 1; const y = a === q.y; right += y; play[y ? 'coin' : 'tap']?.(); b.classList.add(y ? 'yes56' : 'no56'); if (!y) [...g.children].find(c => c.dataset.a === q.y)?.classList.add('yes56'); setTimeout(() => { if (++i < Q.length) ask(); else end(); }, 1100); }); b.dataset.a = a; b.append(el('b', '', cap(a))); g.append(b); } box.replaceChildren(el('p', 'count', `Question ${i + 1} of ${Q.length}`), el('p', 'lead', cap(q.q)), g);
      }, end = () => { const t = s.mark56(p, e.sub, right, Q.length, T); box.replaceChildren(el('p', 'lead', t), btn('Go outside', () => X.close(), 'wide main'), btn('Your report card', () => this.school56(), 'wide')); }; X.openSheet('quiz56', `${name}${T ? `, with ${T.name.split(' ')[0]}` : ''}`, [box]); ask();
    },
    // sixteen: the door is open, and every way has somebody standing in it
    trade56() {
      const { X } = this, { el, btn, play } = X, s = X.sim, p = this.p; if (!p || p.me.sch56?.end) return; const c = s.civ(p.civ), W = s.ways56(p), g = el('div', 'rule54'), was = p.me.craft; for (const [k, why] of W) { const b = btn('', () => { play.tap(); const t = s.choose56(p, k, why); s.grown51(p); X.close(); X.news(t); }); p.me.craft = k; b.append(el('b', '', cap(s.lives.craft(p, c).toLowerCase())), el('span', '', why)); g.append(b); } p.me.craft = was;
      X.openSheet('trade56', 'You are sixteen', [el('p', 'lead', 'Childhood is over. They all ask the same question now. What are you going to be?'), g, el('p', 'none', 'What you were good at in school makes you better at it from the first day. You can change your mind later under Do.')]);
    },
    school56() {
      const { X } = this, { el, btn, fact } = X, s = X.sim, p = this.p; if (!p) return; X.play.tap(); X.page('school56', () => this.school56()); const c = s.civ(p.civ), K = KIT, young = p.age < 16, M = c.cls56, on = M && s.t - M.t < 50 && !M.done, L = [];
      if (young) { L.push(el('p', 'count', `You are ${Math.floor(p.age)}. At sixteen you choose a trade.`)); L.push(on ? btn(`Class is on: ${s.subs56(c).find(q => q[0] === M.sub)[1].toLowerCase()}. Take me there`, () => { X.close(); this.go9(M.x + Math.sin(M.d) * .9, M.z + Math.cos(M.d) * .9, 'class', { r: .6 }); }, 'wide main') : el('p', 'none', 'No class right now. There is one almost every day, and you will hear when it starts.')); }
      const R = report56(X, p, K); L.push(...(R.length ? R : [el('p', 'none', young ? 'You have not been to school yet.' : 'You learned everything outside.')])); const b = p.me.pal51 && s.byId.get(p.me.pal51[0]); if (b) L.push(K.head('Best friend'), K.list([K.line({ pic: K.portrait(b), t: b.name, s: X.doing(b) }, () => X.showPerson(b))])); if (young) { const C = s.folk(c).filter(q => pupil(q) && q !== p).sort((a, b) => (p.me.ties[b.id] || 0) - (p.me.ties[a.id] || 0)).slice(0, 12); if (C.length) L.push(K.head('In your class'), K.list(C.map(q => K.line({ pic: K.portrait(q), t: q.name, s: `${Math.floor(q.age)}, ${X.doing(q).toLowerCase()}` }, () => X.showPerson(q))))); }
      X.openSheet('school56', young ? 'School' : 'Your school years', L);
    },
  });
}
