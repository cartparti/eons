// Families stay together. Nobody packs a bag and walks out on a husband, a wife or a child without a word: they go together,
// they stay together, or they part ways first and everybody knows it.
import { YEAR } from './config.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export function kinfolk(Sim, Society, Lives) {
  const S0 = Sim.prototype, P = Society.prototype, L0 = Lives.prototype, old = { house: S0.house, leave: S0.leave, pack: S0.pack, begin: P.begin, second: S0.second };
  Object.assign(S0, {
    // the one somebody shares a life with: married, promised or together, and living in the same town
    other8(p) { const i = p.me.mate?.[0] || (p.me.love?.s > 1 ? p.me.love.id : 0), q = i && this.byId.get(i); return q && q.civ === p.civ ? q : null; },
    // everyone who would go along. Nobody at all when the other half cannot come
    house(p, F) {
      const L = old.house.call(this, p, F), m = this.other8(p); if (m && !L.includes(m)) { if (m.id === this.me || !this.society.free(m)) return []; L.push(m); for (const k of this.lives.kidsOf(m)) if (!L.includes(k)) L.push(k); }
      // a child whose other parent stays behind stays too
      return L.filter(k => k.age > 16 || k === p || !this.people.some(o => o.civ === k.civ && o.age > 14 && !L.includes(o) && o.me.kids.some(e => e[0] === k.id)));
    },
    leave(c, F, e) {
      const me = this.me && this.byId.get(this.me), m = me && this.other8(me); let G = F.filter(p => p !== m); if (m && F.includes(m) && this.society.free(m) && !this.auto && !me.army && this.rand() < 3 / Math.max(6, F.length)) return this.plead8(c, m, me);
      G = G.filter(p => { const o = this.other8(p); return !o || this.society.free(o) && !o.army; }); return G.length ? old.leave.call(this, c, G, e) : undefined;
    },
    // whoever goes without the other has ended it
    pack(c, who, o, sea) { for (const p of who) { const m = p.age > 15 && this.other8(p); if (m && !who.includes(m)) this.lives.partWays(p, m, `${p.name} left for ${o.name}`, p); } return old.pack.call(this, c, who.filter(p => p.id !== this.me || this.go8), o, sea); },
    // a married couple in two different towns: one of them packs and joins the other. Where that is impossible, they let each other go
    second() {
      old.second.call(this); if ((this.t | 0) % 9) return; for (const p of this.people) {
        const i = p.me.mate?.[0], q = i && this.byId.get(i); if (!q || q.civ === p.civ || p.id > q.id && q.me.mate?.[0] === p.id || p.me.pow || q.me.pow || p.me.jail || q.me.jail || p.guise || q.guise) continue; const so = this.society, a = this.civ(p.civ), b = this.civ(q.civ); if (!a || !b || a.gone || b.gone || [p, q].some(o => o.plot?.k === 'travel' && o.plot.flee)) continue;
        if (this.war.hostile(a.id, b.id)) { if (this.rand() < .02) this.lives.partWays(p, q, 'their towns are at war', p); continue; }
        const w = this.world, sea = w.region[w.tile(a.x, a.z)] !== w.region[w.tile(b.x, b.z)], F = [p, q].filter(o => o.id !== this.me && so.free(o) && !o.army && !o.mission && this.civ(o.civ).gov?.id !== o.id); if (!F.length || this.rand() < .6) continue; const m = F.sort((x, y) => this.lives.kidsOf(x).length - this.lives.kidsOf(y).length)[0], o = m === p ? q : p, from = this.civ(m.civ), to = this.civ(o.civ); if (sea && !(from.port?.p >= 1 && this.harbour(to)?.w === this.harbour(from)?.w)) { if (this.rand() < .05) this.lives.partWays(p, q, 'too much water between them', p); continue; }
        old.pack.call(this, from, [m, ...this.lives.kidsOf(m).filter(k => !k.army && !k.down)], to, sea); this.lives.feel(m, `I am going to ${o.name}. We belong together`, .2);
      }
    },
    // the person you play is asked, never left without a word
    plead8(c, m, me) { if (this.pl8 > this.t || me.deep || me.down) return; const to = this.haven(c); if (!to) return; this.pl8 = this.t + YEAR * 1.5; this.plea8 = { id: m.id, to: to[0].id, sea: to[1] }; this.fx.push({ kind: 'court', id: m.id, a: 'away', to: to[0].name }); },
    away8(yes) {
      const q = this.plea8, me = this.byId.get(this.me), m = q && this.byId.get(q.id), o = q && this.civ(q.to), c = me && this.civ(me.civ), L = this.lives; this.plea8 = null; if (!me || !m || !o || o.gone || !c || this.other8(me) !== m) return '';
      if (yes) { const who = [me, m, ...new Set([...L.kidsOf(me), ...L.kidsOf(m)])].filter(p => !p.army && !p.down); this.go8 = 1; try { this.pack(c, who, o, q.sea); } finally { this.go8 = 0; } this.auto = true; L.both(me, m, `Moved to ${o.name} together`); L.stir(m, .05, .12); return `You pack together. ${o.name} will be your new home.`; }
      const l = m.me.love; L.tie(m, me, -.05); L.stir(m, -.04, -.05); L.feel(m, `We stay in ${c.name}. I wanted to go`, -.12); if (l) { l.no8 = (l.no8 || 0) + 1; if (l.no8 > 2 && l.pas + l.tru < .55) { L.partWays(m, me, `${m.name} wanted a life somewhere else`, m); return `${m.name} cannot do this anymore. You are divorced. The children stay with you.`; } } return `${m.name} is sad, but stays with you.`;
    },
  });
  // sent away for good? Then the marriage is over as well, and it is said out loud
  P.begin = function (p, plot, ...r) { if (plot?.k === 'travel' && plot.exile && !plot.flee && p.age > 15) { const S = this.sim, m = S.other8(p); if (m && m.plot?.k !== 'travel') S.lives.partWays(p, m, `${p.name} had to leave`, p); } return old.begin.call(this, p, plot, ...r); };
}
