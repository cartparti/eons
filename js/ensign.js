// The flags out in the world: one sheet with every flag painted on it, and cloth that moves in the wind.
import * as THREE from '../vendor/three.module.min.js';
import { U } from './shade.js';
import { paint } from './heraldry.js';
import { merge, box, cyl, block, smoothBall } from './shapes.js';
const CX = 8, CY = 12, PW = 120, PH = 80, MAX = 220;
export class Ensigns {
  constructor(v) {
    this.v = v; this.cell = new Map(); this.free = [...Array(CX * CY).keys()]; this.cv = document.createElement('canvas'); this.cv.width = CX * PW; this.cv.height = CY * PH; this.x = this.cv.getContext('2d'); const t = this.tex = new THREE.CanvasTexture(this.cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const g = new THREE.PlaneGeometry(1, 2 / 3, 12, 3); g.translate(.5, 0, 0); g.rotateY(-Math.PI / 2); this.at = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); g.setAttribute('aFlag', this.at);
    const m = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, alphaTest: .5 }); m.onBeforeCompile = s => { s.uniforms.uT = U.uT || this.uT || (this.uT = { value: 0 }); s.uniforms.uWind = U.uWind; s.vertexShader = 'attribute vec3 aFlag;uniform float uT;uniform vec4 uWind;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv=(vec2(uv.x,uv.y)*vec2(.97,.96)+vec2(.015,.02)+aFlag.xy)*vec2(${1 / CX},${1 / CY});`).replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat wv=position.z*(6.+aFlag.z)-uWind.w*(2.7+aFlag.z*.4)+aFlag.z*9.,st=clamp(uWind.z*1.15,0.,1.);transformed.x+=sin(wv)*(.05+.06*min(uWind.z,1.6))*position.z;transformed.y+=cos(wv*.8)*.025*position.z-position.z*position.z*mix(.62,.05,st);transformed.z*=mix(.72,1.,st);').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=normalize(objectNormal+vec3(0.,0.,cos(position.z*(6.+aFlag.z)-uT*(4.+aFlag.z*.6)+aFlag.z*9.)*.45));'); };
    this.m = v.inst(g, MAX, m); this.m.castShadow = true; this.pole = v.inst(merge([[cyl(.012, .016, 1.3, 6), '#6b5038@bark', 0, .65, 0], [smoothBall(.03), '#d9ac45@metal', 0, 1.32, 0]], .1), 160, v.smoothMat()); this.K = new THREE.Color('#ffffff'); this.age = 0;
  }
  // which square of the sheet holds this flag. Painted the first time it is asked for
  spot(f) {
    const k = f.key9 || (Object.defineProperty(f, 'key9', { value: [f.p, f.s, f.c, f.k, f.n, f.nc, f.h, f.r].join(), enumerable: false, configurable: true, writable: true }), f.key9); let q = this.cell.get(k); if (!q) { let i = this.free.pop(); if (i === undefined) { const [a, b] = [...this.cell].sort((x, y) => x[1].t - y[1].t)[0]; if (b.t === this.age) return b; this.cell.delete(a); i = b.i; } q = { i, t: 0 }; this.cell.set(k, q); const X = i % CX, Y = i / CX | 0; this.x.save(); this.x.translate(X * PW, Y * PH); this.x.save(); this.x.beginPath(); this.x.rect(0, 0, PW, PH); this.x.clip(); paint(this.x, f, PW, PH, f.r); this.x.restore(); this.x.restore(); this.tex.needsUpdate = true; }
    q.t = this.age; return q;
  }
  begin(T) { this.n = 0; this.pn = 0; this.age++; if (this.uT) this.uT.value = T; }
  // hoist at x, y, z; flying towards `dir`; w wide
  fly(f, x, y, z, dir, w, id = 0) { if (this.n >= MAX || !f) return; const q = this.spot(f), i = this.n++, a = this.at.array; a[i * 3] = q.i % CX; a[i * 3 + 1] = CY - 1 - (q.i / CX | 0); a[i * 3 + 2] = (id * .37) % 1; this.v.put(this.m, i, x, y, z, dir, w, w, this.K); }
  carry(f, x, y, z, dir, s, id) { if (this.pn >= 160) return; this.v.put(this.pole, this.pn++, x, y, z, dir, s, s, this.K); this.fly(f, x, y + 1.08 * s, z, dir, .56 * s, id); }
  end() { this.v.done(this.m, this.n); this.at.needsUpdate = true; this.v.done(this.pole, this.pn); }
  frame(s, w, l, T, near) {
    this.begin(T); const v = this.v, reach = l.d * 1.7 + 24, wind = Math.atan2(Math.cos(s.weather.wind), -Math.sin(s.weather.wind)), civ = i => s.civ(i), man = (f, p, sc) => { if (!p || p.rx === undefined) return; const d = p.rd || 0, y = w.y(p.rx, p.rz) + (p.mount ? .1 : p.up || 0); this.carry(f, p.rx - Math.cos(d) * .14, y, p.rz + Math.sin(d) * .14, d + 2.8 + Math.sin(T * 1.3 + p.id) * .12, near * sc, p.id); };
    // the nation's flag over every town, at the doors of the hall, and over the outposts
    if (l.d < 90) for (const b of s.builds) { if (b.kind !== 'center' && b.kind !== 'hall' && b.kind !== 'post' || b.done < 1 || b.hp < .35 || Math.abs(b.x - l.x) > reach || Math.abs(b.z - l.z) > reach) continue; const c = civ(b.civ); if (!c || c.gone) continue; const f = s.flagOf(c), y = b.vy9 ?? w.y(b.x, b.z); if (b.kind === 'center') c.age ? this.fly(f, b.x, w.y(b.x, b.z) + 1.78, b.z, wind, .86, c.id) : this.fly({ ...f, r: 1 }, b.x - .05, w.y(b.x, b.z) + .66, b.z - .15, wind, .46, c.id); else if (b.kind === 'hall' && b.age) { const a = b.face || 0, sn = Math.sin(a), cs = Math.cos(a); for (const u of [-1, 1]) this.fly(f, b.x + cs * u * 1.28 + sn * 1.22, y + 1.66, b.z - sn * u * 1.28 + cs * 1.22, wind + u * .1, .58, c.id + u); } else if (b.kind === 'post') this.carry(f, b.x + .55, w.y(b.x + .55, b.z + .3), b.z + .3, wind, 1.25, b.id); }
    // armies: the general carries the nation, every unit its own
    for (const a of s.war.armies) { const c = civ(a.civ); if (!c) continue; man(s.flagOf(c), s.byId.get(a.cap), .92); const units = c.host?.units || [], seen = new Set(); for (const [i] of a.men) { const p = s.byId.get(i); if (!p || p.army !== a.id || i === a.cap) continue; const u = units.find(u => u.id === p.me.sol?.u); if (u && !seen.has(u.id) && (u.lead === p.id || !a.men.some(m => m[0] === u.lead))) { seen.add(u.id); man(s.standard9(c, u), p, .8); } } }
    for (const p of s.people) if (p.plot?.k === 'march' && (p.plot.i === 1 || p.plot.i === 4 || p.plot.i === 7)) { const c = civ(p.civ), u = c?.host?.units?.[(p.plot.i / 3 | 0) - 1]; if (c) man(p.plot.i === 1 || !u ? s.flagOf(c) : s.standard9(c, u), p, .76); }
    // envoys walk under their own flag, and those who ask for peace under a white one
    for (const m of s.war.missions) { const c = civ(m.from); if (c) man(m.kind === 'peace' ? WHITE : s.flagOf(c), s.byId.get(m.ids[0]), .78); }
    this.end();
  }
}
const WHITE = { p: 'plain', s: '', c: ['#f6f2e6', '#f6f2e6', '#f6f2e6'] };
