// The look of the world: shared light, haze, cloud shadows, and the shaders for ground, leaves, water, sky and clouds.
import * as THREE from '../vendor/three.module.min.js';
import { N } from './config.js';
import { V } from './world.js';
import { surfaceTexture, surfaceScale, surfaceBump, surfaceId, SURFACES } from './textures.js';
const v3 = (...a) => new THREE.Vector3(...a), col = c => new THREE.Color(c);
// one tiling noise picture feeds every material: r,g are slopes, b is soft noise, a is fine noise
function noiseTexture() {
  const S = 256, layer = (cell, seed) => { const g = S / cell, h = (x, y) => { let n = Math.imul((x % g + g) % g, 374761393) + Math.imul((y % g + g) % g, 668265263) + seed * 14426; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }, o = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = Math.floor(x / cell), j = Math.floor(y / cell); let u = x / cell - i, w = y / cell - j; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); o[y * S + x] = (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - w) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * w; } return o; };
  const mix = (cells, seed) => { const o = new Float32Array(S * S); let t = 0, m = 1; cells.forEach((c, k) => { const l = layer(c, seed + k); for (let i = 0; i < o.length; i++) o[i] += l[i] * m; t += m; m *= .55; }); return o.map(v => v / t); }, soft = mix([64, 32, 16, 8], 1), fine = mix([16, 8, 4, 2], 20), d = new Uint8Array(S * S * 4), q = v => Math.max(0, Math.min(255, v * 255));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = y * S + x, r = y * S + (x + 1) % S, b = ((y + 1) % S) * S + x; d[k * 4] = q(.5 + (fine[k] - fine[r]) * 3.2); d[k * 4 + 1] = q(.5 + (fine[k] - fine[b]) * 3.2); d[k * 4 + 2] = q((soft[k] - .5) * 1.7 + .5); d[k * 4 + 3] = q((fine[k] - .5) * 1.6 + .5); }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const hData = new Uint16Array(V * V), hTex = new THREE.DataTexture(hData, V, V, THREE.RedFormat, THREE.HalfFloatType); hTex.magFilter = hTex.minFilter = THREE.LinearFilter;
export function groundPoint(a, v) { hData[a] = THREE.DataUtils.toHalfFloat(v); hTex.needsUpdate = true; }
export function groundPatch(h, x, z, r) { const W = Math.round(Math.sqrt(hData.length)), i1 = Math.min(W - 1, Math.ceil(x + r)); for (let j = Math.max(0, Math.floor(z - r)); j <= Math.min(W - 1, Math.ceil(z + r)); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= i1; i++) hData[j * W + i] = THREE.DataUtils.toHalfFloat(h[j * W + i]); hTex.needsUpdate = true; }
export function groundTexture(h) { for (let k = 0; k < hData.length; k++) hData[k] = THREE.DataUtils.toHalfFloat(h[k]); hTex.needsUpdate = true; }

// lying snow and wet ground, one texel to five tiles
export const packData = new Uint8Array(64 * 64 * 4); const pack = new THREE.DataTexture(packData, 64, 64); pack.minFilter = pack.magFilter = THREE.LinearFilter; pack.needsUpdate = true;
// the color each people's land takes on when seen from high above
export const fieldData = new Uint8Array(N * N * 4), fieldTexture = new THREE.DataTexture(fieldData, N, N); fieldTexture.minFilter = fieldTexture.magFilter = THREE.LinearFilter; fieldTexture.needsUpdate = true;
export const U = { uFieldT: { value: fieldTexture }, uField: { value: 0 }, uTex: { value: 1 }, uSurf: { value: surfaceTexture() }, uTS: { value: surfaceScale }, uTB: { value: surfaceBump }, uT: { value: 0 }, uTilt: { value: 0 }, uSea: { value: .3 }, uMist: { value: 0 }, uMistC: { value: col('#cfd6d8') }, uPack: { value: pack }, uNoise: { value: noiseTexture() }, uGround: { value: hTex }, uSun: { value: v3(0, 1, 0) }, uSunCol: { value: col('#fff') }, uZenith: { value: col('#3f8fd0') }, uHorizon: { value: col('#cfe6ea') }, uFogA: { value: 100 }, uFogB: { value: 400 }, uCloud: { value: .55 }, uCloudOff: { value: new THREE.Vector2() }, uNight: { value: 0 }, uFade: { value: 1 }, uGloom: { value: 0 }, uNear: { value: 0 } };
const COMMON = `uniform float uMist;uniform vec3 uMistC;uniform float uT,uFogA,uFogB,uCloud,uNight,uGloom;uniform sampler2D uNoise;uniform vec3 uSun,uSunCol,uZenith,uHorizon;uniform vec2 uCloudOff;
float cloudShade(vec3 p){vec2 q=(p.xz+uSun.xz/max(uSun.y,.3)*(24.-p.y))*.0052+uCloudOff;float n=texture2D(uNoise,q).b*.7+texture2D(uNoise,q*2.7+.3).b*.3;return 1.-uCloud*smoothstep(.5,.68,n);}
vec3 skyColor(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHorizon,uZenith,pow(h,.55));float s=max(dot(d,uSun),0.);return c+uSunCol*(pow(s,6.)*.07+pow(s,48.)*.12);}
vec3 haze(vec3 c,vec3 p){vec3 d=p-cameraPosition;float l=length(d);d/=l;float f=smoothstep(uFogA,uFogB,l);f=f*f*.92;f=max(f,(1.-exp(-max(0.,l-uFogA*.3)*.0022*exp(-max(p.y,0.)*.09)))*.75);c=mix(c,skyColor(normalize(vec3(d.x,max(d.y,.02),d.z))),clamp(f,0.,1.));return mix(c,uMistC,1.-exp(-l*uMist));}`;

// the year on the graphics chip. pack.a: the season's temperature, pack.b: how far north
const YEARLY = `uniform float uTilt,uSea;
float degOf(vec4 pk){return pk.a*70.-35.;}float norOf(vec4 pk){return pk.b*1.7-.5;}
// x: how much of the leaves is still there, y: how far they have turned, z: blossom
vec3 leafy(float t,float r){float hot=smoothstep(.62,.7,t);float a=uSea+r*.07-.035+clamp(.5-t,-.1,.4)*.16;float turn=smoothstep(.49,.6,a),gone=smoothstep(.68,.78,a),bud=smoothstep(.0,.1,uSea-max(0.,.5-t)*.12-r*.04);float L=uSea<.4?bud:1.-gone;return vec3(mix(L,1.,hot),(uSea<.4?0.:turn)*(1.-hot),(uSea<.4?smoothstep(.03,.07,uSea)*smoothstep(.21,.15,uSea):0.)*(1.-hot));}
vec3 turned(float r){return r<.34?vec3(.6,.3,.018):r<.6?vec3(.56,.13,.014):r<.8?vec3(.34,.035,.016):vec3(.25,.11,.025);}
// what the seasons do to grass
vec3 grassy(vec3 g,float t){float hot=smoothstep(.62,.7,t),c=1.-hot,l=dot(g,vec3(.35,.55,.1));float n=smoothstep(.1,.35,t);float au=smoothstep(.52,.66,uSea)*smoothstep(1.02,.8,uSea),wi=max(smoothstep(.72,.84,uSea),smoothstep(.08,.0,uSea)),sp=smoothstep(.02,.12,uSea)*smoothstep(.36,.2,uSea);
g=mix(g,vec3(l*1.5,l*1.04,l*.42),c*au*.6*n);g=mix(g,vec3(l*1.12,l*.98,l*.68),c*wi*.75);g=mix(g,g*vec3(.86,1.2,.7),c*sp*.8);float dry=(.5-.5*cos((uSea-.9)*6.2832));g=mix(g,vec3(l*1.42,l*1.1,l*.44),hot*(1.-dry)*.5);return g;}`;

const NS = SURFACES.length, SURF = `varying vec3 vOP;varying vec3 vON;varying float vSurf;uniform sampler2DArray uSurf;uniform float uTex,uTS[${NS}],uTB[${NS}];float sfH=0.,sfB=0.;int sfI=-1;`;
// painted surface, laid on from three sides so it never stretches, then used again as relief
const PAINT = `{float ds=length(vWP-cameraPosition);if(uTex>.5&&vSurf>.5&&ds<150.){sfI=int(vSurf+.5)-1;vec3 w=pow(abs(normalize(vON)),vec3(5.));w/=w.x+w.y+w.z;vec3 q=vOP*uTS[sfI];float L=float(sfI);vec3 t=texture(uSurf,vec3(q.zy,L)).rgb*w.x+texture(uSurf,vec3(q.xz,L)).rgb*w.y+texture(uSurf,vec3(q.xy,L)).rgb*w.z;float k=1.-smoothstep(90.,150.,ds);diffuseColor.rgb*=mix(vec3(1.),t.g*2.*mix(vec3(.93,1.,1.08),vec3(1.08,1.,.9),t.b),k);sfH=t.r;sfB=k*uTB[sfI]*.03/uTS[sfI];}}`;
const RELIEF = `if(sfB>0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec3 g=sign(det)*(dFdx(sfH)*r1+dFdy(sfH)*r2)*sfB;vec3 rn=abs(det)*normal-g;float rl=dot(rn,rn);if(rl>1e-30&&rl<1e30)normal=rn/sqrt(rl);}`;
// Adds the shared light to a standard material. kind: ground, leaf, thing
export function enhance(m, kind = 'thing', more) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); const F = (a, b) => { s.fragmentShader = s.fragmentShader.replace(a, b); }, X = (a, b) => { s.vertexShader = s.vertexShader.replace(a, b); };
    X('#include <common>', `#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform float uT;${kind === 'ground' ? 'attribute vec2 aLand;varying vec2 vLand;' : 'attribute float aSurf;varying float vSurf;varying vec3 vOP;varying vec3 vON;'}`);
    X('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 wn=objectNormal;\n#ifdef USE_INSTANCING\nwn=mat3(instanceMatrix)*wn;\n#endif\nvWN=normalize(wn);');
    if (kind === 'leaf') X('#include <common>', '#include <common>\nvarying float vTr,vNo;uniform sampler2D uPack;'); const sway = kind === 'leaf' ? `{vec2 o=instanceMatrix[3].xz;float b=position.y*position.y*.02;transformed.x+=(sin(uT*1.3+o.x*.35+o.y*.2)+sin(uT*2.9+o.x*1.7)*.35)*b;transformed.z+=sin(uT*1.1+o.y*.4)*b;}` : '';
    X('#include <begin_vertex>', `#include <begin_vertex>\n${kind === 'leaf' ? 'vTr=fract(sin(dot(floor(instanceMatrix[3].xz*8.),vec2(12.9898,78.233)))*43758.5453);vNo=textureLod(uPack,instanceMatrix[3].xz/' + N + '.,0.).b*1.7-.5;' : ''}${sway}${kind === 'ground' ? 'vLand=aLand;' : 'vSurf=aSurf;vOP=position;vON=normal;'}`);
    X('#include <project_vertex>', '#include <project_vertex>\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWP=(modelMatrix*wpp).xyz;');
    F('#include <common>', `#include <common>\nvarying vec3 vWP;varying vec3 vWN;${COMMON}\n${YEARLY}\n${kind === 'ground' ? 'varying vec2 vLand;float gRock,gSnow;vec3 gN;uniform sampler2DArray uSurf;uniform float uTex;uniform sampler2D uPack;float gWet;uniform sampler2D uFieldT;uniform float uField;' : 'vec4 lfN;' + SURF}`);
    if (kind === 'ground') {
      F('#include <color_fragment>', `#include <color_fragment>
        {vec3 wn=normalize(vWN);vec4 a=texture2D(uNoise,vWP.xz*.031),b=texture2D(uNoise,vWP.xz*.17),c=texture2D(uNoise,vWP.xz*.73);float st=1.-wn.y;
        float near=1.-smoothstep(40.,150.,length(vWP-cameraPosition));
        float grain=mix(b.a,c.a,.5*near);vec3 g=diffuseColor.rgb;g*=.74+.3*b.b+.24*grain;g=mix(g,g*vec3(1.12,1.02,.8),smoothstep(.5,.85,a.b)*.5);g=mix(g,g*vec3(.74,.9,.8),smoothstep(.48,.15,a.b)*.5);
        vec3 side=abs(wn);side/=side.x+side.z+.001;vec2 u1=vec2(vWP.z*.11,vWP.y*.2),u2=vec2(vWP.x*.11,vWP.y*.2);vec4 r=texture2D(uNoise,u1)*side.x+texture2D(uNoise,u2)*side.z,r2=texture2D(uNoise,u1*4.3)*side.x+texture2D(uNoise,u2*4.3)*side.z;
        float band=texture2D(uNoise,vec2(vWP.y*.085+a.b*.12,.37)).b;vec3 rock=mix(vec3(.29,.265,.25),vec3(.58,.53,.47),band*.65+r.b*.4);rock=mix(rock,rock*vec3(1.25,.92,.7),vLand.y*.8);rock*=.6+.45*r2.a+.3*r.a;
        gRock=smoothstep(.2,.36,st+(b.b-.5)*.22+(r.a-.5)*.1);g=mix(g,rock,gRock);
        float dune=vLand.y*(1.-gRock);g*=1.+dune*(sin(dot(vWP.xz,vec2(2.1,1.3))+a.b*16.+b.b*3.)*.045)*near;
        vec4 pk=texture2D(uPack,vWP.xz/${N}.);gWet=pk.g*(1.-smoothstep(.2,.5,st));g*=1.-gWet*.34;float tn=.02-vLand.x,dg=-10.+44.*min(tn,.88)+uTilt*clamp(18.5-15.5*tn,2.2,18.5);gSnow=step(-.985,vLand.x)*smoothstep(.0,.1,-dg/44.+pk.r*mix(.62,.3,smoothstep(3.,14.,dg))+(b.b-.5)*.16-smoothstep(.3,.55,st)*.22);{float veg=(1.-gRock)*(1.-smoothstep(.4,.8,vLand.y))*step(-.985,vLand.x);g=mix(g,grassy(g,tn),veg);}g=mix(g,vec3(.86,.9,.95)*(.93+.1*c.b),gSnow);
        if(uTex>.5&&near>.02){vec3 tg=texture(uSurf,vec3(vWP.xz*.7,${surfaceId.grass - 1}.)).rgb,tr=texture(uSurf,vec3(vec2(vWP.x+vWP.z,vWP.y*1.4)*.28,${surfaceId.rock - 1}.)).rgb;float gk=near*(1.-gSnow)*(1.-gRock)*(1.-vLand.y)*(1.-smoothstep(12.,60.,length(vWP-cameraPosition))*.6);g*=mix(1.,tg.g*2.05,gk*.6);g*=mix(1.,tr.g*2.,near*gRock*(1.-gSnow)*.8);}diffuseColor.rgb=g;gN=vec3((b.rg-.5)*.35+(c.rg-.5)*.75*near,0.)*(1.-gSnow*.65);gN.xy=mix(gN.xy,(r2.rg-.5)*1.7+(r.rg-.5)*1.3,gRock*(1.-gSnow*.4));gN.x+=dune*cos(dot(vWP.xz,vec2(2.1,1.3))+a.b*16.+b.b*3.)*.12*near;}`);
      F('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(gN.x,0.,gN.y,0.)).xyz);'); F('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.42,gWet*(.6+.4*smoothstep(.45,.6,texture2D(uNoise,vWP.xz*.09).b))),.55,gSnow);');
    }
    if (kind !== 'ground') { F('#include <color_fragment>', '#include <color_fragment>\n' + PAINT); F('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + RELIEF); F('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nif(sfI==${surfaceId.metal - 1})roughnessFactor=.34;if(sfI==${surfaceId.ice - 1})roughnessFactor=.4;`); }
    if (kind === 'leaf' || kind === 'thing' && !more) { s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uPack;'); F('#include <color_fragment>', `#include <color_fragment>
{vec4 pa=texture2D(uPack,vWP.xz/${N}.);float pk=max(pa.r,smoothstep(0.,-7.,degOf(pa))*.4),up=normalize(vWN).y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.95),smoothstep(0.,.35,pk)*smoothstep(${kind === 'leaf' ? '.25,.75' : '.45,.62'},up+(texture2D(uNoise,vWP.xz*.4).b-.5)*.5)*.92);}`); }
    if (kind === 'leaf') { s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNear;varying float vTr,vNo;float isL;vec3 lf;'); F('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nisL=step(abs(vSurf-${surfaceId.leaf}.),.4);lf=leafy(vNo,vTr);{float h=fract(sin(dot(floor(vOP*26.),vec3(12.9898,78.233,37.719)))*43758.5453);\n#ifdef FARLEAF\nif(isL>.5&&h>max(lf.x*1.02,.34))discard;\n#else\nif(isL>.5&&h>lf.x*1.02)discard;\n#endif\n}{float q=length(cameraPosition-vWP);if(q<uNear&&vOP.y>.45&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>smoothstep(.62,1.,q/uNear))discard;}`); F('#include <color_fragment>', '#include <color_fragment>\nlfN=texture2D(uNoise,vWP.xz*.55+vWP.y*.31);diffuseColor.rgb=mix(diffuseColor.rgb,turned(vTr),isL*lf.y*.88);if(vTr>.86)diffuseColor.rgb=mix(diffuseColor.rgb,vTr>.93?vec3(.9,.86,.84):vec3(.85,.42,.52),isL*lf.z*.85);if(vSurf<.5)diffuseColor.rgb=mix(diffuseColor.rgb,grassy(diffuseColor.rgb,vNo),step(diffuseColor.r*.8,diffuseColor.g)*step(diffuseColor.b*1.05,diffuseColor.g));{float g=lfN.a*.6+lfN.b*.4;diffuseColor.rgb*=.66+.68*g;}\n#ifdef FARLEAF\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.095,.07),isL*(1.-smoothstep(.0,.5,lf.x)));\n#endif\n'); F('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(lfN.rg-.5,0.)*1.5);'); }
    const lights = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );directLight.color*=cShade;');
    F('#include <lights_fragment_begin>', 'float cShade=cloudShade(vWP);\n' + lights);
    // light through leaves, and a soft sky-coloured edge that lifts shapes off the ground
    F('#include <opaque_fragment>', `{vec3 vd=normalize(cameraPosition-vWP);float rim=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=diffuseColor.rgb*uHorizon*rim*${kind === 'ground' ? '.12' : '.5'};${kind === 'leaf' ? 'outgoingLight+=diffuseColor.rgb*vec3(1.1,1.15,.45)*uSunCol*pow(max(dot(vd,-uSun)*.5+.5,0.),4.)*.55*cShade;' : ''}if(!(dot(outgoingLight,outgoingLight)<1e8))outgoingLight=diffuseColor.rgb*.5;${kind === 'ground' ? 'if(uField>.01){vec4 fl=texture2D(uFieldT,vWP.xz/' + N + '.)*uField;float lm=dot(outgoingLight,vec3(.3,.6,.1));outgoingLight=outgoingLight*(1.-fl.a)+fl.rgb*(.42+.6*min(lm*1.6,1.));}' : ''}}\n#include <opaque_fragment>`);
    F('#include <fog_fragment>', 'gl_FragColor.rgb=haze(gl_FragColor.rgb,vWP);'); F('#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>', '#include <fog_fragment>\n#include <tonemapping_fragment>\n#include <colorspace_fragment>');
    s.fragmentShader = s.fragmentShader.replace(/(#include <tonemapping_fragment>\s*#include <colorspace_fragment>\s*)(gl_FragColor\.rgb=haze\(gl_FragColor\.rgb,vWP\);)/, '$2\n$1'); more?.(s);
  };
  m.customProgramCacheKey = () => kind + (more ? more.toString() : ''); return m;
}
// the shadows of trees thin out with their leaves
export function leafShadow() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSurf;varying float vSurf,vTr,vNo;varying vec3 vOP;uniform sampler2D uPack;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf=aSurf;vOP=position;vTr=fract(sin(dot(floor(instanceMatrix[3].xz*8.),vec2(12.9898,78.233)))*43758.5453);vNo=textureLod(uPack,instanceMatrix[3].xz/' + N + '.,0.).b*1.7-.5;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vSurf,vTr,vNo;varying vec3 vOP;${YEARLY}`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif(abs(vSurf-${surfaceId.leaf}.)<.4&&fract(sin(dot(floor(vOP*26.),vec3(12.9898,78.233,37.719)))*43758.5453)>leafy(vNo,vTr).x*1.02)discard;`);
  }; m.customProgramCacheKey = () => 'leafshadow'; return m;
}
export const farLeaf = s => { s.fragmentShader = '#define FARLEAF\n' + s.fragmentShader; };
const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export function water(river) {
  return new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: !river, polygonOffset: river, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    vertexShader: `varying vec3 vWP;varying vec3 vF;${river ? 'attribute vec3 aFlow;' : ''}void main(){vF=${river ? 'aFlow' : 'vec3(0.)'};vec4 p=modelMatrix*vec4(position,1.);vWP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 vWP;varying vec3 vF;uniform sampler2D uGround,uPack;${COMMON}
    ${YEARLY}
    void main(){vec2 p=vWP.xz;vec2 gu=(p+.5)/${V}.;float g=(p.x<0.||p.y<0.||p.x>${N}.||p.y>${N}.)?-7.:texture2D(uGround,gu).r;float dep=max(0.,vWP.y-g);vec3 V=cameraPosition-vWP;float dist=length(V);V/=dist;float far=smoothstep(30.,260.,dist);
      ${river ? `float fl=clamp(length(vF.xy),0.,1.);vec2 fd=fl>.05?vF.xy/max(fl,.01):vec2(0.);float ph=fract(uT*.22),ph2=fract(uT*.22+.5),w=abs(ph*2.-1.);vec2 sp=fd*(1.6+vF.z*4.);vec4 a=texture2D(uNoise,p*.23-sp*ph),b=texture2D(uNoise,p*.23+.37-sp*ph2);vec4 n=mix(a,b,w);vec2 rp=(n.rg-.5)*(.5+vF.z)+(texture2D(uNoise,p*.09+uT*.012).rg-.5)*.4;`
      : `vec4 n=texture2D(uNoise,p*.07+vec2(uT*.011,uT*.007)),b=texture2D(uNoise,p*.19-vec2(uT*.017,-uT*.013)),big=texture2D(uNoise,p*.013+uT*.0021);vec2 rp=((n.rg-.5)*.7+(b.rg-.5)*.55)*(1.-far*.55)+(big.rg-.5)*.35;`}
      vec3 Nn=normalize(vec3(rp.x,1.15,rp.y));float fr=.025+.975*pow(1.-max(dot(Nn,V),0.),5.);float sh=cloudShade(vWP);vec3 R=reflect(-V,Nn);R.y=abs(R.y);
      ${river ? 'float salt=smoothstep(.55,.03,vWP.y);' : ''}vec3 shallow=${river ? 'mix(vec3(.2,.5,.47),vec3(.12,.56,.55),salt)' : 'vec3(.12,.56,.55)'},deep=${river ? 'mix(vec3(.025,.17,.21),vec3(.008,.115,.2),salt)' : 'vec3(.008,.115,.2)'};float k=1.-exp(-dep*${river ? 'mix(1.5,.62,salt)' : '.62'});float lum=dot(uSunCol,vec3(.3))*max(uSun.y,.15)*.55*mix(.55,1.,sh)+.16*(1.-uNight)+.03;
      vec3 body=mix(shallow,deep,k)*lum*1.35;vec3 sky=skyColor(R)*mix(.7,1.,sh);vec3 c=mix(body,sky,fr);
      float gl=pow(max(dot(R,uSun),0.),${river ? '180.' : '240.'})*(1.-uGloom);c+=uSunCol*gl*mix(3.,.5,far)*sh;
      float alpha=clamp(max(k*1.15+.12,fr),0.,.97);
      ${river ? 'float foam=smoothstep(.6,.85,n.a+vF.z*.55)*fl*(.14+vF.z*1.1)+smoothstep(.14,.02,dep)*.3*smoothstep(.35,.7,n.b);foam*=1.-salt*.8;' : `float wv=sin(dep*7.5+uT*1.15+n.b*5.+big.b*9.)*.5+.5;float foam=smoothstep(.95,.1,dep)*smoothstep(.62,.95,wv*.75+b.a*.42)+smoothstep(.2,.0,dep)*.65;foam*=1.-far*.35;foam+=smoothstep(.79,.9,n.b*.5+b.a*.5)*.18*(1.-far)*smoothstep(.5,3.,dep);`}
      foam=clamp(foam,0.,.92);c=mix(c,vec3(.95,.98,1.)*(lum*1.5+.05),foam);alpha=max(alpha,foam*.95);{vec4 pk=texture2D(uPack,clamp(p,0.,${N}.)/${N}.);float dg=degOf(pk)${river ? '-salt*-6.+fl*5.' : '+5.+smoothstep(.8,4.,dep)*9.'};float cold=smoothstep(1.,-9.,dg);if(cold>.01&&p.x>0.&&p.y>0.&&p.x<${N}.&&p.y<${N}.){vec4 q=texture2D(uNoise,p*.045),q2=texture2D(uNoise,p*.21+.4);float ice=smoothstep(1.-cold*.86,1.-cold*.86+.1,q.b*.72+q2.b*.28+smoothstep(.5,.0,dep)*.3);float crack=smoothstep(.0,.035,abs(q2.a-.5));ice*=mix(.55,1.,crack);c=mix(c,vec3(.68,.8,.88)*(lum*1.5+.05)*(.86+.2*q2.b),ice);alpha=max(alpha,ice*.94);}}alpha*=smoothstep(0.,.05,dep);gl_FragColor=vec4(haze(c,vWP),alpha);${END}}` });
}
export function skyDome() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',
    fragmentShader: `varying vec3 vD;${COMMON}void main(){vec3 d=normalize(vD);vec3 c=skyColor(d);float s=dot(d,uSun);c+=uSunCol*smoothstep(.9994,.9998,s)*8.*(1.-uGloom);if(d.y>.01){vec2 q=d.xz/(d.y+.18);float n=texture2D(uNoise,q*.05+uCloudOff).b*.6+texture2D(uNoise,q*.14+uCloudOff*1.6).a*.4;float cl=smoothstep(.5,.78,n+uGloom*.3)*smoothstep(.01,.2,d.y);c=mix(c,mix(uHorizon,uSunCol*.34+uHorizon*.55,n),cl*.75);float st=step(.988,texture2D(uNoise,q*1.9).a)*uNight*smoothstep(.05,.4,d.y)*(1.-cl);c+=st*.9;}gl_FragColor=vec4(c,1.);${END}}` })); m.frustumCulled = false; m.renderOrder = -10; return m;
}
// soft puffs that always face you, lit from the sun's side
// for materials with their own shader: only the distance haze and the weather's mist
export function veil(m) {
  const old = m.onBeforeCompile; m.onBeforeCompile = function (s, r) {
    old?.call(this, s, r); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vVW;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 vvp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nvvp=instanceMatrix*vvp;\n#endif\nvVW=(modelMatrix*vvp).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vVW;${COMMON}`).replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=haze(gl_FragColor.rgb,vVW);\n#include <tonemapping_fragment>');
  }; const key = m.customProgramCacheKey?.bind(m); m.customProgramCacheKey = () => 'veil' + old + (key ? key() : ''); return m;
}
export function cloudMesh(n) {
  const q = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(2, 2); q.index = p.index; q.setAttribute('position', p.attributes.position); q.setAttribute('aPos', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); q.setAttribute('aTint', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); q.instanceCount = 0;
  const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aPos,aTint;varying vec2 vU;varying vec4 vC;varying vec3 vWP;varying vec3 vL;uniform vec3 uSun;void main(){vU=position.xy;vC=aTint;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vWP=aPos.xyz+(r*position.x*1.35+u*position.y)*aPos.w;vL=(viewMatrix*vec4(uSun,0.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);}`,
    fragmentShader: `varying vec2 vU;varying vec4 vC;varying vec3 vWP;varying vec3 vL;uniform float uFade;${COMMON}void main(){float r=length(vU);if(r>1.)discard;vec2 q=vU*.17+vC.a*vec2(3.7,9.1)+uT*.002;float n=texture2D(uNoise,q).b*.65+texture2D(uNoise,q*2.6).a*.35;float a=smoothstep(.12,.62,(1.-r)*1.25*(.35+n*1.15));vec3 nn=normalize(vec3(vU+(n-.5)*.7,sqrt(max(0.,1.-r*r))+.15));float l=clamp(dot(nn,normalize(vL))*.6+.45,0.,1.);vec3 c=vC.rgb*(mix(uZenith*.35+uHorizon*.35,uHorizon*.55+uSunCol*.3,l));a*=.62*uFade*smoothstep(4.,34.,length(vWP-cameraPosition));gl_FragColor=vec4(haze(c,vWP),a);${END}}` })); m.frustumCulled = false; m.renderOrder = 4; return m;
}
