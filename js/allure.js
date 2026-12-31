// Looks between people. Beautiful people find each other in any crowd, plain people look at everybody, and a face that everybody
// turns around for is picky about who it looks back at. Also: what stands between you and a yes, said plainly.
import { YEAR } from './config.js';
import { is } from './lives.js';
import { looksOf } from './heart.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
const FINE = .62, PLAIN = .4, OOH = { both: ['Oh. Who is THAT?', 'Do not look now. No, look. Now.', 'We should know each other, you and I.', 'I did not know this town had a view.', 'They looked. They looked back!'], up: ['Out of my league. By about nine leagues.', 'If they say hello, I will fall over.', 'Even their shoes are beautiful.', 'One smile. That would do me a year.', 'I would carry their water. Forever.'] };
export function allure(Sim, Society, Lives) {
  const S0 = Sim.prototype, L0 = Lives.prototype, old = { pull: L0.pull, second: S0.second, speak: S0.speak };
  Object.assign(L0, {
    // what the two faces do to each other, on top of everything else
    spark47(p, q) {
      const a = looksOf(p), b = looksOf(q); let v = 0; if (a > FINE && b > FINE) v += .07 + .17 * Math.sqrt((a - FINE) * (b - FINE)) / (1 - FINE); else if (a > FINE && b < PLAIN) v -= (.05 + .13 * (PLAIN - b) / PLAIN) * (is(p, 'kind') || is(p, 'humble') || p.me.love?.id === q.id ? .35 : 1);
      if (a < PLAIN) v += .05 + .13 * (PLAIN - a) / PLAIN; return v;
    },
    pull(p, q) { return p.age >= 18 && q.age >= 18 ? clamp(old.pull.call(this, p, q) + this.spark47(p, q)) : old.pull.call(this, p, q); },
    // what you have built up with somebody counts when you ask: with a full heart hardly anyone says no
    warm47(o, p) { return Math.max(0, (o.me.ties[p.id] || 0) - .3) * .78; },
    // how far past a yes they are. Below nothing: not yet
    sure47(o, p, a) { const l = o.me.love; if (l?.id !== p.id) return -1; if (a === 'mine') return Math.min(l.pas - .3, l.pas * .8 + l.tru - .56, l.d - 1); const need = is(o, 'doubting') ? .62 : is(o, 'romantic') ? .48 : .54; return Math.min(l.pas - .32, l.tru - .34, l.pas + l.tru - need * 2 + .22, l.s - 2); },
  });
  Object.assign(S0, {
    // one line for the player: where they stand, and what is missing
    hint9(p, o) {
      const L = this.lives, l = p.me.love?.id === o.id ? p.me.love : null, k = o.me.love?.id === p.id ? o.me.love : null, v = o.me.ties[p.id] || 0, days = t => { const n = Math.max(1, Math.ceil((t - this.t) / 150)); return n > 1 ? `${n} days` : 'a day'; }; if (!L.could(p, o)) return '';
      if (!l) {
        if (L.taken(p)) return ''; if (L.taken(o)) return `${o.name} is with ${o.me.mate?.[1] || o.me.love?.n || 'someone else'}.`; if (p.me.no?.[o.id] > this.t && v < .85) return `They said no. Ask again in ${days(p.me.no[o.id])}, or sooner if you grow very close.`;
        if (o.me.sore > this.t && !(L.pull(o, p) > .85) && L.warm47(o, p) < .37) return `${o.name} is still heartbroken. Be a good friend first.`; const m = L.pull(o, p) + L.warm47(o, p) - .68 + (is(o, 'romantic') ? .05 : 0) - (is(o, 'timid') || is(o, 'proud') ? .04 : 0); return m >= 0 ? 'They are waiting for you to ask them out.' : m > -.13 ? 'They would probably say yes if you asked them out.' : m > -.26 ? 'They might say yes if you asked them out.' : 'They do not see you that way yet. Spend time together.';
      }
      if (!k) return ''; if (k.cross) return 'Say sorry first.'; if (l.s === 1) { if (k.pas > .3 && k.tru > .26 || L.sure47(o, p, 'mine') >= 0) return 'They are ready. Ask to be together.'; return k.d < 1 ? 'Go on a first date together.' : k.pas <= .3 ? 'Not in love enough yet. Hold hands, flirt, go on dates.' : 'They need to trust you more. Dates and kindness help.'; }
      if (l.s === 2) { const need = is(o, 'doubting') ? .62 : is(o, 'romantic') ? .48 : .54; if (l.wait > this.t) return `They said no to marriage. Ask again in ${days(l.wait)}.`; if (k.tru > need - .04 && k.pas > .32 || L.sure47(o, p, 'propose') >= 0) return 'They would marry you. Ask them.'; return k.pas <= .32 ? 'Love has to grow before you ask to marry.' : 'They need to trust you more before a wedding. Dates and kindness help.'; }
      return l.s === 3 ? 'You are engaged. Hold the wedding whenever you like.' : '';
    },
    // the small things of every day build trust too, not only the evenings out
    speak(p, o, k) {
      const mine = p.id === this.me, v0 = o.me.ties?.[p.id] || 0, r = old.speak.call(this, p, o, k); if (mine && o.me.love?.id === p.id && !/^(mine|propose|marry|altar|kind|gift|date|part)/.test(k)) { const d = (o.me.ties[p.id] || 0) - v0, T = p.spoke || (p.spoke = {}), key = o.id + 'tr9'; if (d >= 0 && /^(chat|joke|praise|ask|hug|comfort|dance|shake|tell|toast|tone)/.test(k) && !(T[key] > this.t - 9)) { T[key] = this.t; this.lives.stir(o, .008, .016); } } return r;
    },
    second() { old.second.call(this); this.later(() => this.glance47()); },
    // eyes that meet across the street
    glance47() {
      const F = this.people, R = this.rand, L = this.lives, so = this.society; if (F.length < 2 || so.night) return; const out = p => p && p.age >= 18 && p.age < 60 && !p.in && !p.deep && !p.army && !p.mission && !p.sea && !p.down && !p.hid && !p.sick; for (let n = Math.ceil(F.length / 18); n--;) {
        const p = pickOf(F, R); if (!out(p) || p.id === this.me || p.gl47 > this.t || !so.idle(p)) continue; const a = looksOf(p), fine = a > FINE, plain = a < PLAIN; if (R() > (fine ? .8 : plain ? .55 : .25)) continue; let b = null, bv = 0; for (const q of F) { if (Math.abs(q.x - p.x) > 7 || Math.abs(q.z - p.z) > 7 || !out(q) || !L.could(p, q)) continue; const e = looksOf(q), v = (fine ? e > FINE ? 1 + e : 0 : plain ? .6 + e : e > FINE ? e : 0) * (.6 + R() * .6); if (v > bv) { bv = v; b = q; } } if (!b || this.war.hostile(p.civ, b.civ)) continue;
        p.gl47 = this.t + 40 + R() * 50; const both = fine && looksOf(b) > FINE, free = !L.taken(p) && !L.taken(b), me = b.id === this.me; p.gaze = [b.x, b.z, this.t + 3.2, both ? 'wave' : 'bashful']; L.tie(p, b, both ? .05 : .025); if (both && !me && so.idle(b) && !(b.gl47 > this.t)) { b.gl47 = this.t + 40; b.gaze = [p.x, p.z, this.t + 3.2, 'wave']; L.tie(b, p, .05); }
        if (R() < .3) L.say(p, pickOf(both ? OOH.both : OOH.up, R), 4); if (free && !p.me.crush && !(p.me.sore > this.t) && !(p.me.no?.[b.id] > this.t) && p.civ === b.civ && L.pull(p, b) > .6 && R() < (both ? .5 : .2)) { p.me.crush = [b.id, b.name, this.year]; p.me.sinceC = Math.round(this.t); L.feel(p, both ? `${b.name} and I looked at each other for too long` : `I keep looking at ${b.name}`, .08); }
        if (me && !(this.glT47 > this.t)) { this.glT47 = this.t + 130; this.tellYou(b, both ? `${p.name} looks at you, and does not look away.` : `${p.name} is staring at you.`); }
      }
    },
  });
}
