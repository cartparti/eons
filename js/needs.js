// ---- the person you play gets hungry, and what bleeds has to be bound
import { YEAR, MEAL } from './config.js';
import { is } from './lives.js';
const OPEN = new Set(['cut', 'stab', 'shot', 'blast', 'bite', 'claw', 'gore', 'off', 'burn', 'fall']), EMPTY = 560, BELLY = 300, SLEEPY = new Set(['hearth', 'date', 'cell', 'bed', 'birth', 'wedding', 'funeral', 'voyage', 'self', 'held', 'chained', 'labour']), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export function needs(Sim) {
  const S0 = Sim.prototype, old = { live: S0.live, embody: S0.embody, eatIt: S0.eatIt, around: S0.around, deed: S0.deed, recipes: S0.recipes };
  Object.assign(S0, {
    // the wounds nobody has seen to yet
    openWounds(p) { return (p.me.wnd || []).filter(w => !w[7] && w[2] > .1 && OPEN.has(w[1]) && this.t - w[6] < YEAR); },
    needsBinding(w) { return !w[7] && w[2] > .1 && OPEN.has(w[1]) && this.t - w[6] < YEAR; },
    // one wound at a time, with whatever cloth is at hand
    patchOne(p, w) { if (!this.needsBinding(w)) return 'That wound is already seen to.'; if (this.openWounds(p).length < 2) return this.patch(p); return this.busy7(p, `Binding your ${w[0]}`, 'pat', 3, () => { w[7] = 1; p.gore = Math.max(0, (p.gore || 0) * .6); p.hp = Math.min(1, p.hp + .05); this.tellYou?.(p, `Your ${w[0]} is bound. ${this.openWounds(p).length === 1 ? 'One wound' : this.openWounds(p).length + ' wounds'} left.`); }); },
    hunger9(p) { return p.me.full ?? .8; },
    // every second, for everybody of one people: bellies empty one by one, and whoever is hungry looks for a meal of their own.
    // Out of their own bag first, then from what the town has. When there is little, not everyone gets a share
    mealtime(c, F) {
      const R = this.rand, L = this.lives, dear = BELLY / MEAL * this.crowd[5] * (c.eat || 1), scarce = c.food < F.length * .3, r = v => Math.round(v * 1000) / 1000; let starving = 0;
      const plate = (p, up) => { const m = p.me, n = Math.min(up - m.full, Math.max(0, c.food) / dear); if (n < .02) return false; c.food -= n * dear; m.full = r(m.full + n); return true; };
      for (const p of F) {
        const m = p.me; if (p.id === this.me && !this.auto) { if (!m.full) starving++; continue; } if (m.full === undefined) m.full = .45 + (p.id * 37 % 50) / 100; if (m.ate > (m.ate9 || 0)) { m.ate9 = m.ate; plate(p, .97); } const was = m.full; m.full = r(Math.max(0, was - (p.job === 'idle' || p.job === 'home' ? .85 : 1.05) / BELLY));
        const army = p.army && this.war.army(p.army), kit = army?.kit; if (kit) { if (kit.food > 0) m.full = r(Math.min(.9, m.full + .02)); } else if (m.full < .34 + p.id % 5 * .06) {
          const bag = m.bag?.find(i => i.t === 'food'), far = Math.abs(p.x - c.x) + Math.abs(p.z - c.z) > 40; let got = false, own = false;
          if (bag && R() < .3) { bag.c > 1 ? bag.c-- : m.bag.splice(m.bag.indexOf(bag), 1); m.full = r(Math.min(1, m.full + .5)); got = own = true; }
          else if (c.food > 0 && R() < (far ? .1 : .22)) { // whose turn is it? The ruler and small children first, those with nothing last
            const turn = !scarce ? m.street ? (m.gold || 0) >= .3 ? 1 : is(p, 'kind') ? .5 : .28 : 1 : c.gov?.id === p.id || p.age < 6 ? 1 : m.street ? .1 : (m.gold || 0) > 6 ? .8 : .45; if (R() < turn) { got = plate(p, scarce ? .4 : far ? .7 : .95); if (got && m.street && (m.gold || 0) >= .3) m.gold -= .3; } }
          if (!got && was < .2 && p.age > 7 && R() < .012) { m.full = r(m.full + .22); got = own = true; } // roots, berries, whatever grows
          if (!got && m.full < .12 && R() < .03) { const o = F[R() * F.length | 0]; if (o !== p && o.me.full > .55 && Math.abs(o.x - p.x) + Math.abs(o.z - p.z) < 14 && (is(o, 'kind') || (o.me.ties?.[p.id] || 0) > .25 || p.age < 10)) { o.me.full = r(o.me.full - .22); m.full = r(m.full + .22); got = true; L.tie(p, o, .18); L.feel(p, `${o.name} shared a meal with me when I had nothing`, .2); L.feel(o, `I gave ${p.name} half of my food`, .08); } }
          if (got && !p.plot && !p.path?.length && !p.down && !p.army && p.age > 3 && !p.deep && !p.sea && ['idle', 'home', 'visit', 'talk'].includes(p.job)) p.act = { k: 'munch', t: this.t };
          if (was >= .12 && m.full < .12) L.feel(p, p.age < 14 ? 'My belly hurts. Is there any food?' : c.food < 1 ? 'There is nothing left to eat' : 'Others eat. I go without', -.2);
        }
        if (m.full < .12) starving++;
      }
      c.starved = starving;
    },
    embody(p) { const r = old.embody.call(this, p); if (p) { const m = p.me; if (m.full === undefined || !(this.t - m.fullT < 40)) m.full = Math.max(m.full ?? 0, .8); m.fullT = Math.round(this.t); } return r; },
    live(p, dt) {
      let hurt = 0; if (p.id === this.me && !p.dead) {
        const m = p.me, c = this.civ(p.civ), was = m.full ?? .8, own = p.plot?.k === 'self' && p.plot.do; m.fullT = Math.round(this.t); let f = was - dt / EMPTY * (Math.abs(this.inp?.x || 0) + Math.abs(this.inp?.z || 0) > .1 ? 1.15 : .9);
        if (p.anim === 'eat' && !own?.food) f += dt * .11; if (this.auto) f = m.full ?? .8; else if ((p.age < 12 || p.army || p.down) && f < .5 && c?.food > 1) { f = .75; c.food -= .5; } m.full = clamp(f, 0, 1);
        if (was >= .3 && m.full < .3) this.tellYou?.(p, 'You are getting hungry. Eat something.'); if (was > 0 && !m.full) this.tellYou?.(p, 'You are starving. Find food soon.');
        if (!m.full && !p.down) { hurt = 1; p.hp -= dt * .004; if (p.hp <= 0) p.how = 'hunger'; } if (m.wnd?.length && !p.down) { let b = 0; for (const w of m.wnd) if (!w[7] && w[2] > .2 && w[1] !== 'burn' && w[1] !== 'fall' && OPEN.has(w[1]) && this.t - w[6] < 80) b += w[2]; if (b) hurt = 1; if (b && p.hp > .06) p.hp = Math.max(.05, p.hp - dt * .0022 * Math.min(2, b)); }
      }
      p.hurt9 = hurt; const h = p.hp, r = old.live.call(this, p, dt); if (hurt && p.hp > h && p.hp < h + .02) p.hp = h; return r; // nobody heals on an empty stomach, or with an open wound
    },
    eatIt(p, i) {
      const had = (p.me.bag || []).includes(i) ? i.c || 1 : 0, gone = () => had > ((p.me.bag || []).includes(i) ? i.c || 1 : 0), feed = () => { p.me.full = clamp(this.hunger9(p) + .18 + (i.heal || .2) * 1.1, 0, 1); };
      if (i.t === 'med') { const r = old.eatIt.call(this, p, i), D = !r && p.plot?.k === 'self' && p.plot.do; if (gone()) this.bound(p); else if (D) { const e = D.end; D.end = () => { e(); this.bound(p); }; } return r; }
      const r = old.eatIt.call(this, p, i), D = !r && p.plot?.k === 'self' && p.plot.do; if (gone()) { feed(); p.act = { k: 'munch', t: this.t }; } else if (D) { D.food = 1; const e = D.end; D.end = () => { const n = (p.me.bag || []).includes(i); e(); if (n) feed(); }; } return r;
    },
    bound(p) { for (const w of p.me.wnd || []) w[7] = 1; p.gore = 0; },
    // herbs and clean bandages if you have them, a strip torn from your shirt if you do not
    patch(p) { const med = (p.me.bag || []).find(i => i.t === 'med'); if (!this.openWounds(p).length) return med && p.hp < .95 ? this.eatIt(p, med) : 'You have no open wounds.'; if (med) return this.eatIt(p, med); return this.busy7(p, 'Binding your wounds with cloth', 'pat', 5, () => { this.bound(p); p.hp = Math.min(1, p.hp + .12); this.tellYou?.(p, 'The bleeding stops. Herbs or bandages would heal you better.'); }); },
    around(p) { const o = old.around.call(this, p); if (p.deep) return o; const n = this.openWounds(p).length, c = this.civ(p.civ); if (n) o.push([5, 'patch', 'Patch your wounds', null]); if (c && !c.gone && this.hunger9(p) < .85 && c.food > 1) { const b = this.builds.find(b => b.civ === c.id && b.kind === 'center' && Math.hypot(b.x - p.x, b.z - p.z) < 2.2); if (b) o.push([1.1, 'meal', 'Eat from the town’s food', b]); } return o.sort((a, b) => a[0] - b[0]); },
    deed(p, k, v) { if (k === 'patch') return this.patch(p); if (k === 'meal') return this.busy7(p, 'Eating with the town', 'eat', 5, () => { const c = this.civ(p.civ); if (c) c.food = Math.max(0, c.food - 1); p.me.ate = Math.round(this.t); p.me.full = clamp(this.hunger9(p) + .4, 0, 1); p.hp = Math.min(1, p.hp + .08); }); return old.deed.call(this, p, k, v); },
    recipes(p) { const L = old.recipes.call(this, p); L.push({ n: 'Bandages', need: { Leather: 1 }, out: () => ({ t: 'med', n: 'Bandages', v: 3 }), anim: 'weave', len: 5 }); return L; },
  });
}
