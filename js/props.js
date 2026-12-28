// Small things people play with: balls, kites on their strings, snowmen.
import * as THREE from '../vendor/three.module.min.js';
import { merge, ball, box, cyl, cone, smoothBall } from './shapes.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), E = new THREE.Euler(), K = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3(), INK = ['#d8402f', '#2f7fd0', '#f0b52e', '#3fa65a', '#c14fa8'];
export class Props {
  constructor(view, smooth) {
    this.v = view; const m = smooth({ roughness: .7, side: THREE.DoubleSide }), I = (g, n) => view.inst(g, n, m); this.n = {};
    const cap = []; for (let k = 0; k < 6; k++) { const a = k * 1.047; cap.push([box(.018, .018, .004), '#2a2420', Math.sin(a) * .0285, (k % 2 ? 1 : -1) * .01, Math.cos(a) * .0285, a]); }
    this.ball = I(merge([[smoothBall(.03), '#f2e8d5@hide'], ...cap], .1), 24);
    const w = '#f6fafc@ice', c = '#22201e'; this.man = I(merge([[smoothBall(.13), w, 0, .1, 0], [smoothBall(.095), w, 0, .27, 0], [smoothBall(.068), w, 0, .4, 0], [cone(.012, .08, 6).rotateX(1.5708), '#e07a2a', 0, .4, .1], ...[-1, 1].flatMap(s => [[ball(.009, 1), c, s * .024, .42, .06], [cyl(.006, .004, .16, 5).rotateZ(s * -1.1), '#5a4028@bark', s * .15, .31, 0]]), [ball(.01, 1), c, 0, .29, .093], [ball(.01, 1), c, 0, .25, .093], [cyl(.05, .05, .012, 12), c, 0, .455, 0], [cyl(.034, .036, .06, 12), c, 0, .49, 0], [cyl(.07, .07, .025, 12), '#c23a30@weave', 0, .345, 0]], .1), 30);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, .16, 0, -.1, .03, .012, 0, -.13, 0, 0, .16, 0, 0, -.13, 0, .1, .03, .012], 3)); g.computeVertexNormals(); const tail = [1, 2, 3, 4].map(k => [box(.03, .012, .002), '#ffffff', k % 2 ? .01 : -.01, -.13 - k * .05, 0, 0]); this.sail = I(merge([[g, '#ffffff'], ...tail], 0), 16); this.line = I(merge([[cyl(.0014, .0014, 1, 3), '#e9e4d6', 0, .5, 0]], 0), 16); this.k = 0;
  }
  kite(p, y, T) {
    if (this.k >= 16) return; const i = this.k++, a = (p.kr = (p.kr ?? p.rd ?? 0)) + Math.sin(T * .5 + p.id) * .5, h = 2.1 + Math.sin(T * .9 + p.id) * .25, x = p.rx - Math.sin(a) * 1.5, z = p.rz - Math.cos(a) * 1.5, Y = y + h; Q.setFromEuler(E.set(-.5, a, Math.sin(T * 2.3 + p.id) * .4, 'YXZ')); this.sail.setMatrixAt(i, M.compose(P.set(x, Y, z), Q, S.setScalar(1.3))); this.sail.setColorAt(i, K.set(INK[p.id % 5]));
    D.set(x - p.rx, Y - y - .32, z - p.rz); const l = D.length(); Q.setFromUnitVectors(UP, D.normalize()); this.line.setMatrixAt(i, M.compose(P.set(p.rx, y + .32, p.rz), Q, S.set(1, l, 1)));
  }
  frame(s, w, l, reach) {
    let b = 0, t = 0; const far = o => Math.abs(o.x - l.x) > reach || Math.abs(o.z - l.z) > reach; for (const o of s.balls || []) { if (b >= 24 || far(o)) continue; const a = Math.atan2(o.vx, o.vz); if (hyp(o.vx, o.vz) > .05) o.ry = a; Q.setFromEuler(E.set(o.a, o.ry || 0, 0, 'YXZ')); this.ball.setMatrixAt(b, M.compose(P.set(o.x, w.y(o.x, o.z) + o.h + .03, o.z), Q, S.setScalar(1))); b++; }
    for (const o of s.toys || []) { if (t >= 30 || far(o)) continue; const k = o.s * Math.min(1, (90 - (s.t - o.t)) / 20); if (k <= .05) continue; Q.setFromAxisAngle(UP, o.a); this.man.setMatrixAt(t++, M.compose(P.set(o.x, w.y(o.x, o.z) - .01, o.z), Q, S.setScalar(k))); }
    const f = (m, n) => { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }; f(this.ball, b); f(this.man, t); f(this.sail, this.k); f(this.line, this.k); this.k = 0;
  }
}
