// Dogs and cats, seen: small bodies that trot, sit, sleep, and lie at graves.
import * as THREE from '../vendor/three.module.min.js';
import { merge, cyl } from './shapes.js';
import { beast } from './beasts.js';
import { FURS } from './pets.js';
import { glide } from './perf.js';
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), K = new THREE.Color();
export function petGear(View) {
  View.prototype.pets9 = function (T, dt, clock, near) {
    const L = this.sim.pets8, l = this.look, w = this.sim.world; if (!this.PG8) { if (!L?.length) return; this.PG8 = {}; for (const k of ['dog', 'cat']) { const m = this.PG8[k] = this.inst(beast(k), 70, this.alive); m.geometry.setAttribute('aMove', new THREE.InstancedBufferAttribute(new Float32Array(70), 1)); m.castShadow = true; } this.PG8.stick = this.inst(merge([[cyl(.012, .014, .2, 6), '#8a6238@bark']]), 12); this.PG8.stick.castShadow = false; }
    const n = { dog: 0, cat: 0, stick: 0 }, R = Math.min(60, l.d * 1.5 + 10); if (l.d < 48 && !this.deep?.id) for (const q of L || []) {
      if (Math.abs(q.x - l.x) > R || Math.abs(q.z - l.z) > R) { q.rx = undefined; continue; } const m = this.PG8[q.k], i = n[q.k]; if (i >= 70) continue; const g = glide(q, q.x, q.z, clock); q.rx = g.rx; q.rz = g.rz; let da = (q.d - (q.rd ?? q.d)) % 6.283; if (da > 3.1416) da -= 6.283; if (da < -3.1416) da += 6.283; q.rd = (q.rd ?? q.d) + da * Math.min(1, dt * 8);
      const mv = q.mv > .05, lie = !mv && (q.st === 'sleep' || q.st === 'mourn' || q.st === 'wait' && q.id % 2), sit = !mv && !lie && (q.st === 'sit' || q.st === 'wait'), k = q.s * near * .56 * Math.min(1, .5 + (this.sim.t - q.b) / 340), y = w.y(q.rx, q.rz), t = sit ? -.5 : q.st === 'guard' && !mv ? .08 : 0, bob = mv && q.mv > 1 ? Math.abs(Math.sin(T * 11 + q.id)) * .022 : lie ? Math.sin(T * 1.6 + q.id) * .0015 : 0; Q.setFromAxisAngle(Y, q.rd); if (t) Q.multiply(Q2.setFromAxisAngle(X, t)); if (lie && q.id % 3 === 0) Q.multiply(Q2.setFromAxisAngle(Z, .25));
      if (sit && q.k === 'dog') Q.multiply(Q2.setFromAxisAngle(Z, Math.sin(T * 9 + q.id) * .02)); m.setMatrixAt(i, M.compose(P.set(q.rx, y + bob - (lie ? .055 * k / .62 : 0) + (sit ? .012 : 0), q.rz), Q, S.set(k, k * (lie ? .82 : 1), k))); m.setColorAt(i, K.set((FURS[q.k][q.f] || FURS[q.k][0])[1])); m.geometry.attributes.aMove.array[i] = mv ? Math.min(1.6, q.mv * .8) : 0; n[q.k]++;
      if (q.st === 'fetch' && n.stick < 12) { const s = this.PG8.stick, c = this.sim.t; if (c > (q.th || 0)) { let x = q.tx, z = q.tz, h = w.y(x, z) + .014, r = T * 0; if (q.stk) { x = q.rx + Math.sin(q.rd) * .19 * k / .62; z = q.rz + Math.cos(q.rd) * .19 * k / .62; h = y + .17 * k / .62; Q.setFromAxisAngle(Y, q.rd); } else { const f = Math.min(1, (c - q.th) / .7); x = q.hx + (q.tx - q.hx) * f; z = q.hz + (q.tz - q.hz) * f; h = w.y(x, z) + .014 + Math.sin(f * 3.1416) * .7 + (1 - f) * .35; r = f < 1 ? T * 14 : q.id; Q.setFromAxisAngle(Y, r); } Q.multiply(Q2.setFromAxisAngle(Z, 1.5708)); s.setMatrixAt(n.stick++, M.compose(P.set(x, h, z), Q, S.setScalar(.8))); } }
    }
    for (const k in n) { const m = this.PG8[k]; this.done(m, n[k]); if (m.instanceColor) m.instanceColor.needsUpdate = true; if (m.geometry.attributes.aMove) m.geometry.attributes.aMove.needsUpdate = true; }
  };
}
