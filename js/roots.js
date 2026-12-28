// Where everybody comes from. Each person keeps the town, the tongue and the faith they were born into, wherever life takes them later.
import { LANGS, word } from './culture.js';
import { hash } from './world.js';
export function roots(Sim, Lives) {
  const S0 = Sim.prototype, L0 = Lives.prototype, old = { soul: L0.soul, load: Sim.load };
  const dice = (k, s) => () => hash(k, ++s);
  // [name, town id or 0, kind, tongue, god]. Kind: 0 a town, 1 on the road, 2 the homeland the first settlers left, 3 a village beyond the map
  Object.assign(S0, {
    homeland(c) { if (!c.old) { const T = new Set(this.civs.map(q => q.name)), kin = this.civs.find(q => q !== c && q.color === c.color && q.old && !q.gone); let n = 0, w = kin?.old; while (!w || !kin && T.has(w) && n < 20) w = word(c.culture, dice(c.id, 40 + n++ * 9), 2); c.old = w; } return c.old; },
    bornIn(p, c, kind) { const C = c.culture; return [kind === 2 ? this.homeland(c) : kind === 3 ? word(C, dice(p.id, 900), 2) : c.name, kind > 1 ? 0 : c.id, kind, LANGS[C.tongue], C.god]; },
    // saves from before this was written down: the town's own log, then the mother, then the parents' people
    traceRoots() {
      const at = new Map(); for (const e of this.small || []) if (/ is born in /.test(e.text)) at.set(e.text.split(' is born in ')[0] + '|' + e.civ, e.civ);
      const seen = new Map(); for (const k of at.keys()) { const [n, i] = k.split('|'); seen.set(n, seen.has(n) ? 0 : +i); }
      for (const p of this.people) { const m = p.me, c = this.civ(p.civ); if (!c || m.nat) continue; const par = m.mom || m.dad, o = par && (this.civ(seen.get(p.name)) || this.civ(this.byId.get(par[0])?.civ) || this.civ(this.kin?.get(par[0])?.c)); m.nat = this.bornIn(p, o || c, par ? 0 : 2); }
    },
    // for the page about them
    rootsOf(p) {
      const c = this.civ(p.civ), b = p.me.nat, C = c.culture, o = b?.[1] ? this.civ(b[1]) : null, tongue = LANGS[C.tongue];
      return { tongue: c.ways?.folk || tongue, mixed: c.ways?.folk ? this.langOf(c) : '', god: C.god, town: o, name: o?.name || b?.[0] || 'Nobody knows',
        where: !b ? '' : b[2] === 1 ? `On the road, before ${o?.name || b[0]} was built` : b[2] === 2 ? 'The old homeland' : b[2] === 3 ? 'A village far away' : o && o.id === c.id ? 'Still lives here' : !o || o.gone ? 'The town is gone now' : '',
        wasTongue: b && b[3] !== tongue && b[3] !== LANGS[C.t2] ? b[3] : '', wasGod: b && b[4] !== C.god ? b[4] : '' };
    },
  });
  L0.soul = function (p, mom, dad) { const b = p.me?.nat, r = old.soul.call(this, p, mom, dad), S = this.sim, c = S.civ(p.civ); if (c) p.me.nat = mom || dad ? S.bornIn(p, c, c.trek ? 1 : 0) : b || S.bornIn(p, c, c.pop ? 3 : 2); return r; };
  Sim.load = d => { const s = old.load.call(Sim, d); s.traceRoots(); return s; };
}
