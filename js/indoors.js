// The buildings of a town are there to be used. People drop in at the bakery, sit in the tavern, say a prayer, get their tools mended,
// and stay in when it is cold or wet. They go through the door, are inside for a while, and come out again.
import { boxOf } from './ground.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0];
// what for, how long, when in the day (m morning, n noon, a afternoon, e evening), what they take away from it
const IN = {
  bakery: ['Buying bread', 6, 'mn', ['Still warm!', 'Two loaves, please.', 'I could smell this from my bed.'], 'Fresh bread, still warm'], butcher: ['At the butcher’s', 6, 'ma', ['The good piece, if you have it.', 'And some bones for the dog.'], 'A good cut of meat for tonight'],
  store: ['In the shop', 8, 'mna', ['Just looking.', 'What does this one cost?', 'I will take it.'], 'I found just what I needed'], restaurant: ['At a table in the restaurant', 16, 'ne', ['A table by the window?', 'The same as always.', 'That was worth every coin.'], 'Somebody else cooked. Bliss'],
  cookhouse: ['Eating in the cookhouse', 11, 'mne', ['What is in the pot today?', 'Is there more?', 'Move over, make room.'], 'A full bowl and good company'], tavern: ['In the tavern', 18, 'ae', ['One more, then home.', 'The usual!', 'Sit, sit! Tell me everything.'], 'I laughed until my ribs hurt'],
  shrine: ['Praying inside', 10, 'me', ['It is so quiet in here.', 'I lit a candle for my mother.'], 'I said what I had to say, and it was heard'], bank: ['At the bank', 7, 'mna', ['I would like to see it with my own eyes.', 'All there? Good.'], 'My savings are safe'], smith: ['At the smithy', 8, 'mna', ['Can you mend this?', 'Mind the sparks!'], 'My tools are sharp again'],
  healer: ['Seeing the healer', 9, 'mna', ['It only hurts when I laugh.', 'Will it leave a scar?'], 'The healer says I will live'], library: ['Reading in the library', 15, 'nae', ['Shh.', 'Have you read this one?'], 'I read something I cannot stop thinking about'], school: ['In class', 18, 'mn', ['I know! I know!', 'Is it over yet?', 'Seven times eight is what?'], 'I learned something today'],
  hall: ['At the town hall', 8, 'mna', ['Who do I see about the well?', 'I want to complain.'], 'They listened. I think'], bath: ['Bathing', 14, 'ae', ['Ahh.', 'Close the door!'], 'Clean, warm and lazy'], museum: ['Looking at old things', 13, 'na', ['How old is it?', 'My grandmother had one of those.'], 'Someone made that a thousand years ago'], brewery: ['Tasting at the brewery', 8, 'ae', ['Only to be sure it is good.'], 'It is good. I checked twice'],
  mill: ['Fetching flour', 6, 'mn', ['Ground fine, please.'], ''], granary: ['Fetching grain', 5, 'ma', ['How full is it?'], ''], dairy: ['Buying cheese', 6, 'mn', ['The old one, that stinks.'], 'Cheese for a week'], smokehouse: ['Fetching smoked meat', 6, 'ma', ['It smells wonderful in here.'], ''], mail: ['Sending a letter', 6, 'mna', ['How long will it take?'], 'I wrote to them at last'], show: ['Watching the show', 20, 'e', ['Shh, it is starting.', 'Bravo!'], 'What a show!'], court: ['At the court', 9, 'mna', ['All rise.'], 'The law is slow. But it is there'], lab: ['Helping with an experiment', 12, 'na', ['Do not touch that.'], 'Something in the jar changed color'],
};
IN.temple = IN['w:cathedral'] = IN['w:domes'] = IN['w:pagoda'] = IN.shrine; IN['w:library'] = IN.library; IN.clinic = IN.healer; const FEED = new Set(['restaurant', 'cookhouse', 'bakery']);
export function indoors(Sim, Society, DO) {
  const P = Society.prototype, S0 = Sim.prototype, old = { town: P.town, end: P.end, visit: P.on_visitplace };
  DO.drop9 = (p, q, S) => q.s === 'in' ? IN[q.kd]?.[0] || 'Inside' : q.s === 'out' ? 'Coming out again' : 'On the way: ' + (IN[q.kd]?.[0] || 'inside').toLowerCase();
  // the doorstep of a building
  S0.step9 = function (b, r = .16) { const q = boxOf(b); return [q.x + q.s * (q.d + r), q.z + q.c * (q.d + r)]; };
  // who is in there right now
  S0.within9 = function (b) { return this.people.filter(p => p.plot?.k === 'drop9' && p.plot.b === b.id && p.plot.s === 'in'); };
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R; if (c.trek || c.revolt || this.night || this.danger(c) || F.length < 6) return; const day = (S.t / 150 + .12) % 1, part = day < .16 ? 'm' : day < .33 ? 'n' : day < .45 ? 'a' : 'e', wet = S.weather.threat(c.x, c.z) > .15 || (S.weather.at(c.x, c.z) && F[0].wetc), cold = S.heat9(c.x, c.z) < 3, cap = F.length * (.1 + (wet ? .06 : 0) + (cold ? .04 : 0)); let on = 0; for (const p of F) if (p.plot?.k === 'drop9') on++; if (on >= cap) return;
    const L = S.builds.filter(b => b.civ === c.id && b.done >= 1 && !b.burnt && !b.shut && IN[b.kind] && IN[b.kind][2].includes(part)); if (!L.length) return;
    for (const p of F) {
      if (on >= cap) break; if (p.age < 5 || p.id === S.me && !S.auto || !this.free(p) || p.deep || p.guard || p.sea || p.ride || p.me.jail || p.me.pow || p.job === 'event' || p.job === 'build' || p.job === 'shop' || S.t - (p.in9 ?? -99) < 55 || hyp(p.x - c.x, p.z - c.z) > 26 || R() > .05 + (wet ? .05 : 0) + (cold ? .03 : 0)) continue;
      let b = null, bs = 1.2; for (const o of L) { const k = o.kind, m = p.me; if (p.age < 15 ? !['school', 'bakery', 'cookhouse', 'library', 'shrine', 'w:library', 'store'].includes(k) : k === 'school') continue; if (p.age < 18 && k === 'tavern' || (k === 'healer' || k === 'clinic') && !p.sick && p.hp > .8 || (k === 'restaurant' || k === 'store') && (m.gold || 0) < 1) continue; let v = R() * 3 - hyp(o.x - p.x, o.z - p.z) * .14; if (FEED.has(k)) v += (1 - (m.full ?? .8)) * 5; if (k === 'school') v += 2.5; if (k === 'shrine' || k === 'temple') v += is(p, 'devout') ? 2.5 : 0; if (k === 'tavern') v += is(p, 'cheerful') || is(p, 'lazy') ? 1.5 : .4; if (k.endsWith('library')) v += is(p, 'curious') || is(p, 'dreamy') ? 2 : -.5; if (k === 'healer' || k === 'clinic') v += 3; if (o.id === p.last9) v -= 1.5; if (v > bs) { bs = v; b = o; } }
      if (!b) continue; if (S.within9(b).length > 7) continue; const [x, z] = S.step9(b); if (S.dry9(c, x, z) > 60) continue; on++; p.last9 = b.id; this.begin(p, { k: 'drop9', b: b.id, kd: b.kind, s: 'go', x, z, len: IN[b.kind][1] * (.8 + R() * .6) * (wet ? 1.4 : 1) });
    }
  };
  P.on_drop9 = function (p, q, c, dt) {
    const S = this.sim, R = this.R, L = S.lives, b = S.builds.find(o => o.id === q.b), I = IN[q.kd]; if (!b || !I || b.burnt || this.danger(c)) { p.hid = 0; return this.end(p); }
    if (q.s === 'go') { if (q.t > 70 || q.lost) return this.end(p); if (!this.walk(p, q.x, q.z, S.gait(p), dt) && !(p.stuck > 2 && hyp(p.x - q.x, p.z - q.z) < 1)) return; p.dir = Math.atan2(b.x - p.x, b.z - p.z); q.s = 'in'; q.in = q.t; p.hid = 1; p.mv = 0; p.in9 = S.t; S.fx.push({ kind: 'door', x: q.x, z: q.z }); return; }
    p.mv = 0; p.anim = null; if (q.t - q.in < q.len) { p.hid = 1; return; }
    if (q.s === 'in') { // out again, with whatever they came for
      q.s = 'out'; q.out = q.t; p.hid = 0; p.in9 = S.t; p.rx = undefined; p.dir = Math.atan2(q.x - b.x, q.z - b.z); S.fx.push({ kind: 'door', x: q.x, z: q.z }); const m = p.me, k = q.kd; m.mood = Math.min(1, m.mood + .05); if (FEED.has(k) && c.food > 1) m.ate = Math.round(S.t); if (k === 'restaurant' || k === 'store') m.gold = Math.max(0, Math.round(((m.gold || 0) - .5) * 100) / 100); if (k.endsWith('library')) c.know += .15; if (k === 'school') { m.wise = (m.wise || 0) + 1; c.know += .06; } if ((k === 'healer' || k === 'clinic') && p.sick) p.sick = Math.max(1, p.sick - 4); if (p.hp < 1) p.hp = Math.min(1, p.hp + .03);
      for (const o of S.within9(b)) if (o !== p) { L.tie(p, o, .02); L.tie(o, p, .02); } if (I[4] && R() < .22) L.feel(p, I[4], .08); if (R() < .3) this.say(p, pickOf(I[3], R), 4); return;
    }
    if (q.t - q.out > .7) { const w = S.world, x = p.x + Math.sin(p.dir) * .5 * dt, z = p.z + Math.cos(p.dir) * .5 * dt; if (q.t - q.out > 1.6 || w.block[w.tile(x, z)]) return this.end(p); p.x = x; p.z = z; p.mv = 1; }
  };
}
