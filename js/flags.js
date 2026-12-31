// Every people chooses what it stands under: a colour, a field and a sign that say where they come from, whom they pray to and who rules.
// The flag changes when they do. It always keeps something of the old one. Army units carry their own standards in the same colours.
import { lend, OWN, STONY } from './newlands.js';
import { COLORS } from './culture.js';
import { SIGNS, CUTS, clash, say } from './heraldry.js';
import { RULE } from './realm.js';
import { AGES } from './config.js';
import { STYLES } from './styles.js';
const LAND = lend({ // signs, fields and colours that belong to a kind of country
  snow: [['snow', 'bear', 'wolf', 'stag', 'moon'], ['cross', 'plain', 'saltire', 'peaks', 'band'], '#bfe0f0', [6, 5, 3, 12]], pine: [['pine', 'stag', 'wolf', 'axes'], ['chevron', 'teeth', 'hoist', 'plain', 'half'], '#2f5d46', [11, 7, 8, 13]], mountain: [['peak', 'hawk', 'hammer', 'bolt'], ['peaks', 'steps', 'bend', 'quarters'], '#7f8894', [2, 13, 6, 10]], desert: [['sun', 'drop', 'star', 'snake'], ['dunes', 'rays', 'bars', 'half', 'border'], '#e3b060', [1, 9, 0, 3]],
  savanna: [['lion', 'elephant', 'spears', 'sun'], ['bars', 'chevron', 'rays', 'stripes', 'teeth'], '#c98a2e', [9, 1, 0, 8]], plains: [['wheat', 'horse', 'bull', 'sun'], ['half', 'cross', 'bend', 'hoist', 'stripes'], '#7faa4a', [7, 1, 6, 0]], forest: [['oak', 'leaf', 'stag', 'boar'], ['pales', 'saltire', 'quarters', 'border', 'plain'], '#3f7a45', [11, 7, 8, 2]], jungle: [['flower', 'snake', 'leaf', 'flame'], ['steps', 'teeth', 'rays', 'border', 'chevron'], '#1f8a5a', [3, 4, 9, 7]],
  marsh: [['reed', 'fish', 'raven', 'drop'], ['waves', 'half', 'pales', 'hoist'], '#5d7a5a', [3, 10, 11, 12]], coast: [['wave', 'anchor', 'fish', 'star'], ['waves', 'stripes', 'canton', 'half', 'cross'], '#2f86c4', [6, 3, 5, 0]],
}, OWN.flags);
const FAITH = [[/sun|light|lantern|day/i, 'sun'], [/night|moon|pale/i, 'moon'], [/flame|fire|smoke|ember/i, 'flame'], [/star/i, 'star'], [/eye|watch|sees|listener/i, 'eye'], [/hand|holds|pours|giver/i, 'hand'], [/thunder|storm|voice|drum|sky/i, 'bolt'], [/water|rain|spring|tide|river|mist/i, 'drop'], [/root|oak|tree|grove/i, 'oak'], [/lion/i, 'lion'], [/antler|stag|hunter/i, 'stag'], [/heron|feather|wing|wind/i, 'hawk'], [/herd|horn/i, 'bull'], [/sow|grass|harvest/i, 'wheat'], [/bloom|flower|jade/i, 'flower'], [/stone|summit|peak/i, 'peak'], [/wave|sea|deep|shell/i, 'wave'], [/serpent|snake/i, 'snake']];
const ARM = { spear: 'spears', glaive: 'spears', axe: 'axes', hammer: 'hammer', sword: 'sword', blade: 'sword', bow: 'bow', club: 'hammer' }, GIFT = { hunters: 'bow', growers: 'wheat', builders: 'tower', scholars: 'book', devout: 'eye', hardy: 'shield', kin: 'hand' }, BOSS = { crown: ['crown', 'lion'], temple: null, dictator: ['sword', 'hawk', 'gear'], guild: ['scales', 'anchor'], speaker: ['star', 'book'] }, PACK = { Wolves: 'wolf', Bears: 'bear', Hawks: 'hawk', Lions: 'lion', Boars: 'boar', Ravens: 'raven', Vipers: 'snake', Stags: 'stag' };
const CALM = ['#f4efe2', '#e8b83a', '#1d1d22', '#b5332a', '#24477a', '#2f6b47'], EARLY = ['plain', 'half', 'border', 'teeth', 'waves', 'peaks', 'dunes', 'steps'], LATE = ['bars', 'pales', 'stripes', 'canton', 'arrow', 'chevron', 'cross', 'half', 'band'];
const pickOf = (l, r) => l[r() * l.length | 0], low = s => s[0].toLowerCase() + s.slice(1), cap = s => s[0].toUpperCase() + s.slice(1);
const NAMED = [['red', 228, 70, 55], ['gold', 240, 180, 41], ['purple', 106, 80, 200], ['teal', 31, 162, 166], ['pink', 224, 122, 176], ['white', 244, 239, 226], ['blue', 55, 120, 205], ['light green', 140, 193, 82], ['dark red', 142, 50, 50], ['orange', 255, 138, 61], ['dark purple', 92, 74, 138], ['green', 47, 111, 79], ['lilac', 201, 160, 220], ['black', 35, 36, 42], ['dark blue', 36, 71, 122], ['pale blue', 191, 224, 240], ['grey', 127, 136, 148], ['sand', 227, 176, 96]];
export const hueName = h => { const n = parseInt(h.slice(1), 16), a = n >> 16, b = n >> 8 & 255, c = n & 255; return NAMED.reduce((m, q) => { const d = (q[1] - a) ** 2 + (q[2] - b) ** 2 + (q[3] - c) ** 2; return d < m[1] ? [q[0], d] : m; }, ['', 1e9])[0]; };
export function flags(Sim, War) {
  const S0 = Sim.prototype, old = { add: S0.addCiv, second: S0.second };
  Object.assign(S0, {
    flagOf(c) { return c.flag9 || (c.flag9 = this.civs.find(q => q !== c && !q.gone && q.color === c.color && q.flag9)?.flag9 || this.sew9(c)); },
    sign9s(c) { const C = c.culture, L = LAND[C.region] || LAND.plains, F = FAITH.find(q => q[0].test(C.god || ''))?.[1]; const Y = STYLES[C.sty]?.sign; return [...L[0], ...(Y ? [Y, Y, Y, Y] : L[0].slice(0, 2)), ...(F ? [F, F, F] : []), ARM[C.arm] || 'shield', ...(GIFT[C.gift] ? [GIFT[C.gift]] : []), ...(c.gov?.kind === 'temple' && F ? [F, F, F, F] : BOSS[c.gov?.kind] || []), ...(c.age > 5 ? ['gear', 'star'] : [])]; },
    // think of a flag. `keep` is what the people would not let go of
    sew9(c, keep = {}) {
      const R = this.rand, L = LAND[c.culture.region] || LAND.plains, used = new Set(this.civs.filter(q => q.flag9 && !q.gone && q.color !== c.color).map(q => q.flag9.p + q.flag9.s)), pool = c.age < 2 ? [...EARLY.filter(p => L[1].includes(p) || R() < .3), ...L[1].filter(p => p !== 'canton')] : c.age > 4 ? [...LATE, ...L[1].slice(0, 2)] : [...L[1], ...L[1], 'quarters', 'cross', 'saltire', 'border', 'chevron'];
      let p, s, n = 0; do { p = pickOf(pool, R); s = keep.s || pickOf(this.sign9s(c), R); } while (used.has(p + s) && n++ < 12); const far = (h, ...o) => o.every(q => !clash(h, q)), tones = [keep.c, L[2], ...CALM, c.culture.cloth?.split?.('@')[0]].filter(h => /^#[0-9a-f]{6}$/i.test(h || '')), a = c.color, b = keep.c && far(keep.c, a) ? keep.c : tones.filter(h => far(h, a)).sort(() => R() - .5)[0] || '#f4efe2', d = tones.filter(h => far(h, a, b)).sort(() => R() - .5)[0] || (clash(b, '#f4efe2') || clash(a, '#f4efe2') ? '#1d1d22' : '#f4efe2'); return { p, s, c: [a, b, d], y: this.year, why: keep.why || 'the first one they ever raised' };
    },
    // the whole realm changes its flag at once, and the old one is folded away
    raise9(c, f, why, quiet) {
      const T = this.realmOf(c), was = c.flag9, col = f.c[0]; f.why = why; f.y = this.year; if (was) { const H = [...(c.flags9 || []), { ...was, z: this.year }].slice(-9); for (const q of T) q.flags9 = H; } if (/^#/.test(col) && col !== c.color && !this.civs.some(q => !q.gone && q.color === col && !T.includes(q))) { for (const q of T) q.color = col; this.terrV++; this.buildV++; }
      for (const q of T) q.flag9 = f; if (quiet) return f; this.note(`${c.name} raises a new flag: ${say(f.s)} on ${hueName(f.c[0])} and ${hueName(f.c[1])}, ${why}.`, c, c.x, c.z, 'age'); this.moment('flag', c.x, c.z, 7, `${c.name} raises a new flag`); this.react?.(c.x, c.z, 9, ['cheer', 'clap'], 7, 'stars', 0);
      const P = this.folk(c).filter(p => p.age > 60 && this.lives.free !== 0).slice(0, 2); for (const p of P) this.lives.say(p, pickOf(['I liked the old one.', 'I was married under the old one.', 'My father died under the other colors.', 'It is only cloth. So why am I crying?'], this.rand), 6); const kid = this.folk(c).find(p => p.age > 5 && p.age < 12); if (kid) this.lives.say(kid, `Look! ${cap(say(f.s))}!`, 5); return f;
    },
    // what has changed since the flag was sewn, and is it reason enough
    review9(c) {
      const R = this.rand, C = c.culture, now = [c.gov?.kind || '', C.god || '', c.age], k = c.fk9; c.fk9 = now; const f = this.flagOf(c); if (!k || c.trek) return; const freed = c.rebel && !c.fr9, spare = () => { const L = (LAND[C.region] || LAND.plains)[3].map(i => COLORS[i]).concat(COLORS), used = new Set(this.civs.filter(q => !q.gone).map(q => q.color)); return L.find(h => !used.has(h)); }; if (this.realmOf(c)[0] !== c && !freed) return;
      const redo = (keep, why, col) => { const prev = c.color, T = this.realmOf(c), n = col && spare(); if (n) c.color = n; const g = this.sew9(c, keep); c.color = prev; void T; return this.raise9(c, g, why); };
      if (freed) { c.fr9 = 1; return redo({ s: f.s, c: f.c[0] }, `the old ${low(SIGNS[f.s][0])}, but in colors of their own`); }
      if (k[0] !== now[0] && now[0] && k[0] && R() < .8) { const hard = now[0] === 'dictator' || now[0] === 'speaker' || k[0] === 'dictator'; return redo(hard ? { c: f.c[0] } : { s: R() < .5 ? f.s : 0, c: f.c[1] }, `now that they are a ${RULE[now[0]].name.toLowerCase()}`, hard && R() < .6); }
      if (k[1] !== now[1] && R() < .85) return redo({ s: FAITH.find(q => q[0].test(now[1]))?.[1], c: f.c[1] }, `in the name of ${now[1]}`);
      if (now[2] > k[2] && (now[2] % 2 === 0 && R() < .8 || R() < .3)) return redo({ s: R() < .75 ? f.s : 0, c: f.c[1] }, `for ${low(AGES[now[2]].name)}`);
    },
    // the standard of one unit: the colours of the nation, the sign of the unit, the nation's own sign in the corner, a gold star for hard battles
    standard9(c, u) {
      const f = this.flagOf(c), key = f.p + f.s + f.c + (u.b || 0) + (u.f9 ? JSON.stringify(u.f9) : ''); if (u.k9 === key && u.st9) return u.st9; const n = u.id * 7 + (u.mark || 0), beast = PACK[Object.keys(PACK).find(k => u.name?.includes(k))], L = ['plain', 'hoist', 'half', 'border', 'band', 'saltire'].filter(p => p !== f.p), o = n % 3, C = [f.c[o], f.c[(o + 1) % 3], f.c[(o + 2) % 3]]; u.k9 = key;
      const own = { p: L[n % L.length], s: beast || { bow: 'bow', horse: 'horse', foot: ['shield', 'sword', 'spears', 'axes', 'bolt', 'tower', 'star'][n % 7] }[u.kind] || 'shield', k: CUTS[(n >> 1) % CUTS.length], ...u.f9 }; if (own.s === f.s) own.s = 'shield'; return u.st9 = { ...own, c: C, n: f.s, nc: f.c[0], h: Math.min(3, Math.floor((u.b || 0) / 2)) };
    },
    addCiv(i, j, count, from, road) {
      const c = old.add.call(this, i, j, count, from, road); if (!c) return c; if (from) { c.flag9 = this.flagOf(from); c.flags9 = from.flags9; } else { const used = new Set(this.civs.filter(q => q !== c && !q.gone).map(q => q.color)), h = (LAND[c.culture.region] || LAND.plains)[3].map(k => COLORS[k]).find(h => !used.has(h)); if (h) c.color = h; c.flag9 = this.sew9(c); } return c;
    },
    second() { old.second.call(this); const t = this.t | 0; if (t % 4) return; const C = this.civs; for (const c of C) if (!c.gone && c.id % 5 === (t / 4 | 0) % 5) { this.review9(c); for (const u of c.host?.units || []) if ((u.b || 0) >= 2 && Math.floor(u.b / 2) > (u.h9 || 0) && u.h9 !== 3) { u.h9 = Math.min(3, Math.floor(u.b / 2)); this.note(`${u.name} sew a gold star onto their standard, for ${u.b} battles.`, c, c.x, c.z, 'war'); } } },
  });
  // two halves of one realm come back together under the winner's flag
  const W = War.prototype, triumph = W.triumph; W.triumph = function (a, c, foe, cap) { const o = triumph.call(this, a, c, foe, cap); if (c.color === foe.color && c.flag9 !== foe.flag9) { foe.flags9 = c.flags9; foe.flag9 = this.sim.flagOf(c); } return o; };
}
