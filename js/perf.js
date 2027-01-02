// Running well on small devices: draw only what the camera and its shadows can see, send the graphics chip only what changed,
// spread heavy rebuilding over many frames, and find the sharpest picture the device can hold.
import * as THREE from '../vendor/three.module.min.js';
const NOWHERE = new THREE.Sphere(new THREE.Vector3(0, -1e7, 0), 0), WHOLE = 1800;
export const part = (a, n) => { a.clearUpdateRanges(); if (n > 0) { a.addUpdateRange(0, n); a.needsUpdate = true; } };
// a ball around every copy in an instanced mesh, so a whole town behind the camera costs nothing
function enclose(m) {
  const e = m.instanceMatrix.array, n = m.count, g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere, r = b.radius + b.center.length(); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, s = 0;
  for (let i = 0; i < n; i++) { const o = i * 16, x = e[o + 12], y = e[o + 13], z = e[o + 14]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; const a = e[o] * e[o] + e[o + 1] * e[o + 1] + e[o + 2] * e[o + 2], c = e[o + 4] * e[o + 4] + e[o + 5] * e[o + 5] + e[o + 6] * e[o + 6]; if (a > s) s = a; if (c > s) s = c; }
  const q = m._ball || (m._ball = new THREE.Sphere()); q.center.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); q.radius = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + r * Math.sqrt(s) * 1.15 + 1; if (!(q.radius < 1e6)) return false; m.boundingSphere = q; return true;
}
function large(m) { const g = m.geometry, e = m.instanceMatrix.array, n = m.count, k = Math.max(1, n / 24 | 0); if (!g.boundingSphere) g.computeBoundingSphere(); let s = 0; for (let i = 0; i < n; i += k) { const o = i * 16, a = Math.max(e[o] * e[o] + e[o + 1] * e[o + 1] + e[o + 2] * e[o + 2], e[o + 4] * e[o + 4] + e[o + 5] * e[o + 5] + e[o + 6] * e[o + 6], e[o + 8] * e[o + 8] + e[o + 9] * e[o + 9] + e[o + 10] * e[o + 10]); if (a > s) s = a; } return g.boundingSphere.radius * Math.sqrt(s) || 1e-9; }
export function cull(view) {
  const L = view.insts, f = view.tick = (view.tick || 0) + 1, S = view.sun?.shadow, dot = S ? (S.camera.right - S.camera.left) / S.mapSize.x * 1.3 : 0; let w = 0;
  for (let i = 0; i < L.length; i++) {
    const m = L[i]; if (m.parent) L[w++] = m; else if (f - m._born < 600) { L[w++] = m; continue; } else continue; // taken off the stage for good
    // lists never move as a whole. Should one ever do so, it is worked out like everything else
    if (!m.matrixAutoUpdate) { const p = m.position, q = m.scale; if (p.x !== 0 || p.y !== 0 || p.z !== 0 || q.x !== 1 || m.quaternion.w !== 1) m.matrixAutoUpdate = true; }
    // an empty list is not even looked at
    if (!m.count) { if (m.layers.mask) { m._l |= m.layers.mask; m.layers.mask = 0; } m.frustumCulled = true; m.boundingSphere = NOWHERE; m._c = 0; continue; } if (m._l) { m.layers.mask |= m._l; m._l = 0; }
    // what is smaller than one dot of the shadow picture leaves no mark on it
    if (m._cs === undefined) m._cs = m.castShadow; if (m._cs) { if (!m._z || (f + i) % 64 === 0) m._z = large(m); m.castShadow = m._z > dot; }
    const v = m.instanceMatrix.version; if (v !== m._v || m.count !== m._c) { const busy = f - (m._f || -99) < 8; m._v = v; m._c = m.count; m._f = f; m._late = busy; m.frustumCulled = !busy && m.count < WHOLE && enclose(m); } // whatever moves all the time is near the camera anyway
    else if (m._late && f - m._f > 10) { m._late = false; m.frustumCulled = m.count < WHOLE && enclose(m); }
  }
  L.length = w;
  if (f % 90 === 5 || f === 1) { sort(view.insts); part2(view); }
}
// shadows are cast with a plain material of three.js, shared by everything. Copies, tinted copies and single things each want their own version, so each gets one
const DARK = [0, 1].map(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })), TWIN = new WeakMap();
function part2(view) {
  const many = new Set(); for (const m of view.insts) { many.add(m.material); if ((m._cs ?? m.castShadow) && (!m.customDepthMaterial || DARK.includes(m.customDepthMaterial))) m.customDepthMaterial = DARK[m.instanceColor ? 1 : 0]; }
  view.scene.traverse(o => { if (o.material?.transparent && o.material.side === THREE.DoubleSide) o.material.forceSinglePass = true; /* flat marks and glows: drawn once, not once for each side */ if (!o.isMesh || o.isInstancedMesh || !many.has(o.material)) return; const a = o.material; let b = TWIN.get(a); if (!b) { b = a.clone(); b.onBeforeCompile = a.onBeforeCompile; if (Object.hasOwn(a, 'customProgramCacheKey')) b.customProgramCacheKey = a.customProgramCacheKey; TWIN.set(a, b); } o.material = b; });
}
// tinted and plain copies that share one material make the renderer choose its program again for every draw: tint them all
function sort(L) { const by = new Map(); for (const m of L) if (m.count) { const q = by.get(m.material) || by.set(m.material, [0, []]).get(m.material); if (m.instanceColor) q[0]++; else q[1].push(m); } for (const [, [n, P]] of by) if (n) for (const m of P) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 3).fill(1), 3); }

// work that may take a while: a generator, given a few milliseconds a frame
export class Chores {
  constructor() { this.job = null; this.again = null; }
  ask(make) { if (this.job) this.again = make; else this.job = make(); }
  drop() { this.job = this.again = null; }
  finish() { if (this.job) for (const _ of this.job); this.job = null; if (this.again) { const g = this.again; this.again = null; for (const _ of g()); } }
  step(ms) { if (!this.job) return; const end = performance.now() + ms; do { if (this.job.next().done) { this.job = this.again ? this.again() : null; this.again = null; return; } } while (performance.now() < end); }
}

// The world moves in steps of a tenth of a second and the screen shows six pictures in that time. Everything that walks, rolls or sails is drawn at an even
// speed between where it was and where the last step left it, in step with the world's own clock.
const TRACK = new WeakMap();
export function glide(o, x, z, clock, dir) {
  let g = TRACK.get(o); if (!g) TRACK.set(o, g = { x, z, fx: x, fz: z, rx: x, rz: z, t: clock, d: .1, rd: dir || 0, seen: clock });
  if (Math.abs(g.rx - x) + Math.abs(g.rz - z) > 6 || clock < g.t - .2 || clock - g.seen > 1) { g.x = g.fx = g.rx = x; g.z = g.fz = g.rz = z; g.t = clock; g.d = .1; if (dir !== undefined) g.rd = dir; }
  else if (x !== g.x || z !== g.z) { const gap = clock - g.t; g.fx = g.rx; g.fz = g.rz; g.x = x; g.z = z; g.t = g.seen; g.d = gap > .55 ? .115 : Math.max(.1, gap) * 1.08; }
  const u = Math.min(1, Math.max(0, (clock - g.t) / g.d)); g.rx = g.fx + (g.x - g.fx) * u; g.rz = g.fz + (g.z - g.fz) * u;
  if (dir !== undefined && clock > g.seen) { let a = (dir - g.rd) % 6.28319; if (a > 3.14159) a -= 6.28319; if (a < -3.14159) a += 6.28319; g.rd += a * (1 - Math.exp(-(clock - g.seen) * 11)); } g.seen = clock; return g;
}

// Pictures are shown on the beat of the screen, but the browser reports the time of each with a little noise. Moving by the beat instead of the noise is what makes a pan look smooth.
export class Beat {
  constructor() { this.p = 1 / 60; this.owe = 0; }
  tick(raw) {
    if (raw <= 0) return 0; if (raw > .1) { this.owe = 0; return .1; }
    if (raw < this.p * 1.4 && raw > this.p * .6) this.p += (raw - this.p) * .04; else if (raw < this.p * .6) this.p += (raw - this.p) * .1; const k = Math.max(1, Math.round(raw / this.p)); let dt = k < 5 && Math.abs(raw - k * this.p) < this.p * .4 ? k * this.p : raw;
    this.owe += raw - dt; const pay = Math.max(-.0012, Math.min(.0012, this.owe * .12)); this.owe -= pay; if (Math.abs(this.owe) > .05) this.owe = 0; return Math.max(0, dt + pay);
  }
}

// Sharpness. A phone saving power shows exactly 30 frames a second however little there is to draw, so a steady 30 is not a reason to blur the picture.
// Who can be in the picture. Half a town stands behind the camera or beside it; they live on, but nobody has to dress them, pose them or draw them.
// A generous edge stays, for shadows that reach into the picture and for a camera that is turning.
const FR = new THREE.Frustum(), PV = new THREE.Matrix4(), BALL = new THREE.Sphere();
export class Sight {
  look(v, near) {
    const l = v.look, w = v.sim.world, c = v.cam, o = this.o; this.o = { x: l.x, z: l.z, yaw: l.yaw, d: l.d };
    if (v.eyes || !o || v.deep?.id || !v.tick) return () => true;
    const go = Math.hypot(l.x - o.x, l.z - o.z) + Math.abs(l.d - o.d), turn = Math.abs(l.yaw - o.yaw); if (go > 4 + l.d * .2 || turn > .3) return () => true;
    c.updateMatrixWorld(); FR.setFromProjectionMatrix(PV.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); const r = 2.4 * near + l.d * .06 + go * 2.5 + turn * l.d * 3; FR.planes[5].constant += 1; // the near side, a little closer still
    return (x, z) => { BALL.center.set(x, w.surface(x, z) + .3, z); BALL.radius = r; return FR.intersectsSphere(BALL); };
  }
}

export class Pacer {
  constructor() { this.scale = 1; this.clear(); this.top = 1; this.wait = 0; this.half = false; this.rest = 0; this.nap = 40; this.deaf = false; this.was = 0; this.over = 9; this.calm = 0; }
  clear() { this.n = 0; this.sum = 0; this.late = 0; this.skip = 0; }
  // returns true when the picture should be made again at a new size
  add(dt, max = 1) {
    if (dt <= 0 || dt >= .1) return false; this.n++; this.sum += dt; if (dt > .039) this.late++; if (dt > .0245) this.skip++; if (this.rest > 0 && (this.rest -= dt) <= 0) { this.half = false; this.wait = 3; this.clear(); return false; } if (this.wait > 0) this.wait -= dt; if (this.sum < 2.5) return false;
    const avg = this.sum / this.n, late = this.late / this.n, skip = this.skip / this.n, was = this.scale; this.clear();
    if (avg > .0385 || late > .3) { if (this.scale > .7) { this.over = this.scale; this.calm = 0; this.top = Math.max(.7, this.scale * .93); this.scale = Math.max(.7, this.scale * .86); this.wait = 40; } }
    // between thirty and sixty: some pictures stay twice as long as others, which looks worse than either. First try to make sixty by drawing a touch fewer dots;
    // if dots were not the trouble give them back, and show an even thirty for a while
    else if (!this.half && skip > .12 && skip < .9) {
      if (this.was && skip > this.was * .8) { this.deaf = true; this.over = 9; this.scale = Math.min(1, this.scale / .9); } this.was = 0;
      if (!this.deaf && this.scale > .85) { this.was = skip; this.over = this.scale; this.calm = 0; this.scale = Math.max(.82, this.scale * .9); this.top = this.scale; this.wait = 45; }
      else if (skip > .34) { this.half = true; this.rest = this.nap; this.nap = Math.min(240, this.nap * 1.7); this.deaf = false; }
    }
    else if (!this.half && (this.was = 0, skip < .05) && this.wait <= 0 && late < .06 && (avg < .0185 || Math.abs(avg - .0333) < .0012)) { // a sharpness that was too much once is left alone for some minutes: every new try is a stumble
      if (++this.calm > 100) { this.over = 9; this.calm = 0; } max = Math.min(max, Math.max(.7, this.over * .95)); if (this.scale >= this.top) { this.top = Math.min(max, this.top * 1.08); this.wait = 20; } this.scale = Math.min(max, this.top, this.scale * 1.12); }
    return Math.abs(was - this.scale) > .01;
  }
}

// The real size of the screen. An app on an iPhone Home Screen is told a height that leaves out the status bar, though it may draw on all of it.
export const SCREEN = { w: innerWidth, h: innerHeight };
export function measure() {
  const w = innerWidth; let h = innerHeight; if (navigator.standalone && window.top === window) { const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height), full = w > h ? b : a; if (Math.abs(w - (w > h ? a : b)) < 2 && full > h && full - h < 100) h = full; }
  SCREEN.w = w; SCREEN.h = h; const e = document.documentElement; if (e.style.getPropertyValue('--H') !== h + 'px') e.style.setProperty('--H', h + 'px'); return SCREEN;
}
