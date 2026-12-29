// What marks people out at a glance: rank and medals, the watch, doctors in masks, hoods, cups, crutches and carved limbs, horses to ride, and flags with their own signs.
import * as THREE from '../vendor/three.module.min.js';
import { merge, cone, cyl, box, ball, smoothBall, block } from './shapes.js';
import { statue } from './grand.js';
import { FIRES } from './health.js';
import { along } from './birth.js';
import { attire } from './looks.js';
import { klass } from './pack.js';
const W = '#ffffff', GOLD = '#e8bd52@metal', IRON = '#4a4e54@metal', WOOD = '#7a5233@bark', DARK = '#17171a', N0 = 180;
const TREK = ['pack', 'bindle', 'headpot', 'pack', 'drag', 'sack'];
const HEAD = .405, TOP = .474;
const G = {
  cape: ['chest', () => { const g = block(.17, .25, .016, .006, .78, 1); g.rotateX(.13); return [[g, W + '@weave', 0, .19, -.078], [block(.16, .026, .1, .01), W + '@weave', 0, .322, -.012], [block(.02, .02, .012, .004), GOLD, 0, .318, .046]]; }],
  plume: ['head', () => [-2, -1, 0, 1, 2].map(k => [block(.026, .085 - Math.abs(k) * .01, .028, .008), W + '@fur', 0, TOP + .045 - Math.abs(k) * .008, k * .028 - .012])],
  epaulet: ['chest', () => [-1, 1].flatMap(s => [[block(.056, .022, .066, .008), GOLD, s * .096, .336, 0], [box(.05, .02, .004), GOLD, s * .1, .32, .035]])],
  medal: ['chest', () => [0, 1, 2].flatMap(k => [[box(.012, .018, .005), ['#c2362f', '#2f5fa8', '#e9e4d8'][k], .02 + k * .017, .3, .05], [cyl(.0085, .0085, .005, 8).rotateX(1.5708), GOLD, .02 + k * .017, .284, .052]])],
  sash: ['chest', () => { const g = block(.03, .22, .104, .006); g.rotateZ(.62); return [[g, W + '@weave', 0, .26, 0]]; }],
  bicorne: ['head', () => [[block(.25, .05, .1, .02), W, 0, TOP + .012, 0], [block(.15, .05, .1, .02), W, 0, TOP + .05, 0], [block(.024, .06, .012, .004), GOLD, 0, TOP + .045, .054]]],
  peaked: ['head', () => [[block(.205, .04, .2, .016), W, 0, TOP + .05, -.004], [block(.178, .05, .178, .012), W, 0, TOP + .014, 0], [block(.15, .01, .06, .003), DARK, 0, TOP - .004, .1], [block(.026, .028, .008, .003), GOLD, 0, TOP + .035, .1]]],
  tallhat: ['head', () => [[block(.176, .1, .176, .036), W, 0, TOP + .045, 0], [block(.205, .012, .215, .004), W, 0, TOP - .004, .006], [block(.03, .034, .008, .003), GOLD, 0, TOP + .04, .09]]],
  hood: ['head', () => [[block(.152, .15, .15, .02), W + '@weave', 0, HEAD + .012, -.004], [cone(.07, .09, 4).rotateY(.785), W + '@weave', 0, TOP + .05, -.01], ...[-1, 1].map(s => [box(.022, .012, .004), '#e8e2d4', s * .028, HEAD + .016, .073])]],
  beak: ['head', () => [[block(.13, .11, .02, .008), '#d9ccb0@hide', 0, HEAD, .068], [cone(.026, .11, 6).rotateX(1.75), '#d9ccb0@hide', 0, HEAD - .014, .125], ...[-1, 1].map(s => [cyl(.018, .018, .01, 10).rotateX(1.5708), '#4a6a72', s * .032, HEAD + .018, .081]), [block(.23, .012, .23, .004), DARK, 0, TOP, 0], [block(.13, .06, .13, .02), DARK, 0, TOP + .03, 0]]],
  mask: ['head', () => [[block(.118, .055, .02, .008), W, 0, HEAD - .028, .066]]],
  crossband: ['body', () => [[block(.054, .036, .058, .006), W, .1, .29, 0, 0, 1, 1, 1, 2], [box(.024, .008, .062), '#c2362f', .1, .29, .001, 0, 1, 1, 1, 2]]],
  bandage: ['head', () => [[block(.142, .034, .142, .01), '#efe8da@weave', 0, HEAD + .035, 0], [block(.03, .02, .006, .003), '#a4262a', .03, HEAD + .038, .072]]],
  patch: ['head', () => [[block(.034, .028, .008, .004), DARK, .03, HEAD + .012, .068], [block(.14, .008, .14, .003), DARK, 0, HEAD + .034, 0]]],
  cuffs: ['chest', () => [[box(.1, .014, .014), IRON, 0, .215, .085], [cyl(.016, .016, .02, 8), IRON, .04, .215, .085], [cyl(.016, .016, .02, 8), IRON, -.04, .215, .085]]],
  blanket: ['chest', () => [[block(.21, .17, .13, .03, .72, .8), W + '@weave', 0, .26, -.004]]],
  cup: ['right', () => [[cyl(.02, .017, .038, 8), W, -.1, .225, .034], [cyl(.021, .021, .008, 8), '#fff6e0', -.1, .246, .034]]],
  baton: ['right', () => [[cyl(.007, .009, .15, 6), '#3a2a1c@plank', -.1, .23, .03]]],
  lantern: ['left', () => [[box(.026, .036, .026), '#ffd980', .1, .16, .03], [box(.032, .008, .032), IRON, .1, .182, .03], [box(.004, .03, .004), IRON, .1, .2, .03]]],
  belly1: ['chest', () => [[smoothBall(.052), W + '@weave', 0, .235, .03, 0, 1.15, 1, .8]]],
  belly2: ['chest', () => [[smoothBall(.06), W + '@weave', 0, .228, .036, 0, 1.1, 1.05, .85]]],
  belly3: ['chest', () => [[smoothBall(.068), W + '@weave', 0, .222, .042, 0, 1.08, 1.08, .92], [ball(.005, 1), W + '@weave', 0, .22, .104]]],
  babe: ['chest', () => [[smoothBall(.036), W + '@weave', .012, .262, .098, 0, 2, .95, .95], [smoothBall(.025), '#ffffff', .078, .278, .1]].slice(0, 1)],
  babehead: ['chest', () => [[smoothBall(.026), W, .076, .278, .102]]],
  babeback: ['chest', () => [[smoothBall(.044), W + '@weave', 0, .26, -.086, 0, 1.1, 1.35, .8], [block(.135, .02, .112, .006), W + '@weave', 0, .29, 0]]],
  babebackhead: ['chest', () => [[smoothBall(.028), W, 0, .335, -.092]]],
  pack: ['chest', () => [[block(.13, .15, .085, .022), W + '@hide', 0, .255, -.1], [block(.135, .04, .09, .014), '#5b432e@hide', 0, .322, -.1], [cyl(.03, .03, .17, 8).rotateZ(1.5708), '#b7a27c@weave', 0, .362, -.095], ...[-1, 1].flatMap(s => [[box(.016, .13, .006), '#4a3524@hide', s * .05, .27, .055], [box(.016, .006, .11), '#4a3524@hide', s * .05, .334, 0], [cyl(.014, .018, .05, 7), s > 0 ? '#8a5a34' : '#c9b48a@reed', s * .078, .21, -.1]])]],
  bindle: ['chest', () => { const g = cyl(.006, .007, .46, 6); g.rotateX(-1.27); return [[g, WOOD, -.075, .375, -.08], [smoothBall(.056), W + '@weave', -.075, .385, -.285], [cone(.022, .04, 6), W + '@weave', -.075, .435, -.285]]; }],
  headpot: ['head', () => [[cyl(.05, .05, .016, 10), '#c9b48a@weave', 0, TOP + .012, 0], [cyl(.085, .055, .09, 12), W + '@reed', 0, TOP + .06, 0], [smoothBall(.05), '#d8c49a@weave', .02, TOP + .1, 0], [smoothBall(.036), '#8c5a3a', -.035, TOP + .105, .02]]],
  sack: ['chest', () => [[smoothBall(.07), W + '@weave', -.04, .3, -.105, 0, 1, 1.25, .85], [cone(.026, .05, 6), W + '@weave', -.07, .39, -.05]]],
  drag: ['body', () => { const L = [-1, 1].map(s => { const g = cyl(.007, .009, .75, 6); g.rotateX(1.12); return [g, WOOD, s * .085, .13, -.3]; }); return [...L, [block(.2, .07, .2, .03), W + '@hide', 0, .1, -.4], [block(.17, .06, .13, .02), '#c9b48a@weave', .01, .155, -.38], [cyl(.05, .035, .07, 9), '#9a5a38', -.05, .19, -.33], [box(.19, .01, .02), WOOD, 0, .08, -.5]]; }],
  log: ['chest', () => { const g = cyl(.034, .042, .62, 9); g.rotateX(1.5); return [[g, '#7d5a3c@bark', -.085, .385, -.03], [cyl(.033, .033, .005, 9).rotateX(1.5), '#e2bd86', -.085, .407, .279]]; }],
  crutch: ['left', () => [[cyl(.0075, .0075, .3, 5), WOOD, .118, .15, .01], [cyl(.008, .008, .06, 5).rotateX(1.5708), WOOD, .118, .3, .01]]],
  pegR: ['body', () => peg(-1, 0)], pegL: ['body', () => peg(1, 0)], legR: ['body', () => peg(-1, 1)], legL: ['body', () => peg(1, 1)], hookR: ['body', () => hook(-1, 0)], hookL: ['body', () => hook(1, 0)], handR: ['body', () => hook(-1, 1)], handL: ['body', () => hook(1, 1)],
};
// weapons as people own them: once in the hand, once put away at the hip or on the back
const ARMSET = {
  knife: () => [[block(.014, .034, .016, .004), '#5b3f28@hide', 0, 0, 0], [block(.014, .075, .006, .003, .3, 1), W + '@metal', 0, .052, 0]],
  sword: () => [[block(.015, .05, .015, .004), '#4a3222@hide', 0, 0, 0], [block(.062, .012, .018, .004), GOLD, 0, .03, 0], [block(.022, .23, .008, .003, .5, 1), W + '@metal', 0, .15, 0], [ball(.01, 1), GOLD, 0, -.03, 0]],
  axe: () => [[cyl(.007, .008, .3, 6), WOOD, 0, .07, 0], [block(.07, .062, .012, .004, .7, 1), W + '@metal', .03, .185, 0], [block(.022, .036, .02, .004), IRON, 0, .185, 0]],
  spear: () => [[cyl(.0065, .0075, .56, 6), WOOD, 0, .08, 0], [cone(.017, .075, 4), W + '@metal', 0, .395, 0], [cyl(.011, .011, .03, 6), '#b8452e@weave', 0, .345, 0]],
  club: () => [[cyl(.024, .01, .25, 7), WOOD, 0, .09, 0], [cyl(.026, .026, .012, 7), IRON, 0, .17, 0], [cyl(.022, .022, .012, 7), IRON, 0, .13, 0]],
  bow: () => { const g = new THREE.TorusGeometry(.15, .006, 5, 14, 2.5); g.rotateZ(-1.25); g.rotateY(-1.5708); return [[g, WOOD, 0, 0, -.1], [cyl(.0018, .0018, .285, 4), '#efe6d0', 0, 0, -.052]]; },
  gun: () => [[block(.02, .13, .034, .008, .8, 1), WOOD, 0, -.03, -.006], [cyl(.0068, .0068, .3, 7), W + '@metal', 0, .16, .006], [block(.016, .15, .016, .004), WOOD, 0, .1, -.004], [block(.006, .02, .018, .002), IRON, 0, .02, -.022]],
  pistol: () => [[block(.014, .02, .046, .004), WOOD, 0, 0, -.018], [block(.014, .085, .017, .004), W + '@metal', 0, .04, .006]],
};
const HIP = new Set(['knife', 'sword', 'club', 'pistol']);
for (const k in ARMSET) {
  G['w_' + k] = [k === 'bow' ? 'left' : 'right', () => ARMSET[k]().map(([g, c, x, y, z]) => [g, c, x + (k === 'bow' ? .1 : -.1), y + .212, z + .03])];
  G['b_' + k] = ['chest', () => ARMSET[k]().map(([g, c, x, y, z]) => { g.translate(x, y, z); if (HIP.has(k)) { g.rotateX(3.5); return [g, c, k === 'pistol' ? -.104 : .104, .226, .02]; } g.translate(0, -.1, 0); if (k === 'bow') g.rotateY(1.5708); g.rotateZ(.6); return [g, c, 0, .285, -.082]; })];
}
Object.assign(G, {
  box: ['right', () => [[block(.068, .056, .056, .008, .95, 1), W + '@weave', -.082, .212, .046], [box(.072, .06, .012), '#f1e2b8', -.082, .212, .046]]],
  a_vest: ['chest', () => [[block(.186, .15, .124, .02, .94, 1), W + '@hide', 0, .262, 0], [box(.19, .012, .128), '#3c2a1c@hide', 0, .205, 0], ...[-1, 1].map(s => [box(.012, .1, .006), '#3c2a1c@hide', s * .03, .27, .064])]],
  a_plate: ['chest', () => [[block(.184, .125, .126, .024, .92, 1), W + '@metal', 0, .27, 0], [block(.168, .05, .118, .014, 1.06, 1), W + '@metal', 0, .2, 0], ...[-1, 1].map(s => [block(.066, .034, .084, .014), W + '@metal', s * .108, .334, 0]), [block(.012, .1, .01, .003), GOLD, 0, .275, .064]]],
  a_cap: ['head', () => [[block(.166, .06, .166, .026), W + '@hide', 0, TOP + .004, -.002], ...[-1, 1].map(s => [block(.014, .07, .05, .006), W + '@hide', s * .08, TOP - .05, -.01])]],
  a_helm: ['head', () => [[block(.17, .07, .17, .034), W + '@metal', 0, TOP + .008, -.002], [block(.178, .014, .178, .006), W + '@metal', 0, TOP - .03, -.002], [block(.016, .064, .012, .003), W + '@metal', 0, TOP - .05, .085], ...[-1, 1].map(s => [block(.012, .07, .06, .005), W + '@metal', s * .083, TOP - .06, -.01])]],
  a_shield: ['left', () => [[cyl(.082, .082, .014, 16).rotateX(1.5708), W + '@plank', .112, .232, .082], [cyl(.088, .088, .008, 16).rotateX(1.5708), IRON, .112, .232, .076], [smoothBall(.024), IRON, .112, .232, .09, 0, 1, 1, .6]]],
  a_back: ['chest', () => [[cyl(.082, .082, .014, 16).rotateX(1.5708), W + '@plank', 0, .27, -.092], [cyl(.088, .088, .008, 16).rotateX(1.5708), IRON, 0, .27, -.086], [smoothBall(.024), IRON, 0, .27, -.1, 0, 1, 1, .6]]],
  a_cloak: ['chest', () => { const g = block(.2, .27, .022, .01, .8, 1); g.rotateX(.13); return [[g, W + '@fur', 0, .195, -.084], [block(.21, .05, .134, .022), W + '@fur', 0, .33, -.006], [block(.024, .024, .014, .005), GOLD, 0, .326, .064]]; }],
});
const peg = (s, m) => { const q = (g, c, y, z = 0) => [g, c, s * .036, y, z, 0, 1, 1, 1, s]; return m ? [q(block(.056, .034, .058, .01), '#6a4a34@hide', .096), q(cyl(.013, .013, .07, 7), W + '@metal', .062), q(block(.034, .05, .034, .01), W + '@metal', .062), q(block(.05, .02, .086, .008), '#2a2c30', .012, .014)] : [q(block(.058, .036, .06, .012), '#6a4a34@hide', .096), q(cyl(.02, .011, .086, 7), W + '@plank', .043), q(cyl(.014, .014, .01, 7), IRON, .005)]; };
const hook = (s, m) => { const q = (g, c, y, z = 0) => [g, c, s * .1, y, z, 0, 1, 1, 1, s * 2]; if (m) return [q(block(.05, .03, .052, .01), '#6a4a34@hide', .24), q(block(.038, .05, .04, .012), W + '@metal', .205), q(block(.04, .036, .026, .01), W + '@metal', .168)]; const h = new THREE.TorusGeometry(.017, .005, 5, 10, 4.2); h.rotateY(1.5708); return [q(block(.052, .036, .054, .012), '#6a4a34@hide', .24), q(cyl(.018, .012, .04, 7), IRON, .205), q(h, W + '@metal', .172)]; };
// six signs that can stand on a flag, as strokes on the cloth
const SIGN = [[[0, 0, .15, .03], [0, 0, .03, .15]], [[0, 0, .1, .1, .785]], [[-.05, 0, .025, .16], [.05, 0, .025, .16]], [[0, .04, .16, .025], [0, -.04, .16, .025]], [[0, 0, .17, .025, .785], [0, 0, .17, .025, -.785]], [[0, 0, .12, .12], [0, 0, .05, .05, .785, 1]]];
export function soldiery(View) {
  Object.assign(View.prototype, {
    wearInit() { this.gear = {}; for (const k in G) { const m = this.crowdOf(merge(G[k][1](), .1), N0, G[k][0]); m.castShadow = ['cape', 'crutch', 'blanket'].includes(k); this.gear[k] = { m, n: 0 }; } this.stat = {}; const mat = this.siteMat || (this.siteMat = this.smoothMat()); for (const t of [0, 1, 2, 3, 4, 9]) this.stat[t] = this.inst(statue(t), 40, mat); this.banners = SIGN.map(S => this.inst(merge([[cyl(.012, .016, 1.25, 6), '#6b5038@bark', 0, .62, 0], [block(.012, .34, .42, .004), W, 0, 1.03, .22], [smoothBall(.03), GOLD, 0, 1.27, 0], ...S.flatMap(([a, b, w, h, r = 0, dark]) => [-1, 1].map(s => { const g = box(.004, h, w); g.rotateX(r); return [g, dark ? '#1b1a1c' : '#f6f0dc', s * .008, 1.03 + b, .22 + a]; }))], .1), 40, mat)); const sg = this.beastSets[0][3].geometry.clone(); sg.setAttribute('aMove', new THREE.InstancedBufferAttribute(new Float32Array(90), 1)); this.steed = this.inst(sg, 90, this.alive); this.K9 = new THREE.Color(); },
    wearStart() { if (!this.gear) this.wearInit(); for (const k in this.gear) this.gear[k].n = 0; this.steedN = 0; },
    don(k, p, y, turn, wide, size, col, O, lost) { const g = this.gear[k]; if (g.n >= N0) return; this.put(g.m, g.n, p.rx, y, p.rz, turn, wide, size, col ? this.K9.set(col) : this.K9.setRGB(1, 1, 1)); const A = g.m.geometry.attributes.aPose.array, i = g.n * 4; A[i] = O[0]; A[i + 1] = O[1]; A[i + 2] = O[2]; A[i + 3] = lost ? O[3] & lost : 0; g.n++; },
    shoulder(p, y, turn, size, O) { this.don('log', p, y, turn, size, size, 0, O); },
    // dress one person in everything their life has given them
    wear(p, c, y, turn, wide, size, O, armed, first) {
      const s = this.sim, m = p.me, sol = m.sol, age = c.age, on = (k, col, lost) => this.don(k, p, y, turn, wide, size, col, O, lost), q = p.plot, L = m.lost & 15, far = this.far;
      if (L) for (const [b, a, z] of [[4, 'pegR', 'legR'], [8, 'pegL', 'legL'], [1, 'hookR', 'handR'], [2, 'hookL', 'handL']]) { if (!(L & b) || p.down) continue; if ((m.pros || 0) & b) on(m.pk > 1 ? z : a, m.pk > 2 ? '#aeb6bc' : m.pk > 1 ? '#c49a4a' : b > 2 ? '#a5774a' : '#c9ced2'); else if (b > 2 && !armed) on('crutch', 0, 2); }
      if (far && this.look.d > 60) return; if (p.guise) return; if (armed && p.clad > 2 && age < 6 && !m.wear?.cloak && !m.wear?.shield) on('a_cloak', c.cloth); if (!armed) this.kitted(p, on, s.t); if (q && !first) { if (q.k === 'headsman' && age < 5) on('hood', '#1d1a1e'); if (q.k === 'cell' || q.k === 'captive' || q.k === 'pow' || q.k === 'lined' || q.k === 'led' || q.k === 'condemned' || q.k === 'accused' && m.jail) on('cuffs'); if (q.k === 'judge') on('cape', age > 3 ? '#1b1a22' : c.cloth); if (q.k === 'high' && q.at) on('cup', '#d9c89a'); if (q.k === 'street' && (q.m !== 'drift' || p.job)) on('blanket', ['#7a6f5c', '#6b5c4a', '#5f6a60'][p.id % 3]); }
      if (m.due && !p.army) { const u = along(p, s.t), f = attire(p, c); p.big = u > .4; if (u > .22) on(u < .48 ? 'belly1' : u < .74 ? 'belly2' : 'belly3', f.dye[0]); }
      if (p.babe && !p.army) { const b = s.byId.get(p.babe); if (b && b.arms === p.id) { const back = q && q.k !== 'labour' && !['chatter', 'elect', 'fun', 'trek'].includes(q.k) || p.job === 'work' || p.carry && !first, wrap = ['#efe6d2', '#d9b98a', '#c98f7a', '#a9bcae', '#c9c0d6'][b.id % 5]; on(back ? 'babeback' : 'babe', wrap); on(back ? 'babebackhead' : 'babehead', b.me.skin); } }
      if (q?.k === 'trek') { const k = p.babe ? 0 : TREK[q.g || 0]; const st = c.trek?.s; if (k && (st === 'walk' || k === 'pack')) on(k, ['#8a6238', '#a4764a', '#7a6a52', '#b08a5a', '#94643f'][p.id % 5]); }
      if (m.street && !q) on('blanket', ['#7a6f5c', '#6b5c4a', '#5f6a60'][p.id % 3]); if (p.cup > s.t) on('cup', age > 4 ? '#e9c65a' : '#a8743f');
      if (m.craft === 'healer' && !first) { if ((age === 3 || age === 4) && c.bug) on('beak'); else if (age > 4) { on('crossband', '#ffffff', 2); if (q?.k === 'cure' || c.bug) on('mask', '#dfeef0'); } } else if (c.bug?.told && age > 5 && p.id % 3 && !first) on('mask', '#eef2f2'); if (p.hp < .62 && p.gore > .15 && !p.army && !first) on('bandage'); if (m.scars > 5 && p.id % 2 && !armed && !first) on('patch');
      if (m.cop && !p.army) { if (!first) { if (age > 4) on(age > 5 ? 'peaked' : 'tallhat', age > 5 ? '#1f2c4a' : '#20222c'); on('sash', age > 4 ? '#22305a' : c.color); } if (this.night > .5 && age < 7) on('lantern'); if (q?.k === 'chase' && !armed) on('baton'); }
      if (!sol || !p.guard && !p.army) return; const r = sol.r, gen = c.host?.gen === p.id; if (r >= 3) on('cape', r === 5 ? age > 4 ? '#7a1f28' : '#f0ead8' : c.color); if (!first) { if (r >= 2 && armed && age < 5 && age > 0) on('plume', r === 5 ? '#fff6dc' : r > 3 ? '#d8323a' : r > 2 ? c.color : '#d9d2c0'); if (r >= 4 && age > 4) on(age > 5 ? 'peaked' : 'bicorne', gen ? '#5a1f24' : '#2a2f3a'); } if (r >= 3 && age > 1) on('epaulet'); if (sol.m.length && (age > 1 || sol.m.length > 1)) on('medal'); if (sol.name && !gen) on('sash', '#e8bd52');
    },
    // their own weapon and armor, as they put it on
    kitted(p, on, t) {
      const m = p.me, w = m.wear, out = p.drawn > t; if (p.mat === 'give') on('box', '#c9546b'); if (p.stick > t) on('w_club', '#a9865a'); else if (m.arm && p.age > 11 && !p.mat && !p.carry && !(p.deep && !out)) { const k = klass(m.arm.n), c = ['#cfc7b4', '#c98f56', '#cf9f52', '#b9c0c6', '#dfe5ea', '#d5dbe0', '#4d5257', '#3c4146'][m.arm.a || 0]; on((out ? 'w_' : 'b_') + k, m.arm.q > 3 ? '#ffe39a' : c); }
      if (!w || p.age < 12) return; if (w.body) on(w.body.a < 2 || w.body.a > 5 ? 'a_vest' : 'a_plate', w.body.col); if (w.head && !p.show) on(w.head.a < 2 ? 'a_cap' : 'a_helm', w.head.col); if (w.shield) on(out ? 'a_shield' : 'a_back', w.shield.col); if (w.cloak && !(w.shield && !out)) on('a_cloak', w.cloak.col);
    },
    mount(p, y, turn, size, moving, col) { const n = this.steedN; if (n >= 90) return; this.steedN = n + 1; this.put(this.steed, n, p.rx, y, p.rz, turn, size * .92, size * .92, this.K9.set(col || ['#ffffff', '#d9c4ae', '#8f837a', '#5f5654'][p.id % 4])); this.steed.geometry.attributes.aMove.array[n] = moving ? p.an?.v > .9 ? 1.6 : .6 : 0; },
    wearDone() {
      { const L = this.sim.drops, l = this.look, n = {}; if (L?.length || this.loose9) { const M = this.loose9 || (this.loose9 = Object.fromEntries(Object.keys(ARMSET).map(k => { const g = merge(ARMSET[k](), .1); g.rotateX(1.5708); if (k === 'bow') g.rotateZ(1.5708); return [k, this.inst(g, 60, this.siteMat || (this.siteMat = this.smoothMat()))]; }))); for (const d of L || []) { if (!M[d.k] || Math.abs(d.x - l.x) > l.d * 2 + 30 || Math.abs(d.z - l.z) > l.d * 2 + 30) continue; const i = n[d.k] || 0; if (i >= 60) continue; n[d.k] = i + 1; this.put(M[d.k], i, d.x, this.sim.world.y(d.x, d.z) + .014, d.z, d.dir, .92, .92, this.K9.set(d.col)); } for (const k in M) this.done(M[k], n[k] || 0); } }
      for (const k in this.gear) { const g = this.gear[k]; this.done(g.m, g.n); g.m.geometry.attributes.aPose.needsUpdate = true; } this.done(this.steed, this.steedN); this.steed.geometry.attributes.aMove.needsUpdate = true;
      const s = this.sim, w = s.world, l = this.look, reach = l.d * 2 + 30, n = {}, K = this.K9; for (const c of s.civs) if (!c.gone && c.statues) for (const t of c.statues) { if (Math.abs(t[0] - l.x) > reach || Math.abs(t[1] - l.z) > reach) continue; const k = this.stat[t[6]] ? t[6] : 2, i = n[k] || 0, up = t[5] ?? 1; if (i >= 40) continue; n[k] = i + 1; const big = t[7] || 1, sz = (k === 9 ? .95 : .9) * big, e = .2 * big; this.put(this.stat[k], i, t[0], Math.max(w.y(t[0] - e, t[1] - e), w.y(t[0] + e, t[1] - e), w.y(t[0] - e, t[1] + e), w.y(t[0] + e, t[1] + e)), t[1], t[8] ?? Math.atan2(c.x - t[0], c.z - t[1]), sz, sz * Math.max(.12, up), K.set(k === 9 || c.age < 2 ? '#d5cdbc' : (t[4] % 3) ? '#ece7da' : '#a98452')); } for (const k in this.stat) this.done(this.stat[k], n[k] || 0);
    },
    // every division carries its own sign beside the colour of its people
    standards(T, near) {
      const s = this.sim, w = s.world, n = SIGN.map(() => 0), K = this.K9, one = (k, p, c, sc = .75) => { if (!p || p.rx === undefined || n[k] >= 40) return; this.put(this.banners[k], n[k]++, p.rx - Math.cos(p.rd || 0) * .14, p.mount ? w.y(p.rx, p.rz) + .1 : w.y(p.rx, p.rz) + (p.up || 0), p.rz + Math.sin(p.rd || 0) * .14, (p.rd || 0) + 2.8 + Math.sin(T * 3 + p.id) * .15, near * sc, near * sc, K.set(c.color)); };
      for (const a of s.war.armies) { const c = s.civ(a.civ); if (!c) continue; const U = c.host?.units || []; one((c.id * 5 + 1) % 6, s.byId.get(a.cap), c, .85); const seen = new Set(); for (const [i] of a.men) { const p = s.byId.get(i); if (!p || p.army !== a.id || i === a.cap) continue; const u = U.find(u => u.id === p.me.sol?.u); if (u && !seen.has(u.id) && (u.lead === p.id || !a.men.some(m => m[0] === u.lead))) { seen.add(u.id); one(u.mark % 6, p, c, .68); } } } for (const p of s.people) if (p.plot?.k === 'march' && (p.plot.i === 1 || p.plot.i === 4 || p.plot.i === 7)) { const c = s.civ(p.civ); one((c.id * 5 + p.plot.i) % 6, p, c, .72); }
      this.banners.forEach((m, k) => this.done(m, n[k]));
      for (const c of s.civs) if (c.event && FIRES.has(c.event.k) && Math.abs(c.event.x - this.look.x) < 40 && Math.abs(c.event.z - this.look.z) < 40) { const e = c.event, y = w.y(e.x, e.z), R = Math.random; if (R() < .8) this.spark(e.x + (R() - .5) * .25, y + .1, e.z + (R() - .5) * .25, { color: ['#ffcf5a', '#ff8a2e', '#ff5a1c'][R() * 3 | 0], vy: 1.1 + R(), life: .5 + R() * .5, size: .5 + R() * .5 }); if (R() < .12) this.spark(e.x, y + .7, e.z, { color: '#5a5450', vy: .7, vx: R() * .2, life: 2.2, size: 1.5 }); }
    },
  });
}
