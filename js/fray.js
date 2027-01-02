// A war that is declared is also fought: who may start one, how the ranks fill up, and what happens when neither side dares to move.
import { YEAR } from './config.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
export function frays(Sim, War) {
  const W = War.prototype, old = { muster: W.muster, declare: W.declare, prepare: W.prepare, second: W.second, enrol: W.enrol9, peace: W.peace };
  Object.assign(W, {
    fit8(p) { return p.age > 17 && p.age < 56 && this.may9(p) && !(p.me.lost & 12) && !p.me.jail && !p.me.pow; },
    // how many a people could send once everyone suited has been called
    host8(c, F = this.sim.folk(c)) { let n = 0; for (const p of F) if (this.fit8(p) && (p.guard || p.age < 46 && !p.me.street && this.bent9(p) >= -.6)) n++; return n; },
    linked8(a, b) { return this.reach(a, b) || a.age > 1 && this.sim.harbour?.(a)?.p >= 1 && !!this.sim.harbour(b); },
    may8(a, b) { return a.age > 0 && this.host8(a) >= 7 && this.linked8(a, b); },
    prepare(a, b, ...r) { if (b && !this.may8(a, b)) { const q = this.between(a, b); q.cool = Math.max(q.cool || 0, this.sim.t + YEAR * .6); return; } return old.prepare.call(this, a, b, ...r); },
    // a people that cannot send anybody does not declare anything. Only the player and the hand of fate are not held back
    declare(a, b, why, quiet) {
      const S = this.sim, r = this.between(a, b); if (r.s === 'war') return; if (a.gov?.id !== S.me && !/quite explain|ordered it/.test(why || '') && !this.may8(a, b)) { r.v = Math.min(r.v, -.4); r.cool = Math.max(r.cool || 0, S.t + YEAR); a.prep = null; if (!quiet) S.note(`${a.name} would go to war with ${b.name} if it could. There is nobody to send.`, a, a.x, a.z); return; }
      old.declare.call(this, a, b, why, quiet); if (r.s !== 'war') return; r.moved8 = 0; for (const c of [a, b]) this.call8(c);
    },
    // the drums: the ones made for it come first
    call8(c) {
      const S = this.sim, F = S.folk(c); if (!c.age) return 0; const men = F.filter(p => this.fit8(p)), have = men.filter(p => p.guard).length, want = Math.max(Math.min(9, men.length - 1), Math.round(men.length * this.share9(c))); let n = 0; for (const p of men.filter(p => !p.guard && p.id !== S.me && p.id !== c.gov?.id && p.age < 46 && !p.army && !p.mission && !p.sea && !p.me.street && this.bent9(p) >= -.6 && this.joins9(p, c, have, want)).sort((x, y) => this.bent9(y) - this.bent9(x)).slice(0, Math.max(0, want - have))) { this.enrol9(p, c, `Answered the call to arms in ${c.name}`); n++; }
      if (n > 1) S.note(`Drums in ${c.name}. ${n} more men take up arms.`, c, c.x, c.z, 'war'); return n;
    },
    // in a war there is no half a year for drill
    enrol9(p, c, why) { old.enrol.call(this, p, c, why); if (this.foes(c).length) p.me.rec9 = Math.round(this.sim.t + YEAR * .16); },
    muster(c, F) {
      const S = this.sim; if (c.age > 0) for (const p of F) if (p.guard && p.me.lost & 12 && p.id !== S.me && !p.army) { p.guard = false; p.me.craft = 'guard' === p.me.craft ? p.me.craft : pickOf(['worker', 'farmer', 'smith'], S.rand); p.me.vow9 = 0; p.me.rec9 = undefined; if (p.plot?.k === 'drill' || p.plot?.k === 'watch') S.society.end(p); S.lives.log(p, 'Sent home from the army with honor. The wound was too deep'); }
      if (c.age > 0 && this.foes(c).length && !(c.cl8 > S.t)) { c.cl8 = S.t + 40; this.call8(c); for (const p of F) if (p.guard && p.me.rec9 > S.t + YEAR * .16) p.me.rec9 = Math.round(S.t + YEAR * .16); } return old.muster.call(this, c, F);
    },
    // neither side moves: after a while somebody loses patience
    second() {
      old.second.call(this); const S = this.sim; if ((this.k8 = (this.k8 || 0) + 1) % 6) return; S.later(() => { for (const r of Object.values(this.rel)) {
        if (r.s !== 'war') continue; const a = S.civ(r.a), b = S.civ(r.b); if (!a || !b || a.gone || b.gone) continue; const out = this.armies.filter(x => x.aim !== 'defend' && (x.civ === a.id && x.foe === b.id || x.civ === b.id && x.foe === a.id)); if (out.some(x => ['fight', 'siege', 'sack'].includes(x.state))) r.moved8 = 1; if (out.length || r.moved8) continue; const y = (S.t - (r.since || 0)) / YEAR; if (y < .45 || S.society.night) continue;
        if (!this.linked8(a, b)) { if (y > 1) this.peace(a, b, `${a.name} and ${b.name} have been at war for a year without ever meeting. They let it go.`); continue; }
        const c = [a, b].map(c => [c, c.id === r.by ? 1.3 : 1, this.levy9(c, 'raid').length]).sort((x, y) => y[1] * y[2] - x[1] * x[2])[0], us = c[0], foe = us === a ? b : a; if (!this.reach(us, foe) || us.gov?.id === S.me || this.armies.some(x => x.civ === us.id) || S.society.danger(us) || us.rest9 > S.t) continue; const w = this.wait9(us, foe);
        if (!w) { if (us.plan9?.foe !== foe.id) this.open9(us, foe, us.mind?.war > .5 ? 'conquer' : 'raid'); else if (us.plan9.st === 'set') this.open9(us, foe, us.plan9.aim); }
        // too few for a campaign, enough for the border
        else if (y > .8 && us.food > us.pop * .3 && S.rand() < .3) { const n = this.levy9(us, 'raid').length; if (n < 4) continue; const x = this.band(us, foe, Math.min(9, n)); if (x) { x.small = 0; x.border8 = 1; S.note(`Only ${this.men(x).length} fighters leave ${us.name}. They will not take ${foe.name}, but they can make it hurt.`, us, us.x, us.z, 'war'); } }
      } });
    },
    peace(a, b, terms) { const r = this.between(a, b), S = this.sim; if (r.s === 'war' && !r.moved8 && terms && /dies down/.test(terms)) terms = `The war between ${a.name} and ${b.name} ends the way it began: with words.`; const v = old.peace.call(this, a, b, terms); r.moved8 = 0; return v; },
  });
}
