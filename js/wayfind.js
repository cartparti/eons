// Take me there. Pick a place while playing as someone and they find the way themselves, on foot or in the saddle,
// with an arrow, the distance and the time still to go. Touching the walking stick takes the reins back at once.
import { N } from './config.js';
import { tradeName } from './modern.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), turn = a => Math.atan2(Math.sin(a), Math.cos(a)), M = 5.8; // one square is about this many meters
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l7.500 18L12 16l-7.500 4z"/></svg>', CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="s" d="M5 5l14 14M19 5L5 19"/></svg>';
export const far49 = d => { const m = d * M; return m < 1000 ? `${Math.max(5, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`; };
export const NAMES49 = { house: 'a house', hall: 'the town hall', shrine: 'the temple', camp: 'the training camp', post: 'the outpost', farm: 'the field', field: 'the field', orchard: 'the orchard', ranch: 'the ranch' };
export const named49 = (s, b) => b.cal || b.nm || NAMES49[b.kind] || (t => t ? 'the ' + t.charAt(0).toLowerCase() + t.slice(1) : 'the building')(tradeName(b.kind, b.age));
// ---- the way: squares first, then the corners cut wherever the ground between is open
export function route49(w, x0, z0, x1, z1) {
  const g = home49(w, x0, z0); if (!g) return null; const L = w.path(g[0], g[1], x1, z1, 120000); return L && g[2] ? [[g[0], g[1]], ...L] : L;
}
// from a doorway or a ford the way begins at the nearest open square
export function home49(w, x, z) { if (w.region[w.tile(x, z)]) return [x, z, 0]; let o = null, bd = 9; w.each(x, z, 2.6, (i, j, k, d) => { if (w.region[k] && !w.block[k] && d < bd) { bd = d; o = [i + .5, j + .5, 1]; } }); return o; }
const open = (w, x0, z0, x1, z1) => { const d = hyp(x1 - x0, z1 - z0) || 1, a = (z1 - z0) / d * .28, b = -(x1 - x0) / d * .28; return w.clear(x0, z0, x1, z1) && w.clear(x0 + a, z0 + b, x1 + a, z1 + b) && w.clear(x0 - a, z0 - b, x1 - a, z1 - b); };
// one step along a trip. Gives the direction to walk in, 'there', or 'lost'
export function steer49(T, w, p, dt) {
  const L = T.L; if (hyp(T.x - p.x, T.z - p.z) < T.r) return 'there'; if (!L.length) { if (T.tries > 3) return 'lost'; T.tries++; T.L = route49(w, p.x, p.z, T.x, T.z) || []; if (!T.L.length) return 'lost'; return steer49(T, w, p, dt); }
  if ((T.look -= dt) <= 0) { T.look = .2; while (L.length > 1 && hyp(L[0][0] - p.x, L[0][1] - p.z) < .6) L.shift(); for (let n = Math.min(4, L.length - 1); n > 0; n--) if (hyp(L[n][0] - p.x, L[n][1] - p.z) < 5 && open(w, p.x, p.z, L[n][0], L[n][1])) { L.splice(0, n); break; } T.left = L.reduce((a, q, i) => a + (i ? hyp(q[0] - L[i - 1][0], q[1] - L[i - 1][1]) : hyp(q[0] - p.x, q[1] - p.z)), 0); }
  if (L.length === 1 && hyp(L[0][0] - p.x, L[0][1] - p.z) < .35) return 'there';
  // getting nowhere: step to one side, then look for another way
  const d = T.left; if (d < T.best - .2) { T.best = d; T.still = 0; T.tries = 0; } else T.still += dt; if (T.still > 4) { T.still = 0; T.best = 1e9; if (++T.tries > 3) return 'lost'; const n = route49(w, p.x, p.z, T.x, T.z); if (n) T.L = n; }
  const q = T.L[0], a = Math.atan2(q[0] - p.x, q[1] - p.z) + (T.still > 1 ? (T.tries + (T.still * .7 | 0)) % 2 ? 1.1 : -1.1 : 0); return { x: Math.sin(a), z: Math.cos(a) };
}
// where the camera can stand behind the walker without a house in between
export function behind49(w, p, far, at = p.dir + 3.1416) { const shut = a => { let n = 0; for (let r = .7; r < Math.min(far, 7); r += .45) { const k = w.tile(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r); if (w.block[k] || w.at[k] && !w.at[k].yd) n += r < 3 ? 2 : 1; } return n; }; let o = at, bv = 1e9; for (const d of [0, .45, -.45, .9, -.9, 1.4, -1.4, 2, -2]) { const v = shut(at + d) * 1.2 + Math.abs(d) * .8; if (v < bv) { bv = v; o = at + d; } } return o; }
export function wayfind(Hero) {
  const P = Hero.prototype, old = { end: P.end, fight: P.fight, tap: P.tap };
  Object.assign(P, {
    // o: r how near is near enough, id somebody to follow, then what to do on arrival
    go9(x, z, name, o = {}) {
      const { X } = this, s = X.sim, p = this.p, w = s.world; if (!p) return false; this.goal = null; this.chip49(); const no = t => { X.play.no?.(); this.tip(t); return false; };
      if (p.down) return no('You are too badly hurt to walk.'); if (p.deep) return no('Go outside first.'); if (p.sea) return no('You are at sea.'); if (s.fight) this.fight(false); if (['labour', 'held', 'cell', 'chained', 'led', 'buried', 'accused'].includes(p.plot?.k)) return no('You cannot leave right now.');
      x = Math.max(1, Math.min(N - 1, x)); z = Math.max(1, Math.min(N - 1, z)); const r = o.r || .7; if (hyp(x - p.x, z - p.z) < r) { o.then?.(); this.tip('You are already there.'); return true; }
      let L = null; const B = w.at[w.tile(x, z)], tries = [[x, z]]; if (B && !B.yd) tries.unshift(s.step9(B, .3)); for (const d of [1, 2, 3]) for (let a = 0; a < 8; a++) tries.push([x + Math.sin(a * .785) * d, z + Math.cos(a * .785) * d]);
      const g0 = home49(w, p.x, p.z), R0 = g0 && w.region[w.tile(g0[0], g0[1])]; for (const [a, b] of tries) { const k = w.tile(a, b); if (w.block[k] || w.wd[k] > .35 || w.region[k] !== R0) continue; L = route49(w, p.x, p.z, a, b); if (L) { x = a; z = b; break; } }
      if (!L) return no(`There is no way to ${name} over land. For other shores, open Do and choose Travel to a town.`); this.trip = { x, z, r, name, L, id: o.id, then: o.then, best: 1e9, still: 0, tries: 0, look: 0, left: 1e9, hp: p.hp, v: p.rd47 ? 2.2 : 1, chk: 0 }; s.auto = false; X.close(); X.play.tap(); this.tripUi(); return true;
    },
    stop9(t) { if (!this.trip) return; this.trip = null; const s = this.X.sim; if (s.inp) s.inp = { x: 0, z: 0 }; if (this.quick9) { this.quick9 = 0; this.X.setSpeed(1); } if (this.X.view.aim?.trip) this.X.view.aim = null; this.tripUi(); if (t) this.tip(t); },
    // called with every picture, after the stick was read. moved: the player steers
    trip9(dt, moved) {
      { const A = this.X.sim.ask61; if (A?.go && !this.X.open) { const g = A.go; A.go = null; this.go9(g[0], g[1], g[2], { r: .5 }); } }
      const T = this.trip, p = this.p, { X } = this, s = X.sim, w = s.world, v = X.view; if (!T) return; if (moved) return this.stop9(); if (s.fight || this.D6 || p.down || p.deep || p.sea || p.hid || X.open === 'talk') return this.stop9();
      const q = T.id && s.byId.get(T.id); if (T.id && !q) return this.stop9(`${T.name} is no longer there.`); if (q && hyp(q.x - T.x, q.z - T.z) > 2 && !q.deep && s.t > T.chk) { T.chk = s.t + 2; const L = route49(w, p.x, p.z, q.x, q.z); if (L) { T.L = L; T.x = q.x; T.z = q.z; T.best = 1e9; } }
      if (p.hp < T.hp - .025) return this.stop9('You are being hurt! You stop to see what is going on.'); T.hp = Math.max(T.hp - dt * .002, p.hp);
      if (s.t > (T.eye || 0)) { T.eye = s.t + .6; const e = s.people.find(o => !o.deep && !o.down && (o.army || o.plot?.id === p.id) && hyp(o.x - p.x, o.z - p.z) < 6 && s.war.hostile(o.civ, p.civ)); if (e && T.foe !== e.civ) { this.foe49 = this.foe49 || {}; if (!(this.foe49[e.civ] > s.t)) { this.foe49[e.civ] = s.t + 40; return this.stop9('Enemies close by! You stop.'); } } }
      if (p.plot && p.plot.k !== 'self' || p.plot?.do) { /* busy with something: moving on ends it */ }
      const g = steer49(T, w, p, dt * (X.speed || 1)); if (g === 'there') { const { then, name } = T; this.stop9(); X.news(`You have reached ${name}.`, null, true); then?.(); return; } if (g === 'lost') return this.stop9(`You cannot find a way to ${T.name} from here.`); if (X.speed) s.inp = g;
      const d = hyp(p.x - (T.px ?? p.x), p.z - (T.pz ?? p.z)); T.px = p.x; T.pz = p.z; if (X.speed && dt > 0 && d < 3) T.v += (d / dt - T.v) * Math.min(1, dt * .5);
      if (hyp(T.x - p.x, T.z - p.z) < 26) v.aim = { x: T.x, z: T.z, r: .42 + Math.sin(performance.now() / 260) * .04, trip: 1 }; else if (v.aim?.trip) v.aim = null;
      if (!v.eyes && !this.lookT && X.open !== 'map') { if ((T.camT = (T.camT || 0) - dt) <= 0) { T.camT = .35; T.yaw = behind49(w, p, v.look.td); } let e = turn(T.yaw - v.look.tyaw); if (Math.abs(e) < 2.9) v.look.tyaw += e * Math.min(1, dt * .8); } else if (v.eyes && !this.lookT) v.hy += turn(p.dir - v.hy) * Math.min(1, dt * 2);
      const a = v.eyes ? v.hy : v.look.tyaw + 3.1416, b = turn(Math.atan2(T.x - p.x, T.z - p.z) - a); if (this.arrow) this.arrow.style.transform = `rotate(${(-b * 57.3).toFixed(0)}deg)`;
      if ((this.tripT -= dt) <= 0) { this.tripT = .5; this.tripText(); }
    },
    tripText() { const T = this.trip; if (!T || !this.tripB) return; const s = T.v > .05 ? T.left / T.v : 0, t = s > 90 ? `, ${Math.round(s / 60)} min` : s > 40 ? ', 1 min' : s ? ', soon there' : ''; this.tripB.textContent = far49(T.left > 1e8 ? hyp(T.x - this.p.x, T.z - this.p.z) : T.left) + t; },
    tripUi() {
      const { X } = this, { el, btn } = X; if (!this.tripE) { const E = this.tripE = el('div', 'trip49'), t = el('div'); this.arrow = el('i'); this.arrow.innerHTML = ARROW; this.tripN = el('b'); this.tripB = el('span'); t.append(this.tripN, this.tripB); this.fast49 = btn('1×', () => { X.play.tap(); this.quick9 = !this.quick9; X.setSpeed(this.quick9 ? 3 : 1); this.fast49.textContent = this.quick9 ? '3×' : '1×'; this.fast49.classList.toggle('on', !!this.quick9); }); this.fast49.setAttribute('aria-label', 'Walk faster'); const x = btn('', () => { X.play.tap(); this.stop9(); }); x.innerHTML = CROSS; x.setAttribute('aria-label', 'Stop here'); E.append(this.arrow, t, this.fast49, x); this.box.querySelector('.side9').append(E); }
      const T = this.trip; this.tripE.hidden = !T; this.box.classList.toggle('going', !!T); if (T) { this.tripN.textContent = T.name.charAt(0).toUpperCase() + T.name.slice(1); this.tripT = .5; this.tripText(); this.fast49.textContent = this.quick9 ? '3×' : '1×'; this.fast49.classList.toggle('on', !!this.quick9); }
    },
    // ---- a tap on the ground offers the walk, and leaves again by itself when it was not meant
    chip49() { clearTimeout(this.chipT); this.chip?.remove(); this.chip = null; },
    tapped(g, sx, sy) {
      this.chip49(); const { X } = this, s = X.sim, p = this.p, w = s.world; if (!p || p.deep || s.fight || X.open || g.x < 1 || g.z < 1 || g.x > N - 1 || g.z > N - 1) return; const k = w.tile(g.x, g.z), B = w.at[k], b = B && !B.yd && B.done >= 1 ? B : null; if (!b && w.wd[k] > .35) return; const d = hyp(g.x - p.x, g.z - p.z); if (d < .8) return;
      const c = this.chip = X.btn(b ? `Go to ${named49(s, b)}` : 'Walk here', () => { this.chip49(); this.go9(g.x, g.z, b ? named49(s, b) : 'the spot', b ? { r: .5 } : { r: .4 }); }, 'walk49'); c.append(X.el('small', '', far49(d))); this.box.append(c); const W = innerWidth, n = c.offsetWidth || 120; c.style.left = Math.max(10, Math.min(W - n - 10, sx - n / 2)) + 'px'; c.style.top = Math.max(70, sy - 62) + 'px'; this.chipT = setTimeout(() => this.chip49(), 3200);
    },
    // ---- everywhere worth going to, nearest and dearest first
    spots49() {
      const s = this.X.sim, p = this.p, c = s.civ(p.civ), m = p.me, L = [], F = [], seen = new Set(), d = (x, z) => hyp(x - p.x, z - p.z), add = (l, n, t, x, z, o = {}) => { const k = `${x.toFixed(1)},${z.toFixed(1)}`; if (d(x, z) < 1 || seen.has(k) && !o.id) return; seen.add(k); l.push([n, t, x, z, o, d(x, z)]); }, door = b => s.step9(b, .3), B = s.builds.filter(b => b.civ === p.civ && b.done >= 1);
      const scene = c?.tp8?.on?.sc; if (scene) add(L, s.scene49(c.id)?.title || 'What everyone is talking about', 'Happening right now', scene.x + Math.sin(scene.d) * 1.1, scene.z + Math.cos(scene.d) * 1.1, { r: .8 });
      const home = B.find(b => b.kind === 'house' && (b.own === p.id || b.own === m.mate?.[0] || b.own === m.mom?.[0] || b.own === m.dad?.[0])); if (home) add(L, 'Home', home.cal || 'Your own front door', ...door(home), { r: .5 });
      let w = null; try { w = s.work9?.(p, c); } catch {} const wb = w && s.builds.find(b => b.id === w[3]); if (wb && wb.done >= 1) add(L, 'Your work', named49(s, wb), ...door(wb), { r: .5 });
      const kin = (q, t) => q && !q.deep && !q.sea && q.id !== p.id && add(L, q.name, t, q.x, q.z, { id: q.id, r: 1.2, then: () => this.approach(q) }); kin(s.byId.get(m.mate?.[0]), 'Your partner'); if (!m.mate) kin(s.byId.get(m.love?.id), 'Someone you are seeing'); for (const k of (m.kids || []).slice(0, 4)) { const q = s.byId.get(k[0]); kin(q, q?.me.sex ? 'Your daughter' : 'Your son'); }
      const on = c?.ep9?.on; if (on) add(L, 'The great work', `${c.name} is building it together`, on.x, on.z, { r: 2.6 }); for (const f of (s.favs || []).slice(0, 4)) { const q = s.byId.get(f.id); kin(q, 'A favorite of yours'); }
      const near = k => B.filter(b => k.includes(b.kind)).sort((a, b) => d(a.x, a.z) - d(b.x, b.z))[0], U = l => l.charAt(0).toUpperCase() + l.slice(1); for (const k of [['hall'], ['store'], ['healer', 'clinic'], ['shrine'], ['tavern'], ['restaurant', 'cookhouse', 'bakery'], ['smith', 'armory', 'weaponsmith'], ['school', 'library'], ['camp']]) { const b = near(k); if (b) add(F, U(named49(s, b).replace(/^the |^a /, '')), c.name, ...door(b), { r: .6 }); }
      const T = s.civs.filter(o => !o.gone && !o.trek && o.id !== p.civ).map(o => [o.name, s.war.foes(c || o).includes(o) ? 'You are at war with them' : s.regard?.(o) || 'Another town', o.x, o.z, { r: 3, foe: s.war.foes(c || o).includes(o) }, d(o.x, o.z)]).sort((a, b) => a[5] - b[5]); if (c && !c.trek && d(c.x, c.z) > 14) T.unshift([c.name, 'Your own town', c.x, c.z, { r: 3 }, d(c.x, c.z)]); return { near: L, town: F, far: T };
    },
    where49() {
      const { X } = this, { el, btn } = X, p = this.p; if (!p) return; X.play.tap(); const S = this.spots49(), list = L => { const o = el('div', 'list'); for (const [n, t, x, z, q, d] of L) { const b = btn('', () => { const go = () => this.go9(x, z, n, q); q.foe ? X.ask(`Walk into ${n}?`, 'You are at war with them. They will attack you on sight.', 'Go anyway', go) : go(); }, 'line'), m = el('div', 'txt'), e = el('div', 'end'); m.append(el('b', '', n), el('span', '', t)); e.append(el('b', '', far49(d))); b.append(m, e); o.append(b); } return o; }, H = t => el('h3', '', t);
      X.openSheet('do', 'Take me there', [el('p', 'lead', p.me.mnt9 && !p.rd47 ? 'You find the way yourself. It goes much faster if you get on your mount first.' : 'You find the way yourself. Move the stick to stop. You can also tap the ground.'), btn('Choose on the map', () => X.map(), 'wide main'), ...(S.near.length ? [H('Yours'), list(S.near)] : []), ...(S.town.length ? [H('In town'), list(S.town)] : []), ...(S.far.length ? [H('Other towns'), list(S.far)] : [])]);
    },
    end(q) { this.chip49(); this.stop9(); return old.end.call(this, q); },
    fight(...a) { this.chip49(); if (this.trip && (a.length ? a[0] : !this.X.sim.fight)) this.stop9(); return old.fight.apply(this, a); },
  });
}
