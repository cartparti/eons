// Buttons for whoever leads: orders to your fighters, the move that fits the moment, and two blades pushing against each other.
import { ORDERS, mood9 } from './nerve.js';
const MOVE = { finish: ['Finish', '<path class="s" d="M12 2v13M8.500 11.500L12 15l3.500-3.500M7 6h10M5 21h14"/>'], grab: ['Throw', '<path class="s" d="M5 20l5-6M10 14l-3-5 5-3 5 3M12 6V3M17 9l3 5M14 20h7"/>'], pick: ['Pick up', '<path class="s" d="M12 16V4M7.500 8.500L12 4l4.500 4.500M4 20h16"/>'] };
const HORN = '<path class="s" d="M3 10v4h3l9 5V5L6 10zM18 9c1.200 1.800 1.200 4.200 0 6"/>';
export function orders(Hero) {
  const H = Hero.prototype, old = { ui: H.fightUi, sheet: H.sheet, hud: H.ui, key: H.key };
  Object.assign(H, {
    build9() {
      const { X } = this, { el, btn } = X, mk = (svg, n, fn, c) => { const b = btn('', fn, c); b.innerHTML = `<svg viewBox="0 0 24 24">${svg}</svg><small>${n}</small>`; b.setAttribute('aria-label', n); b.addEventListener('pointerdown', e => e.stopPropagation()); return b; };
      this.moveB = mk(MOVE.grab[1], 'Throw', () => { X.play.tap(); X.sim.doMove9(); }, 'mid mv9'); this.moveB.hidden = true; this.ordB = mk(HORN, 'Orders', () => this.command(), 'mid or9'); this.ordB.hidden = true; this.fb.append(this.moveB, this.ordB);
      this.ord9 = el('div', 'orders9'); this.ord9.hidden = true; this.bind9 = el('div', 'bind9'); this.bind9.hidden = true; const t = el('i'); this.bindI = el('i'); t.append(this.bindI); this.bind9.append(el('b', '', 'Blades locked! Tap Attack fast'), t); this.box.append(this.ord9, this.bind9);
    },
    armyOf() { const s = this.X.sim, p = this.p; return p?.army ? s.war.army(p.army) : null; },
    // the list of orders, open over the fight
    command(on = this.ord9.hidden) {
      const { X } = this, { el, btn } = X, s = X.sim, p = this.p, a = this.armyOf(), may = a && s.war.may(p, a); X.play.tap(); if (!on || !may) { this.ord9.hidden = true; if (on) this.tip(a ? 'Nobody takes orders from you yet. Fight well and you will rise.' : 'You are not with an army.'); return; }
      const top = this.ordT = el('p'), g = el('div'); g.append(...Object.entries(ORDERS).filter(([k]) => k !== 'retreat' || may === 'all' && a.aim !== 'defend').map(([k, [n]]) => btn(n, () => { X.play.tap(); this.ord9.hidden = true; const t = s.war.order(p, a, k); if (t) this.tip(t); }))); this.ord9.replaceChildren(top, g); this.ord9.hidden = false; this.ordLine();
    },
    ordLine() { const s = this.X.sim, p = this.p, a = this.armyOf(); if (!a || !this.ordT) return; const all = s.war.may(p, a) === 'all', L = all ? s.war.men(a) : s.war.squad(p, a), v = L.reduce((n, q) => n + (q.nv ?? .6), 0) / Math.max(1, L.length); this.ordT.textContent = `${all ? 'Your army' : 'Your squad'}: ${L.length}. ${mood9(v)}.`; },
    fightUi() {
      if (!this.moveB) this.build9(); old.ui.call(this); const s = this.X.sim, F = s.fight, p = this.p; if (!F || !p) { this.bind9.hidden = true; if (!F) this.ord9.hidden = true; return; } const k = s.move9(p); if (this.mv9 !== k) { this.mv9 = k; this.moveB.hidden = !k; if (k) { this.moveB.innerHTML = `<svg viewBox="0 0 24 24">${MOVE[k][1]}</svg><small>${MOVE[k][0]}</small>`; this.moveB.setAttribute('aria-label', MOVE[k][0]); } }
      const a = this.armyOf(), may = a ? s.war.may(p, a) : ''; if (this.ordB.hidden !== !may) this.ordB.hidden = !may; if (!this.ord9.hidden) this.ordLine(); const C = s.clinch; this.bind9.hidden = !C; if (C) this.bindI.style.width = Math.round(Math.max(0, Math.min(1, C.v)) * 100) + '%';
    },
    ui(all) { old.hud.call(this, all); const p = this.p, a = this.armyOf(); if (!p || !a || p.down) return; const M = { muster: 'Gathering', march: 'Marching', form: 'Lined up', fight: 'In battle', siege: 'At the walls', sack: 'In their town', back: 'Going home', rout: 'Running' }; this.line.textContent = `${a.lie ? 'Hiding' : M[a.state] || 'With the army'}${a.spirit !== undefined ? `. ${mood9(a.spirit)}` : ''}`; },
    key(k) { if (this.p && this.X.sim.fight) { if (k === 'g') { this.X.sim.doMove9(); return true; } if (k === 'o') { this.command(); return true; } } return old.key.call(this, k); },
  });
}
