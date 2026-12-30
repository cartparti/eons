// Little helpers for building one shape out of many coloured parts.
import * as THREE from '../vendor/three.module.min.js';
import { surfaceId } from './textures.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b);
const UP = new THREE.Vector3(0, 1, 0);
// blend two colours, keeping the first one's surface: mixc('#aa8855@plank', '#000000', .2)
export const mixc = (a, b, t) => { const [h, s] = a.split('@'); return '#' + new THREE.Color(h).lerp(new THREE.Color(b.split('@')[0]), t).getHexString() + (s ? '@' + s : ''); };
export const on = (c, surface) => c.split('@')[0] + '@' + surface;
// while detail.lite is set, shapes are built with far fewer faces, for things seen from far away
export const detail = { lite: false };
export const lite = f => { detail.lite = true; try { return f(); } finally { detail.lite = false; } };
// the same shape for when it is only a few dots tall: corners that lie close together become one, and faces that vanish are left out
export function crush(g0, n) {
  const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, c = P.count; g.computeBoundingBox(); const b = g.boundingBox, s = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) / n || 1, id = new Array(c), M = new Map();
  for (let i = 0; i < c; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = id[i] = Math.floor((x - b.min.x) / s) + ',' + Math.floor((y - b.min.y) / s) + ',' + Math.floor((z - b.min.z) / s); let q = M.get(k); if (!q) M.set(k, q = [0, 0, 0, 0]); q[0] += x; q[1] += y; q[2] += z; q[3]++; }
  const keep = [], seen = new Set(); for (let i = 0; i < c; i += 3) { const [u, v, w] = [id[i], id[i + 1], id[i + 2]]; if (u === v || v === w || u === w) continue; const k = [u, v, w].sort().join('|'); if (seen.has(k)) continue; seen.add(k); keep.push(i, i + 1, i + 2); }
  const o = new THREE.BufferGeometry(); for (const name in g.attributes) { const a = g.attributes[name]; if (a.isInstancedBufferAttribute) { o.setAttribute(name, a); continue; } const z = a.itemSize, A = new a.array.constructor(keep.length * z); keep.forEach((i, j) => { for (let q = 0; q < z; q++) A[j * z + q] = a.array[i * z + q]; }); o.setAttribute(name, new THREE.BufferAttribute(A, z, a.normalized)); }
  const Q = o.attributes.position; keep.forEach((i, j) => { const q = M.get(id[i]); Q.setXYZ(j, q[0] / q[3], q[1] / q[3], q[2] / q[3]); }); return o;
}
// parts are [geometry, colour, x, y, z, turn, sx, sy, sz, limb]. A colour may name a surface ('#aabbcc@fur'); '@fur' alone keeps the colours already painted on the geometry.
export function merge(parts, shade = .3) {
  const pos = [], nor = [], col = [], limb = [], surf = [], spin = [], turns = parts.some(p => p[10] || p[0].attributes.aSpin), tagged = parts.some(p => p[9] !== undefined);
  for (const [g0, color, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx, tag = 0, sp] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, ry), new THREE.Vector3(sx, sy, sz)));
    const [hex, sf] = color.split('@'), own = !hex && g.attributes.color, ownS = !hex && !sf && g.attributes.aSurf, c = new THREE.Color(hex || '#ffffff'), a = g.attributes.position, id = surfaceId[sf] || 0; for (let i = 0; i < a.count * 3; i++) { pos.push(a.array[i]); nor.push(g.attributes.normal.array[i]); }
    let lo = 1e9, hi = -1e9; for (let i = 0; i < a.count; i++) { if (tagged) limb.push(tag); if (turns) { const q = !sp && g.attributes.aSpin; if (q) spin.push(q.getX(i), q.getY(i), q.getZ(i), q.getW(i)); else spin.push(...(sp || [0, 0, 0, 0])); } surf.push(ownS ? ownS.getX(i) : id); lo = Math.min(lo, a.getY(i)); hi = Math.max(hi, a.getY(i)); }
    for (let i = 0; i < a.count; i++) { const f = hex === '#ffffff' ? 1 : 1 - shade * .75 + shade * (a.getY(i) - lo) / Math.max(.001, hi - lo); if (own) col.push(own.getX(i) * f, own.getY(i) * f, own.getZ(i) * f); else col.push(c.r * f, c.g * f, c.b * f); }
  }
  const o = new THREE.BufferGeometry(), put = (n, v, k) => o.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); if (tagged) put('aLimb', limb, 1); if (turns) put('aSpin', spin, 4); if (surf.some(v => v)) put('aSurf', surf, 1); put('position', pos, 3); put('normal', nor, 3); put('color', col, 3); return o;
}
export const cone = (r, h, n = 9) => new THREE.ConeGeometry(r, h, n), cyl = (a, b, h, n = 9) => new THREE.CylinderGeometry(a, b, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
export function smoothBall(r, sq = 1) { const g = detail.lite ? new THREE.SphereGeometry(r, 5, 4) : new THREE.SphereGeometry(r, 10, 7); g.scale(1, sq, 1); return g; }
// a block with softened edges that catch the light. tx, tz narrow (or widen) its top
export function block(w, h, d, r = Math.min(w, h, d) * .22, tx = 1, tz = 1) {
  if (detail.lite) { const g = box(w, h, d), q = g.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) > 0) { q.setX(i, q.getX(i) * tx); q.setZ(i, q.getZ(i) * tz); } return g; }
  const p = [], n = [], H = [w / 2, h / 2, d / 2], v = (s, ax) => { const q = [0, 1, 2].map(k => s[k] * (H[k] - (k === ax ? 0 : r))), f = (q[1] / h) + .5; q[0] *= 1 + (tx - 1) * f; q[2] *= 1 + (tz - 1) * f; return q; }, nrm = (s, ax) => [0, 1, 2].map(k => k === ax ? s[k] : 0), tri = (a, b, c) => { const e = [0, 1, 2].map(k => b[0][k] - a[0][k]), f = [0, 1, 2].map(k => c[0][k] - a[0][k]), x = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], s = [0, 1, 2].reduce((t, k) => t + x[k] * (a[1][k] + b[1][k] + c[1][k]), 0); for (const q of s > 0 ? [a, b, c] : [a, c, b]) { p.push(...q[0]); n.push(...q[1]); } }, P = (s, ax) => [v(s, ax), nrm(s, ax)], quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
  for (let ax = 0; ax < 3; ax++) { const b = (ax + 1) % 3, c = (ax + 2) % 3, S = (i, j, k) => { const s = []; s[ax] = i; s[b] = j; s[c] = k; return s; }; for (const i of [-1, 1]) quad(P(S(i, -1, -1), ax), P(S(i, 1, -1), ax), P(S(i, 1, 1), ax), P(S(i, -1, 1), ax)); for (const j of [-1, 1]) for (const k of [-1, 1]) quad(P(S(-1, j, k), b), P(S(1, j, k), b), P(S(1, j, k), c), P(S(-1, j, k), c)); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(P([x, y, z], 0), P([x, y, z], 1), P([x, y, z], 2));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g;
}
// a skin stretched over rings: rings are [y, z, half width, half height]; paint(x, y, z, up) gives each point its colour
export function loft(rings, sides, paint) {
  if (detail.lite) sides = Math.max(4, Math.ceil(sides * .5));
  const p = [], col = [], idx = [], n = rings.length, c = new THREE.Color();
  rings.forEach(([y, z, rx, ry], k) => { const a = rings[Math.max(0, k - 1)], b = rings[Math.min(n - 1, k + 1)]; let ty = b[0] - a[0], tz = b[1] - a[1]; const l = hyp(ty, tz) || 1; ty /= l; tz /= l; for (let i = 0; i < sides; i++) { const t = i / sides * 6.28318, s = Math.sin(t), x = Math.cos(t) * rx, Y = y + s * ry * tz, Z = z - s * ry * ty; p.push(x, Y, Z); c.set(paint(x / (rx || 1), Y, Z, s * tz, k)); col.push(c.r, c.g, c.b); if (k < n - 1) { const q = k * sides + i, w = k * sides + (i + 1) % sides; idx.push(q, w, q + sides, w, w + sides, q + sides); } } });
  for (const [k, f] of [[0, 1], [n - 1, 0]]) { const m = p.length / 3, [y, z] = rings[k]; p.push(0, y, z); c.set(paint(0, y, z, 0, k)); col.push(c.r, c.g, c.b); for (let i = 0; i < sides; i++) { const a = k * sides + i, b = k * sides + (i + 1) % sides; f ? idx.push(m, b, a) : idx.push(m, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// a leafy clump: a ball pushed in and out so its edge is uneven
export function clump(r, sq = 1, seed = 1, d = 1) { const g = new THREE.IcosahedronGeometry(1, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = r * (1 + .16 * Math.sin(x * 5 + seed) * Math.cos(z * 6 + seed * 2) + .12 * Math.sin(y * 7 + seed * 3)); p.setXYZ(i, x * f, y * f * sq, z * f); } return g; }
