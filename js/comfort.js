// How the game sits in the hand: which side the buttons are on, how big they and the letters are, where exactly they stand,
// and the battery saver. All of it belongs to this device, not to a world.
import { SCREEN } from './perf.js';
const TEXT = { s: 1, m: 1.12, l: 1.26 }, SIZE = { s: .86, m: 1, l: 1.16, x: 1.3 }, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const way = () => SCREEN.w < SCREEN.h ? 'p' : 'l';
export const lefty = prefs => prefs.hand === 'left';
// where the cluster may go: whole on the screen, clear of the bar along the bottom and of the card at the top
export function bound(prefs, x, y) { const s = SIZE[prefs.btn] || 1, w = 206 * s, h = 206 * s, side = 14; const X = Math.max(0, SCREEN.w - w - side * 2), Y = Math.max(0, SCREEN.h - h - (way() === 'p' ? 86 : 18) - (way() === 'p' ? 130 : 56)); y = clamp(y, -Y, 0); if (way() === 'l' && y > -62) { const gap = Math.max(0, (SCREEN.w - Math.min(400, SCREEN.w - 420)) / 2 - side - 178 * s); x = clamp(x, -gap, gap); } return [lefty(prefs) ? clamp(x, 0, X) : clamp(x, -X, 0), y]; }
export function comfort(prefs) {
  const e = document.documentElement, l = lefty(prefs), s = SIZE[prefs.btn] || 1, at = prefs.spot?.[way()], [x, y] = at ? bound(prefs, at[0], at[1]) : [0, 0];
  e.style.setProperty('--tz', TEXT[prefs.text] || 1); e.style.setProperty('--bz', s); e.style.setProperty('--bx', x + 'px'); e.style.setProperty('--by', y + 'px'); e.classList.toggle('left49', l); e.classList.toggle('big49', prefs.text === 'm' || prefs.text === 'l');
}
addEventListener('resize', () => setTimeout(() => comfort.prefs && comfort(comfort.prefs), 60));
// the battery saver: always, never, or as soon as the phone itself says it runs low (only some phones tell)
export const power = { low: false, can: !!navigator.getBattery };
navigator.getBattery?.().then(b => { const f = () => { power.low = !b.charging && b.level <= .25; power.on?.(); }; b.addEventListener('levelchange', f); b.addEventListener('chargingchange', f); f(); }).catch(() => { power.can = false; });
export const saving = prefs => prefs.saver === 'on' || prefs.saver === 'auto' && power.low;
// how long a picture stays up at least, in thousandths of a second. Nobody touching the screen for a while means even fewer
let touched = performance.now(); for (const k of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(k, () => { touched = performance.now(); }, { capture: true, passive: true });
export const hold49 = (prefs, now, busy) => !saving(prefs) ? 0 : !busy && now - touched > 75000 ? 62 : 29;
// ---- moving the buttons to where the thumb is
export function arrange({ el, btn, play, prefs, savePrefs, icons, done }) {
  const old = JSON.stringify([prefs.hand, prefs.btn, prefs.spot]), O = el('div', 'arr49'), card = el('div', 'card49'), C = el('div', 'acts2'), pad = el('div', 'pad'), fix = () => { comfort(prefs); const L = lefty(prefs); pad.style.transform = `translate(${L ? SCREEN.w - 92 : 92}px,${SCREEN.h - (way() === 'p' ? 190 : 92)}px)`; };
  pad.append(el('i')); for (const [k, c] of [['act', 'big'], ['hit', 'mid'], ['eye', 'mid'], ['bag', 'mid eatb']]) { const b = el('button', c); b.type = 'button'; b.tabIndex = -1; b.innerHTML = icons(k); C.append(b); } if (!prefs.spot) prefs.spot = {};
  const seg = (label, key, L) => { const r = el('div', 'seg49'), g = el('div'); for (const [v, t] of L) { const b = btn(t, () => { play.tap(); if (key === 'hand' && (prefs.hand || 'right') !== v) { for (const k of Object.keys(prefs.spot)) prefs.spot[k] = [-prefs.spot[k][0], prefs.spot[k][1]]; } prefs[key] = v; for (const o of g.children) o.setAttribute('aria-pressed', o === b); fix(); }); b.setAttribute('aria-pressed', (prefs[key] || (key === 'hand' ? 'right' : 'm')) === v); g.append(b); } r.append(el('span', '', label), g); return r; };
  const shut = keep => { if (!keep) [prefs.hand, prefs.btn, prefs.spot] = JSON.parse(old).map(v => v ?? undefined); for (const k of Object.keys(prefs.spot || {})) if (!prefs.spot[k][0] && !prefs.spot[k][1]) delete prefs.spot[k]; savePrefs(); comfort(prefs); O.remove(); play.tap(); done?.(); };
  const foot = el('div', 'row'); foot.append(btn('Put back', () => { play.tap(); prefs.spot = {}; prefs.btn = 'm'; for (const b of card.querySelectorAll('.seg49')[1].querySelectorAll('button')) b.setAttribute('aria-pressed', b.textContent === 'Normal'); fix(); }), btn('Cancel', () => shut(false)), btn('Done', () => shut(true), 'main'));
  card.append(el('b', '', 'Your buttons'), el('p', '', 'Drag the buttons to where your thumb is. You walk with the other hand.'), seg('Buttons on the', 'hand', [['left', 'Left'], ['right', 'Right']]), seg('Size', 'btn', [['s', 'Small'], ['m', 'Normal'], ['l', 'Large'], ['x', 'Huge']]), foot);
  let d = null; C.addEventListener('pointerdown', e => { e.preventDefault(); try { C.setPointerCapture(e.pointerId); } catch {} const q = prefs.spot[way()] || [0, 0]; d = [e.clientX - q[0], e.clientY - q[1], e.pointerId]; C.classList.add('held'); }); C.addEventListener('pointermove', e => { if (!d || e.pointerId !== d[2]) return; prefs.spot[way()] = bound(prefs, e.clientX - d[0], e.clientY - d[1]).map(Math.round); fix(); }); const up = () => { d = null; C.classList.remove('held'); }; C.addEventListener('pointerup', up); C.addEventListener('pointercancel', up); addEventListener('resize', () => O.isConnected && setTimeout(fix, 80));
  O.append(pad, C, card); document.getElementById('hud').append(O); O.style.position = 'fixed'; document.body.append(O); fix(); return O;
}
