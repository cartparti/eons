// What a conquered town looks like on paper: who holds it, how, and how long that can last.
import { RULE54 } from './conquest.js';
export function occupied(X, c, K) {
  const { el, btn, bar, fact, play } = X, { head, list, line, portrait } = K, S = X.sim, o = c.occ54, out = [], me = X.hero.p, H = S.held54(c);
  if (o) {
    const L = S.civ(o.by), mine = me && L?.gov?.id === me.id, G = S.garrison54(c), reb = me && o.reb.includes(me.id); out.push(head(`Ruled by ${L?.name}`), el('p', 'lead', o.rise ? 'The town is rising. It is decided in the streets right now.' : o.fire > .6 ? 'It is quiet. Too quiet.' : o.calm > .7 ? 'Most people have stopped counting the years since the war.' : `Soldiers on the square since year ${o.y}.`), bar('Anger', o.fire, '#ff5a45'), bar('Acceptance', o.calm, '#8fd07a'), fact('How they rule', RULE54[o.how][0]), fact('Soldiers in town', G.length || 'None left'), fact('Resistance', reb || !me ? `${o.reb.length} sworn` : o.reb.length > 2 ? 'People whisper about it' : 'None that you know of'), ...(!me || mine ? [fact('Working with them', o.col.length)] : []));
    if (mine) { const box = el('div', 'rule54'); for (const k in RULE54) { const b = btn('', () => { play.tap(); S.policy54(c, k); for (const q of box.children) { const on = q === b; q.classList.toggle('on', on); q.setAttribute('aria-pressed', on); } }, o.how === k ? 'on' : ''); b.setAttribute('aria-pressed', o.how === k); b.append(el('b', '', RULE54[k][0]), el('small', '', RULE54[k][1])); box.append(b); } out.push(head('How will you rule them?'), box, btn('Give them their freedom', () => X.ask(`Leave ${c.name}?`, 'Your soldiers march home and the tribute ends. They will not forget it.', 'Leave', () => { S.unbind54(c, 'leave'); X.close(); }, 'Stay', () => {}), 'wide'), ...(o.calm > .55 ? [btn('Offer to become equals', () => { S.unbind54(c, 'union'); X.close(); }, 'wide main')] : [])); }
    if (o.hist?.length) out.push(...o.hist.slice(0, 5).map(q => fact(`Year ${q[0]}`, q[1])));
  }
  if (H.length) out.push(head('Towns they hold'), list(H.map(q => line({ dot: q.color, t: q.name, s: `${RULE54[q.occ54.how][0]}. ${q.occ54.fire > .6 ? 'Close to rising' : q.occ54.calm > .6 ? 'Settling down' : 'Uneasy'}`, v: Math.round(q.occ54.fire * 100) + '%', u: 'anger' }, () => K.town(q, 'dip')))));
  return out;
}
