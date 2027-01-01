// Draws the yards around the houses near the camera, and the notice board on every square.
import * as THREE from '../vendor/three.module.min.js';
import { merge, block, box, cyl, cone, ball, smoothBall, clump } from './shapes.js';
import { yardOf, boardAt } from './yards.js';
const WOOD = '#8a6540@plank', BARK = '#6b5038@bark', DARK = '#5a4230@plank', IRON = '#2f3338@metal', STONE = '#9d958a@stone', ROCK = '#8f887e@rock', BRICK = '#9c5843@brick', WHITE = '#f1ece0@plank', LEAF = ['#4b7f38@leaf', '#5f9440@leaf', '#77a84c@leaf'], SOIL = '#5d4330@rock', BLOOM = ['#e0506a', '#f0c040', '#f4f0f8', '#a064d0', '#f08038'];
const SEG = {
  stones: () => [[ball(.055, 0), ROCK, -.08, .025, 0], [ball(.045, 0), STONE, .05, .02, .01]],
  wattle: () => { const P = []; for (const x of [-.12, 0, .12]) P.push([cyl(.011, .013, .26, 5), BARK, x, .12, 0]); for (let k = 0; k < 5; k++) P.push([box(.3, .026, .018), k % 2 ? '#9a7a4e@bark' : '#84653f@bark', 0, .045 + k * .04, k % 2 ? .008 : -.008]); return P; },
  rail: () => [[cyl(.016, .02, .28, 6), BARK, -.14, .13, 0], [box(.3, .026, .018), WOOD, 0, .1, 0], [box(.3, .026, .018), WOOD, 0, .2, 0]],
  stonewall: () => [[block(.31, .17, .1, .014), STONE, 0, .07, 0], [block(.15, .04, .12, .01), ROCK, -.075, .17, 0], [block(.14, .035, .12, .01), STONE, .08, .168, 0]],
  hedge: () => [[block(.31, .24, .13, .03), LEAF[0], 0, .11, 0], [clump(.09, .6, 3), LEAF[1], -.07, .21, 0], [clump(.08, .6, 7), LEAF[0], .08, .2, .01]],
  picket: () => { const P = [[box(.3, .018, .012), WHITE, 0, .08, -.008], [box(.3, .018, .012), WHITE, 0, .18, -.008]]; for (const x of [-.12, -.04, .04, .12]) { P.push([box(.034, .24, .01), WHITE, x, .12, 0], [cone(.024, .035, 4), WHITE, x, .255, 0]); } return P; },
  iron: () => { const P = [[block(.3, .07, .07, .008), STONE, 0, .02, 0], [box(.3, .012, .012), IRON, 0, .24, 0]]; for (const x of [-.12, -.06, 0, .06, .12]) P.push([cyl(.005, .005, .24, 4), IRON, x, .17, 0]); return P; },
  brick: () => [[block(.31, .2, .07, .006), BRICK, 0, .08, 0], [block(.31, .025, .09, .005), STONE, 0, .19, 0]],
  low: () => [[block(.31, .13, .06, .006), '#c9c4b8@plaster', 0, .05, 0]],
};
const MADE = {
  bed: () => { const P = [[block(.4, .06, .26, .012), SOIL, 0, .015, 0], [box(.42, .05, .018), DARK, 0, .02, .135], [box(.42, .05, .018), DARK, 0, .02, -.135]]; for (let k = 0; k < 8; k++) P.push([clump(.035, 1, k), LEAF[k % 3], (k % 4 - 1.5) * .095, .07, k < 4 ? -.06 : .06]); return P; },
  flowers: () => { const P = [[block(.34, .04, .2, .012), SOIL, 0, .01, 0]]; for (let k = 0; k < 12; k++) P.push([clump(.022, .9, k), LEAF[k % 3], (k % 6 - 2.5) * .055, .04, k < 6 ? -.045 : .045], [ball(.017, 0), BLOOM[k % 5], (k % 6 - 2.5) * .055, .08 + (k % 3) * .012, k < 6 ? -.04 : .05]); return P; },
  bush: () => [[clump(.12, .9, 2), LEAF[0], 0, .1, 0], [clump(.09, .9, 5), LEAF[1], .09, .08, .04], [clump(.08, .9, 8), LEAF[2], -.07, .07, .05]],
  tree: () => [[cyl(.022, .035, .5, 7), BARK, 0, .24, 0], [clump(.2, .85, 1), LEAF[0], 0, .6, 0], [clump(.15, .85, 4), LEAF[1], .12, .52, .05], [clump(.14, .85, 7), LEAF[1], -.11, .54, -.04], ...[0, 1, 2, 3, 4, 5].map(k => [ball(.02, 0), '#d8452e', Math.sin(k * 1.05) * .2, .5 + (k % 3) * .07, Math.cos(k * 1.05) * .19])],
  wood: () => { const P = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 5 - r; k++) P.push([cyl(.032, .032, .26, 7).rotateX(1.5708), k % 2 ? '#a8794a@bark' : '#8a6238@bark', (k - (4 - r) / 2) * .066, .035 + r * .056, 0]); return P; },
  logs: () => [[cyl(.05, .05, .36, 8).rotateZ(1.5708), BARK, 0, .05, 0]],
  rack: () => [[cyl(.01, .012, .34, 5), BARK, -.16, .16, 0], [cyl(.01, .012, .34, 5), BARK, .16, .16, 0], [cyl(.008, .008, .36, 5).rotateZ(1.5708), BARK, 0, .32, 0], [box(.11, .17, .012), '#a8805a@leather', -.07, .225, 0], [box(.1, .14, .012), '#8d6a4a@leather', .07, .24, 0]],
  line: () => [[cyl(.01, .012, .42, 6), WOOD, -.2, .2, 0], [cyl(.01, .012, .42, 6), WOOD, .2, .2, 0], [box(.4, .005, .005), '#e8e2d2', 0, .395, 0], [box(.1, .13, .006), '#f2ede0@weave', -.11, .325, 0], [box(.09, .17, .006), '#b9564a@weave', .005, .305, 0], [box(.08, .1, .006), '#5f8fb4@weave', .11, .34, 0]],
  bench: () => [[block(.34, .02, .1, .005), WOOD, 0, .11, 0], [box(.02, .11, .08), DARK, -.13, .05, 0], [box(.02, .11, .08), DARK, .13, .05, 0], [box(.34, .07, .014), WOOD, 0, .19, -.05]],
  barrel: () => [[cyl(.055, .055, .15, 10), WOOD, 0, .075, 0], [cyl(.058, .058, .012, 10), IRON, 0, .035, 0], [cyl(.058, .058, .012, 10), IRON, 0, .115, 0], [block(.11, .1, .11, .006), DARK, .14, .05, .03]],
  bin: () => [[cyl(.05, .042, .14, 9), '#6d757c@metal', 0, .07, 0], [cyl(.055, .055, .014, 9), '#828b92@metal', 0, .147, 0]],
  grill: () => [[cyl(.008, .008, .16, 5), IRON, -.06, .08, 0], [cyl(.008, .008, .16, 5), IRON, .06, .08, 0], [smoothBall(.085).scale(1, .6, 1), '#a8322a@metal', 0, .18, 0]],
  post: () => [[cyl(.009, .009, .2, 5), DARK, 0, .1, 0], [block(.06, .05, .1, .006), '#b8c0c6@metal', 0, .22, 0], [box(.004, .03, .02), '#d8452e', .034, .24, 0]],
};
const BOARD = age => { const C = age > 5 ? IRON : DARK, P = [[cyl(.016, .02, .5, 6), C, -.2, .24, 0], [cyl(.016, .02, .5, 6), C, .2, .24, 0], [block(.44, .24, .022, .004), age > 5 ? '#4a6a52@metal' : WOOD, 0, .36, 0]]; if (age > 1) { const g = block(.52, .018, .12, .004); P.push([g, age > 5 ? IRON : DARK, 0, .505, 0]); } [[-.13, .4, .07, .08], [-.03, .38, .06, .1], [.08, .41, .08, .07], [.14, .31, .06, .07], [-.1, .29, .09, .05], [.03, .28, .05, .07]].forEach(([x, y, w, h], k) => P.push([box(w, h, .004), ['#efe6cf', '#f6f0e0', '#e6d9b8'][k % 3], x, y, .014], [box(w * .7, .004, .002), '#6a5a48', x, y + h * .15, .018], [box(w * .6, .004, .002), '#6a5a48', x, y - h * .1, .018])); return P; };
export class Yards {
  constructor(view, smooth) { this.v = view; this.m = smooth({ side: THREE.DoubleSide }); this.seg = {}; this.make = {}; this.board = {}; this.key = ''; this.t = 0; }
  get(set, k, src, n) { return set[k] || (set[k] = this.v.inst(merge(src, .3), n, this.m)); }
  *lay(s, l) {
    const v = this.v, n = {}, put = (set, k, src, cap, x, z, a, sc, sx) => { const m = this.get(set, k, src, cap), id = (set === this.seg ? 's' : set === this.make ? 'm' : 'b') + k, i = n[id] || 0; if (i >= cap) return; n[id] = i + 1; v.put(m, i, x, s.world.y(x, z), z, a, sc); if (sx && Math.abs(sx - 1) > .02) { const e = m.instanceMatrix.array, o = i * 16; e[o] *= sx; e[o + 1] *= sx; e[o + 2] *= sx; } };
    const L = s.builds.filter(b => b.kind === 'house' && b.done >= 1 && b.hp > .5 && !b.burnt && Math.hypot(b.x - l.x, b.z - l.z) < 30).sort((p, q) => Math.hypot(p.x - l.x, p.z - l.z) - Math.hypot(q.x - l.x, q.z - l.z)).slice(0, 90); let k = 0; for (const b of L) { const Y = yardOf(s, b); if (k++ % 3 === 2) yield; if (!Y) continue; for (const [x, z, a, sx] of Y.segs) put(this.seg, Y.F, SEG[Y.F] && SEG[Y.F](), 520, x, z, a, 1, sx); for (const [t, x, z, a, sc] of Y.things) put(this.make, t, MADE[t](), 150, x, z, a, sc); }
    for (const c of s.civs) if (!c.gone && Math.hypot(c.x - l.x, c.z - l.z) < 60) { const [x, z, a] = boardAt(s, c), e = c.age < 2 ? 0 : c.age < 6 ? 2 : 6; put(this.board, e, BOARD(e), 12, x, z, a, 1); }
    for (const [set, p] of [[this.seg, 's'], [this.make, 'm'], [this.board, 'b']]) for (const q in set) v.done(set[q], n[p + q] || 0);
  }
  frame(s, l, dt) {
    const on = l.d < 62; for (const set of [this.seg, this.make, this.board]) for (const q in set) set[q].visible = on; if (!on) return; if (this.job) { if (this.v.tired && (this.wait = (this.wait || 0) + 1) % 4) return; if (this.job.next().done) this.job = null; return; } if ((this.t -= dt) > 0) return; this.t = .5; const key = s.id + '|' + Math.round(l.x / 7) + ',' + Math.round(l.z / 7) + '|' + s.builds.length + '|' + s.builds.reduce((n, b) => n + (b.kind === 'house' && b.done >= 1 ? 1 : 0), 0) + '|' + (s.t / 240 | 0) + '|' + s.civs.reduce((n, c) => n * 3 + c.age, 0); if (key === this.key && s === this.s0) return; this.key = key; this.s0 = s; this.job = this.lay(s, l); }
}
