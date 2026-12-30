// A building nobody can walk to is only a pile of stones. Doors open onto free ground, the way there is short, the path from the
// door joins the nearest street, and once it stands somebody actually comes by.
import { N } from './config.js';
import { box, boxOf } from './ground.js';
import { grade, GRADE } from './slopes.js';
import { MAKE } from './roads.js';
import { CIVIC, civicName } from './civics.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), r2 = v => Math.round(v * 100) / 100, pickOf = (l, r) => l[r() * l.length | 0];
const LOOSE = new Set(['center', 'post', 'camp']), NAME = { house: 'the house', hall: 'the hall', shrine: 'the temple', store: 'the market', farm: 'the farm', smith: 'the smithy', mill: 'the mill', tavern: 'the tavern', bank: 'the bank', school: 'the school', healer: 'the healer', clinic: 'the hospital', butcher: 'the butcher', fishery: 'the fishery', brewery: 'the brewery', works: 'the workshop', show: 'the theatre', jail: 'the jail', grove: 'the orchard', lumber: 'the lumber camp', mine: 'the mine' };
export const placeOf = (b, a) => nameOf(b, a);
const nameOf = (b, a) => b?.cal || b?.nm || NAME[b?.kind] || (CIVIC[b?.kind] ? 'the ' + civicName(b.kind, a).toLowerCase() : 'a place in town');
// what one does there: how to stand, what is said about it
const DOES = { shrine: [['pray', 'pray', 'listen'], 'It is quiet in there'], bank: [['point', 'hold'], 'My savings are still there. I counted'], store: [['point', 'hold', 'talk'], 'I only wanted to look'], tavern: [['laugh', 'talk', 'drink'], 'One drink. Two at most'], school: [['listen', 'hold'], 'Those children know more than I do'], healer: [['talk', 'listen'], 'The healer looked at my tongue and nodded'], clinic: [['talk', 'listen'], 'They say I am fine'], jail: [['listen', 'point'], 'I would not want to sleep in there'], lighthouse: [['lookout', 'listen'], 'You can see the whole coast from up there'], observatory: [['aim', 'listen'], 'So many stars, and nobody has counted them'], hall: [['talk', 'point'], 'I told them what I think'], smith: [['point', 'talk'], 'The heat in there!'], armory: [['point', 'hold'], 'So many blades. I hope we never need them'], mill: [['hold', 'talk'], 'Fresh flour'], show: [['clap', 'laugh'], 'I laughed until it hurt'] };
export function access(Sim, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, old = { clear: S0.clear, busy: S0.busy, town: P.town };
  DO.drop9 = (p, q, S) => { const b = S.builds.find(b => b.id === q.b), n = nameOf(b, S.civ(p.civ)?.age || 0); return q.at ? `At ${n}` : `Walking to ${n}`; };
  const site = S0.site;
  // a place that looks near on the map but takes a long walk round is not near. Look again
  S0.site = function (c, kind, ...a) {
    if (LOOSE.has(kind) || !this.civs.includes(c)) return site.call(this, c, kind, ...a); this.shun9 = null; let s = null, first = null; try { for (let n = 0; n < 4; n++) { s = site.call(this, c, kind, ...a); if (!s) break; const x = s[3] ?? s[0] + .5, z = s[4] ?? s[1] + .5, d = hyp(x - c.x, z - c.z); if (d < 4) return s; const [X, Z] = this.door9({ kind, x, z, face: s[2] || 0 }, .5), L = this.world.path(X, Z, c.x, c.z + 1.8, 9000); let l = 0, p = [X, Z]; for (const q of L || []) { l += hyp(q[0] - p[0], q[1] - p[1]); p = q; } if (L && l < d * 1.5 + 5) return s; if (L && (!first || l < first[0])) first = [l, s]; (this.shun9 = this.shun9 || []).push([x, z]); } } finally { this.shun9 = null; } return first?.[1] || null;
  };
  Object.assign(S0, {
    door9(b, out = .45) { const B = boxOf(b), f = b.face || 0; return [B.x + Math.sin(f) * (B.d + out), B.z + Math.cos(f) * (B.d + out)]; },
    clear(c, kind, x, z, face, o = {}) {
      if (this.shun9?.some(s => hyp(s[0] - x, s[1] - z) < 2.2)) return false; if (!old.clear.call(this, c, kind, x, z, face, o)) return false; if (o.me || LOOSE.has(kind) || !c || c.trek || c.x === undefined || !this.civs.includes(c)) return true;
      const w = this.world, B = box(kind, x, z, face || 0, .07), f = face || 0, X = B.x + Math.sin(f) * (B.d + .5), Z = B.z + Math.cos(f) * (B.d + .5), k = w.tile(X, Z); if (!w.region[k] || w.wd[k] > .2 || w.ts[k] > 2.2 || w.block[k] || w.at[k] && w.at[k].kind !== 'field' && w.at[k].kind !== 'farm') return false;
      const d = hyp(x - c.x, z - c.z); if (d < 5 || !this.near9) return true; const e = this.dry9(c, X, Z); return e < d * 1.5 + 5 || e >= 60 && d > 40;
    },
    // the way from a new door to where everybody already walks
    link9(c, b) {
      const w = this.world, P = this.plan(c), [x, z] = this.door9(b, .75), ring = c.outer ? 1 : 0; let t = null, bd = 1e9; const near = (X, Z, f = 0) => { const d = hyp(X - x, Z - z) + f; if (d < bd) { bd = d; t = [X, Z]; } };
      for (const s of P.street) if (s[2] <= ring) near(c.x + s[0], c.z + s[1]); for (const r of this.roads) if (r.dp !== b.id && (r.lv || r.dp)) for (const p of r.pts) if (Math.abs(p[0] - x) < 26 && Math.abs(p[1] - z) < 26) near(p[0], p[1], .3); if (!t) near(c.x, c.z + 1.8); if (bd < .7) return [w.tile(x, z)];
      const L = w.path(x, z, t[0], t[1], 6000); if (!L || L.length > 60) return null; let pts = [[x, z], ...L]; const K = pts.map(p => w.tile(p[0], p[1])); for (const k of K) if (!w.at[k] && !w.cover[k]) { w.trail[k] = Math.max(w.trail[k], .8); w.use[k] = Math.max(w.use[k], 9); }
      if (c.age < 1 || pts.length < 5 || this.roads.some(r => r.dp === b.id) || this.roads.filter(r => r.civ === c.id && r.dp).length > 22 || this.roads.length > 150) return K; if (K.filter(k => w.road[k]).length > pts.length * .5) return K;
      const good = (x, z) => { const k = w.tile(x, z); return w.region[k] && !w.at[k] && !w.cover[k] && !w.block[k]; }; while (pts.length > 4 && !good(...pts[pts.length - 1])) pts.pop(); if (pts.slice(1).some(p => !good(p[0], p[1]) || w.wd[w.tile(p[0], p[1])] > .1)) return K;
      for (let n = 0; n < 3; n++) { const q = pts.map(p => [...p]); for (let i = 1; i < pts.length - 1; i++) { const X = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, Z = (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4; if (good(X, Z)) q[i] = [X, Z]; } pts = q; } if (grade(w, pts) > GRADE + .1) return K;
      this.roads.push({ id: this.next++, civ: c.id, dp: b.id, pts: pts.map(p => p.map(r2)), lv: 0, to: Math.max(1, (MAKE[c.age] || 1) - (hyp(b.x - c.x, b.z - c.z) > 16 ? 1 : 0)), done: 0, a: c.id, b: 0, t: Math.round(this.t) }); return K;
    },
    // the path to a door that is still used stays, whatever the grass wants
    busy(r) { const v = old.busy.call(this, r); return r.dp ? this.builds.some(b => b.id === r.dp) ? Math.max(2, v) : 0 : v; },
  });
  // hands that have just taken hold of a tool are not free yet
  const HELD = { construct: 32, pave: 60, lode: 30, fell: 25, make9: 60, forge: 60 }, idle = P.idle; P.idle = function (p) { const q = p.plot; return !(q && HELD[q.k] > q.t && !p.scared) && idle.call(this, p); };
  P.town = function (c, F) {
    old.town.call(this, c, F); if (c.trek || c.camp9 || !F.length) return; const S = this.sim, R = this.R, w = S.world, mine = S.builds.filter(b => b.civ === c.id && b.done >= 1 && !b.burnt && b.kind !== 'center'); if (!mine.length) return;
    const n = mine.find(b => !b.k9); if (n) { n.k9 = S.link9(c, n) || [w.tile(n.x, n.z)]; } else { const b = mine[(c.up9 = ((c.up9 || 0) + 1) % mine.length)]; if (b?.k9) for (const k of b.k9) if (w.trail[k] < .62 && !w.at[k] && !w.cover[k]) w.trail[k] = .8; }
    if (!this.night && !this.danger(c) && c.age && R() < .5) { const r = S.roads.find(r => r.dp && r.civ === c.id && r.done < r.pts.length && F.filter(p => p.plot?.k === 'pave' && p.plot.r === r.id).length < 2); if (r) { const [x, z] = r.pts[Math.min(r.pts.length - 1, r.done | 0)], p = F.filter(p => p.age > 15 && p.age < 62 && p.id !== S.me && this.free(p) && !p.carry && !p.deep && !p.sick && p.job !== 'event' && hyp(p.x - x, p.z - z) < 28).sort((p, q) => hyp(p.x - x, p.z - z) - hyp(q.x - x, q.z - z))[0]; if (p) this.begin(p, { k: 'pave', r: r.id, i: F.filter(p => p.plot?.k === 'pave' && p.plot.r === r.id).length, up: r.lv }); } }
    if (this.night || this.danger(c) || c.food < c.pop * .8 || R() > .3 || F.filter(p => p.plot?.k === 'drop9').length > F.length / 22) return; let b = null, bs = 45; for (const o of mine) { if (o.kind === 'field' || o.kind === 'post' || hyp(o.x - c.x, o.z - c.z) > 34) continue; const v = S.t - (o.vis9 || 0) * 1 - (o.kind === 'house' ? 120 : 0) - hyp(o.x - c.x, o.z - c.z) * 1.5 + R() * 20; if (v > bs) { bs = v; b = o; } } if (!b) return; const [x, z] = S.door9(b, .35);
    const p = F.filter(p => p.age > 9 && p.id !== S.me && this.free(p) && !p.carry && !p.deep && !p.sick && p.job !== 'event').sort((p, q) => hyp(p.x - x, p.z - z) - hyp(q.x - x, q.z - z))[0]; if (!p || hyp(p.x - x, p.z - z) > 26) return; b.vis9 = S.t; this.begin(p, { k: 'drop9', b: b.id, x, z, n: 9 + R() * 8 });
  };
  P.on_drop9 = function (p, q, c, dt) {
    const S = this.sim, R = this.R, b = S.builds.find(o => o.id === q.b); if (!b || !c || q.t > 80 || q.lost || this.danger(c)) return this.end(p); if (!q.at) { if (this.walk(p, q.x, q.z, .8, dt) || p.stuck > 2) q.at = q.t; return; }
    const D = DOES[b.kind], u = q.t - q.at, L = D?.[0] || ['listen', 'point', 'talk']; p.mv = 0; p.dir = Math.atan2(b.x - p.x, b.z - p.z); p.anim = L[(u / 4 | 0) % L.length]; if (u < q.n) return; p.me.mood = Math.min(1, (p.me.mood || 0) + .04); if (D && R() < .3) S.lives.feel(p, D[1], .05); if (b.kind === 'house' && b.own !== p.id) { const o = S.byId.get(b.own); if (o) S.lives.tie(p, o, .03); } this.end(p);
  };
}
