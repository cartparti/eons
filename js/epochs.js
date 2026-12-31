// An age is more than a date: the great works a town finishes together before it can move on, and what its people do with their days meanwhile.
import { N, YEAR, AGES } from './config.js';
import { WORKS8, PLAY8 } from './epochlist.js';
import { knows, lift } from './growth.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0], r2 = v => Math.round(v * 100) / 100;
export const NEED8 = 4, OPEN8 = new Set(['0.2', '0.3', '0.5', '1.1', '1.5', '2.5', '3.2', '3.4', '3.5', '4.1', '4.5', '6.2', '6.4', '7.0', '7.2', '7.4']);
// the older works give way as a town grows, all but the first of each age
export const stands8 = (c, m) => !m[8] && (m[0] >= c.age - 2 || m[7]);
const SAY = { go: ['Who will help me? We could finish it this year.', 'My father talked about this. Now we do it.', 'Bring rope. Bring everybody.', 'If we all lift, it is not heavy.'], work: ['A little to the left. No, the other left.', 'Hold it! Hold it... good.', 'My back will remember this.', 'It is starting to look like something.', 'Who measured this?', 'Careful, careful!', 'The children will ask who built it.', 'One more, then we rest.'], done: ['We did it! Look at it!', 'It stands! It really stands!', 'Come here, all of you! Come and look!', 'I will tell my grandchildren about today.'] };
const PART = { early: 'the early years', mid: 'the middle years', late: 'the late years' };
export function epochs(Sim, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, old = { town: P.town, clear: S0.clear, around: S0.around, deed: S0.deed, block: S0.blockWalls };
  DO.epo8 = (p, q, S) => { const o = S.civ(p.civ)?.ep9?.on; return o ? WORKS8[o.a][o.i][1] : 'Helping with the great work'; };
  DO.play8 = (p, q) => q.m ? WORKS8[q.m[0]][q.m[1]][9] : PLAY8[q.a]?.[q.i]?.[1] || 'Passing the time';
  Object.assign(S0, {
    made8(c) { return (c.mk9 || []).filter(m => m[0] === c.age).length; },
    // great works still wanted before the next age, leaving out those this land has no place for
    left48(c) { return Math.max(0, Math.min(NEED8, 6 - (c.ep9?.no?.length || 0)) - this.made8(c)); },
    // how far into its age a people is
    part8(c) { const n = AGES[c.age + 1], f = n ? (c.know - AGES[c.age].need) / (n.need - AGES[c.age].need) : .5; return PART[f < .34 ? 'early' : f < .7 ? 'mid' : 'late']; },
    // where a great work goes: beside the square, at the edge of town, on the water, on a rise, or out on the land
    spot48(c, W) {
      const w = this.world, [lo, hi] = { heart: [3.5, 13], edge: [9, 19], water: [5, 27], hill: [9, 24], wild: [17, 27] }[W[2]], rad = W[12], n = Math.ceil(rad), at0 = w.tile(c.x, c.z); let reg = w.region[at0], best = null, bs = -1e9; if (!(reg > 0)) w.each(c.x, c.z, 4, (i, j, k) => { if (!(reg > 0) && w.region[k] > 0) reg = w.region[k]; });
      for (let k = 0; k < 760; k++) { const wide = k > 400 && W[2] !== 'water' ? 1 : 0; if (wide && best) break;
        const a = this.rand() * 6.283, d = lo + this.rand() * (hi - lo + wide * 11), i = Math.floor(c.x + Math.sin(a) * d), j = Math.floor(c.z + Math.cos(a) * d), x = i + .5, z = j + .5, t = j * N + i; if (i < 5 || j < 5 || i > N - 6 || j > N - 6 || w.region[t] !== reg) continue; let ok = 1, tree = 0, wet = 0, lo0 = 99, hi0 = -99;
        for (let v = -n; v <= n && ok; v++) for (let u = -n; u <= n; u++) { const q = t + v * N + u, h = w.th[q]; if (!w.canBuild(i + u, j + v) || w.road[q] || w.block[q] || w.rim[q] || w.trail[q] > (wide ? .8 : .5)) { ok = 0; break; } lo0 = Math.min(lo0, h); hi0 = Math.max(hi0, h); tree += w.tree[q]; } if (!ok || hi0 - lo0 > .5 + rad * .35 + wide * .3) continue;
        if (this.civs.some(o => (o.mk9 || []).some(m => stands8(o, m) && hyp(m[2] - x, m[3] - z) < WORKS8[m[0]][m[1]][12] + rad + .8))) continue; if ((c.statues || []).some(s => hyp(s[0] - x, s[1] - z) < rad + 1) || (c.yard && hyp(c.yard[0] - x, c.yard[1] - z) < rad + 2.6) || this.holy?.some(h => hyp(h.x - x, h.z - z) < 5)) continue;
        if (this.builds.some(b => Math.abs(b.x - x) < 4 && Math.abs(b.z - z) < 4 && hyp(b.x - x, b.z - z) < rad + 1)) continue; if (W[2] === 'water') { w.each(x, z, 3.4, (p, q, m) => { if (w.wd[m] > .2) wet++; }); if (wet < 3) continue; }
        const s = -(hi0 - lo0) * 5 - tree * .5 - d * (W[2] === 'wild' ? -.05 : .12) + (W[2] === 'hill' ? w.th[t] * 1.4 : 0) + Math.min(6, wet) * .3 + this.rand(); if (s > bs) { bs = s; best = [x, z]; }
      }
      return best && [...best, r2(W[2] === 'water' ? this.toward8(best) : Math.atan2(c.x - best[0], c.z - best[1]))];
    },
    toward8([x, z]) { let u = 0, v = 0; this.world.each(x, z, 3.6, (i, j, k) => { if (this.world.wd[k] > .2) { u += i + .5 - x; v += j + .5 - z; } }); return Math.atan2(u, v); },
    // what could be begun now
    open48(c) { const E = c.ep9; return WORKS8[c.age].map((W, i) => ({ W, i, done: (c.mk9 || []).some(m => m[0] === c.age && m[1] === i), on: E?.on?.i === i && E.on.a === c.age, known: knows(this, c, W[6]), no: !!E?.no?.includes(i) })); },
    begin48(c, i, p) {
      const E = c.ep9 || this.epoch8(c), W = WORKS8[c.age][i], so = this.society; if (!W) return 'Nobody knows how yet.'; if (E.on) return `They are still busy: ${WORKS8[E.on.a][E.on.i][0].toLowerCase()}.`; if (!knows(this, c, W[6])) return `Nobody knows ${W[6].toLowerCase()} yet.`; if (c.trek) return 'Find a home first.'; if (so.danger(c)) return 'Not while the town is in danger.'; const s = this.spot48(c, W); if (!s) { if (!p) (E.no = E.no || []).push(i); return 'There is no good place for it here.'; }
      E.on = { a: c.age, i, x: s[0], z: s[1], d: s[2], w: 0, by: p?.name || '', id: p?.id || 0, t: Math.round(this.t) }; const w = this.world, n = Math.ceil(W[12]); for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) { const k = w.tile(s[0] + u, s[1] + v); if (w.tree[k]) w.setTree(k, 0); }
      this.buildV++; if (p) { this.lives.say(p, pickOf(SAY.go, this.rand), 5); this.lives.log(p, `Called the town together: ${W[0].toLowerCase()}`); } this.note(`${p ? p.name : 'The town'} calls for help in ${c.name}: ${W[0].toLowerCase()}.`, c, s[0], s[1], 'peace'); E.go = 0; return '';
    },
    epoch8(c) { return c.ep9 = { a: c.age, nx: this.t + YEAR * (.4 + this.rand() * 1.2), no: [] }; },
    push48(c, n, p) { const o = c.ep9?.on; if (!o) return 1; o.w = r2(o.w + n * (c.culture.gift === 'builders' ? 1.2 : 1)); (o.who = o.who || {})[p.id] = 1; if (o.w >= WORKS8[o.a][o.i][5]) { this.done48(c, p); return 1; } return 0; },
    done48(c, p) {
      const E = c.ep9, o = E.on, W = WORKS8[o.a][o.i], L = this.lives, F = this.folk(c); E.on = null; E.nx = this.t + YEAR * (.7 + this.rand() * 1.3); c.mk9 = c.mk9 || []; c.mk9.push([o.a, o.i, o.x, o.z, o.d, this.year, o.by || p.name, c.mk9.some(m => m[0] === o.a) ? 0 : 1]); this.buildV++; this.blockWalls();
      const n = AGES[c.age + 1]; if (n) c.know = Math.min(n.need, c.know + (n.need - AGES[c.age].need) * .015); if (c.gov) c.gov.trust = clamp((c.gov.trust || .5) + .04, 0, 1); c.heat = Math.max(0, (c.heat || 0) - .1);
      for (const q of F) { if (o.who?.[q.id]) { L.log(q, `Helped build it: ${W[0].toLowerCase()}`); L.feel(q, 'Our hands made that', .3); if (hyp(q.x - o.x, q.z - o.z) < 4) q.act = { k: 'cheer', t: this.t }; } else if (W[7][0] === 'joy') L.feel(q, 'Our town is getting beautiful', .1); }
      const lead = this.byId.get(o.id) || p; L.say(lead, pickOf(SAY.done, this.rand), 6); this.fx.push({ kind: 'dust', x: o.x, z: o.z, n: 6 }); this.note(`${c.name} is done: ${W[0].toLowerCase()}. ${W[8]}.`, c, o.x, o.z, 'tech'); this.moment('wonder', o.x, o.z, 5, `${c.name} finishes a great work`, lead.id);
      for (const q of F) if (q.plot?.k === 'epo8') this.society.end(q); const h = o.who && this.me && o.who[this.me] && this.hero; if (h) { h.me.gold = (h.me.gold || 0) + 4; this.fx.push({ kind: 'earn', v: 4 }); this.tellYou(h, `It is finished. ${W[8]}.`); for (const q of F) if (q !== h && hyp(q.x - h.x, q.z - h.z) < 12) L.tie(q, h, .06); }
      if (!c.event && c.food > F.length * .8 && this.rand() < .5) this.society.start(c, 'harvest', o.x + Math.sin(o.d) * (W[12] + 1.1), o.z + Math.cos(o.d) * (W[12] + 1.1), null);
    },
    // one of the small things of the age, and what comes of it
    fruit8(p, a, i) {
      const T = PLAY8[a][i], [k, n] = T[5], c = this.civ(p.civ), L = this.lives, me = p.id === this.me, R = this.rand, pay = v => { p.me.gold = Math.max(0, r2((p.me.gold || 0) + v)); if (me) this.fx.push({ kind: 'earn', v }); }; let word = `“${T[6]}.”`;
      if (k === 'gold') pay(me ? n : n * .3); if (k === 'goldknow') { pay(me ? n : n * .3); c.know += .3; } if (k === 'food') this.gain(c, a < 1 ? 'veg' : i === 3 ? 'fish' : 'grain', me ? n : n * .5); if (k === 'know') c.know += me ? n : n * .2; if (k === 'hp') { p.hp = Math.min(1, p.hp + n); } if (k === 'gift' && me) { this.gift = (this.gift || 0) + 1; word += ' You have a gift to give.'; }
      if (k === 'luck') { const v = R() < .12 ? 8 : R() < .55 ? n : 0; pay(me ? v : v * .3); if (me) word = v > 5 ? 'Gold! A whole nugget!' : v ? word : 'Only sand.'; } if (k === 'bet') { const v = R() < .52 ? n : -n; if (me) { if (v < 0 && (p.me.gold || 0) < n) return 'You have nothing left to bet.'; pay(v); word = v > 0 ? 'You won!' : 'You lost.'; } L.feel(p, v > 0 ? T[6] : 'Not my day', v > 0 ? .15 : -.05); return me ? word : ''; }
      if (k === 'near') { let m = 0; for (const q of this.people) if (q !== p && q.civ === p.civ && Math.abs(q.x - p.x) < 4 && Math.abs(q.z - p.z) < 4 && q.age > 5 && !q.deep) { L.tie(q, p, n); L.tie(p, q, n * .5); if (++m > 5) break; } if (me) word += m ? ` ${m} ${m === 1 ? 'person' : 'people'} joined in.` : ' Nobody was around to see it.'; }
      L.feel(p, T[6], k === 'joy' ? n : .08); return word;
    },
    play8(p, i) {
      const c = this.civ(p.civ), a = c.age, T = PLAY8[a][i], w = this.world, so = this.society; if (p.army || p.mission) return 'You are with the army now.'; if (p.deep || p.sea || p.in) return 'Go outside first.'; if (p.down) return 'You cannot, right now.'; if (p.age < 5) return 'You are too small for that.'; if (!(p.pl8 === undefined || p.pl8 < this.t)) return 'Do something else for a moment first.'; let ok = T[2] === 'any' || T[2] === 'home';
      if (T[2] === 'home' && hyp(p.x - c.x, p.z - c.z) > 26) return `Go back to ${c.name} for that.`; if (T[2] === 'water') w.each(p.x, p.z, 2.6, (x, z, k) => { if (w.wd[k] > .15) ok = 1; }); if (T[2] === 'wood') w.each(p.x, p.z, 3.4, (x, z, k) => { if (w.tree[k] > .3) ok = 1; }); if (!ok) return T[2] === 'water' ? 'Walk to the water first.' : 'Walk to the trees first.';
      if (p.plot?.k !== 'self') { if (p.plot) so.end(p); so.begin(p, { k: 'self' }); } if (p.rd47) this.down9(p); p.plot.do = { say: T[1], anim: T[3], len: T[4], t: 0, n: 0, end: () => { p.pl8 = this.t + 4; this.tellYou(p, this.fruit8(p, a, i)); } }; return '';
    },
    clear(c, kind, x, z, ...r) { for (const o of this.civs) { if (o.gone || Math.abs(o.x - x) > 46 || Math.abs(o.z - z) > 46) continue; const add = kind === 'house' ? .8 : 1.3, e = o.ep9?.on; if (e && hyp(e.x - x, e.z - z) < WORKS8[e.a][e.i][12] + add) return false; for (const m of o.mk9 || []) if (Math.abs(m[2] - x) < 3 && Math.abs(m[3] - z) < 3 && stands8(o, m) && hyp(m[2] - x, m[3] - z) < WORKS8[m[0]][m[1]][12] + add) return false; } return old.clear.call(this, c, kind, x, z, ...r); },
    blockWalls() { old.block.call(this); const w = this.world; for (const c of this.civs) if (!c.gone) for (const m of c.mk9 || []) if (stands8(c, m) && !OPEN8.has(m[0] + '.' + m[1])) w.block[w.tile(m[2], m[3])] = c.id; },
    around(p) {
      const o = old.around.call(this, p); if (p.deep || p.sea || p.age < 6 || p.id !== this.me) return o; let n = 0; for (const c of this.civs) { if (c.gone || Math.abs(c.x - p.x) > 34 || Math.abs(c.z - p.z) > 34) continue; const e = c.ep9?.on; if (e && c.id === p.civ) { const W = WORKS8[e.a][e.i], d = hyp(e.x - p.x, e.z - p.z) - W[12]; if (d < 1.3) { o.push([Math.max(0, d) + .1, 'epo8', `Help: ${W[0].toLowerCase()}`, e]); n = 1; } } for (const m of c.mk9 || []) if (stands8(c, m)) { const W = WORKS8[m[0]][m[1]], d = hyp(m[2] - p.x, m[3] - p.z) - W[12]; if (d < .8) { o.push([Math.max(0, d) + .7, 'mark8', W[9], m]); n = 1; } } } if (n) o.sort((a, b) => a[0] - b[0]); return o;
    },
    deed(p, k, v) {
      if (k !== 'epo8' && k !== 'mark8') return old.deed.call(this, p, k, v); if (p.army || p.mission) return 'You are with the army now.'; const so = this.society, c = this.civ(p.civ); if (p.plot?.k !== 'self') { if (p.plot) so.end(p); so.begin(p, { k: 'self' }); } if (p.rd47) this.down9(p);
      if (k === 'epo8') { const W = WORKS8[v.a][v.i]; p.dir = Math.atan2(v.x - p.x, v.z - p.z); p.plot.do = { say: W[1], anim: W[3], len: 999, t: 0, n: 0, end() {}, tick: (q, dt) => { if (c.ep9?.on !== v) { if (q.plot) q.plot.do = null; q.anim = null; return; } q.mv = 0; q.anim = W[3]; this.dirt8(q, W); if (this.push48(c, dt * 2.2, q)) { if (q.plot) q.plot.do = null; q.anim = null; } } }; return ''; }
      const W = WORKS8[v[0]][v[1]]; p.dir = Math.atan2(v[2] - p.x, v[3] - p.z); p.plot.do = { say: W[9], anim: W[10], len: 7, t: 0, n: 0, end: () => { this.enjoy8(p, v); this.tellYou(p, `“${W[11]}.” Built in year ${v[5]}, led by ${v[6]}.`); } }; return '';
    },
    enjoy8(p, m) { const W = WORKS8[m[0]][m[1]], fresh = !(p.ej8 > this.t); p.ej8 = this.t + 60; this.lives.feel(p, W[11], fresh ? .12 : .02); if (fresh && W[7][0] === 'care') p.hp = Math.min(1, p.hp + .12); },
    dirt8(p, W) { if (this.t < (p.df8 || 0)) return; p.df8 = this.t + 1.2; if (['hammer', 'dig', 'hoe', 'wood'].includes(W[3])) this.fx.push({ kind: 'dirt', x: p.x + Math.sin(p.dir) * .25, z: p.z + Math.cos(p.dir) * .25, stone: W[3] === 'hammer' ? 1 : 0 }); },
  });
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R, w = S.world, L = S.lives; if (c.gone || c.trek) return; let E = c.ep9; if (!E) E = S.epoch8(c); if (c.know < AGES[c.age].need) c.know = AGES[c.age].need;
    // a new age is something people live through
    if (E.a !== c.age) { const on = E.on; if (on) for (const q of F) if (q.plot?.k === 'epo8') this.end(q); E = S.epoch8(c); S.blockWalls(); S.buildV++; const nm = AGES[c.age].name.replace(/^The /, 'the ').replace(/^[A-SU-Z]/, q => 'the ' + q.toLowerCase()); for (const p of F) if (p.age > 12) { L.log(p, `Saw ${nm} begin in ${c.name}`); L.feel(p, 'Nothing will be the way my parents knew it', .15); } if (!c.event && !this.danger(c)) this.start(c, 'harvest'); }
    if (c.gov && lift(S, c, 'gold') && R() < .012) { const p = pickOf(F, R); if (p?.age > 15) p.me.gold = r2((p.me.gold || 0) + 1 + lift(S, c, 'gold') * 10); }
    if (this.danger(c) || c.revolt) return; const o = E.on, dark = this.night;
    // a road or a flood took its place: the town moves it
    if (R() < .05 && c.mk9?.length) { const m = pickOf(c.mk9, R); if (stands8(c, m)) { const k = w.tile(m[2], m[3]); if (w.at[k] || w.road[k] || w.wd[k] > .3 || w.fire[k] > 1) { const s = S.spot48(c, WORKS8[m[0]][m[1]]); if (s) { m[2] = s[0]; m[3] = s[1]; m[4] = s[2]; } else m[8] = 1; S.blockWalls(); S.buildV++; } } }
    if (!o) { if (S.t < E.nx || dark || F.length < 7 || c.food < F.length * .25 || S.war.foes(c).length && R() < .9) return; const can = S.open48(c).filter(q => !q.done && q.known && !q.no); if (!can.length) { E.nx = S.t + YEAR * .5; return; } const q = pickOf(can, R), lead = S.realm.ruler(c), who = lead && lead.id !== S.me && !lead.army && !lead.mission && R() < .5 ? lead : F.filter(p => p.age > 17 && p.age < 66 && p.id !== S.me && this.free(p))[0]; if (!who) return; if (S.begin48(c, q.i, who)) E.nx = S.t + 30; return; }
    const W = WORKS8[o.a][o.i]; { const k = w.tile(o.x, o.z); if (w.at[k] || w.wd[k] > .4) { E.on = null; E.nx = S.t + YEAR * .3; return; } } if (dark || c.food < F.length * .12 || S.weather.threat(o.x, o.z) > .6) return;
    const on = F.filter(p => p.plot?.k === 'epo8'), want = Math.min(W[4], Math.max(2, Math.round(F.length * .16))); if (on.length >= want) return; const used = new Set(on.map(p => p.plot.n));
    const can = F.filter(p => p.age > 13 && p.age < 68 && p.id !== S.me && !p.sick && !p.carry && !p.babe && !p.me.due && p.job !== 'event' && !p.army && !p.mission && !p.deep && !p.sea && !p.in && p.hp > .5 && p.me.full > .25 && !(p.ep8 > S.t) && (this.free(p) || this.idle(p) && !['construct', 'fish', 'field', 'dine', 'home', 'attend'].includes(p.plot?.k)) && hyp(p.x - o.x, p.z - o.z) < 34).sort((a, b) => (b.id === o.id) - (a.id === o.id) || hyp(a.x - o.x, a.z - o.z) - hyp(b.x - o.x, b.z - o.z));
    for (const p of can.slice(0, Math.min(2, want - on.length))) { let n = 0; while (used.has(n)) n++; used.add(n); if (p.plot) this.end(p); this.begin(p, { k: 'epo8', n }); }
  };
  P.on_epo8 = function (p, q, c, dt) {
    const S = this.sim, o = c.ep9?.on; if (!o || q.t > 95 || this.night && q.t > 4 || p.me.full < .1) { p.ep8 = S.t + 12; return this.end(p); } const W = WORKS8[o.a][o.i];
    if (!q.at) { const a = q.n * 6.283 / W[4] + .5, r = W[12] + .28; if (this.walk(p, o.x + Math.sin(a) * r, o.z + Math.cos(a) * r, S.gait ? S.gait(p) : 1, dt) || hyp(p.x - o.x, p.z - o.z) < r + .25 || p.stuck > 2 && hyp(p.x - o.x, p.z - o.z) < r + 1.2) q.at = q.t; else if (q.lost || q.t > 60) { p.ep8 = S.t + 40; return this.end(p); } return; }
    p.mv = 0; p.dir = Math.atan2(o.x - p.x, o.z - p.z); const u = (q.t + p.id * 1.7) % 11; p.mat = 0; p.anim = u < 7.4 ? W[3] : u < 9 ? 'gather' : u < 10 ? 'brow' : 'stand'; if (u < 9) S.dirt8(p, W); if (!(q.sd > S.t)) { q.sd = S.t + 9 + this.R() * 16; if (this.R() < .5) S.lives.say(p, pickOf(SAY.work, this.R), 4); } S.push48(c, dt * 1.7, p);
  };
  // people with nothing to do pass the time the way their age does
  { const town = P.town; P.town = function (c, F) {
    town.call(this, c, F); const S = this.sim, R = this.R; if (c.gone || c.trek || this.night || this.danger(c) || c.revolt || R() > .22) return; const busy = F.reduce((n, p) => n + (p.plot?.k === 'play8'), 0); if (busy > F.length * .1) return; const can = F.filter(p => p.age > 6 && p.id !== S.me && this.free(p) && p.job !== 'event' && !p.guard && !p.babe && !p.deep && !p.sea && !p.in && !(p.pl8 > S.t) && hyp(p.x - c.x, p.z - c.z) < 20); if (!can.length) return; const p = pickOf(can, R), w = S.world;
    const M = (c.mk9 || []).filter(m => stands8(c, m)); if (M.length && R() < .45) { const m = pickOf(M, R), W = WORKS8[m[0]][m[1]], a = R() * 6.283, r = W[12] + .3; return this.begin(p, { k: 'play8', m: [m[0], m[1]], fx: m[2], fz: m[3], x: m[2] + Math.sin(a) * r, z: m[3] + Math.cos(a) * r }); }
    const i = R() * 6 | 0, T = PLAY8[c.age][i]; let at = null; if (T[2] === 'home' || T[2] === 'any') at = S.openSpot((k) => w.wd[k] < .05 && !w.road[k] && w.ts[k] < 1.6, p.x, p.z, .4, 4); else { let bd = 1e9; w.each(c.x, c.z, 19, (a, b, k) => { if (!(T[2] === 'water' ? w.wd[k] > .1 && w.wd[k] < .5 : w.tree[k] > .4)) return; const d = hyp(a + .5 - p.x, b + .5 - p.z) + R() * 5; if (d < bd) { bd = d; at = [a + .5, b + .5]; } }); if (at) { const d = hyp(p.x - at[0], p.z - at[1]) || 1; at = [at[0] + (p.x - at[0]) / d * .8, at[1] + (p.z - at[1]) / d * .8, at[0], at[1]]; } } if (!at) return; this.begin(p, { k: 'play8', a: c.age, i, x: at[0], z: at[1], fx: at[2], fz: at[3] });
  }; }
  P.on_play8 = function (p, q, c, dt) {
    const S = this.sim; if (q.t > 70) return this.end(p); if (!q.at) { if (this.walk(p, q.x, q.z, S.gait ? S.gait(p) : 1, dt) || p.stuck > 1.5) q.at = q.t; else if (q.lost) this.end(p); return; } p.mv = 0; if (q.fx !== undefined) p.dir = Math.atan2(q.fx - p.x, q.fz - p.z); const W = q.m && WORKS8[q.m[0]][q.m[1]], T = !W && PLAY8[q.a][q.i]; p.mat = 0; p.anim = W ? W[10] : T[3];
    if (q.t - q.at < (W ? 8 : T[4] * 1.4)) return; p.pl8 = S.t + 60 + this.R() * 90; if (W) S.enjoy8(p, q.m); else S.fruit8(p, q.a, q.i); if (this.R() < .35) S.lives.say(p, (W ? W[11] : T[6]) + '.', 4); this.end(p);
  };
}
