// Bodies that fall for real. When someone is cut down or thrown, their pose at that moment becomes a set of weights
// joined by bones, and gravity, the blow and the ground do the rest. The result is written into spare pose columns.
import * as THREE from '../vendor/three.module.min.js';
import { poses, CLIPS, NB, REST, SLOTS, put } from './motion.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, half = THREE.DataUtils.fromHalfFloat, G = 5.2, TAU = 6.2832;
// weights: hips R L, shoulders R L, crown, elbow hand R, elbow hand L, knee ankle R, knee ankle L, held things
const HR = 0, HL = 1, SR = 2, SL = 3, HD = 4, ER = 5, WR = 6, EL = 7, WL = 8, KR = 9, AR = 10, KL = 11, AL = 12, GR = 13, GL = 14, NP = 15, FAT = [.036, .036, .034, .034, .04, .02, .018, .02, .018, .024, .02, .024, .02, .012, .012];
const LINKS = [[HR, HL], [SR, SL], [HR, SR], [HL, SL], [HR, SL], [HL, SR], [SR, HD], [SL, HD], [SR, ER], [ER, WR], [SL, EL], [EL, WL], [HR, KR], [KR, AR], [HL, KL], [KL, AL]], APART = [[KR, KL, .05], [AR, AL, .045], [WR, WL, .04], [ER, HR, .06], [EL, HL, .06], [WR, HL, .045], [WL, HR, .045], [AR, HR, .07], [AL, HL, .07], [WR, SR, .05], [WL, SL, .05], [HD, HR, .15], [HD, HL, .15], [KR, SR, .075], [KL, SL, .075], [ER, SL, .1], [EL, SR, .1]];
const a = new V3(), b = new V3(), c = new V3(), d = new V3(), q = new Q4(), m4 = new THREE.Matrix4();
export class Dolls {
  constructor(renderer) { this.r = renderer; this.tex = poses(); this.free = CLIPS.free; this.live = []; this.owner = new Array(SLOTS).fill(null); this.turn = 0; this.data = new Uint16Array(SLOTS * NB * 3 * 4); this.part = new THREE.DataTexture(this.data, SLOTS, NB * 3, THREE.RGBAFormat, THREE.HalfFloatType); this.at = new THREE.Vector2(this.free % 4096, Math.floor(this.free / 4096) * NB * 3); }
  clear() { this.live = []; this.owner.fill(null); }
  // read a pose back: turn and place of every joint
  read(col) { const D = this.tex.flat, W = CLIPS.width, i = Math.floor(col), f = col - i, rot = [], pos = [], g = (r, k) => { const o = (r * W + i) * 4 + k; return f > .01 ? half(D[o]) * (1 - f) + half(D[o + 4]) * f : half(D[o]); }; for (let n = 0; n < NB; n++) { const e = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) e[k * 4 + r] = g(n * 3 + r, k); const x = new V3(e[0], e[1], e[2]).normalize(), y = new V3(e[4], e[5], e[6]).normalize(), z = new V3().crossVectors(x, y).normalize(); y.crossVectors(z, x); rot.push(new Q4().setFromRotationMatrix(m4.makeBasis(x, y, z))); const R = REST[n]; pos.push(new V3(e[0] * R[0] + e[4] * R[1] + e[8] * R[2] + e[12], e[1] * R[0] + e[5] * R[1] + e[9] * R[2] + e[13], e[2] * R[0] + e[6] * R[1] + e[10] * R[2] + e[14])); } return [rot, pos]; }
  // begin a fall. body: from the sim. sz, wd: height and width it is drawn at
  start(body, sz, wd, w) {
    let s = this.owner.indexOf(null); if (s < 0) { for (let k = 0; k < SLOTS; k++) { const o = this.owner[this.turn = (this.turn + 1) % SLOTS]; if (o.rest) { s = this.turn; o.body.doll = null; break; } } if (s < 0) return null; }
    const L = body.live, col = L.an ? L.an.b > .5 ? L.an.old : L.an.col : CLIPS.idle.i, [rot, pos] = this.read(col), end = (n, v) => new V3(...v).applyQuaternion(rot[n]).add(pos[n]), P = [pos[7], pos[10], pos[3], pos[5], end(2, [0, .1, 0]), pos[4], end(4, [0, -.056, 0]), pos[6], end(6, [0, -.056, 0]), pos[8], pos[9], pos[11], pos[12], pos[13], pos[14]].map(v => v.clone());
    const o = { body, s, rot, P, O: [], x: body.x, z: body.z, yaw: L.rd, sz, wd, y0: w.y(body.x, body.z), t: 0, still: 0, seed: body.id * 7.31 % 1 }; const local = L.dir - L.rd, push = L.push * (.8 + o.seed * .5) / sz, lx = Math.sin(local) * push, lz = Math.cos(local) * push, up = L.lift / sz, spin = (o.seed - .5) * 1.6 * (L.lift > 1 ? 3 : 1); for (const p of P) p.y += L.up / sz;
    o.dist = LINKS.map(([i, j]) => P[i].distanceTo(P[j])); P.forEach((p, i) => { const h = (p.y - L.up / sz) / .4, lim = i > 4 ? 1.15 : 1, dt = 1 / 60; o.O.push(new V3(p.x - (lx * (.35 + h) * lim + p.z * spin) * dt, p.y - up * (.8 + (i * o.seed * 3 % 1) * .5) * dt, p.z - (lz * (.35 + h) * lim - p.x * spin) * dt)); }); o.heads = body.lost & 16 ? 1 : 0; o.prev = this.axes(o); o.hang = [new Q4().setFromEuler(new THREE.Euler(1.45, o.seed * 6, 0, 'YXZ')), new Q4().setFromEuler(new THREE.Euler(1.5, o.seed * 11, 0, 'YXZ'))];
    o.snap = body.snap || 0; this.owner[s] = o; this.live.push(o); body.doll = o; body.live = null; this.write(o); return o;
  }
  axes(o) { const P = o.P, v = (i, j) => P[i].clone().sub(P[j]).normalize(); return { 3: v(SR, ER), 4: v(ER, WR), 5: v(SL, EL), 6: v(EL, WL), 7: v(HR, KR), 8: v(KR, AR), 10: v(HL, KL), 11: v(KL, AL), t: this.trunk(o), n: v(HD, SR).add(v(HD, SL)).normalize() }; }
  trunk(o) { const P = o.P; a.copy(P[SL]).sub(P[SR]).add(b.copy(P[HL]).sub(P[HR])).normalize(); c.copy(P[SR]).add(P[SL]).sub(P[HR]).sub(P[HL]).normalize(); d.crossVectors(a, c).normalize(); a.crossVectors(c, d); return new Q4().setFromRotationMatrix(m4.makeBasis(a, c, d)); }
  step(dt, w) { // small fixed steps, only for those still moving
    if (!this.live.length) return; const h = 1 / 60; this.acc = Math.min(.1, (this.acc || 0) + dt); let n = 0; while (this.acc >= h) { this.acc -= h; n++; } if (!n) return;
    for (const o of this.live) { for (let k = 0; k < n; k++) this.tick(o, h, w); this.write(o); } const was = this.live.length; this.live = this.live.filter(o => !o.rest); this.dirty = true; return was;
  }
  ground(o, p, w) { const c = Math.cos(o.yaw), s = Math.sin(o.yaw); return (w.y(o.x + (p.x * c + p.z * s) * o.wd, o.z + (p.z * c - p.x * s) * o.wd) - o.y0) / o.sz; }
  tick(o, h, w) {
    const P = o.P, O = o.O; o.t += h; let fast = 0; for (let i = 0; i < NP; i++) { const p = P[i], q0 = O[i], vx = (p.x - q0.x) * .992, vy = (p.y - q0.y) * .995, vz = (p.z - q0.z) * .992; q0.copy(p); p.x += vx; p.y += vy - G * h * h; p.z += vz; fast = Math.max(fast, Math.hypot(vx, vy, vz)); }
    if (o.t < .22) { const k = .5 * (1 - o.t / .22); P[AR].lerp(O[AR], k); P[AL].lerp(O[AL], k); } // the feet hold for a moment before the legs give
    for (let r = 0; r < 7; r++) {
      LINKS.forEach(([i, j], k) => { a.copy(P[j]).sub(P[i]); const l = a.length() || 1e-5, f = (l - o.dist[k]) / l * .5; P[i].addScaledVector(a, f); P[j].addScaledVector(a, -f); });
      for (const [i, j, min] of APART) { a.copy(P[j]).sub(P[i]); const l = a.length() || 1e-5; if (l < min) { const f = (l - min) / l * .5; P[i].addScaledVector(a, f); P[j].addScaledVector(a, -f); } }
      if (r % 3 === 0) { const t = this.trunk(o); d.set(0, 0, 1).applyQuaternion(t); const bend = (i, m, j, way) => { a.copy(P[i]).add(P[j]).multiplyScalar(.5); const v = b.copy(P[m]).sub(a).dot(d) * way; if (v < .004) { P[m].addScaledVector(d, (.004 - v) * way * .6); P[i].addScaledVector(d, -(.004 - v) * way * .3); P[j].addScaledVector(d, -(.004 - v) * way * .3); } }; const X = o.snap; if (!(X & 4)) bend(HR, KR, AR, 1); if (!(X & 8)) bend(HL, KL, AL, 1); if (!(X & 1)) bend(SR, ER, WR, -1); if (!(X & 2)) bend(SL, EL, WL, -1); }
      for (let i = 0; i < NP; i++) { const p = P[i], g = this.ground(o, p, w) + FAT[i]; if (p.y < g) { const e = .06, c = this.ground(o, a.set(p.x + e, 0, p.z), w) + FAT[i] - g, s = this.ground(o, b.set(p.x, 0, p.z + e), w) + FAT[i] - g, nx = -c / e, nz = -s / e, l = Math.hypot(nx, 1, nz), dep = (g - p.y) / (l * l); p.x += nx * dep; p.z += nz * dep; p.y += dep; const q0 = O[i], steep = Math.hypot(nx, nz), hold = r ? 0 : Math.min(.5, .5 / (.4 + steep * steep * 3)); q0.x += (p.x - q0.x) * hold; q0.z += (p.z - q0.z) * hold; if (p.y > q0.y) q0.y += (p.y - q0.y) * .6; } }
    }
    o.still = fast < .0009 ? o.still + h : 0; if (o.still > .35 || o.t > 9) o.rest = true;
  }
  write(o) {
    const P = o.P, t = this.trunk(o), rot = o.rot, A = this.axes(o), was = o.prev, pos = new Array(NB); const turn = q.copy(was.t).invert().premultiply(t).clone(); rot[1].premultiply(turn).normalize(); rot[0].premultiply(turn).normalize(); // chest and hips go with the trunk
    for (const n of [3, 4, 5, 6, 7, 8, 10, 11]) { q.setFromUnitVectors(was[n], A[n]); rot[n].premultiply(q).normalize(); } q.setFromUnitVectors(was.n, A.n); rot[2].premultiply(q).normalize(); rot[9].copy(rot[8]).multiply(q.setFromEuler(new THREE.Euler(.5, 0, 0))); rot[12].copy(rot[11]).multiply(q.setFromEuler(new THREE.Euler(.5, 0, 0)));
    const hip = P[HR].clone().add(P[HL]).multiplyScalar(.5), sh = P[SR].clone().add(P[SL]).multiplyScalar(.5), up = c.copy(sh).sub(hip).normalize(); pos[0] = hip.clone().addScaledVector(up, .007); pos[1] = sh.clone().addScaledVector(up, -.104); pos[2] = sh.clone().addScaledVector(up, .014); pos[3] = P[SR]; pos[4] = P[ER]; pos[5] = P[SL]; pos[6] = P[EL]; pos[7] = P[HR]; pos[8] = P[KR]; pos[9] = P[AR]; pos[10] = P[HL]; pos[11] = P[KL]; pos[12] = P[AL]; pos[13] = P[GR]; pos[14] = P[GL];
    const k = Math.min(1, o.t * 3); rot[13].slerp(o.hang[0], k * .12); rot[14].slerp(o.hang[1], k * .12); o.prev = A; put(this.data, o.s, SLOTS, rot, pos); o.hipx = hip.x; o.hipz = hip.z; this.dirty = true;
  }
  // where the hips are on the map
  place(o) { const c = Math.cos(o.yaw), s = Math.sin(o.yaw); return [o.x + (o.hipx * c + o.hipz * s) * o.wd, o.z + (o.hipz * c - o.hipx * s) * o.wd]; }
  sync(bodies) { for (let k = 0; k < SLOTS; k++) { const o = this.owner[k]; if (o && (o.body.gone || !bodies.has(o.body) && !o.body.alive61)) { this.owner[k] = null; o.rest = true; } } }
  upload() { if (!this.dirty) return; this.dirty = false; this.part.needsUpdate = true; this.r.copyTextureToTexture(this.at, this.part, this.tex); }
}
