// The world seen from high up: who holds which land, who is friend or foe, rich or strong or devout,
// a name over every town, and a tab over every group on the move.
import { flagSvg } from './heraldry.js';
import { PHASE } from './campaign.js';
import * as THREE from '../vendor/three.module.min.js';
import { N, AGES, ANIMALS } from './config.js';
import { RULE } from './realm.js';
import { GOODS } from './bazaar.js';
const VOICE = ['#5fb3d9', '#c4604a', '#d9b04c', '#7a5bd0', '#4fae6a', '#a8743c', '#e06aa0', '#3fc0b0', '#c9ccd6', '#6d7f3a', '#8fd06a', '#d98a3a', '#5a6fe0', '#9a4a6a'];
import { SCREEN } from './perf.js';
import { fieldTexture, fieldData, U } from './shade.js';
const TN = N / 8, G = N / TN, hyp = (a, b) => Math.sqrt(a * a + b * b), C = new THREE.Color(), NS = 'http://www.w3.org/2000/svg';
export const LAYERS = [
  ['lands', 'Kingdoms', 'Every color is one people. A star marks its capital.'], ['ties', 'Diplomacy', ''], ['war', 'War', 'Arrows show where armies are going, dotted lines where they came from. A red line is a front.'], ['might', 'Strength', 'Soldiers under arms. Redder is stronger.'], ['rich', 'Wealth', 'What each town owns. Brighter gold is richer.'],
  ['gods', 'Religion', 'Lands that pray to the same god share a color.'], ['folk', 'People', 'Townspeople. Brighter blue is larger.'], ['trade', 'Trade', 'Gold lines are trade routes, red ones are closed. Brighter towns have more goods.'], ['ways', 'Culture', 'Lands that speak the same language share a color. Mixed peoples have their own.'], ['era', 'Era', 'How far each people has come.'], ['food', 'Food', 'Food in store. Red goes hungry, green is well fed.'], ['heat', 'Temperature', 'Purple and blue are freezing, green is mild, red is hot. It changes with the seasons.'], ['none', 'Plain land', 'Just the world.'],
];
const GODS = ['#e6b84c', '#9a7bea', '#4fb7c9', '#e5736d', '#79c065', '#e58bc0', '#5b8def', '#d99055', '#a3b84a', '#c9c4b8', '#57c29b', '#b0624f'], ERA = ['#6b5a4a', '#94703f', '#b98a3a', '#8aa04a', '#4aa07a', '#4391c4', '#6f7fe0', '#c07be0'];
const TIE = { war: ['#ff4b38', 'At war'], ally: ['#63d471', 'Allies'], warm: ['#58b6ff', 'Friends'], cold: ['#ffa23a', 'Tense'], know: ['#d8d8d2', 'At peace'], gold: ['#ffd23c', 'Trade'] };
const ICON = {
  star: '<path d="M10 1.500l2.600 5.600 6.100.700-4.500 4.200 1.200 6L10 15l-5.400 3 1.200-6L1.300 7.800l6.100-.700z"/>', crown: '<path d="M1.500 5l4.500 4L10 2.500 14 9l4.500-4-2 9h-13zM3.500 15.500h13v2h-13z"/>',
  ruin: '<path d="M2 17h16v1.500H2zM4 16V6h3v10zM9 16v-6h3v6zM14 16V3l3 2v11zM3 4.500h5V6H3z"/>', good: '<path d="M10 2l7 4v8l-7 4-7-4V6zm0 2.300L5.500 6.900 10 9.400l4.500-2.500z"/>',
  army: '<path d="M14.500 2L6.500 10l-1.500-1.500L3.500 10l2 2L2 15.500 3.500 17 7 13.500l2 2 1.500-1.500L9 12.500 17 4.500V2z"/>', envoy: '<path d="M4 2h2v16H4zM7 3h10l-3 3.500L17 10H7z"/>', trader: '<path d="M7 6a3 3 0 0 1 6 0h3l1 12H3L4 6zm1.500 0h3a1.500 1.500 0 0 0-3 0z"/>', walk: '<circle cx="10.500" cy="3.500" r="2"/><path d="M8 6.500h4l2.500 3-1.300 1-2-1.800V12l2.300 6h-2l-2-4.500L7.500 18h-2l2.300-6V9L6 10.800 4.700 9.500z"/>',
  pilgrim: '<path d="M9 1h2v4h4v2h-4v11H9V7H5V5h4z"/>', settler: '<path d="M10 2l8 15h-5.500L10 11l-2.500 6H2z"/>', search: '<path d="M8.500 2a6.500 6.500 0 0 1 5.200 10.300l4.300 4.300-1.500 1.500-4.300-4.300A6.500 6.500 0 1 1 8.500 2zm0 2a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z"/>', wagon: '<path d="M2 5h13v7H2zM15 8h3v4h-3z"/><circle cx="6" cy="14.500" r="2.500"/><circle cx="13" cy="14.500" r="2.500"/>', bandit: '<path d="M2 6c3-2 13-2 16 0 0 5-2 7-5 7-1.500 0-2-1.500-3-1.500S8.500 13 7 13c-3 0-5-2-5-7zm3 2c0 1.500 1 2.200 3 2.200C8 8.500 7 7.800 5 8zm10 0c-2-.2-3 .5-3 2.200 2 0 3-.7 3-2.200z" fill-rule="evenodd"/>',
  boat: '<path d="M9 2v9H3zM11 4l5 7h-5zM2 13h16l-3 5H5z"/>', holy: '<path d="M10 1l2.200 6H18l-4.700 3.700L15 17l-5-3.700L5 17l1.700-6.300L2 7h5.800z"/>', talk: '<path d="M2 3h16v10H9l-4 4v-4H2z"/>', hunt: '<path d="M4 2c9 1 13 5 14 14l-2 .3C15 9 11 5 3.700 4zM2 16.500L13 5.500l1.500 1.500-11 11z"/>', beast: '<circle cx="5" cy="8" r="2"/><circle cx="10" cy="5.500" r="2.200"/><circle cx="15" cy="8" r="2"/><path d="M10 9c3 0 5.500 4 4.500 6.500S11.500 16 10 16s-3.500 2-4.500-.5S7 9 10 9z"/>', mark: '<path d="M8.500 2h3v10h-3zM8.500 14h3v3h-3z"/>',
};
const KIND = { athlete: ['star', 'Athletes'], trader: ['trader', 'Traders'], traveller: ['walk', 'Travelers'], family: ['walk', 'Refugees'], pilgrim: ['pilgrim', 'Pilgrims'], settler: ['settler', 'Settlers'], search: ['search', 'Search party'], wagon: ['wagon', 'Supply wagon'], bandit: ['bandit', 'Bandits'], envoy: ['envoy', 'Envoy'], posse: ['army', 'Posse'], lone: ['hunt', 'Hunter'], lost: ['mark', 'Lost child'], gawk: ['walk', 'Sightseers'], prophet: ['pilgrim', 'Prophet'], circus: ['holy', 'Traveling show'], caravan: ['trader', 'Grand caravan'] };
const ONE = { Traders: 'Trader', Travelers: 'Traveler', Pilgrims: 'Pilgrim', Bandits: 'Bandit', Athletes: 'Athlete' }, ARMY = { muster: 'Mustering', march: 'Army marching', form: 'Battle lines', fight: 'Battle', siege: 'Siege', sack: 'Sacking', rout: 'Routed army', back: 'Army going home' };
const SCENES = { first: 'First meeting', trade: 'Trading', meal: 'Sharing a meal', rob: 'Robbery', foes: 'Clash', truce: 'White flag', faith: 'Praying', cold: 'Tense meeting', debate: 'Argument', watch: 'Army passing', cheer: 'Army passing', armies: 'Armies meet', allies: 'Allies meet' };

// which people each spot belongs to: the claimed squares, melted into natural shapes
let OWN = new Uint16Array(N * N), ownV = -1, ownS = null;
export const owners = s => { if (ownS === s && ownV === s.terrV) return OWN; ownS = s; ownV = s.terrV; return melt(s.terr, s.world, OWN); };
export function melt(t, w, OWN) {
  const at = (i, j) => i < 0 || j < 0 || i >= TN || j >= TN ? 0 : t[j * TN + i], id = [0, 0, 0, 0], v = [0, 0, 0, 0];
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const k = z * N + x; if (w.th[k] < 0) { OWN[k] = 0; continue; } const wx = x + Math.sin(z * .37) * .9 + Math.sin(z * .13 + x * .07) * 1.7, wz = z + Math.sin(x * .33) * .9 + Math.sin(x * .11 - z * .05) * 1.7, u = wx / G - .5, q = wz / G - .5, i = Math.floor(u), j = Math.floor(q), a = u - i, b = q - j; id[0] = at(i, j); id[1] = at(i + 1, j); id[2] = at(i, j + 1); id[3] = at(i + 1, j + 1); v[0] = (1 - a) * (1 - b); v[1] = a * (1 - b); v[2] = (1 - a) * b; v[3] = a * b;
    let best = 0, bv = 0; for (let n = 0; n < 4; n++) { let m = 0; for (let o = 0; o < 4; o++) if (id[o] === id[n]) m += v[o]; if (m > bv + 1e-6) { bv = m; best = id[n]; } } OWN[k] = best;
  } return OWN;
}
const men = (s, c) => s.people.reduce((n, p) => n + (p.civ === c.id && (p.guard || p.army) ? 1 : 0), 0);
// what one layer has to say about each town: a color for its land, and a few words
export function reading(s, layer, focus) {
  const L = s.civs.filter(c => !c.gone), o = new Map(), num = f => { const v = L.map(f), m = Math.max(1e-6, ...v); return L.map((c, i) => [c, v[i], v[i] / m]); }, ramp = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.sqrt(k)).getHexString();
  const cnt = s.census || {}, F = c => c.pop || 0;
  if (layer === 'war') { const W = s.war.fronts(), M = new Map(); for (const f of W) for (const [c, v, o] of [[f.a, f.lean, f.b], [f.b, 1 - f.lean, f.a]]) { const q = M.get(c.id); if (!q || v < q[0]) M.set(c.id, [v, o]); } for (const c of L) { const q = M.get(c.id); o.set(c.id, q ? [c.color, `${q[0] > .6 ? 'Winning against' : q[0] < .4 ? 'Losing to' : 'Even with'} ${q[1].name}`] : ['#3c3f42', 'At peace']); } }
  else if (layer === 'might') { const M = new Map(); for (const p of s.people) if (p.guard || p.army) M.set(p.civ, (M.get(p.civ) || 0) + 1); for (const [c, v, k] of num(c => M.get(c.id) || 0)) o.set(c.id, [ramp('#5a4038', '#ff3d2e', k), `${v} ${v === 1 ? 'soldier' : 'soldiers'}`]); }
  else if (layer === 'rich') for (const [c, v, k] of num(c => Math.max(0, c.eco?.w || 0))) o.set(c.id, [ramp('#4c4432', '#ffd23c', k), `${Math.round(v)} wealth`]);
  else if (layer === 'folk') for (const [c, v, k] of num(F)) o.set(c.id, [ramp('#33424f', '#4cc3ff', k), `${v} people`]);
  else if (layer === 'food') for (const c of L) { const v = c.food / Math.max(1, F(c)); o.set(c.id, [v < 1.2 ? '#e0402f' : v < 2.5 ? '#e8913a' : v < 4.5 ? '#c9c04a' : '#58b858', v < 1.2 ? 'Hungry' : v < 2.5 ? 'Running low' : v < 4.5 ? 'Enough' : 'Plenty']); }
  else if (layer === 'heat') for (const c of L) { const k = s.world.tile(c.x, c.z); o.set(c.id, ['#ffffff', s.seasonOf(k).n]); }
  else if (layer === 'era') for (const c of L) o.set(c.id, [ERA[c.age], AGES[c.age].name.replace(/^The /, '').replace(/^./, q => q.toUpperCase())]);
  else if (layer === 'trade') for (const c of L) { const g = s.fameOf(c); o.set(c.id, [ramp('#33383f', '#ffcf3d', Math.min(1, (c.mk?.lux || 0) * 1.6)), g ? `Known for ${GOODS[g].n.toLowerCase()}` : 'Little to sell']); }
  else if (layer === 'ways') for (const c of L) { const t = c.culture.tongue, m = c.culture.t2; o.set(c.id, [m === undefined ? VOICE[t] : ramp(VOICE[t], VOICE[m], .5), s.folkName(c)]); }
  else if (layer === 'gods') { const gods = [...new Set(s.civs.map(c => c.culture.god))]; for (const c of L) o.set(c.id, [GODS[gods.indexOf(c.culture.god) % GODS.length], c.culture.god]); }
  else if (layer === 'ties' && focus && !focus.gone) for (const c of L) { const t = c === focus ? null : tie(s, focus, c); o.set(c.id, [c === focus ? '#ffffff' : c.color === focus.color ? '#e8e8e4' : t ? TIE[t][0] : '#4a4a4a', c === focus ? 'Chosen' : c.color === focus.color ? 'Same people' : t ? TIE[t][1] : 'Never met']); }
  else for (const c of L) { const R = s.realmOf(c), cap = R[0]; o.set(c.id, [c.color, layer === 'none' ? '' : c === cap ? R.length > 1 ? `Capital of ${R.length} towns` : c.trek ? 'Looking for a home' : RULE[c.gov?.kind]?.name || `${F(c)} people` : `Under ${cap.name}`]); }
  return o;
}
const HEAT = ['#c9b8ff', '#6f7ff0', '#3f8fe0', '#49b8d8', '#5fc08a', '#b8cf55', '#f0b43c', '#ea6a30', '#c22a28'].map(h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }); // every 8 degrees from -24
export const tie = (s, a, b) => { const r = s.war.rel[a.id < b.id ? a.id + '-' + b.id : b.id + '-' + a.id]; if (!r || r.s === 'none') return null; return r.s === 'war' ? 'war' : r.s === 'ally' ? 'ally' : r.v > .22 ? 'warm' : r.v < -.12 ? 'cold' : 'know'; };
// how close each spot lies to a border: 1 on the line, less just inside it. Worked out only when land changes hands
const EDGE = {}; const NEAR = r => { const o = []; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if ((a || b) && Math.abs(a) + Math.abs(b) <= r) o.push([a, b, Math.abs(a) + Math.abs(b)]); return o.sort((p, q) => p[2] - q[2]); }, AROUND = NEAR(5);
function edges(s, realm) {
  const E = EDGE[realm] || (EDGE[realm] = { a: new Uint8Array(N * N), v: -1, s: null }), own = owners(s), v = s.terrV * 1000 + s.civs.length; if (E.s === s && E.v === v) return E.a; E.s = s; E.v = v; const g = new Uint16Array(65536), cols = []; for (const c of s.civs) { if (!cols.includes(c.color)) cols.push(c.color); g[c.id] = realm ? cols.indexOf(c.color) + 1 : c.id; } const th = s.world.th, out = E.a; out.fill(0);
  // only spots with a neighbor of another owner close by need the long look
  const hot = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, o = own[k]; if (i < N - 1 && own[k + 1] !== o || j < N - 1 && own[k + N] !== o) hot[k] = 1; }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; if (!hot[k]) continue; for (const [a, b, d] of [[0, 0, 0], ...AROUND]) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= N || z >= N) continue; const q = z * N + x, o = own[q]; if (!o) continue; for (const m of [k, k + 1, k + N]) { const n = own[m]; if (n === o || n === undefined || !n && th[m] < 0) continue; const e = g[n] !== g[o] ? d < 3 ? 3 : 1 : d < 2 ? 2 : 0; if (e > out[q]) out[q] = e; } } } return out;
}
// paint the lands of one layer, for the ground and for the flat map
export function tint(s, layer, focus, out) {
  const own = owners(s), rd = reading(s, layer, focus), realm = layer === 'lands' || layer === 'ties' ? 1 : 0, ed = edges(s, realm), fill = realm ? .36 : .5, A = [fill, Math.max(fill, .56), .7, 1], pal = new Map(); if (layer === 'none') { out.fill(0); return rd; } if (layer === 'heat') { for (let k = 0, o = 0; k < N * N; k++, o += 4) { const T = Math.max(0, Math.min(HEAT.length - 1.001, (s.norm9(k) + 24) / 8)), i = T | 0, f = T - i, a = HEAT[i], b = HEAT[i + 1]; for (let q = 0; q < 3; q++) out[o + q] = (a[q] + (b[q] - a[q]) * f) * 255 * .62; out[o + 3] = 158; } return rd; }
  for (const [id, [c]] of rd) { C.set(c); pal.set(id, A.map((a, e) => [C.r, C.g, C.b].map(v => Math.min(255, v * 255 * (e === 3 ? 1.12 : 1)) * a).concat(a * 255))); }
  let last = 0, P = null; for (let k = 0, o = 0; k < N * N; k++, o += 4) { const n = own[k]; if (n !== last) { last = n; P = n ? pal.get(n) : null; } if (!P) { out[o] = out[o + 1] = out[o + 2] = out[o + 3] = 0; continue; } const c = P[ed[k]]; out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2]; out[o + 3] = c[3]; } return rd;
}
export class Atlas {
  constructor(x) { this.x = x; this.signs = new Map(); this.focus = null; this.t = 0; this.key = ''; const { $, el, prefs } = x; prefs.layer ||= 'lands'; if (prefs.tabs === undefined) prefs.tabs = true;
    const bar = this.bar = $('layers'), chips = this.chips = el('div', 'chips'); this.note = el('p', 'key'); for (const [id, name] of LAYERS) { const b = el('button', '', name); b.dataset.id = id; b.onclick = () => { x.play.tap(); this.pick(id); }; chips.append(b); } const t = this.tabsB = el('button', 'tog', 'Name tabs'); t.onclick = () => { x.play.tap(); prefs.tabs = !prefs.tabs; x.savePrefs(); this.mark(); }; chips.append(t); bar.append(this.note, chips); this.svg = document.createElementNS(NS, 'svg'); this.svg.setAttribute('class', 'ties'); this.mark(); }
  mark() { const { prefs } = this.x; for (const b of this.chips.children) { const on = b === this.tabsB ? prefs.tabs : b.dataset.id === prefs.layer; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } this.key = ''; }
  pick(id) { this.x.prefs.layer = id; this.x.savePrefs(); this.focus = null; this.mark(); }
  legend(layer) {
    const { el } = this.x, s = this.x.sim, n = this.note; if (layer !== 'ties') { n.textContent = LAYERS.find(l => l[0] === layer)[2]; return; }
    if (this.focus) { const by = {}; for (const c of s.civs) if (!c.gone && c.color !== this.focus.color) { const t = tie(s, this.focus, c); if (t && t !== 'know') (by[t] = by[t] || []).push(c.name); } const out = Object.entries(by).map(([t, l]) => { const e = el('span', 'tie', `${TIE[t][1]}: ${l.join(', ')}`); e.style.setProperty('--c', TIE[t][0]); return e; }); n.replaceChildren(el('b', '', this.focus.name + ' '), ...(out.length ? out : [el('span', '', 'No friends or enemies yet')])); }
    else n.replaceChildren(...Object.values(TIE).slice(0, 5).map(([c, t]) => { const e = el('span', 'tie', t); e.style.setProperty('--c', c); return e; }), el('span', '', 'Tap a town to see its side'));
  }
  // everything that wants a tab right now
  gather() {
    const x = this.x, s = x.sim, L = [], far = x.view.look.d, P = p => [p.rx ?? p.x, p.rz ?? p.z], add = (id, pr, at, civ, icon, label, go, cls = '') => { L.push({ id, pr, at, color: civ?.color || '#fff', icon, label, go, cls }); }, W = s.war, see = (p, d) => () => { const [a, b] = P(p); x.view.goto(a, b, d); x.view.follow = p; x.showPerson(p); };
    for (const a of W.armies) { const c = s.civ(a.civ); if (!c || a.aim === 'defend' && a.state === 'fight') continue; const cap = s.byId.get(a.cap), n = a.n0 || a.men.length; add('a' + a.id, 8, () => cap && cap.army === a.id && !cap.down ? P(cap) : [a.x, a.z], c, 'army', `${PHASE(a) || ARMY[a.state] || 'Army'}, ${W.men(a).length}`, () => { x.view.follow = null; x.view.goto(a.x, a.z, 20); x.showArmy(a); }, 'war'); }
    // the people you follow, wherever they are, and near enough also the one who leads each town
    for (const f of s.favs || []) { const p = s.byId.get(f.id); if (p && !p.held9 && p.id !== s.me) add('f' + p.id, 20, () => P(p), { color: '#ffd23f' }, 'star', p.name.split(' ')[0], see(p, 8), 'fav'); }
    if (x.prefs.tabs && far < 62) for (const c of s.civs) { const p = !c.gone && c.gov && s.byId.get(c.gov.id); if (p && !p.in && !p.army && !p.guise && !s.fav(p.id) && p.id !== s.me && Math.abs(p.x - x.view.look.x) + Math.abs(p.z - x.view.look.z) < 90) add('l' + c.id, 7.5, () => P(p), c, 'crown', `${s.realm.title(c, p)} ${p.name.split(' ')[0]}`, see(p, 7), 'lead9'); }
    if (x.prefs.tabs) {
      for (const E of s.meets || []) if (E.k !== 'home' && E.k !== 'greet') add('e' + E.id, 7, () => [E.x, E.z], null, 'talk', SCENES[E.k] || 'Meeting', () => { x.view.follow = null; x.view.goto(E.x, E.z, 7); }, ['foes', 'rob'].includes(E.k) ? 'war' : '');
      for (const b of s.parties(1)) { if (b.kind === 'army') continue; const p = b.P[0], c = s.civ(b.civ); if (!c) continue; if (b.kind === 'lone' && (p.plot?.k !== 'hunt' || far > 90)) continue; let [ic, name] = KIND[b.kind] || KIND.traveller, n = b.P.length; if (b.kind === 'envoy') { const k = b.obj?.kind; name = b.obj?.state === 'talk' ? 'Peace talks' : { peace: 'Peace envoy', ally: 'Envoy', aid: 'Call for help', greet: 'Envoy', mend: 'Envoy', trade: 'Trade envoy' }[k] || 'Envoy'; n = 1; } if (p.sea) ic = 'boat'; if (b.kind === 'wagon') n = 1; add(b.key, { envoy: 6, search: 7, lost: 7, prophet: 6, circus: 6, caravan: 6, settler: 6, bandit: 5, pilgrim: 5, posse: 6, wagon: 4, trader: 4 }[b.kind] || 3, () => P(p), c, ic, n > 1 ? `${name}, ${n}` : ONE[name] || name, see(p, 9), b.kind === 'bandit' ? 'war' : ''); }
      for (const g of s.games9 || []) if (g.st !== 'call' || g.open - s.t < 150) add('g9' + g.id, 9, () => [g.x, g.z], s.civ(g.host), 'star', g.st === 'call' ? 'Games soon' : 'The Games', () => { x.view.follow = null; x.view.goto(g.x, g.z, 11); x.showGames?.(); }, 'holy');
      for (const f of s.fields || []) add(f.id, 2, () => [f.x, f.z], null, 'army', f.name[0].toUpperCase() + f.name.slice(1), () => x.legend.field(f), 'holy'); for (const r of s.relics || []) add(r.id, 3, () => [r.x, r.z], null, 'ruin', `Ruins of ${r.name}`, () => x.legend.ruin(r), 'holy');
      if (x.prefs.layer === 'trade' && far > 52) for (const v of s.veins || []) if (v.own) add(v.id, 1.5, () => [v.x, v.z], { color: GOODS[v.g].c }, 'good', GOODS[v.g].n, () => x.legend.vein(v), 'good');
      for (const h of s.holy || []) add('h' + h.id, 4, () => [h.x, h.z], null, 'holy', h.name, () => x.showHoly(h), 'holy');
      for (const q of s.sites || []) if (q.label) add('q' + q.id, 7, () => q.o ? [q.o.rx ?? q.o.x, q.o.rz ?? q.o.z] : [q.x, q.z], null, q.icon || 'mark', q.label, () => { x.view.follow = null; x.view.goto(q.x, q.z, 13); x.showSite(q); }, q.bad ? 'war' : '');
    }
    return L;
  }
  sign(id, cls) { let m = this.signs.get(id); if (!m || !m.d.isConnected) { const d = this.x.el('button', cls); d.style.visibility = 'hidden'; this.x.$('marks').append(d); m = { d, k: '' }; this.signs.set(id, m); } return m; }
  frame(dt) {
    const x = this.x, s = x.sim, v = x.view, l = v.look, layer = x.prefs.layer, up = l.d > 52 && !v.eyes, phone = SCREEN.w < 700; if (this.sim !== s) { this.sim = s; this.key = ''; this.focus = null; this.L = []; this.t = 0; } if (this.focus?.gone) { this.focus = null; this.mark(); }
    const on = up && x.quiet(); if (this.bar.hidden === on) this.bar.hidden = !on; U.uField.value += ((up && layer !== 'none' ? Math.min(1, (l.d - 48) / 26) : 0) - U.uField.value) * Math.min(1, dt * 6); if (v.edge) v.edge.visible = l.d < 70;
    if (up) { const key = layer + '|' + s.terrV + '|' + (this.focus?.id || 0) + '|' + (s.t / 4 | 0) + s.civs.length; if (key !== this.key) { this.key = key; this.read = tint(s, layer, this.focus, fieldData); fieldTexture.needsUpdate = true; const lg = layer + (this.focus?.id || 0) + (s.t / 8 | 0); if (lg !== this.lg) { this.lg = lg; this.legend(layer); } } }
    const full = (this.t -= dt) <= 0; if (full) { this.t = .3; this.L = v.eyes ? [] : this.gather(); this.T = l.d > 34 && !v.eyes ? s.civs.filter(c => !c.gone).map(c => ({ c, cap: s.realmOf(c)[0] === c, n: s.realmOf(c).length })).sort((a, b) => b.cap - a.cap || (b.c.pop || 0) - (a.c.pop || 0)) : []; }
    const seen = new Set(), put = [], fv = x.$('favs'), fits = (a, b, w, h) => !put.some(q => Math.abs(q[0] - a) < (q[2] + w) / 2 && Math.abs(q[1] - b) < (q[3] + h) / 2), top = 74, low = SCREEN.h - (on ? 172 : 92), inside = q => q.on && q.x > 14 && q.x < SCREEN.w - 14 && q.y > top && q.y < low, place = (m, q, ok) => { m.d.style.visibility = ok ? '' : 'hidden'; if (ok) m.d.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-100%)`; };
    if (!fv.hidden && fv.childElementCount) { const b = fv.getBoundingClientRect(); put.push([b.left + b.width / 2, b.top + b.height / 2, b.width + 6, b.height + 6]); } const spots = new Map(); for (const { c, cap, n } of this.T || []) {
      const id = 't' + c.id, m = this.sign(id, 'town'), sub = this.read?.get(c.id)?.[1] || '', k = c.name + cap + s.flagOf(c).p + c.flag9.s + c.flag9.c + (up ? sub : '') + (this.focus === c); seen.add(id); if (m.k !== k) { m.k = k; m.d.className = 'town' + (cap ? ' cap' : '') + (this.focus === c ? ' on' : ''); m.d.style.setProperty('--c', c.color); { const f9 = x.el('i', 'mini9'); f9.innerHTML = flagSvg(s.flagOf(c)); const n9 = x.el('span', 'nm9'); n9.append(f9, x.el('b', '', c.name)); m.d.replaceChildren(n9, ...(up && sub ? [x.el('span', '', sub)] : [])); } m.w = 0; m.d.setAttribute('aria-label', `${c.name}, ${cap ? 'capital' : 'town'}`); m.d.onclick = () => { if (x.prefs.layer === 'ties' && up && this.focus !== c) { x.play.tap(); this.focus = c; this.key = this.lg = ''; } else x.showTribe(c); }; }
      if (!m.w || full && m.w < 8) { m.w = m.d.offsetWidth; m.h = m.d.offsetHeight; } const q = v.screen(c.x, s.world.y(c.x, c.z) + 1.4, c.z); spots.set(c.id, { x: q.x, y: q.y, on: q.on }); let ok = inside(q) && q.y - m.h > 62; if (ok) q.x = Math.max(m.w / 2 + 6, Math.min(SCREEN.w - m.w / 2 - 6, q.x)); if (ok && !fits(q.x, q.y - m.h / 2, m.w - 6, m.h - 4)) ok = false; if (ok) put.push([q.x, q.y - m.h / 2, m.w, m.h]); place(m, q, ok);
    }
    const tiny = l.d > (phone ? 95 : 130); for (const e of (this.L || []).sort((a, b) => b.pr - a.pr)) {
      const m = this.sign(e.id, 'sign'), k = e.label + e.cls + tiny + e.color; seen.add(e.id); if (m.k !== k) { m.k = k; m.d.className = 'sign ' + e.cls + (tiny ? ' tiny' : ''); m.d.style.setProperty('--c', e.color); m.d.innerHTML = `<svg viewBox="0 0 20 20">${ICON[e.icon] || ICON.walk}</svg>`; if (!tiny) m.d.append(e.label); m.d.setAttribute('aria-label', e.label); m.w = 0; } m.d.onclick = e.go;
      if (!m.w) { m.w = m.d.offsetWidth; m.h = m.d.offsetHeight; } const [a, b] = e.at(), q = v.screen(a, Math.max(0, s.world.y(a, b)) + (l.d < 24 ? .55 : 1.1), b); const fav = e.cls === 'fav'; let ok = inside(q) && (l.d > 5 || fav && l.d > 2.5); if (ok && fav) ; else if (ok) for (const dy of [0, -m.h - 2, m.h + 4]) { const y = q.y + dy; if (fits(q.x, y - m.h / 2, m.w - 4, m.h - 2)) { q.y = y; ok = true; break; } ok = false; } if (ok) put.push([q.x, q.y - m.h / 2, m.w, m.h]); place(m, q, ok);
    }
    for (const [id, m] of this.signs) if (!seen.has(id)) { m.d.remove(); this.signs.delete(id); }
    this.lines(up && (layer === 'ties' || layer === 'trade' || layer === 'war'), spots, s, l);
  }
  // who deals with whom: a line for each bond, and moving dashes where someone is on the way right now
  lines(on, spots, s, l) {
    const g = this.svg; if (!on) { if (g.isConnected) g.remove(); return; } if (!g.isConnected) this.x.$('marks').prepend(g); const J = []; const busy = new Set(), key = (a, b) => a < b ? a + '-' + b : b + '-' + a; for (const m of s.war.missions) busy.add(key(m.from, m.to)); for (const a of s.war.armies) busy.add(key(a.civ, a.foe)); for (const e of this.L || []) if (e.to) busy.add(e.to); if (this.t > .29 || !this.trips) { this.trips = new Set(); for (const p of s.people) if (p.plot?.k === 'travel' && p.plot.to) this.trips.add(key(p.civ, p.plot.to)); } for (const k of this.trips) busy.add(k);
    if (this.x.prefs.layer === 'war') return this.warmap(g, J, s);
    if (this.x.prefs.layer === 'trade') { for (const l of s.links || []) { if (!l.use && !(l.shut && l.v > 4)) continue; const a = s.civ(l.a), b = s.civ(l.b); if (a && b && !a.gone && !b.gone) this.arc(J, spots, key(a.id, b.id), a, b, l.shut ? 'war' : 'gold', busy.has(key(a.id, b.id)) && !l.shut); } this.lay(g, J); return; }
    if (!this.focus) { // between peoples, drawn from capital to capital, the sharpest feeling first
      const X = new Map(), rank = { war: 4, ally: 3, cold: 2, warm: 1, know: 0 }; for (const r of Object.values(s.war.rel)) { const a = s.civ(r.a), b = s.civ(r.b); if (!a || !b || a.gone || b.gone || a.color === b.color) continue; const t = tie(s, a, b); if (!t) continue; const A = s.realmOf(a)[0], B = s.realmOf(b)[0], k = key(A.id, B.id), e = X.get(k) || { A, B, t, go: 0 }; if (rank[t] > rank[e.t]) e.t = t; if (busy.has(key(a.id, b.id))) e.go = 1; X.set(k, e); }
      for (const [k, e] of X) this.arc(J, spots, k, e.A, e.B, e.t, e.go);
    } else for (const r of Object.values(s.war.rel)) { const a = s.civ(r.a), b = s.civ(r.b); if (!a || !b || a.gone || b.gone || a.color === b.color || a !== this.focus && b !== this.focus) continue; const t = tie(s, a, b); if (t) this.arc(J, spots, key(a.id, b.id), a, b, t, busy.has(key(a.id, b.id))); }
    this.lay(g, J);
  }
  // the whole war at a glance: where each army came from, where it is headed, and where the two sides meet
  warmap(g, J, s) {
    const v = this.x.view, P = (x, z) => { const q = v.screen(x, Math.max(0, s.world.y(x, z)) + .3, z); return [q.x, q.y, q.on]; }, thin = (L, n) => { const k = Math.max(1, Math.ceil(L.length / n)); return L.filter((_, i) => i % k === 0 || i === L.length - 1); }, line = L => L.map(([x, z], i) => { const q = P(x, z); return `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join('');
    for (const f of s.war.fronts()) { const E = f.L.filter(x => ['fight', 'form', 'siege'].includes(x.state) && !x.lie), e = E[0], t = e ? .5 : .2 + f.lean * .6, x = e ? e.x : f.a.x + (f.b.x - f.a.x) * t, z = e ? e.z : f.a.z + (f.b.z - f.a.z) * t, d = hyp(f.b.x - f.a.x, f.b.z - f.a.z) || 1, w = Math.min(16, d * .3), nx = -(f.b.z - f.a.z) / d, nz = (f.b.x - f.a.x) / d, bx = (f.b.x - f.a.x) / d, bz = (f.b.z - f.a.z) / d, L = []; for (let i = -4; i <= 4; i++) { const u = i / 4, o = (1 - u * u) * 2 * (f.lean > .5 ? 1 : -1) + (i % 2 ? .7 : 0); L.push([x + nx * u * w + bx * o, z + nz * u * w + bz * o]); } J.push(['f' + f.a.id + f.b.id, line(L), '#ff4b38', 'war']); }
    for (const a of s.war.armies) { const c = s.civ(a.civ); if (!c || !s.war.men(a).length) continue; const T = a.trail9 || []; if (T.length > 1) J.push(['t' + a.id, line([...thin(T, 12), [a.x, a.z]]), c.color, 'was']); if (!a.path?.length || a.lie) continue; const L = [[a.x, a.z], ...thin(a.path, 12)], p = P(...L.at(-1)), q = P(...L.at(-2)), r = Math.atan2(p[1] - q[1], p[0] - q[0]), h = o => `${(p[0] - Math.cos(r + o) * 13).toFixed(1)} ${(p[1] - Math.sin(r + o) * 13).toFixed(1)}`; J.push(['g' + a.id, line(L), c.color, 'go']); J.push(['h' + a.id, `M${h(.5)}L${p[0].toFixed(1)} ${p[1].toFixed(1)}L${h(-.5)}`, c.color, 'tip']); } this.lay(g, J);
  }
  arc(J, spots, k, a, b, t, go) { const p = spots.get(a.id), q = spots.get(b.id); if (!p?.on || !q?.on) return; const d = hyp(p.x - q.x, p.y - q.y); J.push([k, `M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${((p.x + q.x) / 2).toFixed(1)} ${((p.y + q.y) / 2 - d * .16).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`, TIE[t][0], (t === 'war' ? 'war ' : '') + (go ? 'go' : '') + (t === 'know' && !go ? 'dim' : '')]); }
  lay(g, J) {
    while (g.childNodes.length > J.length) g.lastChild.remove(); while (g.childNodes.length < J.length) g.append(document.createElementNS(NS, 'path')); J.forEach(([k, d, c, cls], i) => { const e = g.childNodes[i]; e.setAttribute('d', d); if (e.k !== c + cls) { e.k = c + cls; e.setAttribute('stroke', c); e.setAttribute('class', cls); } });
  }
}
