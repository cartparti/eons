// The pace of history. An era ends only when a people has grown into the next one: enough years, enough hands, enough homes, the right buildings, and everything the old era had to teach.
import { LAND } from './larder.js';
import { AGES, YEAR } from './config.js';
export const PACE = { slow: .5, steady: 1, quick: 2.2 };
// years spent in the era before, people, homes, other buildings, and which of them must stand
const GROW = [0, [20, 15, 4, 0, []], [26, 19, 5, 2, ['hall']], [30, 25, 6, 3, ['field', 'shrine']], [33, 30, 8, 5, ['store', 'shrine']], [35, 36, 9, 7, ['school', 'store']], [35, 42, 10, 9, ['bank', 'works']], [37, 46, 11, 11, ['clinic', 'works']]];
const NAME = { hall: 'a hall', farm: 'a farm', field: 'a field', shrine: 'a temple', store: 'a market', school: 'a school', bank: 'a bank', works: 'a workshop', clinic: 'a clinic' };
export function pacing(Sim) {
  const P = Sim.prototype, load = Sim.load;
  Object.assign(P, {
    // what still stands between a people and the next era, in plain words
    lacks(c) {
      const g = GROW[c.age + 1], n = AGES[c.age + 1], L = []; if (!g) return L; if (c.since === undefined) c.since = this.t - YEAR * g[0] * .5; const yrs = (this.t - c.since) / YEAR * this.haste, tired = yrs > g[0] * 1.35 && (c.pop || 0) >= Math.max(12, g[1] * .45); if (c.know < n.need - .01) L.push(this.tech(c).next ? `to learn ${this.tech(c).next.toLowerCase()}` : 'more discoveries'); if (yrs < g[0]) { const k = Math.ceil((g[0] - yrs) / this.haste); L.push(`${k} more ${k === 1 ? 'year' : 'years'}`); } if (tired) return L; { const k = this.left48?.(c) || 0; if (k) L.push(`${k} more great ${k === 1 ? 'work' : 'works'} of this age`); }
      const B = this.builds.filter(b => b.civ === c.id && b.done >= 1), homes = B.filter(b => b.kind === 'house').length, other = B.filter(b => b.trade && !LAND.has(b.kind) || b.kind === 'shrine' || b.kind.startsWith('w:')).length; if ((c.pop || 0) < g[1]) L.push(`${g[1]} people`); if (homes < g[2]) L.push(`${g[2]} homes`); for (const k of g[4]) if (!B.some(b => b.kind === k)) L.push(NAME[k]); if (other < g[3]) L.push(`${g[3]} public buildings`); return L;
    },
    years8(c) { return GROW[c.age + 1]?.[0]; },
    ripe(c) { const n = AGES[c.age + 1]; if (!n || c.know < n.need) return false; const L = this.lacks(c); if (!L.length) { c.since = this.t; c.told = 0; return true; } c.know = n.need; if (!c.told) { c.told = 1; this.note(`The ${c.name} have learned all they can from this age. Before the next one they need ${L.slice(0, 2).join(' and ')}.`, c, c.x, c.z); } return false; },
  });
  Object.defineProperty(P, 'haste', { get() { return PACE[this.rules?.pace] || 1; } });
  // older worlds counted shorter years: keep their calendar
  Sim.load = d => { const s = load.call(Sim, d); s.rules = d.rules || {}; s.y0 = (d.y0 || 0) + (d.y0 !== undefined && !d.yr ? 0 : Math.floor(d.t / (d.yr || 48)) - Math.floor(d.t / YEAR)); return s; }; const save = P.save; P.save = function () { return { ...save.call(this), yr: YEAR, rules: this.rules, y0: this.y0 || 0 }; };
}
