// Families stay together. Nobody packs a bag and walks out on a husband, a wife or a child without a word: they go together,
// they stay together, or they part ways first and everybody knows it.
import { YEAR } from './config.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// what somebody sets down to go and live with the one they love
const WORK9 = new Set('fun social habit9 fish fell pave construct hunt spoil visitplace field quarry mine lode herd forge crew chatter home dig make9 sculpt errand act9'.split(' '));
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
    // two people from different towns want one home. Usually she moves to his, but not always, and never when she leads her own people. The person you play decides for themselves
    mover8(p, q) {
      const stays = o => o.id === this.me || this.civ(o.civ)?.gov?.id === o.id, kids = o => this.lives.kidsOf(o).length, h = Math.abs(Math.sin(Math.min(p.id, q.id) * 12.9898 + Math.max(p.id, q.id) * 78.233) * 43758.5453) % 1;
      let L = kids(p) <= kids(q) ? [p, q] : [q, p]; if (p.me.sex !== q.me.sex) { const w = p.me.sex ? p : q, m = w === p ? q : p; L = h < .86 ? [w, m] : [m, w]; } return L.find(o => !stays(o)) || null;
    },
    // you marry someone from another town
    settle8(p, o) {
      if (!p || !o || p.civ === o.civ) return; const a = this.civ(p.civ), b = this.civ(o.civ); if (!b || b.gone) { o.civ = p.civ; return; } if (b.gov?.id !== o.id && !p.me.sex) { o.civ = p.civ; return; }
      this.join8 = { id: o.id, t: this.t + 90 }; this.fx.push({ kind: 'court', id: o.id, a: 'join', to: b.name, from: a?.name });
    },
    joined8(go) { const j = this.join8, p = this.byId.get(this.me), o = j && this.byId.get(j.id); this.join8 = null; if (!p || !o || p.civ === o.civ || p.me.mate?.[0] !== o.id) return ''; const m = go ? p : o, h = go ? o : p, to = this.civ(h.civ), from = this.civ(m.civ); if (!to || to.gone) return ''; if (!go && from?.gov?.id === o.id) return `${o.name} leads ${from.name} and cannot leave. You will have to visit each other.`; const K = this.lives.kidsOf(m); m.civ = to.id; for (const k of K) k.civ = to.id; this.lives.log(m, `Moved to ${to.name} to live with ${h.name}`); return go ? `${to.name} is your home now.` : `${o.name} comes to live with you in ${to.name}.`; },
    // a couple in two different towns: one of them packs and joins the other. Where that is impossible, they let each other go
    second() {
      old.second.call(this); if ((this.t | 0) % 9) return; for (const p of this.people) {
        const l = p.me.love, i = p.me.mate?.[0] || (l?.far8 ? l.id : 0), q = i && this.byId.get(i); if (l?.far8 && q?.civ === p.civ) delete l.far8; if (!q || q.civ === p.civ || p.id > q.id && (q.me.mate?.[0] === p.id || q.me.love?.far8 && q.me.love.id === p.id) || this.join8?.t > this.t && (p.id === this.me || q.id === this.me) || p.me.pow || q.me.pow || p.me.jail || q.me.jail || p.guise || q.guise) continue; const so = this.society, a = this.civ(p.civ), b = this.civ(q.civ); if (!a || !b || a.gone || b.gone || [p, q].some(o => o.plot?.k === 'travel' && o.plot.s !== 'back')) continue;
        if (this.war.hostile(a.id, b.id)) { if (this.rand() < .02) this.lives.partWays(p, q, 'their towns are at war', p); continue; }
        const w = this.world, sea = w.region[w.tile(a.x, a.z)] !== w.region[w.tile(b.x, b.z)], m = this.mover8(p, q); if (!m || m.army || m.mission || !so.free(m) && !(WORK9.has(m.plot?.k) && !m.carry && !m.deep && !m.sea && !m.down && !m.haul && !m.tend && !m.up && !m.ride && !m.hid && !(m.sick && m.me.ill !== 'cold')) || !(m === p ? q : p).plot && this.rand() < .6) continue; const o = m === p ? q : p, from = this.civ(m.civ), to = this.civ(o.civ); if (sea && !(from.port?.p >= 1 && this.harbour(to)?.w === this.harbour(from)?.w)) { if (this.rand() < .05) this.lives.partWays(p, q, 'too much water between them', p); continue; }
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
