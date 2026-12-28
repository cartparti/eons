// Two kinds of report: how somebody died, and what the world is hiding.
import { finding, hourText, SEASON } from './autopsy.js';
import { END, PLACE, ORDER } from './mystery.js';
import { illName } from './health.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b);
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : '', NS = 'http://www.w3.org/2000/svg';
const LIMB = { 'right arm': 1, 'left arm': 2, 'right leg': 4, 'left leg': 8, head: 16 };
// seen from the front, so their right hand is on the left of the picture: x, y, w, h
const BOX = { head: [39, 4, 22, 22], neck: [44, 26, 12, 6], chest: [32, 32, 36, 27], belly: [33, 59, 34, 21], 'right arm': [19, 33, 12, 46], 'left arm': [69, 33, 12, 46], 'right leg': [33, 81, 16, 53], 'left leg': [51, 81, 16, 53] };
const AT = { head: [50, 14], neck: [50, 29], chest: [50, 45], belly: [50, 69], 'right arm': [25, 55], 'left arm': [75, 55], 'right leg': [41, 107], 'left leg': [59, 107] };
export function reports(X, U) {
  const { el, btn, fact, view, openSheet, row, link } = X, { head, list, line, empty, stats } = U, S = () => X.sim;
  const when = d => `Year ${d.y}, ${SEASON[d.s]}, ${hourText(d.hr)}`;
  const figure = (d, back) => {
    const W = d.w.map((w, i) => [w, i + 1]).filter(([w]) => !!w[5] === back || w[1] === 'off'), o = [], used = {}, flip = p => back && /left|right/.test(p) ? p.replace(/left|right/, m => m === 'left' ? 'right' : 'left') : p;
    for (const [p, [x, y, w, h]] of Object.entries(BOX)) { const off = d.lost & (LIMB[flip(p)] || 0); o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${p === 'head' ? 7 : 4}" class="${off ? 'off' : W.some(([q]) => q[0] === flip(p)) ? 'hurt' : ''}"/>`); if (off) { const v = p === 'head' ? 27 : /arm/.test(p) ? 38 : 87; o.push(`<path class="cut" d="M${x - 2} ${v}l${w + 4} -3"/>`); } }
    for (const [w, n] of W) { const p = flip(w[0]), k = used[p] = (used[p] || 0) + 1, [x, y] = AT[p], trunk = /chest|belly/.test(p), dx = trunk ? [0, -10, 10, -5, 6][(k - 1) % 5] : 0, dy = trunk ? [0, 6, -6, -8, 9][(k - 1) % 5] : [0, 13, -13, 24, -8][(k - 1) % 5]; o.push(`<g><circle cx="${x + dx}" cy="${y + (/head|neck/.test(p) ? (k - 1) * 5 : dy)}" r="5.200"/><text x="${x + dx}" y="${y + (/head|neck/.test(p) ? (k - 1) * 5 : dy) + 2.4}">${n}</text></g>`); }
    return `<figure><svg viewBox="12 0 76 138" role="img" aria-label="${back ? 'Back' : 'Front'} of the body with numbered wounds">${o.join('')}</svg><figcaption>${back ? 'Back' : 'Front'}</figcaption></figure>`;
  };
  const span = s => { const m = s * 9.6; return m < 12 ? 'Died at once' : m < 90 ? `About ${Math.round(m / 10) * 10} minutes` : m < 60 * 36 ? `About ${Math.round(m / 60)} hours` : `About ${Math.round(m / 1440)} days`; };
  // the page of one death
  function death(d) {
    X.play.tap(); X.page('death' + d.id, () => death(d)); const c = S().civ(d.c), top = el('div', 'who'), pic = el('div'), t = el('div'); pic.innerHTML = X.portrait({ me: d.f, age: d.age, fe: 'calm' }); t.append(el('b', '', `${d.age}, ${d.job.toLowerCase()} of ${d.cn}`), el('span', '', `Died in year ${d.y}`)); top.append(pic, t);
    const W = d.w, worst = W.length ? W.reduce((a, b) => b[2] >= a[2] ? b : a) : null, o = [top, fact('Cause of death', cap(d.how)), fact('Time of death', when(d))]; const near = S().civs.filter(q => !q.gone).map(q => [hyp(q.x - d.x, q.z - d.z), q]).sort((a, b) => a[0] - b[0])[0]; if (near) o.push(fact('Place', near[0] < 9 ? `In ${near[1].name}` : `${near[0] < 28 ? 'Near' : 'Far from'} ${near[1].name}`));
    if (d.kb) o.push(X.people('Killed by', [link({ id: d.kb[0], name: d.kb[1] })])); else if (d.by && d.by !== d.cn && !d.how.includes(d.by)) o.push(fact('At the hands of', d.by)); if (d.ill) o.push(fact('Ill with', illName({ me: { ill: d.ill } })));
    if (W.length) {
      const fig = el('div', 'autopsy'); fig.innerHTML = figure(d, false) + figure(d, true); const L = el('ol', 'findings'); for (const w of W) { const i = el('li', w === worst ? 'worst' : ''), b = el('b', '', finding(w)), s = [w[3] && cap(w[3]), w[4] && w[4] !== w[3] && `by ${w[4]}`].filter(Boolean).join(', '), ago = d.t - w[6]; i.append(b, el('span', '', [s, w === worst ? 'the worst of them' : '', ago > 15 ? `${span(ago).replace('About', '').trim()} earlier` : ''].filter(Boolean).join(', '))); L.append(i); }
      o.push(head('Autopsy'), fig, L, fact('Wounds', W.length), fact('Lived after the worst wound', span(Math.max(0, d.t - worst[6])))); const bled = /^wounds/.test(d.how); o.push(fact('What ended it', bled ? 'Blood loss' : /chest|belly|neck|head/.test(worst[0]) && worst[2] > .3 ? { head: 'Injury to the head', neck: 'Injury to the neck', chest: 'Injury to the heart and lungs', belly: 'Internal bleeding' }[worst[0]] : W.length > 3 ? 'Too many wounds' : d.ill || /fever|hunger|cold|thirst/.test(d.how) ? 'Weakened body, not the wounds' : 'Shock and blood loss'));
    } else o.push(el('p', 'small', /old age/.test(d.how) ? 'No wounds. A long life, and then sleep.' : 'No wounds on the body.'));
    if (d.k) o.push(fact('Had killed', d.k)); if (d.kin[0] || d.kin[1]) o.push(fact('Leaves behind', [d.kin[0], d.kin[1] && `${d.kin[1]} ${d.kin[1] === 1 ? 'child' : 'children'}`].filter(Boolean).join(' and ')));
    const f = S().fav(d.id); o.push(row(btn('Where it happened', () => { view.follow = null; view.goto(d.x, d.z, 9); }), ...(f ? [btn('Their life', () => X.memorial(f))] : S().kin?.has(d.id) ? [btn('Family tree', () => X.tree(d.id, d.n))] : [])));
    openSheet('death', d.n + (d.sn && d.sn !== d.n ? ` of house ${d.sn}` : ''), o, null, 'tall');
  }
  const deadRow = d => line({ pic: X.portrait({ me: d.f, age: d.age, fe: 'calm' }), t: d.n, s: `${d.age}, ${d.cn}. ${cap(d.how)}`, v: `Year ${d.y}` }, () => death(d));
  function deadList(q, n) { const L = (S().dead || []).filter(d => !q || `${d.n} ${d.sn}`.toLowerCase().includes(q)).reverse(); return [el('p', 'count', L.length ? 'The latest deaths first. Open anyone to see how it happened.' : ''), L.length ? list(L.slice(0, n).map(deadRow)) : empty('Nobody has died lately.')]; }
  const go = (x, z, d) => () => { view.follow = null; view.goto(x, z, d); };
  // ---- what the world hides, as far as anyone has found out
  function secrets() {
    const s = S(), M = s.myst, o = []; if (!M) return [empty('Let the world turn a little first.')]; const F = ORDER.map(k => s.sites.find(q => q.k === k)), found = F.filter(q => q?.label), T = s.towns().filter(c => c.lore?.th), h = s.sites.find(q => q.heart);
    o.push(head(found.length ? `The lost ${M.nm}` : 'A lost people'), el('p', 'lead', M.solved ? END[M.end].truth(M.nm) : found.length ? `Somebody lived here long before anyone now alive. ${found.length} of 6 traces have been found.` : 'Somebody lived here before. Their traces are out there, and nobody has found one yet.'));
    if (found.length) o.push(list(found.map(q => line({ t: PLACE[q.k], s: q.text }, go(q.x, q.z, 11))))); if (h?.label) o.push(list([line({ t: 'The buried temple', s: M.solved ? 'Opened' : 'On the map, still sealed' }, go(h.x, h.z, 14))]));
    if (T.length && !M.solved) o.push(head('What people believe'), list(T.map(c => line({ dot: c.color, t: c.name, s: `Say ${END[c.lore.th].t}. ${c.lore.c.length} of 6 traces seen`, v: c.lore.n > 1 ? `${c.lore.n - 1}×` : undefined, u: 'changed' }, () => X.town(c)))));
    const B = s.sites.find(q => q.myth); if (M.beast.seen) o.push(head('The beast'), el('p', 'lead', M.beast.dead ? `${cap(M.beast.nm)} is dead.` : `They call it ${M.beast.nm}. ${M.beast.seen < 3 ? 'Few believe the ones who saw it.' : 'Nobody laughs about it anymore.'}`), X.fact('Seen', `${M.beast.seen} ${M.beast.seen === 1 ? 'time' : 'times'}`), ...(B?.label ? [btn('Last seen here', go(B.x, B.z, 14), 'wide')] : []));
    const I = M.ill; if (I.told) { const c = s.civ(I.civ); o.push(head('The grey sleep'), el('p', 'lead', `People in ${c?.name || 'one town'} fall asleep standing up.${I.blame ? ` They blame ${{ gods: 'angry gods', strangers: 'strangers', witch: 'a witch', water: 'the water' }[I.blame] || I.blame}.` : ''} It has a source somewhere.`)); } if (M.done?.length) o.push(head('Solved'), ...M.done.map(t => el('p', 'lead', t)));
    const C = (s.caves || []).filter(c => c.open || c.k === 'mine'); o.push(head('Under the ground')); o.push(C.length ? list(C.map(c => line({ t: c.name || 'A mine', s: c.k === 'mine' ? `A mine with ${c.rooms.length} chambers` : `${c.seen.length} of ${c.rooms.length} chambers explored${c.shut >= 0 ? ', blocked by a cave-in' : ''}` }, () => X.showCave(c)))) : empty('No cave has been found yet.'));
    const J = s.charts().filter(i => i.by), K = s.sites.filter(q => q.k === 'hulk'); o.push(head('Out at sea'), J.length + K.length ? list([...J.map(i => line({ t: cap(i.name), s: `Found in year ${i.year} by ${s.civ(i.by)?.name || 'a lost people'}` }, go(i.x, i.z, 34))), ...K.map(q => line({ t: q.label, s: q.text }, go(q.x, q.z, 11)))]) : empty(s.charts().length ? 'There are islands nobody has ever set foot on.' : 'Nobody has gone far from the shore yet.')); return o;
  }
  return { death, deadList, deadRow, secrets };
}
