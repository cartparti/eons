// Rules of a world, switched on and off while it runs: war, age, hunger, sickness, crime, wild beasts, revolts and disasters.
const LIFE = ['on', 'off'], BAD = new Set(['steal', 'mug', 'stalk', 'snatch', 'racket', 'brawl']), DOOM = new Set(['tremor', 'quake', 'star', 'volcano', 'slide', 'locust', 'blaze']);
export const LAWS = [['war', 'War', 'Peoples may fight each other', 'Every war ends, and none begins'], ['age', 'Old age', 'People grow old and die', 'Children grow up, but nobody grows old'], ['hunger', 'Hunger', 'People have to eat', 'Nobody goes hungry'], ['ill', 'Sickness', 'Diseases spread', 'Nobody falls ill'], ['crime', 'Crime', 'Some people steal, rob and kill', 'Nobody breaks the law'], ['beast', 'Dangerous beasts', 'Predators hunt people', 'Predators leave people alone'], ['revolt', 'Revolts', 'Angry people rise up', 'Every ruler is obeyed'], ['doom', 'Disasters', 'The earth shakes, burns and falls', 'No quakes, eruptions, falling stars or wildfires']];
export const lawOn = (S, k) => S.rules?.[k] !== 'off';
export function laws(Sim, War, Society, Fauna) {
  const S0 = Sim.prototype, W = War.prototype, P = Society.prototype, F = Fauna.prototype, old = { declare: W.declare, prepare: W.prepare, live: S0.live, second: S0.second, infect: S0.infect, stalk: F.stalk, happen: S0.happen, begin: P.begin };
  Object.assign(S0, {
    rule8(k, on) {
      this.rules = { ...this.rules, [k]: on ? 'on' : 'off' }; if (on) return; if (k === 'ill') for (const p of this.people) if (p.sick) { p.sick = 0; if (p.how === 'fever') p.how = null; }
      if (k === 'war') { for (const c of this.civs) if (!c.gone) { c.prep = null; for (const f of this.war.foes(c)) this.war.peace(c, f); } } if (k === 'revolt') for (const c of this.civs) c.revolt = null; if (k === 'hunger') for (const p of this.people) p.me.full = Math.max(p.me.full ?? 0, .8);
      if (k === 'crime') for (const p of this.people) if (BAD.has(p.plot?.k)) this.society.end(p); if (k === 'beast') for (const a of this.fauna.list) a.man = 0;
    },
    live(p, dt) { const a = p.age; if (!lawOn(this, 'age') && a > 21) { if (p.life < a + 3) p.life = a + 3; const r = old.live.call(this, p, dt); p.age = a; return r; } return old.live.call(this, p, dt); },
    second() { old.second.call(this); if (!lawOn(this, 'hunger')) this.later(() => { for (const p of this.people) if ((p.me.full ?? 1) < .6) p.me.full = .75; }); if (!lawOn(this, 'revolt')) for (const c of this.civs) { c.revolt = null; if (c.heat > .3) c.heat = .3; } if (!lawOn(this, 'war')) for (const c of this.civs) c.prep = null; },
    infect(p, k, how) { return lawOn(this, 'ill') ? old.infect.call(this, p, k, how) : false; },
    happen(k) { return DOOM.has(k) && !lawOn(this, 'doom') || k === 'rogue' && !lawOn(this, 'beast') || k === 'gang' && !lawOn(this, 'crime') ? false : old.happen.call(this, k); },
  });
  W.declare = function (...a) { return lawOn(this.sim, 'war') ? old.declare.apply(this, a) : null; };
  if (old.prepare) W.prepare = function (...a) { return lawOn(this.sim, 'war') ? old.prepare.apply(this, a) : null; };
  F.stalk = function (a, dt) { if (!lawOn(this.sim, 'beast')) { a.man = 0; a.shy = this.sim.t + 40; return false; } return old.stalk.call(this, a, dt); };
  P.begin = function (p, plot) { old.begin.call(this, p, plot); if (BAD.has(plot.k) && !lawOn(this.sim, 'crime')) { const q = p.plot; this.sim.later(() => { if (p.plot === q) this.end(p); }); } };
}
export function lawPage(X) {
  const S = X.sim, { el } = X; const box = el('div', 'laws8'); for (const [k, t, a, b] of LAWS) { const l = el('label'), i = el('input'), d = el('span'), s = el('small', '', lawOn(S, k) ? a : b); i.type = 'checkbox'; i.setAttribute('role', 'switch'); i.checked = lawOn(S, k); i.onchange = () => { X.play.tap(); S.rule8(k, i.checked); s.textContent = i.checked ? a : b; }; d.append(el('b', '', t), s); l.append(d, i); box.append(l); }
  return [el('p', 'count', 'Rules for this world only. You can change them at any time.'), box];
}
