// What the Games look like beyond the people in them: the fire, the bar with its weights, things in flight, medals on the chest.
import * as THREE from '../vendor/three.module.min.js';
import { merge, block, box, cyl, cone, on } from './shapes.js';
import { spotIn, barAt } from './games.js';
const near = (g, l, r) => Math.abs(g.x - l.x) < r && Math.abs(g.z - l.z) < r;
export function arenas(View) {
  Object.assign(View.prototype, {
    arenaInit() { const m = this.siteMat || (this.siteMat = this.smoothMat()), I = '#aab2b8@metal', D = '#2a2c30@metal'; const bar = [[cyl(.0055, .0055, .52, 8).rotateZ(1.5708), I]]; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) bar.push([cyl(.062 - k * .011, .062 - k * .011, .016, 18).rotateZ(1.5708), k ? '#a83a2c' : D, s * (.17 + k * .019), 0, 0]); this.AG = { bar: this.inst(merge(bar), 12, m), disc: this.inst(merge([[cyl(.034, .034, .011, 16), '#a8743f@metal'], [cyl(.02, .02, .017, 12), '#d9b04c@metal']]), 12, m), spear: this.inst(merge([[cyl(.006, .006, .56, 6).rotateX(1.5708), '#8a6238@bark'], [cone(.013, .06, 6).rotateX(1.5708), I, 0, 0, .3]]), 14, m), mark: this.inst(merge([[cyl(.003, .003, .12, 4), '#f4efe2', 0, .06, 0], [box(.045, .026, .002), '#d8323a', .024, .107, 0]]), 24, m) }; this.EU = new THREE.Euler(); this.MQ = new THREE.Quaternion(); this.MM = new THREE.Matrix4(); this.V1 = new THREE.Vector3(); this.V2 = new THREE.Vector3(); },
    // a thing turned every way
    tipAt9(m, n, x, y, z, pitch, yaw, s) { this.EU.set(pitch, yaw, 0, 'YXZ'); this.MQ.setFromEuler(this.EU); m.setMatrixAt(n, this.MM.compose(this.V1.set(x, y, z), this.MQ, this.V2.set(s, s, s))); },
    playground9(T, near9) {
      const s = this.sim, L = s.games9, w = s.world, l = this.look; if (!this.AG) { if (!L?.length && !s.people.some(p => p.me.ath9) && !this.bar61) return; this.arenaInit(); } const A = this.AG, n = { bar: 0, disc: 0, spear: 0, mark: 0 }, R = Math.random;
      const bar = (x, z, t, a, y0) => { if (n.bar < 12) this.tipAt9(A.bar, n.bar++, x + Math.sin(a) * .1 * near9, y0 + barAt(t) * near9, z + Math.cos(a) * .1 * near9, 0, a, near9); };
      if (l.d < 60) { for (const p of s.people) if ((p.plot?.k === 'ath9' && p.plot.sp === 'lift' && p.plot.at || p.plot?.do?.sp === 'lift' && p.plot.do.on || p.plot?.do61?.k === 'lift' && p.plot.do61.at) && Math.abs(p.x - l.x) < 40 && Math.abs(p.z - l.z) < 40) bar(p.rx, p.rz, (p.plot.do61 || p.plot.do || p.plot).bar ? s.t - (p.plot.do61 || p.plot.do || p.plot).bar : 9, p.rd ?? p.dir ?? 0, w.y(p.rx, p.rz)); }
      for (const g of L || []) {
        if (g.st === 'call' || !near(g, l, l.d * 1.5 + 30)) continue; const y0 = w.y(g.x, g.z), K = g.sz;
        if (g.st !== 'gather' && l.d < 90) { const [x, z] = spotIn(g, 2.45, -1.7), y = y0 + .92 * K; if (R() < .8) this.spark(x + (R() - .5) * .12, y, z + (R() - .5) * .12, { color: ['#ffcf5a', '#ff8a2e', '#ff5a1c'][R() * 3 | 0], vy: .6 + R() * .5, life: .4 + R() * .4, size: .6 + R() * .5 }); if (R() < .1) this.spark(x, y + .5, z, { color: '#5a5450', vy: .6, vx: R() * .2, life: 2, size: 1.3 }); }
        if (g.rd?.E.some(e => e.k === 'lift' && e.s < 2)) { const [x, z] = spotIn(g, .78, .42); const b = g.bar; b && b.t < 4 ? bar(b.x, b.z, b.t, g.face, y0 + .05) : bar(x, z, 9, g.face, y0 + .05); }
        const f = g.fly; if (f) { const u = f.t / f.d, x = f.a[0] + (f.b[0] - f.a[0]) * u, z = f.a[1] + (f.b[1] - f.a[1]) * u, y = y0 + .34 * near9 * (1 - u) + Math.sin(u * Math.PI) * f.h + .03, a = Math.atan2(f.b[0] - f.a[0], f.b[1] - f.a[1]); if (f.k === 'disc') this.tipAt9(A.disc, n.disc++, x, y, z, .1, T * 20, near9); else this.tipAt9(A.spear, n.spear++, x, y, z, -.5 + u * 1.1, a, near9 * .8); }
        if (g.st !== 'close') for (const [x, z, k] of g.land || []) { if (k === 'spear' && n.spear < 14) this.tipAt9(A.spear, n.spear++, x, y0 + .16 * near9, z, .8, g.face + 1.57, near9 * .8); else if (k === 'disc' && n.disc < 12) this.tipAt9(A.disc, n.disc++, x, y0 + .055, z, .08, x * 9, near9); if (n.mark < 24) this.put(A.mark, n.mark++, x, y0 + .04, z + .06, g.face, near9); }
        if (g.st === 'medal' || g.roar > s.t && R() < .5) for (let k = 0; k < 2; k++) if (l.d < 40) { const [x, z] = spotIn(g, (R() - .5) * 4, g.st === 'medal' ? -.9 + (R() - .5) * .8 : -2.1); this.spark(x, y0 + 1 + R() * .4, z, { color: ['#e8c04a', '#d8506a', '#5aa0d8', '#f4efe2', '#6ac07a'][R() * 5 | 0], vy: -.15 - R() * .2, vx: (R() - .5) * .3, vz: (R() - .5) * .3, life: 2.2, size: .35 }); }
      }
      // what you throw yourself while training
      { const f = s.fly6; if (f) { const u = f.t / f.d, x = f.a[0] + (f.b[0] - f.a[0]) * u, z = f.a[1] + (f.b[1] - f.a[1]) * u, y = w.y(x, z) + .34 * near9 * (1 - u) + Math.sin(u * Math.PI) * f.h + .03; if (f.k === 'disc') this.tipAt9(A.disc, n.disc++, x, y, z, .1, T * 20, near9); else this.tipAt9(A.spear, n.spear++, x, y, z, -.5 + u * 1.1, f.dir, near9 * .8); } for (const [x, z, k, a] of s.land6 || []) k === 'spear' ? this.tipAt9(A.spear, n.spear++, x, w.y(x, z) + .11 * near9, z, .8, a, near9 * .8) : this.tipAt9(A.disc, n.disc++, x, w.y(x, z) + .015, z, .08, x * 9, near9); }
      for (const k in A) this.done(A[k], n[k]);
    },
  });
}
