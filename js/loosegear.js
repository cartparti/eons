// How loose things look, and what drifts through the air over the newer kinds of country.
import * as THREE from '../vendor/three.module.min.js';
import { merge, box, block, cyl, ball, smoothBall, clump } from './shapes.js';
import { N, BIOMES } from './config.js';
const P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), M = new THREE.Matrix4(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), K = new THREE.Color(), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const shapes = () => {
  const W = '#9a6a3e@plank', D = '#6b4527@bark', I = '#5b5d63@metal', staves = [[cyl(.082, .082, .2, 12), W], [cyl(.096, .096, .1, 12), '#a57446@plank'], [cyl(.074, .074, .206, 12), '#8a5c34@plank'], ...[-.075, .075].map(y => [cyl(.09, .09, .018, 12), I, 0, y, 0]), ...[-.03, .03].map(y => [cyl(.099, .099, .014, 12), I, 0, y, 0])];
  const crate = [[block(.18, .18, .18, .01), W]]; for (const s of [-1, 1]) for (const t of [-1, 1]) crate.push([box(.2, .026, .026), D, 0, s * .087, t * .087], [box(.026, .2, .026), D, s * .087, 0, t * .087], [box(.026, .026, .2), D, s * .087, t * .087, 0]); for (const s of [-1, 1]) crate.push([box(.028, .2, .012).rotateZ(.78), D, 0, 0, s * .093]);
  return { rock: merge([[clump(.15, .86, 31), '#ffffff@rock'], [clump(.09, .9, 32), '#e4e0da@rock', .07, .04, .05]]), barrel: merge(staves, .004), crate: merge(crate), hay: merge([[cyl(.16, .16, .24, 16), '#d9b65a@thatch'], [cyl(.12, .12, .244, 14), '#c49f45@thatch'], [cyl(.06, .06, .248, 10), '#d9b65a@thatch'], [cyl(.162, .162, .012, 16), '#8a6a34', 0, .06, 0], [cyl(.162, .162, .012, 16), '#8a6a34', 0, -.06, 0]]), pumpkin: merge([...Array.from({ length: 6 }, (_, k) => [smoothBall(.05, .95), k % 2 ? '#e0792a' : '#d06a20', Math.sin(k * 1.047) * .032, 0, Math.cos(k * 1.047) * .032]), [cyl(.008, .012, .035, 5), '#5f7a36', 0, .06, 0]]), ball: merge([[smoothBall(.05), '#b5522f'], [cyl(.0505, .0505, .008, 14), '#f0e4cc'], [cyl(.0505, .0505, .008, 14).rotateX(1.5708), '#f0e4cc']]), log: merge([[cyl(.058, .064, .62, 9), '#7d5838@bark'], [cyl(.052, .052, .626, 9), '#d9b27c']], .03) };
};
export function looseGear(View) {
  Object.assign(View.prototype, {
    loose8(T, dt) {
      const L = this.sim.loose8, l = this.look; if (!this.LG8) { if (!L?.length) return; const G = shapes(), m = this.siteMat || (this.siteMat = this.smoothMat()); this.LG8 = {}; for (const k in G) this.LG8[k] = this.inst(G[k], k === 'rock' ? 120 : 60, m); }
      const n = {}, R = clamp(l.d * 1.5 + 14, 20, 90), show = l.d < 75; for (const k in this.LG8) n[k] = 0;
      if (show) for (const q of L || []) {
        const m = this.LG8[q.k]; if (!m || Math.abs(q.x - l.x) > R || Math.abs(q.z - l.z) > R || n[q.k] >= m.instanceMatrix.count) continue; const f = q.rx === undefined ? 1 : Math.min(1, dt * 14); q.rx = (q.rx ?? q.x) + (q.x - (q.rx ?? q.x)) * f; q.ry = (q.ry ?? q.y) + (q.y - (q.ry ?? q.y)) * f; q.rz = (q.rz ?? q.z) + (q.z - (q.rz ?? q.z)) * f; let low = 0;
        if (q.k === 'rock' || q.k === 'ball' || q.k === 'pumpkin') { Q.set(q.q[0], q.q[1], q.q[2], q.q[3]); Q2.setFromAxisAngle(Y, q.a); Q.multiply(Q2); } else if (q.k === 'crate') { Q.setFromAxisAngle(Y, q.a); if (q.on && !q.wet && q.y > this.sim.world.y(q.x, q.z) + .2) { Q2.setFromAxisAngle(X, T * 5 % 6.28); Q.multiply(Q2); } else if (q.wet) { Q2.setFromAxisAngle(X, Math.sin(T * 1.3 + q.a) * .14); Q.multiply(Q2); } }
        else { q.tl = (q.tl ?? q.tip) + (q.tip - (q.tl ?? q.tip)) * Math.min(1, dt * 7); Q.setFromAxisAngle(Y, q.a); Q2.setFromAxisAngle(X, (q.ro || 0) * q.tl); Q.multiply(Q2); Q2.setFromAxisAngle(P.set(0, 0, 1), 1.5708 * q.tl); Q.multiply(Q2); if (!q.tl && q.k === 'hay') low = -.04; }
        m.setMatrixAt(n[q.k], M.compose(P.set(q.rx, q.ry + low, q.rz), Q, S.setScalar(q.s))); if (q.k === 'rock' && m.setColorAt) { const b = q.hue || (q.hue = BIOMES[this.sim.world.biome[this.sim.world.tile(q.x, q.z)]].id); m.setColorAt(n[q.k], K.set(b === 'mesa' ? '#c4764e' : b === 'ash' ? '#57525a' : b === 'snow' ? '#c9d0d6' : '#a59f95')); } n[q.k]++;
        if (q.k === 'rock' && q.on && Math.abs(q.vx) + Math.abs(q.vz) > 1.2 && Math.random() < dt * 9) this.spark(q.rx, q.ry - .1, q.rz, { color: '#a8957c', vy: .35, vx: (Math.random() - .5) * .4, vz: (Math.random() - .5) * .4, life: .9, size: .8 });
      } for (const k in this.LG8) this.done(this.LG8[k], n[k]);
    },
    // petals over the vales, embers and flakes over the ashlands, red dust in the canyons
    airs8(dt) {
      const l = this.look, s = this.sim, w = s.world, R = Math.random; if (this.still || l.d > 60 || (this.arT = (this.arT || 0) - dt) > 0) return; this.arT = .11; const wind = s.weather.wind, wx = Math.cos(wind), wz = -Math.sin(wind);
      for (let q = 0; q < 4; q++) { const r = clamp(l.d * .75, 6, 26), x = l.x + (R() * 2 - 1) * r, z = l.z + (R() * 2 - 1) * r; if (!(x > 1 && z > 1 && x < N - 1 && z < N - 1)) continue; const k = w.tile(x, z), b = BIOMES[w.biome[k]].id;
        if (b === 'blossom') { if (w.tree[k] < .35 && R() < .8 || R() > (s.season < .3 ? 1 : .35)) continue; this.spark(x, w.y(x, z) + .7 + R() * .9, z, { color: ['#ffd9e2', '#f7b3c6', '#fff0f3'][R() * 3 | 0], vx: wx * .4 + (R() - .5) * .3, vz: wz * .4 + (R() - .5) * .3, vy: -.2, g: -.015, life: 4, size: .24 }); }
        else if (b === 'ash') { if (w.wd[k] > .1) continue; if (R() < .45) this.spark(x, w.y(x, z) + .05 + R() * .3, z, { color: ['#ff8a2e', '#ff5a1c', '#ffc04a'][R() * 3 | 0], vx: wx * .15 + (R() - .5) * .2, vz: wz * .15 + (R() - .5) * .2, vy: .3 + R() * .35, g: .02, life: 2 + R(), size: .2 }); else if (R() < .5) this.spark(x, w.y(x, z) + 2 + R() * 2, z, { color: '#8c888c', vx: wx * .2, vz: wz * .2, vy: -.22, life: 5, size: .22 }); else if (R() < .12 && !w.at[k]) { for (let i = 0; i < 4; i++) this.spark(x + (R() - .5) * .3, w.y(x, z) + .05 + i * .12, z + (R() - .5) * .3, { color: '#cfd2d6', vy: .5 + R() * .3, vx: wx * .1, vz: wz * .1, life: 2.6, size: 1.3 + R() }); } }
        else if (b === 'mesa' && R() < .3 && w.wet[k] < .3) this.spark(x, w.y(x, z) + .08, z, { color: '#d39a70', vx: wx * .9 + (R() - .5) * .2, vz: wz * .9 + (R() - .5) * .2, vy: .06, life: 2.4, size: .7 }); }
    },
  });
}
