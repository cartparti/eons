// A wall is a town's biggest job, and used to be the last thing anyone thought of. Now it has a gang of its own: they fetch timber or stone from the square,
import { AGES } from './config.js';
// carry it to the end of the wall and set it stretch by stretch, all the way round, and they mend what a siege has broken before anything else.
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0];
const SAY = { go: ['Stakes and rope. We close the ring this year.', 'If they come at night, I want something between us and them.', 'One more stretch before dark.', 'My children sleep behind this wall. I will build it straight.', 'Bring the long ones. The short ones are for the gate.'], stone: ['Stone lasts. Wood only burns.', 'That block goes at the bottom. The big ones always do.', 'My grandchildren will lean on this wall.', 'Hold the line. No, the other line.'], mend: ['They got through here once. Never again.', 'Fill the gap first, then we make it pretty.'], done: ['That is the last gap. Try us now.', 'We did it. All the way round.'] };
const FREE = new Set(['social', 'chatter', 'habit9', 'fun', 'gawk', 'tour', 'honor', 'visitplace', 'pave', 'home', 'lode', 'homework', 'drill', 'dine', 'errand']);
export function ramparts(Sim, War, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, old = { town: P.town, idle: P.idle };
  Object.assign(S0, {
    // what the wall needs next, and whether there is anything to build it from
    rampart9(c) {
      if (c.gone || c.trek || c.camp9) return c.wallJob = null; const stuff = c.age > 2 ? c.stone : c.wood; if (stuff < 2) return c.wallJob = null;
      const P0 = this.plan(c), H = this.builds.filter(b => b.civ === c.id && b.kind === 'house' && b.done >= 1); this.gates9(c); return c.wallJob = this.wallNeeds(c, Math.max(H.length, c.pop > 24 ? 5 : 0), H.filter(b => P0.where(b.x - c.x, b.z - c.z).ring > 0).length);
    },
    // where the roads people already use cross the line of the wall, in the town's own directions
    gates9(c) {
      if (!c.form || c.gx9 === this.roadV && c.form.gx) return; c.gx9 = this.roadV; const P0 = this.plan(c), co = Math.cos(c.turn), si = Math.sin(c.turn), gx = [[], []];
      for (const k of [0, 1]) { if (c.form.gx && c.walls[k] >= 1) { gx[k] = c.form.gx[k]; continue; } const L = this.roads.filter(r => r.lv && !r.dp && r.pts.some(p => hyp(p[0] - c.x, p[1] - c.z) < 22)).sort((a, b) => b.lv * 9 + b.pts.length - a.lv * 9 - a.pts.length);
        for (const r of L) for (let i = 1; i < r.pts.length && gx[k].length < 5; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]]; if (hyp(a[0] - c.x, a[1] - c.z) > 23 || P0.where(a[0] - c.x, a[1] - c.z).ring > k === P0.where(b[0] - c.x, b[1] - c.z).ring > k) continue; const x = (a[0] + b[0]) / 2 - c.x, z = (a[1] + b[1]) / 2 - c.z, p = [Math.round((x * co - z * si) * 10) / 10, Math.round((z * co + x * si) * 10) / 10]; if (!gx[k].some(o => hyp(o[0] - p[0], o[1] - p[1]) < 5)) gx[k].push(p); } }
      if (JSON.stringify(gx) !== JSON.stringify(c.form.gx || [[], []])) { c.form.gx = gx; c.form.v++; this.blockWalls(); this.buildV++; } else c.form.gx = gx;
    },
    homes9(c) { return this.builds.filter(b => b.civ === c.id && b.kind === 'house' && b.done >= 1).length; },
    // how pressing it is: 0 no hurry, 1 the enemy is on the way
    hurry9(c) { return c.breach?.length || this.war.foes(c).length ? 1 : c.fell || (c.walls[0] > 0 && c.walls[0] < 1) ? .6 : .4; },
  });
  DO.wall9 = (p, q, S) => { const c = S.civ(p.civ), J = c?.wallJob, stone = c?.age > 2; return q.s === 'load' ? `Fetching ${stone ? 'stone' : 'timber'} for the town wall` : J && J[1] !== 'raise' ? 'Mending the town wall' : q.on ? 'Building the town wall' : `Carrying ${stone ? 'stone' : 'timber'} to the town wall`; };
  P.idle = function (p) { return !(p.plot?.k === 'wall9' && p.plot.t < 120 && !p.scared) && old.idle.call(this, p); };
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R; if (c.age < 1 || c.age === 1 && c.know < (AGES[1].need + AGES[2].need) / 2 || c.gone || c.trek || this.night || this.danger(c) || c.revolt || S.war.armies.some(a => a.foe === c.id && hyp(a.x - c.x, a.z - c.z) < 30)) return;
    if (c.walls[0] > 0 && c.form && !c.form.gx) S.gates9(c); if (c.walls[0] >= 1 && (c.walls[1] >= 1 || c.age < 3) && !c.breach?.length && !c.hurt) return; const v = S.hurry9(c), Z = S.pinch(c); if (v < 1 && Z.food > .85) return; const on = F.filter(p => p.plot?.k === 'wall9').length, want = Math.min(7, Math.round((1 + c.pop / 13) * (v >= 1 ? 1.5 : Z.roof > .8 || Z.food > .7 ? .5 : 1))); if (on >= want || R() > .5) return;
    if (!S.rampart9(c)) { // nothing left to build with: somebody goes for more
      if (R() > .5 || S.homes9(c) < 5 && c.pop < 25 || F.filter(p => ['fell', 'mine', 'quarry', 'lode'].includes(p.plot?.k)).length > 1 + F.length * .07) return; const p = F.find(p => p.age > 15 && p.age < 60 && p.id !== S.me && this.free(p) && p.job !== 'event' && !p.babe && !p.me.due && p.hp > .6 && hyp(p.x - c.x, p.z - c.z) < 26 && R() < .4); if (p) c.age > 2 ? this.goMine(p, c) || this.goQuarry(p, c) : this.goFell(p, c); return; }
    const s = S.wallAt(c, c.wallJob[0])[1]; if (!s) return; const x = c.x + s.x, z = c.z + s.z, ok = p => p.age > 15 && p.age < 60 && p.id !== S.me && !p.army && !p.mission && !p.sick && !p.down && !p.carry && !p.babe && !p.me.due && !p.tend && !p.haul && !p.up && !p.hid && !p.deep && !p.sea && !p.me.jail && p.job !== 'event' && p.job !== 'mourn' && p.id !== c.gov?.id && p.hp > .5 && (p.me.full ?? 1) > .2 && hyp(p.x - x, p.z - z) < 36 && (p.plot ? FREE.has(p.plot.k) && p.plot.t > 5 : this.free(p));
    let best = null, bs = 1e9; for (const p of F) { if (!ok(p)) continue; const d = hyp(p.x - x, p.z - z) - (['builder', 'mason', 'cutter', 'worker'].includes(p.me.craft) ? 12 : p.guard ? 8 : 0) + (p.plot ? 5 : 0); if (d < bs) { bs = d; best = p; } } if (!best) return; if (best.plot) this.end(best); { const d = hyp(best.x - x, best.z - z), near = d < hyp(best.x - c.x, best.z - c.z) && hyp(best.x - c.x, best.z - c.z) > 4; this.begin(best, { k: 'wall9', s: near ? 'go' : 'load', i: on, n: 0 }); if (near) best.mat = c.age > 2 ? 'stone' : 'wood'; }
    if (R() < .2) this.say(best, pickOf(c.wallJob[1] !== 'raise' ? SAY.mend : c.age > 2 ? SAY.stone : SAY.go, R), 5);
  };
  P.on_wall9 = function (p, q, c, dt) {
    const S = this.sim, w = S.world, stop = () => { p.mat = 0; p.anim = null; this.end(p); }; if (!c || c.gone || p.army || this.danger(c) || q.t > 170 || this.night && q.t > 20) return stop();
    if (q.s === 'load') { const a = p.id * 2.4, x = c.x + Math.sin(a) * 1.3, z = c.z + Math.cos(a) * 1.3; if (this.walk(p, x, z, S.gait(p), dt) || p.stuck > 2 || q.lost || q.t > 40) { p.mv = 0; p.anim = 'gather'; q.w = (q.w || 0) + dt; if (q.w < 1.6) return; p.mat = c.age > 2 ? 'stone' : 'wood'; q.s = 'go'; q.w = 0; q.lost = 0; q.way = null; } return; }
    const J = c.wallJob || S.rampart9(c); if (!J) return stop(); const s = S.wallAt(c, J[0])[1]; if (!s) { c.wallJob = null; return stop(); }
    // each stands a little further along, on the town's side of the line
    const l = hyp(s.x, s.z) || 1, e = (q.i % 4 - 1.5) * .42, k = 1 - (.55 + (q.i > 3 ? .4 : 0)) / l, x = c.x + s.x * k + s.z / l * e, z = c.z + s.z * k - s.x / l * e, d = hyp(p.x - x, p.z - z);
    if (d > (q.on ? 1.5 : .3)) { q.on = 0; if (!this.walk(p, x, z, S.gait(p), dt)) { q.wt = d < 1.6 ? (q.wt || 0) + dt : 0; if (q.wt > 1.2 || (q.lost || p.stuck > 3) && d < 7) q.on = 2; else if (q.lost) { q.far = (q.far || 0) + 1; q.lost = 0; q.way = null; if (q.far > 2) { c.walls[J[0] / 1000 | 0] < 1 && J[1] === 'raise' && this.set9(c, 1); return stop(); } return; } else return; } }
    q.on = q.on || 1; p.mv = 0; p.dir = Math.atan2(c.x + s.x - p.x, c.z + s.z - p.z); const u = q.t % 7; p.mat = 0; p.anim = u < 5.2 ? c.age > 2 || q.i % 2 ? 'hammer' : 'dig' : u < 6.2 ? 'gather' : 'brow'; q.w = (q.w || 0) + dt; if (q.w < 3.4) return; q.w = 0; if (q.on === 2) q.on = 0;
    if ((c.age > 2 ? c.stone : c.wood) < 1) return stop(); const was = c.walls[0] + c.walls[1]; this.set9(c, .42 * (c.culture.gift === 'builders' ? 1.4 : 1)); if (was < 1 && c.walls[0] >= 1 || was < 2 && c.walls[1] >= 1) { S.moment('wall', p.x, p.z, 6, `${c.name} closes its wall`, p.id); this.say(p, pickOf(SAY.done, this.R), 6); S.lives.feel(p, 'I helped build the wall around my town', .25); return stop(); } if (++q.n % 9 === 0) { q.s = 'load'; q.w = 0; q.on = 0; q.way = null; if (q.t > 110) stop(); }
  };
  // the town is only drawn anew when a stretch is finished, not with every blow
  P.set9 = function (c, v) { const S = this.sim, V = S.buildV, J = c.wallJob, k = J[0] / 1000 | 0; S.wallwork(c, J[0], v); if (c.wallJob === J && c.walls[k] < 1) S.buildV = V; };
}
