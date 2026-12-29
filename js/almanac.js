// The season clock on the screen, the page behind it, and the small things in the air: falling leaves, blossom, breath in the cold.
import { N, BIOMES } from './config.js';
import { mean, swing, tilt, tropical, rains } from './climate.js';
import { nameOf } from './weather.js';
const R = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = (a, b) => Math.sqrt(a * a + b * b), hash = (k, s) => { const v = Math.sin(k * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const LEAF = ['#d9a21f', '#cf6a1e', '#a5301f', '#8a5a2a'], PETAL = ['#f4c6d4', '#f8f2ee'];
// called with every picture; this: the view
export function yearly(dt) {
  const s = this.sim, l = this.look, w = s.world, sea = s.season; if (this.still || l.d > 60 || (this.yrT = (this.yrT || 0) - dt) > 0) return; this.yrT = .09;
  for (let q = 0; q < 5; q++) { const r = clamp(l.d * .7, 6, 24), x = l.x + (R() * 2 - 1) * r, z = l.z + (R() * 2 - 1) * r; if (!(x > 1 && z > 1 && x < N - 1 && z < N - 1)) continue; const k = w.tile(x, z); if (w.tree[k] < .35 || w.temp[k] > .64) continue; const id = BIOMES[w.biome[k]].kinds; if (!id.some(n => n === 'oak' || n === 'birch')) continue;
    const a = sea + clamp(.5 - w.temp[k], -.1, .4) * .16, fall = a > .56 && a < .8, pet = sea > .1 && sea < .2 && R() < .2; if (!fall && !pet) continue; const wind = s.weather.wind; this.spark(x, w.y(x, z) + 1 + R() * .8, z, { color: (fall ? LEAF : PETAL)[R() * (fall ? 4 : 2) | 0], vx: Math.cos(wind) * .35 + (R() - .5) * .3, vz: -Math.sin(wind) * .35 + (R() - .5) * .3, vy: -.28, g: -.02, life: 3.4, size: fall ? .3 : .22 }); }
  if (l.d < 16) for (const p of s.people) { if (!(p.tc < 4) || p.rx === undefined || p.hid || p.deep || p.down || Math.abs(p.rx - l.x) > 9 || Math.abs(p.rz - l.z) > 9 || R() > .045) continue; const a = p.rd ?? p.dir ?? 0, h = .3 * (p.me.h || 1) * (p.age < 14 ? .5 + p.age * .034 : 1); this.spark(p.rx + Math.sin(a) * .1, w.y(p.rx, p.rz) + (p.up || 0) + h, p.rz + Math.cos(a) * .1, { color: '#e6eef2', vx: Math.sin(a) * .16, vz: Math.cos(a) * .16, vy: .07, g: .02, life: .8, size: .2 }); }
}
const TINT = { spring: '#7fc25a', summer: '#f0c53a', autumn: '#dd7a2c', winter: '#a9d3ee', rain: '#4a9fd8', dry: '#dcb064' };
const at = (a, r) => [Math.sin(a * 6.2832) * r, -Math.cos(a * 6.2832) * r].map(v => v.toFixed(2)).join(' '), arc = (a, b, r0, r1) => `M${at(a, r1)}A${r1} ${r1} 0 ${b - a > .5 ? 1 : 0} 1 ${at(b, r1)}L${at(b, r0)}A${r0} ${r0} 0 ${b - a > .5 ? 1 : 0} 0 ${at(a, r0)}Z`;
const SIGN = { spring: '<path d="M0 9V-1M0 2C-6 2-8-2-8-6c5 0 8 3 8 8zM0-1c0-5 3-8 8-8 0 5-3 8-8 8z"/>', summer: '<circle r="4.500"/><path d="M0-10v3M0 7v3M-10 0h3M7 0h3M-7-7l2 2M5 5l2 2M-7 7l2-2M5-5l2-2"/>', autumn: '<path d="M-6 8C-9-2-2-9 8-8 9 2 2 9-6 8zM-8 10L3-3"/>', winter: '<path d="M0-9V9M-8-4.500L8 4.500M-8 4.500L8-4.500M-2.500-7.500L0-5l2.500-2.500M-2.500 7.500L0 5l2.500 2.500"/>', rain: '<path d="M0-9C4-3 6 0 6 3A6 6 0 0 1-6 3C-6 0-4-3 0-9z"/>', dry: '<circle r="4"/><path d="M-9 8h18M0-10v2.500M-8 0h-1.500M8 0h1.500M-6-6l1.500 1.500M6-6L4.500-4.500"/>' };
// the year as a ring, with a hand where today is. Spring begins at the top
export function dial(s, kind, wet) {
  const parts = wet ? [['rain', .15, .65], ['dry', .65, 1.15]] : [['spring', 0, .25], ['summer', .25, .5], ['autumn', .5, .75], ['winter', .75, 1]];
  return `<svg viewBox="-24 -24 48 48" aria-hidden="true">${parts.map(([k, a, b]) => `<path d="${arc(a + .008, b - .008, 16.5, 21.5)}" fill="${TINT[k]}" opacity="${k === kind ? 1 : .36}"/>`).join('')}<g fill="none" stroke="${TINT[kind]}" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" transform="scale(.98)">${SIGN[kind]}</g><path d="M${at(s, 23.5)}L${at(s + .018, 13.6)}L${at(s - .018, 13.6)}Z" fill="#fff" stroke="#000" stroke-width="1.100"/></svg>`;
}
const BRINGS = {
  spring: 'Snow melts, trees bud, and the fields are sown.', summer: 'Long warm days. Crops ripen, and storms build in the heat.', autumn: 'Leaves turn and fall, the harvest comes in, and people fill their stores.', winter: 'Trees stand bare and little grows. Firewood burns fast, and people wrap up.', rain: 'Heavy rain most days. Rivers rise, and everything grows.', dry: 'Clear skies and dust. The grass turns yellow, and wells run low.',
};
export function almanac(X) {
  const { el, fact, btn, row, head, list, line, stats } = X, S = () => X.sim, F = () => X.prefs.deg !== 'C', num = c => Math.round(F() ? c * 1.8 + 32 : c), deg = c => `${String(num(c)).replace('-', '\u2212')}°${F() ? 'F' : 'C'}`;
  const here = () => { const l = X.view.look, p = X.hero?.on ? S().byId.get(S().me) : null; return [clamp(p ? p.x : l.x, 0, N - 1), clamp(p ? p.z : l.z, 0, N - 1)]; }, sky = (x, z) => { const c = S().weather.at(x, z); return c && S().weather.strength(c) > .1 ? nameOf(c) : S().chill(S().world.tile(x, z)) > .9 ? 'Clear and cold' : 'Clear'; }; let last = '';
  function clock() {
    const s = S(), [x, z] = here(), k = s.world.tile(x, z), q = s.seasonOf(k), key = q.k + (s.season * 96 | 0) + q.wet; if (key !== last) { last = key; X.$('dial').innerHTML = dial(s.season, q.k, q.wet); } X.$('year').textContent = `Year ${s.year}, ${q.n.toLowerCase()}`; X.$('gain').textContent = `${deg(s.heat9(x, z))}, ${sky(x, z).toLowerCase()}`;
  }
  function page() {
    const box = el('div'), live = () => {
      const s = S(), w = s.world, [x, z] = here(), k = w.tile(x, z), q = s.seasonOf(k), b = BIOMES[w.biome[k]], t = w.temp[k], near = s.civs.filter(c => !c.gone).sort((a, c) => hyp(a.x - x, a.z - z) - hyp(c.x - x, c.z - z))[0], d = el('div', 'year9'); d.innerHTML = dial(s.season, q.k, q.wet); const tx = el('div'); tx.append(el('b', '', q.n), el('span', '', `${q.next} in about ${Math.max(1, Math.round(q.left / 170 * 365))} days`)); d.append(tx);
      const parts = tropical(t, b.id) ? [['Rainy season', 'rain', .4], ['Dry season', 'dry', .9]] : [['Spring', 'spring', .125], ['Summer', 'summer', .375], ['Autumn', 'autumn', .625], ['Winter', 'winter', .875]], yr = parts.map(([n, id, m]) => { const G = [m - .1, m, m + .1].map(a => mean(t) + swing(t, b.id) * tilt((a + 1) % 1)), v = { desert: 8, savanna: 6, jungle: 2.5 }[b.id] || 4.5, lo = Math.min(...G) - v, hi = Math.max(...G) + v, r = el('div', 'span9' + (id === q.k ? ' on' : '')), g = el('i'), i = el('u'); i.style.left = `${clamp((lo + 35) / 80, 0, 1) * 100}%`; i.style.right = `${100 - clamp((hi + 35) / 80, 0, 1) * 100}%`; i.style.background = TINT[id]; g.append(i); r.append(el('span', '', n), g, el('b', '', `${deg(lo).replace(/°.$/, '°')} to ${deg(hi)}`)); return r; });
      const kids = [d, el('p', 'lead', q.k === 'summer' && mean(t) < 4 ? 'Short and cool up here. The snow draws back a little, and people make the most of the light.' : BRINGS[q.k]), fact('Where', near && hyp(near.x - x, near.z - z) < 24 ? near.name : b.name), fact('Temperature', deg(s.heat9(x, z))), fact('Weather', sky(x, z)), fact('Growing', s.sprout(k) > .85 ? 'Well' : s.sprout(k) > .45 ? 'Slowly' : 'Hardly at all'), head('A year in this place'), ...yr, head('Every town now'), list(s.civs.filter(c => !c.gone).map(c => { const a = s.seasonOf(w.tile(c.x, c.z)); return line({ t: c.name, s: `${a.n}, ${sky(c.x, c.z).toLowerCase()}`, v: deg(s.heat9(c.x, c.z)), u: '' }, () => X.view.goto(c.x, c.z, 34)); })), row(btn(F() ? 'Show °C' : 'Show °F', () => { X.prefs.deg = F() ? 'C' : 'F'; X.savePrefs(); clock(); live(); })), fact('In the whole world', `${s.people.length} people`)]; const top = X.$('sheetBody').scrollTop; box.replaceChildren(...kids); X.$('sheetBody').scrollTop = top;
    };
    X.openSheet('season', 'Seasons', [box], live); live();
  }
  return { clock, page, deg, sky, here };
}
