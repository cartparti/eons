import { flights } from './flight.js'; import { bottles } from './bottles.js'; import { capsules } from './capsules.js'; import { impostors } from './impostor.js'; import { seers } from './seers.js'; import { mascots } from './mascots.js'; import { dreaming } from './dreams.js'; import { wilds56 } from './wilds.js'; import { stumbles } from './stumbles.js'; import { gestures } from './gestures.js'; import { seats } from './seats.js'; import { revels } from './revels.js'; import { footing } from './footing.js'; import { prison61 } from './prison.js'; import { letters57 } from './mail.js'; import { angling } from './angling.js'; import { hoards } from './hoard.js'; import { outlaws } from './wanted.js'; import { spirits } from './spirits.js'; import { milestones } from './milestones.js'; import { racing } from './racing.js'; import { cookery } from './cookery.js'; import { tunes } from './tunes.js'; import { schools56 } from './schools.js'; import { steel } from './steel.js'; import { errands } from './errands.js'; import { raising } from './raise.js'; import { asking } from './asks.js'; import { bargains } from './bargain.js'; import { conquests } from './conquest.js'; import { owning55 } from './own.js'; import { casefiles } from './cases.js'; import { battles } from './battles.js';
import { STONY } from './newlands.js';
import { shapely } from './form.js';
import { pets } from './pets.js';
import { heirlooms } from './heirs.js';
import { presses } from './press.js';
import { laws } from './laws.js';
import { trails } from './trails.js';
import { loosened } from './loose.js';
import { wits } from './wits.js';
import { gamesday } from './games.js';
import { training } from './train.js';
import { famed } from './fame.js';
import { kinfolk } from './stay.js';
import { commons } from './middle.js';
import { festival } from './fest.js';
import { renaming } from './rename.js';
import { widen } from './widen.js';
import { journeys } from './journeys.js';
import { annals } from './annals.js';
import { legends } from './legends.js';
import { dynasties } from './dynasty.js';
import { bazaars, GOODS } from './bazaar.js';
import { folkways } from './ways.js';
import { bonding } from './bonds.js';
import { climbing } from './climb.js';
import { underground } from './under.js';
import { seafaring } from './navy.js';
import { mysteries } from './mystery.js';
import { autopsies } from './autopsy.js';
import { embodying } from './embody.js';
import { prowling } from './prowl.js';
import { travels } from './travel.js';
import { roads } from './roads.js';
import { genetics } from './genes.js';
import { homes as homesteads } from './homes.js';
import { ramparts } from './ramparts.js';
import { guilds } from './guilds.js';
import { warpath } from './warpath.js';
import { warmind } from './warmind.js';
import { civics, CIVIC } from './civics.js';
// The living world. Pure logic: no drawing, no DOM, so it can be tested on its own.
import { cruelties } from './cruelty.js';
import { grounding, box, boxOf, hit } from './ground.js';
import { pacing } from './pace.js';
import { bodies } from './body.js';
import { leisure } from './leisure.js';
import { lands } from './land.js';
import { supplies } from './supply.js';
import { larders, FOODS, COSTS } from './larder.js';
import { Person, Soul, Build } from './soul.js';
import { seeker } from './seeker.js';
import { wards } from './wards.js';
import { estates } from './estate.js';
import { epochs } from './epochs.js'; import { scenes } from './scenes.js'; import { turnings } from './turns.js'; import { frays } from './fray.js'; import { masters } from './masters.js'; import { ambitions, hunts49 } from './ambitions.js';
import { N, STEP, ARMFUL, YEAR, grow, MEAL, AGES, POWERS, CROWD, MAX_VILLAGES, MAX_ANIMALS, BIOMES, ERA_SPAN } from './config.js';
import { World, rng } from './world.js';
import { forges } from './forge.js';
import { makers } from './maker.js';
import { roots } from './roots.js';
import { slopes } from './slopes.js';
import { hearth } from './hearth.js';
import { hearts } from './heart.js';
import { allure } from './allure.js';
import { mounts } from './mount.js';
import { renowned } from './renown.js';
import { faces } from './face.js';
import { packs } from './pack.js';
import { tales } from './tales.js';
import { speech } from './speech.js';
import { crafts } from './craft.js';
import { feasts } from './feasts.js';
import { havocs } from './havoc.js'; import { brushes } from './brush.js'; import { perks } from './perks.js'; import { pacts } from './pacts.js'; import { plans } from './plans.js'; import { flags } from './flags.js'; import { butchery } from './butcher.js'; import { gifts, able } from './gifts.js'; import { trysts } from './trysts.js'; import { alarms } from './alarm.js'; import { arsenal } from './arsenal.js'; import { access } from './access.js';
import { indoors } from './indoors.js';
import { crossings } from './crossings.js';
import { climate } from './climate.js';
import { growth } from './growth.js'; import { zeal } from './zeal.js'; import { tempting } from './tempt.js'; import { stances } from './stance.js'; import { nerves } from './nerve.js'; import { campaigns } from './campaign.js'; import { limbs } from './limbs.js'; import { rivals } from './foes.js'; import { secrets } from './secrets.js'; import { oaths } from './oaths.js'; import { circles } from './circles.js'; import { tones } from './tone.js';
import { needs } from './needs.js';
import { makeCulture, seal, word, COLORS, REGION_NAME } from './culture.js';
import { Fauna } from './fauna.js';
import { roadside } from './roadside.js';
import { happenings } from './happen.js';
import { wildlife } from './wildlife.js';
import { Weather, sheltering } from './weather.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
import { bridges } from './bridges.js';
import { fates } from './fate.js';
import { siting, quarters } from './siting.js';
import { outdoors } from './catch.js';
import { pilgrims } from './holy.js';
import { timber } from './timber.js';
import { elections } from './vote.js';
import { births } from './birth.js';
import { treks } from './trek.js';
import { plan, settleForm, reform } from './town.js';
import { Society } from './society.js';
import { Lives, CRAFTS } from './lives.js';
import { talk } from './talk.js';
import { Realm } from './realm.js';
import { War } from './war.js';
import { earthworks, WORKS } from './earth.js';
import { together } from './together.js';
import { feelings } from './feel.js';
import { EVENTS, DO } from './society.js';
import { military } from './army.js';
import { uprising } from './revolt.js';
import { justice } from './law.js';
import { healing } from './health.js';
import { wonders } from './wonders.js';
import { vices } from './vice.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b);
const COST = { hall: { wood: 16, stone: 0 }, trade: { wood: 9, stone: 3 }, house: { wood: 7, stone: 0 }, farm: { wood: 4, stone: 0 }, shrine: { wood: 10, stone: 6 } };
// the trades a town takes up: which, from what era, and how many people it takes to support one
const TRADE = [['healer', 1, 15], ['fishery', 1, 13], ['butcher', 1, 17], ['smith', 1, 21], ['brewery', 1, 23], ['jail', 2, 22], ['store', 2, 24], ['mill', 2, 27], ['school', 3, 32], ['tavern', 3, 30], ['bank', 3, 38], ['works', 4, 44], ['clinic', 5, 40], ['show', 5, 46], ...Object.entries(CIVIC).filter(([k]) => !FOODS[k]).map(([k, v]) => [k, v[0], v[1]])].sort((a, b) => a[1] * 4 + a[2] - b[1] * 4 - b[2]), G = 8, TN = N / G;
export const TERR = { G, TN };
export const JOB_TEXT = { shop: 'At work', visit: 'Out in town', raise: 'Looking after the children', lesson: 'With a parent', idle: 'Resting', food: 'Gathering food', farm: 'Bringing in the harvest', sow: 'Sowing seed', tend: 'Tending the fields', load: 'Fetching building materials', clear: 'Clearing rubble', wallwork: 'Building the wall', event: 'At a gathering', plot: 'Busy', wood: 'Cutting wood', hunt: 'Hunting', guard: 'Standing guard', gather: 'Gathering building materials', stone: 'Quarrying stone', build: 'Building', pray: 'Praying', home: 'Carrying supplies home', swim: 'Struggling in the water', child: 'Playing', talk: 'Talking', war: 'At war', envoy: 'On a journey of state', parley: 'In talks', fetch: 'Going to bring home the dead', bury: 'Burying the dead', mourn: 'Mourning at the graves' };

const sparse = (a, min) => { const o = []; let l = 0; for (let k = 0; k < a.length; k++) if (a[k] > min) { o.push((k - l).toString(36) + '.' + Math.round(a[k] * 9)); l = k; } return o.join(','); }, unsparse = (t, a) => { let k = 0; if (t) for (const q of t.split(',')) { const [x, y] = q.split('.'); k += parseInt(x, 36); a[k] = y / 9; } };
const sparse2 = t => { const o = []; let v = t[0], n = 0; for (const x of t) { if (x === v) n++; else { o.push(v + '.' + n); v = x; n = 1; } } o.push(v + '.' + n); return o.join(','); }, unsparse2 = (s, t) => { let k = 0; for (const q of s.split(',')) { const [v, n] = q.split('.').map(Number); t.fill(v, k, k += n); } };
const ROAD = new Set(['travel', 'pilgrim', 'voyage', 'migrate', 'resupply']);
export class Sim {
  constructor(seed, fresh = true, tribes = 4, opts = {}, world) {
    this.seed = seed; if (fresh && opts) { opts.riv = 2; if (!world) opts.nb = opts.ws = 1; } this.opts = opts; this.world = world || new World(seed, opts); this.rand = Math.random;
    this.t = 0; this.twisters = []; this.civs = []; this.people = []; this.builds = []; this.log = []; this.fx = [];
    this.next = 1; this.slow = 0; this.todo = []; this.batch = null; this.drip = false; this.weather = new Weather(this); this.fauna = new Fauna(this); this.terrainV = 1; this.buildV = 1; this.stats = { born: 0, died: 0, answered: 0 }; this.byId = new Map(); this.terr = new Uint16Array(TN * TN); this.terrV = 0; this.moments = []; this.ruins = []; this.roads = []; this.roadV = 0; this.society = new Society(this); this.lives = new Lives(this); this.realm = new Realm(this); this.war = new War(this);
    if (fresh) { this.fauna.populate(); this.weather.populate(); const r = rng(seed + 11); if (tribes) for (const s of this.startSpots(tribes, r)) this.band(s[0], s[1], true); this.note('The world is wild and empty of people.'); }
  }
  get season() { return (this.t / YEAR) % 1; }
  get winter() { return Math.pow(Math.max(0, Math.cos((this.season - .875) * 6.2832)), 1.3); }
  get year() { return 1 + (this.y0 || 0) + Math.floor(this.t / YEAR); }
  // something worth watching, for the roaming camera
  moment(kind, x, z, worth, text, who) { this.moments.push({ kind, x, z, worth, text, who, t: this.t }); if (this.moments.length > 40) this.moments.shift(); }
  note(text, civ, x, z, mood) { const e = { y: this.year, text, civ: civ ? civ.id : 0, x, z, mood }; this.log.push(e); if (this.log.length > 150) this.log.shift(); this.fx.push({ kind: 'news', ...e }); }
  name(c) { return word(c.culture, this.rand, this.rand() < .25 ? 3 : 2); }

  startSpots(n, r) {
    const w = this.world, most = Math.max(...w.sizes), big = w.sizes.map((q, i) => q === most || w.G && q > 1500), out = []; let gap = 130;
    for (let tries = 0; out.length < n && tries < 16000; tries++) {
      if (tries % 1500 === 1499) gap -= 9;
      const i = 12 + r() * (N - 24) | 0, j = 12 + r() * (N - 24) | 0; if (!big[w.region[j * N + i]] || !w.canBuild(i, j)) continue; const kind = BIOMES[w.biome[j * N + i]].id; if (tries < 12000 && (kind === 'beach' || kind === 'marsh' || out.some(o => BIOMES[w.biome[o[1] * N + o[0]]].id === kind))) continue; let water = false; w.each(i, j, 9, (a, b, k) => { if (w.wd[k] > .1 && w.th[k] > -.5) water = true; }); if (!water && tries < 11000) continue;
      let ok = 0, all = 0; w.each(i, j, 5, (a, b) => { all++; if (w.canBuild(a, b)) ok++; });
      if (ok / all > .7 && out.every(o => hyp(o[0] - i, o[1] - j) > gap)) out.push([i, j]);
    }
    return out;
  }
  addCiv(i, j, count, from, road) {
    const alive = this.civs.filter(c => !c.gone); if (alive.length >= MAX_VILLAGES) return null; const used = new Set(alive.map(c => c.color)), color = from ? from.color : COLORS.find(x => !used.has(x)) || COLORS[this.rand() * COLORS.length | 0], culture = seal(makeCulture(this.world.biome[j * N + i], this.rand, alive.filter(c => !from || c.color !== from.color), from && from.culture, this.want9));
    let name; do name = from ? this.townName(from) : word(culture, this.rand, 2) + ['i', 'an', 'ar', 'en', 'u'][this.rand() * 5 | 0]; while (this.civs.some(c => c.name === name));
    const c = { id: this.next++, culture, child: !!from, name, color, x: i + .5, z: j + .5, food: 26, wood: 14, stone: 0, know: 0, age: 0, quiet: 12 + this.rand() * 15, gone: false, best: count, turn: Math.round(this.rand() * 62) / 10, walls: [0, 0] };
    this.civs.push(c); if (road) { [c.x, c.z] = road; return c; } this.place(c, 'center', i, j, 1); this.terr[(j / G | 0) * TN + (i / G | 0)] = c.id; this.terrV++;
    for (let k = 0; k < count; k++) { const a = this.rand() * 6.28, d = 1 + this.rand() * 2; this.addPerson(c, c.x + Math.cos(a) * d, c.z + Math.sin(a) * d, 17 + this.rand() * 17); } this.pair(c);
    return c;
  }
  townName(c) { const e = ['dal', 'mere', 'holt', 'ford', 'wick', 'crest', 'haven', 'reach', 'vale']; return word(c.culture, this.rand, 1) + e[this.rand() * e.length | 0]; }
  // the first people of a tribe already know one another
  pair(c) { const F = this.folk(c), L = this.lives; for (const p of F) { const q = F.find(q => q !== p && !p.me.mate && !q.me.mate && q.me.sex !== p.me.sex && !L.kin(p, q)); if (q && this.rand() < .3) { p.me.mate = [q.id, q.name]; q.me.mate = [p.id, p.name]; p.me.ties[q.id] = q.me.ties[p.id] = .9; } for (let n = 0; n < 3; n++) { const o = F[this.rand() * F.length | 0]; if (o !== p) { const v = L.suits(p, o); L.tie(p, o, v); L.tie(o, p, v * .8); } } } }
  addPerson(c, x, z, age, mom, dad) { const w = this.world; if (!w.dry(x | 0, z | 0)) { x = c.x; z = c.z; } const p = new Person({ id: this.next++, civ: c.id, name: this.name(c), x, z, age, guard: false, life: (52 + this.rand() * 32) * (c.culture.gift === 'hardy' ? 1.15 : 1), hp: 1, sick: 0, faith: .25 + this.rand() * .15, job: 'idle', timer: this.rand() * 3, path: null, carry: null, goal: null }); this.people.push(p); this.byId.set(p.id, p); this.lives.soul(p, mom, dad); if (mom && age < 2) p.me.y0 = this.year; return p; }
  get crowd() { return CROWD[this.rules?.crowd] || CROWD.medium; }
  // everyone busy with one kind of plot or pastime, counted once per moment
  engaged(k) { if (this.bT !== this.tick) { this.bT = this.tick; this.bM = new Map(); for (const p of this.people) if (p.plot) { const a = p.plot.f ? 'f' + p.plot.f : p.plot.k; let L = this.bM.get(a); if (!L) this.bM.set(a, L = []); L.push(p); } } return this.bM.get(k) || []; }
  civ(id) { if (!this.cm || this.cn !== this.civs.length || this.cl !== this.civs) { this.cl = this.civs; this.cn = this.civs.length; this.cm = new Map(this.civs.map(c => [c.id, c])); } return this.cm.get(id); }
  folk(c) { return this.people.filter(p => p.civ === c.id); }
  // one building by its number
  bld(id) { const B = this.builds, n = B.length; if (this.bR !== B || this.bN !== n || this.bL !== B[n - 1]) { this.bR = B; this.bN = n; this.bL = B[n - 1]; this.bI = new Map(); for (let i = n - 1; i >= 0; i--) this.bI.set(B[i].id, B[i]); } return this.bI.get(id); }
  // people cut a level footing before they build, so homes sit in the slope and not on top of it
  grade(b) { if (this.settle(b)) this.world.findRegions(); }
  plan(c) { if (c.form === undefined) { if (this.builds.some(b => b.civ === c.id && b.kind !== 'center')) c.form = 0; else settleForm(this, c); } return plan(c.culture.plan, c.turn, c.form || undefined); }
  // the hall covers nine tiles, everything else one
  tiles(b) { if (b.kind !== 'hall' && b.kind !== 'camp' && !b.kind.startsWith('w:')) return [b.j * N + b.i]; const o = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) o.push((b.j + y) * N + b.i + x); return o; }
  // finished stretches of wall slow anyone who does not use a gate
  blockWalls() { const w = this.world; w.block.fill(0); w.rim.fill(0); for (const c of this.civs) if (!c.gone) this.plan(c).walls.forEach((ring, k) => { const n = Math.ceil(c.walls[k] * ring.length); for (let q = 0; q < n; q++) w.each(c.x + ring[q].x, c.z + ring[q].z, 1.6, (i, j, t) => { w.rim[t] = 1; w.setTree(t, 0); }); }); for (const c of this.civs) if (!c.gone) this.plan(c).walls.forEach((ring, k) => { const n = Math.floor(c.walls[k] * ring.length); for (let q = 0; q < n; q++) { const s = ring[q]; if (!s.gate && !(w.ts[w.tile(c.x + s.x, c.z + s.z)] > 1.35) && !(c.breach && c.breach.includes(k * 1000 + q))) w.block[w.tile(c.x + s.x, c.z + s.z)] = c.id; } }); for (const c of this.civs) if (!c.gone) for (const ring of this.plan(c).walls) for (const s of ring) if (s.gate) w.block[w.tile(c.x + s.x, c.z + s.z)] = 0; }
  place(c, kind, i, j, done = 0, face, x = i + .5, z = j + .5) {
    const w = this.world, big = ['hall', 'camp', 'stadium', 'arena', 'park', 'museum'].includes(kind) || kind.startsWith('w:'), b = new Build({ id: this.next++, civ: c.id, kind, i, j, x, z, done, age: c.age, hp: 1, ripe: 0, rot: this.rand() * 6.28, face: face ?? (kind === 'center' ? .4 : Math.atan2(c.x - x, c.z - z)), ...(this.sizing ? { sz: this.sizing } : {}), ...(this.est63 ? { es63: this.est63 } : {}) }); this.builds.push(b);
    for (const k of this.tiles(b)) { w.at[k] = b; if (w.tree[k]) w.setTree(k, 0); } this.shade(b, 1); if (kind !== 'farm') w.each(x, z, kind === 'center' ? 3 : big ? 3 : 1.9, (a, q, k) => { if (w.tree[k]) w.setTree(k, 0); });
    this.buildV++; if (done) this.grade(b); else this.levelSite(c, b); return b;
  }
  raze(b, how, dir) { if (b.done > .3) { this.fx.push({ kind: 'collapse', part: b.kind, sz: b.sz, trade: b.trade, look: b.look, civ: b.civ, age: b.age, id: b.id, x: b.x, z: b.z, face: b.face, rot: b.rot, dir: dir ?? this.rand() * 6.28 }); if (b.kind !== 'farm' && how !== 'clear') this.ruin(b.x, b.z, b.kind === 'hall' || b.kind.startsWith('w:') ? 1.6 : 1, b.age > 2 ? 'stone' : 'wood', b.burnt); } for (const k of this.tiles(b)) if (this.world.at[k] === b) this.world.at[k] = null; const n = this.builds.indexOf(b); if (n >= 0) { this.builds.splice(n, 1); this.shade(b, -1); } this.buildV++; this.fx.push({ kind: 'dust', x: b.x, z: b.z }); }

  // knock a building about; enough of it brings it down
  strike(b, v, dir) { if (b.kind === 'center') return; b.hp -= v / (b.kind.startsWith('w:') ? 5 : b.kind === 'hall' ? 2.4 : b.age > 2 ? 1.4 : 1); this.hurtV = (this.hurtV || 0) + 1; if (b.hp <= 0) { for (const p of this.people) if (!p.army && hyp(p.x - b.x, p.z - b.z) < .8) { p.hp -= .5 + this.rand() * .5; p.how = 'a falling building'; p.killed = p.hp <= 0 ? { blew: 0 } : null; } this.raze(b, 'hit', dir); } }
  // what is left when something comes down. People clear it away in time
  ruin(x, z, r, of, burnt) { this.ruins.push({ x, z, r, of, burnt: burnt ? 1 : 0, t: this.t, a: this.rand() * 6.28 }); if (this.ruins.length > 160) this.ruins.shift(); this.ruinV = (this.ruinV || 0) + 1; }

  // ---------------------------------------------------------------- time
  step(dt) {
    if (this.batch) this.carryOn(1); this.t += dt; if (this.twisters.length) this.twist(dt);
    this.tick = (this.tick || 0) + 1; const f = this.focus, tk = this.tick; let more = 0;
    // whoever is in view, at war or at sea lives every moment; the rest of the world takes longer strides, less often
    // what each second asks for is shared out over the steps until the next one, so no single moment has to carry it all
    this.slow += dt; if (this.slow >= .999) { this.slow -= 1; const L = this.todo; this.todo = []; for (const j of L) j(); more = Sim.seconds.length; for (const j of Sim.seconds) this.later(() => j(this)); }
    this.batch = { P: [...this.people], i: 0, dt, f, tk, n: Math.max(more, Math.ceil(this.todo.length / Math.max(1, Math.round((.999 - this.slow) / dt)))), k: 0 }; if (!this.drip) this.carryOn(1);
    this.war.step(dt); this.fauna.step(dt); this.weather.step(dt);
  }
  // something for the coming second, but not for this very moment
  later(j) { this.todo.push(j); }
  // carry on with the step until this much of it is done. The game calls it every frame, so a tenth of a second of living is spread over the frames that show it
  carryOn(share) {
    const B = this.batch; if (!B) return; const end = share < 1 ? performance.now() + 5 : 0, P = B.P, { f, dt, tk } = B, all = P.length + B.n * 14, to = share >= 1 ? 1e9 : all * share;
    while (B.i < P.length || B.k < B.n) {
      if (B.i + B.k * 14 >= to || end && (B.i & 7) === 7 && performance.now() > end) return;
      if (B.k < B.n && (B.i >= P.length || B.k * P.length < B.i * B.n)) { B.k++; this.todo.shift()?.(); if (end && performance.now() > end) return; continue; }
      const p = P[B.i++]; if (p.dead || this.byId.get(p.id) !== p) continue;
      if (f && !p.army && !p.mission && !p.sea && !p.down && !p.cart && !p.tend && !(p.hopT > this.t) && (Math.abs(p.x - f.x) > f.r || Math.abs(p.z - f.z) > f.r)) { p.lag = (p.lag || 0) + dt; if ((tk + p.id) % f.n) continue; const d = p.lag; p.lag = 0; this.live(p, d); } else { const d = dt + (p.lag || 0); p.lag = 0; this.live(p, d); }
    }
    this.batch = null;
  }
  second() {
    this.lives.second(); this.society.second(); this.later(() => this.war.second()); this.later(() => this.landward()); this.later(() => this.fauna.second()); this.later(() => this.weather.second()); this.later(() => this.footing());
    this.later(() => { for (const b of this.builds) if (b.kind === 'farm' && b.done >= 1) b.ripe = Math.min(1, b.ripe + (.012 + .045 * Math.max(.5, this.world.wet[b.j * N + b.i])) * this.sprout(b.j * N + b.i)); for (const b of [...this.builds]) if (b.kind !== 'center' && this.world.wd[b.j * N + b.i] > .3) this.raze(b); });
    for (const c of this.civs) if (!c.gone) this.later(() => { if (!c.gone) this.govern(c); });
  }
  landward() {
    const w = this.world, R = this.rand;
    // land: dries or recovers a slice at a time, fire only looks at what is burning
    const T = N * N, part = this.part = ((this.part || 0) + 1) % 4; for (let k = part; k < T; k += 4) { w.wet[k] += (w.base[k] - w.wet[k]) * .024; if (w.trail[k] > 0) w.trail[k] = Math.max(0, w.trail[k] - .0022); if (w.tree[k] > 0 && w.tree[k] < 1) { const o = w.tree[k], v = Math.min(1, o + .03 * w.wet[k]); if ((o * 8 | 0) !== (v * 8 | 0)) w.setTree(k, v); else w.tree[k] = v; } }
    for (const k of [...w.burning]) {
      w.fire[k] -= .07 + (this.weather.wetAt(k % N, k / N | 0) ? .4 : 0); w.wet[k] = Math.max(.05, w.wet[k] - .05); const b = w.at[k]; if (b && b.kind !== 'center') { b.hp -= .1; b.burnt = 1; this.hurtV = (this.hurtV || 0) + 1; if (b.hp <= 0) this.raze(b); }
      if (w.tree[k]) w.setTree(k, w.tree[k] - .1 < .05 ? 0 : w.tree[k] - .1);
      const i = k % N, j = k / N | 0, a = i + (R() * 3 | 0) - 1, c = j + (R() * 3 | 0) - 1; if (w.inside(a, c) && w.burning.size < 260 && R() < .42) this.ignite(a, c, .8 - w.wet[c * N + a] * .6);
      if (w.fire[k] <= 0) { w.fire[k] = 0; w.burning.delete(k); }
    }
    this.burning = w.burning.size > 0;
    for (let n = 0; n < 40; n++) { const k = R() * T | 0; if (w.tree[k] > .8 && R() < w.wet[k] * .8) { const i = k % N + (R() * 3 | 0) - 1, j = (k / N | 0) + (R() * 3 | 0) - 1; if (w.canBuild(i, j) && !w.cover[j * N + i] && !w.rim[j * N + i] && !w.tree[j * N + i] && BIOMES[w.biome[j * N + i]].trees > .15) w.setTree(j * N + i, .15); } }
  }
  ignite(i, j, chance = 1) { const w = this.world, k = j * N + i; if (w.fire[k] || w.wd[k] > .05) return; const fuel = w.tree[k] > .1 || (w.at[k] && w.at[k].kind !== 'center' && w.at[k].kind !== 'hall'); if (fuel && this.rand() < chance) { w.fire[k] = 1; w.burning.add(k); } }

  // ---------------------------------------------------------------- villages
  govern(c) {
    if (this.ruins.length && this.t - this.ruins[0].t > 260) { this.ruins.shift(); this.ruinV++; }
    const F = this.folk(c), pop = F.length, R = this.rand, w = this.world, mine = this.builds.filter(b => b.civ === c.id);
    if (!pop) { c.gone = true; for (const b of mine) this.raze(b); this.yieldLand(c, null, 1); c.walls = [0, 0]; this.blockWalls(); this.note(`The ${c.name} are gone. Only ashes and stories remain.`, c, c.x, c.z); return; }
    c.best = Math.max(c.best, pop); c.pop = pop; this.realm.second(c, F); const faith = F.reduce((a, p) => a + p.faith, 0) / pop; c.faith = faith;
    // the sea or a mountain took the village heart: move it
    const heart = mine.find(b => b.kind === 'center'); if (!w.dry(c.x | 0, c.z | 0)) { const s = F.find(p => w.canBuild(p.x | 0, p.z | 0)); if (s) { if (heart) this.raze(heart); c.x = (s.x | 0) + .5; c.z = (s.z | 0) + .5; this.place(c, 'center', s.x | 0, s.z | 0, 1); this.note(`The ${c.name} leave their drowned home and start again.`, c, c.x, c.z); } }
    this.mealtime(c, F); if (c.food < 0) c.food = 0; const hungry = c.food < pop * .02;
    for (const p of F) { if (!p.me.full) { p.hp -= p.age < 14 ? .004 : .006; if (p.hp < .3 && !p.army && !p.sick && !p.down) p.how = 'hunger'; } else if (!p.sick && p.me.full > .12 && !(p.hurt9 && p.id === this.me)) p.hp = Math.min(1, p.hp + .02); p.faith += ((p.me.tr.includes(10) ? .45 : p.me.tr.includes(11) ? .12 : .3) - p.faith) * .0025; }
    this.health(c, F); this.fortune(c, F); this.dream(c, F, mine);
    const homes = mine.filter(b => b.kind === 'house' && b.done >= 1), room = (c.age ? 6 : 16) + homes.reduce((a, b) => a + 3 + this.crowd[3] + (b.age + 1 >> 1), 0); c.room = room;
    const adults = F.filter(p => p.age >= 14 && p.age < 48).length;
    if (!hungry && c.food > pop * .7 * this.crowd[5] && pop < room && pop < this.crowd[1] && this.people.length < this.crowd[0] - 40 && R() < adults * (c.culture.gift === 'kin' ? .0068 : .0052) * this.crowd[4] * (pop < 18 ? 2.8 : pop < 34 ? 2.2 : pop < 70 ? 1.6 : 1.1)) { this.lives.birth(c, F); }
    // discovery
    const has = k => mine.some(b => b.kind === k && b.done >= 1), shops = mine.filter(b => b.done >= 1 && b.trade).length, learned = this.tech(c).n; c.know += this.learn9(c, F, mine);
    { const T = this.tech(c); if (T.n > learned) { const wise = F.filter(p => p.age > 15 && p.age < 70 && !p.army).sort((a, b) => (b.me.tr.includes(6) + b.me.tr.includes(23) + (b.me.craft === 'smith')) - (a.me.tr.includes(6) + a.me.tr.includes(23) + (a.me.craft === 'smith')) + this.rand() - .5)[0], what = T.last; if (wise && what) { this.lives.log(wise, `Gave the ${c.name} ${what.toLowerCase()}`); this.lives.feel(wise, `They will remember me for ${what.toLowerCase()}`, .4); (c.finds = c.finds || []).push([this.year, what, wise.name]); if (c.finds.length > 50) c.finds.shift(); this.note(`${wise.name} of the ${c.name} gives them ${what.toLowerCase()}.`, c, wise.x, wise.z, 'tech'); this.moment('find', wise.x, wise.z, 3, `${wise.name} works out ${what.toLowerCase()}`, wise.id); } } }
    // what the trades bring in
    c.food += (has('fishery') ? .05 : 0) + (has('butcher') ? .02 : 0) + (has('mill') ? .04 : 0) + (c.cells || 0) * .0015; if (has('works')) { c.wood += .05; c.stone += .05; } c.wood = Math.min(c.wood, 60 + pop * 4); c.stone = Math.min(c.stone, 50 + pop * 4);
    this.claim(c, pop);
    if (this.ripe(c)) { c.age++; this.note(`The ${c.name} enter the ${AGES[c.age].name}. ${AGES[c.age].news}`, c, c.x, c.z); this.fx.push({ kind: 'age', x: c.x, z: c.z }); this.buildV++; this.realm.grew(c); }
    
    this.planEarth(c, F, mine);
    // building plans
    const sites = mine.filter(b => b.done < 1 && b.kind !== 'post' && b.kind !== 'camp' && !b.kind.startsWith('w:'));
    const tight = !hungry && this.pinch(c).roof > .3 && sites.filter(b => b.kind === 'house').length < 2 + pop / 14, spare = tight ? 3 : 0;
    if (sites.length < 3 + Math.floor(pop / 20) + (c.food < pop ? 1 : 0) + spare) {
      const farms = mine.filter(b => b.kind === 'field').length, shrines = mine.filter(b => b.kind === 'shrine').length; let want = null;
      if (c.age >= 1 && !(c.no?.shrine > this.t) && shrines < Math.min(3, Math.floor(pop / 26) + (pop > 12 ? 1 : 0), 1 + mine.filter(b => b.trade).length / 3) && c.stone >= COST.shrine.stone) want = 'shrine'; if (pop > room - 4 - this.crowd[3] * 4 && room < this.crowd[1] + 6 || !(c.noHome > this.t) && mine.filter(b => b.kind === 'house').length < (pop < 24 ? pop / 2.3 : 10 + (pop - 24) / 3.8)) want = 'house'; if (homes.length > 2 && !(c.noHall > this.t) && !mine.some(b => b.kind === 'hall')) want = 'hall'; const meal = this.foodPlan(c, mine, pop) || this.workPlan(c, mine, pop), bread = false; let trade = null; if (bread) want = 'farm'; else if ((!want || want !== 'hall' && R() < .3) && c.age >= 1 && c.wood > 14 && c.stone > 5) { for (const [k, a, n] of TRADE) if (c.age >= a && pop >= n && !(k === 'healer' && c.age > 4) && !mine.some(b => b.kind === k) && !(c.no?.[k] > this.t)) { trade = k; break; } if (!trade && c.age >= 4 && pop > 55 && mine.filter(b => b.kind === 'store').length < 2 && !(c.no?.store > this.t)) trade = 'store'; if (trade) want = 'trade'; } if (meal && want !== 'hall' && !(tight && want === 'house' && R() < .75) && (want !== 'house' || R() < (meal === 'field' && farms < 1 || c.food < pop * 1.2 && pop <= room + 6 ? .7 : .2)) && c.wood >= (COSTS[meal]?.[0] ?? 9) && c.stone >= (COSTS[meal]?.[1] ?? 3)) { trade = meal; want = 'trade'; } const bill = COSTS[trade] ? { wood: COSTS[trade][0], stone: COSTS[trade][1] } : COST[want];
      if (want && mine.filter(b => b.done < .5 && b.kind !== 'post' && b.kind !== 'field' && b.kind !== 'farm').length < 4 + pop / 18 + spare && c.wood >= bill.wood && c.stone >= bill.stone) { /* looking for good ground takes a while, so it gets a moment of its own */ const Z = this.siting9 || (this.siting9 = new Set()); if (!Z.has(c.id)) { Z.add(c.id); this.later(() => this.seek(c, trade || want, s => { Z.delete(c.id); if (c.gone || c.wood < bill.wood || c.stone < bill.stone) return; if (!s && trade) (c.no = c.no || {})[trade] = this.t + 150; if (!s && want === 'shrine') (c.no = c.no || {}).shrine = this.t + 90; if (!s && want === 'house') c.noHome = this.t + 60; if (!s && want === 'hall') c.noHall = this.t + 60; if (!s && want === 'farm') c.noFarm = this.t + 40; if (s) { c.wood -= bill.wood; c.stone -= bill.stone; { const b = this.place(c, trade || want, s[0], s[1], 0, s[2], s[3], s[4]); if (trade) b.trade = 1; } } })); } }
      else if (!want && R() < .2 && c.wood > 16 && c.stone >= (c.age > 1 ? 4 : 0)) { const old = mine.find(b => b.kind === 'hall' && b.done >= 1 && b.age < c.age) || mine.find(b => b.trade && b.done >= 1 && b.age < c.age) || homes.find(b => b.age < c.age) || mine.find(b => b.kind === 'shrine' && b.done >= 1 && b.age < c.age); if (old) { old.age = c.age; old.done = .3; old.hp = 1; old.burnt = 0; c.wood -= 6; if (c.age > 1) c.stone -= 4; this.buildV++; this.fx.push({ kind: 'dust', x: old.x, z: old.z }); } }
    }
    // streets are kept clear and paved as the town grows, and walls go up a stretch at a time
    const P = this.plan(c), outer = homes.filter(b => P.where(b.x - c.x, b.z - c.z).ring > 0).length; if (homes.length > 1) for (const [x, z, r] of P.street) { if (r > (outer ? 1 : 0) || (homes.length < 7 && hyp(x, z) > 2.5 + homes.length * .8)) continue; const k = w.tile(c.x + x, c.z + z); if (!w.at[k] && w.wd[k] < .05) { c.outer = outer; if (w.tree[k]) w.setTree(k, 0); } }
    c.wallJob = c.stone > 3 && c.wood > 3 ? this.wallNeeds(c, homes.length, outer) : null;
    // a crowded village sends some of its young to found another
    if (this.civs.filter(q => !q.gone).length < 6 + this.crowd[3] * 2 && c.age >= 1 && pop > this.crowd[1] * .72 && R() < .006 && c.food > pop) { const s = this.colonySite(c); if (s) { const go = F.filter(p => p.age >= 14 && p.age < 38 && !p.army && !p.mission && p.id !== c.gov?.id && p.id !== this.me).reduce((L, p) => { if (L.length < 10 && !L.includes(p)) for (const q of this.house(p, F)) if (!L.includes(q)) L.push(q); return L; }, []); if (go.length > 7) { const d = this.addCiv(s[0], s[1], 0, c); if (d) { for (const p of go) { p.civ = d.id; p.path = null; p.carry = null; p.job = 'idle'; p.timer = R() * 3; } d.mind = { ...c.mind }; { const r = this.war.between(c, d); r.s = 'ally'; r.v = .7; } Object.assign(d, { age: c.age, since: this.t, know: Math.min(c.know, AGES[c.age].need + 20), love: c.love, food: 40, wood: 24, stone: 8, quiet: 90, pop: go.length }); c.food -= 25; this.note(`Settlers leave ${c.name} and found ${d.name}.`, d, d.x, d.z); } } } }
    // a people that has shrunk to a handful takes in wanderers, once the danger has passed
    if (pop < 13 && this.t > 200 && c.age < 7 && c.eco?.st !== 'bust' && !c.left && R() < .002 && c.food > pop * .4 && !this.society.danger(c)) { const n = 3 + (R() * 4 | 0), L = []; for (let i = 0; i < n; i++) { const p = this.addPerson(c, c.x + R() * 6 - 3, c.z + R() * 6 - 3, i < 2 ? 18 + R() * 14 : 3 + R() * 20); this.lives.soul(p); L.push(p); } this.pair(c); c.food += 8; this.note(`A family of wanderers settles in ${c.name}. There is room by the fire.`, c, L[0].x, L[0].z); }
    // fate
    if (this.t > 90 && R() < .0013) {
      const roll = R();
      if (roll < .45) { w.each(c.x, c.z, 13, (i, j, k) => { w.wet[k] *= .25; }); c.food *= .4; this.note(`The rains fail over the ${c.name}. Their fields crack.`, c, c.x, c.z); }
      else if (roll < .75 && pop > 8) { for (let n = 0; n < 3; n++) this.infect(F[R() * pop | 0], c.age < 6 ? 'pox' : 'flu'); this.note(`A fever spreads among the ${c.name}.`, c, c.x, c.z); }
      else { let hit = null; w.each(c.x, c.z, 9, (i, j, k, d) => { if (w.tree[k] > .4 && d > 3 && (!hit || R() < .1)) hit = [i, j]; }); if (hit) { this.ignite(hit[0], hit[1]); this.note(`Fire breaks out near the ${c.name}.`, c, hit[0], hit[1]); } }
    }
    // troubles worth writing down
    if ((c.quiet -= 1) <= 0) { const sick = F.filter(p => p.sick).length; let fire = false; if (this.burning) w.each(c.x, c.z, 9, (i, j, k) => { if (w.fire[k]) fire = true; }); const t = fire ? 'fight a fire on their doorstep' : c.food < pop * .15 ? 'are going hungry' : sick > 2 ? 'are burying themselves indoors while a fever spreads' : ''; if (t) { this.note(`The ${c.name} ${t}.`, c, c.x, c.z); c.quiet = 150; } }
  }
  // how far through its discoveries a people is
  tech(c) { const A = AGES[c.age], next = AGES[c.age + 1], span = next ? next.need - A.need : ERA_SPAN, n = clamp(Math.floor((c.know - A.need) / span * A.tech.length + .0001), 0, A.tech.length); return { n, of: A.tech.length, last: A.tech[n - 1], next: A.tech[n], all: A.tech }; }
  // claiming land: a people that is doing well pushes its borders out, and leans on weaker neighbours
  claim(c, pop) {
    const t = this.terr, w = this.world, R = this.rand; if ((this.t | 0) % 5 !== c.id % 5) return; let n = 0; const edge = [], ci = c.x / G | 0, cj = c.z / G | 0; for (let k = 0; k < t.length; k++) if (t[k] === c.id) { n++; const i = k % TN, j = k / TN | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (i + a >= 0 && j + b >= 0 && i + a < TN && j + b < TN && t[k + a + b * TN] !== c.id) edge.push(k + a + b * TN); } c.cells = n; if (!n) { t[cj * TN + ci] = c.id; this.terrV++; return; }
    const max = 2 + c.age * 7 + pop / 9 + (c.gov?.kind === 'crown' || c.gov?.kind === 'dictator' ? 4 : 0) + (c.mind?.war || 0) * 4; if (n > max * 1.35 && R() < .1) { let f = -1, fd = 0; for (let k = 0; k < t.length; k++) if (t[k] === c.id) { const d = hyp(k % TN - ci, (k / TN | 0) - cj); if (d > fd) { fd = d; f = k; } } if (f >= 0 && fd > 1) { t[f] = 0; this.terrV++; } return; } if (n >= max || c.food < pop * .7 || !edge.length || R() > .3 + c.age * .08) return;
    let b = -1, bs = -99; for (const k of new Set(edge)) { const i = k % TN, j = k / TN | 0, x = i * G + 4, z = j * G + 4; let land = 0, wet = 0; for (let q = 0; q < 16; q++) { const m = (j * G + (q >> 2) * 2 + 1) * N + i * G + (q & 3) * 2 + 1; if (w.th[m] > 0) land++; if (w.wd[m] > .1) wet++; } if (land < 7) continue; const o = t[k] && this.civ(t[k]), d = hyp(i - ci, j - cj); let v = land * .1 + Math.min(4, wet) * .3 - d * .8 + R(); if (o && !o.gone) { const rel = this.war.between(c, o); if (rel.s === 'ally' || rel.s === 'war' || hyp(o.x - x, o.z - z) < hyp(c.x - x, c.z - z) + 6 || (c.pop || 0) * (1 + c.age) < (o.pop || 0) * (1 + o.age) * 1.3) { if (rel.s === 'peace' && R() < .1) rel.v = clamp(rel.v - .03, -1, 1); continue; } v -= 1.5; } if (v > bs) { bs = v; b = k; } }
    if (b < 0) return; const o = t[b] && this.civ(t[b]); t[b] = c.id; c.cells++; this.terrV++; c.food -= 3; if (o && !o.gone) { const rel = this.war.between(c, o); rel.v = clamp(rel.v - .16, -1, 1); if (R() < .3) this.note(`The ${c.name} move their border stones onto land the ${o.name} call theirs.`, c, b % TN * G + 4, (b / TN | 0) * G + 4); }
  }
  yieldLand(from, to, share) { const t = this.terr; let n = 0; for (let k = 0; k < t.length; k++) if (t[k] === from.id && this.rand() < share && !(k % TN === (from.x / G | 0) && (k / TN | 0) === (from.z / G | 0))) { t[k] = to ? to.id : 0; n++; } this.terrV++; return n; }
  colonySite(c) { const w = this.world, reg = w.region[w.tile(c.x, c.z)]; let best = null, bs = -99; for (let n = 0; n < 160; n++) { const a = this.rand() * 6.28, d = 36 + this.rand() * 44, i = c.x + Math.cos(a) * d | 0, j = c.z + Math.sin(a) * d | 0; if (!w.inside(i, j) || w.region[j * N + i] !== reg || !w.canBuild(i, j) || this.civs.some(q => !q.gone && hyp(q.x - i, q.z - j) < 35)) continue; let s = 0; w.each(i, j, 6, (x, z, k) => { s += w.canBuild(x, z) ? w.base[k] : -.4; if (w.wd[k] > .1) s += .6; }); if (s > bs) { bs = s; best = [i, j]; } } return bs > 20 ? best : null; }
  site(c, kind) {
    const w = this.world, reg = w.region[(c.z | 0) * N + (c.x | 0)], P = this.plan(c); let best = null, bs = -1e9; const lo = kind === 'farm' ? 3 : 1.6, fits = (i, j) => w.region[j * N + i] === reg && w.canBuild(i, j), H = [c.x + P.hall[0] | 0, c.z + P.hall[1] | 0];
    if (kind === 'hall') {
      const tries = [[c.x + P.hall[0], c.z + P.hall[1], P.hall[2]]]; for (let r = .5; r < 5; r += .5) for (let q = 0; q < r * 8; q++) { const x = tries[0][0] + Math.cos(q / r * .7854) * r, z = tries[0][1] + Math.sin(q / r * .7854) * r; tries.push([x, z, Math.atan2(c.x - x, c.z - z)]); }
      for (const pass of [0, 1]) for (const [x, z, f] of tries) { const i = x | 0, j = z | 0, soft = b => pass && (b.kind === 'house' || b.kind === 'farm'); if (hyp(x - c.x, z - c.z) < 2.6 || !w.inside(i - 2, j - 2) || !w.inside(i + 2, j + 2) || w.region[j * N + i] !== reg) continue; let ok = true; for (let y = -1; y <= 1 && ok; y++) for (let q = -1; q <= 1; q++) { const b = w.at[(j + y) * N + i + q]; if (b && !soft(b) || !w.dry(i + q, j + y)) ok = false; } if (!ok || !this.clear(c, 'hall', x, z, f, { over: soft, roads: 1 })) continue; const B = box('hall', x, z, f, .07); for (const b of [...this.builds]) if (soft(b) && (hit(B, boxOf(b)) || Math.max(Math.abs(b.i - i), Math.abs(b.j - j)) < 2)) this.raze(b, 'clear'); return [i, j, f, x, z]; }
      return null;
    }
    const D = (a, b) => hyp(a[0] - b[0], a[1] - b[1]), all = this.builds.filter(b => b.civ === c.id), of = (...k) => all.filter(b => k.includes(b.kind)).map(b => [b.x - c.x, b.z - c.z]), far = (s, l, r) => l.reduce((v, q) => v + Math.max(0, r - D(s, q)), 0);
    // a fishery stands on the shore with its jetty over the water
    if (kind === 'fishery') { let b = null, bs = -99; w.each(c.x, c.z, 19, (i, j, k, d) => { if (d < 3 || !fits(i, j) || w.ts[k] > 1.3 || P.where(i + .5 - c.x, j + .5 - c.z).wall < .9 || Math.max(Math.abs(i - H[0]), Math.abs(j - H[1])) < 2) return; for (const [a, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let n = 0; for (let m = 1; m < 4; m++) if (w.inside(i + a * m, j + q * m) && (w.wd[(j + q * m) * N + i + a * m] > .25 || w.th[(j + q * m) * N + i + a * m] < -.3)) n++; if (n < 2) continue; const v = n * 2 - d * .4 - w.ts[k]; if (v > bs && this.clear(c, kind, i + .5, j + .5, Math.atan2(a, q))) { bs = v; b = [i, j, Math.atan2(a, q)]; } } }); return b; }
    // mills want wind and fields around them, outside the walls
    if (kind === 'mill') { const F = all.filter(b => b.kind === 'farm' || b.kind === 'field'); if (!F.length) return null; let b = null, bs = -99; w.each(c.x, c.z, 17, (i, j, k, d) => { if (d < 6 || !fits(i, j)) return; const at = P.where(i + .5 - c.x, j + .5 - c.z); if (at.wall < 1.1 || at.ring < 1) return; const f = Math.min(...F.map(q => hyp(q.i - i, q.j - j))); if (f < 1.5) return; const v = w.th[k] * .8 - f * .5 - w.ts[k] - d * .05; if (v > bs && this.clear(c, kind, i + .5, j + .5, Math.atan2(F[0].x - i, F[0].z - j))) { bs = v; b = [i, j, Math.atan2(F[0].x - i, F[0].z - j)]; } }); return b; }
    if (kind !== 'farm') {
      // each kind of building has its own idea of a good address
      const gates = P.walls[0].filter(s => s.gate).map(s => [s.x, s.z]), S0 = P.slots[0].concat(kind === 'house' || kind === 'works' || !P.slots[0].some(([x, z]) => fits(c.x + x | 0, c.z + z | 0)) ? P.slots[1] : []), near = P.slots[0].slice(0, 5), open = s => gates.length ? Math.min(...gates.map(g => D(s, g))) : 5, hallAt = P.hall, faith = of('shrine'), noisy = of('smith', 'works', 'butcher', 'tavern'), homes = of('house'), water = (i, j) => { let v = 0; w.each(i, j, 3, (a, b, k) => { if (w.wd[k] > .1) v = 1; }); return v; }; let b = null, bs = -1e9;
      for (const s of S0) { const i = c.x + s[0] | 0, j = c.z + s[1] | 0; if (!fits(i, j)) continue; const k = j * N + i, r = hyp(s[0], s[1]), prime = near.includes(s); let v = -r * .3 - w.ts[k] * .8 - Math.max(0, w.ts[k] - .9) * 6;
        if (kind === 'house') v += (prime && c.age ? -4 : 0) - far(s, noisy, 2.6) * .8 + (homes.length ? -Math.min(...homes.map(h => D(s, h))) * .25 : 0); else if (kind === 'shrine') v += w.th[k] * 1.6 - far(s, faith, 9) * 2.5 - far(s, noisy, 4) + r * .2; else if (kind === 'bank') v -= D(s, hallAt) * 1.1; else if (kind === 'store') v += (prime ? 3 : 0) - far(s, of('store'), 7); else if (kind === 'tavern') v += -open(s) * .5 + r * .25 - far(s, faith, 4); else if (kind === 'smith') v += -open(s) * .8 + r * .35 - far(s, faith, 5) - far(s, [hallAt], 5); else if (kind === 'butcher') v += r * .3 - far(s, faith, 5) - far(s, [hallAt], 4.5) - far(s, of('store'), 2) * .2; else if (kind === 'school') v += -far(s, noisy, 5) * 1.2 - (faith.length ? Math.min(...faith.map(q => D(s, q))) * .4 : 0); else if (kind === 'works') v += r * .9 + water(i, j) * 2 - far(s, faith, 7) - far(s, homes, 2.2) * .4; else if (kind === 'jail') v += -D(s, hallAt) * .3 - far(s, faith, 4) - far(s, of('school', 'store'), 3); else if (kind === 'brewery') v += -open(s) * .4 + r * .3 - far(s, faith, 5) - far(s, [hallAt], 4); else if (kind === 'clinic' || kind === 'healer') v += -far(s, noisy, 5) + r * .1; else if (kind === 'show') v += (prime ? 2 : 0) - far(s, faith, 4);
        v += this.rand() * .5; if (v > bs && this.clear(c, kind, c.x + s[0], c.z + s[1], s[2])) { bs = v; b = [i, j, s[2], c.x + s[0], c.z + s[1]]; } } if (b) return b; let skip = kind === 'shrine' ? 3 + (this.rand() * 4 | 0) : 0, last = null; for (const g of P.slots) for (const [x, z, f] of g) { const i = c.x + x | 0, j = c.z + z | 0; if (!fits(i, j) || !this.clear(c, kind, c.x + x, c.z + z, f)) continue; last = [i, j, f, c.x + x, c.z + z]; if (skip-- <= 0) return last; } if (last) return last; }
    const full = P.slots[0].filter(([x, z]) => !w.at[w.tile(c.x + x, c.z + z)]).length < 3 ? 1 : 0; w.each(c.x, c.z, kind === 'farm' ? 17 : 12, (i, j, k, d) => { if (d < lo || (c.yard && hyp(i - c.yard[0], j - c.yard[1]) < 3.4) || !fits(i, j) || Math.max(Math.abs(i - H[0]), Math.abs(j - H[1])) < 2) return; const at = P.where(i + .5 - c.x, j + .5 - c.z); if (at.wall < .9 || (kind === 'farm' && at.ring <= full)) return; let near = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (w.inside(i + a, j + b)) { const q = w.at[(j + b) * N + i + a]; if (q) near += q.kind === 'farm' && kind === 'farm' ? -1 : 1; }
      const s = -d - near * 1.1 - w.ts[k] * 2 - (w.tree[k] ? .6 : 0) + (kind === 'farm' ? w.wet[k] * 5 : 0) + this.rand() * 1.5; if (s > bs && this.clear(c, kind, i + .5, j + .5, kind === 'farm' ? 0 : Math.atan2(c.x - i - .5, c.z - j - .5))) { bs = s; best = [i, j]; } });
    return best;
  }

  // ---------------------------------------------------------------- people
  die(p, how, by, lost, dir) { const n = this.people.indexOf(p); if (n < 0) return; this.people.splice(n, 1); this.byId.delete(p.id); this.stats.died++; this.lives.died(p, how, by); this.society.died(p, how, by); this.war.fall(p, how, lost, dir); p.dead = how; if (p.army) p.army = 0; this.fx.push({ kind: 'soul', x: p.x, z: p.z, id: p.id, how }); }
  live(p, dt) {
    const w = this.world, c = this.civ(p.civ), i = p.x | 0, j = p.z | 0; p.age += dt / YEAR * grow(p.age); if (p.down) return this.war.downed(p, dt); if (p.tend && !(p.army && ['fight', 'siege', 'rout'].includes(this.war.army(p.army)?.state))) return this.war.tend(p, dt);
    if (p.age > p.life) return this.die(p, 'old age'); if (p.hp <= 0) return this.die(p, p.how || (p.sick && p.me.ill !== 'cold' ? 'fever' : p.job === 'war' || p.army || c.food > 1 ? 'wounds from battle' : 'hunger'));
    if (p.sea) return this.aboard(p, dt);
    if (w.fire[j * N + i]) { p.hp -= .1 * dt; p.how = 'fire'; if (p.job !== 'home') { p.path = null; p.job = 'idle'; p.timer = 0; } } else if (p.hp > .6) p.how = null;
    if (w.wd[w.tile(p.x, p.z)] > .85 && !w.deck?.has(w.tile(p.x, p.z))) { // in the sea: make for the closest shore
      p.job = 'swim'; p.path = null; if (w.depth61(p.x, p.z) > .3) { p.hp -= .018 * dt; p.how = 'drowning'; } let b = null, bd = 99; w.each(p.x, p.z, 9, (a, q, k, d) => { if (d < bd && w.walk(a, q)) { bd = d; b = [a + .5, q + .5]; } }); const t = b || [c.x, c.z]; this.move(p, t[0], t[1],  .8 * dt); if (w.walk(p.x | 0, p.z | 0)) { p.job = 'idle'; p.timer = 0; } return;
    }
    if (p.job === 'swim') p.job = 'idle';
    if (p.army || p.mission) { if (p.plot) { const v = p.plot.k === 'snatch' && this.byId.get(p.plot.id); p.plot = null; p.mover = 0; p.held = 0; if (v?.plot?.k === 'held') this.society.freed(v); } return this.war.act(p, dt); }
    if (p.plot) return this.society.act(p, dt);
    if (p.path && p.path.length) { const t = p.path[0], tk = j * N + i; if (this.move(p, t[0], t[1], this.gait(p) * w.tread(tk, dt, p.ride ? 1.5 : 1) * dt)) p.path.shift(); return; }
    if (p.job === 'build') { p.dir = p.face ?? p.dir; p.up = p.high || 0; }
    if (p.job === 'event') this.society.there(p, c, dt);
    p.timer -= dt; if (p.timer > 0) return;
    if (p.job !== 'idle' && p.job !== 'child') { this.finish(p, c); if (p.job !== 'idle') return; }
    this.choose(p, c);
  }
  gait(p) { const c = this.civ(p.civ); return (p.age < 3 ? .4 : p.age < 14 ? .6 + p.age * .016 : p.sick ? .5 : p.scared > this.t ? 1.9 : p.run ? 1.7 : p.age > 62 ? .58 : .77 + (p.id * 7 % 11) * .014) * (p.me.lost & 12 ? .5 : 1) * (p.trip ? this.war.pace(c) * 1.35 : 1); }
  // how fast people really get along: at a walk among houses, quicker on wheels, quickest where fighting is. A long road far from any eye goes by faster
  stride(p) { if (p.ride) return STEP * 1.35; if (p.army) return this.afar(p.x, p.z) ? 1 : STEP * 1.45; return (p.mission || ROAD.has(p.plot?.k)) && this.afar(p.x, p.z) ? 1 : STEP; }
  afar(x, z) { const f = this.focus; return !f || f.d > 80 || Math.abs(x - f.x) > f.r || Math.abs(z - f.z) > f.r; }
  move(p, x, z, s) { s *= this.stride(p); const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); p.dir = Math.atan2(dx, dz); if (d <= s) { p.x = x; p.z = z; return true; } p.x += dx / d * s; p.z += dz / d * s; return false; }
  go(p, x, z, job, time, goal) { const path = this.world.path(p.x, p.z, x, z); if (!path) return false; p.path = path; p.run = 0; p.job = job; p.timer = time; p.goal = goal; p.up = 0; p.high = 0; p.anim = null; p.show = 0; return true; }
  // with an armful of timber or stone, to the place it is needed
  toSite(p, c, g) {
    const w = this.world, R = this.rand; if (typeof g === 'string') { const [k, s] = this.wallAt(c, +g.slice(1)); if (!s) return false; const l = hyp(s.x, s.z) || 1, o = 1 - (.5 + R() * .15) / l; return this.go(p, c.x + s.x * o + R() * .5 - .25, c.z + s.z * o + R() * .5 - .25, 'wallwork', 1.6, k); }
    const b = this.bld(g); if (!b) return false; const wd = (b.kind === 'hall' || b.kind.startsWith('w:') ? 1.4 : b.kind === 'camp' ? 1.2 : b.kind === 'house' ? .68 : .8) * (b.sz || 1), f = (b.face || 0) + (R() * 4 | 0) * 1.5708, o = (R() - .5) * wd, x = b.x + Math.sin(f) * wd + Math.cos(f) * o, z = b.z + Math.cos(f) * wd - Math.sin(f) * o; if (!w.dry(x | 0, z | 0) || !this.go(p, x, z, 'build', 1.4, b.id)) return false; p.face = f + Math.PI; p.high = b.done > .4 && b.done < 1 && R() < .5 ? .36 * (b.kind === 'hall' ? 1.5 : 1) : 0; return true;
  }
  wallAt(c, key) { const L = this.plan(c).walls[key / 1000 | 0]; return [key, L && L[key % 1000]]; }
  // the next stretch of wall that needs hands: a breach, a battered piece, or the end of an unfinished ring
  wallNeeds(c, homes, outer) { if (c.breach?.length) return [c.breach[0], 'fix']; const h = c.hurt && Object.keys(c.hurt).find(k => c.hurt[k] > .05); if (h) return [+h, 'mend']; const ring = c.walls[0] < 1 ? ((c.age >= 2 || c.age === 1 && c.know > (AGES[1].need + AGES[2].need) / 2) && homes > 4 ? 0 : -1) : c.walls[1] < 1 && c.age >= 3 && outer > 2 ? 1 : -1; if (ring < 0) return null; if (c.form && !(c.walls[ring] > 0) && !c.form.done?.[ring]) reform(this, c, ring); const n = this.plan(c).walls[ring].length; return [ring * 1000 + Math.min(n - 1, Math.floor(c.walls[ring] * n + .001)), 'raise']; }
  wallwork(c, key, v) {
    const w = this.world, J = c.wallJob; if (!J || c.stone < 1 && c.wood < 1) return false; key = J[0]; const k = key / 1000 | 0, L = this.plan(c).walls[k], s = L?.[key % 1000]; if (!s) return false; const t = w.tile(c.x + s.x, c.z + s.z); this.fx.push({ kind: 'dust', x: c.x + s.x, z: c.z + s.z, n: 3 }); if (c.age > 2) c.stone = Math.max(0, c.stone - .35); else c.wood = Math.max(0, c.wood - .35);
    if (J[1] === 'fix') { c.fix = c.fix || {}; c.fix[key] = (c.fix[key] || 0) + v; if (c.fix[key] >= 1) { delete c.fix[key]; c.breach = c.breach.filter(q => q !== key); if (!c.breach.length) delete c.breach; this.blockWalls(); c.wallJob = null; } }
    else if (J[1] === 'mend') { if ((c.hurt[key] = (c.hurt[key] || 0) - v) <= 0) { delete c.hurt[key]; c.wallJob = null; } }
    else { const n = L.length, o = c.walls[k], wet = s.gate ? w.wd[t] > .35 || w.th[t] < 0 : w.sheer(t); if (w.tree[t]) w.setTree(t, 0); if (w.at[t] && w.at[t].kind === 'farm') this.raze(w.at[t], 'clear'); else if (w.at[t]?.yd?.T) this.cede(w.at[t], t); c.walls[k] = Math.min(1, o + (wet ? 1 : v * 1.8) / n + 1e-9); if (Math.floor(o * n + .001) !== Math.floor(c.walls[k] * n + .001)) { this.blockWalls(); c.wallJob = null; } if (1 - c.walls[k] < 1e-4) c.walls[k] = 1; if (o < 1 && c.walls[k] >= 1) this.note(k ? `A second, greater wall now rings ${c.name}.` : `The ${c.name} close the last gap in their wall.`, c, c.x, c.z); }
    this.buildV++; return !!c.wallJob;
  }
  finish(p, c) {
    const w = this.world, g = p.goal, R = this.rand; let carry = null;
    if (p.job === 'fetch') { const b = this.war.bodies.find(b => b.id === g), s = b && this.war.plot(c); if (b && s && !b.held && hyp(b.x - p.x, b.z - p.z) < 1.5) { b.held = p.id; p.haul = b.id; if (this.go(p, s[0] - .3, s[1], 'bury', 6)) return; b.held = 0; } p.haul = 0; }
    if (p.job === 'bury') { const b = this.war.bodies.find(b => b.id === p.haul); p.haul = 0; if (b) { this.war.bury(c, b); this.society.buried(c, b); p.faith = Math.min(1, p.faith + .03); this.lives.feel(p, `Buried ${b.name}`, -.05); this.moment('funeral', p.x, p.z, 4, `${b.name} is laid to rest`, p.id); } }
    if (p.job === 'shop') { c.food += 1.2; c.wood += .8; c.stone += .55; p.me.mood = Math.min(1, p.me.mood + .02); }
    if (p.job === 'load') { p.mat = c.age > 2 && R() < .5 ? 'stone' : 'wood'; if (this.toSite(p, c, g)) return; p.mat = 0; }
    if (p.job === 'clear') { const r = this.ruins[g]; if (r && hyp(r.x - p.x, r.z - p.z) < 2) { r.r -= .3; this.ruinV++; this.fx.push({ kind: 'dust', x: p.x, z: p.z, n: 5 }); if (r.r < .3) this.ruins.splice(this.ruins.indexOf(r), 1); else { p.timer = 3; return; } } }
    if (p.job === 'wallwork') { p.mat = 0; if (this.wallwork(c, g, .27 * (c.culture.gift === 'builders' ? 1.6 : 1)) && (p.n = (p.n || 0) + 1) < 4) { p.timer = 1.6; return; } p.n = 0; }
    if (p.job === 'raise') this.lives.raised(p, g);
    if (p.job === 'visit') p.me.mood = Math.min(1, p.me.mood + .1);
    if (p.job === 'mourn') { p.me.grief = Math.min(p.me.grief || 0, this.t + 20); p.me.mood = Math.min(1, p.me.mood + .1); }
    if (p.job === 'home') { if (p.carry) { p.carry[1] *= ARMFUL * this.haul9(c) * (p.age > 15 ? .85 + able(p, 0) * .3 : 1) * (p.carry[0] === 'food' ? .9 : 1.1); if (p.carry[0] === 'food') this.gain(c, p.carry[2] || 'forage', p.carry[1]); else c[p.carry[0]] = Math.min(50 + (c.pop || 10) * 3.5, c[p.carry[0]] + p.carry[1]); p.carry = null; } }
    else if (p.job === 'food') { const k = g; carry = ['food', 1.35 * (.75 + 2.5 * Math.max(.85, w.wet[k])) * (1 - this.chill(k) * .5), 'forage']; w.wet[k] = Math.max(.05, w.wet[k] - .1); }
    else if (p.job === 'farm') { const b = this.bld(g); if (b) { carry = ['food', 1.35 * (1.8 + 5.6 * b.ripe) * (c.culture.gift === 'growers' ? 1.35 : 1), 'veg']; b.ripe = 0; b.busy = 0; } }
    else if (p.job === 'sow' || p.job === 'tend') { const b = this.bld(g); if (b) { b.ripe = Math.min(.95, b.ripe + .07); if ((p.n = (p.n || 0) + 1) < 4) { p.x = clamp(p.x + R() * .5 - .25, b.x - .4, b.x + .4); p.z = clamp(p.z + R() * .5 - .25, b.z - .4, b.z + .4); p.timer = 3.5; return; } p.n = 0; b.busy = 0; } }
    else if (p.job === 'gather') carry = ['wood', 4.4];
    else if (p.job === 'wood') { if (w.tree[g] > .3) { w.setTree(g, w.tree[g] > .7 && R() < .5 ? .45 : 0); carry = ['wood', 5.8]; } }
    else if (p.job === 'hunt') { const m = this.fauna.kill(g, p); if (m) carry = ['food', m * (c.culture.gift === 'hunters' ? 1.5 : 1)]; }
    else if (p.job === 'stone') { carry = ['stone', 3]; this.quarry(p); }
    else if (p.job === 'pray') { p.faith = Math.min(1, p.faith + .08); this.fx.push({ kind: 'prayed', x: p.x, z: p.z }); }
    else if (p.job === 'build') { const b = this.bld(g); p.mat = 0; if (b && b.done >= 1 && b.hp < 1) { b.hp = Math.min(1, b.hp + .12); if (b.hp >= 1) b.burnt = 0; this.hurtV = (this.hurtV || 0) + 1; if (b.hp < 1) { p.timer = 1.6; return; } } if (b && b.done < 1) { if (b.done < .03 && b.kind !== 'farm') this.grade(b); this.fx.push({ kind: 'dust', x: p.x, z: p.z, n: 3 }); b.done += (b.kind.startsWith('w:') ? .05 : b.kind === 'hall' ? .5 : 1) * (c.culture.gift === 'builders' ? .27 : .17) * this.tools9(c) * (c.age > 1 && c.ore > .3 ? (c.ore -= .1, 1.3) : 1); if (b.done >= 1) { b.done = 1; if (b.kind !== 'farm') this.grade(b); b.age = c.age; if (b.kind.startsWith('w:')) this.opened(c, b); if (b.kind === 'hall') this.note(`The ${c.name} raise a hall at the heart of ${c.child ? 'their town' : 'the village'}.`, c, b.x, b.z); if (b.kind === 'shrine') this.note(`The ${c.name} finish their temple, ${c.culture.templeText}, for ${c.culture.god}.`, c, b.x, b.z); } this.buildV++; if (b.done < 1 && (p.n = (p.n || 0) + 1) < 5) { p.timer = 1.4; return; } } p.n = 0; p.up = 0; }
    p.goal = null; p.job = 'idle'; p.anim = null;
    if (carry) { if (carry[0] === 'food' && c.pop < 45) carry[1] *= 1.55; p.carry = carry; if (!this.go(p, c.x + R() * 1.6 - .8, c.z + R() * 1.6 - .8, 'home', .4)) p.timer = 2; }
  }
  choose(p, c) {
    const w = this.world, R = this.rand, pop = c.pop || 10, near = (x, z, r) => { const a = R() * 6.28, d = R() * r; return [clamp(x + Math.cos(a) * d, 1, N - 1), clamp(z + Math.sin(a) * d, 1, N - 1)]; };
    p.job = 'idle'; const rest = () => { const t = near(c.x, c.z, 5); if (!w.dry(t[0] | 0, t[1] | 0) || !this.go(p, t[0], t[1], p.age < 14 ? 'child' : 'idle', 2 + R() * 4)) p.timer = 2; };
    if (hyp(p.x - c.x, p.z - c.z) > 42) return this.society.begin(p, { k: 'home' });
    if (p.carry && this.go(p, c.x, c.z, 'home', .4)) return;
    if (p.age < 14 && !p.sick && this.lives.child(p, c)) return;
    if (p.age < 12 || p.sick && p.me.ill !== 'cold') return rest();
    // danger in the streets: everyone who cannot fight runs for the hall
    if (this.war.armies.length && this.war.armies.some(a => a.foe === c.id && (a.state === 'sack' || a.state === 'fight') && hyp(a.x - c.x, a.z - c.z) < 14)) { const h = this.builds.find(b => b.civ === c.id && b.kind === 'hall'), t = h ? [h.x, h.z] : [c.x, c.z]; if (this.go(p, t[0] + R() - .5, t[1] + R() - .5, 'idle', 5)) return; }
    if (R() < .35 && p.age > 15) { const b = this.war.fallen(c); if (b) { const q = w.path(p.x, p.z, b.x, b.z, 40000); if (q) { p.path = q; p.job = 'fetch'; p.timer = 1.5; p.goal = b.id; b.by = p.id; return; } b.t = this.t + 30; } }
    if (p.me.grief > this.t && c.graves?.length && R() < .3) { const g = c.graves[c.graves.length - 1]; if (this.go(p, g[0] + R() * 1.4 - .7, g[1] + .5, 'mourn', 6)) return; }
    if (p.guard && p.age > 17 && c.age >= 1 && R() < (this.war.foes(c).length ? .6 : .4)) { const a = R() * 6.28, d = 5 + R() * 4, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if (w.dry(x | 0, z | 0) && this.go(p, x, z, 'guard', 5 + R() * 5)) return; }
    if ((p.me.goal === 0 || p.me.goal === 6) && R() < .1) { const L = Object.keys(p.me.ties).map(i => this.byId.get(+i)).filter(q => q && q.civ === c.id && !q.army && p.me.ties[q.id] > .15 && q.age > 13), q = L.length && L[R() * L.length | 0]; if (q && this.go(p, q.x + .25, q.z, 'visit', 3)) return; }
    if (this.lives.parent(p, c)) return;
    const mine = this.builds.filter(b => b.civ === c.id), todo = mine.filter(b => b.done < 1 && b.kind !== 'post'), plain = todo.filter(b => !b.kind.startsWith('w:')), pick0 = plain.length && p.id % 5 < 3 ? plain : todo, site = todo.length ? pick0[(p.id + (this.t / 40 | 0)) % pick0.length] : mine.find(b => b.kind !== 'post' && b.hp < .97 && !w.fire[b.j * N + b.i]), hands = c.wood > 1 || c.stone > 1;
    const lean = c.food < pop * .85, plot = site && c.works?.find(q => q.b === site.id), job = !plot && c.works?.find(q => q.k !== 'site' && q.cells.length);
    if (p.age > 15 && (plot && R() < (lean ? .2 : .55) && this.society.diggers(plot) < Math.min(5, 1 + pop / 12) || job && R() < (lean ? .02 : ['builder', 'mason', 'farmer', 'worker'].includes(p.me.craft) ? .4 : .14) && this.society.diggers(job) < Math.min(7, pop / 14)) && !this.war.armies.some(a => a.foe === c.id)) return this.society.goDig(p, plot || job);
    if (site && !plot && R() < (lean ? .16 : .6)) { if (hands && hyp(site.x - c.x, site.z - c.z) > 2 && this.go(p, c.x + R() * 1.6 - .8, c.z + R() * 1.6 - .8, 'load', .7, site.id)) return; if (this.toSite(p, c, site.id)) return; }
    if (c.wallJob && !lean && R() < .3 && !this.war.armies.some(a => a.foe === c.id && hyp(a.x - c.x, a.z - c.z) < 26)) { if (this.go(p, c.x + R() * 1.6 - .8, c.z + R() * 1.6 - .8, 'load', .7, 'w' + c.wallJob[0])) return; }
    if (this.ruins.length && !lean && R() < .1) { const q = this.ruins.findIndex(r => hyp(r.x - c.x, r.z - c.z) < 14); if (q >= 0) { const r = this.ruins[q], a = R() * 6.28; if (this.go(p, r.x + Math.cos(a) * .5, r.z + Math.sin(a) * .5, 'clear', 4, q)) return; } }
    { const k = CRAFTS[p.me.craft]?.at, b = k && mine.find(b => b.done >= 1 && k.includes(b.kind)); if (b && R() < .5 && c.food > pop * .4) { const f = b.face || 0, o = R() - .5, x = b.x + Math.sin(f) * .85 + Math.cos(f) * o, z = b.z + Math.cos(f) * .85 - Math.sin(f) * o; if (w.walk(x | 0, z | 0) && this.go(p, x, z, 'shop', 6 + R() * 5, b.id)) return; } if (c.age > 1 && R() < .12) { const V = mine.filter(b => b.done >= 1 && ['store', 'tavern', 'show', 'butcher', 'bank'].includes(b.kind)), b = V[R() * V.length | 0]; if (b) { const f = b.face || 0; if (this.go(p, b.x + Math.sin(f) * 1.1 + R() - .5, b.z + Math.cos(f) * 1.1 + R() - .5, 'visit', 4 + R() * 4, b.id)) return; } } }
    const short = (have, want) => clamp(1 - have / want, 0, 1), shrine = mine.filter(b => b.kind === 'shrine' && b.done >= 1);
    const B = CRAFTS[p.me.craft]?.w || {}, eager = p.me.tr.includes(8) ? .6 : p.me.tr.includes(9) ? 2 : 1, W = { food: (lean ? 12 : 4.8) * short(c.food, pop * 3) + .15, wood: 2.4 * short(c.wood, 24 + pop * .4) + .05, stone: c.age >= 1 ? 1.1 * short(c.stone, 26) : 0, pray: (shrine.length ? .3 : .08) * (.4 + p.faith), rest: .3 * eager }; for (const k in B) W[k] *= 1 + (B[k] - 1) * 1.7;
    let r = R() * Object.values(W).reduce((a, b) => a + b, 0), pick = 'rest'; for (const k in W) { r -= W[k]; if (r <= 0) { pick = k; break; } }
    const reg = w.region[(p.z | 0) * N + (p.x | 0)], seek = (rad, score) => { let b = -1, bs = 0; w.each(c.x, c.z, rad, (i, j, k, d) => { if (w.region[k] !== reg || w.fire[k] || w.wd[k] > .06) return; const s = score(i, j, k, d); if (s > bs) { bs = s; b = k; } }); return b; };
    if (pick === 'food') {
      const me = p.me.craft; if ((me === 'hunter' || R() < (lean ? .12 : .05)) && p.age > 15 && this.society.goHunt(p, c)) return; if ((me === 'fisher' || R() < .07) && this.society.goFish(p, c)) return;
      if (R() < (me === 'farmer' ? 1 : lean ? .7 : .35)) { const L = mine.filter(b => b.kind === 'farm' && b.done >= 1 && !(b.busy > this.t)), f = L.filter(b => b.ripe > .55).sort((a, b) => b.ripe - a.ripe)[0] || me === 'farmer' && L.sort((a, b) => a.ripe - b.ripe)[0]; if (f && this.go(p, f.x + R() * .7 - .35, f.z + R() * .7 - .35, f.ripe > .55 ? 'farm' : f.ripe < .12 ? 'sow' : 'tend', 4, f.id)) { f.busy = this.t + 25; return; } }
      const k = seek(13, (i, j, k, d) => w.at[k] ? 0 : w.wet[k] * (1 + R() * .8) / (1 + d * .06 + w.ts[k] * .3)); if (k >= 0 && this.go(p, k % N + .2 + R() * .6, (k / N | 0) + .2 + R() * .6, 'food', 3, k)) return;
    } else if (pick === 'wood') { if (this.society.goFell(p, c)) return; const k = seek(20, (i, j, k, d) => w.tree[k] > .4 ? (1 + R() * .5) / (2 + d) : 0); if (k >= 0 && this.go(p, k % N + .15, (k / N | 0) + .15, 'wood', 3.5, k)) return; const q = near(c.x, c.z, 9); if (w.dry(q[0] | 0, q[1] | 0) && !w.at[w.tile(q[0], q[1])] && this.go(p, q[0], q[1], 'gather', 3.5)) return; }
    else if (pick === 'stone') { if (this.society.goMine(p, c)) return; const k = seek(24, (i, j, k, d) => { return !w.at[k] ? (w.ts[k] * 2 + (STONY.has(BIOMES[w.biome[k]].id) ? 2 : .1) + R() * .3) / (6 + d) : 0; }); if (k >= 0 && this.go(p, k % N + .5, (k / N | 0) + .5, 'stone', 4, k)) return; }
    else if (pick === 'pray') { const s = shrine[R() * shrine.length | 0], x = s ? s.x : c.x, z = s ? s.z : c.z, a = R() * 6.28, tx = x + Math.cos(a) * 1.1, tz = z + Math.sin(a) * 1.1; if (w.dry(tx | 0, tz | 0) && this.go(p, tx, tz, 'pray', 5)) return; }
    rest();
  }

  // ---------------------------------------------------------------- the player's tools
  // Returns '' when it worked, or the reason it did not. Size scales the brushes.
  cast(id, x, z, size = 1) {
    const P = POWERS.find(p => p.id === id), w = this.world, R = this.rand; if (!P) return 'Unknown tool'; if (x < 0 || z < 0 || x > N || z > N) return 'That is beyond the edge of the world';
    const rad = P.radius * (P.brush ? size : 1), near = this.civs.filter(c => !c.gone).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))[0], dist = near ? hyp(near.x - x, near.z - z) : 99, i = clamp(x | 0, 0, N - 1), j = clamp(z | 0, 0, N - 1), here = j * N + i;
    if (P.tab === 'people' && !['people', 'heal'].includes(id) && dist > P.radius + 6) return near ? 'Tap closer to a village' : 'There are no people here yet';
    if (P.tab === 'animals' && !this.fauna.ok(x, z)) return 'Choose dry land'; if (P.tab === 'animals' && this.fauna.list.length > MAX_ANIMALS * 1.15) return 'The world is full of animals';
    const hurt = (r, dmg, how) => { for (const p of this.people) { const d = hyp(p.x - x, p.z - z); if (d < r) { p.hp -= dmg * (1 - d / r * .6); p.how = how; } } }, moved = (r = rad) => { this.terrainV++; this.buildV++; this.reshaped = [x, z, r + 2]; for (const p of this.people) if (p.path && hyp(p.x - x, p.z - z) < 25) { p.path = null; p.job = 'idle'; p.timer = 0; } };
    if (id === 'people') { if (this.people.length > this.crowd[0] - 10) return 'The world is full'; if (w.wd[here] > .06 || w.th[here] < .1) return 'Choose land, not water'; if (w.at[here]) return 'Something already stands there'; if (dist < 20) return 'Too close to another village'; { let ok = 0, n = 0; w.each(x, z, 11, (a, b, k) => { n++; if (w.ts[k] < .9 && w.dry(a, b)) ok++; }); if (ok < n * .14) return 'Too steep to live on. Pick a valley, a ledge or the foot of the mountain'; } const c = this.band(i, j, false); if (!c) return `The world holds ${MAX_VILLAGES} villages at most`; this.note(`The ${c.name} set out: twelve people, a few bags, and somewhere ahead a home.`, c, c.x, c.z); this.woke = c; }
    if (id === 'settle') { if (this.people.length > this.crowd[0] - 8) return 'The world is full'; for (let k = 0; k < 8; k++) this.lives.soul(this.addPerson(near, near.x + R() * 4 - 2, near.z + R() * 4 - 2, 16 + R() * 18)); near.food += 16; this.note(`Eight newcomers join the ${near.name}.`, near, near.x, near.z); }
    if (id === 'bounty') near.food = Math.min(400, near.food + 30 + (near.pop || 8) * 2);
    if (id === 'heal') for (const p of this.people) if (hyp(p.x - x, p.z - z) < rad) { p.hp = 1; p.sick = 0; p.how = null; }
    if (id === 'inspire') { const n = AGES[near.age + 1]; if (!n) return `The ${near.name} already live in the last era`; near.know += (n.need - AGES[near.age].need) * .25; }
    if (id === 'war') { const foe = this.civs.filter(c => c !== near && !c.gone && c.color !== near.color && this.war.between(near, c).s !== 'war').sort((a, b) => hyp(a.x - near.x, a.z - near.z) - hyp(b.x - near.x, b.z - near.z))[0]; if (!foe) return 'They have nobody left to fight'; this.war.declare(near, foe, 'an insult nobody can quite explain'); }
    if (id === 'peace') { const F = this.war.foes(near); if (!F.length) return `The ${near.name} are not at war`; for (const f of F) this.war.peace(near, f); }
    if (id === 'revolt') { const o = this.realm.ruler(near); if (!o || (near.pop || 0) < 6) return 'They have no ruler to bring down'; if (near.revolt) return 'They are already in the streets'; if (this.society.danger(near)) return 'They are busy fighting for their lives'; near.gov.trust = .08; near.heat = 1; const F = this.folk(near), b = F.filter(p => p !== o && p.age > 16).sort((a, b) => this.realm.view(a, near, o) - this.realm.view(b, near, o))[0]; near.revolt = { who: b?.id || 0, force: 1 }; this.realm.riot(near, F, o); }
    if (id === 'raise' || id === 'lower') { w.shape(x, z, rad, id === 'raise' ? .8 : -.8); moved(); }
    if (id === 'flat') { w.toward(x, z, rad); moved(); }
    if (id === 'land') { w.toward(x, z, rad, .9, .6); moved(); }
    if (id === 'water') { w.toward(x, z, rad, -1.6, .6); moved(); }
    if (id === 'peak' || id === 'volcano') { w.shape(x, z, 12, 9); w.shape(x, z, 7, 7); for (let k = 0; k < 9; k++) { const a = R() * 6.28, d = 3 + R() * 7; w.shape(x + Math.cos(a) * d, z + Math.sin(a) * d, 2.5 + R() * 2.5, (R() - .35) * 2.6); } if (id === 'volcano') w.shape(x, z, 3.4, -5); w.each(x, z, 11, (a, b, k) => { if (w.ts[k] > 1.5 || w.th[k] > 14) w.dye(k, w.temp[k] < .1 || w.th[k] > 27 ? 11 : 14); }); moved(12); for (const b of [...this.builds]) if (w.ts[b.j * N + b.i] > 2.4 && hyp(b.x - x, b.z - z) < 13) this.raze(b); }
    if (id === 'volcano') { hurt(11, 1.5, 'the volcano'); this.fauna.scare(x, z, 9); for (const b of [...this.builds]) if (b.kind !== 'center' && hyp(b.x - x, b.z - z) < 11) this.raze(b); w.each(x, z, 15, (a, b, k, d) => { if (d > 8) this.ignite(a, b, .35); }); for (let k = 0; k < 9; k++) this.fx.push({ kind: 'boom', x: x + R() * 6 - 3, z: z + R() * 6 - 3, r: 2.6 }); this.note('The ground splits open and a volcano rises.', dist < 24 ? near : null, x, z); }
    if (id.startsWith('b:')) { const b = BIOMES.findIndex(q => q.id === id.slice(2)), B = BIOMES[b]; w.each(x, z, rad, (a, q, k, d) => { if (w.th[k] < .02 || d > rad - .8 && R() < .5) return; const was = w.biome[k] === b; w.dye(k, b); if (was || w.at[k]) return; const want = w.wd[k] < .05 && w.ts[k] < 1.7 && R() < B.trees * .6; if (want) w.setTree(k, .6 + R() * .4); else if (w.tree[k]) w.setTree(k, 0); }); this.terrainV++; this.reshaped = [x, z, rad + 2]; }
    if (id === 'forest') w.each(x, z, rad, (a, b, k, d) => { if (w.canBuild(a, b) && !w.cover[k] && !w.tree[k] && R() < .7 - d / rad * .4) w.setTree(k, .7 + R() * .3); });
    if (id === 'clear') w.each(x, z, rad, (a, b, k) => { if (w.tree[k]) w.setTree(k, 0); });
    if (id === 'soak') { w.each(x, z, rad, (a, b, k) => { if (w.th[k] > 0) w.wet[k] = Math.min(1, w.wet[k] + .3); }); }
    if (P.tab === 'animals') this.fauna.release(id.slice(2), x, z);
    if (id === 'rain') { w.each(x, z, rad, (a, b, k) => { w.wet[k] = Math.min(1, w.wet[k] + .5); w.fire[k] = 0; w.burning.delete(k); }); this.weather.add('rain', x, z, rad + 1, 14, true); }
    if (P.tab === 'sky' && id !== 'rain' && id !== 'sun') this.weather.add(id, x, z, rad, id === 'hurricane' ? 110 : id === 'storm' ? 60 : 50, id !== 'storm' && id !== 'hurricane', id === 'hurricane' ? .95 : .8);
    if (id === 'sun') for (const c of this.weather.cells) if (hyp(c.x - x, c.z - z) < rad + c.r) c.life = Math.min(c.life, c.age + 4);
    if (id === 'fire') { let n = 0; w.each(x, z, rad, (a, b) => { this.ignite(a, b); n++; }); }
    if (id === 'twister') { if (this.twisters.length > 4) return 'Five tornadoes is enough'; this.twisters.push({ x, z, a: R() * 6.28, life: 26 + R() * 14 }); }
    if (id === 'plague') { let n = 0; for (const p of this.people) if (hyp(p.x - x, p.z - z) < rad && !p.sick) { p.me.imm = (p.me.imm || []).filter(k => k !== 'plague'); this.infect(p, 'plague'); n++; } if (!n) return 'Nobody there to catch it'; this.note('A fever breaks out.', near, x, z); }
    if (id === 'quake') { hurt(13, .3, 'an earthquake'); this.fauna.scare(x, z, .5); for (let k = 0; k < 14; k++) { const a = R() * 6.28, d = R() * 11; w.shape(x + Math.cos(a) * d, z + Math.sin(a) * d, 2 + R() * 2, (R() - .55) * 1.1, true); } w.touched(x, z, 14); moved(14); for (const b of [...this.builds]) if (b.kind !== 'center' && hyp(b.x - x, b.z - z) < 13) { this.strike(b, R() * 1.15, R() * 6.28); } for (const c of this.civs) if (!c.gone && hyp(c.x - x, c.z - z) < 16) for (const s of this.war.wallOf(c)) if (R() < .3 && hyp(s.x - x, s.z - z) < 13) this.war.fell(c, s, null); this.blockWalls(); this.note('The earth shakes.', dist < 18 ? near : null, x, z); }
    if (id === 'bolt') { this.fauna.scare(x, z, 2); hurt(1.8, .9, 'lightning'); w.each(x, z, 1.5, (a, b) => this.ignite(a, b)); const b = w.at[here]; if (b && b.kind !== 'center') { b.hp -= .5; if (b.hp <= 0) this.raze(b); } }
    if (id === 'meteor') { w.shape(x, z, 8, -3.4); this.fauna.scare(x, z, 9); hurt(8, 1.6, 'the falling star'); for (const b of [...this.builds]) if (b.kind !== 'center' && hyp(b.x - x, b.z - z) < 6.5) this.raze(b); w.each(x, z, 6, (a, b, k) => { if (w.tree[k]) w.setTree(k, 0); }); w.each(x, z, 10, (a, b, k, d) => { if (d > 6) this.ignite(a, b, .5); }); moved(9); this.note('A star falls. The ground will carry the scar forever.', dist < 14 ? near : null, x, z); }
    this.witness(P.tab === 'animals' ? 'beasts' : id, x, z); this.fx.push({ kind: 'cast', id, x, z, r: rad }); return '';
  }
  // nobody knows who shapes their world, but every people reads omens
  witness(id, x, z) { for (const c of this.civs) { if (c.gone || hyp(c.x - x, c.z - z) > 16) continue; const v = c.culture.loves === id ? 1 : c.culture.fears === id ? -1 : 0; if (!v || c.omen > this.t) continue; c.omen = this.t + 20; for (const p of this.folk(c)) { p.faith = clamp(p.faith + .1, 0, 1); p.me.mood = clamp(p.me.mood + v * .2, -1, 1); } } }
  twist(dt) { const w = this.world, R = this.rand; for (const t of [...this.twisters]) { t.life -= dt; t.a += (R() - .5) * dt * 3; t.x += Math.sin(t.a) * dt * 1.7; t.z += Math.cos(t.a) * dt * 1.7; if (t.life <= 0 || t.x < 2 || t.z < 2 || t.x > N - 2 || t.z > N - 2) { this.twisters.splice(this.twisters.indexOf(t), 1); continue; } for (const p of this.people) { const d = hyp(p.x - t.x, p.z - t.z); if (d < 1.5) { p.hp -= dt * .5; p.how = 'a tornado'; } } w.each(t.x, t.z, 1.3, (i, j, k) => { if (w.tree[k] && R() < dt * 4) w.setTree(k, 0); const b = w.at[k]; if (b && b.kind !== 'center') { b.hp -= dt * .45; if (b.hp <= 0) this.raze(b); } }); if (R() < dt) this.fauna.scare(t.x, t.z, .9); } }
  regard(c) { const F = this.war.foes(c); return c.revolt && c.revolt.s !== 'vote' ? 'Up in arms against their ruler' : c.bug?.told ? 'Struck by sickness' : c.prep ? 'Preparing for war' : F.length ? `At war with the ${F.map(f => f.name).join(' and the ')}` : c.food < (c.pop || 1) * .4 ? 'Going hungry' : this.burning && this.people.some(p => p.civ === c.id && p.sick) ? 'Fighting fire and fever' : (c.gov?.trust ?? .5) < .25 ? 'Restless under their ruler' : (c.pop || 0) >= (c.room || 12) - 1 ? 'Crowded, and building fast' : 'Living in peace'; }

  // ---------------------------------------------------------------- saving
  // The land is rebuilt from its seed, so a save only holds what has changed since.
  save() {
    const w = this.world, r = v => Math.round(v * 100) / 100, trees = []; let last = 0;
    for (let k = 0; k < N * N; k++) if (Math.abs(w.tree[k] - w.tree0[k]) > .2) { trees.push((k - last).toString(36) + '.' + Math.round(w.tree[k] * 9)); last = k; }
    return { v: 3, size: N, ...(this.size0 ? { size0: this.size0 } : {}), tidy: 1, opts: this.opts, id: this.id, name: this.title, seed: this.seed, t: r(this.t), next: this.next, stats: this.stats, land: w.saveLand(), trees: trees.join(','), trail: sparse(w.trail, .12), civs: this.civs.map(c => c.gov?.last ? { ...c, gov: { ...c.gov, last: undefined } } : c), log: this.log, war: this.war.save(), terr: sparse2(this.terr), fauna: this.fauna.save(), weather: this.weather.save(), ruins: this.ruins.map(q => ({ ...q, x: r(q.x), z: r(q.z), t: r(q.t), a: r(q.a) })),
      builds: this.builds.map(b => ({ id: b.id, civ: b.civ, kind: b.kind, i: b.i, j: b.j, x: b.x, z: b.z, done: r(b.done), age: b.age, hp: r(b.hp), ripe: r(b.ripe), rot: r(b.rot), burnt: b.burnt, face: b.face, trade: b.trade, own: b.own, ext: b.ext, paint: b.paint, trim: b.trim, yd: b.yd, foe: b.foe, look: b.look, nm: b.nm, cal: b.cal, by: b.by, sz: b.sz, flat: b.flat, fur55: b.fur55, biz55: b.biz55, mine55: b.mine55, es63: b.es63 })), people: this.people.map(p => [p.id, p.civ, p.name, r(p.x), r(p.z), r(p.age), r(p.life), r(p.hp), Math.round(p.sick), r(p.faith), p.guard ? 1 : 0, p.me]) };
  }
  static load(d) {
    if (!d || d.v !== 3) throw new Error('unknown save'); const n0 = d.size0 || N, s = new Sim(d.seed, false, 0, d.opts || null, new World(d.seed, d.opts || null, n0)), w = s.world;
    if (d.land) { w.loadLand(d.land); w.findRegions(); } if (d.edits) for (const e of d.edits) (e.length === 5 ? w.level(e[0], e[1], e[2], e[4], true) : w.shape(...e, true)); if (d.edits?.length) w.findRegions(); let k = 0; if (d.trees) for (const q of d.trees.split(',')) { const [a, b] = q.split('.'); k += parseInt(a, 36); w.tree[k] = b / 9; }
    unsparse(d.trail, w.trail); for (const c of d.civs) delete c.prayer; s.id = d.id; s.title = d.name; s.t = d.t; s.next = d.next; s.stats = { ...d.stats }; s.civs = JSON.parse(JSON.stringify(d.civs)); s.log = [...d.log]; s.builds = d.builds.map(b => new Build(b)); for (const b of s.builds) for (const k of s.tiles(b)) w.at[k] = b; s.fauna.load(d.fauna); s.weather.load(d.weather);
    s.people = d.people.map(p => new Person({ id: p[0], civ: p[1], name: p[2], x: p[3], z: p[4], age: p[5], life: p[6], hp: p[7], sick: p[8], faith: p[9], guard: !!p[10], me: p[11] && new Soul(p[11]), job: 'idle', timer: Math.random() * 2, path: null, carry: null, goal: null })); for (const p of s.people) s.byId.set(p.id, p); for (const c of s.civs) { if (c.walls === undefined) { c.walls = [0, 0]; c.turn = c.turn || 0; } if (!c.culture.plan) c.culture.plan = 'ring'; } for (const p of s.people) if (!p.me) s.lives.soul(p); if (d.terr) unsparse2(d.terr, s.terr); else for (const c of s.civs) if (!c.gone) s.terr[(c.z / G | 0) * TN + (c.x / G | 0)] = c.id; s.ruins = d.ruins || []; s.war.load(d.war); if (!d.tidy) { s.tidy(); s.footing(1); } for (const b of s.builds) s.shade(b, 1); s.blockWalls(); return s;
  }
}
// A town's plans and the turn of a second pass through many hands, one on top of the other. They are cut into slices here, so that they can be spread over many
// pictures instead of holding one up: each slice is everything between two cuts, and ends where the one before it has already been
const slices = (P, name) => { const L = [], at = 'at_' + name; return { cut() { const old = P[name], n = L.length + 1; L.push(old); P[name] = function (...a) { return this[at] === n ? undefined : old.apply(this, a); }; },
  done() { L.push(P[name]); return L.map((f, n) => (o, ...a) => { o[at] = n; try { f.apply(o, a); } finally { o[at] = 0; } }); } }; }, townly = slices(Society.prototype, 'town'), timely = slices(Sim.prototype, 'second');
grounding(Sim); earthworks(Sim, Society); together(Society, EVENTS); talk(Lives, Society); feelings(Lives); military(Sim, War, Society, EVENTS, DO); uprising(Realm, Society, Sim, EVENTS, DO); justice(Society, EVENTS, DO); healing(Sim, Lives, Society, EVENTS, DO); wonders(Sim, Society, DO); vices(Sim, Lives, Society, EVENTS, DO); cruelties(Sim, War, Society, EVENTS, DO); townly.cut(); travels(Sim, War, World, Society, EVENTS, DO); roads(Sim, World, Society, DO); timely.cut(); civics(Sim, Society, DO, EVENTS); homesteads(Sim, Society, DO); genetics(Sim, Lives); pacing(Sim); bodies(Sim, Society); leisure(Sim, Society, DO); sheltering(Sim, Society, DO); lands(Sim); larders(Sim, Lives, Society, DO); townly.cut(); supplies(War); bridges(Sim, World, Society); fates(Sim, Society, DO); siting(Sim, Society, War); quarters(Sim); outdoors(Sim, Society, DO); pilgrims(Sim, Society, War, DO); timber(Sim, Society, DO); townly.cut(); elections(Realm, Society, Sim, EVENTS, DO); births(Sim, Lives, Society, DO); timely.cut(); treks(Sim, Society, DO); annals(Sim, Lives); roadside(Sim, War, Society); happenings(Sim, Society, DO); wildlife(Sim, Fauna); legends(Sim, War, Society, EVENTS, DO); folkways(Sim, War, Society, Lives, EVENTS); bazaars(Sim, War, Society, DO); dynasties(Sim, War, Society, Lives, DO); bonding(Sim, Lives, Society); climbing(Sim, World, War, Society); prowling(Sim, Fauna, World); underground(Sim, Society, DO); seafaring(Sim, Society, DO); mysteries(Sim, Society, EVENTS, DO); autopsies(Sim, War, Society); embodying(Sim, War, Lives, Society, DO); hearth(Sim, Lives, Society, DO); timely.cut(); townly.cut(); hearts(Sim, Lives, Society, DO, EVENTS); slopes(Sim, World, Society);
forges(Sim, War, Society, DO, CIVIC, GOODS); townly.cut(); makers(Sim, Lives); roots(Sim, Lives); faces(Sim, Lives, Society, DO); packs(Sim, War, Fauna, Society); tales(Sim, War, Fauna, Society, DO); speech(Sim, Lives, Society); crafts(Sim, War, Fauna, Society, Lives, DO); timely.cut(); feasts(Sim, War, Fauna, Society, Lives, EVENTS, DO); townly.cut(); butchery(Fauna); needs(Sim); stances(Sim, War); nerves(Sim, War); campaigns(Sim, War); limbs(Sim, War); rivals(Sim, War, Lives); secrets(Sim, Society, Lives); timely.cut(); oaths(Sim, Society, Lives); circles(Sim, Society, Lives, Realm); tones(Sim, Society); tempting(Sim, Society, Lives); zeal(Sim, War, Society); gifts(Sim, War, Lives); growth(Sim, Society); townly.cut(); climate(Sim, Weather, Fauna); crossings(Sim, World, Society); indoors(Sim, Society, DO); timely.cut(); trysts(Sim, Lives, Society, DO); alarms(Sim, War, Society, DO); arsenal(Sim, War, Society, DO); townly.cut(); access(Sim, Society, DO); havocs(Sim, World, War, Society, DO); brushes(Sim, World); perks(Sim, War, Society); pacts(Sim, War, Society, DO); plans(Sim, Society, DO); flags(Sim, War); journeys(Sim, War, Society, Lives, DO); gamesday(Sim, War, Society, Lives, DO); townly.cut(); wits(Sim, War, Society, DO); loosened(Sim); trails(Sim, World, Society); shapely(Sim, Lives); pets(Sim); timely.cut(); heirlooms(Sim, War); presses(Sim); laws(Sim, War, Society, Fauna); training(Sim, Society, DO); famed(Sim, War, Society, Lives, DO); kinfolk(Sim, Society, Lives); commons(Sim, War, Society, Lives, DO); festival(Sim, War, Society, Lives); renaming(Sim); warmind(Sim, War, Society, DO); warpath(Sim, War, Society, EVENTS, DO); guilds(Sim, War, Society, Lives, DO); townly.cut(); ramparts(Sim, War, Society, DO); allure(Sim, Society, Lives); mounts(Sim, Society, DO); renowned(Sim, War, Society, Lives, DO); timely.cut(); epochs(Sim, Society, DO); turnings(Sim, Society); scenes(Sim, Society, DO); frays(Sim, War); masters(Sim, War, Society, Lives, DO); townly.cut(); ambitions(Sim, War, Society, Lives); hunts49(Fauna); steel(Sim, War); battles(Sim, War); timely.cut(); errands(Sim, Society, Fauna, DO); raising(Sim, Lives, Society, DO); asking(Sim); bargains(Sim, War); conquests(Sim, War, Society, DO); casefiles(Sim, Society, DO); townly.cut(); owning55(Sim, Society, DO); timely.cut(); wilds56(Sim, Fauna, Society, DO); schools56(Sim, Lives, Society, DO); letters57(Sim, War, Society, DO); townly.cut(); angling(Sim, Society, DO); hoards(Sim, Society, DO); outlaws(Sim, Society, DO); spirits(Sim, Society, DO); racing(Sim, Society, DO); cookery(Sim, War, Society); tunes(Sim, Society); milestones(Sim); stumbles(Sim); gestures(Sim, Lives, Society); seats(Sim, Society, DO); timely.cut(); townly.cut(); revels(Sim, Society); footing(Sim, World, War); prison61(Sim, Society, DO); timely.cut(); flights(Sim, Society, DO); bottles(Sim, Society, DO); capsules(Sim, Society, DO); mascots(Sim, Society, DO); seers(Sim, Society, DO); impostors(Sim, Society, DO); dreaming(Sim, Society, DO); seeker(Sim); wards(Sim, Society, DO); estates(Sim, War, Society, DO);
Society.slices = townly.done(); Sim.seconds = timely.done();
{ const load = Sim.load; Sim.load = d => { const n0 = d?.size || 320; if (n0 < N) { d = widen(d, n0); d.size0 = n0; } const s = load.call(Sim, d); s.size0 = d.size0; return s; }; }
