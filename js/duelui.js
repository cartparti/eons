// What you need to see in a fight: who you face, how steady they stand, when a heavy blow is coming, and a way to step aside.
import { behind49 } from './wayfind.js';
import { FORMS } from './battles.js';
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const hyp = (a, b) => Math.sqrt(a * a + b * b);
export function duelui(Hero) {
  const H = Hero.prototype, old = { ui: H.fightUi, frame: H.frame, key: H.key, tapped: H.tapped, command: H.command };
  Object.assign(H, {
    build50() {
      const { X } = this, { el, btn } = X, b = this.dodgeB = btn('', () => {}, 'mid dg50'); b.innerHTML = '<svg viewBox="0 0 24 24"><path class="s" d="M4 17c2-7 8-9 14-7M13 5l5.500 5-6 4M4 21h9"/></svg><small>Dodge</small>'; b.setAttribute('aria-label', 'Dodge'); b.addEventListener('pointerdown', e => { e.stopPropagation(); this.dodge50(); }); this.fb.append(b);
      const f = this.foeB = el('div', 'foe50'); f.hidden = true; this.foeN = el('b'); this.foeS = el('span'); const bar = c => { const o = el('i', c), i = el('i'); o.append(i); f.append(o); return i; }; f.append(this.foeN, this.foeS); this.foeH = bar('hp50'); this.foeP = bar('po50'); this.cry = el('div', 'cry50'); this.cry.hidden = true; this.hurt5 = el('div', 'hurt50'); this.hurt5.append(el('i')); this.hurt5.hidden = true; this.box.append(f, this.cry, this.hurt5);
    },
    // whoever leads the army also decides how it stands
    command(on) { const r = old.command.call(this, on), s = this.X.sim, a = this.armyOf(); if (this.ord9.hidden || !a || a.hold || s.war.may(this.p, a) !== 'all') return r; const { el, btn } = this.X, g = el('div'); g.append(...s.war.forms50(a).map(k => { const b = btn(FORMS[k][0], () => { this.X.play.tap(); this.ord9.hidden = true; const t = s.war.form50(a, k); if (t) this.tip(t); }); b.classList.toggle('on50', a.tactic === k); return b; })); this.ord9.append(el('p', '', 'How they stand'), g); return r; },
    dodge50() { const s = this.X.sim, I = s.inp || { x: 0, z: 0 }; const t = s.roll50(I.x, I.z); if (t) this.tip(t); },
    fightUi() {
      if (!this.dodgeB) this.build50(); old.ui.call(this); const s = this.X.sim, F = s.fight, p = this.p; if (!F || !p) { this.foeB.hidden = this.cry.hidden = this.hurt5.hidden = true; return; }
      const q = F.lock, man = F.lk === 'man', near = q && hyp(q.x - p.x, q.z - p.z) < 9; if (this.foeB.hidden === !!near) this.foeB.hidden = !near;
      if (near) { const n = man ? q.name : q.name || (q.kind ? q.kind[0].toUpperCase() + q.kind.slice(1) : 'Beast'), hp = man ? q.hp : Math.max(0, 1 - (q.hurt || 0) / (.55 * (q.size || 1) * (q.rogue ? 4 : 1))), po = man ? s.poise(q) : 1, open = q.reel > s.t; if (this.foeN.textContent !== n) this.foeN.textContent = n; const t = !man ? '' : q.down ? 'On the ground' : open ? 'Reeling, finish it' : q.sw?.h ? 'Heavy blow coming' : q.pose === 5 ? 'Guard up' : q.hp < .35 ? 'Badly hurt' : ''; if (this.foeS.textContent !== t) this.foeS.textContent = t; this.foeH.style.width = Math.round(Math.max(0, Math.min(1, hp)) * 100) + '%'; this.foeP.style.width = Math.round((open ? 0 : po) * 100) + '%'; this.foeP.parentNode.hidden = !man; this.foeB.classList.toggle('open', !!open); }
      const N = F.warn > s.t ? ['Heavy blow! Dodge or block', F.warn, 1] : F.note?.[1] > s.t ? F.note : null; if (this.cry.hidden === !!N) this.cry.hidden = !N; if (N && this.cry.textContent !== N[0]) { this.cry.textContent = N[0]; } if (N) this.cry.classList.toggle('bad', !!N[2]); this.dodgeB.classList.toggle('held', F.roll > s.t); this.dodgeB.classList.toggle('now50', F.warn > s.t);
      this.strikeB.style.setProperty('--ch', Math.round((F.charge || 0) * 100) + '%'); this.strikeB.classList.toggle('charge50', F.charge > .05);
      const h = F.hurt, on = h && s.t - h[1] < 1; if (this.hurt5.hidden === !!on) this.hurt5.hidden = !on; if (on) { const v = this.X.view, yaw = v.eyes ? v.hy : v.look.tyaw + 3.1416; this.hurt5.style.transform = `rotate(${(Math.PI - (h[0] - yaw)) * 180 / Math.PI - 180}deg)`; this.hurt5.style.opacity = 1 - (s.t - h[1]); }
    },
    frame(dt, keys) { const r = old.frame.call(this, dt, keys); if (this.X.sim.fight && this.dodgeB) { this.fightUi(); this.watch50(dt); } return r; },
    // the camera keeps the fight in view: never behind a wall, and never with your enemy at its back
    watch50(dt) { const s = this.X.sim, v = this.X.view, F = s.fight, p = this.p; if (!F || !p || v.eyes || this.lookT || p.deep) { this.cy50 = null; return; } if ((this.ct50 = (this.ct50 || 0) - dt) <= 0) { this.ct50 = .35; const now = v.look.tyaw, q = F.lock, to = q ? Math.atan2(p.x - q.x, p.z - q.z) : now, off = q ? Math.abs(turn(to - now)) : 0, want = behind49(s.world, p, v.look.td, off > 1.1 ? to : now); this.cy50 = Math.abs(turn(want - now)) > .2 ? want : null; } if (this.cy50 != null) v.look.tyaw += turn(this.cy50 - v.look.tyaw) * Math.min(1, dt * 2.6); },
    key(k) { if (this.p && this.X.sim.fight && k === 'x') { this.dodge50(); return true; } return old.key.call(this, k); },
    // tap an enemy to keep your eyes on that one
    tapped(g, sx, sy) { const s = this.X.sim, F = s.fight; if (!F || !g) return old.tapped.call(this, g, sx, sy); let b = null, bd = .9; for (const q of s.people) { if (q === this.p || q.down) continue; const d = hyp(q.x - g.x, q.z - g.z); if (d < bd) { bd = d; b = q; } } if (b && !s.friend9(this.p, b)) { s.mark50(b); this.X.play.tap(); this.tip(s.fight.want ? `Your eyes are on ${b.name}.` : 'You fight whoever is closest.'); } return true; },
  });
}
