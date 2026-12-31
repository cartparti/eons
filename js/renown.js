// A name that travels. Traders and travelers carry it from town to town, and when somebody famous turns up in a place where the name
// is known, strangers come over: to look, to give, to ask, to pick a fight, and now and then to ask for a night.
import { YEAR } from './config.js';
import { is } from './lives.js';
import { able } from './gifts.js';
import { deed } from './tales.js';
import { looksOf } from './heart.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0], r3 = v => Math.round(v * 1000) / 1000, CAP = [0, .3, .7, 1, 1];
const LINE = {
  hello: ['Wait. You are {w}! {h}, they say!', '{w}? THE {w}? Here, in {t}?', 'I know that face. {h}. That was you!', 'My cousin told me about you! {h}!', 'Nobody will believe that I met {w}.'],
  gift: ['Please, take this. {w} does not pay in {t}.', 'For you, {w}. No, no. I insist.', 'My mother says you have to eat, {w}.'],
  tale: ['Tell us how it was, {w}! From the beginning!', 'Is it true? {h}? Tell me everything!'],
  dare: ['So you are {w}. You do not look like much.', 'They say nobody beats {w}. Let us see.'],
  child: ['We want to name our baby after you, {w}. May we?', 'Would you hold our little one, {w}? For luck?'],
  hair: ['One lock of your hair, {w}. I will pay!', 'Sign this for me, {w}. I have gold!'],
  pupil: ['Teach me, {w}. I will carry your bags.', 'Let me walk with you, {w}. Only for a while.'],
  night: ['I will only say this once, {w}. Stay with me tonight.', 'My door is open tonight, {w}. Only for you.', 'I have heard all the stories, {w}. I would like one of my own.', 'You must be tired, {w}. I have a very warm bed.'],
  wed: ['Marry me, {w}! I mean it! I brought my own flowers!', 'I have loved you since the first story, {w}. Marry me.'],
  mount: ['{t} wants you to ride like somebody with your name should, {w}.'],
  bow: ['Take it. Take everything. Just do not hurt us.', 'We heard about you, {w}. We want no trouble.'],
}, SAID = { night: ['I was not sure I had said that out loud.', 'Follow me. Quietly.'], no: ['Of course. Stupid of me. Forget I said it.', 'It was worth a try.', 'Oh. Well. I will still tell everyone I asked.'], ok: ['I will never forget this!', 'Thank you! THANK you!'] };
export function renowned(Sim, War, Society, Lives, DO) {
  const S0 = Sim.prototype, P = Society.prototype, L0 = Lives.prototype, old = { second: S0.second, arrive: P.arrive, end: P.end, eyes: S0.eyes9 };
  DO.fan9 = (p, q, S) => `Has recognized ${S.byId.get(q.id)?.name || 'someone famous'}`;
  const text = (S, k, p, c, R) => { const T = S.mytales(p).sort((a, b) => b.w - a.w)[0], h = T ? deed(T) : 'You are famous'; return pickOf(LINE[k], R).replaceAll('{w}', p.name).replaceAll('{h}', h[0].toUpperCase() + h.slice(1)).replaceAll('{t}', c?.name || 'this town'); };
  Object.assign(S0, {
    // how many in that town would know the name, from 0 to 1
    known8(p, id) { const [l] = this.fame8(p); if (!l) return 0; if (id === p.civ) return [0, .5, .8, 1, 1][l]; let v = p.me.spr8?.[id] || 0; for (const t of this.tales || []) if (t.pid === p.id && t.known[id]) v = Math.max(v, t.known[id][2] * .8); return Math.min(1, v); },
    second() { old.second.call(this); this.sp8 = (this.sp8 || 0) + 1; if (this.sp8 % 4 === 1) this.later(() => this.spread8()); if (this.sp8 % 2) this.later(() => this.meet8()); },
    spread8() {
      const C = this.towns(); if (C.length < 2) return; for (const p of this.people) {
        if (!p.me.fa && !p.me.deeds) continue; const [l, , bad] = this.fame8(p); if (!l) continue; const c = this.civ(p.civ); if (!c || c.gone) continue; const K = p.me.spr8 || (p.me.spr8 = {}); for (const o of C) {
          if (o.id === c.id || o.gone) continue; const here = hyp(p.x - o.x, p.z - o.z) < 20, rel = this.war.between(c, o), top = here ? Math.min(1, CAP[l] + .25) : CAP[l], v = K[o.id] || 0; if (v >= top) continue; const r = (.006 * l * (1 + clamp(rel?.v || 0, -.4, 1)) / (1 + hyp(c.x - o.x, c.z - o.z) / 110) + (here && !p.deep ? .02 + .012 * l : 0)) * (1 - v / top) + .0004, n = Math.min(top, v + r); K[o.id] = r3(n);
          for (const m of [.2, .6]) if (v < m && n >= m) { if (p.id === this.me) this.tellYou(p, m < .5 ? `Word of you has reached ${o.name}.` : bad ? `Everybody in ${o.name} is afraid of you.` : `Everybody in ${o.name} knows your name.`); else if (m > .5 && l > 2) this.jot?.(`They talk about ${p.name} of ${c.name} in ${o.name} now.`, o.id, p); }
        } for (const i in K) if (this.civ(+i)?.gone !== false && !C.some(o => o.id === +i)) delete K[i];
      }
    },
    // who walks over, and what for
    meet8() {
      const R = this.rand, so = this.society, L = this.lives; for (const p of this.people) {
        if (!p.me.fa && !p.me.deeds || p.kw8 > this.t) continue; const me = p.id === this.me, [l, , bad] = this.fame8(p); if (!l || p.age < 14 || p.army || p.mission || p.down || p.deep || p.in || p.sea || p.hid || p.me.jail || p.me.pow || so.night && l < 2 || me && (this.duo || this.fight || p.plot?.do || ['date', 'tryst9', 'hearth', 'olymp'].includes(p.plot?.k)) || !me && ['date', 'tryst9', 'hearth', 'olymp', 'woo', 'travel'].includes(p.plot?.k) && !(p.plot.k === 'travel' && p.plot.s === 'stay')) continue;
        const c = this.towns().find(c => hyp(c.x - p.x, c.z - p.z) < 24); if (!c || c.trek || this.war.hostile(c.id, p.civ) || so.danger(c)) { p.kw8 = this.t + 6; continue; } const k = this.known8(p, c.id), away = c.id !== p.civ; p.kw8 = this.t + (me ? 24 + R() * 26 : 70 + R() * 70) / (.6 + l * .3) / (away ? 1.35 : 1); if (R() > k * 1.3 + .08) continue;
        const F = this.people.filter(q => q !== p && q.civ === c.id && q.age > 13 && Math.abs(q.x - p.x) < 13 && Math.abs(q.z - p.z) < 13 && q.id !== this.me && (so.idle(q) || so.spare(q)) && !q.sick && !['fan9', 'fans8', 'attend', 'dine'].includes(q.plot?.k) && !q.deep && !q.in && !q.carry && !L.kin(p, q) && q.me.mate?.[0] !== p.id && q.me.love?.id !== p.id && q.me.bg8 !== p.id && (q.me.ties[p.id] || 0) > -.4 && !(q.fk8 > this.t)); if (!F.length) { p.kw8 = this.t + 5; continue; }
        const T = []; const add = (k, w, Q) => { if (Q.length && w > 0) T.push([k, w, Q]); }; if (bad) { add('bow', 3, F.filter(q => (q.me.gold || 0) >= 1)); add('dare', 1, F.filter(q => q.age > 17 && q.age < 50 && (is(q, 'brave') || is(q, 'proud') || is(q, 'hot-tempered')))); } else {
          add('hello', away ? 3 : 1, F); add('gift', 1.4, F); if (me) add('tale', 1.4, F); add('dare', .8, F.filter(q => q.age > 17 && q.age < 48 && (is(q, 'proud') || is(q, 'jealous') || is(q, 'brave')))); add('child', 1, F.filter(q => q.me.kids?.some(i => this.byId.get(i[0])?.age < 2))); if (l > 1) add('hair', .9, F.filter(q => (q.me.gold || 0) >= 3)); if (me && l > 1) add('pupil', .6, F.filter(q => q.age > 14 && q.age < 26));
          if (p.age >= 18 && p.age < 66 && l > 1) { const Q = F.filter(q => L.could(q, p) && (!L.taken(q) || L.roams(q)) && !is(q, 'devout') && !(q.me.due) && L.pull(q, p) > .5); add('night', (.7 + l * .4) * (so.night ? 2 : 1) * (.6 + looksOf(p) * .9), Q); if (me && !L.taken(p)) add('wed', .35 * l - .3, Q.filter(q => !L.taken(q))); }
          if (me && l > 2 && k > .5 && !p.me.mnt9 && !(p.me.gm8) && this.tame9(c) > 0) add('mount', 1.6, F); }
        let u = R() * T.reduce((a, t) => a + t[1], 0), e = T[0]; for (const t of T) { e = t; if ((u -= t[1]) <= 0) break; } if (!e) continue; const Q = e[2], q = e[0] === 'night' || e[0] === 'wed' ? Q.sort((a, b) => L.pull(b, p) - L.pull(a, p))[Math.min(Q.length - 1, R() * 3 | 0)] : pickOf(Q, R); q.fk8 = this.t + 200; if (q.plot) so.end(q); q.path = null; so.begin(q, { k: 'fan9', id: p.id, a: e[0], say: text(this, e[0], p, c, R), hero: me ? 1 : 0 });
      }
    },
    // the question for the player
    fanCard9(e) {
      const p = this.hero, o = this.byId.get(e.id); if (!p || !o || o.plot?.k !== 'fan9') return null; const L = this.lives, c = this.civ(o.civ)?.name || 'this town', w = `${o.name} is ${Math.floor(o.age)}, a ${L.craft(o).toLowerCase()} from ${c}.`, mine = p.me.mate?.[1] || p.me.love?.n;
      return { tale: [`${o.name} wants to hear your story`, `People are already gathering around. ${w}`, 'Tell it', 'Not today'], dare: [`${o.name} challenges you`, `Arm wrestling, in front of everybody. If you win, they will talk about it. If you lose, they will talk about that too. ${w}`, 'Accept', 'Walk away'], child: [`${o.name} holds out a baby`, `They want your blessing, and to give the child your name. ${w}`, 'Hold the baby', 'Politely refuse'], hair: [`${o.name} wants something of yours`, `A lock of hair, a signature, anything. They will pay for it. ${w}`, 'Give them something', 'No'], pupil: [`${o.name} wants to follow you`, `They would walk with you for a while, carry things, and learn. ${w}`, 'Let them come', 'No'], night: [`${o.name} asks you to spend the night`, `They know every story about you. ${w}${mine ? ` You are with ${mine}, and people talk.` : ''}`, 'Go with them', 'Turn them down'], wed: [`${o.name} asks you to marry them`, `You have never met before. They brought flowers. ${w}`, 'Get to know them', 'Turn them down'], mount: [`A gift from ${c}`, `They want to give you the best animal they have. ${w}`, 'Accept it', 'Refuse it'] }[e.k] || null;
    },
    fanAnswer9(id, k, yes) {
      const p = this.hero, o = this.byId.get(id), L = this.lives, R = this.rand, so = this.society; if (!p || !o) return ''; if (o.plot?.k === 'fan9') so.end(o); const f = p.me.fa || (p.me.fa = { v: 0, b: 0, l: 0, y: this.year }), up = v => { f.v = Math.round((f.v + v) * 100) / 100; this.fm8 = null; }, near = r => this.people.filter(q => q !== p && !q.deep && hyp(q.x - p.x, q.z - p.z) < r), pay = g => { p.me.gold = Math.round(((p.me.gold || 0) + g) * 10) / 10; this.fx.push({ kind: 'earn', v: g }); }; p.kw8 = this.t + 40;
      if (!yes) { L.tie(o, p, k === 'dare' ? -.05 : -.08); if (k === 'night' || k === 'wed') { L.say(o, pickOf(SAID.no, R), 5); L.feel(o, `${p.name} turned me down`, -.15); o.act = { k: 'slump', t: this.t }; } if (k === 'dare') { up(-.03); L.say(o, 'I thought so!', 4); return 'They tell everybody that you walked away.'; } return ''; }
      if (k === 'tale') { const N = near(8).filter(q => q.age > 4 && so.free(q)); for (const q of N) { q.gaze = [p.x, p.z, this.t + 8, pickOf(['listen', 'clap', 'cheer', 'laugh'], R)]; L.tie(q, p, .05); } if (p.plot?.k === 'self') p.plot.do = { say: 'Telling your story', anim: 'talk', len: 7, t: 0, n: 0, end() {} }; up(.05 + N.length * .008); const c = this.civ(o.civ); if (c && c.id !== p.civ && p.me.spr8) p.me.spr8[c.id] = Math.min(1, r3((p.me.spr8[c.id] || 0) + .12)); return `${N.length > 2 ? `${N.length} people` : 'They'} hang on every word.`; }
      if (k === 'dare') { const s = q => able(q, 0) + (q.me.w - 1) * .4 + (q.age > 55 ? -.2 : 0) + R() * .5, w = s(p) > s(o); p.act = { k: w ? 'cheer' : 'slump', t: this.t + 1 }; o.act = { k: w ? 'bow1' : 'cheer', t: this.t + 1 }; up(w ? .12 : -.1); L.tie(o, p, w ? .12 : .04); L.say(o, w ? 'All right. The stories are true.' : 'HA! Tell them who beat you!', 5); if (w) L.log(p, `Beat ${o.name} at arm wrestling in front of everybody`); else L.feel(o, `I beat ${p.name}! ME!`, .4); return w ? `You win. ${o.name} shakes your hand.` : `You lose. ${o.name} will talk about this for years.`; }
      if (k === 'child') { const b = o.me.kids.map(i => this.byId.get(i[0])).find(q => q && q.age < 2); L.tie(o, p, .25); L.feel(o, `${p.name} blessed our child`, .35); L.say(o, pickOf(SAID.ok, R), 5); up(.05); if (b && R() < .6 && b.me.sex === p.me.sex && !this.people.some(q => q !== p && q.civ === b.civ && q.name === p.name)) { const n = b.name; b.name = p.name; for (const q of this.people) for (const i of q.me.kids || []) if (i[0] === b.id) i[1] = p.name; L.log(b, `Named after ${p.name}`); return `${n} is called ${p.name} from now on.`; } return 'They cry, a little. The baby does too.'; }
      if (k === 'hair') { const g = Math.min(Math.floor(o.me.gold || 0), 3 + this.fame8(p)[0] * 2); o.me.gold -= g; pay(g); L.tie(o, p, .15); L.feel(o, `I own something of ${p.name}!`, .3); L.say(o, pickOf(SAID.ok, R), 5); return `You get ${g} gold for it.`; }
      if (k === 'pupil') { L.tie(o, p, .3); L.feel(o, `${p.name} lets me walk with them`, .4); so.begin(o, { k: 'along', id: p.id, len: 260 }); L.say(o, 'You will not regret this!', 4); return `${o.name} goes with you for a while.`; }
      if (k === 'mount') { const c = this.civ(o.civ), h = this.herd9(c); p.me.gm8 = 1; if (h.n < 1) return 'It has run away. They are very sorry.'; h.n--; this.own47(p, h.sp); up(.03); return 'It is yours. Press Get on when you stand next to it.'; }
      if (k === 'wed') { if (L.taken(p) || L.taken(o)) return 'It is too late for that.'; L.tie(o, p, .3); L.beginLove(p, o); L.stir(o, .15, .06); L.both(p, o, 'Asked for a wedding before saying hello'); L.say(o, 'I did not think I would get this far.', 5); return `You are seeing ${o.name} now.`; }
      if (k === 'night') { if (!L.could(p, o)) return ''; const taken = L.taken(p); this.far9 = 1; let y = false; try { y = so.tryst(o, p); } finally { this.far9 = 0; } if (!y) return 'There is no place to be alone around here.'; for (const q of [p, o]) if (q.plot?.k === 'tryst9') q.plot.bold9 = 1; L.tie(o, p, .15); L.say(o, pickOf(SAID.night, R), 5); if (taken) L.feel(p, 'Nobody has to know', -.05); return `You slip away with ${o.name}.`; } return '';
    },
    // in towns where the name is known, strangers see you the way your own people do
    eyes9(q, p) { const r = old.eyes.call(this, q, p); if (q.civ !== p.civ && !r[1]) { const k = this.known8(p, q.civ); if (k > .3) return [this.fame8(p)[2] ? 'fear' : 'adore', k * .4]; } return r; },
  });
  P.on_fan9 = function (p, q, c, dt) {
    const S = this.sim, o = S.byId.get(q.id), L = S.lives, R = this.R; if (!o || o.in || o.deep || o.army || o.down || o.sea || o.hid || q.t > 70 || c && this.danger(c) || S.war.hostile(p.civ, o.civ) || ['tryst9', 'date', 'hearth'].includes(o.plot?.k)) return this.end(p); const d = hyp(o.x - p.x, o.z - p.z);
    if (!q.at) { if (d > 16) return this.end(p); if (d > .62) { this.walk(p, o.x, o.z, S.gait(p) * (d > 3 ? 1.6 : 1.1), dt); if (q.lost) this.end(p); return; } q.at = q.t; p.dir = Math.atan2(o.x - p.x, o.z - p.z); this.say(p, q.say, 7); if (o.id !== S.me && this.free(o)) o.gaze = [p.x, p.z, S.t + 5, 'listen']; }
    p.mv = 0; p.dir = Math.atan2(o.x - p.x, o.z - p.z); const u = q.t - q.at; p.anim = u > 9 ? 'listen' : { hello: 'cheer', gift: 'hold', tale: 'beckon', dare: 'folded', child: 'hold', hair: 'beckon', pupil: 'bow1', night: 'bashful', wed: 'squat', mount: 'wave', bow: 'bow1' }[q.a]; if (d > 3.5) return this.end(p);
    if (!q.did && u > 1.2) { q.did = 1; if (q.hero && !['hello', 'gift', 'bow'].includes(q.a)) { S.fx.push({ kind: 'court', id: p.id, a: 'fan9', k: q.a }); q.wait = 1; return; } this.met8(p, o, q.a); } if (u > (q.wait ? 32 : 6)) this.end(p);
  };
  // famous people hear this every week. Nearly always it is a no, unless the face is unforgettable and something is there between them
  P.tempted8 = function (o, p) { const S = this.sim, L = S.lives, R = this.R, link = Math.max(L.chem(o, p), (o.me.ties[p.id] || 0) * 1.3), wow = looksOf(p) > .78 && link > .12; if (L.taken(o) && !L.roams(o)) return wow && link > .4 && R() < .06; return R() < (wow ? .45 + Math.min(.3, link * .4) : .03); };
  // what comes of it when nobody has to be asked
  P.met8 = function (p, o, a) {
    const S = this.sim, L = S.lives, R = this.R, me = o.id === S.me; const give = g => { if (g <= 0) return 0; p.me.gold = Math.round(((p.me.gold || 0) - g) * 10) / 10; o.me.gold = Math.round(((o.me.gold || 0) + g) * 10) / 10; if (me) S.fx.push({ kind: 'earn', v: g }); return g; };
    if (a === 'hello') { L.tie(p, o, .08); L.feel(p, `I met ${o.name}! In person!`, .2); if (me) S.tellYou(o, `${p.name} knows who you are.`); return; }
    if (a === 'gift') { const B = S.packOf(p) && p.me.bag, i = B ? B.findIndex(i => i.t === 'food' && !i.raw) : -1; L.tie(p, o, .08); if (i >= 0 && S.putIn) { const t = B[i], one = { ...t, n9: undefined }; delete one.n9; B.splice(i, 1); S.putIn(o, one); if (me) S.tellYou(o, `${p.name} gives you ${t.n ? t.n.toLowerCase() : 'something to eat'}.`); return; } const g = give(Math.min(3, Math.floor(p.me.gold || 0))); if (g) { if (me) S.tellYou(o, `${p.name} gives you ${g} gold.`); } else { L.feel(o, `${p.name} thanked me in the street`, .1); if (me) S.tellYou(o, `${p.name} has nothing to give, and thanks you with a hug.`); } return; }
    if (a === 'bow') { const g = give(Math.min(4, Math.floor(p.me.gold || 0))); L.feel(p, `${o.name} looked at me and I lived`, -.12); if (me) S.tellYou(o, `${p.name} pushes ${g} gold into your hand and backs away.`); return; }
    if (a === 'dare') { const w = able(o, 0) + R() * .5 > able(p, 0) + R() * .5; o.act = { k: w ? 'cheer' : 'slump', t: S.t }; p.act = { k: w ? 'slump' : 'cheer', t: S.t }; if (!w) L.feel(p, `I beat ${o.name}!`, .4); return; }
    if (a === 'hair') { give(Math.min(4, Math.floor(p.me.gold || 0))); L.feel(p, `I own something of ${o.name}!`, .25); return; } if (a === 'child') { L.feel(p, `${o.name} blessed our child`, .3); L.tie(p, o, .2); return; }
    if (a === 'night' && L.could(p, o) && !(o.plot && !this.free(o) && !this.spare(o)) && this.tempted8(o, p)) { this.end(p); S.far9 = 1; let y; try { y = this.tryst(p, o); } finally { S.far9 = 0; } if (y) for (const q of [p, o]) if (q.plot?.k === 'tryst9') q.plot.bold9 = 1; }
    else if (a === 'night') { this.say(o, pickOf(['You are sweet. No.', 'I am going home. Alone.', 'Find somebody your own size.'], R), 4); L.feel(p, `I asked ${o.name}. In front of everybody`, -.12); }
  };
  // the morning after
  P.end = function (p) { const q = p.plot, S = this.sim, o = q?.k === 'tryst9' && q.bold9 && q.lead && q.s === 'after' && q.said ? S.byId.get(q.with) : null, r = old.end.call(this, p); if (o && S.byId.has(p.id) && p.age >= 18 && o.age >= 18) S.lives.morning(p, o); return r; };
  P.arrive = function (p, q, c, to) { const r = old.arrive.call(this, p, q, c, to); p.kw8 = 0; return r; };
}
