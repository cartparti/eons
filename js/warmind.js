// War with a head on its shoulders. A people only marches when it has the fighters, the weapons, the bread and the season for it,
// and needs time to heal afterwards. Nobody is called up who has small children to raise. And a town that sees the enemy coming
// digs in: behind the walls if it has them, behind stakes, logs or sandbags across the road if it does not.
import { YEAR } from './config.js';
import { is } from './lives.js';
import { boxOf, inside } from './ground.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0], r2 = v => Math.round(v * 100) / 100, turn = (a, b) => Math.abs(((a - b) % 6.2832 + 9.4248) % 6.2832 - 3.1416);
const CARE = new Set(['healer', 'medic', 'midwife', 'priest', 'weaponsmith', 'trader']), FAR = 66, NEEDED = new Set(['healer', 'teacher', 'priest', 'baker', 'cook', 'smith', 'weaponsmith', 'banker', 'midwife', 'medic']), HARDY = new Set(['hunter', 'cutter', 'mason', 'builder', 'rancher', 'miner', 'logger', 'forager']);
const SAY = { dig: ['Deeper. They will come fast.', 'Point them outward. Outward!', 'One more row.', 'My hands are bleeding. Keep going.', 'Leave a gap for our own people.'], hold: ['Stay behind the line!', 'Let them come to us.', 'Nobody runs out there. Nobody.', 'Wait for it.'], home: ['I want to sleep for a month.', 'Never again. Until the next time.', 'Where do we put the wounded?'] };
const WORD = c => c.age < 3 ? 'sharpened stakes' : c.age < 5 ? 'logs and earth' : 'sandbags and wire';
export function warmind(Sim, War, Society, DO) {
  const W = War.prototype, S0 = Sim.prototype, P = Society.prototype, old = { raise: W.raise, guard: W.guard, disband: W.disband, soldier: W.soldier, command: W.command, wound: W.wound, second: W.second, muster: W.muster };
  Object.assign(DO, { dig9: (p, q, S) => p.mv ? 'Carrying wood to the defenses' : `Setting up ${WORD(S?.civ?.(p.civ) || { age: 0 })} against the enemy` });
  const walled = c => c.walls[0] >= 1 || c.walls[1] >= 1;
  Object.assign(W, {
    // ---- who goes
    // below zero: this person stays at home. Otherwise, how sensible it is to call on them
    serve9(p, c, aim) {
      const S = this.sim, away = aim !== 'defend', m = p.me.mate && S.byId.get(p.me.mate[0]), mine = p.guard; if (p.id === S.me) return mine || p.id === c.gov?.id || this.bid9 === c.id ? 9 : -1; if (!this.may9(p)) return -1; if (m && m.id === S.me && !(mine && p.want9)) return -1;
      const kids = (p.me.kids || []).map(k => S.byId.get(k[0])).filter(Boolean), small = kids.some(k => k.age < 12); if (small && (!m || m.army || p.me.sex && !(m.age > 59))) return -1; if (away && kids.some(k => k.age < 1.5)) return -1; if (m && m.me.due && away) return -1; if (!mine && m?.army) return -1;
      if (away && mine && p.me.rec9 > S.t) return -1;
      // only soldiers march. The one exception is a ruler who leads them himself, and a people too young to have soldiers at all
      if (away && !mine && c.age > 0 && !(p.id === c.gov?.id && (is(p, 'brave') || is(p, 'proud') || is(p, 'hot-tempered')))) return -1; if (mine) return 3 + (is(p, 'brave') ? 1 : 0) - (is(p, 'timid') ? .8 : 0) + (p.me.sol?.xp || 0) * 2; if (p.age > (away ? 44 : 54) || is(p, 'timid') || NEEDED.has(p.me.craft) && away) return -1; if (p.me.sex && away && !is(p, 'brave') && !p.me.hate) return -1; if (away && is(p, 'kind') && !is(p, 'loyal')) return -1;
      return (is(p, 'brave') ? 1.2 : 0) + (HARDY.has(p.me.craft) ? .7 : 0) + (is(p, 'loyal') ? .4 : 0) + (p.me.hate ? .5 : 0) - (small ? .8 : 0) + p.me.w * .3;
    },
    // soldiering is a trade of its own, and it is the men who take it up. Only someone the player made a soldier is an exception
    may9(p) { return !p.me.sex || p.id === this.sim.me || !!p.me.vow9; },
    // how many of the grown men serve: somewhat more than half in quiet times, up to four in five in a war. Between drills and watches they work like everyone else
    share9(c) { return clamp(.58 + (c.mind?.war || 0) * .1 + (this.foes(c).length ? .15 : 0) + (c.fell ? .05 : 0) - (c.food < (c.pop || 1) * .5 ? .15 : 0), .4, .8); },
    // what makes a soldier: nerve, temper, strength, a father who served, someone to pay back. Below zero: not a soldier, however fit
    bent9(p) {
      const S = this.sim, dad = p.me.dad && S.byId.get(p.me.dad[0]); if (!this.may9(p) || is(p, 'timid') || CARE.has(p.me.craft)) return -1;
      return (is(p, 'brave') ? 1.2 : 0) + (is(p, 'hot-tempered') ? .6 : 0) + (is(p, 'loyal') ? .6 : 0) + (is(p, 'proud') ? .5 : 0) + (is(p, 'ambitious') ? .4 : 0) + (is(p, 'cruel') ? .5 : 0) + (is(p, 'stubborn') ? .2 : 0) + (p.me.hate ? .7 : 0) + (p.me.craft === 'hunter' ? .4 : NEEDED.has(p.me.craft) ? -.3 : 0) + (dad?.guard ? .6 : 0) + (p.me.w - .95) * 2 - (is(p, 'kind') ? .4 : 0) - (is(p, 'lazy') ? .3 : 0) - Math.max(0, p.age - 28) * .03;
    },
    // the town takes the best suited first, and looks further only while its ranks are thin
    joins9(p, c, n = 1, want = 1) { const kids = (p.me.kids || []).map(k => this.sim.byId.get(k[0])).filter(k => k && k.age < 12), m = p.me.mate && this.sim.byId.get(p.me.mate[0]); if (kids.length && !m) return false; return this.bent9(p) >= (n < want * .65 ? -.9 : n < want * .9 ? 0 : .4); },
    // he puts down his old tools. The first months are spent learning, and nobody sends him anywhere until then
    enrol9(p, c, why) { const S = this.sim, bow = p.me.craft === 'hunter' || p.me.craft === 'archer'; p.guard = true; p.me.craft = bow ? 'archer' : 'warrior'; p.me.rec9 = Math.round(S.t + YEAR * .5); this.soldier0(p, c); S.lives.log(p, why || `Began training as a soldier of ${c.name}`); S.lives.feel(p, 'They gave me a weapon and told me to stand straight', .1); },
    // everyone who could be sent, best first. Never both halves of a couple with a home to look after
    levy9(c, aim, F = this.sim.folk(c)) {
      const S = this.sim, L = []; for (const p of F) { if (p.age < 18 || p.age > 55 || p.me.due || p.babe || p.army || p.mission || p.haul || p.down || p.me.jail || p.me.pow || p.plot && (p.plot.k === 'travel' || p.plot.k === 'held') || p.me.lost & 12 || p.hp <= (aim === 'defend' ? .5 : .68) || p.sick || aim === 'defend' && hyp(p.x - c.x, p.z - c.z) > 45) continue; const v = this.serve9(p, c, aim); if (v >= 0) L.push([v + (p.id % 9) * .01, p]); }
      L.sort((a, b) => b[0] - a[0]); const o = [], had = new Set(); for (const [, p] of L) { const m = p.me.mate?.[0]; if (m && had.has(m) && (aim !== 'defend' || p.me.kids?.length)) continue; had.add(p.id); o.push(p); }
      // at home the soldiers hold the line. Other men only take up a spear when there are too few of them
      if (aim !== 'defend' || !c.age) return o; const G = o.filter(p => p.guard), E = this.armies.reduce((n, a) => n + (a.foe === c.id && a.aim !== 'defend' && !['back', 'rout'].includes(a.state) ? a.men.length : 0), 0), more = E ? Math.max(0, Math.ceil(E * 1.15) - G.length, 5 - G.length) : Math.max(3, Math.round(G.length * .3)); return [...G, ...o.filter(p => !p.guard).slice(0, more)];
    },
    // ---- whether to go
    // null when an army could march today, otherwise what they are waiting for
    wait9(c, foe, small) {
      const S = this.sim, F = S.folk(c), L = this.levy9(c, 'raid', F), pop = F.length, need = small ? 4 : Math.max(6, Math.round(pop * .12)), at = c.x | 0, k = S.world.tile(c.x, c.z); if (c.rest9 > S.t) return ['rest', 'Healing and making new weapons']; if (L.length < need) return ['men', 'Not enough trained soldiers'];
      const hurt = F.filter(p => p.guard && p.hp < .65).length, G = F.filter(p => p.guard).length; if (G && hurt > G * .3) return ['hurt', 'Too many soldiers are still wounded']; if (c.food < pop * (small ? .5 : .75 + (foe ? Math.min(.6, hyp(foe.x - c.x, foe.z - c.z) / 200) : 0))) return ['food', 'Not enough food for a march'];
      if (this.armies.some(a => a.foe === c.id && a.aim !== 'defend' && !['back', 'rout'].includes(a.state))) return ['home', 'The enemy is on the way here']; const n = small ? 6 : Math.min(L.length, Math.round(pop * .36)); if (c.age) { const own = L.slice(0, n).filter(p => p.me.arm && p.me.arm.n !== 'Wooden club').length, all = own + (S.rack(c).n || 0); if (all < n * .6) return ['arms', `Only ${all} good weapons for ${n} fighters`]; }
      if (!small && S.chill && S.chill(k) > .72) return ['cold', 'Waiting for the winter to pass']; if (!small && foe) { const might = (o, L) => L.reduce((s, p) => s + (p.guard ? 1.5 : .8) * p.hp, 0) * (1 + o.age * .4), us = might(c, L.slice(0, n)), E = this.levy9(foe, 'defend'), them = might(foe, E.slice(0, Math.round((foe.pop || 9) * .4))) * (walled(foe) ? 1.35 : 1.15), l = S.realm.ruler(c); if (us < them * (l && (is(l, 'brave') || is(l, 'proud')) ? .6 : l && is(l, 'timid') ? 1.05 : .82)) return ['weak', `The ${foe.name} are too strong right now`]; }
      return null;
    },
    raise(c, foe, aim, x, z) {
      const S = this.sim, home = aim === 'defend'; if (!home && this.bid9 !== c.id) { const w = this.wait9(c, foe, !!this.few); c.hold9 = w ? w[1] : ''; if (w) return null; } const a = old.raise.call(this, c, foe, aim, x, z); if (!a) return a; a.n0 = a.men.length; if (!home) c.hold9 = ''; return a;
    },
    // they are home. How long until they can do it again depends on how it went
    disband(a) {
      const S = this.sim, c = S.civ(a.civ); if (c && !c.gone && a.n0 && !a.done9) { a.done9 = 1; const M = this.men(a), loss = clamp(1 - M.length / a.n0, 0, 1), rout = a.state === 'rout'; const y = a.aim === 'defend' ? loss > .15 ? .3 + loss * 1.4 : 0 : a.small ? .55 + loss : .9 + loss * 2.2 + (rout ? .5 : 0); if (y) c.rest9 = Math.max(c.rest9 || 0, S.t + YEAR * y);
        if (a.aim !== 'defend' && !a.small && a.n0 > 5) { const r = this.between(c, S.civ(a.foe) || c); if (r) r.tries = (r.tries || 0) + 1; S.note(`The army of ${c.name} is home. ${M.length} of ${a.n0} came back. ${y > 2 ? 'It will be years before they can march again.' : y > 1.2 ? 'They need time to heal and to make new weapons.' : 'They rest and mend their gear.'}`, c, c.x, c.z, 'war'); for (const p of M) if (S.rand() < .15) S.lives.say(p, pickOf(SAY.home, S.rand), 4); } }
      return old.disband.call(this, a);
    },
    // the drums do not take two parents from the same small children
    muster(c, F) {
      { const S = this.sim, out = p => p.me.craft === 'archer' ? 'hunter' : c.age ? 'farmer' : 'forager'; for (const p of F) { if (p.id === S.me || p.army) continue; const pro = p.me.craft === 'warrior' || p.me.craft === 'archer'; if (!this.may9(p)) { if (p.guard || pro) { if (p.guard) S.lives.log(p, 'Laid down her weapons and went back to civil life'); p.guard = false; if (pro) p.me.craft = out(p); p.want9 = 0; if (p.plot?.k === 'drill' || p.plot?.k === 'watch') S.society.end(p); } } else if (p.guard && !pro) { if (CARE.has(p.me.craft)) p.guard = false; else p.me.craft = p.me.craft === 'hunter' ? 'archer' : 'warrior'; } else if (p.guard && p.me.rec9 && p.me.rec9 <= S.t) { p.me.rec9 = undefined; this.soldier0(p, c); p.me.sol.xp = Math.min(1, p.me.sol.xp + .12); S.lives.log(p, `Sworn in as a soldier of ${c.name}`); S.lives.feel(p, 'I am a soldier now. My father would not believe it', .15); } } }
      const L = old.muster.call(this, c, F), S = this.sim; for (const p of L) { if (p.id === S.me || p.army || p.want9 || S.rand() > .2) continue; const m = p.me.mate && S.byId.get(p.me.mate[0]); if (!m || !(m.id === S.me ? p.me.craft !== 'warrior' && p.me.craft !== 'archer' : m.guard && !(this.merit(m) < this.merit(p)) && p.me.kids.some(k => S.byId.get(k[0])?.age < 12))) continue; p.guard = false; if (p.me.craft === 'warrior' || p.me.craft === 'archer') p.me.craft = p.me.craft === 'archer' ? 'hunter' : c.age ? 'farmer' : 'forager'; S.lives.log(p, 'Laid down their weapons for the sake of the family'); } return L.filter(p => p.guard); },
    // ---- holding the town
    // the line across the road the enemy will use, or the walls
    line9(c, x, z) {
      const S = this.sim, w = S.world, F = c.forts9 || (c.forts9 = []), d0 = Math.atan2(x - c.x, z - c.z), had = F.find(f => !f.field && turn(f.a, d0) < .75); if (had) { had.t = S.t; return had; } const path = w.path(x, z, c.x, c.z, 140000); if (!path) return null;
      // beyond the last houses on that side, or where a bridge ends
      let r = 6.5; for (const b of S.builds) if (b.civ === c.id && !['farm', 'field', 'ranch', 'orchard', 'post', 'camp', 'mine', 'lumber', 'arena', 'lighthouse'].includes(b.kind)) { const d = hyp(b.x - c.x, b.z - c.z); if (d < 15 && d > 1 && turn(Math.atan2(b.x - c.x, b.z - c.z), d0) < .6) r = Math.max(r, d + 1.6); } r = Math.min(r, 14); let q = null; const deck = path.findLastIndex(t => w.deck.has(w.tile(t[0], t[1])) && hyp(t[0] - c.x, t[1] - c.z) < 19 && hyp(t[0] - c.x, t[1] - c.z) > 6); const near = S.builds.filter(b => Math.abs(b.x - c.x) < 24 && Math.abs(b.z - c.z) < 24).map(b => boxOf(b)), lay = (q, from) => { const a = Math.atan2(from[0] - q[0], from[1] - q[1]) || d0, L = [], co = Math.cos(a), si = Math.sin(a); for (let n = -4; n <= 4; n++) { const u = n * 1.02, v = -Math.abs(n) * Math.abs(n) * .07, X = q[0] + co * u + si * v, Z = q[1] - si * u + co * v, k = w.tile(X, Z); if (!w.okTile(k) || w.wd[k] > .08 || w.ts[k] > 2 || w.at[k] || w.block[k] || w.deck.has(k) || near.some(b => inside(b, X, Z, .5))) continue; L.push([r2(X), r2(Z), r2(a - n * .13), 0]); } return [L, q, a]; };
      let best = null; if (deck > 1 && path[deck + 3]) best = lay(path[deck + 3], path[deck - 1]); else for (const o of [0, 1.5, 3, -1.5, 4.5]) { const i = path.findIndex(t => hyp(t[0] - c.x, t[1] - c.z) < r + o); if (i < 0) continue; const v = lay(path[i], path[Math.max(0, i - 4)]); if (!best || v[0].length > best[0].length + 1) best = v; if (best[0].length > 7) break; }
      if (!best) return null; let L, a; [L, q, a] = best; if (L.length < 3) return null; for (const l of L) { const k = w.tile(l[0], l[1]); if (w.tree[k]) w.setTree(k, 0); } const f = { a: r2(d0), x: r2(q[0]), z: r2(q[1]), d: r2(a), L, t: S.t }; F.push(f); if (F.length > 2) F.shift(); return f;
    },
    shut9: f => f.L.reduce((n, s) => n + s[3], 0) / f.L.length,
    // the enemy has been seen, early enough to do something about it
    stand9(c, e) {
      const S = this.sim, foe = S.civ(e.civ), dx = e.x - c.x, dz = e.z - c.z, d = hyp(dx, dz) || 1, ring = c.walls[1] >= 1 ? 12 : c.walls[0] >= 1 ? 7.6 : 0, L = this.levy9(c, 'defend'), lead = S.realm.ruler(c), odds = L.reduce((n, p) => n + (p.guard ? 1.4 : .7), 0) * (1 + c.age * .3) / Math.max(1, this.men(e).length * 1.3 * (1 + (foe?.age || 0) * .3)), bold = odds > 2.4 && lead && (is(lead, 'brave') || is(lead, 'hot-tempered')) && !ring;
      const f = ring || d < 11 ? null : this.line9(c, e.x, e.z), at = f ? [f.x - Math.sin(f.d) * .75, f.z - Math.cos(f.d) * .75] : [c.x + dx / d * (ring ? ring - 1.8 : 2.4), c.z + dz / d * (ring ? ring - 1.8 : 2.4)]; const a = this.raise(c, foe, 'defend', at[0], at[1]); if (!a) return; a.dir = f ? f.d : Math.atan2(dx, dz); a.hold = !bold; a.tactic = a.hold ? 'gate' : this.plan(a, e); if (f) { a.dug9 = [f.x, f.z]; a.x9 = at; }
      S.note(`Horns sound in ${c.name}! ${ring ? 'They bar the gates and man the walls.' : f ? `${a.men.length} fighters take their places behind ${WORD(c)} on the road.` : 'They gather around the hall to defend it.'}`, c, c.x, c.z, 'war'); S.fx.push({ kind: 'horn', x: c.x, z: c.z }); for (const p of this.men(a)) if (S.rand() < .2) S.lives.say(p, pickOf(SAY.hold, S.rand), 4); return a;
    },
    // called every second for every town. Lookouts see an army on the road from far off, longer still from an outpost
    guard(c) {
      const S = this.sim; if (c.pop && !(c.broke > S.t) && !this.armies.some(a => a.civ === c.id && a.aim === 'defend')) {
        const e = this.armies.find(a => a.foe === c.id && this.hostile(a.civ, c.id) && !a.night && !a.prey && !a.lie && a.aim !== 'defend' && !(a.sea && a.sea.s !== 'land' && a.sea.s) && a.state === 'march' && hyp(a.x - c.x, a.z - c.z) < (c.alert > S.t ? FAR : 50) && hyp(a.x - c.x, a.z - c.z) > 24); if (e) { const us = this.levy9(c, 'defend').reduce((n, p) => n + (p.guard ? 1.5 : .7), 0) * (1 + c.age * .3) * (walled(c) ? 1.5 : 1.15), o = S.civ(e.civ), them = this.men(e).length * 1.5 * (1 + (o?.age || 0) * .3); if (us > them * .5) return void this.stand9(c, e); }
      }
      return old.guard.call(this, c);
    },
    fort9(a) { const c = a.dug9 && this.sim.civ(a.civ), f = c?.forts9?.find(f => Math.abs(f.x - a.dug9[0]) < .02 && Math.abs(f.z - a.dug9[1]) < .02); return f || null; },
    command(a, dt) {
      const S = this.sim, c = S.civ(a.civ), was = a.state; old.command.call(this, a, dt); if (!this.armies.includes(a) || !c) return;
      // whoever holds a line does not wander off it
      if (a.dug9 && a.hold) { const f = this.fort9(a); if (!f) a.dug9 = null; else { a.x = a.x9[0]; a.z = a.x9[1]; if (a.state === 'form' && !(a.en > 0)) a.dir = f.d; } } else if (a.dug9 && !a.hold) a.dug9 = null;
      // a commander with eyes in their head looks at what is waiting before giving the order
      if (a.aim !== 'defend' && was === 'march' && (a.state === 'form' || a.state === 'siege') && !a.saw9 && !a.night && !a.small) { a.saw9 = 1; const foe = S.civ(a.foe), D = this.armies.filter(e => e.civ === a.foe && e.aim === 'defend'), n = this.men(a).length, m = D.reduce((s, e) => s + this.men(e).length, 0), cap = S.byId.get(a.cap), k = n * (1 + c.age * .3) / Math.max(1, m * (1 + (foe?.age || 0) * .3) * (walled(foe || c) ? 1.4 : D.some(e => e.dug9) ? 1.2 : 1)); if (k < (cap && (is(cap, 'brave') || is(cap, 'hot-tempered')) ? .4 : .62) && cap?.id !== S.me) { S.note(`${cap ? cap.name : 'The commander'} of the ${c.name} looks at the defenses of ${foe?.name} for a long time, and turns the army around.`, c, a.x, a.z, 'war'); S.moment('siege', a.x, a.z, 6, `The ${c.name} turn back before ${foe?.name}`, a.cap); this.home(a); } }
    },
    soldier(p, a, dt) {
      const S = this.sim; if (a.dug9 && a.hold && (a.state === 'form' || a.state === 'fight') && p.id !== S.me && !p.run && !(p.stun > 0) && !(p.burn > 0) && !p.shy9 && !p.fall8 && !p.vic8) { const f = this.fort9(a);
        if (f) {
          // there is still time: finish the line
          if (a.state === 'form' && (!(a.en > 0) || hyp(a.ex - a.x, a.ez - a.z) > 13)) { const i = this.gap9(f, p); if (i >= 0) { p.hit = (p.hit || 0) - dt; p.job = 'war'; p.pose = 0; this.raise9(f, i, p, dt); return; } }
          const n = f.L.length, q = p.sq * 7 + p.sl, s = f.L[p.id === a.cap ? n >> 1 : (q * 4 + (q / n | 0)) % n], back = p.bow ? .95 + (q % 2) * .2 : .4 + (q / n | 0) * .3, o = ((q / n | 0) % 2 ? .24 : -.2), x = s[0] - Math.sin(s[2]) * back + Math.cos(s[2]) * o, z = s[1] - Math.cos(s[2]) * back - Math.sin(s[2]) * o, off = hyp(x - p.x, z - p.z), e = p.foe && S.byId.has(p.foe.id) && !p.foe.down ? hyp(p.foe.x - p.x, p.foe.z - p.z) : 99;
          if (!p.sw && !p.nock && (off > 1.5 && e > .7 || !p.bow && e > .95)) { p.job = 'war'; p.hit = (p.hit || 0) - dt; p.anim = null; if ((p.sk9 = (p.sk9 || 0) - dt) < 0) { p.sk9 = .3; let b = null, d = 1.3; for (const v of this.foesOf?.get(a.id) || []) if (!v.down && S.byId.has(v.id)) { const u = hyp(v.x - p.x, v.z - p.z); if (u < d) { d = u; b = v; } } if (b) { p.foe = b; p.seek = .5; } } if (off > .14) { p.pose = 0; this.steer(p, x, z, off > 3 ? 2.1 : 1.3, dt); } else { p.mv = 0; p.pose = p.bow ? 3 : 5; p.dir = f.d; } return; }
        } }
      // getting past the stakes takes time, and somebody has to pull them out
      if (a.aim !== 'defend' && (a.state === 'fight' || a.state === 'form' || a.state === 'march' || a.state === 'sack') && !p.tank) { const F = S.civ(a.foe)?.forts9; if (F?.length) for (const f of F) { if (Math.abs(f.x - p.x) > 6 || Math.abs(f.z - p.z) > 6) continue; for (const s of f.L) { if (s[3] < .3) continue; const dx = p.x - s[0], dz = p.z - s[1]; if (dx * dx + dz * dz > .5) continue; const u = dx * Math.cos(s[2]) - dz * Math.sin(s[2]), v = dx * Math.sin(s[2]) + dz * Math.cos(s[2]); if (Math.abs(u) > .44 || Math.abs(v) > .22) continue; const x = p.x, z = p.z; old.soldier.call(this, p, a, dt); if (!p.stun && S.byId.has(p.id)) { p.x = x + (p.x - x) * .3; p.z = z + (p.z - z) * .3; } s[3] = Math.max(0, s[3] - dt * .09); if (s[3] < .3) { s[3] = 0; S.fx.push({ kind: 'dust', x: s[0], z: s[1], n: 5 }); } return; } } }
      return old.soldier.call(this, p, a, dt);
    },
    // the nearest piece of the line that is not finished and has room for another pair of hands
    gap9(f, p) { let b = -1, d = 99; for (let i = 0; i < f.L.length; i++) { const s = f.L[i]; if (s[3] >= 1) continue; const e = hyp(s[0] - p.x, s[1] - p.z) + ((s.by9 || 0) > this.sim.t && s.w9 !== p.id ? 2.5 : 0); if (e < d) { d = e; b = i; } } if (b >= 0) { const s = f.L[b]; Object.defineProperty(s, 'by9', { value: this.sim.t + .5, writable: true, configurable: true, enumerable: false }); Object.defineProperty(s, 'w9', { value: p.id, writable: true, configurable: true, enumerable: false }); } return b; },
    raise9(f, i, p, dt) {
      const S = this.sim, s = f.L[i], x = s[0] - Math.sin(s[2]) * .34 + (p.id % 3 - 1) * .16, z = s[1] - Math.cos(s[2]) * .34; if (hyp(x - p.x, z - p.z) > .3) { p.anim = null; this.steer(p, x, z, 1.7, dt); return false; } p.mv = 0; p.dir = Math.atan2(s[0] - p.x, s[1] - p.z); p.anim = (p.id + (S.t / 3 | 0)) % 2 ? 'hammer' : 'gather'; s[3] = Math.min(1, s[3] + dt / 11); if (S.rand() < dt * .02) S.lives.say(p, pickOf(SAY.dig, S.rand), 4); return s[3] >= 1;
    },
    // a slight edge for people who fight from behind something
    cover9(p) { if (!p?.army) return false; if (p.post && p.up > .1) return true; const a = this.army(p.army), f = a && a.hold && this.fort9(a); return !!f && f.L.some(s => s[3] > .5 && Math.abs(s[0] - p.x) < 1.4 && Math.abs(s[1] - p.z) < 1.4); },
    wound(q, dmg, p, c, how, ...r) { if (dmg > 0 && !how) { if (this.cover9(q)) dmg *= .84; if (p && p !== q && this.cover9(p)) dmg *= 1.1; } return old.wound.call(this, q, dmg, p, c, how, ...r); },
    second() {
      old.second.call(this); const S = this.sim; if ((this.tk9 = (this.tk9 || 0) + 1) % 5) return; S.later(() => {
        for (const c of S.towns()) { if (!c.forts9?.length && !this.foes(c).length) continue; const E = this.foes(c), so = S.society;
          if (c.forts9) c.forts9 = c.forts9.filter(f => !f.field || S.t - f.t < YEAR * .7); for (const f of c.forts9 || []) f.L = f.L.filter(s => !S.world.at[S.world.tile(s[0], s[1])]); if (!E.length) { c.hold9 = ''; for (const f of c.forts9 || []) if (S.t - f.t > YEAR * .4) for (const s of f.L) s[3] = Math.max(0, s[3] - .06); if (c.forts9) c.forts9 = c.forts9.filter(f => S.t - f.t < YEAR * .4 || f.L.some(s => s[3] > 0)); continue; }
          // a town at war without walls does not wait for the horns
          if (walled(c) || so.danger(c) || c.broke > S.t || c.wood < 5) continue; const foe = E.filter(o => this.reach(c, o)).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0]; if (!foe) continue; let f = c.forts9?.find(f => f.foe === foe.id); if (!f) { if (c.try9 > S.t) continue; c.try9 = S.t + 90; f = this.line9(c, foe.x, foe.z); if (!f) continue; f.foe = foe.id; S.note(`${c.name} sets up ${WORD(c)} on the road to ${foe.name}.`, c, f.x, f.z, 'war'); } f.t = S.t; if (this.shut9(f) >= .98) continue;
          const on = S.people.filter(p => p.civ === c.id && p.plot?.k === 'dig9').length; if (on < 5) { const L = S.folk(c).filter(p => p.age > 15 && p.age < 60 && p.id !== S.me && !p.me.due && !p.babe && !p.carry && so.free(p) && p.hp > .6 && hyp(p.x - f.x, p.z - f.z) < 26).sort((a, b) => b.guard - a.guard).slice(0, 5 - on); for (const p of L) { c.wood = Math.max(0, c.wood - .35); so.begin(p, { k: 'dig9', x: f.x, z: f.z }); } }
        }
        // a war nobody can fight any more ends
        for (const r of Object.values(this.rel)) { if (r.s !== 'war') continue; const a = S.civ(r.a), b = S.civ(r.b); if (!a || !b || a.gone || b.gone || this.armies.some(x => (x.civ === a.id && x.foe === b.id || x.civ === b.id && x.foe === a.id) && x.state !== 'back') || this.missions.some(m => m.kind === 'peace' && (m.from === a.id && m.to === b.id || m.from === b.id && m.to === a.id))) continue; const y = (S.t - (r.since || 0)) / YEAR, D = r.dead || [0, 0], wa = D[0] / Math.max(10, a.pop), wb = D[1] / Math.max(10, b.pop), idle = (a.rest9 > S.t || !!a.hold9) && (b.rest9 > S.t || !!b.hold9); if (y < .7 || !r.moved8 && y < 2.4) continue;
          if (y > 5 || y > 3 && idle) { this.peace(a, b, `The war between the ${a.name} and the ${b.name} dies down. Neither side has the strength or the will to go on.`); continue; } if (S.rand() < (clamp((y - 1) * .25, 0, .8) + (wa + wb) * .9 + (idle ? .35 : 0)) * 10 / YEAR) { const w = wa >= wb ? a : b, o = w === a ? b : a; this.send(w, o, 'peace'); } }
      });
    },
  });
  P.on_dig9 = function (p, q, c, dt) { const W = this.sim.war, f = c?.forts9?.find(f => Math.abs(f.x - q.x) < .02 && Math.abs(f.z - q.z) < .02); if (!f || q.t > 90 || q.lost || this.danger(c)) return this.end(p); if (!q.at) { if (this.walk(p, q.x - Math.sin(f.d) * 1.2, q.z - Math.cos(f.d) * 1.2, .9, dt) || hyp(p.x - q.x, p.z - q.z) < 4 || p.stuck > 3) q.at = 1; return; } const i = W.gap9(f, p); if (i < 0) { if (this.R() < .3) this.say(p, pickOf(['Let them try.', 'That will slow them down.', 'I hope we never need it.'], this.R), 4); return this.end(p); } W.raise9(f, i, p, dt); };
}
