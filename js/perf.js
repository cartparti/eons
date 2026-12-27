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
export function cull(view) {
  const L = view.insts, f = view.tick = (view.tick || 0) + 1; let w = 0;
  for (let i = 0; i < L.length; i++) {
    const m = L[i]; if (m.parent) L[w++] = m; else if (f - m._born < 600) { L[w++] = m; continue; } else continue; // taken off the stage for good
    if (!m.count) { m.frustumCulled = true; m.boundingSphere = NOWHERE; m._c = 0; continue; }
    const v = m.instanceMatrix.version; if (v !== m._v || m.count !== m._c) { const busy = f - (m._f || -99) < 8; m._v = v; m._c = m.count; m._f = f; m._late = busy; m.frustumCulled = !busy && m.count < WHOLE && enclose(m); } // whatever moves all the time is near the camera anyway
    else if (m._late && f - m._f > 10) { m._late = false; m.frustumCulled = m.count < WHOLE && enclose(m); }
  }
  L.length = w;
  if (f % 90 === 5) sort(view.insts);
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

// Sharpness. A phone saving power shows exactly 30 frames a second however little there is to draw, so a steady 30 is not a reason to blur the picture.
export class Pacer {
  constructor() { this.scale = 1; this.clear(); this.top = 1; this.wait = 0; }
  clear() { this.n = 0; this.sum = 0; this.late = 0; }
  // returns true when the picture should be made again at a new size
  add(dt, max = 1) {
    if (dt <= 0 || dt >= .1) return false; this.n++; this.sum += dt; if (dt > .039) this.late++; if (this.wait > 0) this.wait -= dt; if (this.sum < 2.5) return false;
    const avg = this.sum / this.n, late = this.late / this.n, was = this.scale; this.clear();
    if (avg > .0385 || late > .3) { if (this.scale > .7) { this.top = Math.max(.7, this.scale * .93); this.scale = Math.max(.7, this.scale * .86); this.wait = 40; } }
    else if (this.wait <= 0 && late < .06 && (avg < .0185 || Math.abs(avg - .0333) < .0012)) { if (this.scale >= this.top) { this.top = Math.min(max, this.top * 1.08); this.wait = 20; } this.scale = Math.min(max, this.top, this.scale * 1.12); }
    return Math.abs(was - this.scale) > .01;
  }
}

// The real size of the screen. An app on an iPhone Home Screen is told a height that leaves out the status bar, though it may draw on all of it.
export const SCREEN = { w: innerWidth, h: innerHeight };
export function measure() {
  const w = innerWidth; let h = innerHeight; if (navigator.standalone && window.top === window) { const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height), full = w > h ? b : a; if (Math.abs(w - (w > h ? a : b)) < 2 && full > h && full - h < 100) h = full; }
  SCREEN.w = w; SCREEN.h = h; const e = document.documentElement; if (e.style.getPropertyValue('--H') !== h + 'px') e.style.setProperty('--H', h + 'px'); return SCREEN;
}
