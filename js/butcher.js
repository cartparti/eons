// ---- the sim side: teeth that take a limb, and beasts that stay where they fell
export function butchery(Fauna) {
  const F = Fauna.prototype, old = { slain: F.slain };
  const lay = (S, a, W9, eaten) => { const C = S.carc || (S.carc = []); C.push({ sp: a.sp, x: a.x, z: a.z, d: a.dir || 0, t: S.t, size: a.size || 1, side: a.id % 2 ? 1 : -1, w: W9, eaten }); if (C.length > 26) C.shift(); while (C.length && S.t - C[0].t > 110) C.shift(); };
  F.slain = function (a, p) { const S = this.sim, gun = (S.civ(p.civ)?.age || 0) > 4, k = gun ? 'hole' : 'cut'; lay(S, a, [...(a.w9 || []), [S.t * .37 + .3, k], [S.t * .91 + .6, p.bow && !gun ? 'arrow' : 'torn']].slice(-7), 0); S.war.spill(a.x, a.z, .2); return old.slain.call(this, a, p); };
  F.felled = function (q) { lay(this.sim, q, [[.31, 'torn'], [.62, 'guts'], [.17, 'bite'], [.83, 'torn']], 1); this.sim.war.spill(q.x, q.z, .26); this.sim.fx.push({ kind: 'blood', x: q.x, z: q.z, n: 18 }); };
}
