// Finishing: ambient occlusion, bloom, colour grade and vignette. Low quality skips all of it.
import * as THREE from '../vendor/three.module.min.js';
const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v;' + f, uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, { value: x }])), depthTest: false, depthWrite: false, toneMapped: false });
export class Post {
  constructor(r) {
    this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.quad); const px = new THREE.Vector2();
    this.bright = mat('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);c+=min(texture2D(t,v+o*px).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.);}', { t: null, px: px.clone() });
    this.down = mat('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v-px*vec2(1.,-1.)).rgb;gl_FragColor=vec4(c/8.,1.);}', { t: null, px: px.clone() });
    this.up = mat('uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(t,v+vec2(cos(a),sin(a))*px*1.6).rgb;}gl_FragColor=vec4(texture2D(b,v).rgb+c/8.*.85,1.);}', { t: null, b: null, px: px.clone() });
    this.ao = mat(`uniform highp sampler2D d;uniform mat4 pi,p;uniform vec2 px;uniform float rad;vec3 at(vec2 u){vec4 q=pi*vec4(u*2.-1.,texture2D(d,u).r*2.-1.,1.);return q.xyz/q.w;}
      void main(){vec3 P=at(v);if(texture2D(d,v).r>.99999){gl_FragColor=vec4(1.);return;}vec3 a=at(v+vec2(px.x,0.))-P,a2=P-at(v-vec2(px.x,0.)),b=at(v+vec2(0.,px.y))-P,b2=P-at(v-vec2(0.,px.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 n=normalize(cross(a,b));float R=rad*(1.+-P.z*.006),s=min(R*p[1][1]/-P.z*.5,.12);float h=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;
      for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,t=h+float(i)*2.4;vec2 u=v+vec2(cos(t)*px.x/px.y,sin(t))*s*k;vec3 q=at(u)-P;float l=length(q);o+=max(0.,dot(n,q)/(l+.0001)-.12)*smoothstep(R*1.6,R*.3,l);}gl_FragColor=vec4(clamp(1.-o/12.*2.6,0.,1.));}`, { d: null, pi: null, p: null, px: px.clone(), rad: 1.1 });
    this.out = mat(`uniform sampler2D t,b,a;uniform vec2 apx;uniform float useAo,night,expo,glow;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec3 c=texture2D(t,v).rgb;if(useAo>.5){float o=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)o+=texture2D(a,v+vec2(float(x),float(y))*apx*1.3).r;o/=9.;float l=dot(c,vec3(.33));c*=mix(vec3(o),mix(vec3(.55,.62,.8),vec3(1.),o),.35+.3*smoothstep(.4,1.2,l));}
      c+=texture2D(b,v).rgb*glow;c=aces(c*expo);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.98);c=mix(c,c*c*(3.-2.*c),.28);c+=mix(vec3(-.006,.0,.014)*smoothstep(0.,.045,l),vec3(.018,.007,-.016),smoothstep(.1,.8,l));vec2 q=v-.5;c*=1.-dot(q,q)*.55;c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { t: null, b: null, a: null, apx: px.clone(), useAo: 0, night: 0, expo: .92, glow: .16 });
  }
  size(w, h, q) {
    this.free(); this.on = q !== 'low'; if (!this.on) return; this.useAo = q === 'high'; const rt = (a, b, o) => new THREE.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o }); this.main = rt(w, h, { depthBuffer: true, samples: q === 'high' && this.r.getPixelRatio() < 1.75 ? 4 : 2 }); if (this.useAo) { this.main.depthTexture = new THREE.DepthTexture(w | 0, h | 0, THREE.UnsignedIntType); this.aoT = rt(w / 2, h / 2, { type: THREE.UnsignedByteType }); }
    // a phone pays for every change of canvas, so it starts the glow at a quarter of the size and needs fewer steps
    const lite = q !== 'high', S = lite ? 4 : 5; this.out.uniforms.glow.value = lite ? .19 : .16; this.mip = []; this.lift = []; for (let k = 0; k < S; k++) { const d = (lite ? 4 : 2) << k; this.mip.push(rt(w / d, h / d)); if (k < S - 1) this.lift.push(rt(w / d, h / d)); }
  }
  free() { this.main?.depthTexture?.dispose(); for (const t of [this.main, this.aoT, ...(this.mip || []), ...(this.lift || [])]) t?.dispose(); this.main = this.aoT = null; }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  render(scene, cam) {
    const r = this.r; if (!this.on) { r.setRenderTarget(null); r.render(scene, cam); return; } r.setRenderTarget(this.main); r.render(scene, cam); const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    if (this.useAo) { const u = this.ao.uniforms; u.d.value = this.main.depthTexture; u.pi.value = cam.projectionMatrixInverse; u.p.value = cam.projectionMatrix; u.px.value.set(1 / this.aoT.width, 1 / this.aoT.height); this.pass(this.ao, this.aoT); }
    let s = this.main; this.mip.forEach((t, k) => { const m = k ? this.down : this.bright; m.uniforms.t.value = s.texture; m.uniforms.px.value.set(1 / s.width, 1 / s.height); this.pass(m, t); s = t; }); for (let k = this.lift.length - 1; k >= 0; k--) { const u = this.up.uniforms; u.t.value = s.texture; u.b.value = this.mip[k].texture; u.px.value.set(1 / s.width, 1 / s.height); this.pass(this.up, this.lift[k]); s = this.lift[k]; }
    const u = this.out.uniforms; u.t.value = this.main.texture; u.b.value = s.texture; u.useAo.value = this.useAo ? 1 : 0; if (this.useAo) { u.a.value = this.aoT.texture; u.apx.value.set(1 / this.aoT.width, 1 / this.aoT.height); } this.pass(this.out, null); r.shadowMap.autoUpdate = auto;
  }
}
