// The land keeps the books. Hunt too much and the herds stay away, cut the hills bare and the earth washes down into the town,
// leave a place alone and the forest takes it back. Some peoples learn from it, some pack their bags.
import { N, YEAR, BIOMES, ANIMALS } from './config.js';
import { is } from './lives.js';
import { spare54, call54 } from './cases.js';
export const CN = Math.ceil(N / 8);
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0], r2 = v => Math.round(v * 100) / 100, cell = (x, z) => clamp(z >> 3, 0, CN - 1) * CN + clamp(x >> 3, 0, CN - 1);
const SAY = { none: ['Not a single track. Nothing.', 'My father filled this valley with one arrow. I walk all day for a rabbit.', 'These droppings are weeks old.', 'They have learned to stay away from us.', 'Quiet. Too quiet. There is nothing here.'], mud: ['The hill is coming down!', 'It is only rain! It was only rain!', 'Get the children up on the roof!'], grow: ['There was a house here. I am sure of it.', 'The trees have come back. All of them.'] };
// the words a people finds for it, each in its own way
export const LAW56 = { grove: ['The sacred grove', 'Nobody cuts where the forest is already thin, and every free hand plants.'], hunt: ['The quiet season', 'Where the herds are thin, no arrow flies until they are back.'] };
export function wilds56(Sim, Fauna, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, F0 = Fauna.prototype, old = { second: S0.second, sprout: S0.sprout, save: S0.save, load: Sim.load, town: P.town, quarry: F0.quarry, kill: F0.kill, remove: F0.remove, graze: F0.graze, birth: F0.birth, fell: P.goFell, plant: P.goPlant, around: S0.around, deed: S0.deed };
  const pack = (a, f) => { let o = ''; for (let i = 0; i < a.length; i++) o += Math.round(clamp(a[i], 0, 1) * 9); return o.replace(/(.)\1{3,}/g, (m, c) => `${c}x${m.length.toString(36)};`); }, open = (s, a) => { let i = 0; if (s) for (const m of s.matchAll(/(\d)(?:x([0-9a-z]+);)?/g)) { const n = m[2] ? parseInt(m[2], 36) : 1; for (let k = 0; k < n && i < a.length; k++) a[i++] = m[1] / 9; } return a; };
  Object.assign(S0, {
    // one square of the book is eight steps wide: how good the soil is, how hard it has been hunted, how many trees stand there and how many once did
    nat56() {
      if (this.nature56) return this.nature56; const w = this.world, M = this.nature56 = { soil: new Float32Array(CN * CN).fill(1), game: new Float32Array(CN * CN), t0: new Float32Array(CN * CN), t: new Float32Array(CN * CN), st: new Float32Array(CN * CN), at: 0, v: 0 };
      for (let k = 0; k < N * N; k++) { const c = cell(k % N, k / N | 0); if (w.tree0[k] > .3) M.t0[c]++; if (w.tree[k] > .3) M.t[c]++; if (w.th[k] > 0) M.st[c] += Math.min(2, w.ts[k]) / 64; } return M;
    },
    soil56(x, z) { const M = this.nature56; return M ? M.soil[cell(x, z)] : 1; },
    // the same, without hard edges, for painting
    bare56(x, z) { const M = this.nature56; if (!M) return 0; const a = clamp(x / 8 - .5, 0, CN - 1.001), b = clamp(z / 8 - .5, 0, CN - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * CN + i, S = M.soil; return 1 - ((S[k] * (1 - u) + S[k + 1] * u) * (1 - v) + (S[k + CN] * (1 - u) + S[k + CN + 1] * u) * v); },
    loss56(x, z) { const M = this.nat56(), c = cell(x, z); return M.t0[c] > 7 ? clamp(1 - M.t[c] / M.t0[c], 0, 1) : 0; },
    // the state of the land around a town: [forest left, soil, wild game], each from 0 to 1
    land56(c, r = 24) { const M = this.nat56(), a = Math.max(0, c.x - r >> 3), b = Math.min(CN - 1, c.x + r >> 3), d = Math.max(0, c.z - r >> 3), e = Math.min(CN - 1, c.z + r >> 3); let t = 0, t0 = 0, s = 0, g = 0, n = 0, hill = 0, hn = 0; for (let j = d; j <= e; j++) for (let i = a; i <= b; i++) { const k = j * CN + i, x = i * 8 + 4, z = j * 8 + 4; if (x >= N || z >= N || hyp(x - c.x, z - c.z) > r || this.world.th[this.world.tile(x, z)] < 0) continue; n++; t += Math.min(M.t[k], M.t0[k]); t0 += M.t0[k]; s += M.soil[k]; g += M.game[k]; if (this.world.y(x, z) > this.world.y(c.x, c.z) + 1) { hn++; hill += 1 - M.soil[k]; } } n ||= 1; return { wood: t0 > 20 ? t / t0 : 1, bare: t0 <= 20, soil: s / n, game: 1 - g / n, hill: hn ? hill / hn : 0 }; },
    sprout(k) { return old.sprout.call(this, k) * (.6 + .4 * this.soil56(k % N, k / N | 0)); },
    hunted56(x, z, v = .15) { const M = this.nat56(); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = (x >> 3) + i, b = (z >> 3) + j; if (a < 0 || b < 0 || a >= CN || b >= CN) continue; const k = b * CN + a; M.game[k] = Math.min(1, M.game[k] + (i || j ? v * .36 : v)); } },
    log56(c, t) { const L = c.land56 || (c.land56 = { w: 0, log: [] }); L.log.unshift([this.year, t]); if (L.log.length > 10) L.log.length = 10; return L; },
    law56(c, k, on, by) {
      const L = c.land56 || (c.land56 = { w: 0, log: [] }), T = LAW56[k]; if (!!L[k] === !!on) return ''; L[k] = on ? this.year : 0; const who = by || this.realm.ruler(c), t = on ? `${who ? who.name : 'The elders'} of ${c.name} ${k === 'grove' ? 'declares the last trees sacred. For every tree that falls, two are planted' : 'sends the hunters home. Until the herds are back, no one shoots where they are thin'}.` : `${c.name} ${k === 'grove' ? 'lets the axes back into the forest' : 'takes its bows off the wall again'}.`;
      this.log56(c, on ? `${T[0]} is law` : `${T[0]} ends`); this.note(t, c, c.x, c.z, on ? 'peace' : undefined); if (on) this.moment('law', c.x, c.z, 5, `${T[0]} in ${c.name}`, who?.id); for (const p of this.folk(c)) if (p.age > 14) this.lives.feel(p, on ? k === 'grove' ? 'We are leaving something for the children' : 'The woods can breathe out' : 'We can take what we need again', p.me.craft === (k === 'hunt' ? 'hunter' : 'cutter') ? on ? -.12 : .1 : on ? .05 : 0); return t;
    },
    // rain on a bare hill: brown water, straight through the streets
    wash56(c) {
      const w = this.world, L = this.log56(c, 'Mud and water came down from the bare hills'); L.fl = this.t; L.w = Math.min(1, L.w + .3); let x = c.x, z = c.z; for (let n = 0; n < 40; n++) { const a = this.rand() * 6.283, d = 2 + this.rand() * 8, X = c.x + Math.sin(a) * d, Z = c.z + Math.cos(a) * d; if (w.y(X, Z) < w.y(x, z) && w.wd[w.tile(X, Z)] < .1 && w.th[w.tile(X, Z)] > 0) { x = X; z = Z; } } const f = { k: 'flood', x, z, r: 11, y: w.y(x, z) - .8, up: 0, t: this.t, len: 44 }; (w.fl9 = w.fl9 || []).push(f); (this.hav9 = this.hav9 || []).push(f);
      const M = this.nat56(); M.soil[cell(x, z)] = Math.min(1, M.soil[cell(x, z)] + .12); this.note(`The hills above ${c.name} are bare, and nothing holds the rain any more. Mud and brown water come down through the streets.`, c, x, z); this.moment('flood', x, z, 7, `The bare hills come down on ${c.name}`); this.react?.(x, z, 12, ['point', 'brow', 'cower'], 5, 'shake', .5); const F = this.folk(c).filter(p => p.age > 10 && hyp(p.x - x, p.z - z) < 12); if (F.length) this.lives.say(pickOf(F, this.rand), pickOf(SAY.mud, this.rand), 5);
    },
    second() {
      old.second.call(this); this.later(() => {
        const M = this.nat56(), w = this.world, R = this.rand, f = M.at = (M.at + 1) % 12, dt = 12, near = this.civs.filter(c => !c.gone) , old9 = [...(this.relics || []), ...this.civs.filter(c => c.ghost && this.t - c.ghost > YEAR * .7)];
        for (let c = f; c < CN * CN; c += 12) {
          const i = c % CN, j = c / CN | 0, x0 = i * 8, z0 = j * 8; let t = 0; for (let b = z0; b < Math.min(N, z0 + 8); b++) for (let a = x0; a < Math.min(N, x0 + 8); a++) if (w.tree[b * N + a] > .3) t++; M.t[c] = t;
          const loss = M.t0[c] > 7 ? clamp(1 - t / M.t0[c], 0, 1) : 0, s = M.soil[c], wet = this.weather.wetAt(x0 + 4, z0 + 4); if (loss > .4) M.soil[c] = Math.max(.08, s - (loss - .35) * (.3 + M.st[c] * .9) * (wet ? 2.4 : .7) * dt / (YEAR * 1.3)); else if (s < 1) M.soil[c] = Math.min(1, s + dt / (YEAR * 9)); if (M.game[c] > 0) M.game[c] = Math.max(0, M.game[c] - dt / (YEAR * 6)); if ((s * 7 | 0) !== (M.soil[c] * 7 | 0)) M.v++;
          // far from people the wild comes back on its own, and over old walls it comes back thickest
          const X = x0 + 4, Z = z0 + 4, ruin = old9.find(r => hyp(r.x - X, r.z - Z) < 12); if (!ruin && loss < .12 || !ruin && near.some(q => hyp(q.x - X, q.z - Z) < (q.land56?.grove ? 8 : 17))) continue; for (let n = 0; n < (ruin ? 3 : 1); n++) { const a = Math.min(N - 1, x0 + R() * 8 | 0), b = Math.min(N - 1, z0 + R() * 8 | 0), k = b * N + a; if (w.tree[k] > .05 || !(w.tree0[k] > .3) && !(ruin && BIOMES[w.biome[k]].trees > .02 && R() < .5) || w.at[k] || w.road[k] && !ruin || w.cover[k] || w.wd[k] > .05 || w.th[k] < .1 || w.ts[k] > 2.2 || w.fire[k] || ruin && t > Math.max(14, M.t0[c])) continue; w.setTree(k, .14); }
        }
        for (const r of this.relics || []) { r.wild = Math.min(1, r2((r.wild || Math.min(1, (this.year - r.y1) / 12)) + (R() < .1 ? .01 : 0))); if (R() < .0012 && this.fauna.hmap) { const h = pickOf(this.fauna.herds.filter(h => !ANIMALS[h.sp].eats && !h.march && hyp(h.x - r.x, h.z - r.z) < 60), R); if (h) { h.march = [r.x, r.z, 200]; if (!r.beast) { r.beast = 1; this.jot?.(`${ANIMALS[h.sp].name} graze between the walls of ${r.name}, where people once bought bread.`, 0, r); } } } }
        // herds remember where the arrows came from
        if (f % 4 === 0 && this.fauna.herds.length) for (let n = 0; n < 3; n++) { const h = pickOf(this.fauna.herds, R); if (h.march || ANIMALS[h.sp].eats || M.game[cell(h.x, h.z)] < .45) continue; for (let u = 0; u < 12; u++) { const a = R() * 6.283, d = 18 + R() * 30, x = h.x + Math.sin(a) * d, z = h.z + Math.cos(a) * d; if (!this.fauna.ok(x, z) || M.game[cell(x, z)] > .2) continue; h.march = [x, z, 150]; break; } }
      });
    },
    around(p) { const o = old.around.call(this, p); if (p.deep || p.sea || p.army || p.age < 8 || !this.nature56) return o; const w = this.world, k = w.tile(p.x, p.z); if ((this.loss56(p.x, p.z) > .35 || this.soil56(p.x, p.z) < .8) && w.tree[k] < .05 && !w.at[k] && !w.road[k] && !w.cover[k] && w.wd[k] < .05 && w.ts[k] < 2) { o.push([.85, 'tree56', 'Plant a tree', k]); o.sort((a, b) => a[0] - b[0]); } return o; },
    deed(p, k, v) { if (k !== 'tree56') return old.deed.call(this, p, k, v); return this.busy7(p, 'Planting a tree', 'hoe', 7, () => { const w = this.world; if (w.tree[v] > .05 || w.at[v]) return; w.setTree(v, .16); const M = this.nat56(), c = cell(p.x, p.z); M.soil[c] = Math.min(1, M.soil[c] + .03); p.me.trees56 = (p.me.trees56 || 0) + 1; this.lives.feel(p, 'I planted a tree today. I will not sit under it', .12); const n = p.me.trees56, C = this.civ(p.civ); if (n === 10 || n === 40) { this.lives.log(p, `Planted ${n} trees with their own hands`); for (const q of this.folk(C)) if (q !== p && q.age > 9) this.lives.tie(q, p, .04); this.tellYou?.(p, `${n} trees. People have started to notice.`); } }); },
    save() { const d = old.save.call(this), M = this.nature56; if (M) d.nat56 = [pack(M.soil), pack(M.game)]; return d; },
  });
  Sim.load = d => { const s = old.load.call(Sim, d); if (d.nat56) { const M = s.nat56(); open(d.nat56[0], M.soil); open(d.nat56[1], M.game); } return s; };
  // ---- the hunt
  F0.quarry = function (c, r) {
    const a = old.quarry.call(this, c, r), S = this.sim; if (!a || !S.nature56) return a; const g = S.nature56.game[cell(a.x, a.z)], C = c.civ !== undefined ? S.civ(c.civ) : c, L = C?.land56; if (L?.hunt && g > .25 && !(C.food < (C.pop || 1) * .5 && S.rand() < .3)) return null;
    if (g > .6 && S.rand() < (g - .5) * 1.3) { if (c.civ !== undefined && S.rand() < .05 && !c.deep) S.lives.say(c, pickOf(SAY.none, S.rand), 4); if (C && S.t - (L?.ht || -999) > YEAR * 3 && g > .8) { S.log56(C, 'The hunters came home with nothing').ht = Math.round(S.t); C.land56.w = Math.min(1, C.land56.w + .2); S.note(`The hunters of ${C.name} walk all day and see nothing. They have emptied the land around them.`, C, a.x, a.z); } return null; } return a;
  };
  F0.remove = function (a) { const h = this.sim.hero; if (h && a.hurt > .3 && hyp(h.x - a.x, h.z - a.z) < 2) this.sim.hunted56(a.x, a.z, .3); return old.remove.call(this, a); };
  F0.kill = function (id, p) { const a = this.list.find(a => a.id === id), m = old.kill.call(this, id, p); if (m && a) this.sim.hunted56(a.x, a.z, .24 + Math.min(.2, m * .015)); return m; };
  // where the hunters go every day, nothing is born
  F0.graze = function (...a) { this.gz56 = 1; try { return old.graze.apply(this, a); } finally { this.gz56 = 0; } };
  F0.birth = function (h, x, z) { const M = this.sim.nature56; if (this.gz56 && M && M.game[cell(x, z)] > .3 + this.sim.rand() * .5) return; return old.birth.call(this, h, x, z); };
  // ---- the axe and the seedling
  P.goFell = function (p, c, ...r) { const S = this.sim; if (c.land56?.grove && S.nature56) { const L = S.land56(c); if (L.wood < .55 && c.wood > 6 && this.R() < .8) return false; } return old.fell.call(this, p, c, ...r); };
  P.seed56 = function (p, c) {
    const S = this.sim, w = S.world, R = this.R; let b = -1, bv = 0; for (let n = 0; n < 60; n++) { const a = R() * 6.283, d = 5 + R() * 18, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (!w.inside(x | 0, z | 0)) continue; const k = w.tile(x, z); if (w.tree[k] > .05 || !(w.tree0[k] > .3) || w.at[k] || w.cover[k] || w.rim?.[k] || w.road[k] || w.wd[k] > .05 || w.region[k] !== w.region[w.tile(c.x, c.z)]) continue; const v = S.loss56(x, z) + (1 - S.soil56(x, z)) + .1; if (v > bv) { bv = v; b = k; } } if (b < 0) return false; c.cut = c.cut || []; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) { const k = b + j * N + i; if (k !== b && k > 0 && k < N * N && w.tree[k] < .05 && w.tree0[k] > .3 && !w.at[k] && !c.cut.includes(k) && c.cut.length < 60) c.cut.push(k); } call54(this, p, { k: 'plant', g: b, n: 0 }); return true;
  };
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R; if (c.trek || c.gone || F.length < 5 || !S.nature56) return; const L = c.land56 || (c.land56 = { w: 0, log: [] });
    if (L.grove && !S.night && !this.danger(c) && R() < .1) { const p = F.filter(p => p.age > 11 && p.age < 70 && spare54(this, p) && hyp(p.x - c.x, p.z - c.z) < 20); if (p.length) this.seed56(pickOf(p, R), c); }
    if (R() > .05) return; const G = S.land56(c), ruler = S.realm.ruler(c); L.g = [r2(G.wood), r2(G.soil), r2(G.game), G.bare ? 1 : 0];
    if (G.hill > .22 && S.weather.wetAt(c.x, c.z) && S.t - (L.fl ?? -9999) > YEAR * 4 && !(S.world.fl9?.length > 1) && R() < .05 + G.hill * .25) { S.wash56(c); return; }
    // learning takes years, and some never do
    const bad = Math.max(.55 - G.wood, .72 - G.soil, .5 - G.game, 0); if (bad > 0) { const q = ruler ? 1 + is(ruler, 'curious') * .7 + is(ruler, 'humble') * .5 + is(ruler, 'kind') * .3 - is(ruler, 'greedy') * .7 - is(ruler, 'stubborn') * .5 : 1; L.w = Math.min(1, L.w + bad * .035 * Math.max(.1, q)); } const mine = ruler?.id === S.me && S.me;
    if (L.w > .5 && !mine && c.age < 7.5) { if (!L.grove && (G.wood < .5 || G.soil < .7)) S.law56(c, 'grove', 1, ruler); else if (!L.hunt && G.game < .5 && c.food > F.length * .9) S.law56(c, 'hunt', 1, ruler); } if (!mine) { if (L.hunt && (G.game > .85 || c.food < F.length * .25) && S.year - L.hunt > 1) S.law56(c, 'hunt', 0, ruler); if (L.grove && G.wood > .88 && G.soil > .93 && S.year - L.grove > 6) S.law56(c, 'grove', 0, ruler); }
    if (bad > .2 && !L.told && R() < .3) { L.told = 1; S.log56(c, G.soil < .7 ? 'The soil is washing away' : G.wood < .5 ? 'The forest is almost gone' : 'The herds stay away'); S.jot?.(`The old people of ${c.name} say the land is getting tired.`, c.id, c); } if (bad === 0) L.told = 0;
    // or they give up on it, and try again where the ground is still good
    if (G.soil < .5 && c.food < F.length * .8 && F.length > 16 && !L.grove && S.year - (L.left ?? -99) > 8 && !this.danger(c) && R() < .06) { const A = F.filter(p => p.age > 19 && p.age < 48 && p.id !== S.me && p.id !== c.gov?.id && spare54(this, p) && !p.guard).slice(0, 3); if (A.length > 1) { const first = [...new Set(A.flatMap(p => S.house(p, F)))].filter(p => p.id !== S.me && p.me.mate?.[0] !== S.me), n0 = S.civs.length; S.wild(c, F.filter(p => p.id !== S.me && p.me.mate?.[0] !== S.me), first); if (S.civs.length > n0) { L.left = S.year; S.log56(c, 'Families left to find better ground'); S.note(`The fields of ${c.name} give less every year. Some families leave to find better ground.`, c, c.x, c.z); } } }
  };
}
