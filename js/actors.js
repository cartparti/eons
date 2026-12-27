// Decides, every frame, which movement each person is in the middle of, and blends from one into the next.
import { CLIPS, column, PS } from './motion.js';
import { EMO } from './feel.js';
const WORK = { wood: 'wood', stone: 'hammer', load: 'gather', sow: 'gather', tend: 'hoe', clear: 'hoe', wallwork: 'hammer', farm: 'hoe', build: 'hammer', bury: 'hoe', food: 'gather', gather: 'gather', hunt: 'throw', pray: 'pray', mourn: 'weep', lesson: 'sit', raise: 'hold', fetch: 'gather', swim: 'swim' };
const SHOP = { smith: ['hammer', 'hammer', 'saw'], butcher: ['chop', 'hammer'], baker: ['cook', 'gather'], cook: ['cook', 'chop'], weaver: ['cook', 'write'], teacher: ['talk', 'read', 'write'], banker: ['write', 'talk'], worker: ['hammer', 'crank', 'saw'], healer: ['gather', 'cook', 'write'], builder: ['saw', 'hammer'], mason: ['hammer', 'chop'], fisher: ['gather', 'saw'], trader: ['talk', 'write', 'gather'] };
const OLD = 56;
export function pick(p, cv, moving, v, clock) {
  if (p.down) return moving ? 'crawl' : p.down.k; const gun = cv.age > 4, lame = (p.me.lost || 0) & 12 & ~(p.me.pros || 0); if (p.mount && !p.down) return 'ride';
  if (p.job === 'swim' || p.wet && (moving || p.anim !== 'float')) return 'swim'; if (p.wet) return p.anim; if (p.up && p.anim) return p.anim;
  if (p.army || p.guard && p.hunt) { if (p.tank) return 'idle'; if (moving) return lame ? 'limp' : p.push ? 'push' : p.climb ? 'climb' : p.run ? 'panic' : p.bow && !gun ? v > .75 ? 'jog' : 'walk' : gun ? v > .6 ? 'runGun' : 'walkArmed' : v > .95 ? 'charge' : v > .62 ? 'jogArmed' : 'walkArmed'; if (p.anim) return p.anim; return p.pose === 5 ? gun ? 'aim' : 'block' : p.pose === 4 ? gun ? 'aim' : 'idle' : p.pose === 3 ? 'ready' : p.bow && !gun ? 'idle' : 'stand'; }
  if (moving) return p.haul || p.pull || p.carry || p.mat ? 'haul' : p.held ? 'limp' : p.drunk > .5 ? 'stagger' : lame || p.sick && p.me.ill !== 'cold' || (p.me.lost & 12) && p.me.pk < 2 || p.age > 66 && p.me.w < 1.3 ? 'limp' : p.scared > clock || p.run ? 'panic' : v > 1.2 ? 'run' : v > .85 || p.job === 'child' ? 'jog' : p.guard && cv.age ? 'walkArmed' : 'walk';
  if (p.anim) return p.anim; if (WORK[p.job]) return WORK[p.job]; if (p.job === 'shop') { const s = SHOP[p.me.craft]; if (s) return s[((clock / 6 | 0) + p.id) % s.length]; } { const s = EMO[p.fe]?.[6]; if (s && ['idle', 'talk', 'visit', 'child'].includes(p.job) && (p.emoT > clock || (clock / 7 + p.id | 0) % 2)) return s; } if (p.job === 'talk' || p.job === 'parley' || p.job === 'shop') return ((clock / 5 | 0) + p.id) % 2 ? 'talk' : 'listen'; if (p.job === 'visit') return p.id % 3 ? 'listen' : 'sit'; if (p.job === 'child' && p.id % 3 === 0) return 'dance'; if (p.age > OLD && p.job === 'idle' && p.id % 2) return 'sit'; return p.guard && cv.age ? 'stand' : 'idle';
}
// out: column now, column we are leaving, how much of it is left, missing limbs
export function act(p, out, cv, moving, dist, dt, rate, clock, size) {
  const a = p.an || (p.an = { c: 'idle', t: p.id * 1.37 % 5, col: column('idle', 0), old: 0, b: 0, v: 0, n: 0 }), sdt = dt * Math.max(rate, .0001); a.v += ((dist / Math.max(.004, sdt)) - a.v) * Math.min(1, dt * 7);
  const go = p.act && CLIPS[p.act.k] && clock - p.act.t < CLIPS[p.act.k].dur - .04 && !p.down ? p.act : null; let c = go ? go.k : pick(p, cv, moving, a.v, clock); if (!CLIPS[c]) c = 'idle'; const C = CLIPS[c];
  if (c !== a.c || go && go.t !== a.n) { a.old = a.col; a.b = 1; a.c = c; if (C.stride && !a.walk) a.t = p.id * .37 % 1 * C.dur; else if (!C.loop) a.t = 0; else if (!C.stride) a.t = p.id * .73 % 1 * C.dur; else a.t = a.ph * C.dur; a.n = go ? go.t : 0; }
  a.walk = !!C.stride; if (go) a.t = Math.max(0, clock - go.t); else if (C.stride) { a.t += Math.min(dist / (C.stride * size), sdt / C.dur * 2.3) * C.dur; a.ph = a.t / C.dur % 1; } else a.t += dt * Math.min(rate, 3); a.b = Math.max(0, a.b - dt * (go ? 9 : 5.5) * Math.max(1, Math.min(3, rate)));
  a.col = column(c, a.t); out[0] = a.col; out[1] = a.old; const u = a.b; out[2] = u * u * (3 - 2 * u); out[3] = p.me.lost || 0; return out;
}
export function dead(b, out, clock) { const k = CLIPS[b.fall] ? b.fall : 'dieBack', t = b.skip ? 99 : clock - b.t; out[0] = column(k, t); out[1] = out[2] = 0; out[3] = b.lost || 0; return out; }
export { PS };
