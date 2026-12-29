// The war between the battles. Scouts go ahead, defenders lie in wait where the road is narrow, small parties slip out at night,
// and raiders go after the wagons, because an army that cannot eat cannot fight.
import { is, him } from './lives.js';
import { YEAR } from './config.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0];
export const PHASE = a => a.lie ? 'Lying in ambush' : a.prey ? a.state === 'back' ? 'Raiders going home' : 'Raiders hunting supplies' : a.night && a.state !== 'back' ? 'Night raid' : '';
export function campaigns(Sim, War) {
  const W = War.prototype, S0 = Sim.prototype, old = { command: W.command, guard: W.guard, soldier: W.soldier, act: W.act, second: W.second, spot: W.spot, raise: W.raise, after: W.after, disband: W.disband };
  // how far along a path something is
  const ahead = (a, far) => { let x = a.x, z = a.z, d = 0; for (const t of a.path || []) { const s = hyp(t[0] - x, t[1] - z); if (d + s >= far) { const f = (far - d) / (s || 1); return [x + (t[0] - x) * f, z + (t[1] - z) * f]; } d += s; x = t[0]; z = t[1]; } return a.path?.length ? [x, z] : null; };
  Object.assign(W, {
    // a place on their road where a few can stop many: trees, a bridge, a narrow way between rocks and water
    trap(e, c) {
      const w = this.sim.world, P = e.path; if (!P) return null; let best = null, bs = 1.1; for (let i = 0; i < P.length; i++) { const [x, z] = P[i], dc = hyp(x - c.x, z - c.z), de = hyp(x - e.x, z - e.z); if (dc < 15 || dc > 36 || de < 17) continue; const q = P[i + 1] || [c.x, c.z], a = Math.atan2(q[0] - x, q[1] - z); let tree = 0, shut = 0, n = 0; w.each(x, z, 4, (i, j, k) => { n++; if (w.tree[k] > .35) tree++; if (w.wd[k] > .5 || w.ts[k] > 1.6) shut++; }); const deck = w.deck.has(w.tile(x, z)); for (const s of [1, -1]) { const ox = x + Math.cos(a) * s * 2.7, oz = z - Math.sin(a) * s * 2.7, k = w.tile(ox, oz); if (!w.okTile(k) || w.wd[k] > .1 || w.ts[k] > 2.2 || w.region[k] !== w.region[w.tile(c.x, c.z)]) continue; const v = tree / n * 3 + shut / n * 2.2 + (deck ? .9 : 0) + Math.max(-.5, Math.min(.8, (w.y(ox, oz) - w.y(x, z)) * .6)) - Math.abs(dc - 24) * .02; if (v > bs) { bs = v; best = { x: ox, z: oz, rx: x, rz: z, a: Math.atan2(x - ox, z - oz), why: deck ? 'by the bridge' : tree > n * .28 ? 'in the trees' : 'above the road' }; } } } return best;
    },
    plots9() {
      const S = this.sim, R = S.rand, dark = S.society.night; for (const c of S.towns()) {
        const foes = this.foes(c); if (!foes.length || c.pop < 16 || c.broke > S.t) continue; const mine = this.armies.filter(a => a.civ === c.id), lead = S.realm.ruler(c), bold = lead && (is(lead, 'brave') || is(lead, 'hot-tempered') || is(lead, 'curious')) ? 1.4 : 1;
        // somebody is on the way here: meet them where they do not expect it
        for (const e of this.armies) { if (e.foe !== c.id || e.state !== 'march' || e.aim === 'defend' || e.amb9 || e.sea || e.night || mine.some(a => a.aim === 'defend')) continue; const d = hyp(e.x - c.x, e.z - c.z); if (d < 34 || d > 110) continue; e.amb9 = 1; const know = e['s' + c.id] || c.intel || R() < .5; if (!know || R() > .6 * bold || this.men(e).length < 6) continue; const t = this.trap(e, c); if (!t) continue; const a = this.raise(c, S.civ(e.civ), 'defend', t.x, t.z); if (!a) continue; Object.assign(a, { lie: e.id, t0: S.t, dir: t.a, tactic: 'wedge', why9: t.why, road: [t.rx, t.rz] }); S.jot?.(`Fighters of ${c.name} hide ${t.why} and wait for the ${S.civ(e.civ).name}.`, c.id, { x: t.x, z: t.z }); S.moment('ambush', t.x, t.z, 6, `${c.name} lays an ambush`, a.cap); break; }
        const S9 = S.t > (c.raid9 || 0); if (!S9 || mine.length > 1) continue;
        // their bread is worth more than their blood
        const e = this.armies.find(e => e.foe === c.id && e.aim !== 'defend' && !e.prey && !e.night && e.wag && e.kit?.food > 3 && ['siege', 'march', 'form'].includes(e.state) && hyp(e.x - c.x, e.z - c.z) < 60 && !e.sea), v = this.convoys.find(v => v.kit && v.state === 'back' && foes.some(f => f.id === v.civ) && hyp(v.x - c.x, v.z - c.z) < 70);
        if ((e || v) && R() < .05 * bold) { const f = S.civ((v || e).civ), a = this.band(c, f, 6); if (a) { c.raid9 = S.t + 80; a.prey = v ? { v: v.id } : { a: e.id }; S.note(`Riders slip out of ${c.name} to find the supply wagons of the ${f.name}.`, c, c.x, c.z, 'war'); } continue; }
        if (dark && !mine.length && R() < .028 * bold && c.age > 0) { const f = foes.filter(f => this.reach(c, f) && hyp(f.x - c.x, f.z - c.z) < 90)[0]; if (!f) continue; const a = this.band(c, f, 8); if (a) { c.raid9 = S.t + YEAR * (.7 + R()); a.night = 1; S.note(`After dark, ${this.men(a).length} fighters leave ${c.name} with black faces and covered blades.`, c, c.x, c.z, 'war'); } }
      }
    },
    band(c, f, n) { this.few = n; const a = this.raise(c, f, 'raid'); this.few = 0; if (a) { a.small = 1; a.eyes = -1; } return a; },
    // lying still while they walk closer
    lurk(a, dt) {
      const S = this.sim, R = S.rand, e = this.army(a.lie), M = this.men(a), c = S.civ(a.civ); if (!M.length || !c || c.gone) return this.disband(a); a.t += dt; if (!e || ['back', 'rout', 'siege', 'sack'].includes(e.state) || S.t - a.t0 > 260) { a.lie = 0; a.t = 0; return; }
      if (!S.byId.has(a.cap)) a.cap = M[0].id; let d = hyp(e.x - a.x, e.z - a.z), o = S.civ(e.civ); const near = M.filter(p => hyp(p.x - a.x, p.z - a.z) < 4).length; if ((a.lt = (a.lt || 0) - dt) <= 0) { a.lt = .3; for (const q of this.men(e)) d = Math.min(d, hyp(q.x - a.x, q.z - a.z) + (e.eyes === q.id ? 3 : 0)); a.ld = d; } else d = a.ld ?? d;
      const s = e.eyes > 0 && S.byId.get(e.eyes); if (s && !s.down && hyp(s.x - a.x, s.z - a.z) < 3.4 && !a.seen9) { a.seen9 = 1; if (R() < .3 + this.sly(s) * .14 - (a.why9 === 'in the trees' ? .12 : 0)) { a.lie = 0; a.t = 0; e.warn = S.t + 90; S.lives.say(s, 'It is a trap! TRAP!', 5); s.act = { k: 'point', t: S.t }; if (s.me.sol) s.me.sol.br += .5; S.note(`${s.name} scouts ahead of the ${o.name} and sees the ambush in time.`, o, s.x, s.z, 'war'); return; } }
      if (d > 3.3 && hyp(a.road[0] - e.x, a.road[1] - e.z) > 2.6 || near < M.length * .4) return; a.lie = 0; a.state = 'fight'; a.t = 0; a.told = 1; a.sprung = S.t; const N = this.men(e); e.nerve -= .15; for (const q of N) { this.fright(q, -.28); if (R() < .4) q.stun = .5 + R() * .7; q.act = { k: 'gasp', t: S.t }; } for (const p of M) { p.anim = null; p.act = null; this.fright(p, .2); if (p.bow) { p.hit = R() * .3; p.nock = 0; } if (R() < .4) S.lives.say(p, pickOf(['NOW!', 'Get them!', 'Surprise!', 'For home!', 'Leave none standing!'], R), 3); }
      if (e.state === 'march') { e.state = 'form'; e.t = 0; e.path = null; } S.fx.push({ kind: 'horn', x: a.x, z: a.z }); S.fx.push({ kind: 'charge', x: a.x, z: a.z }); S.note(`Ambush! Hidden ${a.why9}, the ${c.name} fall on the ${o.name}.`, c, a.x, a.z, 'war'); S.moment('ambush', a.x, a.z, 10, `The ${c.name} spring their trap`, a.cap);
    },
    // small parties do not stand in lines. They find what they came for and go
    prowl9(a, dt) {
      const S = this.sim, w = S.world, c = S.civ(a.civ), M = this.men(a), P = a.prey; if (!M.length || !c || c.gone) return this.disband(a); a.t += dt; if (!S.byId.has(a.cap)) a.cap = M[0].id; if (a.state === 'muster') { if (a.t > 7) { a.state = 'hunt'; a.t = 0; } return; }
      const v = P.v && this.convoys.find(v => v.id === P.v), e = P.a && this.army(P.a), at = v?.kit ? [v.x, v.z] : e?.wag && e.kit?.food > 1 ? e.wag : null, f = S.civ(a.foe); if (!at || a.t > 170 || M.length < 2) { if (!P.won) S.lives.say(M[0], 'They are gone. Home, quickly.', 3); return this.home(a); }
      if ((a.rt = (a.rt || 0) - dt) <= 0) { a.rt = 4; a.path = hyp(at[0] - a.x, at[1] - a.z) < 5 ? [[at[0], at[1]]] : w.path(a.x, a.z, at[0], at[1], 60000); if (!a.path) return this.home(a); } let lag = 0; for (const p of M) lag += hyp(p.x - a.x, p.z - a.z); if (lag / M.length < 4) this.along(a, 1.35 * this.pace(c), dt); const p = M.find(p => hyp(p.x - at[0], p.z - at[1]) < 1.4); if (!p || !e) return;
      // the guards by the wagon notice sooner or later
      if (!P.at) { P.at = S.t; S.moment('ambush', at[0], at[1], 7, `Raiders at the wagons of the ${f?.name}`, p.id); for (const q of this.men(e)) if (hyp(q.x - at[0], q.z - at[1]) < 4 && S.rand() < .5) S.lives.say(q, pickOf(['The wagon! They are at the wagon!', 'Raiders!', 'Behind us!'], S.rand), 4); } p.anim = null; p.act = p.act && S.t - p.act.t < .8 ? p.act : { k: 'chop', t: S.t }; if (S.t - P.at < 3) return;
      const g = Math.min(e.kit.food, M.length * 3.2), fire = S.rand() < .4; e.kit.food = fire ? Math.max(0, e.kit.food - g * 2.2) : e.kit.food - g; e.kit.med *= .6; a.loot = [fire ? 0 : g, 0, 0]; P.won = 1; e.nerve -= .05; for (const q of this.men(e)) this.fright(q, -.06); if (fire) { const k = w.tile(at[0], at[1]); if (w.tree[k]) { w.fire[k] = 1; w.burning.add(k); } S.fx.push({ kind: 'boom', x: at[0], z: at[1], r: .7 }); e.wag = null; } S.note(fire ? `Raiders from ${c.name} burn the supply wagon of the ${f?.name}. Tonight that army goes to bed hungry.` : `Raiders from ${c.name} cut the ropes and drive off with the food of the ${f?.name}.`, c, at[0], at[1], 'war'); for (const p of M) { if (p.me.sol) { p.me.sol.xp = Math.min(1, p.me.sol.xp + .05); p.me.sol.br += .3; } S.lives.log(p, `Raided the supplies of the ${f?.name}`); } this.home(a);
    },
    // one pair of eyes, well ahead of everyone else
    lookout9(a) { const S = this.sim, M = this.men(a), s = S.byId.get(a.eyes); if (s && s.army === a.id && !s.down) return; if (a.eyes === -1 || M.length < 8) return; const p = M.filter(p => p.id !== a.cap && p.id !== S.me && !p.tank && !p.run).sort((p, q) => this.sly(q) - this.sly(p))[0]; if (p) { a.eyes = p.id; S.lives.say(p, pickOf(['I will ride ahead.', 'If I whistle twice, stop.', 'I will be your eyes.'], S.rand), 4); } },
    raise(...x) { const a = old.raise.apply(this, x); if (a) a.trail9 = [[Math.round(a.x), Math.round(a.z)]]; return a; },
    command(a, dt) {
      const S = this.sim; if (a.lie) return this.lurk(a, dt); if (a.prey && (a.state === 'muster' || a.state === 'hunt')) { this.prowl9(a, dt); } else old.command.call(this, a, dt); if (!this.armies.includes(a)) return;
      if ((a.tr = (a.tr || 0) + dt) > 4) { a.tr = 0; const T = a.trail9 || (a.trail9 = []), e = T.at(-1); if (!e || hyp(e[0] - a.x, e[1] - a.z) > 4) { T.push([Math.round(a.x), Math.round(a.z)]); if (T.length > 46) T.splice(1, 1); } if (a.state === 'march' && a.aim !== 'defend') this.lookout9(a); }
      // in and out again before the whole town is awake
      if (a.night && a.state === 'sack' && a.t > 6) { const c = S.civ(a.civ), f = S.civ(a.foe), n = this.men(a).length; S.note(`Night raid! ${n} fighters of the ${c.name} leave ${f?.name} in flames and vanish into the dark.`, c, a.x, a.z, 'war'); S.moment('ambush', a.x, a.z, 8, `A night raid on ${f?.name}`, a.cap); for (const p of S.folk(f)) if (S.rand() < .3) S.lives.feel(p, 'They came in the night. I do not dare to sleep', -.15); a.night = 0; a.raided = 1; this.home(a); }
    },
    // small parties are not seen until they are close
    guard(c) {
      const L = this.armies, N = []; for (const e of L) if ((e.night && this.sim.society.night || e.prey) && this.hostile(e.civ, c.id) && hyp(e.x - c.x, e.z - c.z) > (e.prey ? 9 : 13)) { N.push([e, e.state]); e.state = 'back'; } const n = L.length; old.guard.call(this, c); for (const [e, s] of N) e.state = s;
      const a = this.armies.length > n && this.armies.at(-1); if (!a || a.aim !== 'defend' || a.civ !== c.id || a.hold) return; const e = this.armies.find(e => e.foe === c.id && e.path && hyp(e.x - c.x, e.z - c.z) < 40); if (!e) return; const w = this.sim.world, i = e.path.findIndex(t => w.deck.has(w.tile(t[0], t[1]))); if (i < 0) return; let j = i; while (e.path[j] && w.deck.has(w.tile(...e.path[j]))) j++; const q = e.path[Math.min(j + 1, e.path.length - 1)], d = hyp(q[0] - c.x, q[1] - c.z); if (d < 5 || d > 20) return; const b = e.path[Math.max(0, i - 1)]; a.x = q[0]; a.z = q[1]; a.dir = Math.atan2(b[0] - q[0], b[1] - q[1]); a.tactic = 'shield'; a.bridge = 1; this.sim.note(`The ${c.name} make their stand at the bridge. Only a few can cross at a time.`, c, a.x, a.z, 'war');
    },
    after(a, c, foe, M) { if (a.small && a.aim !== 'defend') return this.home(a); if (a.sprung && a.aim === 'defend' && !this.armies.some(e => this.hostile(e.civ, c.id) && !['back', 'rout'].includes(e.state) && hyp(e.x - a.x, e.z - a.z) < 14)) this.sim.note(`The ambush worked. The ${c.name} come home singing.`, c, a.x, a.z, 'peace'); return old.after.call(this, a, c, foe, M); },
    soldier(p, a, dt) {
      if (a.eyes === p.id && a.state === 'march' && !p.stun && !(a.en > 0)) { const t = ahead(a, 8); if (t) { p.job = 'war'; p.hit = (p.hit || 0) - dt; p.anim = null; p.pose = 0; if (this.steer(p, t[0], t[1], 2.2, dt)) { p.mv = 0; p.anim = 'lookout'; } return; } }
      if (a.lie) { p.job = 'war'; p.pose = 0; const t = this.spot(a, p); if (hyp(t[0] - p.x, t[1] - p.z) > .15 && !(p.still9 > 3)) { p.anim = null; this.steer(p, t[0], t[1], hyp(t[0] - p.x, t[1] - p.z) > 4 ? 2 : 1, dt); p.still9 = p.mv ? 0 : (p.still9 || 0) + dt; } else { p.mv = 0; p.dir = a.dir; if (p.id !== this.sim.me) p.anim = 'crouch'; } return; } if (p.still9) p.still9 = 0;
      return old.soldier.call(this, p, a, dt);
    },
    second() { old.second.call(this); this.sim.later(() => this.plots9()); },
    // every war as a commander would draw it: who stands where, and who is winning
    fronts() {
      const S = this.sim, o = []; for (const r of Object.values(this.rel)) { if (r.s !== 'war') continue; const a = S.civ(r.a), b = S.civ(r.b); if (!a || !b || a.gone || b.gone) continue; const L = this.armies.filter(x => (x.civ === a.id && x.foe === b.id) || (x.civ === b.id && x.foe === a.id)), fa = this.force(a), fb = this.force(b), k = L.find(x => x.state === 'siege'), s = L.find(x => x.state === 'fight'), m = L.filter(x => x.state === 'march'); o.push({ a, b, r, L, lean: fa / Math.max(.01, fa + fb), t: s ? `Battle ${s.aim === 'defend' && hyp(s.x - S.civ(s.civ).x, s.z - S.civ(s.civ).z) < 16 ? `at the gates of ${S.civ(s.civ).name}` : 'in the open'}` : k ? `Siege of ${S.civ(k.foe).name}` : m.length ? `${m.map(x => S.civ(x.civ).name).join(' and ')} on the march` : 'Both sides are gathering strength' }); } return o;
    },
  });
}
