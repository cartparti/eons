// How a flood and a great wave look: a sheet of standing water that the hills cut to shape, and a wall of sea.
import * as THREE from '../vendor/three.module.min.js';
import { N } from './config.js';
import { U } from './shade.js';
import { level } from './havoc.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export class Surge {
  constructor(v) { this.v = v; this.m = new Map(); }
  sheet() { const g = new THREE.RingGeometry(.001, 1, 48, 26); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, this.v.sea.material); m.renderOrder = 2; m.frustumCulled = false; return m; }
  wall() {
    // a curling profile swept along the shore: foot in front, lip over it, long back behind
    const C = [[1.5, 0], [.9, .12], [.45, .4], [.4, .72], [.62, .93], [.5, 1.03], [.1, 1], [-.6, .82], [-1.6, .5], [-3, .2], [-5, 0]], n = 110, p = [], q = [], ix = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, f = Math.max(0, 1 - u ** 4); C.forEach(([d, h], j) => { const rag = Math.sin(i * .83) * .4 + Math.sin(i * .31 + 2) * .6; p.push(u, h * f * (1 + rag * .07 * (j > 2 && j < 8 ? 1 : 0)), d * (.35 + .65 * f) - u * u * .9 + rag * .16); q.push(j); if (i < n && j < C.length - 1) { const a = i * C.length + j, b = a + C.length; ix.push(a, b, a + 1, b, b + 1, a + 1); } }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aJ', new THREE.Float32BufferAttribute(q, 1)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, vertexShader: 'attribute float aJ;varying float vJ,vU;varying vec3 vN2,vWP;varying vec2 vS;void main(){vJ=aJ;vU=position.x;vS=vec2(position.x*15.,aJ);vN2=normalize(mat3(modelMatrix)*(normal/vec3(12.,2.5,1.6)));vec4 p=modelMatrix*vec4(position,1.);vWP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: 'uniform sampler2D uNoise;uniform float uT,uNight;uniform vec3 uSun,uSunCol,uZenith;varying float vJ,vU;varying vec3 vN2,vWP;varying vec2 vS;void main(){float n=texture2D(uNoise,vec2(vS.x*.05,vJ*.045-uT*.32)).r,m=texture2D(uNoise,vec2(vS.x*.16+.3,vJ*.12-uT*.55)).g;vec3 N=normalize(vN2);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vWP);float lit=.35+.65*abs(dot(N,uSun)),lum=mix(1.,.16,uNight);float lip=smoothstep(3.2,5.,vJ)*(1.-smoothstep(5.6,7.6,vJ)),foot=1.-smoothstep(.1,1.5,vJ);float s=n*.62+m*.38;float foam=smoothstep(.62-lip*.42-foot*.38,.78-lip*.3-foot*.25,s);vec3 body=mix(vec3(.01,.1,.16),vec3(.03,.36,.37),smoothstep(1.,5.,vJ)*(1.-smoothstep(5.5,9.,vJ)));body+=vec3(.02,.12,.11)*n;float fr=pow(1.-abs(dot(N,V)),3.);vec3 c=mix(body*lit*1.5,uZenith*.55,fr*.4)*lum;c=mix(c,vec3(.78,.86,.88)*(.5+.5*lit)*lum*(.75+.35*m),foam*.92);float a=(1.-smoothstep(7.4,10.,vJ))*.97;a*=smoothstep(1.,.93,abs(vU)+n*.05);gl_FragColor=vec4(c,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.castShadow = true; return m;
  }
  frame(s, w, l, T, dt) {
    const H = s.hav9, seen = new Set(); if (H?.length) for (const e of H) {
      if (e.k !== 'flood' && e.k !== 'wave') continue; seen.add(e); let m = this.m.get(e); if (!m) { m = e.k === 'flood' ? this.sheet() : this.wall(); this.v.scene.add(m); this.m.set(e, m); }
      if (e.k === 'flood') { m.visible = e.up > .02; const a = m.geometry.attributes.position; if (Math.abs((m.up9 ?? -1) - e.up) > .004) { m.up9 = e.up; for (let i = 0; i < a.count; i++) a.setY(i, level(e, e.x + a.getX(i) * e.r, e.z + a.getZ(i) * e.r)); a.needsUpdate = true; } m.scale.set(e.r, 1, e.r); m.position.set(e.x, 0, e.z); }
      else { const y = Math.max(0, w.y(clamp(e.fx || e.x, 1, N - 1), clamp(e.fz || e.z, 1, N - 1)) * .35); m.position.set(e.fx ?? e.x, y - .08, e.fz ?? e.z); m.rotation.y = e.a; m.scale.set(e.w, Math.max(.01, e.h), 1 + e.h * .3); if (hyp(m.position.x - l.x, m.position.z - l.z) < 60) { this.v.shake = Math.max(this.v.shake, .12); for (let n = 0; n < Math.min(10, dt * 500); n++) { const o = (Math.random() * 2 - 1) * e.w * .92, f = 1 - (o / e.w) ** 4, sx = Math.sin(e.a), cz = Math.cos(e.a), d = .6 + Math.random() * .7; this.v.spark(m.position.x + cz * o + sx * d, y + e.h * f * (.2 + Math.random() * .85), m.position.z - sx * o + cz * d, { vx: sx * 2.4, vz: cz * 2.4, vy: .5 + Math.random() * 1.4, g: -4, life: .5 + Math.random() * .5, color: Math.random() < .7 ? '#f4fbff' : '#a9d9e6', size: .9 + Math.random() }); } } }
    }
    for (const [e, m] of this.m) if (!seen.has(e)) { this.v.scene.remove(m); m.geometry.dispose(); if (e.k === 'wave') m.material.dispose(); this.m.delete(e); }
  }
}
