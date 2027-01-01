// Reading the notice board and keeping an errand in view while you play.
import { STAND } from './errands.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b);
export const KIT = {};
export function boardList(c) {
  const K = KIT, X = K.X;
  const { el, btn } = X, S = X.sim, { head, list, line, portrait } = K, L = S.board51(c), p = X.hero.p, out = []; if (p) { const [k, n, more, nx] = S.stand51(c, p); out.push(el('p', 'lead', `You are ${n[0].toLowerCase() + n.slice(1)}.${nx ? ` ${more} more ${more === 1 ? 'errand' : 'errands'} and you are ${nx[0].toLowerCase() + nx.slice(1)}.` : ''}${k ? ` Shops here ask ${k * 4}% less of you.` : ''}`)); }
  if (!L.length) out.push(el('p', 'none', 'Nothing is pinned up today. Come back later.')); else out.push(...L.map(e => { const a = S.byId.get(e.by), w = e.w && S.byId.get(e.w), d = el('div', 'note51'), t = el('div'), mine = p && e.w === p.id; const pic = a && portrait(a); if (pic) { const i = el('i'); i.innerHTML = pic; d.append(i); } t.append(el('b', '', S.name51(e)), el('span', '', `“${S.text51(e)}”`), el('small', '', `${a?.name || ''} gives ${e.g} gold${w ? `. ${mine ? 'You are on it' : `${w.name} is on it`}` : ''}`)); d.append(t); if (p) { if (mine) d.append(btn('Give up', () => { S.drop51(p); X.play.tap(); X.hero.read51(c); X.hero.ui(); }, '')); else if (!w) { const b = btn('Take it', () => { const r = S.take51(p, e); X.play.tap(); if (r) return X.hero.tip(r); X.close(); X.hero.say51(1); X.hero.ui(); }, 'main'); b.disabled = !!p.me.err51; d.append(b); } } return d; }));
  const D = c.board51d || []; if (D.length) out.push(head('Lately'), list(D.map(d => { const q = S.byId.get(d[0]); return line({ ...(q ? { pic: portrait(q) } : { dot: '#777' }), t: d[1], s: d[2] }, q ? () => K.person(q) : null); }))); return out;
}
export function boardui(Hero) {
  const H = Hero.prototype, old = { ui: H.ui, do: H.do, act: H.act, end: H.end };
  Object.assign(H, {
    do(b) { if (b[1] === 'board51') { this.X.play.tap(); return this.read51(b[3]); } return old.do.call(this, b); },
    read51(c) { const { X } = this; X.openSheet('board', `${c.name}, the notice board`, boardList(c)); },
    say51(first) { const s = this.X.sim, e = s.mine51(this.p); if (!e) return; const g = s.goal51(this.p, e); this.tip(g.need || `${first ? 'You take the note. ' : ''}Go to ${g.who}.`); },
    chip51() {
      const s = this.X.sim, p = this.p, e = s.mine51(p), { el } = this.X; let b = this.errB; if (!b) { if (!this.tripE) this.tripUi(); if (!this.tripE?.parentNode) return; b = this.errB = this.X.btn('', () => { const e = this.X.sim.mine51(this.p); if (!e) return; const g = this.X.sim.goal51(this.p, e); if (g.need && !g.hunt) return this.say51(); if (hyp(g.to[0] - this.p.x, g.to[1] - this.p.z) < 1.15 && !g.hunt) return this.say51(); this.go9(g.to[0], g.to[1], g.who, { r: g.hunt ? 4 : .8 }); }, 'err51'); this.errT = el('b'); this.errS = el('span'); b.append(this.errT, this.errS); this.tripE.after(b); }
      const on = !!e && !this.trip && !s.fight; if (b.hidden !== !on) b.hidden = !on; if (!on) return; const g = s.goal51(p, e), d = Math.round(hyp(g.to[0] - p.x, g.to[1] - p.z) * 5.8), t = s.name51(e), u = g.need || (d < 7 ? g.act : `${g.who[0].toUpperCase() + g.who.slice(1)}, ${d} m. Tap to walk there`); if (this.errT.textContent !== t) this.errT.textContent = t; if (this.errS.textContent !== u) this.errS.textContent = u;
    },
    ui(all) { old.ui.call(this, all); if (this.p) { this.chip51(); this.asked51(); } },
    // a small voice beside you
    asked51() { const { X } = this, s = X.sim, p = this.p, a = X.$('ask'); if (X.open || a && !a.hidden || this.trip || s.auto || p.age < 16) return; const w = s.wonder51(p); if (!w) return; X.ask(`${w.k.name}, ${Math.floor(w.k.age)}, looks up at you`, `“${w.q[0]}”`, w.q[1], () => s.reply51(p, w.k, w.q, 0), w.q[3], () => s.reply51(p, w.k, w.q, 1)); },
    end(q) { if (this.errB) this.errB.hidden = true; return old.end.call(this, q); },
  });
}
