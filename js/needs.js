// ---- the person you play gets hungry, and what bleeds has to be bound
import { YEAR } from './config.js';
const OPEN = new Set(['cut', 'stab', 'shot', 'blast', 'bite', 'claw', 'gore', 'off', 'burn', 'fall']), EMPTY = 560, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export function needs(Sim) {
  const S0 = Sim.prototype, old = { live: S0.live, embody: S0.embody, eatIt: S0.eatIt, around: S0.around, deed: S0.deed, recipes: S0.recipes };
  Object.assign(S0, {
    // the wounds nobody has seen to yet
    openWounds(p) { return (p.me.wnd || []).filter(w => !w[7] && w[2] > .1 && OPEN.has(w[1]) && this.t - w[6] < YEAR); },
    hunger9(p) { return p.me.full ?? .8; },
    embody(p) { const r = old.embody.call(this, p); if (p) { const m = p.me; if (m.full === undefined || !(this.t - m.fullT < 40)) m.full = Math.max(m.full ?? 0, .8); m.fullT = Math.round(this.t); } return r; },
    live(p, dt) {
      let hurt = 0; if (p.id === this.me && !p.dead) {
        const m = p.me, c = this.civ(p.civ), was = m.full ?? .8, own = p.plot?.k === 'self' && p.plot.do; m.fullT = Math.round(this.t); let f = was - dt / EMPTY * (Math.abs(this.inp?.x || 0) + Math.abs(this.inp?.z || 0) > .1 ? 1.15 : .9);
        if (p.anim === 'eat' && !own?.food) f += dt * .11; if ((this.auto || p.age < 12 || p.army || p.down) && f < .5 && c?.food > 1) { f = .75; c.food -= .5; } m.full = clamp(f, 0, 1);
        if (was >= .3 && m.full < .3) this.tellYou?.(p, 'You are getting hungry. Eat something.'); if (was > 0 && !m.full) this.tellYou?.(p, 'You are starving. Find food soon.');
        if (!m.full && !p.down) { hurt = 1; p.hp -= dt * .004; if (p.hp <= 0) p.how = 'hunger'; } if (m.wnd?.length && !p.down) { let b = 0; for (const w of m.wnd) if (!w[7] && w[2] > .2 && w[1] !== 'burn' && w[1] !== 'fall' && OPEN.has(w[1]) && this.t - w[6] < 80) b += w[2]; if (b) hurt = 1; if (b && p.hp > .06) p.hp = Math.max(.05, p.hp - dt * .0022 * Math.min(2, b)); }
      }
      p.hurt9 = hurt; const h = p.hp, r = old.live.call(this, p, dt); if (hurt && p.hp > h && p.hp < h + .02) p.hp = h; return r; // nobody heals on an empty stomach, or with an open wound
    },
    eatIt(p, i) {
      if (i.t === 'med') { const r = old.eatIt.call(this, p, i), D = !r && p.plot?.k === 'self' && p.plot.do; if (D) { const e = D.end; D.end = () => { e(); this.bound(p); }; } return r; }
      const r = old.eatIt.call(this, p, i), D = !r && p.plot?.k === 'self' && p.plot.do; if (D) { D.food = 1; const e = D.end; D.end = () => { const n = (p.me.bag || []).includes(i); e(); if (n) p.me.full = clamp(this.hunger9(p) + .18 + (i.heal || .2) * 1.1, 0, 1); }; } return r;
    },
    bound(p) { for (const w of p.me.wnd || []) w[7] = 1; p.gore = 0; },
    // herbs and clean bandages if you have them, a strip torn from your shirt if you do not
    patch(p) { const med = (p.me.bag || []).find(i => i.t === 'med'); if (!this.openWounds(p).length) return med && p.hp < .95 ? this.eatIt(p, med) : 'You have no open wounds.'; if (med) return this.eatIt(p, med); return this.busy7(p, 'Binding your wounds with cloth', 'pat', 5, () => { this.bound(p); p.hp = Math.min(1, p.hp + .12); this.tellYou?.(p, 'The bleeding stops. Herbs or bandages would heal you better.'); }); },
    around(p) { const o = old.around.call(this, p); if (p.deep) return o; const n = this.openWounds(p).length, c = this.civ(p.civ); if (n) o.push([5, 'patch', 'Patch your wounds', null]); if (c && !c.gone && this.hunger9(p) < .85 && c.food > 1) { const b = this.builds.find(b => b.civ === c.id && b.kind === 'center' && Math.hypot(b.x - p.x, b.z - p.z) < 2.2); if (b) o.push([1.1, 'meal', 'Eat from the town’s food', b]); } return o.sort((a, b) => a[0] - b[0]); },
    deed(p, k, v) { if (k === 'patch') return this.patch(p); if (k === 'meal') return this.busy7(p, 'Eating with the town', 'eat', 5, () => { const c = this.civ(p.civ); if (c) c.food = Math.max(0, c.food - 1); p.me.ate = Math.round(this.t); p.hp = Math.min(1, p.hp + .08); }); return old.deed.call(this, p, k, v); },
    recipes(p) { const L = old.recipes.call(this, p); L.push({ n: 'Bandages', need: { Leather: 1 }, out: () => ({ t: 'med', n: 'Bandages', v: 3 }), anim: 'weave', len: 5 }); return L; },
  });
}
