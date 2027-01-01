// The turning points of a town, out in the open: where they happen, who is standing there, and what happens if somebody steps in.
import { N, YEAR } from './config.js';
import { TURNS8 } from './turnlist.js';
import { SCENES8 } from './scenelist.js';
import { Person } from './soul.js';
import { ABLE, able, ableWord } from './gifts.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0], r2 = v => Math.round(v * 100) / 100, low = t => t[0].toLowerCase() + t.slice(1);
// where to look: [buildings it belongs to, nearest, farthest, room it needs]
const WHERE = { fire: [0, 2.9, 8, .9], square: [0, 3.2, 10, 1.1], edge: [0, 9, 17, 1.2], hill: [0, 8, 19, 1.1], ridge: [0, 9, 19, 1.5], gate: [0, 7, 14, 1.1], street: [0, 3, 12, 1.1], field: [['farm', 'ranch', 'orchard', 'granary'], 1, 4, 1], river: [0, 0, 2.6, .8], healer: [['healer', 'clinic', 'hospital']], works: [['works', 'smith', 'mill', 'mine', 'lumber', 'butcher', 'power']], hall: [['hall', 'trade', 'shrine']], shop: [['store', 'trade', 'coop', 'bakery', 'tavern']], library: [['library', 'school', 'observatory', 'hall']], tavern: [['tavern', 'brewery', 'restaurant', 'cookhouse']], bank: [['bank', 'store', 'trade', 'hall']], lab: [['lab', 'observatory', 'library', 'power', 'works']], door: [['house']] };
const WORK = { officer: 'trader', doctor: 'healer', soldier: 'warrior', rider: 'warrior', singer: 'teller', wanderer: 'priest', pilot: 'smith', sailor: 'forager', stranger: 'hunter', guest: 'weaver', runaway: 'forager', home: 'trader' };
const SOFT = new Set(['social', 'chatter', 'habit9', 'fun', 'gawk', 'play8', 'visitplace', 'homework', 'errand', 'drill', 'watch', 'wall9', 'epo8', 'pave', 'field', 'fell', 'act9']);
// who was it? when nobody has a better name for them
const WHO = { stranger: 'a stranger', guest: 'a guest', rider: 'a rider', wanderer: 'the wanderer', sailor: 'a sailor', runaway: 'the runaway', officer: 'an official', doctor: 'the doctor', soldier: 'a soldier', pilot: 'a pilot', singer: 'the singer', home: 'someone from here' };
export const sceneOf = o => SCENES8[o.a]?.[o.i];
// a point of the scene, seen from its middle: to the side, and towards the crowd
export const spotOf = (q, x, z) => [q.x + Math.cos(q.d) * x + Math.sin(q.d) * z, q.z - Math.sin(q.d) * x + Math.cos(q.d) * z];
export function scenes(Sim, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, old = { attend: P.attend, step: S0.step, clear: S0.clear, around: S0.around, deed: S0.deed };
  Object.assign(S0, {
    // room for it: dry, free, level enough, and people can walk there
    fits49(x, z, rad, reg, o = {}) {
      const w = this.world, n = Math.ceil(rad), i = x | 0, j = z | 0; if (i < 6 || j < 6 || i > N - 7 || j > N - 7) return 0; let lo = 99, hi = -99; if (w.region[w.tile(x, z)] !== reg) return 0;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) { if (hyp(i + u + .5 - x, j + v + .5 - z) > rad + .35) continue; const k = (j + v) * N + i + u, at = w.at[k]; if (w.wd[k] > .05 || w.block[k] || at && at.kind !== 'center' && !(o.field && (at.kind === 'field' || at.kind === 'farm'))) return 0; lo = Math.min(lo, w.th[k]); hi = Math.max(hi, w.th[k]); } if (hi - lo > (o.steep || .4) + rad * .3) return 0;
      for (const b of this.builds) if (b.id !== o.b && b.kind !== 'field' && !(o.field && b.kind === 'farm') && Math.abs(b.x - x) < 4 && Math.abs(b.z - z) < 4 && hyp(b.x - x, b.z - z) < rad + .85 * (b.sz || 1)) return 0;
      for (const c of this.civs) { if (Math.abs(c.x - x) > 60 || Math.abs(c.z - z) > 60) continue; for (const m of c.mk9 || []) if (hyp(m[2] - x, m[3] - z) < rad + 1.3) return 0; for (const t of c.tr49 || []) if (hyp(t[2] - x, t[3] - z) < rad + .7) return 0; for (const s of c.statues || []) if (hyp(s[0] - x, s[1] - z) < rad + .8) return 0; if (c.yard && hyp(c.yard[0] - x, c.yard[1] - z) < rad + 2) return 0; } return 1 + hi - lo;
    },
    // the place for a scene, and which way it looks: [x, z, direction, doors]
    place49(c, S) {
      const w = this.world, R = this.rand, W = WHERE[S.p], k0 = w.tile(c.x, c.z); let reg = w.region[k0], best = null, bs = -1e9; if (!(reg > 0)) w.each(c.x, c.z, 4, (i, j, k) => { if (!(reg > 0) && w.region[k] > 0) reg = w.region[k]; });
      const wood = (x, z) => { let n = 0; w.each(x, z, 3, (i, j, k) => { if (w.tree[k] > .2) n++; }); if (S.p !== 'gate' && S.p !== 'street' || c.age > 3) w.each(x, z, 1.6, (i, j, k) => { if (w.road[k]) n += c.age > 3 ? 1.6 : .5; }); return Math.min(12, n * .5); }, clear = (x, z, d) => { let n = 0; for (const b of this.builds) { if (Math.abs(b.x - x) > 6 || Math.abs(b.z - z) > 6 || b.kind === 'farm' || b.kind === 'field') continue; const u = (b.x - x) * Math.sin(d) + (b.z - z) * Math.cos(d), v = Math.abs((b.x - x) * Math.cos(d) - (b.z - z) * Math.sin(d)); if (u > .8 && u < 5.4 && v < 1.1 + .5 * (b.sz || 1)) n += u < 3.6 ? 1 : .5; } return n; }, keep = (x, z, d, s, more) => { let o = 0; if (s > bs) s -= (o = clear(x, z, d)) * 2.2 + (W[0] && S.p !== 'field' ? wood(x, z) * .5 : 0); if (s > bs) { bs = s; best = { x: r2(x), z: r2(z), d: r2(d), o, ...more }; } }, home = (x, z) => Math.atan2(c.x - x, c.z - z), mine = this.builds.filter(b => b.civ === c.id && b.done >= 1 && !b.burnt && hyp(b.x - c.x, b.z - c.z) < 30);
      if (W[0] && S.p !== 'field') {
        const L = mine.filter(b => W[0].includes(b.kind)).sort((a, b) => W[0].indexOf(a.kind) - W[0].indexOf(b.kind) || hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z));
        for (const b of L.slice(0, S.p === 'door' ? 14 : 5)) for (const r of [.55, .8, 1.1]) { const [x, z] = this.step9(b, r), [x0, z0] = this.step9(b, .01), d = Math.atan2(x - x0, z - z0), f = this.fits49(x + Math.sin(d) * .35, z + Math.cos(d) * .35, .55, reg, { b: b.id, steep: .5 }); if (!f) continue; let open = 0; for (const q of [-.6, 0, .6]) { const X = x + Math.sin(d + q) * 1.7, Z = z + Math.cos(d + q) * 1.7, k = w.tile(X, Z); if (!w.at[k] && !w.block[k] && w.wd[k] < .05) open++; } keep(x, z, d, open * 2 - L.indexOf(b) * .3 - (f - 1) * 3 - r + R() * .5, { b: b.id }); }
        if (best && S.p === 'door') { const near = mine.filter(b => b.kind === 'house').sort((a, b) => hyp(a.x - best.x, a.z - best.z) - hyp(b.x - best.x, b.z - best.z)).slice(0, S.n); best.D = near.map(b => b.id); }
        if (best && best.o < 1) return best; const sq = S.p === 'door' ? null : this.place49(c, { p: 'square' }); return best && (!sq || sq.o >= best.o) ? best : sq || this.place49(c, { p: 'square' });
      }
      if (S.p === 'river') { const V = []; w.each(c.x, c.z, 25, (i, j, k) => { if (w.wd[k] > .25) V.push([i + .5, j + .5, hyp(i + .5 - c.x, j + .5 - c.z)]); }); V.sort((a, b) => a[2] - b[2]); for (let n = 0; n < 260 && V.length; n++) { const v = V[Math.floor(R() * R() * Math.min(V.length, 420))], a = R() * 6.283, r = .9 + R() * 1.5, x = v[0] + Math.sin(a) * r, z = v[1] + Math.cos(a) * r, f = this.fits49(x, z, .55, reg, { steep: .6 }); if (f) { let u = 0, t = 0; w.each(x, z, 3, (i, j, k) => { if (w.wd[k] > .2) { u += i + .5 - x; t += j + .5 - z; } }); keep(x, z, Math.atan2(-u, -t), -v[2] * .3 - (f - 1) * 4 + Math.min(3, hyp(u, t) * .2)); } } return best || this.place49(c, { p: 'square' }); }
      const A = S.p === 'field' ? mine.filter(b => W[0].includes(b.kind)).slice(0, 8).map(b => [b.x, b.z]) : [[c.x, c.z]]; if (!A.length) A.push([c.x, c.z]); const lo = S.p === 'field' && A[0][0] === c.x ? 6 : W[1], hi = S.p === 'field' && A[0][0] === c.x ? 14 : W[2];
      for (let n = 0; n < 420; n++) {
        if (n > 300 && best) break; const q = A[n % A.length], a = R() * 6.283, r = lo + R() * (hi - lo) * (n > 240 ? 1.5 : 1), x = q[0] + Math.sin(a) * r, z = q[1] + Math.cos(a) * r, f = this.fits49(x, z, W[3] * (n > 300 ? .6 : 1), reg, { field: S.p === 'field', steep: S.p === 'ridge' || S.p === 'hill' ? 1 : .35 }); if (!f) continue; const k = w.tile(x, z), D = hyp(x - c.x, z - c.z);
        keep(x, z, home(x, z), -(f - 1) * 4 - r * .25 + (S.p === 'ridge' || S.p === 'hill' ? (w.th[k] - w.th[k0]) * 2.2 : 0) + (S.p === 'street' || S.p === 'gate' ? (w.road[k] ? 2 : w.trail[k] * 1.5) : w.road[k] ? -1.5 : 0) - (S.p === 'edge' || S.p === 'gate' ? Math.max(0, this.builds.filter(b => hyp(b.x - x, b.z - z) < 4).length - 1) : 0) - wood(x, z) + (D > 30 ? -9 : 0) + R());
      }
      return best || (S.p === 'square' ? null : this.place49(c, { p: 'square' }));
    },
    // set the scene for what has just begun
    stage49(c, o) { const S = sceneOf(o); if (!S || c.trek) return null; const q = this.place49(c, S); if (!q) return null; o.sc = q; this.world.each(q.x, q.z, 1.4, (i, j, k) => { if (this.world.tree[k]) this.world.setTree(k, 0); }); if (S.boom) this.fx.push({ kind: 'boom', x: q.x, z: q.z, r: 1.2 }); this.mark49(c, o); return q; },
    mark49(c, o) { const L = this.sites || (this.sites = []), T = TURNS8[o.a][o.i]; let q = L.find(q => q.sc49 === c.id && q.end > this.t); if (!q) q = this.omenAt({ k: 'none', x: o.sc.x, z: o.sc.z, civ: c.id, label: T[0], icon: 'event', text: `${T[1].replace('{c}', c.name)}`, sc49: c.id, to: o.t }); q.end = Math.max(o.end + 3, this.t + 2); return q; },
    meet49(c) { const o = c.tp8?.on, q = o?.sc; if (!q || c.event) return; const S = sceneOf(o); this.society.start(c, 'turn8', q.x, q.z, null); const E = c.event; if (!E) return; Object.assign(E, { lay: 'arc49', f: q.d, r: S.r, line: S.line ? 1 : 0, a49: o.a, i49: o.i, n: 0 }); E.end = Math.max(E.end, o.end + 16); this.gather8(c); },
    // the people of the scene who are not from here, or whom nobody in town can stand for
    actor49(c, X, q, id) {
      const [k, lx, lz, an, sex, , age] = X, R = this.rand, near = this.civs.filter(d => d !== c && !d.gone && d.age <= c.age + 1).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z)), D = ['stranger', 'guest', 'rider', 'sailor', 'wanderer', 'runaway'].includes(k) && near[0] || c, [x, z] = spotOf(q, lx, lz), far = k === 'stranger' || k === 'rider';
      const p = new Person({ id: this.next++, civ: D.id, name: this.name(D), x, z, age: age || 24 + R() * 20, life: 80, hp: 1, sick: 0, faith: .3, guard: false, job: 'idle', timer: 0, path: null, carry: null, goal: null }); this.lives.soul(p); p.me.sex = sex ? 1 : 0; p.me.craft = WORK[k] || 'forager'; p.guard = k === 'soldier' && !!c.age; p.x49 = k; p.c49 = c.id; p.i49 = id; p.dir = q.d; p.pose = an; p.hx = x; p.hz = z; if (k === 'rider') { p.pose = 'rein'; if (c.age > 0) p.ride = 'horse'; }
      if (far || k === 'sailor' || k === 'runaway' || k === 'officer') { const [a, b] = spotOf(q, lx * 1.3, lz - (far ? 6 : 2)); if (this.world.dry(a | 0, b | 0)) { p.x = a; p.z = b; } } return p;
    },
    cast49(c) {
      const o = c.tp8?.on, q = o?.sc, S = q && sceneOf(o); if (!S) return; const M = this.ex49 || (this.ex49 = []), K = o.t, F = this.folk(c); q.who = q.who || (S.X || []).map(() => 0);
      (S.X || []).forEach((X, i) => {
        const tag = c.id + '.' + K + '.' + i, [k, lx, lz, an, sex, title, age] = X; if (M.some(p => p.i49 === tag)) return; let p = this.byId.get(q.who[i]);
        if (k === 'home' && !p && !q.ex?.[i]) { p = F.filter(p => p.id !== this.me && !q.who.includes(p.id) && !p.army && !p.mission && !p.carry && !p.down && !p.sick && !p.deep && !p.sea && !p.in && !p.babe && !p.hid && p.hp > .5 && p.me.sex === (sex ? 1 : 0) && (age ? Math.abs(p.age - age) < 9 : p.age > 19 && p.age < 62) && (!p.plot || SOFT.has(p.plot.k)) && c.gov?.id !== p.id).sort((a, b) => hyp(a.x - q.x, a.z - q.z) - hyp(b.x - q.x, b.z - q.z))[0]; if (p && hyp(p.x - q.x, p.z - q.z) < 24) q.who[i] = p.id; else { p = null; (q.ex = q.ex || {})[i] = 1; } }
        if (p) { if (c.event?.k === 'turn8' && !p.down && !p.army) { const [x, z] = spotOf(q, lx, lz); this.cue(p, x, z, q.d, an, title || TURNS8[o.a][o.i][0]); } } else if (M.length < 26) M.push(this.actor49(c, X, q, tag));
      });
    },
    // everyday life of a scene, about once a second
    tick49(c, F) {
      const o = c.tp8?.on, T = this.t, R = this.rand, so = this.society, L = this.lives, A = c.sc49; if (A && A.end < T) c.sc49 = null;
      if (!o?.sc) return; const S = sceneOf(o), q = o.sc, h = this.hero; if (so.danger(c)) return; this.mark49(c, o); if (!c.event) this.meet49(c); this.cast49(c); if (h && !h.down && hyp(h.x - q.x, h.z - q.z) < S.r + 2.5 && o.end - T < 14 && T < o.t + 170) o.end = T + 14; if (h && h.plot?.do?.t49 && o.end - T < 9) o.end = T + 9; if (c.event) c.event.end = Math.max(c.event.end, o.end + 14);
      if (!(o.say > T)) { const Q = F.filter(p => p.job === 'event' && p.id !== this.me && p.age > 8 && hyp(p.x - q.x, p.z - q.z) < S.r + 2); if (Q.length) { o.ns = (o.ns ?? -1) + 1; L.say(pickOf(Q, R), S.s[o.ns % S.s.length], 5); o.say = T + 5 + R() * 4; } }
    },
    // after the word is spoken: what stays, who leaves, and what the town keeps of it
    after49(c, o, w, who) {
      const q = o.sc, S = sceneOf(o); if (!q || !S) return; c.sc49 = { a: o.a, i: o.i, w, x: q.x, z: q.z, d: q.d, D: q.D, t: r2(this.t), end: r2(this.t + YEAR * .55) }; const s = this.sites?.find(s => s.sc49 === c.id && s.end > this.t); if (s) { s.text = TURNS8[o.a][o.i][1].replace('{c}', c.name) + ' ' + this.told49(c, o.a, o.i, w, who?.name); s.end = this.t + 40; }
      for (const p of this.ex49 || []) if (p.c49 === c.id) { const go = w === 1 || ['rider', 'officer', 'soldier'].includes(p.x49); p.go49 = this.t + (go ? 2 + this.rand() * 3 : 24 + this.rand() * 12); p.pose = go ? 'nod' : w === 2 ? pickOf(['cheer', 'laugh', 'clap'], this.rand) : pickOf(['nod', 'talk', 'clap'], this.rand); }
      const K = S.k?.[w]; if (K) { let at = null; for (const [u, v] of [[0, 0], [.9, 0], [-.9, 0], [0, .9], [1.3, .7], [-1.3, .7], [0, -.9], [1.8, 0], [-1.8, 0]]) { const [x, z] = spotOf(q, u, v), k = this.world.tile(x, z); if (!this.world.road[k] && !this.world.at[k] && !this.world.block[k] && this.world.wd[k] < .05 && !(this.world.trail[k] > 1.2)) { at = [x, z]; break; } } if (at) { const L = c.tr49 = c.tr49 || []; L.push([K[0], K[1], r2(at[0]), r2(at[1]), q.d, this.year, o.a, o.i, w, who?.name || '']); if (L.length > 9) L.shift(); } }
      if (S.pet?.includes(w) && this.pet8) { const p = w === 2 && who || this.folk(c).filter(p => p.age > 7 && p.age < 40 && !this.petsOf(p).length).sort((a, b) => hyp(a.x - q.x, a.z - q.z) - hyp(b.x - q.x, b.z - q.z))[0]; if (p && this.petsOf(p).length < 2) this.pet8('dog', p, { x: q.x, z: q.z }); }
      if (S.boom && w === 2) for (let n = 0; n < 3; n++) this.fx.push({ kind: 'spark', x: q.x, z: q.z });
    },
    told49(c, a, i, w, name) { const T = TURNS8[a][i], S = SCENES8[a][i]; return w === 2 ? `Then ${name || 'somebody'} stepped in and did something that nobody had thought of: “${S.t[0]}.” It worked.` : `${T[2 + w]}: that is what ${c.name} chose. ${T[6][w]}`; },
    // ---- stepping in
    odds49(p, S) { const g = able(p, S.t[1]), f = this.fame8 ? this.fame8(p)[0] : 0; return clamp(.1 + g * .86 + f * .04 + (is(p, 'brave') ? .05 : 0) - (p.age < 14 ? .15 : 0) - (p.hp < .5 ? .15 : 0), .08, .95); },
    scene49(id) {
      const c = this.civ(id), o = c?.tp8?.on, p = this.hero; if (!o || !p) return null; const T = TURNS8[o.a][o.i], S = sceneOf(o), q = o.sc, d = q ? hyp(p.x - q.x, p.z - q.z) : 99, g = S.t[1], lead = c.gov?.id === p.id, ch = this.odds49(p, S);
      return { c, o, title: T[0], text: T[1].replace('{c}', c.name), here: d < S.r + 2.2, place: q, lead, ways: [[T[2], lead ? 'Your word decides' : `They will probably listen to you`], [T[3], lead ? 'Your word decides' : `They will probably listen to you`], [S.t[0], o.tried ? 'You have tried that' : `${ABLE[g][0]} helps. Yours: ${ableWord(g, able(p, g)).toLowerCase()}. ${ch > .8 ? 'You can do this' : ch > .6 ? 'Good chance' : ch > .42 ? 'It could go either way' : ch > .25 ? 'Risky' : 'Very risky'}`, !!o.tried]] };
    },
    step49(id, w) {
      const c = this.civ(id), o = c?.tp8?.on, p = this.hero; if (!o || !p) return 'It is already decided.'; const S = sceneOf(o), T = TURNS8[o.a][o.i], q = o.sc; if (w === 2 && o.tried) return 'You have tried that already.'; if (p.age < 10) return 'They do not listen to children.'; if (p.down || p.deep || p.sea || p.army || p.mission || p.plot?.k === 'labour') return 'You cannot, right now.'; if (q) p.dir = Math.atan2(q.x - p.x, q.z - p.z); const an = w === 2 ? S.t[2] : S.an[w]; this.lives.say(p, pickOf(w === 2 ? ['Wait. I have an idea.', 'Let me through.', 'Nobody move. Let me try something.'] : ['Listen to me.', 'I will tell you what I think.', 'We should not waste this.'], this.rand), 4);
      for (const x of this.folk(c)) if (x.job === 'event' && this.rand() < .6) x.act = { k: pickOf(w === 2 ? ['gasp', 'point', 'huddle'] : ['nod', 'listen', 'point'], this.rand), t: this.t + .4 + this.rand() };
      const r = this.busy7(p, w === 2 ? S.t[0] : T[2 + w], an, w === 2 ? 6 : 4, () => { if (c.tp8?.on !== o) return; let word, bad = 0; if (w === 2) { const ok = this.rand() < this.odds49(p, S); if (ok) { this.decide8(c, 2, p); word = S.t[3]; } else { o.tried = 1; this.pay8(c, S.t[6], `${p.name} tried something, and it went wrong`, p); o.end = Math.max(this.t + 10, Math.min(o.end, this.t + 22)); word = S.t[4] + ' Now the town has to decide on its own, or you choose one of the other two ways.'; bad = 1; this.lives.log(p, `Stepped in, and it went wrong: ${low(T[0])}`); this.react(p.x, p.z, 6, ['gasp', 'facepalm', 'laugh'], 5, null, .6); } } else { const lead = c.gov?.id === p.id, heard = lead || this.rand() < clamp(.72 + (this.sway ? this.sway(p) : .2) * .5, .72, .97), x = heard ? w : 1 - w; word = (heard ? '' : 'They hear you out, and do the opposite. ') + this.decide8(c, x === 0, p); } this.fx.push({ kind: 'court', a: 'done49', id: p.id, title: T[0], text: word, bad }); });
      if (p.plot?.do) p.plot.do.t49 = 1; return r || '';
    },
    // once in a while somebody in the crowd has the nerve
    brave49(c, o, F) {
      const S = sceneOf(o), R = this.rand; if (!S || o.tried || !o.sc || R() > .34) return false; const p = F.filter(p => p.job === 'event' && p.age > 15 && p.age < 66 && p.id !== this.me).map(p => [p, this.odds49(p, S) + (is(p, 'brave') ? .2 : 0) + R() * .25]).sort((a, b) => b[1] - a[1])[0]?.[0]; if (!p || able(p, S.t[1]) < .55) return false;
      p.act = { k: S.t[2], t: this.t }; if (R() < this.odds49(p, S)) { this.decide8(c, 2, p); return true; } o.tried = 1; this.pay8(c, S.t[6], `${p.name} tried something, and it went wrong`, p); this.lives.log(p, `Stepped in, and it went wrong: ${low(TURNS8[o.a][o.i][0])}`); this.jot?.(`${p.name} wanted to help and made it worse: ${low(TURNS8[o.a][o.i][0])}.`, c.id, p); this.react(p.x, p.z, 6, ['gasp', 'facepalm', 'laugh'], 5, null, .5); o.end = this.t + 9; return true;
    },
    step(dt) {
      const r = old.step.call(this, dt), M = this.ex49; if (!M?.length) return r; const T = this.t;
      for (let i = M.length; i--;) { const p = M[i], c = this.civ(p.c49); if (!c || c.gone || p.end49 && p.end49 < T || !p.go49 && !(c.tp8?.on?.sc && p.i49.startsWith(c.id + '.' + c.tp8.on.t + '.'))) { M.splice(i, 1); continue; }
        if (p.go49 && T > p.go49 && !p.end49) { const a = Math.atan2(p.x - c.x, p.z - c.z); p.hx = p.x + Math.sin(a) * 14; p.hz = p.z + Math.cos(a) * 14; p.end49 = T + (p.ride ? 8 : 15); p.say = null; }
        const dx = p.hx - p.x, dz = p.hz - p.z, d = hyp(dx, dz), v = (p.ride ? p.end49 ? 1.7 : .8 : .5) * dt; if (d > .05) { const X = p.x + dx / d * Math.min(v, d), Z = p.z + dz / d * Math.min(v, d); if (this.world.dry(X | 0, Z | 0) && !this.world.block[this.world.tile(X, Z)]) { p.x = X; p.z = Z; p.dir = Math.atan2(dx, dz); p.mv = 1; p.mover = 1; p.anim = null; } else { p.hx = p.x; p.hz = p.z; if (p.end49) p.end49 = Math.min(p.end49, T + 2); } } else { p.mv = 0; const q = c.tp8?.on?.sc || c.sc49; if (q) p.dir = q.d; p.anim = p.pose; } }
      return r;
    },
    // nobody builds on top of it
    clear(c, kind, x, z, ...r) { for (const o of this.civs) { if (o.gone || Math.abs(o.x - x) > 46 || Math.abs(o.z - z) > 46) continue; const q = o.tp8?.on?.sc || o.sc49; if (q && hyp(q.x - x, q.z - z) < 2) return false; for (const t of o.tr49 || []) if (hyp(t[2] - x, t[3] - z) < 1.3) return false; } return old.clear.call(this, c, kind, x, z, ...r); },
    around(p) {
      const L = old.around.call(this, p); if (p.deep || p.sea || p.id !== this.me) return L; let n = 0; for (const c of this.civs) { if (c.gone || Math.abs(c.x - p.x) > 40 || Math.abs(c.z - p.z) > 40) continue; const o = c.tp8?.on; if (o?.sc && hyp(o.sc.x - p.x, o.sc.z - p.z) < sceneOf(o).r + 1.5 && p.age > 9) { L.push([-.9, 'scene49', c.id === p.civ ? 'Step in' : 'What is going on?', c]); n = 1; } for (const t of c.tr49 || []) { const d = hyp(t[2] - p.x, t[3] - p.z); if (d < .95) { L.push([d + .45, 'trace49', t[1], t]); n = 1; } } }
      for (const q of this.ex49 || []) { const d = hyp(q.x - p.x, q.z - p.z); if (d < .8 && !q.end49) { L.push([d - .2, 'extra49', `Talk to ${q.age < 18 ? 'the kid' : this.named49(q)}`, q]); n = 1; } } if (n) L.sort((a, b) => a[0] - b[0]); return L;
    },
    named49(q) { const c = this.civ(q.c49), o = c?.tp8?.on || c?.sc49, X = o && SCENES8[o.a][o.i].X?.[+q.i49.split('.').pop()]; return X?.[5] ? low(X[5]) : WHO[q.x49] || q.name; },
    deed(p, k, v) {
      if (k === 'scene49') { if (v.id !== p.civ) { const o = v.tp8?.on; return o ? this.tellYou(p, TURNS8[o.a][o.i][1].replace('{c}', v.name) + ' It is for them to decide.') || '' : ''; } this.fx.push({ kind: 'court', a: 'scene49', id: p.id, civ: v.id }); return ''; }
      if (k === 'trace49') { p.dir = Math.atan2(v[2] - p.x, v[3] - p.z); const c = this.civs.find(c => c.tr49?.includes(v)); return this.busy7(p, 'Looking at it', 'hips', 3, () => { this.lives.feel(p, `So this is where it happened: ${low(TURNS8[v[6]][v[7]][0])}`, .05); this.tellYou(p, `${v[1]}, year ${v[5]}. ${TURNS8[v[6]][v[7]][0]}. ${v[8] === 2 ? this.told49(c, v[6], v[7], 2, v[9]) : TURNS8[v[6]][v[7]][6][v[8]]}`); }); }
      if (k === 'extra49') { p.dir = Math.atan2(v.x - p.x, v.z - p.z); v.dir = p.dir + 3.1416; const c = this.civ(v.c49), o = c?.tp8?.on, S = o && sceneOf(o); return this.busy7(p, `Talking to ${this.named49(v)}`, 'talk', 3, () => { this.lives.say(v, pickOf(TALK49[v.x49] || TALK49.home, this.rand), 6); v.pose = 'talk'; if (S) this.lives.feel(p, 'I heard both sides', .02); }); }
      return old.deed.call(this, p, k, v);
    },
  });
  const TALK49 = {
    stranger: ['(They point at the sky, then at you, then at their stomach.)', '(They smile with all of their teeth. You hope that it is a smile.)', '(They touch your sleeve, and laugh.)'], guest: ['We have walked for eleven days.', 'You have good water here.', 'I hope that they will be kind.'], rider: ['You have until the sun touches the hill.', 'Nice sheep.', 'Do you know how many of us there are? No. You do not.'], wanderer: ['Sit down. It will take a while.', 'I have been thrown out of better towns than this.', 'And what do you believe?'],
    sailor: ['Water. Please.', 'There were nineteen of us.', 'I only want to lie down somewhere that does not move.'], runaway: ['Please do not send me back.', 'I can work. I can do everything.', 'Is it always this loud here?'], officer: ['I am only doing my job.', 'Everything has its price.', 'Please stand behind the line.'], doctor: ['Fewer people, please. More air.', 'We know so little. Nobody likes to hear that.', 'Wash your hands.'], soldier: ['I have walked all the way from the front.', 'It was a mistake. They wrote down the wrong name.', 'She looks well. That is good.'],
    pilot: ['The trick is not to think.', 'We have crashed eleven times. Small ones.', 'Want to go up? It costs nothing. To go up.'], singer: ['Is this on?', 'We used to play in a garage for two people. One of them was my mother.', 'Sing along! I keep forgetting the words.'], home: ['You have to help us decide.', 'What would you do?', 'I have not slept since it began.'],
  };
  // they stand in a half circle and look, or one behind the other
  P.attend = function (p, c) {
    const E = c.event, S = this.sim; if (E?.lay !== 'arc49') return old.attend.call(this, p, c); const w = S.world, n = E.n = (E.n || 0) + 1, q = { x: E.x, z: E.z, d: E.f }; let x, z; if (E.line) [x, z] = spotOf(q, ((n * 7 % 5) - 2) * .03, .55 + n * .27); else { let i = n - 1, ring = 0, cap = Math.max(5, Math.round(E.r * 2.6 / .36)); while (i >= cap) { i -= cap; ring++; cap += 2; } const a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (2.6 / cap) + (ring % 2) * .1, r = E.r + ring * .36 + (n * 37 % 10) * .012; [x, z] = spotOf(q, Math.sin(a) * r, Math.cos(a) * r); }
    const k = w.tile(x, z), at = w.at[k]; if (at && !['center', 'field', 'farm'].includes(at.kind) || w.block[k] || !w.dry(x | 0, z | 0) || S.realm && n < 90 && !S.realm.open(x, z)) return false; if (!S.go(p, x, z, 'event', Math.max(1, E.end - S.t))) return false; p.role = pickOf(['listen', 'talk', 'folded', 'point'], this.R); return true;
  };
}
