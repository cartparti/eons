// First things first. A people without roofs or food feels it: the day is for work, the evening for each other, and those who sleep outside build hardest.
const hyp = Math.hypot;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, pickOf = (l, r) => l[r() * l.length | 0];
const WORK = new Set(['construct', 'field', 'fell', 'fish', 'plant', 'pick', 'herd', 'dig', 'kitchen', 'bakes', 'lode', 'quarry', 'pave', 'homework']);
const LEISURE = new Set(['social', 'chatter', 'habit9', 'fun', 'gawk', 'tour', 'honor', 'visitplace', 'pave', 'home', 'dine', 'sit61', 'rev61', 'cast62', 'bott62', 'tree56', 'play8', 'pet61', 'fan9', 'delve', 'see62', 'watch62']);
const BUSY = new Set([...WORK, 'hunt', 'spoil', 'gamehand', 'crew', 'mine', 'load9', 'wall9']);
const CALL = ['A roof before the rain. Come on!', 'Many hands! Who can hold a hammer?', 'We are not sleeping outside another winter.', 'Leave that for tonight. The walls first.', 'One more house and nobody is cold.', 'You two, that beam. On three.'];
export function zeal(Sim, War, Society) {
  const S0 = Sim.prototype, P = Society.prototype, W0 = War.prototype, old = { town: P.town, depart: P.depart, idle: P.idle, goDate: P.goDate, social: P.social, send: W0.send };
  Object.assign(S0, {
    // how badly this town needs its people at work: 0 all is well, 1 everything is missing
    pinch(c) {
      if (c._pz && this.t - c._pz.t < 4 && this.t >= c._pz.t) return c._pz; const pop = c.pop || 1, mine = this.builds.filter(b => b.civ === c.id), open = mine.filter(b => b.done < 1 && b.kind !== 'post' && !b.kind.startsWith('w:')).length, free = (c.room || 0) - (c.age ? 6 : 16);
      const roof = clamp(1.25 - free / pop), food = clamp(1 - c.food / (pop * 1.8)), v = clamp(Math.max(roof, food) * .8 + (open ? .32 : 0) + Math.min(.25, open * .05)); const z = { t: this.t, roof, food, open, v }; Object.defineProperty(c, '_pz', { value: z, enumerable: false, configurable: true, writable: true }); return z;
    },
    // from sunrise until late in the afternoon
    dayshift() { const d = (this.t / 150 + .12) % 1; return d < .52 || d > .96; },
    urgent(c) { return !!c && !c.gone && !c.trek && this.dayshift() && this.pinch(c).v > .3; },
    homeless9(p) { return !!this.homeOf && !this.homeOf(p); },
  });
  // nobody is called away from real work in the middle of the day for a chat or a stroll
  P.idle = function (p) { return old.idle.call(this, p) && !(p.plot && p.plot.k === 'construct' && p.plot.s === 'work' && p.id % 3 && this.sim.urgent(this.sim.civ(p.civ))); };
  P.goDate = function (p, q, c, w) { const S = this.sim; if (p.id !== S.me && q.id !== S.me && S.urgent(c) && (S.pinch(c).roof > .5 || S.pinch(c).food > .5) && this.R() < .7) return false; return old.goDate.call(this, p, q, c, w); };
  P.social = function (c, idle) { if (this.sim.urgent(c) && this.R() < .35 + this.sim.pinch(c).food * .5) return; return old.social.call(this, c, idle); };
  P.depart = function (c, idle) { if (this.sim.pinch(c).v > .4 && this.R() < .92) return; return old.depart.call(this, c, idle); };
  // while things are missing, most of the grown people are at work by day: whoever is only passing the time is fetched
  P.town = function (c, F) {
    old.town.call(this, c, F); const S = this.sim, R = this.R; if (!S.urgent(c) || this.danger(c) || c.revolt || S.weather.threat(c.x, c.z) > .5) return;
    const Z = S.pinch(c), A = F.filter(p => p.age > 15 && p.age < 62 && !p.army && !p.mission && !p.sick && !p.down && !p.me.jail && hyp(p.x - c.x, p.z - c.z) < 30), JOB = p => p.plot ? BUSY.has(p.plot.k) : ['food', 'farm', 'sow', 'tend', 'build', 'load', 'wood', 'gather', 'stone', 'home', 'wallwork'].includes(p.job);
    let lack = Math.min(Z.food > .5 ? 5 : 3, Math.round(A.length * (.24 + .46 * Z.v)) - A.filter(JOB).length); if (lack < 1) return;
    const can = A.filter(p => p.id !== S.me && !JOB(p) && !p.carry && !p.babe && !p.big && !p.me.due && !p.tend && !p.haul && !p.up && !p.hid && !p.deep && !p.sea && !p.run && p.job !== 'event' && p.job !== 'mourn' && !(p.me.grief > S.t) && p.hp > .5 && (p.me.full ?? 1) > .15 && (!p.plot || LEISURE.has(p.plot.k) && p.plot.t > 6));
    const sites = S.builds.filter(b => b.civ === c.id && b.done < 1 && b.kind !== 'post' && !(c.works || []).some(q => q.b === b.id)).map(b => [b, F.filter(p => p.plot?.k === 'construct' && p.plot.b === b.id).length]).filter(s => s[1] < 3).sort((a, b) => a[1] - b[1] + (b[0].done - a[0].done) + (b[0].kind === 'house') * Z.roof - (a[0].kind === 'house') * Z.roof);
    let axes = F.filter(p => ['fell', 'mine', 'quarry'].includes(p.plot?.k)).length; const rock = c.age > 0 && c.stone < 10 && c.stone < c.wood, bare = rock || c.wood < 22 && Z.roof > .05 || c.wood < 10;
    while (lack-- > 0 && can.length) {
      if (bare && axes < 1 + A.length * .14 && (!sites.length || R() < .5) && Z.food < .9) { let k = 0, bs = 9; can.forEach((p, i) => { const v = (p.me.craft === (rock ? 'mason' : 'cutter') ? 0 : 1) + (p.plot ? 1 : 0) + R(); if (v < bs) { bs = v; k = i; } }); const p = can.splice(k, 1)[0]; if (p.plot) this.end(p); rock && (this.goMine(p, c) || this.goQuarry(p, c)) || this.goFell(p, c); axes++; continue; }
      const hungry = Z.food > .25 && R() < .4 + Z.food * .55, eat = p => (p.me.craft === 'fisher' || R() < .5 ? this.goFish(p, c) || this.goHunt(p, c) : this.goHunt(p, c) || this.goFish(p, c)); let k = 0;
      if (!hungry && sites[0]) { const b = sites[0][0]; let bs = 1e9; can.forEach((p, i) => { const v = hyp(p.x - b.x, p.z - b.z) - (p.me.craft === 'builder' || p.me.craft === 'mason' ? 8 : 0) - (b.kind === 'house' && S.homeless9(p) ? 10 : 0) + (p.plot ? 4 : 0); if (v < bs) { bs = v; k = i; } }); } else k = R() * can.length | 0;
      const p = can.splice(k, 1)[0]; if (p.plot) this.end(p);
      if (!hungry && sites[0]) { const s = sites[0]; this.begin(p, { k: 'construct', b: s[0].id, s: 'load', n: 0 }); this.rouse9(p); if (++s[1] >= 3) sites.shift(); else sites.push(sites.shift()); }
      else if (Z.food > .1) eat(p); else if (c.wood < 30) this.goFell(p, c); else break;
    }
  };
  P.rouse9 = function (p, b) { if (this.R() < .12) this.say(p, pickOf(CALL, this.R), 5); };
  // a small village cannot spare three people for a visit
  W0.send = function (a, b, kind) { const S = this.sim; if (kind !== 'peace') { if (a.pop < 40 && this.missions.some(m => m.from === a.id)) return; if (kind !== 'aid' && S.pinch(a).v > .45 && S.rand() < .93) return; } return old.send.call(this, a, b, kind); };
}
