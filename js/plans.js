// What somebody is doing this very moment, why, where, and what they mean to do after it. The plan is not a guess for show:
// once it is made they act on it as soon as their hands are free, unless life gets in the way.
import { JOB_TEXT } from './sim.js';
import { placeOf } from './access.js';
import { illName } from './health.js';
import { along } from './birth.js';
import { WHY } from './society.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), low = t => t ? t[0].toLowerCase() + t.slice(1) : '', cap = t => t ? t[0].toUpperCase() + t.slice(1) : '';
const phase = S => (S.t / 150 + .12) % 1, DARK = .52;
// what the thing in hand leads to, step by step. [plan, reason]
const NEXT = {
  construct: (p, q, S) => { const b = S.builds.find(b => b.id === q.b), n = S.place9(b); return q.s === 'load' ? [`Carry it to ${n} and build`, b?.done < 1 ? `${Math.round((b.done || 0) * 100)}% finished` : ''] : q.s === 'go' ? [`Put it in place at ${n}`, ''] : b && b.done < .97 ? ['Fetch the next load', `${Math.round(b.done * 100)}% finished`] : 0; },
  hunt: () => ['Bring the kill home', 'If it does not get away'], stalk9: 0,
  spoil: (p, q) => q.s === 'cut' ? ['Get it home before the wolves smell it', ''] : ['Hand the meat over to the town', ''],
  fish: () => ['Carry the catch home', 'If they bite'],
  fell: (p, q) => q.s === 'go' ? ['Trim the tree and carry the logs home', ''] : ['Carry the logs to the town', ''],
  quarry: () => ['Haul the stone back to town', ''], mine: () => ['Bring the ore up and home', ''], lode: (p, q) => q.s === 'back' ? ['Unload it at the storehouse', ''] : ['Bring a full load home', ''],
  plant: () => ['Plant the next sapling', ''], wall9: (p, q, S) => { const c = S.civ(p.civ), v = c ? c.walls[c.wallJob?.[0] / 1000 | 0] || 0 : 0; return [q.s === 'load' ? 'Carry it to the wall and build' : 'Set the next stretch of the wall', `${Math.round(v * 100)}% of the ring stands`]; }, pave: () => ['Lay the next stretch of road', ''], dig: () => ['Dig on until the ground is right', ''],
  field: (p, q) => q.m === 'till' ? ['Sow the field', 'Once the soil is turned'] : q.m === 'reap' ? ['Carry the harvest to the store', ''] : 0,
  pick: () => ['Carry the fruit home', ''], bakes: () => ['Put the bread on the table', ''], kitchen: () => ['Serve the food', ''], brew: () => ['Let it stand, then taste it', ''],
  forge: (p, q) => q.s === 'store' ? 0 : ['Put the finished piece on the rack', ''], make9: () => ['Finish the piece and use or sell it', ''],
  hearth: (p, q) => q.s === 'out' ? 0 : q.w === 'sleep' ? ['Get up and go back to work', 'After a night of sleep'] : q.s === 'go' && q.meal ? ['Have supper together', ''] : q.s === 'go' ? [{ cook: 'Cook something and eat', eat: 'Sit down to eat', sit: 'Rest for a while' }[q.w] || 'Close the door behind them', ''] : 0,
  tame9: (p, q) => q.s === 'back' ? ['Get it used to the pen', ''] : ['Lead it home on a rope', 'If it lets them'], stall9: (p, q, S) => S.rank9(p) < 1 ? ['Learn enough to travel with goods one day', ''] : ['Pack up the goods', ''],
  travel: (p, q, S) => q.prep9 ? [`Travel to ${S.civ(q.to)?.name || 'the town'}`, `${WHY[q.why] ? `They go ${WHY[q.why]}, ` : ''}when everything is packed`] : q.incamp9 ? ['Go on at first light', ''] : q.s === 'out' ? [`Spend some days in ${S.civ(q.to)?.name || 'the town'}`, 'Then home again'] : q.s === 'stay' ? ['Travel home', ''] : 0,
  embassy9: (p, q, S) => q.s === 'out' ? [`Settle in and speak for home`, `In ${S.civ(q.to)?.name || 'the town'}`] : q.s === 'stay' ? ['Keep the peace here', 'For as long as they are needed'] : 0,
  pilgrim: (p, q, S) => { const n = S.holy?.find(h => h.id === q.to)?.name || 'the holy place'; return q.s === 'out' ? [`Pray at ${n}`, ''] : q.s === 'back' ? 0 : ['Walk the long way home', '']; },
  labour: (p, q) => q.s === 'born' ? ['Carry the baby home', ''] : ['Bring the child into the world', ''], attend: () => ['See mother and child safely home', ''],
  tryst9: (p, q) => q.s === 'after' ? ['Walk back home', ''] : ['Be alone together', ''], date: (p, q) => q.s === 'at' ? ['Walk back, slowly', ''] : ['Spend some time together', ''],
  voyage: () => ['See what lies over the horizon', ''], delve: () => ['Look what is down there', ''], quest: (p, q) => q.s === 'out' ? ['Search the place for signs', ''] : ['Tell the town what they found', ''],
  spy: (p, q) => q.s === 'out' ? ['Count their soldiers without being seen', ''] : ['Report home', ''], bear: () => ['Lay them in the ground', ''], grave: () => ['Say a few words', ''], honor: () => ['Stand in silence, then go home', ''],
  runner: () => ['Win the vote', ''], canvass: () => ['Knock on the next door', ''], elect: () => ['Cast their vote', ''], perform: () => ['Take a bow', ''], sculpt: () => ['Finish the statue', ''],
  beat: () => ['Finish the round, then report', ''], guardman: () => ['Bring them before the court', ''], accused: () => ['Hear the verdict', ''], cell: () => ['Wait for the trial or the end of the sentence', ''], condemned: () => ['There is nothing after this', ''],
  pow: () => ['Survive, or find a way out', ''], captive: () => ['Survive, or find a way out', ''], held: () => ['Try to get free', ''], yield9: () => ['Wait and hope for mercy', ''], flee9: () => ['Hide until the soldiers are gone', ''], stray9: () => ['Reach home alive', ''],
  shelter: () => ['Come out when the storm has passed', ''], bed: () => ['Stay in bed until better', ''], cure: () => ['See the next patient', ''], street: () => ['Find something to eat', ''], errand: () => ['Carry the shopping home', ''], buyarm: () => ['Carry the new weapon home', ''],
  drill: () => ['Practice until the captain is content', ''], drop9: (p, q) => q.at ? 0 : ['Do what they came for', ''], homework: () => ['Admire it from across the street', ''], trek: () => ['Find a good place and found a town', ''], drink: () => ['Order one more', ''], along: () => ['Follow where they go', ''], search: () => ['Not stop until they are found', ''], avenge: () => ['Make them pay', ''], steal: () => ['Get away unseen', ''], stalk: () => ['Wait until nobody is looking', ''], self: () => ['That is up to you', ''],
};
const ARMY = { muster: ['March out', 'When everyone has gathered'], march: ['Fight', 'As soon as they meet the enemy'], form: ['Attack or hold on the signal', ''], fight: ['Hold the line, or run if it breaks', ''], siege: ['Go over the wall when the order comes', ''], sack: ['Take what they can carry and go home', ''], back: ['Go back to an ordinary life', 'Once they are home'], rout: ['Reach home alive', ''] };
export function plans(Sim, Society, DO) {
  const S0 = Sim.prototype, P = Society.prototype, old = { choose: S0.choose };
  DO.see9 = (p, q, S) => `Going to see ${S.byId.get(q.id)?.name || 'a friend'}`; NEXT.see9 = () => ['Sit down and talk', ''];
  P.on_see9 = function (p, q, c, dt) { const S = this.sim, o = S.byId.get(q.id); if (!o || o.hid || q.t > 60 || q.lost || hyp(o.x - p.x, o.z - p.z) > 45) return this.end(p); if (hyp(o.x - p.x, o.z - p.z) < .7) { this.end(p); if (this.free(o)) S.lives.meet(p, o); return; } this.walk(p, o.x, o.z, S.gait(p), dt); };
  Object.assign(S0, {
    place9(b) { if (b?.kind === 'house') { const o = this.household(b)[0]; return o ? `${o.name}'s house` : b.done < 1 ? 'a new house' : 'an empty house'; } return placeOf(b, this.civ(b?.civ)?.age || 0); },
    // the thing they have settled on doing next: made once, kept until it is done or no longer makes sense
    intend9(p) {
      const n = p.next9; if (n && this.t - n.t < 70 && (n.k !== 'see' || this.byId.has(n.id)) && !(n.k === 'work' && phase(this) > DARK)) return n;
      const c = this.civ(p.civ), m = p.me, R = this.rand, L = this.lives, home = this.homeOf(p), h = phase(this), make = (k, text, why, more) => p.next9 = { k, text, why, t: this.t, ...more }, hour = h > DARK - .06 && h < .95;
      if (!c) return null; if (this.hunger9(p) < .42) return make('eat', c.food > 1 ? home ? 'Go home and eat' : 'Find something to eat' : 'Look for food', c.food > 1 ? 'They are hungry' : 'There is almost nothing left in town');
      if (hour && this.t - (m.slept ?? -999) > 60) return make('sleep', home ? 'Go home and sleep' : 'Lie down by the fire', h < DARK ? 'It is getting dark' : 'It is late');
      if (p.age < 14) return m.mom && this.byId.has(m.mom[0]) && R() < .4 ? make('see', `Run to ${this.byId.get(m.mom[0]).name}`, 'Their mother', { id: m.mom[0] }) : make('play', 'Play until somebody calls them', '');
      const love = L.loved(p) || m.mate && this.byId.get(m.mate[0]); if (love && love.civ === p.civ && hyp(love.x - p.x, love.z - p.z) < 40 && hyp(love.x - p.x, love.z - p.z) > 2 && R() < .3) return make('see', `Look for ${love.name}`, m.mate?.[0] === love.id ? love.me.sex ? 'Their wife' : 'Their husband' : 'They cannot stop thinking about them', { id: love.id });
      const pal = Object.entries(m.ties).filter(([, v]) => v > .3).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([i]) => this.byId.get(+i)).filter(q => q && q !== p && q.civ === p.civ && !q.army && hyp(q.x - p.x, q.z - p.z) < 30); if (pal.length && R() < (m.goal === 0 || m.goal === 6 ? .5 : .22)) { const q = pal[R() * pal.length | 0]; return make('see', `Visit ${q.name}`, 'A good friend', { id: q.id }); }
      const W = this.work9(p, c); return W ? make('work', W[0], W[1], { w: W[2], b: W[3] }) : make('rest', 'Take it easy for a while', '');
    },
    work9(p, c) {
      const k = p.me.craft, site = this.builds.filter(b => b.civ === c.id && b.done < 1 && b.kind !== 'post' && !b.kind.startsWith('w:')).sort((a, b) => b.done - a.done)[0], n = L.has(k) ? 0 : site && (k === 'builder' || k === 'mason' || !JOBS[k]);
      if (n) return [`Help build ${this.place9(site)}`, `${Math.round(site.done * 100)}% finished`, 'site', site.id]; if (p.guard && c.age) return ['Go back on guard', 'A soldier of ' + c.name, '']; const j = JOBS[k]; return j ? [j[0], j[1] || '', j[2] || ''] : site ? [`Help build ${this.place9(site)}`, '', 'site', site.id] : ['See what needs doing in town', '', ''];
    },
    // do it. false when it cannot be done now
    doPlan(p, c, n) {
      const so = this.society; if (n.k === 'eat' || n.k === 'sleep') { const b = this.homeOf(p); if (!b || hyp(b.x - p.x, b.z - p.z) > 40) return false; so.begin(p, { k: 'hearth', b: b.id, s: 'go', w: n.k === 'eat' ? 'cook' : 'sleep', len: n.k === 'eat' ? 12 : 24 + p.id % 7 }); return true; }
      if (n.k === 'see') { const o = this.byId.get(n.id); if (!o || o.hid || o.army || hyp(o.x - p.x, o.z - p.z) > 40) return false; so.begin(p, { k: 'see9', id: o.id }); return true; }
      if (n.k === 'work') { if (n.w === 'site') return this.builds.some(b => b.id === n.b && b.done < 1) && this.toSite(p, c, n.b); const f = { hunt: 'goHunt', fish: 'goFish', fell: 'goFell' }[n.w]; return f ? !!so[f](p, c) : false; } return false;
    },
    choose(p, c) { const n = p.next9; if (n && !p.carry && !p.sick && p.id !== this.me && c && !c.trek && !this.society.danger(c) && hyp(p.x - c.x, p.z - c.z) < 42) { p.next9 = null; if (this.t - n.t < 90 && this.doPlan(p, c, n)) return; } return old.choose.call(this, p, c); },
    // everything a window needs to know: now, why, where, how far along, and what comes after
    now9(p) {
      const c = this.civ(p.civ), q = p.plot, a = p.army && this.war.army(p.army), ms = p.mission && this.war.missions.find(m => m.id === p.mission), cv = p.mission && this.war.convoys.find(v => v.id === p.mission), o = { now: '', then: [] }, add = (t, w) => { if (t && !o.then.some(e => e[0] === t)) o.then.push([t, w || '']); };
      const settle = () => { const n = this.intend9(p); if (n) add(n.text, n.why); }, walking = q ? !!(p.mv > .05) && q.at === undefined : !!p.path?.length;
      if (p.down) { o.now = 'Badly wounded and bleeding'; add(p.army ? 'Be found by a comrade' : 'Be found by someone', 'Or bleed to death'); }
      else if (cv) { o.now = { home: `Riding home for ${cv.what}`, load: 'Loading a wagon for the front', back: cv.turn ? 'Bringing supplies home' : 'Bringing supplies to the front' }[cv.state]; add(cv.state === 'home' ? 'Load up and ride back to the front' : 'Go back to their unit'); }
      else if (p.tend) { o.now = `Tending the wounds of ${this.byId.get(p.tend)?.name || 'someone'}`; add('Get back to the others'); }
      else if (q) {
        o.now = this.society.doing(p) || 'Busy'; const f = NEXT[q.k], n = f && f(p, q, this); if (n) add(...n); if (q.b) { const b = this.builds.find(b => b.id === q.b); if (b) { o.at = b; if (q.k === 'construct') o.bar = [`${cap(this.place9(b).replace(/^the /, ''))}`, b.done]; } }
        if (q.k === 'labour') o.bar = null; if (!['pow', 'captive', 'cell', 'condemned', 'accused', 'held', 'yield9', 'trek', 'self', 'embassy9', 'bed', 'flee9'].includes(q.k)) settle();
      }
      else if (p.run) { o.now = 'Running for their life'; add('Hide until it is safe'); }
      else if (a) { const f = this.civ(a.foe)?.name || 'the enemy'; o.now = { muster: 'Gathering for war', march: `Marching on ${f}`, form: 'Waiting for the order', fight: `Fighting ${f}`, siege: `Besieging ${f}`, sack: `Sacking ${f}`, back: 'Marching home', rout: 'Fleeing' }[a.state] || 'At war'; add(...(ARMY[a.state] || ['Follow orders'])); o.why = this.war.rel && this.war.between(c, this.civ(a.foe) || c)?.why; }
      else if (ms) { const t = this.civ(ms.to)?.name; o.now = ms.state === 'talk' ? `In talks with the ${t}` : ms.state === 'ready9' ? `Getting ready for the journey to ${t}` : ms.camp9 ? 'Camping for the night on the road' : ms.state === 'out' ? `On the road to ${t}` : 'On the way home from talks'; add(...(ms.state === 'ready9' ? [`Travel to ${t} and speak with their ruler`, { ride: 'On horseback', wagon: 'By wagon', pack: 'With an animal to carry the load', foot: 'On foot', motor: 'By car' }[ms.kit9?.how] || ''] : ms.state === 'out' ? ['Speak with their ruler', ''] : ms.state === 'talk' ? ['Carry the answer home', ''] : ['Report to the hall', ''])); }
      else if (p.haul) { o.now = `Carrying ${this.war.bodies.find(b => b.id === p.haul)?.name || 'the dead'} home`; add('Bury them'); }
      else if (p.sick && p.me.ill !== 'cold') { o.now = `Ill: ${illName(p).toLowerCase()}`; add('Rest until it passes', 'Or see a healer'); }
      else {
        const s = this.society.doing(p), b = typeof p.goal === 'number' && ['load', 'build', 'shop', 'visit', 'farm', 'sow', 'tend'].includes(p.job) && this.builds.find(b => b.id === p.goal), n = b && this.place9(b), W = p.path?.length;
        o.now = s || (p.job === 'talk' ? `Talking with ${this.byId.get(p.goal)?.name || 'someone'}` : p.job === 'load' ? `Fetching materials${n ? ` for ${n}` : ''}` : p.job === 'build' ? `${W ? 'Walking to' : 'Working on'} ${n || 'the site'}` : p.job === 'shop' ? `${W ? 'Walking to work' : 'At work'}${n ? ` at ${n}` : ''}` : p.job === 'visit' ? `${W ? 'Walking to' : 'At'} ${n || 'a neighbor'}` : p.job === 'wood' || p.job === 'stone' || p.job === 'hunt' || p.job === 'food' || p.job === 'gather' ? W ? { wood: 'Walking to the trees', stone: 'Walking to the rocks', hunt: 'Following a trail', food: 'Going out for food', gather: 'Looking for building materials' }[p.job] : JOB_TEXT[p.job] : p.age < 12 ? W ? 'Running off to play' : 'Playing' : p.job === 'idle' ? W ? 'Strolling through town' : 'Taking a breather' : JOB_TEXT[p.job] || 'Resting'); if (b) o.at = b;
        if (b && b.done < 1) o.bar = [cap(n.replace(/^the /, '')), b.done]; add(...({ load: [`Carry it to ${n || 'the site'} and build`], build: ['Fetch the next load'], wood: ['Carry the wood home'], stone: ['Carry the stone home'], food: ['Carry the food home'], hunt: ['Carry the kill home'], gather: ['Bring it to the store'], farm: ['Carry the harvest to the store'], home: ['Put it in the store'], fetch: ['Bury them'], event: ['Go home when it is over'] }[p.job] || [])); settle();
      }
      if (p.me.due && !(q && q.k === 'labour')) { const k = along(p, this.t); if (k > .7) add('Have the baby', 'It will not be long now'); }
      o.walking = walking; o.then = o.then.slice(0, 2); if (c && !o.at && hyp(p.x - c.x, p.z - c.z) > 16) o.far = Math.round(hyp(p.x - c.x, p.z - c.z)); return o;
    },
  });
}
const L = new Set(['warrior', 'healer', 'priest']);
const JOBS = { hunter: ['Go hunting', 'The town needs meat', 'hunt'], fisher: ['Go fishing', '', 'fish'], cutter: ['Fell another tree', 'The town needs timber', 'fell'], farmer: ['Look after the fields'], rancher: ['Feed the animals'], baker: ['Bake for tomorrow'], cook: ['Cook for the town'], priest: ['Lead the prayers'], healer: ['Look in on the sick'], teacher: ['Teach the children'], weaponsmith: ['Go back to the forge'], smith: ['Go back to the forge'], trader: ['See to the trade'], forager: ['Gather food'], potter: ['Go back to the kiln'], apothecary: ['Mix the next remedy'], stablehand: ['Feed the horses'], tailor: ['Finish a coat'], innkeeper: ['Make up the beds'], trainer: ['Train the young ones'], barber: ['Sharpen the scissors'], dealer: ['Open the tables'], carer: ['Look after the children'], printer: ['Get the next page ready'], keeper: ['Feed the animals'], host: ['Go back on air'], envoy: ['Wait for word from the hall'], warrior: ['Weapon practice'] };
