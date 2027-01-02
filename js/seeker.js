// Looking for good ground means trying hundreds of spots, and that used to hold up a whole picture. Now the search may stop after a few thousandths of a second
// and go on a moment later. It keeps what it found out about every spot, and the dice it threw, so going on leads to the same place as never having stopped.
const LATER = {}, SPAN = 3.5;
export function seeker(Sim) {
  const S0 = Sim.prototype, clear = S0.clear;
  S0.clear = function (c, kind, x, z, face, o) {
    const Q = this.seek60; if (!Q || kind !== Q.kind) return clear.call(this, c, kind, x, z, face, o);
    const n = Q.n++; if (n < Q.seen.length) return Q.seen[n]; /* the clock starts with the first new spot, so every turn gets somewhere */ if (!Q.end) Q.end = performance.now() + SPAN; else if (performance.now() > Q.end) throw LATER; const r = clear.call(this, c, kind, x, z, face, o); Q.seen.push(r); return r;
  };
  // find a place for this and hand it over, now or within the next second
  S0.seek = function (c, kind, then, Q = { kind, seen: [], dice: [], turns: 0, built: this.builds.length }) {
    if (!this.drip || Q.turns > 24) return then(this.site(c, kind)); Q.turns++;
    if (Q.built !== this.builds.length) { Q.built = this.builds.length; Q.seen = []; Q.dice = []; } // something new stands there: look again
    const rand = this.rand; let d = 0, s; Q.n = 0; Q.end = 0; this.seek60 = Q; this.rand = () => d < Q.dice.length ? Q.dice[d++] : (d++, Q.dice[Q.dice.length] = rand());
    try { s = this.site(c, kind); } catch (e) { if (e !== LATER) throw e; s = LATER; } finally { this.rand = rand; this.seek60 = null; }
    if (s === LATER) { this.later(() => c.gone || this.seek(c, kind, then, Q)); return; } then(s);
  };
}
