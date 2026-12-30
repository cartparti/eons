// The shape of somebody: how much of them is fat and how much is muscle, and the dozen small measures that make a face theirs.
// Both come from the parents. A body also remembers how it is used: hard work builds it, plenty softens it, hunger eats it away.
import { enc, dec, clamp } from './genes.js';
import { YEAR } from './config.js';
const r2 = v => Math.round(v * 100) / 100, hash = n => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
export const FACE = [['Face width', 'Narrow', 'Wide'], ['Chin', 'Short', 'Long'], ['Eye spacing', 'Close', 'Far apart'], ['Eye size', 'Small', 'Large'], ['Eye slant', 'Downturned', 'Upturned'], ['Brows', 'Thin', 'Bushy'], ['Mouth', 'Narrow', 'Wide'], ['Lips', 'Thin', 'Full'], ['Cheeks', 'Hollow', 'Round'], ['Nose width', 'Fine', 'Broad'], ['Nose length', 'Short', 'Long'], ['Marks', 'None', 'Freckled']];
export const BUILDS = [['Skinny', -.36, .08], ['Lean', -.12, .34], ['Regular', .1, .3], ['Muscular', .06, .84], ['Stout', .48, .4], ['Obese', .95, .22]];
// twelve letters, one for each measure
export function formOf(me, id = 0) { if (me.fm) return me.fm; let s = ''; const g = me.g || ''; for (let i = 0; i < FACE.length; i++) { const own = (hash(id * 1.31 + i * 7.7) + hash(id * 2.17 + i * 3.1)) / 2, k = g ? (dec(g[i % 13]) + dec(g[(i * 5 + 13) % 26])) / 2 : .5; s += enc(clamp(.5 + (own - .5) * 1.7 + (k - .5) * .5, 0, 1)); } return me.fm = s; }
export const mixForm = (a, b, R) => { let s = ''; for (let i = 0; i < FACE.length; i++) { const x = dec(a[i]), y = dec(b[i]), t = R(); s += enc(clamp((t < .3 ? x : t < .6 ? y : (x + y) / 2) + (R() + R() - 1) * .16, 0, 1)); } return s; };
// [fat -.4..1, muscle 0..1], and what they would be if life left them alone
export function bodyOf(p) {
  const m = p.me; if (m.bf === undefined) { const id = p.id || 1, a = hash(id * 1.9 + 5), b = hash(id * 3.7 + 9), w = (m.w || 1) - 1, s = m.ab ? m.ab[0] - .5 : 0; m.nb = [r2(clamp(-.02 + w * 1.5 + (a + hash(id * 5.3) - 1) * .62 + (a > .9 ? .35 : 0), -.38, .95)), r2(clamp(.36 + s * .8 + (b + hash(id * 7.1) - 1) * .5 + (m.sex ? -.08 : .06), .02, .95))]; m.bf = m.nb[0]; m.bm = m.nb[1]; } return [m.bf, m.bm];
}
export const buildOf = p => { const [f, u] = bodyOf(p); return f > .7 ? 'Obese' : f > .36 ? 'Stout' : u > .56 ? 'Muscular' : f < -.22 ? 'Skinny' : f < -.02 ? 'Lean' : 'Regular'; };
export const bmi = p => { const [f, u] = bodyOf(p); return 21.4 + (f > 0 ? f * 15 : f * 11) + (u - .3) * 10; };
// what the picture needs to know, in one number
export function bodyCode(p) { if (p.age < 5) return 0; const [f, u] = bodyOf(p), k = p.age < 16 ? (p.age - 4) / 12 : 1; return 64 * (1 + clamp(Math.round((f * k + .4) * 10), 0, 14)) + 1024 * clamp(Math.round((u * k + .3 * (1 - k)) * 15), 0, 15); }
// the face, packed four measures to a number
export function faceCode(me, id, out, o) { const f = formOf(me, id), v = i => clamp(Math.round(dec(f[i]) * 15), 0, 15); out[o] = v(0) + 16 * v(1) + 256 * v(2); out[o + 1] = v(3) + 16 * v(4) + 256 * v(5); out[o + 2] = v(6) + 16 * v(7) + 256 * v(8); out[o + 3] = v(9) + 16 * v(10) + 256 * v(11); }
export const BUILD_GLSL = 'float fi=mod(floor(aPose.w/64.),16.);if(fi>.5&&!cutL){float ft=(fi-5.)/10.,mu=floor(aPose.w/1024.)/15.-.3,fq=max(ft,0.),fn=min(ft,0.),by=position.y,bn=aBone.x,sx=sign(position.x);if(bn<1.5||bn>6.5&&bn<12.5&&by>.172){float be=exp(-pow((by-.212)/.052,2.)),ch=exp(-pow((by-.302)/.05,2.));rp.x*=1.+be*(fq*.72-max(mu,0.)*.1)+ch*(fq*.24+mu*.26)+fn*.34;rp.z*=1.+be*fq*.8+ch*(fq*.26+mu*.34)+fn*.42;rp.z+=step(0.,position.z)*(be*fq*.044+ch*max(mu,0.)*.008);}else if(bn<2.5){float jw=smoothstep(.412,.35,by)*step(.33,by);rp.x*=1.+jw*fq*.2+jw*fn*.12;rp.z+=jw*fq*.006*step(0.,position.z);}else if(bn<6.5){float k=1.+fq*.5+mu*.62*smoothstep(.2,.3,by)+mu*.25+fn*.42;rp.x=sx*(.1+fq*.02+mu*.018+fn*.014)+(rp.x-sx*.1)*k;rp.z*=k;}else if(bn<12.5){float k=1.+(fq*.46+mu*.34+fn*.34)*smoothstep(.02,.06,by);rp.x=sx*(.036+fq*.008)+(rp.x-sx*.036)*k;rp.z*=k;}else rp.x+=sx*(fq*.02+mu*.018+fn*.014);}';
export const FACE_GLSL = h => `if(position.y>.336&&abs(position.x)<.085){vec4 a4=mod(aForm,16.)/7.5-1.,b4=mod(floor(aForm/16.),16.)/7.5-1.,c4=floor(aForm/256.)/7.5-1.;float ax=abs(position.x),sg=sign(position.x),lo=smoothstep(${h}+.02,${h}-.045,position.y);rp.x*=1.+lo*(a4.x*.1+c4.z*.07*smoothstep(${h}-.066,${h}-.02,position.y));rp.y-=smoothstep(${h}-.03,${h}-.066,position.y)*b4.x*.011*step(position.z,.09);if(aPart>.5&&aPart<2.5){rp.x+=sg*c4.x*.0055;rp.y+=(ax-.029)*b4.y*.3;if(aPart>1.5){rp.x+=sg*(ax-.029)*a4.y*.34;rp.y+=(position.y-${h}-.006)*a4.y*.32;}else rp.y+=(position.y-${h}-.026)*c4.y*.75;}else if(aPart>2.5&&aPart<3.5){rp.x*=1.+a4.z*.3;rp.y+=sign(position.y-${h}+.037)*b4.z*.0018+(rp.y-${h}+.037)*.0;}else if(aPart<.5&&position.z>.0615&&ax<.0095&&abs(position.y-${h}+.011)<.0105){rp.x*=1.+a4.w*.4;rp.z+=(position.z-.06)*b4.w*.5;rp.y-=step(position.y,${h}-.011)*(.5+b4.w*.5)*.006;}if(aPart<.5&&c4.w>.35&&position.z>.055)vColor.xyz*=vec3(1.,.96,.93);}`;
export function shapely(Sim, Lives) {
  const L0 = Lives.prototype, S0 = Sim.prototype, old = { soul: L0.soul, second: S0.second, gait: S0.gait, strong: S0.strong };
  L0.soul = function (p, mom, dad) {
    const o = old.soul.call(this, p, mom, dad), R = this.R, m = p.me; m.fm = 0; m.bf = undefined; if (mom && dad) { m.fm = mixForm(formOf(mom.me, mom.id), formOf(dad.me, dad.id), R); bodyOf(mom); bodyOf(dad); bodyOf(p); const N = [0, 1].map(i => r2(clamp((mom.me.nb[i] + dad.me.nb[i]) / 2 * .8 + m.nb[i] * .2 + (R() + R() - 1) * .2, i ? .02 : -.38, .95))); m.nb = N; [m.bf, m.bm] = N; } else { formOf(m, p.id); bodyOf(p); } return o;
  };
  const HARD = new Set(['warrior', 'archer', 'smith', 'weaponsmith', 'mason', 'builder', 'miner', 'woodcutter', 'logger', 'farmer', 'farmhand']), SOFT = new Set(['banker', 'trader', 'baker', 'cook', 'priest', 'brewer', 'judge']);
  S0.second = function () {
    old.second.call(this); const P = this.people, n = Math.min(P.length, 1 + P.length / 40 | 0); for (let q = 0; q < n; q++) {
      const p = P[this.fm9 = ((this.fm9 || 0) + 1) % P.length], m = p.me; if (p.age < 5) continue; const [f, u] = bodyOf(p), dt = Math.min(YEAR, this.t - (m.bT || this.t)) / YEAR; m.bT = Math.round(this.t); if (!dt) continue; const full = m.full ?? .6, c = this.civ(p.civ), rich = c?.gov?.id === p.id || (m.gold || 0) > 60, hard = p.army || p.guard || HARD.has(m.craft) || m.sport9, soft = SOFT.has(m.craft) || rich;
      const F = clamp(m.nb[0] + (full < .25 ? -.6 : full < .45 ? -.18 : full > .8 ? .06 : 0) + (hard ? -.12 : 0) + (soft ? .14 : 0) + (p.age > 42 ? .1 : 0) - (p.age > 66 ? .2 : 0) - (p.sick ? .15 : 0) - (m.street ? .2 : 0), -.4, 1), M = clamp(m.nb[1] + (hard ? .26 : 0) - (soft ? .06 : 0) - Math.max(0, p.age - 45) * .012 - (full < .25 ? .25 : 0), 0, 1); m.bf = r2(f + clamp(F - f, -.3, .22) * Math.min(1, dt * 1.1)); m.bm = r2(u + clamp(M - u, -.2, .2) * Math.min(1, dt * 1.1));
      if (dt > .004 && m.bf === f && Math.abs(F - f) > .03) m.bf = r2(f + Math.sign(F - f) * (this.rand() < Math.abs(F - f) * dt * 90 ? .01 : 0)); if (dt > .004 && m.bm === u && Math.abs(M - u) > .03) m.bm = r2(u + Math.sign(M - u) * (this.rand() < Math.abs(M - u) * dt * 90 ? .01 : 0));
    }
  };
  // a heavy body is slow, a strong one hits harder
  S0.gait = function (p) { const g = old.gait.call(this, p); if (p.age < 14 || p.ride) return g; const [f, u] = bodyOf(p); return g * (f > .3 ? 1 - (f - .3) * .28 : 1) * (.98 + u * .05); };
  S0.strong = function (p) { return Math.max(0, old.strong.call(this, p) + (bodyOf(p)[1] - .35) * .3); };
}
