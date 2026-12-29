// Temptation. Nobody decides once and for all to be faithful or not. Somebody flirts, it is noticed, it is thought about at night, and then it depends:
// on who they are, on how things are at home, on the wine, and on how well the other one knows what to say.
import { YEAR } from './config.js';
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), pickOf = (l, r) => l[r() * l.length | 0], clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, r2 = v => Math.round(v * 100) / 100;
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const OPEN = ['You look like someone who is not told often enough how good they look.', 'I was hoping you would walk past.', 'Tell me to go away and I will.', 'Your eyes. I lost my whole sentence.', 'Does anyone at home laugh at your jokes? I would.', 'I took the long way round, just to pass you.', 'You should be danced with more often.', 'If I had met you first...', 'I remember what you wore last market day. Is that bad?'],
  FIRM = ['Someone is waiting for me at home.', 'Do not. I mean it.', 'I am spoken for, and I am glad of it.', 'Go and say that to somebody who needs it.', 'My other half throws things. Walk on.', 'That is kind. And that is where it stops.'],
  NO = ['I do not see you like that.', 'No. Sorry. No.', 'Ha! Good one. ...Oh. You meant it.', 'You belong to someone. So go home.'],
  BLUSH = ['You should not say that. ...Say it again?', 'Stop it. People will see me blush.', 'Nobody has said that to me in years.', 'You are trouble. I ought to go.', 'I should not be smiling like this.'],
  MORE = ['I thought about what you said. All night.', 'I told myself I would not come this way today.', 'We are only talking. Are we not only talking?', 'You make it very hard to go home.'],
  FALL = ['Not here. After dark, by the old tree.', 'I am tired of being sensible.', 'Nobody can know. Nobody.', 'I tried not to. I really did try.'], LEAVE = ['It has been over at home for a long time. I am done pretending.', 'I want to start again. With you.'],
  TURN = ['No. I nearly did something stupid. Goodbye.', 'I looked at my door this morning and I knew. No.', 'I love somebody. I forgot it for a moment. Not again.'], SEEN = ['And what was THAT?', 'I saw how you looked at each other.', 'Having a nice chat, are we?', 'Shall I leave you two alone?'], OWN = ['I have to tell you something. Please sit down.', 'It was wrong, and it is finished. I need you to hear it from me.'];
export function tempting(Sim, Society, Lives) {
  const S0 = Sim.prototype, L0 = Lives.prototype, old = { single: L0.single, straying: L0.straying, speak: S0.speak, verdict: L0.verdict };
  Object.assign(L0, {
    // what they are like, before anything has happened. 0 is a rock
    nature9(p) { const t = (n, v) => is(p, n) ? v : 0; return clamp(.14 + hash(p.id * 5.3) * .5 + t('loyal', -.34) + t('devout', -.2) + t('kind', -.05) + t('calm', -.05) + t('humble', -.06) + t('romantic', .1) + t('proud', .1) + t('dreamy', .1) + t('greedy', .06) + t('cruel', .12) + t('gloomy', .05) + t('curious', .06) + (.6 - (p.me.mo ?? .6)) * .3, 0, 1); },
    home9(p) { const l = p.me.love, w = p.me.mate?.[0] ?? l?.id; return l ? (l.pas + l.tru) / 2 : clamp(p.me.ties[w] ?? .5); },
    // and how easily they would be swayed today
    frail(p) {
      const S = this.sim, m = p.me, l = m.love, w = S.byId.get(m.mate?.[0] ?? l?.id); if (!w) return 1; const far = w.army || w.mission || w.civ !== p.civ;
      return clamp(this.nature9(p) + (.5 - this.home9(p)) * .7 - (this.young(p) ? .07 : 0) + (l?.cross && S.t - l.cross < YEAR * .4 ? .12 : 0) + (far ? .1 : 0) + Math.min(1, p.drunk || 0) * .22 + (m.mood < -.2 ? .07 : 0), 0, 1);
    },
    roams(p) { return !this.taken(p) || this.frail(p) > .5; },
    lure(p, o) { const u = p.me.lure; return u && u[0] === o.id ? Math.max(0, u[1] - (this.sim.t - u[2]) / YEAR * .22) : 0; },
    // o has said something nice to p. How much of it sticks
    charm(p, o, k = 1) {
      const f = this.frail(p), a = this.pull(p, o); if (f < .1 || a < .4 || p.me.firm > this.sim.t) return -1; const u = p.me.lure, v = this.lure(p, o); if (u && u[0] !== o.id && this.lure(p, { id: u[0] }) > v + .3) return 0;
      const n = v + k * .36 * (a + .35) * (.25 + f * 1.5); p.me.lure = [o.id, r2(n), Math.round(this.sim.t)]; if (n > .5 && v <= .5) this.feel(p, `I should not be thinking about ${o.name} this much`, .05); return n;
    },
    // the moment itself. Returns 'fall', 'leave' or 'turn'
    choose9(p, o) {
      const S = this.sim, R = this.R, f = this.frail(p), w = S.byId.get(p.me.mate?.[0] ?? p.me.love?.id);
      if (R() > f + .3) { p.me.lure = null; p.me.firm = Math.round(S.t + YEAR * (1 + R())); this.tie(p, o, -.12); this.feel(p, `I nearly did something foolish. I went home to ${w?.name || 'my own'}`, .1); if (w) this.stir(p, .06, .05); return 'turn'; }
      p.me.lure = null; if (w && this.home9(p) < .3 && !this.taken(o) && R() < (this.young(p) ? .3 : .55)) { this.partWays(p, w, `${o.name} came along`, w); this.tie(w, o, -.8); p.me.sore = 0; this.beginLove(p, o); this.both(p, o, 'Left everything to be together'); S.jot?.(`${p.name} of ${S.civ(p.civ)?.name} leaves ${w.name} for ${o.name}.`, p.civ, p); return 'leave'; }
      this.affair9(p, o); return 'fall';
    },
    affair9(p, o) { for (const [a, b] of [[p, o], [o, p]]) { const x = a.me.lover && this.sim.byId.get(a.me.lover[0]); if (x && x !== b) x.me.lover = null; a.me.lover = [b.id, b.name]; this.tie(a, b, .25); const B = a.me.b = a.me.b || {}, e = B[b.id]; B[b.id] = [b.name, e?.[1] ?? this.sim.year, 'Nobody knows', 'lover']; this.feel(a, `${b.name}. I know it is wrong, and I do not care`, .25); } },
    // somebody's own partner is standing right there
    seen9(p, o) {
      const S = this.sim; for (const [a, b] of [[p, o], [o, p]]) { const w = S.byId.get(a.me.mate?.[0] ?? a.me.love?.id); if (!w || w === b || w.deep || w.army || hyp(w.x - a.x, w.z - a.z) > 5 || this.R() > (is(w, 'jealous') ? .9 : .5)) continue; const j = is(w, 'jealous') || is(w, 'hot-tempered') ? 1.8 : is(w, 'calm') ? .5 : 1; this.tie(w, a, -.08 * j); this.tie(w, b, -.18 * j); this.stir(w, 0, -.05 * j); this.feel(w, `I saw ${a.name} with ${b.name}`, -.14 * j); if (w.id !== S.me) { this.say(w, pickOf(SEEN, this.R), 5); this.show?.(w, 'angry', 14); if (j > 1 && a.id !== S.me && this.R() < .4) S.society.quarrel?.(w, a); } else S.tellYou?.(w, `${b.name} is flirting with ${a.name}, right in front of you.`); }
    },
    // would they say it out loud to somebody who is taken, or while taken themselves
    bold9(p) { const t = (n, v) => is(p, n) ? v : 0; return clamp(.2 + hash(p.id * 8.9) * .5 + t('brave', .12) + t('proud', .1) + t('cruel', .14) + t('romantic', .1) + t('greedy', .06) + t('kind', -.12) + t('loyal', -.16) + t('devout', -.16) + t('humble', -.1) + t('timid', -.2) + Math.min(1, p.drunk || 0) * .25, 0, 1); },
    flirt9(p, o) {
      const S = this.sim, R = this.R, T = this.taken(o), v = this.lure(o, p), firm = T && (this.frail(o) < .1 || o.me.firm > S.t), cold = this.pull(o, p) + R() * .16 < .56 || !T && this.taken(p) && R() > this.nature9(o) + .3, ok = !firm && !cold;
      return S.scene9(p, o, ok ? 'flirt' : 'flirtNo', [pickOf(OPEN, R), pickOf(firm ? FIRM : cold ? NO : v > .5 ? MORE : BLUSH, R)], () => {
        if (!S.byId.has(p.id) || !S.byId.has(o.id)) return; this.seen9(p, o); if (!ok) { const m = p.me; this.tie(o, p, -.06); this.tie(p, o, -.12); m.lure = null; if (m.crush?.[0] === o.id) m.crush = null; m.no = m.no || {}; m.no[o.id] = Math.round(S.t + YEAR * 2); this.feel(p, `${o.name} was not having it`, -.12); return; }
        this.tie(o, p, .08); this.tie(p, o, .08); if (this.taken(p)) this.charm(p, o, .8); const n = T ? this.charm(o, p) : 1; if (!T && !this.taken(p)) return; const mine = this.taken(p) ? this.lure(p, o) : 1; if (n < 1 || mine < 1) return;
        for (const [a, b] of [[p, o], [o, p]]) if (this.taken(a) && a.me.love?.id !== b.id) { const r = this.choose9(a, b); this.say(a, pickOf(r === 'turn' ? TURN : r === 'leave' ? LEAVE : FALL, R), 6); if (r === 'turn') { b.me.lure = null; if (b.me.lover?.[0] === a.id) { b.me.lover = null; a.me.lover = null; } return; } if (r === 'fall' && !this.taken(b)) return; }
      });
    },
    single(p) {
      const S = this.sim, m = p.me, q = m.crush && S.byId.get(m.crush[0]); if (q && this.taken(q) && q.civ === p.civ && this.could(p, q) && !(m.no?.[q.id] > S.t)) { if (p.id === S.me || p.army || q.army || m.f9 > S.t) return; if (this.R() < this.bold9(p) * .8 && hyp(p.x - q.x, p.z - q.z) < 12) { m.f9 = Math.round(S.t + 24 + this.R() * 50); if (q.id !== S.me) this.flirt9(p, q); return; } if (this.R() > .12) return; } return old.single.call(this, p);
    },
    straying(p) {
      const S = this.sim, R = this.R, m = p.me; if (p.id === S.me && !S.auto) return; if (m.lover) {
        const o = S.byId.get(m.lover[0]), w = m.mate && S.byId.get(m.mate[0]), f = this.frail(p); if (o && w && o.civ === p.civ) {
          if (R() < .02 * (1 - f)) { m.lover = null; o.me.lover = null; this.tie(o, p, -.4); this.feel(o, `${p.name} ended it`, -.25); this.feel(p, `I ended it with ${o.name}. I could not look ${w.name} in the eye`, -.1); m.firm = Math.round(S.t + YEAR * 2); if (R() < (is(p, 'loyal') || is(p, 'kind') || is(p, 'devout') ? .6 : .2)) { this.say(p, pickOf(OWN, R), 6); this.log(p, `Told ${w.name} about ${o.name}`); this.log(w, `${p.name} told them about ${o.name}`); this.tie(w, p, -.6); this.tie(w, o, -.9); if ((m.ties[w.id] || 0) + (w.me.ties[p.id] || 0) + (is(w, 'kind') ? .4 : 0) - (is(w, 'proud') ? .4 : 0) + R() * .8 > .5) { this.stir(w, -.12, -.25); this.feel(w, `${p.name} told me the truth. I do not know if I can forgive it. I will try`, -.3); this.both(p, w, 'Stayed, after everything'); } else if (w.id !== S.me) this.partWays(p, w, `${o.name}`, p); } return; }
          if (R() < .02 * (1 - this.home9(p)) && !this.taken(o) && this.pull(p, o) > .66 && this.home9(p) < .4) { m.lover = null; o.me.lover = null; this.partWays(p, w, `${o.name}`, w); this.tie(w, o, -1); p.me.sore = 0; this.beginLove(p, o); this.say(p, pickOf(LEAVE, R), 6); S.jot?.(`${p.name} of ${S.civ(p.civ)?.name} leaves ${w.name} for ${o.name}.`, p.civ, p); return; }
          if (S.society.night && R() < .1 && p.id !== S.me && o.id !== S.me && S.society.idle(p) && S.society.idle(o) && hyp(p.x - o.x, p.z - o.z) < 20) { S.society.woo(p, o, 'night'); return; }
        } return old.straying.call(this, p);
      }
      if (this.taken(p) && !p.army && !(m.f9 > S.t) && !(m.firm > S.t) && R() < this.frail(p) * this.bold9(p) * .16) { const u = m.lure && S.byId.get(m.lure[0]), near = o => this.could(p, o) && o.civ === p.civ && o.id !== m.mate?.[0] && o.id !== m.love?.id && !o.army && !(m.no?.[o.id] > S.t) && hyp(o.x - p.x, o.z - p.z) < 10; let b = u && near(u) ? u : null, bv = .62; if (!b) for (const o of S.people) if (near(o)) { const v = this.pull(p, o); if (v > bv) { bv = v; b = o; } } if (b && b.id !== S.me) { m.f9 = Math.round(S.t + 30 + R() * 60); this.flirt9(p, b); return; } }
      return old.straying.call(this, p);
    },
    verdict(p, o, a) {
      if (a !== 'night' || !this.taken(o) || o.me.love?.id === p.id || o.me.mate?.[0] === p.id) return old.verdict.call(this, p, o, a); const R = this.R, f = this.frail(o), v = this.lure(o, p), y = o.me.lover?.[0] === p.id ? R() < .75 : !(o.me.firm > this.sim.t) && f > .1 && this.pull(o, p) * .5 + f * .55 + Math.min(1, v) * .35 + R() * .2 > .85;
      this.say(o, y ? pickOf(FALL, R) : pickOf(f < .3 ? FIRM : ['Do not ask me that. I might say yes.', 'No. ...No. Go home.', 'Not tonight. Do not look at me like that.'], R), 6); if (y) { if (o.me.lover?.[0] !== p.id) this.affair9(o, p); } else this.tie(o, p, f < .3 ? -.12 : -.02); return y;
    },
    // in a word, for the page about them
    heart9(p) { const n = this.nature9(p); return n < .14 ? 'Steady as a rock' : n < .3 ? 'Hard to tempt' : n < .48 ? 'Only human' : n < .64 ? 'Easily charmed' : 'Follows their heart'; },
  });
  // the player says something nice to someone who is taken
  S0.speak = function (p, o, k) {
    const L = this.lives; if (k !== 'flirt' && k !== 'admire' || !L.could(p, o) || !L.taken(o) || o.me.love?.id === p.id || o.me.mate?.[0] === p.id) return old.speak.call(this, p, o, k);
    const R = this.rand, T = p.spoke = p.spoke || {}, hot = T[o.id + 'f9'] > this.t - 14, me = p.id === this.me, you = pickOf(OPEN, R); if (me) this.faceUp?.(p, o); const tell = (t, ok = 1) => { L.say(o, t, 6); o.dir = Math.atan2(p.x - o.x, p.z - o.z); if (me && this.duo) this.playBeat(ok ? 'flirt' : 'flirtNo', t, you); return t; }; if (hot) return tell('You said that already. Slowly.', 0); T[o.id + 'f9'] = this.t; L.seen9(p, o);
    if (o.me.lover?.[0] === p.id) { L.tie(o, p, .06); return tell(pickOf(['Careful. Someone will notice.', 'I counted the hours.', 'Tonight?'], R)); } const n = L.charm(o, p, k === 'flirt' ? 1 : .5); if (n < 0) { const no = L.pull(o, p) < .4; L.tie(o, p, -.08); return tell(pickOf(no ? NO.slice(0, 3) : FIRM, R), 0); }
    L.tie(o, p, .1); L.tie(p, o, .06); if (n < 1) return tell(pickOf(n > .5 ? MORE : BLUSH, R)); const r = L.choose9(o, p); if (r === 'leave') this.tellYou?.(p, `${o.name} left their partner for you.`); else if (r === 'fall') this.tellYou?.(p, `${o.name} has fallen for you. Nobody else knows.`); return tell(pickOf(r === 'turn' ? TURN : r === 'leave' ? LEAVE : FALL, R), r !== 'turn');
  };
}
