// What happens when people cross paths out in the open. Travellers, envoys, pilgrims, settlers, hunters, supply wagons and armies
// notice each other from afar, stop, and deal with each other the way their peoples and their tempers would have it.
import { YEAR, grow } from './config.js';
import { is } from './lives.js';
import { ANIMALS } from './config.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
const fill = (t, X, R) => { for (let n = 0; n < 5 && t.includes('{'); n++) t = t.replace(/\{([^{}]*)\}/g, (_, s) => pickOf(s.split('|'), R)); return t.replace(/\[(\w+)\]/g, (_, k) => X[k] ?? ''); };
const cap = s => s[0].toUpperCase() + s.slice(1);
// lines go back and forth, the first side first. A small word before the bar is how the speaker moves
const TALK = {
  first: [
    ['wave|{Hello there!|You! Friend!|We mean no harm!}', '{Who are you?|Keep your hands where I can see them.|What people wear that?}', 'hold|We are the [A]. We come from {over the hills|far that way|beyond the water}.', '{I thought we were alone out here.|My grandmother told stories of others.|The [A]. I will remember it.}', '{Then your grandchildren will know ours.|Come and see us. We have fire and food.|Nobody is alone out here.}'],
    ['point|{Look. People.|Those are not ours.}', '{Stay where you are!|Do you speak? Do you understand me?}', '{I am [a]. [a]. You?|We are walking. Only walking.}', '[b]. Of the [B].', 'cheer|{Well met, [b] of the [B]!|Then we are not strangers any more.}'],
    ['{What is that on your head?|I have never seen cloth like yours.}', '{I was about to ask you the same.|My sister made it. Do not laugh.}', 'laugh|{Ha! You are people after all.|You talk like you have stones in your mouth.}', '{Sit a moment. Tell me what is behind those hills.|The [B] live that way. Come in peace and you will eat.}'],
  ],
  greet: [
    ['wave|{Good road to you!|Hail, friend of the [B]!|Safe steps!}', 'wave|{And dry feet to you!|Same to you, [a].|Good to see a face out here.}', '{Any trouble ahead?|How is the path?|Is the water good that way?}', '{Mud up to the knee, then it is fine.|We saw wolf tracks. Keep together.|Quiet. Too quiet, if you ask me.|The ford is low. You will manage.}', '{Then we are in your debt.|My thanks. Walk well.}'],
    ['{Where are you headed?|Far to go?}', '{Home, and not soon enough.|As far as my knees allow.|Wherever the road does.}', '{Ha! Mine gave up two hills ago.|Then you want the left path, by the crooked tree.}', '{You have a kind face for a [A1].|I will tell them in [B] that the [A] are decent.}'],
    ['{You look tired.|You have walked far, by your shoes.}', '{Since dawn.|Three days. Do not ask about the second.}', 'hold|{Here. Water.|Take an apple. Take two.}', '{I will not forget it.|You are kind. What is your name?}', '[a]. Tell them [a] of the [A] gave you that.'],
    ['{Is it true about [A]?|What news from [A]?}', '{Depends what you heard.|Babies, taxes, rain. The usual.}', '{They say you have a [T] who never sleeps.|They say the bread is better than ours.}', 'laugh|{Do not believe the half of it.|That part is true.}'],
  ],
  trade: [
    ['wave|{What are you carrying?|You there, with the bags!}', '{That depends what you are paying.|Best goods this side of the hills.}', 'hold|{This for that.|Feel the weight of it.}', '{You take me for a fool? Add a little.|My mother would weep at that price.}', '{Fine. And I throw in a joke.|Done, before I change my mind.}', 'hold|{A pleasure, [a].|Done. Next time, my price.}'],
    ['{I would trade my left boot for salt.|Do you have any thread?}', '{Your left boot is not worth salt.|I might. What have you got?}', 'hold|{Then this. It is from [A].|Look here. Nobody in [B] has one.}', '{Hm. Hmm. Yes.|Now that is something.}', '{Your children will thank you.|Tell them where you got it.}'],
  ],
  meal: [
    ['{The light is good and we have bread. Sit with us?|Share our fire. It is big enough.}', '{We have cheese. And one onion.|You had me at bread.}', '{Then it is a feast!|Sit, sit. Not on the ants.}', '{So. What do people say about us in [A]?|My father used to walk this road.}', '{That you never stop talking.|Good things. Mostly.}', 'laugh|{To the road!|Remember this place. We ate well here.}'],
  ],
  home: [
    ['wave|{[b]! Is that you?|Look who it is!}', 'wave|{[a]! Out here!|By [god], a face from home!}', '{How is everyone?|What did I miss?}', '{Your roof still leaks.|All well. They ask about you every evening.|New baby next door. Loud one.}', '{Tell them I am coming.|Tell [k] I am fine.|Save me a chair by the fire.}', 'hug|{I will. Go safely.|Come home in one piece.}'],
  ],
  faith: [
    ['{You walk in the name of [god]?|I know that song.}', '{We do. And you?|Then sing it with us.}', '{All my life.|Since before I could walk.}', 'pray|{Then we are one family here.|[GOD] put you on this road.}', 'pray|{Walk in light.|For those who could not come.}'],
  ],
  debate: [
    ['{You pray to what?|Is it true your god is [godb]?}', '{And what is wrong with that?|[GODB] made the hill you stand on.}', 'point|{[GOD] made the hill. Everyone knows that.|Funny. Ours did that too.}', '{Then they can argue about it. I am hungry.|Say that again and louder.}', '{Ha! Fair.|I will pray for you anyway.}'],
  ],
  cold: [
    ['folded|{[B1]s. Wonderful.|I smell [B].}', 'folded|{Say that again.|Look who crawled out of [A].}', '{This is our path.|Your goats ate our barley.}', '{I see no name on it.|Your barley ate our goats.}', '{One day somebody will teach you manners.|Walk on, before I forget mine.}', '{I am walking. Not because you said so.|Pah!}'],
    ['{What business do you have here?|That is close enough.}', '{The same as you. Walking.|My business.}', '{Then walk faster.|We count our sheep every night, you know.}', '{Count your teeth instead.|Nobody wants your sick sheep.}'],
  ],
  truce: [
    ['wave|{White cloth! I carry a white cloth!|I come to talk, not to die!}', '{Hold! Hold your arms!|Let me see your hands.}', '{I carry words for your [Tb]. That is all.|Kill me and you will never hear the offer.}', '{I had a brother once. Before this war.|Words. We could use a few.}', '{Then let me through. For the ones still living.|I had one too.}', '{Go. Quickly, before I think about it.|Let them pass! Nobody touches them.}'],
  ],
  question: [
    ['folded|{Halt! Who goes there?|Off the road. Hands out.}', '{Only travellers, sir.|[A1]s. We are nobody.|Please, we have children at home.}', '{What did you see on the way?|Any soldiers? Any fires?}', '{Rain and crows.|Nothing. I swear it on [god].}', '{Go on, then. And forget you saw us.|Take the long way round. It will be ugly here.}', '{Thank you. Thank you.|Walk. Do not look back.}'],
  ],
  armies: [
    ['folded|{That is a lot of spears, friend.|Where are you marching?}', '{Not to you. Be glad.|Past you, if you stand aside.}', '{See that it stays that way.|We will be watching from the ridge.}', '{Watch, then. You may learn something.|I would do the same.}'],
  ],
  allies: [
    ['cheer|{The [B]! Our friends!|Shields up! Salute them!}', 'cheer|{[A]! [A]!|Never was a banner so welcome!}', '{Give them hell for us.|Leave some for us, will you?}', '{Come and take your share!|Drink with us when it is done.}'],
  ],
  rob: [
    ['point|{Your bags. On the ground. Now.|What a pretty purse.}', '{Please. It is all we have.|You would rob honest people?}', '{Honest people are the best ones to rob.|I had a farm once. Now I have this.|Less talk, more bags.}', '{Take it. Take it and go.|May [god] forgive you. I will not.}', 'laugh|{A pleasure! Mind the road, there are thieves about.|You never saw us.}'],
  ],
  foes: [
    ['point|{[B1]s!|You! Your people burned our fields!}', '{Stay back! We want no trouble!|And yours killed my cousin!}'],
  ],
  mercy: [
    ['folded|{You are [B1]s. We are at war, you know.|I should drag you to my captain.}', '{I know. I am tired of it too.|I only want to get home.}', '{My little one is about that age.|I am a [cr], not a butcher.}', 'hold|{Take this bread. Nobody has to know.|If this ends, find me in [B].}', '{Go on. We never met.|Get away with you.}'],
  ],
};
const ROADSIDE = {
  army: ['Look at them all...', 'Do not stare. Eyes down.', 'So many spears.', 'Some of them are only boys.', 'Will they come back?', 'Off the road, quickly!', 'I counted sixty and lost my place.'],
  cheer: ['Bring them home, captain!', 'Give them what they deserve!', 'My brother is in there! There! That one!', 'You make us proud!', 'Come back alive!'],
  march: ['Out of the way, friends.', 'Got any bread, farmer?', 'Lucky you, going the other way.', 'Keep walking, keep walking.', 'Pretty day for it.', 'Say a prayer for us.'],
};
const NOTICE = {
  elephant: ['By all the gods, the size of it!', 'Walk softly. They remember faces.'], bison: ['The ground is shaking. Look, a whole herd!', 'You could feed a town with that one.'], horse: ['Look at them run.', 'One day I will ride one of those.'], deer: ['Shh. Deer.', 'So quiet you can hear them chew.'], gazelle: ['Did you see it jump?'], rabbit: ['Dinner, if you were faster.'], camel: ['It looked at me as if I owed it money.'], caribou: ['They walk further than we ever will.'], goat: ['How does it stand up there?'], boar: ['Leave it be. Boars hold grudges.'],
  wolf: ['Wolves. Stay close together.', 'Light a torch. Now.', 'They are only looking. For now.'], bear: ['Bear! Do not run. Do not run.', 'Back away. Slowly.'], lion: ['Lion. Nobody move.', 'It has eaten. Pray that it has eaten.'], tiger: ['Something with stripes is watching us.'], croc: ['That log has teeth.'],
  dead: ['Oh no. Oh no.', 'Who were they?', 'Do not let the children look.', 'Somebody should bury them.', 'There was a battle here.'], ghost: ['People lived here once.', 'Listen. Nothing.', 'My grandfather traded here. Look at it now.'], holy: ['You can feel it from here.', 'Take off your hat.'], twister: ['Run! RUN!', 'Down in the ditch!'],
};
const SCARY = new Set(['wolf', 'bear', 'lion', 'tiger', 'croc']);
export const SCENE = { first: 'Meeting strangers', greet: 'Talking on the road', trade: 'Bargaining by the road', meal: 'Sharing a meal by the road', home: 'Meeting friends from home', faith: 'Praying with fellow pilgrims', debate: 'Arguing about the gods', cold: 'In a tense meeting', truce: 'Talking their way past the enemy', question: 'Being questioned by soldiers', armies: 'Two armies meet', allies: 'Allies meet', rob: 'A robbery on the road', foes: 'Face to face with the enemy', mercy: 'A quiet word with the enemy', watch: 'Watching an army pass', cheer: 'Cheering on the soldiers' };
export function roadside(Sim, War, Society) {
  const S0 = Sim.prototype, W = War.prototype, P = Society.prototype, old = { second: S0.second, live: S0.live, along: W.along, convoy: W.convoy, doing: P.doing };
  const usable = p => p && !p.down && !p.sea && !p.dead && !p.haul && !p.tend && !p.run && p.hp > .25;
  Object.assign(S0, {
    // everyone who is out in the open, gathered into the parties they travel in
    parties(all) {
      const L = [], by = new Map(), add = (key, kind, civ, p, obj) => { let b = by.get(key); if (!b) { b = { key, kind, civ, obj, P: [] }; by.set(key, b); L.push(b); } b.P.push(p); return b; };
      for (const p of this.people) {
        if (all ? p.army || p.down || p.meet : !usable(p) || p.army || p.meet || p.scared > this.t) continue; const q = p.plot; if (q?.prep9) continue;
        if (p.mission) { const m = this.war.missions.find(m => m.id === p.mission); if (m && m.state !== 'ready9' && (all || m.state !== 'talk')) add('m' + m.id, 'envoy', p.civ, p, m); else { const v = !m && this.war.convoys?.find(v => v.id === p.mission); if (v && v.state !== 'load') add('v' + v.id, 'wagon', p.civ, p, v); } continue; }
        if (q?.k === 'travel' && q.s !== 'stay' || q?.k === 'pilgrim' && (q.s === 'out' || q.s === 'back')) { add('t' + (q.lead || p.id), q.k === 'travel' ? q.why === 'trade' ? 'trader' : q.why === 'sport' ? 'athlete' : q.flee ? 'family' : 'traveller' : 'pilgrim', p.civ, p, q); continue; }
        if (q?.k === 'trek') { add('c' + p.civ, 'settler', p.civ, p); continue; } if (q?.k === 'bandit') { add('b' + q.gang, 'bandit', p.civ, p, q); continue; } if (q?.k === 'search' || q?.k === 'seek' && q.s !== 'back') { add('s' + (q.kid || q.id), 'search', p.civ, p, q); continue; } if (q?.k === 'lost' && !q.by) { if (all) add('l' + p.id, 'lost', p.civ, p, q); continue; } if (q?.k === 'tour' && q.s !== 'show' && this.byId.get(q.lead)?.plot?.s !== 'show' || q?.k === 'posse' || q?.k === 'gawk' && q.s !== 'look') { if (q.k === 'gawk' && !all && q.s !== 'back') continue; add('g' + (q.lead || p.id), q.k === 'tour' ? q.type : q.k, p.civ, p, q); continue; }
        if (p.age > 14 && (!q || q.k === 'hunt' && !q.shot || q.k === 'fish' && !q.at || q.k === 'fun')) { const c = this.civ(p.civ); if (c && (!all || q?.k === 'hunt') && hyp(p.x - c.x, p.z - c.z) > 17) add('p' + p.id, 'lone', p.civ, p, q); }
      }
      if (!all) for (const a of this.war.armies) if ((a.state === 'march' || a.state === 'back') && !a.en) { const M = this.war.men(a).filter(p => usable(p) && !p.meet), c = M.find(p => p.id === a.cap); if (c) L.push({ key: 'a' + a.id, kind: 'army', civ: a.civ, obj: a, P: [c, ...M.filter(p => p !== c).sort((p, q) => hyp(p.x - c.x, p.z - c.z) - hyp(q.x - c.x, q.z - c.z)).slice(0, 2)], x: a.x, z: a.z }); }
      for (const b of L) { const l = b.P.find(p => !p.plot?.lead && p.plot?.k !== 'trek') || b.P[0]; b.P = [l, ...b.P.filter(p => p !== l)]; if (b.x === undefined) { b.x = l.x; b.z = l.z; } } return L;
    },
    clearWay(a, b) { const w = this.world, d = hyp(a.x - b.x, a.z - b.z), n = Math.ceil(d); for (let s = 1; s < n; s++) { const k = w.tile(a.x + (b.x - a.x) * s / n, a.z + (b.z - a.z) * s / n); if (!w.okTile(k) || w.block[k] || w.at[k]) return false; } return true; },
    crossings() {
      const T = this.t, met = this.met || (this.met = new Map()), L = this.parties().filter(b => !(met.get(b.key) > T) && !this.civs.some(c => !c.gone && !c.trek && hyp(c.x - b.x, c.z - b.z) < (b.kind === 'army' ? 24 : 12))); if (met.size > 400) for (const [k, t] of met) if (t < T) met.delete(k);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        let a = L[i], b = L[j]; if (a.busy || b.busy) continue; const d = hyp(a.x - b.x, a.z - b.z), arm = a.kind === 'army' || b.kind === 'army'; if (d > (arm ? 11 : 10)) continue; const key = a.key + b.key; if (met.get(key) > T || !this.clearWay(a, b)) continue; const k = this.sizeUp(a, b); if (!k) { met.set(key, T + 20); continue; }
        if (!this.meetUp(k, a, b)) { met.set(key, T + 8); continue; } a.busy = b.busy = 1; met.set(key, T + 260); for (const o of [a, b]) met.set(o.key, T + (o.kind === 'army' ? 45 : 45));
      }
      for (const b of L) if (!b.busy && this.rand() < .07) this.notice(b);
    },
    // what kind of meeting this will be. The one who speaks first is moved to the front
    sizeUp(a, b) {
      const R = this.rand, A = this.civ(a.civ), B = this.civ(b.civ); if (!A || !B) return null; const same = A === B, r = same ? null : this.war.between(A, B), foe = !same && this.war.hostile(A.id, B.id), arm = a.kind === 'army' ? a : b.kind === 'army' ? b : null, other = arm === a ? b : a, swap = () => { const q = { ...a }; Object.assign(a, b); Object.assign(b, q); for (const o of [a, b]) if (o === b && q.x !== undefined) { b.x = q.x; b.z = q.z; } };
      const lead = k => { if (a.kind !== k) swap(); };
      if (a.kind === 'bandit' || b.kind === 'bandit') { if (arm || a.kind === b.kind) return null; if ([a, b].some(o => ['posse', 'search'].includes(o.kind))) return null; lead('bandit'); return b.kind === 'lone' && R() < .4 ? null : 'rob'; }
      if (arm && other.kind === 'army') { if (foe) return null; return same || r.s === 'ally' ? 'allies' : 'armies'; }
      if (arm) { const cp = arm.P[0]; if (!foe) { if (same || r.s === 'ally') { lead('army'); return 'cheer'; } lead('army'); return R() < .4 ? 'question' : 'watch'; } if (other.kind === 'envoy') { if (a.kind === 'army') swap(); return 'truce'; } if (other.kind === 'wagon') return null; lead('army'); return (cp.me.mo ?? .5) > .62 || is(cp, 'kind') ? 'question' : 'foes'; }
      if (foe) { if (a.kind === 'envoy' || b.kind === 'envoy') { lead('envoy'); return 'truce'; } const m = ((a.P[0].me.mo ?? .5) + (b.P[0].me.mo ?? .5)) / 2; return R() < m * .75 ? 'mercy' : 'foes'; }
      if (same) return a.kind === 'lone' && b.kind === 'lone' && R() > .25 ? null : 'home'; if (r.s === 'none') return 'first';
      if (r.v < -.15 && R() < .8) return 'cold'; const ga = A.culture.god, gb = B.culture.god, holy = a.kind === 'pilgrim' || b.kind === 'pilgrim'; if (holy && ga === gb) return 'faith'; if (holy && R() < .45) { lead('pilgrim'); return 'debate'; } if ((a.kind === 'trader' || b.kind === 'trader') && R() < .75) { lead('trader'); return 'trade'; }
      const u = R(); return u < .2 && a.kind !== 'lone' && b.kind !== 'lone' ? 'meal' : u < .42 ? 'trade' : 'greet';
    },
    meetUp(k, a, b) {
      const R = this.rand, A = this.civ(a.civ), B = this.civ(b.civ), p = a.P[0], q = b.P[0], w = this.world, X = { A: A.name, B: B.name, A1: A.name, B1: B.name, a: p.name, b: q.name, god: A.culture.god, godb: B.culture.god, GOD: cap(A.culture.god), GODB: cap(B.culture.god), T: (this.realm.title(A, this.realm.ruler(A) || p) || 'leader').toLowerCase(), Tb: (this.realm.title(B, this.realm.ruler(B) || q) || 'leader').toLowerCase(), cr: (this.lives.craft(p) || 'farmer').toLowerCase(), k: this.byId.get(p.me.mate?.[0])?.name || this.byId.get(p.me.mom?.[0])?.name || 'everyone' };
      const pass = k === 'watch' || k === 'cheer', set = TALK[k] ? pickOf(TALK[k], R).map(t => { const [m, s] = t.includes('|') && /^[a-z]+\|/.test(t) ? [t.slice(0, t.indexOf('|')), t.slice(t.indexOf('|') + 1)] : ['talk', t]; return [m, fill(s, X, R)]; }) : [];
      const E = { id: this.next++, k, a, b, A: pass ? [] : a.P.slice(0, 9), B: b.P.slice(0, 12), x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, f: Math.atan2(b.x - a.x, b.z - a.z), s: 'near', t: 0, n: 0, L: set, pass };
      if (pass) { const m = a.obj, f = m.dir || 0, side = Math.sign((b.x - a.x) * Math.cos(f) - (b.z - a.z) * Math.sin(f)) || 1; E.x = b.x + Math.cos(f) * side * 1.1; E.z = b.z - Math.sin(f) * side * 1.1; E.arm = m; }
      const poor = (x, z) => [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([a, b]) => { const k = w.tile(x + a, z + b); return !w.okTile(k) || w.wd[k] > .03 || w.th[k] < .3 || w.ts[k] > 1.5 || w.at[k] || w.block[k] || !a && w.tree[k] > .5; }); if (poor(E.x, E.z)) { let bd = 9; w.each(E.x, E.z, 4, (i, j, k, d) => { if (d < bd && !poor(i + .5, j + .5)) { bd = d; E.nx = i + .5; E.nz = j + .5; } }); if (E.nx === undefined) return; E.x = E.nx; E.z = E.nz; }
      (this.meets = this.meets || []).push(E); for (const o of [...E.A, ...E.B]) { o.meet = E.id; o.act = null; } if (!pass && a.obj && a.kind !== 'lone') a.obj.meet = E.id; if (b.obj && b.kind !== 'lone' && !pass || ['envoy', 'wagon'].includes(b.kind)) b.obj.meet = E.id;
      this.lives.say(pass ? q : p, pass ? pickOf(ROADSIDE[k === 'cheer' ? 'cheer' : 'army'], R) : pickOf(k === 'foes' || k === 'rob' ? ['Stop right there!', 'You! Stand still!'] : k === 'cold' ? ['Hm. Look who it is.', 'Of all people.'] : ['Look, someone is coming.', 'Hey! Over here!', 'Who is that?', 'People ahead!'], R), 3);
      if (!pass) this.moment('meeting', E.x, E.z, { first: 8, foes: 7, rob: 7, truce: 6, armies: 6, allies: 6, mercy: 6, meal: 4 }[k] || 3, { first: `${A.name} and ${B.name} meet for the first time`, rob: `Robbers stop ${q.name}` }[k] || `${p.name} of ${A.name} meets ${q.name} of ${B.name}`, p.id); return E;
    },
    side(E, s) { return E[s].map(i => i).filter(p => p.meet === E.id && usable(p) && this.byId.has(p.id)); },
    // one scene, a step at a time
    scene(E, dt) {
      E.t += dt; const A = this.side(E, 'A'), B = this.side(E, 'B'), R = this.rand, over = () => this.endMeet(E); if (!B.length || !E.pass && !A.length) return over(); if (E.t > 95) return over();
      if (E.pass) { if (E.t > 5 && (hyp(E.arm.x - E.x, E.arm.z - E.z) > 9 || !this.war.armies.includes(E.arm)) || E.t > 26) return this.partWays(E, A, B); if ((E.next || 0) < E.t) { E.next = E.t + 2.6 + R() * 2; if (R() < .6) this.lives.say(pickOf(B, R), pickOf(ROADSIDE[E.k === 'cheer' ? 'cheer' : 'army'], R), 3); else { const M = this.war.men(E.arm).filter(p => hyp(p.x - E.x, p.z - E.z) < 5); if (M.length) { const m = pickOf(M, R); this.lives.say(m, pickOf(ROADSIDE.march, R), 3); if (E.k === 'cheer' && !m.act) m.act = { k: 'cheer', t: this.t }; } } } return; }
      if (E.s === 'near') { if (E.t > 24) return over(); if ([A[0], B[0]].every(p => p.at) || E.t > 12 && [A[0], B[0]].every(p => hyp(p.x - E.x, p.z - E.z) < .8)) { E.s = 'talk'; E.next = E.t; } return; }
      if (E.s === 'fight') { if (E.t < E.next) return; E.next = E.t + .8 + R() * .5; const X = A.filter(p => p.age > 15 && p.age < 66), Y = B.filter(p => p.age > 15 && p.age < 66); if (!X.length || !Y.length || E.n > 11 || E.n > 4 && R() < .1) return this.partWays(E, A, B); const g = R() < .5 + (X.filter(p => p.guard).length - Y.filter(p => p.guard).length) * .08, p = pickOf(g ? X : Y, R), q = pickOf(g ? Y : X, R); E.n++; p.dir = Math.atan2(q.x - p.x, q.z - p.z); p.act = { k: pickOf(['slash', 'thrust', 'shove'], R), t: this.t }; this.fx.push({ kind: 'clash', x: q.x, z: q.z }); if (R() < .62) { this.war.wound(q, p.act?.k === 'shove' ? .06 : .16 + R() * .28, p, this.civ(p.civ), 'a fight on the road'); E.hurt = (E.hurt || 0) + 1; } if (R() < .3) this.lives.say(p, pickOf(['For my brother!', 'Come on, then!', 'Get off our land!', 'Aaargh!'], R), 2); return; }
      if (E.s === 'eat') { if (E.t > E.until) this.partWays(E, A, B); else if (R() < dt * .3) this.lives.say(pickOf([...A, ...B], R), pickOf(['Pass the bread.', 'And then the goat ate his hat!', 'I needed this.', 'Is there more?', 'My turn. Once, in the hills...', 'You cook better than my husband.', 'Quiet. Listen to the fire.'], R), 3); return; }
      if (E.t < E.next) return; if (E.n < E.L.length) { const s = E.n % 2 ? B[0] : A[0], [m, t] = E.L[E.n]; this.lives.say(s, t, 3.4); E.who = s.id; E.mv = m; if (m === 'cheer' || m === 'hug') s.act = { k: m, t: this.t }; E.n++; E.next = E.t + Math.max(2.4, 1.4 + t.length * .045); return; }
      if (E.k === 'foes' && !E.done) { E.done = 1; const kids = B.some(p => p.age < 15), fightB = B.filter(p => p.age > 15 && p.age < 60), arm = E.a.kind === 'army'; if (!arm && !kids && fightB.length && (A[0].guard || B[0].guard || is(A[0], 'hot-tempered') || is(B[0], 'hot-tempered') || R() < .35)) { E.s = 'fight'; E.n = 0; E.next = E.t; return; } }
      if (E.k === 'rob' && !E.done) { E.done = 1; const g = B.filter(p => p.age > 16 && (p.guard || is(p, 'brave') || is(p, 'hot-tempered'))); if (g.length && R() < .3 + g.length * .15) { this.lives.say(g[0], pickOf(['You picked the wrong people!', 'Over my dead body!', 'Get behind me!'], R), 3); E.s = 'fight'; E.n = 0; E.fought = 1; E.next = E.t + .6; return; } }
      if (E.k === 'meal' && !E.until) { E.s = 'eat'; E.until = E.t + 15; E.fire = 1; return; } this.partWays(E, A, B);
    },
    // how it ends, and what it changes
    partWays(E, A, B) {
      const R = this.rand, L = this.lives, k = E.k, ca = this.civ(E.a.civ), cb = this.civ(E.b.civ), r = ca && cb && ca !== cb ? this.war.between(ca, cb) : null, p = A[0] || (E.pass && this.byId.get(E.arm.cap)), q = B[0], warm = v => { if (r) r.v = clamp(r.v + v, -1, 1); }, all = (S, t, v) => { for (const o of S) if (o.age > 4) L.feel(o, t, v); }; if (!ca || !cb || !q) return this.endMeet(E);
      const tie = v => { if (!p || p.age < 10 || q.age < 10) return; const x = L.tie(p, q, v + L.suits(p, q) * .25), y = L.tie(q, p, v + L.suits(p, q) * .25); if (x > .4 && y > .2 && ca !== cb && !p.me.abroad) { p.me.abroad = q.id; if (!q.me.abroad) q.me.abroad = p.id; L.log(p, `Made a friend on the road: ${q.name} of ${cb.name}`); L.log(q, `Made a friend on the road: ${p.name} of ${ca.name}`); } }, small = t => this.jot?.(t, ca.id, { id: p?.id, x: E.x, z: E.z }, { k: 'life' });
      if (k === 'first') { r.s = 'peace'; r.since = this.t; r.cool = Math.max(r.cool || 0, this.t + 120); warm(.12); ca.know += 3; cb.know += 3; tie(.25); all(A, `I met a stranger from ${cb.name}`, .15); all(B, `I met a stranger from ${ca.name}`, .15); L.log(p, `First of ${ca.name} to meet the ${cb.name}`); L.log(q, `First of ${cb.name} to meet the ${ca.name}`); this.note(`Far from any town, ${p.name} of the ${ca.name} and ${q.name} of the ${cb.name} stop and stare. The two peoples have never met before.`, ca, E.x, E.z, 'peace'); }
      else if (k === 'greet') { warm(.02); tie(.16); ca.know += .3; cb.know += .3; all([p, q], 'Met good people on the road', .08); small(`${p.name} of ${ca.name} and ${q.name} of ${cb.name} trade news on the road.`); }
      else if (k === 'trade') { warm(.04); tie(.14); const v = E.a.kind === 'trader' || E.b.kind === 'trader' ? 4 : 1.5; ca.food += v; cb.wood += v; for (const o of [p, q]) o.me.gold = (o.me.gold || 0) + 1 + R() * 2; const ha = p.me.have = p.me.have || [], hb = q.me.have = q.me.have || []; if (ha.length && hb.length) { const t = ha[0]; ha[0] = hb[0]; hb[0] = t; } all([p, q], 'Struck a good bargain by the road', .1); small(`${p.name} of ${ca.name} and ${q.name} of ${cb.name} trade goods by the roadside.`); }
      else if (k === 'meal') { warm(.05); tie(.3); all([...A, ...B], `Shared a fire with the ${'people of ' + (R() < .5 ? ca : cb).name}`, .18); small(`Travellers from ${ca.name} and ${cb.name} share a fire and a meal.`); }
      else if (k === 'home') { tie(.12); all([...A, ...B], 'Met friends from home, far from home', .15); }
      else if (k === 'faith') { warm(.05); for (const o of [...A, ...B]) o.faith = clamp(o.faith + .06, 0, 1); all([...A, ...B], 'Strangers sang our song', .15); small(`Pilgrims of ${ca.name} and ${cb.name} pray together on the road.`); }
      else if (k === 'debate') { warm(R() < .5 ? .02 : -.03); if (R() < .12 && q.faith < .5) { all([q], `${p.name} made me think about ${ca.culture.god}`, .05); } small(`${p.name} of ${ca.name} and ${q.name} of ${cb.name} argue about the gods.`); }
      else if (k === 'cold') { if (R() < .3) { p.act = { k: 'shove', t: this.t }; q.act = { k: 'hit', t: this.t + .25 }; warm(-.07); all([p, q], 'Came to blows on the road', -.15); this.note(`Harsh words turn to shoving when ${p.name} of the ${ca.name} meets ${q.name} of the ${cb.name} on the road.`, ca, E.x, E.z); } else if (R() < .3) { warm(.06); all([p, q], 'They are not all bad', .06); small(`${p.name} of ${ca.name} and ${q.name} of ${cb.name} bury an old grudge on the road.`); } else { warm(-.03); all([p, q], `The insolence of those people`, -.06); } }
      else if (k === 'truce') { const c = B[0], bad = (c.me.mo ?? .5) < .25 && R() < .5; if (bad) { for (const o of A) if (o === A[0]) this.society.slay(c, o, `murder by the ${cb.name} under a white flag`); warm(-.3); this.note(`The ${cb.name} kill an envoy of the ${ca.name} under a white flag. It will not be forgotten.`, ca, E.x, E.z, 'war'); L.log(c, 'Killed an envoy under a white flag'); } else { all(A, 'They let us through. Enemies, and they let us through', .15); small(`Fighters of ${cb.name} let ${p.name}, envoy of ${ca.name}, pass unharmed.`); } }
      else if (k === 'question') { const c = p, bad = !!this.war.hostile(ca.id, cb.id) || (c.me.mo ?? .5) < .35; if (bad && R() < .6) { for (const o of B) o.me.gold = (o.me.gold || 0) * .5; if (E.a.obj.kit) E.a.obj.kit.food += B.length; all(B, 'Soldiers took everything we carried', -.25); warm(-.05); this.note(`Soldiers of the ${ca.name} strip ${q.name}${B.length > 1 ? ' and other travellers' : ''} of ${cb.name} of food and coin.`, cb, E.x, E.z, 'war'); } else all(B, 'Soldiers stopped us. My heart is still racing', -.05); }
      else if (k === 'armies') { warm(-.01); small(`The armies of ${ca.name} and ${cb.name} pass each other, hands on their weapons.`); }
      else if (k === 'allies') { for (const o of [E.a.obj, E.b.obj]) if (o?.nerve) o.nerve = Math.min(1, o.nerve + .1); warm(.04); small(`The armies of ${ca.name} and ${cb.name} salute each other on the march.`); }
      else if (k === 'cheer') { if (E.arm) E.arm.nerve = Math.min(1, E.arm.nerve + .05); all(B, 'I saw our army march by', .08); }
      else if (k === 'watch') all(B, `I saw the army of ${ca.name} on the march`, -.08);
      else if (k === 'mercy') { warm(.08); tie(.2); all([p, q], 'I met the enemy. They were just people', .12); L.log(p, `Shared bread with an enemy, ${q.name} of ${cb.name}`); this.note(`In the middle of a war, ${p.name} of the ${ca.name} and ${q.name} of the ${cb.name} share bread and part in peace.`, ca, E.x, E.z, 'peace'); }
      else if (k === 'rob') { if (E.fought && !A.filter(o => o.hp > .4).length || E.fought && R() < .5) { this.note(`${q.name} of ${cb.name} fights off robbers on the road.`, cb, E.x, E.z); L.log(q, 'Fought off robbers on the road'); all(B, 'We fought them off!', .1); this.scatter(A, E.x, E.z); } else { let g = 0; for (const o of B) { const t = (o.me.gold || 0) * .7; o.me.gold = (o.me.gold || 0) - t; g += t; if (o.plot?.goods) o.plot.goods = 0; } for (const o of A) o.me.gold = (o.me.gold || 0) + g / A.length; all(B, 'Robbed on the road. We are lucky to be alive', -.3); this.note(`Robbers stop ${q.name}${B.length > 1 ? ' and company' : ''} of ${cb.name} on the road and take everything they carry.`, cb, E.x, E.z, 'war'); } const G = this.gangs?.find(g => 'b' + g.id === E.a.key); if (G) G.heat = (G.heat || 0) + 1; this.met.set(E.b.key, this.t + 240); this.met.set(E.a.key, this.t + 70); }
      else if (k === 'foes') { warm(-.03); if (E.a.kind === 'army') { const c = p; if ((c.me.mo ?? .5) < .3 && B[0].age > 16) { this.society.slay(c, B[0], `murder by soldiers of ${ca.name}`); warm(-.08); this.note(`Soldiers of the ${ca.name} cut down ${B[0].name} of ${cb.name} on the open road.`, cb, E.x, E.z, 'war'); } else this.note(`${q.name}${B.length > 1 ? ' and company' : ''} of ${cb.name} run from the soldiers of the ${ca.name}.`, cb, E.x, E.z, 'war'); this.scatter(B.filter(o => this.byId.has(o.id)), A[0].x, A[0].z); } else if (E.hurt) { this.note(`Blood on the road: travellers from the ${ca.name} and the ${cb.name} meet, and draw blades.`, ca, E.x, E.z, 'war'); this.scatter(A.length < B.length ? A : B, E.x, E.z); } else this.scatter(B, A[0].x, A[0].z); }
      if (['greet', 'trade', 'meal', 'home', 'first', 'faith', 'mercy'].includes(k)) { E.s = 'bye'; E.bye = E.t + 2.2; for (const o of [p, q]) L.say(o, pickOf(['Farewell!', 'Safe road!', 'Until next time!', 'Go well.', 'Mind the wolves!'], R), 2.5); E.ending = 1; return; } this.endMeet(E);
    },
    scatter(L, x, z) { for (const p of L) { if (!this.byId.has(p.id)) continue; p.scared = this.t + 9; p.bolt = [p.x + (p.x - x) / (hyp(p.x - x, p.z - z) || 1) * 9, p.z + (p.z - z) / (hyp(p.x - x, p.z - z) || 1) * 9, this.t + 7]; this.lives.show?.(p, 'terror', 9); if (this.rand() < .5) this.lives.say(p, pickOf(['Run!', 'Go, go, go!', 'Do not stop!'], this.rand), 3); if (p.plot?.k === 'travel' && p.plot.s === 'out' && !p.plot.exile) { p.plot.s = 'back'; p.plot.way = null; } } },
    endMeet(E) { this.meets = this.meets.filter(e => e !== E); for (const p of [...E.A, ...E.B]) if (p.meet === E.id) { p.meet = 0; p.at = 0; p.anim = null; p.mv = 0; p.stuck = 0; if (!p.plot && !p.mission && !p.army) p.mover = 0; if (p.plot) p.plot.way = null; if (p.path) { p.path = null; if (!p.plot) { p.job = 'idle'; p.timer = 0; } } } for (const b of [E.a, E.b]) if (b.obj?.meet === E.id) b.obj.meet = 0; },
    // one person inside a scene
    taking(p, E, dt) {
      const pass = E.pass, inA = E.A.includes(p), G = inA ? E.A : E.B, i = G.indexOf(p), n = Math.min(5, G.length), row = i / 5 | 0, eat = E.s === 'eat', s = Math.sin(E.f), c = Math.cos(E.f); let x, z; p.mover = 1;
      if (eat) { const all = E.A.length + E.B.length, a = (inA ? i : E.A.length + i) / all * 6.283, r = .42 + all * .035; x = E.x + Math.sin(a) * r; z = E.z + Math.cos(a) * r; }
      else { const off = i % 5 === 0 && !row ? 0 : ((i % 5) - (n - 1) / 2) * .27 + .1, back = (i ? .42 : .2) + row * .3, g = inA ? -1 : 1; x = E.x + s * g * back + c * off; z = E.z + c * g * back - s * off; if (pass) { const f = E.arm.dir || 0; x = E.x + Math.sin(f) * (i - (G.length - 1) / 2) * .3; z = E.z + Math.cos(f) * (i - (G.length - 1) / 2) * .3; } }
      if (p.spot !== E.s + E.id) { p.spot = E.s + E.id; p.at = 0; p.st = E.t; }
      if (!p.at) { const d = hyp(x - p.x, z - p.z); if (d < .12 || E.t - p.st > 14 && d < .7) p.at = 1; else { p.anim = null; this.war.steer(p, x, z, (E.k === 'foes' || E.k === 'rob' ? 1.5 : pass ? 1.6 : 1.2), dt); return; } }
      p.mv = 0; const o = pass ? this.byId.get(E.arm.cap) : (inA ? E.B : E.A)[0], tx = pass ? (o?.x ?? E.arm.x) : eat ? E.x : o?.x ?? E.x, tz = pass ? (o?.z ?? E.arm.z) : eat ? E.z : o?.z ?? E.z; p.dir = Math.atan2(tx - p.x, tz - p.z); const T = (this.t + p.id * 1.7) / 3.2 | 0, h = (T * 7 + p.id * 3) % 12;
      p.anim = pass ? E.k === 'cheer' ? ['cheer', 'wave', 'clap', 'cheer'][h % 4] : p.age < 12 ? ['wave', 'point', 'lookout'][h % 3] : ['listen', 'folded', 'lookout', 'point', 'listen', 'pray'][h % 6] : eat ? ['sit', 'eat', 'sit', 'drink', 'eat', 'sit'][h % 6] : E.s === 'bye' ? 'wave' : E.s === 'fight' ? 'ready' : E.k === 'rob' && !inA ? 'cower' : E.k === 'faith' && E.n > 3 ? 'pray' : p.id === E.who ? E.mv === 'talk' || E.mv === 'hug' ? 'talk' : E.mv : i ? E.k === 'foes' || E.k === 'cold' || E.k === 'armies' ? ['folded', 'ready', 'hips', 'folded'][h % 4] : ['listen', 'nod', 'hips', 'lookout', 'listen', 'folded', 'stretch', 'nod', 'listen', 'squat', 'talk', 'nod'][h] : E.s === 'near' ? 'wave' : ['listen', 'nod', 'listen'][h % 3];
      if (E.k === 'foes' || E.k === 'cold' || E.k === 'rob' && inA) { p.emo = 'angry'; p.emoT = this.t + 2; } else if (E.k === 'rob') { p.emo = 'terror'; p.emoT = this.t + 2; }
    },
    // the road is never empty: beasts, the dead, ruins and storms all make people stop and look
    notice(b) {
      const R = this.rand, p = pickOf(b.P, R); let k = null, x, z; const tw = this.twisters.find(t => hyp(t.x - p.x, t.z - p.z) < 12); if (tw) { k = 'twister'; x = tw.x; z = tw.z; this.scatter(b.P.filter(o => !o.army), x, z); }
      if (!k) { const d = this.war.bodies.find(q => !q.held && hyp(q.x - p.x, q.z - p.z) < 4.5); if (d) { k = 'dead'; x = d.x; z = d.z; } } if (!k) { const g = this.civs.find(c => c.gone && c.ghost && hyp(c.x - p.x, c.z - p.z) < 14); if (g && R() < .5) { k = 'ghost'; x = g.x; z = g.z; } } if (!k) { const h = (this.holy || []).find(h => hyp(h.x - p.x, h.z - p.z) < 12); if (h && R() < .4) { k = 'holy'; x = h.x; z = h.z; } }
      if (!k) { let bd = 9; for (const a of this.fauna.list) { const d = hyp(a.x - p.x, a.z - p.z); if (d < bd) { bd = d; k = ANIMALS[a.sp].id; x = a.x; z = a.z; } } } if (!k || !NOTICE[k]) return; this.lives.say(p, pickOf(NOTICE[k], R), 4); const len = k === 'dead' ? 3.4 : 2.2; for (const o of b.P) if (!o.army && !o.mission && hyp(o.x - p.x, o.z - p.z) < 5) o.gaze = [x, z, this.t + len, k === 'dead' ? R() < .5 ? 'weep' : 'pray' : SCARY.has(k) ? 'brow' : o === p ? 'point' : 'lookout']; if (SCARY.has(k)) this.lives.show?.(p, 'terror', 5); if (k === 'dead') this.lives.feel(p, 'I saw the dead lying in the open', -.12);
    },
  });
  S0.live = function (p, dt) {
    if (p.bolt && !p.army && !p.mission && !p.down && !p.sea) { if (this.t > p.bolt[2] || p.hp <= 0) p.bolt = null; else { p.meet = 0; p.mover = 1; p.anim = null; this.war.steer(p, p.bolt[0], p.bolt[1], 2.1, dt); if (!p.mv && p.stuck > .5) p.bolt = null; if (!p.bolt && !p.plot) p.mover = 0; return; } if (!p.plot) p.mover = 0; }
    if (p.gaze && !p.meet) { if (this.t > p.gaze[2] || p.down || p.army || p.sea) { p.gaze = null; p.anim = null; if (!p.plot && !p.mission) p.mover = 0; } else { p.mover = 1; p.mv = 0; p.dir = Math.atan2(p.gaze[0] - p.x, p.gaze[1] - p.z); p.anim = p.gaze[3]; return; } }
    if (p.meet) { const E = this.meets?.find(e => e.id === p.meet); if (!E || p.down || p.sea || p.hp <= 0 || this.world.fire[this.world.tile(p.x, p.z)]) { p.meet = 0; p.at = 0; } else { p.age += dt / YEAR * grow(p.age); return this.taking(p, E, dt); } }
    return old.live.call(this, p, dt);
  };
  const step = S0.step; S0.step = function (dt) { step.call(this, dt); if (this.meets?.length) for (const E of [...this.meets]) { if (E.ending) { E.t += dt; if (E.t > E.bye) this.endMeet(E); } else this.scene(E, dt); } };
  S0.second = function () { old.second.call(this); this.later(() => this.crossings()); };
  const held = (S, o) => o.meet && S.meets?.some(e => e.id === o.meet);
  W.along = function (o, v, dt) { if (held(this.sim, o)) return false; return old.along.call(this, o, v, dt); };
  if (old.convoy) W.convoy = function (v, dt) { if (held(this.sim, v)) return; return old.convoy.call(this, v, dt); };
  P.doing = function (p) { const E = p.meet && this.sim.meets?.find(e => e.id === p.meet); if (E) return SCENE[E.k]; if (p.bolt) return 'Running away'; return old.doing.call(this, p); };
}
