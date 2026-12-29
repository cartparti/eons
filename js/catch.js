// Living off the land where you can see it: hunting parties with a handcart, the kill dragged, slung over a shoulder or wheeled home,
// boats out fishing most days, rods along the bank, and swimmers when it is warm.
import { ANIMALS } from './config.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0], LARGE = 5;
const low = s => s.toLowerCase();
export function outdoors(Sim, Society, DO) {
  const P = Society.prototype, old = { toil: P.toil, haulHome: P.haulHome, town: P.town, end: P.end, goHunt: P.goHunt, launch: Sim.prototype.launch, pastime: P.pastime };
  DO.spoil = (p, q) => { const n = low(ANIMALS[q.sp].name); return { drag: q.cart ? `Dragging a ${n} to the cart` : `Dragging a ${n} home`, sling: `Carrying a ${n} home`, load: `Lifting a ${n} onto the cart`, haul: `Wheeling a ${n} home`, cut: `Butchering a ${n}` }[q.s]; }; DO.gamehand = () => 'Helping to bring the kill home';
  const helpers = (S, p) => S.people.filter(o => o.plot?.k === 'gamehand' && o.plot.lead === p.id);
  P.end = function (p) { p.pull = 0; return old.end.call(this, p); };
  // a hunter after big game takes a handcart along, once there are wheels
  P.goHunt = function (p, c) { const ok = old.goHunt.call(this, p, c); if (ok && p.plot?.k === 'hunt') { const a = this.sim.fauna.list.find(a => a.id === p.plot.a); if (a && c.age > 1 && ANIMALS[a.sp].meat > LARGE) p.plot.pulls = 1; } return ok; };
  P.toil = function (p, q, c, dt) {
    if (q.k !== 'hunt') return old.toil.call(this, p, q, c, dt); const S = this.sim, a = S.fauna.list.find(a => a.id === q.a); if (a) { q.sp = a.sp; q.ad = a.dir; if (q.pulls && !q.cart && hyp(a.x - p.x, a.z - p.z) < 9) { q.cart = [p.x - Math.sin(p.dir) * .4, p.z - Math.cos(p.dir) * .4, p.dir]; p.pull = 0; } else if (q.pulls && !q.cart) p.pull = 1; }
    // the others of the party lend a hand with what one of them has brought down
    else if (!q.kill) { const lead = S.people.find(o => o !== p && o.civ === p.civ && (o.plot?.k === 'hunt' && o.plot.kill || o.plot?.k === 'spoil' && o.plot.s !== 'cut') && o.plot.a === q.a); if (lead && ANIMALS[lead.plot.sp].meat > 2) { const cart = q.cart; if (cart && !lead.plot.cart) lead.plot.cart = cart; const i = helpers(S, lead).length; this.begin(p, { k: 'gamehand', lead: lead.id, i }); return; } }
    this.hunting = q; const v = old.toil.call(this, p, q, c, dt); this.hunting = null; return v;
  };
  P.haulHome = function (p, c, food, what) {
    const q = this.hunting; if (what !== 'meat' || !q?.kill || q.sp === undefined) return old.haulHome.call(this, p, c, food, what); const S = this.sim, m = ANIMALS[q.sp].meat, b = ['smokehouse', 'butcher', 'cookhouse'].map(k => S.builds.find(b => b.civ === c.id && b.kind === k && b.done >= 1)).find(Boolean), f = b?.face || 0;
    const to = b ? [b.x + Math.sin(f) * 1.25 + Math.cos(f) * .35, b.z + Math.cos(f) * 1.25 - Math.sin(f) * .35] : [c.x + 1.2, c.z + .9]; this.begin(p, { k: 'spoil', a: q.a, sp: q.sp, food: food * (c.pop < 45 ? 1.6 : 1.1), cart: q.cart, s: m <= LARGE ? 'sling' : 'drag', to, bx: q.x, bz: q.z, bd: q.ad || 0, n: 0 });
  };
  P.on_gamehand = function (p, q, c, dt) {
    const S = this.sim, l = S.byId.get(q.lead), g = l?.plot; if (!g || g.k !== 'spoil' || this.danger(c) || q.t > 200) return this.end(p); const s = Math.sin(l.dir), n = Math.cos(l.dir), side = q.i % 2 ? -.24 : .24, back = g.s === 'haul' ? -.95 - (q.i >> 1) * .3 : g.s === 'drag' ? 0 : -.5, x = l.x + s * back + n * side, z = l.z + n * back - s * side, d = hyp(x - p.x, z - p.z);
    if (g.s === 'load' || g.s === 'cut') { if (hyp(l.x - p.x, l.z - p.z) > .75) { p.pull = 0; this.walk(p, l.x + n * side * 1.6, l.z - s * side * 1.6, 1.2, dt); } else { p.mv = 0; p.dir = Math.atan2(g.bx - p.x, g.bz - p.z); p.anim = 'gather'; } return; }
    if (d > 3) { p.pull = 0; this.walk(p, x, z, S.gait(p) * 1.25, dt); return; } p.pull = g.s === 'sling' ? 0 : 1; if (d > .07) { S.move(p, x, z, Math.min(1.5, .35 + d * 2.4) * dt); p.mv = l.mv; p.mover = 1; p.anim = null; } else p.mv = l.mv; p.dir = l.dir; q.near = 1;
  };
  P.on_spoil = function (p, q, c, dt) {
    const S = this.sim, R = this.R, L = helpers(S, p), near = L.filter(o => hyp(o.x - p.x, o.z - p.z) < 1.4).length, m = ANIMALS[q.sp].meat; if (q.t > 220 || this.danger(c)) { if (q.t > 220) S.gain(c, 'meat', q.food * .7); return this.end(p); }
    const trail = (gap, x, z) => { const dx = p.x - x, dz = p.z - z, d = hyp(dx, dz) || 1; return d > gap ? [p.x - dx / d * gap, p.z - dz / d * gap] : [x, z]; };
    if (q.s === 'drag') { // hands on its legs, walking it over the grass
      if (hyp(q.bx - p.x, q.bz - p.z) > .9) { this.walk(p, q.bx, q.bz, 1, dt); return; } const t = q.cart || q.to; if (q.cart && hyp(t[0] - p.x, t[1] - p.z) < .75) { q.s = 'load'; q.w = q.t; p.pull = 0; return; } p.pull = 1; if (this.walk(p, t[0], t[1], Math.min(.95, .46 + near * .16 + (m < 9 ? .1 : 0)), dt) || q.lost && !q.cart) { q.s = 'cut'; q.w = q.t; return; } if (q.lost) { q.cart = 0; q.lost = 0; q.way = null; } [q.bx, q.bz] = trail(.52, q.bx, q.bz); q.bd = Math.atan2(p.x - q.bx, p.z - q.bz) + 3.1416; if ((q.run = (q.run || 0) + dt) > 1.1 && q.n < 14) { q.run = 0; q.n++; S.war.spill(q.bx, q.bz, .07); } return;
    }
    if (q.s === 'load') { p.mv = 0; p.anim = 'gather'; p.dir = Math.atan2(q.cart[0] - p.x, q.cart[1] - p.z); if (q.t - q.w > 1.8) { q.bx = q.cart[0]; q.bz = q.cart[1]; } if (q.t - q.w > 3.4) { q.s = 'haul'; q.way = null; if (R() < .5) this.say(p, pickOf(near ? ['Ready? Lift!', 'That will feed the whole street.', 'Mind the wheel. Go on, push!'] : ['There. The wheels do the rest.', 'Heavy brute.'], R), 4); } return; }
    if (q.s === 'cut') { p.mv = 0; p.pull = 0; p.anim = 'gather'; if (q.t - q.w > 1.5 && !q.b0) { q.b0 = 1; S.war.spill(p.x, p.z, .1); } if (q.t - q.w > 6) { S.gain(c, 'meat', q.food * 1.6); S.lives.feel(p, 'We brought it all the way home', .18); if (R() < .3) this.say(p, pickOf([`${ANIMALS[q.sp].name} tonight!`, 'Somebody light the fire!', 'Save me the liver.', 'Who is hungry?'], R), 5); for (const o of L) this.end(o); this.end(p); } return; }
    p.pull = q.s === 'haul' ? 1 : 0; const there = this.walk(p, q.to[0], q.to[1], q.s === 'haul' ? .82 + near * .08 : .92, dt); if (q.s === 'haul') { const [x, z] = trail(.42, q.cart[0], q.cart[1]); q.cart = [x, z, Math.atan2(p.x - x, p.z - z)]; q.bx = x; q.bz = z; } else { q.bx = p.x; q.bz = p.z; } if (there || q.lost) { q.s = 'cut'; q.w = q.t; q.bx = p.x + Math.sin(p.dir) * .34; q.bz = p.z + Math.cos(p.dir) * .34; }
  };
  // boats stay out long enough to be seen at it
  Sim.prototype.launch = function (c, kind, crew, from, path) { const b = old.launch.call(this, c, kind, crew, from, path); if (crew[0]?.plot?.k === 'crew') this.lateStay = b; return b; };
  const crew = P.on_crew; P.on_crew = function (p, q, c, dt) { crew.call(this, p, q, c, dt); const b = this.sim.lateStay; if (b) { b.stay = 38 + this.R() * 60; this.sim.lateStay = null; } };
  P.town = function (c, F) {
    old.town.call(this, c, F); if (this.danger(c) || c.revolt || this.night || c.pop < 8) return; const S = this.sim, R = this.R, w = S.world, out = {}; for (const p of F) if (p.plot) { const k = p.plot.k === 'fun' ? p.plot.f : p.plot.k; out[k] = (out[k] || 0) + 1; } const N = k => out[k] || 0, hands = () => F.filter(p => p.age > 15 && p.age < 60 && this.free(p) && !p.carry && p.job !== 'event' && !(p.me.lost & 15) && !p.guard && hyp(p.x - c.x, p.z - c.z) < 22), first = k => { const L = hands(); return L.find(p => p.me.craft === k) || L[0]; };
    if (R() < .14 && N('hunt') + N('spoil') < 1 + c.pop / (c.age > 5 ? 90 : 45)) { const p = first('hunter'); if (p && this.goHunt(p, c)) { const more = Math.min(3, 1 + (R() * 2.4 | 0)); let n = S.people.filter(o => o !== p && o.plot?.k === 'hunt' && o.plot.a === p.plot.a).length; for (const o of hands()) { if (n >= more) break; if (hyp(o.x - p.x, o.z - p.z) < 14) { this.begin(o, { k: 'hunt', a: p.plot.a, n: 0 }); n++; } } if (n) this.say(p, pickOf(['Quiet from here on.', 'Bring the ropes. It is a big one.', 'Wind is right. Come on.', 'Last one home skins it.'], R), 4); } }
    if (R() < .12 && N('fish') < 1 + c.pop / 30) { const p = first('fisher'); if (p) this.goFish(p, c); }
    const h = c.port; if (h?.p >= 1 && R() < .2 && S.boats && S.boats.filter(b => b.civ === c.id && b.fish && b.s !== 'done').length + F.filter(p => p.plot?.k === 'crew' && !p.plot.leg && !p.plot.lead).length < 1 + c.pop / 26 && S.weather.rough(h.to[0], h.to[1]) < .42) { const L = hands().sort((a, b) => (b.me.craft === 'fisher') - (a.me.craft === 'fisher')); if (L.length > 1) { this.begin(L[0], { k: 'crew', i: 0 }); for (let i = 1; i < Math.min(L.length, 2 + (c.pop > 40)); i++) this.begin(L[i], { k: 'crew', i, lead: L[0].id }); } }
    if (R() < .2 && N('dip') < 2 + c.pop / 22 && w.temp[w.tile(c.x, c.z)] - S.winter * .22 > .4) { const L = F.filter(p => p.age > 6 && p.age < 60 && this.free(p) && !p.carry && p.job !== 'event' && !(p.me.lost & 15) && hyp(p.x - c.x, p.z - c.z) < 18); if (L.length) this.pastime(pickOf(L, R), c, 'dip'); }
  };
}
// everything going on out there, sorted, for the list that takes you to it
export const SIGHTS = [
  ['Fishing boats', s => (s.boats || []).filter(b => b.fish && b.s !== 'done').map(b => s.byId.get(b.crew[0]))], ['Fishing from the bank', (s, p) => p.plot?.k === 'fish' && p.plot.at], ['Ships and ferries', s => (s.boats || []).filter(b => !b.fish && b.s !== 'done').map(b => s.byId.get(b.crew[0]))],
  ['Hunting', (s, p) => p.plot?.k === 'hunt'], ['Bringing home a kill', (s, p) => p.plot?.k === 'spoil'], ['Working the fields', (s, p) => p.plot?.k === 'field'], ['Herding and milking', (s, p) => p.plot?.k === 'herd'], ['Picking fruit', (s, p) => p.plot?.k === 'pick'], ['Baking and cooking', (s, p) => ['bakes', 'kitchen', 'brew'].includes(p.plot?.k)], ['Eating out', (s, p) => p.plot?.k === 'dine'],
  ['Swimming', (s, p) => p.plot?.f === 'dip' && p.plot.in], ['Playing', (s, p) => ['ball', 'tag', 'snow', 'kite', 'snowman'].includes(p.plot?.f)], ['Courting', (s, p) => p.plot?.k === 'date'], ['Building', (s, p) => p.job === 'build' || ['pave', 'jetty', 'sculpt'].includes(p.plot?.k)], ['Digging and shaping land', (s, p) => p.plot?.k === 'dig'], ['Music and shows', (s, p) => ['perform'].includes(p.plot?.k) || ['play', 'juggle'].includes(p.plot?.f)], ['On the road', (s, p) => p.plot?.k === 'travel' && !p.sea], ['On a pilgrimage', (s, p) => p.plot?.k === 'pilgrim'], ['Praying', (s, p) => p.plot?.k === 'rite' || p.job === 'pray'], ['Training for war', (s, p) => p.plot?.k === 'drill'], ['On trial', (s, p) => p.plot?.k === 'accused'],
];
export const sights = s => SIGHTS.map(([name, f]) => [name, f.length > 1 ? s.people.filter(p => f(s, p)) : f(s).filter(Boolean)]);
// where each dead animal lies, and which carts are about, for the renderer
export function game(s) {
  const A = [], C = []; for (const p of s.people) { const q = p.plot; if (!q || q.k !== 'hunt' && q.k !== 'spoil') continue; const D = [Math.sin(p.dir), Math.cos(p.dir)];
    if (q.k === 'hunt') { if (q.kill && q.sp !== undefined) A.push({ sp: q.sp, x: q.x, z: q.z, d: q.ad || 0, how: 'lie' }); if (q.pulls && s.t > 0) { if (q.cart) C.push({ o: q, x: q.cart[0], z: q.cart[1], d: q.cart[2] }); else if (p.pull) { q.cx = q.cx ?? p.x - D[0] * .42; q.cz = q.cz ?? p.z - D[1] * .42; const dx = p.x - q.cx, dz = p.z - q.cz, l = hyp(dx, dz) || 1; if (l > .42) { q.cx = p.x - dx / l * .42; q.cz = p.z - dz / l * .42; } C.push({ o: q, x: q.cx, z: q.cz, d: Math.atan2(dx, dz) }); } } continue; }
    const on = q.s === 'haul' || q.s === 'load' && q.t - q.w > 1.8; if (q.cart) C.push({ o: q, x: q.cart[0], z: q.cart[1], d: q.cart[2] }); if (on) A.push({ sp: q.sp, x: q.cart[0], z: q.cart[1], d: q.cart[2], how: 'cart' }); else if (q.s === 'sling') A.push({ sp: q.sp, x: p.rx ?? p.x, z: p.rz ?? p.z, d: (p.rd ?? p.dir) + 1.5708, how: 'sling', p }); else A.push({ sp: q.sp, x: q.bx, z: q.bz, d: q.bd, how: 'lie' });
  } return [A, C];
}
