// Trees on their way down, trunks on the grass, stumps left behind, chips in the air.
import * as THREE from '../vendor/three.module.min.js';
import { BIOMES } from './config.js';
import { hash } from './world.js';
import { SPECIES } from './plants.js';
import { trunk, TALL, FALL } from './timber.js';
import { merge, cyl, block } from './shapes.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), AX = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), K = new THREE.Color(), BARK = { birch: '#d9d3c4', palm: '#a5815a', cactus: '#6f8f4a', jungle: '#7a6248', acacia: '#8a6f50', cherry: '#5e4038', char: '#2f2a2b' };
export class Woods {
  constructor(v, smooth) {
    this.v = v; this.fall = v.plants.map(p => { const m = v.inst(p[0].geometry, 14, p[0].material); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(14 * 3).fill(1), 3); return m; }); const m = smooth({ roughness: .85 }), W = '#ffffff@bark';
    this.log = v.inst(merge([[cyl(.05, .07, 1, 9), W, 0, .5, 0], [cyl(.048, .048, .006, 9), '#e2bd86', 0, 1.002, 0], [cyl(.066, .066, .006, 9), '#e2bd86', 0, -.002, 0], [cyl(.012, .016, .08, 5).rotateZ(1.2), W, .06, .62, 0], [cyl(.011, .015, .07, 5).rotateX(1.3), W, 0, .38, .07]], .08), 60, m);
    this.stump = v.inst(merge([[cyl(.075, .105, .1, 9), W, 0, .05, 0], [cyl(.07, .073, .008, 9), '#dfb981', 0, .103, 0], [cyl(.042, .042, .004, 9), '#c79a62', 0, .108, 0], ...[0, 1, 2].map(k => [block(.05, .035, .1, .012), W, Math.sin(k * 2.1) * .095, .014, Math.cos(k * 2.1) * .095, k * 2.1])], .1), 900, m);
  }
  frame(s, w, l, reach) {
    const n = this.fall.map(() => 0); let g = 0; for (const o of s.logs || []) {
      if (Math.abs(o.x - l.x) > reach || Math.abs(o.z - l.z) > reach) continue; const kinds = BIOMES[w.biome[o.k]].kinds, sp = Math.max(0, SPECIES.indexOf(kinds[hash(o.k, 7) * kinds.length | 0])), a = hash(o.k, 5), b = hash(o.k, 6), sc = o.v * (.8 + a * .55), H = sc * TALL, y0 = w.y(o.x, o.z), y1 = w.y(o.x + Math.sin(o.f) * H, o.z + Math.cos(o.f) * H), flat = 1.5708 - Math.atan2(y1 - y0 + .04, H), u = Math.min(1.35, (s.t - o.t) / FALL), th = u < 1 ? flat * u * u * u : flat - Math.sin((u - 1) / .35 * 3.1416) * .07; AX.set(Math.cos(o.f), 0, -Math.sin(o.f));
      if (u >= 1 && !o.hit) { o.hit = 1; if (s.t - o.t < 4) { for (let k = 0; k < 18; k++) { const e = Math.random() * H, r = (Math.random() - .5) * .5; this.v.spark(o.x + Math.sin(o.f) * e + Math.cos(o.f) * r, y0 + .08, o.z + Math.cos(o.f) * e - Math.sin(o.f) * r, { color: k % 3 ? '#b8a27c' : '#6d8a45', vy: .5 + Math.random() * .6, vx: (Math.random() - .5) * 1.1, vz: (Math.random() - .5) * 1.1, g: -1.2, life: .7 + Math.random() * .5, size: k % 3 ? 1.1 : .35 }); } } }
      if (o.c < .55) { const i = n[sp]; if (i >= 14) continue; n[sp]++; const m = this.fall[sp], full = 1 - Math.max(0, o.c - .1) * .9; Q.setFromAxisAngle(AX, th).multiply(Q2.setFromAxisAngle(UP, b * 6.28)); m.setMatrixAt(i, M.compose(P.set(o.x, y0 + .06 * Math.min(1, u), o.z), Q, S.set(sc * full, sc * (.9 + b * .25), sc * full))); const t = .86 + hash(o.k, 8) * .28; m.setColorAt(i, K.setRGB(t * (.94 + b * .12), t, t * .95)); }
      if (o.c >= .2 && g < 60) { const r = .7 + sc * .5, half = o.left < .75 ? .5 : 1; Q.setFromAxisAngle(AX, flat); this.log.setMatrixAt(g, M.compose(P.set(o.x + Math.sin(o.f) * .16, y0 + .055 * r, o.z + Math.cos(o.f) * .16), Q, S.set(r, H * .82 * half, r))); this.log.setColorAt(g++, K.set(BARK[SPECIES[sp]] || '#7d5a3c')); }
    }
    this.fall.forEach((m, k) => this.v.done(m, n[k])); this.v.done(this.log, g);
    if (this.V !== s.stumpV || this.s !== s || Math.abs((this.X ?? -99) - l.x) > 8 || Math.abs((this.Z ?? -99) - l.z) > 8 || this.G !== s.terrainV) { this.V = s.stumpV; this.s = s; this.X = l.x; this.Z = l.z; this.G = s.terrainV; let i = 0; if (l.d < 110) for (const [k, [t, v]] of s.stumps || []) { const [x, z] = trunk(k); if (i >= 900 || Math.abs(x - l.x) > 70 || Math.abs(z - l.z) > 70) continue; const kinds = BIOMES[w.biome[k]].kinds, r = .65 + v * .55; Q.setFromAxisAngle(UP, k); this.stump.setMatrixAt(i, M.compose(P.set(x, w.y(x, z) - .02, z), Q, S.set(r, r, r))); this.stump.setColorAt(i++, K.set(BARK[kinds[hash(k, 7) * kinds.length | 0]] || '#76553a').multiplyScalar(1 - Math.min(.35, (s.t - t) / 1000))); } this.v.done(this.stump, i); }
  }
}
