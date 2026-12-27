// The front door: continue, make a new world, the library of worlds, and settings.
import { N, BIOMES, AGES } from './config.js';
import { World, SHAPES, CLIMES } from './world.js';
import { prefs, savePrefs, list, fetchWorld, drop, shelf, store } from './save.js';
const $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, any = l => l[Math.random() * l.length | 0];
const RGB = BIOMES.map(b => [1, 3, 5].map(i => parseInt(b.color.slice(i, i + 2), 16)));
export function landMap(w) {
  const c = el('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N); for (let k = 0; k < N * N; k++) { const i = k % N, j = k / N | 0, sh = 1 + Math.max(-.4, Math.min(.35, (w.h[j * (N + 1) + i] - w.h[(j + 1) * (N + 1) + i + 1]) * .16)), t = w.tree[k] > .1 ? .76 : 1, wet = w.wd[k] > .06, c = wet ? w.th[k] + w.wd[k] > .02 ? [58, 163, 184] : [23, 96 + Math.max(-30, w.th[k] * 6), 110 + Math.max(-30, w.th[k] * 6)] : RGB[w.biome[k]]; for (let q = 0; q < 3; q++) im.data[k * 4 + q] = c[q] * (wet ? 1 : sh * t); im.data[k * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c;
}
export const newName = () => any([() => `The ${any(FIRST)} ${any(LAST)}`, () => `${any(FIRST)}${any(['mere', 'fell', 'land', 'wold', 'reach', 'moor', 'vale'])}`, () => `${any(LAST)} of ${any(OF)}`])();
const FIRST = ['Amber', 'Hollow', 'Silver', 'Long', 'Broken', 'Quiet', 'Red', 'Winter', 'Salt', 'Green', 'Last', 'First', 'Iron', 'Lost', 'Golden', 'Stone', 'Raven', 'Bright'], LAST = ['Reach', 'Shore', 'Crown', 'Isles', 'Wilds', 'Valleys', 'Steppe', 'Garden', 'Deep', 'Marches', 'Cradle', 'Horizon'], OF = ['Ash', 'Glass', 'Rain', 'Embers', 'Giants', 'Morning', 'Wolves', 'Dust', 'Rivers', 'Kings', 'Echoes'];
export const RULES = {
  pace: ['Pace of history', [['slow', 'Slow'], ['steady', 'Steady'], ['quick', 'Quick']]], weather: ['Weather', [['calm', 'Calm'], ['natural', 'Natural'], ['wild', 'Wild']]], fate: ['Fate of towns', [['gentle', 'Gentle'], ['natural', 'Natural'], ['harsh', 'Harsh']]], crowd: ['Population', [['small', 'Small, 300'], ['medium', 'Medium, 560'], ['large', 'Large, 900']]],
};
export const pick = (label, opts, value, fn) => { const l = el('label', 'fact'), s = el('select'); for (const [v, t] of opts) { const o = el('option', '', t); o.value = v; s.append(o); } s.value = value; s.onchange = () => fn(s.value); l.append(el('span', '', label), s); return l; };
const field = (label, value, more) => { const l = el('label', 'fact'), i = el('input'); i.value = value; Object.assign(i, more); l.append(el('span', '', label), i); return [l, i]; };
export function front({ ask, play, enter, sim, view, saveNow, leaveTitle, onDrop }) {
  const box = $('panel'), show = (title, body) => { $('panelT').textContent = title; $('panelB').replaceChildren(...body); box.hidden = false; $('panelB').scrollTop = 0; }, close = () => { box.hidden = true; clearTimeout(drawT); }; let drawT = 0, busy = false; $('panelX').onclick = () => { play.tap(); close(); };
  const button = (t, fn, c = '') => { const b = el('button', c, t); b.onclick = () => { play.tap(); fn(b); }; return b; };
  // ---- a new world: draw it, look at it, change it, then step in
  function make() {
    let seed = Math.random() * 1e9 | 0, world = null; const o = { shape: 'any', clime: 'any', peoples: '4' }, map = el('canvas', 'map'), x = map.getContext('2d'), say = el('p', 'small', ''), go = button('Begin', () => start(), 'main'); map.width = map.height = N * 2;
    const [nameL, name] = field('Name', newName(), { maxLength: 28, autocomplete: 'off' }), [seedL, sd] = field('Seed', seed, { inputMode: 'numeric', maxLength: 10, autocomplete: 'off' });
    const opts = () => ({ ...(o.shape !== 'any' && { shape: o.shape }), ...(o.clime !== 'any' && { clime: o.clime }) }), draw = () => { clearTimeout(drawT); world = null; go.disabled = true; say.textContent = 'Drawing the land'; map.style.opacity = .4; drawT = setTimeout(() => { world = new World(seed, opts()); x.imageSmoothingEnabled = true; x.drawImage(landMap(world), 0, 0, N * 2, N * 2); map.style.opacity = 1; go.disabled = false; const t = l => l.find(q => q[0] === world.G[l === SHAPES ? 'shape' : 'clime'])[1]; say.textContent = `${t(SHAPES)}, ${t(CLIMES).toLowerCase()}`; }, 60); };
    sd.onchange = () => { const v = sd.value.trim(); seed = /^\d+$/.test(v) ? +v % 1e9 | 0 : [...v].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7) >>> 1; draw(); };
    const start = () => { if (!world) return; const w = world, run = () => { close(); enter({ seed, world: w, name: name.value.trim() || newName(), peoples: +o.peoples, opts: opts() }); }; if (shelf() || store.cloud || $('continue').hidden) return run(); ask('Replace your world?', 'This device can only keep one world, so the one you have now would be lost.', 'New world', run); };
    show('New world', [map, say, button('Draw another', () => { seed = Math.random() * 1e9 | 0; sd.value = seed; draw(); }), el('h3', '', 'The land'), nameL, pick('Shape', [['any', 'Surprise me'], ...SHAPES], 'any', v => { o.shape = v; draw(); }), pick('Climate', [['any', 'Surprise me'], ...CLIMES], 'any', v => { o.clime = v; draw(); }), seedL, el('h3', '', 'The people'), pick('Peoples at the start', [['0', 'None, I will place them'], ['2', 'Two'], ['4', 'Four'], ['6', 'Six'], ['8', 'Eight']], o.peoples, v => { o.peoples = v; }), ...rules(false), el('div', 'dockrow')]); $('panelB').lastChild.append(go); draw();
  }
  const rules = live => Object.entries(RULES).map(([k, [t, L]]) => pick(t, L, live && sim()?.rules?.[k] || prefs[k], v => { prefs[k] = v; savePrefs(); if (live && sim()) sim().rules = { ...sim().rules, [k]: v }; }));
  // ---- the library
  async function worlds() {
    const d = el('div', 'towns'); show('Worlds', [d]); d.append(el('p', 'lead', 'Looking for your worlds')); const L = await list(); if (box.hidden) return; d.replaceChildren(...L.map(m => { const r = el('div', 'slot'), b = button('', () => open(m, b)), t = el('span', '', m.name), x = button('Delete', () => ask(`Delete ${m.name}?`, `Year ${m.year}, ${m.people} people. This cannot be undone.`, 'Delete', async () => { const now = sim()?.id === m.id; await drop(m.id); if (now) { dropped = m.id; onDrop(); } worlds(); }), 'ghost'); t.append(el('small', '', `Year ${m.year}, ${m.people} people${m.era ? `, ${m.era}` : ''}`), el('small', '', `Saved ${new Date(m.saved).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}${m.cloud ? ', on your account' : ''}`)); b.append(t); r.append(b, x); return r; })); if (!L.length) d.append(el('p', 'lead', 'No worlds yet.')); d.append(button('New world', make, 'main wide'));
  }
  let dropped = null;
  async function open(m, b) { if (busy) return; busy = true; b?.classList.add('wait'); try { if (sim()?.id === m.id && !m.cloud && dropped !== m.id) { close(); leaveTitle(); return; } const d = await fetchWorld(m); saveNow(true); close(); enter({ data: d }); } catch (e) { console.warn(e); ask('That world would not open', 'It may be damaged, or you may be offline. Nothing has been deleted.', 'OK', () => {}); } finally { busy = false; b?.classList.remove('wait'); } }
  // ---- settings
  function settings(live) {
    const set = (k, fn) => v => { prefs[k] = v; savePrefs(); fn?.(v); }; show('Settings', [el('h3', 'first', 'This device'), pick('Graphics', [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']], prefs.quality, set('quality', v => view.quality(v))), pick('Sound', [['1', 'On'], ['', 'Off']], prefs.sound ? '1' : '', v => { prefs.sound = !!v; savePrefs(); play.tap(); }), pick('Blood', [['full', 'Full'], ['less', 'Less'], ['none', 'None']], prefs.blood, set('blood')), pick('Speech over heads', [['1', 'On'], ['', 'Off']], prefs.speech ? '1' : '', v => { prefs.speech = !!v; savePrefs(); }), el('h3', '', live ? 'This world' : 'Worlds'), ...rules(true), el('p', 'small', 'A slower pace gives every era more years to grow up in. Bigger populations need a stronger phone or computer.')]);
  }
  return { make, worlds, settings, open, close, get dropped() { return dropped; }, clear() { dropped = null; } };
}
