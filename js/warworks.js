// What a town puts across the road when it cannot hide behind a wall: stakes, a wall of logs and earth, or sandbags and wire.
import { merge, block, cyl, cone, clump } from './shapes.js';
export function warworks(View) {
  Object.assign(View.prototype, {
    defInit() {
      const m = this.siteMat || (this.siteMat = this.smoothMat()), B = '#7d5a3c@bark', T = '#d8b684', E = '#6f5a3e@rock', S = ['#b8a578', '#a8966a', '#c2b088'];
      const stakes = []; for (let k = 0; k < 7; k++) { const x = -.42 + k * .14, l = .4 + (k * 7 % 3) * .035, tilt = .72 + (k % 2) * .12, g = cyl(.017, .022, l, 7), t = cone(.018, .07, 7); g.translate(0, l / 2 - .06, 0); t.translate(0, l - .03, 0); for (const q of [g, t]) q.rotateX(tilt); stakes.push([g, B, x, 0, -.12], [t, T, x, 0, -.12]); } stakes.push([cyl(.02, .022, .98, 7).rotateZ(1.5708), B, 0, .1, .015]); for (let k = 0; k < 6; k++) stakes.push([clump(.07 + (k % 3) * .015, 1), E, -.4 + k * .16, .01, -.14, k]);
      const logs = []; for (let r = 0; r < 3; r++) logs.push([cyl(.058, .062, 1.0 - r * .03, 10).rotateZ(1.5708), B, (r % 2 - .5) * .04, .055 + r * .105, 0], ...[-1, 1].map(s => [cyl(.052, .052, .006, 10).rotateZ(1.5708), T, (r % 2 - .5) * .04 + s * (.503 - r * .015), .055 + r * .105, 0])); for (const x of [-.36, .36]) for (const z of [-.085, .085]) logs.push([cyl(.02, .024, .46, 7), B, x, .19, z]); for (let k = 0; k < 7; k++) logs.push([clump(.1 + (k % 2) * .02, 1), E, -.42 + k * .14, .03, -.13, k, 1, .8, 1]); for (let k = 0; k < 4; k++) { const g = cyl(.014, .018, .4, 6), t = cone(.015, .06, 6); g.translate(0, .16, 0); t.translate(0, .38, 0); for (const q of [g, t]) q.rotateX(.85); logs.push([g, B, -.33 + k * .22, .08, .05], [t, T, -.33 + k * .22, .08, .05]); }
      const bags = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 5 - (r % 2); k++) bags.push([block(.19, .078, .13, .03), S[(k + r) % 3], -.4 + k * .2 + (r % 2) * .1, .038 + r * .072, 0, (k * 3 % 5 - 2) * .04]); for (const x of [-.45, 0, .45]) { bags.push([cyl(.009, .009, .3, 5), '#5a5048', x, .13, .42]); } for (const y of [.12, .2, .26]) bags.push([cyl(.0035, .0035, .94, 4).rotateZ(1.5708), '#8a8c8e@metal', 0, y, .42]); for (let k = 0; k < 14; k++) bags.push([cone(.006, .035, 4).rotateZ(k), '#9a9c9e@metal', -.42 + k * .065, [.12, .2, .26][k % 3], .42]);
      this.DW = [stakes, logs, bags].map(L => this.inst(merge(L), 90, m));
    },
    defenses9() {
      const s = this.sim, w = s.world, l = this.look; if (!this.DW) { if (!s.civs.some(c => !c.gone && c.forts9?.length)) return; this.defInit(); } const n = [0, 0, 0]; if (l.d < 130) for (const c of s.civs) { if (c.gone || !c.forts9) continue; const k = c.age < 3 ? 0 : c.age < 5 ? 1 : 2; for (const f of c.forts9) { if (Math.abs(f.x - l.x) > l.d * 1.4 + 20 || Math.abs(f.z - l.z) > l.d * 1.4 + 20) continue; for (const q of f.L) { if (q[3] < .04 || n[k] >= 90) continue; const y = Math.min(w.y(q[0], q[1]), w.y(q[0] + Math.cos(q[2]) * .45, q[1] - Math.sin(q[2]) * .45), w.y(q[0] - Math.cos(q[2]) * .45, q[1] + Math.sin(q[2]) * .45)); this.put(this.DW[k], n[k]++, q[0], y - .02, q[1], q[2], 1, .15 + q[3] * .85); } } }
      for (let k = 0; k < 3; k++) this.done(this.DW[k], n[k]);
    },
  });
}
