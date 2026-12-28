// What people feel, and how it shows: on the face, in how they stand, and to those around them.
import { is } from './lives.js';
const hyp = (a, b) => Math.sqrt(a * a + b * b);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// key: name, brow (-1 fierce, 1 sorrowful), smile, how far the mouth is open, eyelids (below 0 is wide), tears, stance, shown above the head
export const EMO = {
  calm: ['Calm', .1, .15, 0, 0], content: ['Content', .05, .45, 0, .05], happy: ['Happy', .1, .85, .1, .1], joyful: ['Overjoyed', .2, 1, .6, .3, 0, 'laugh', 1], love: ['In love', .45, .8, .08, .2, 0, 0, 1], proud: ['Proud', -.1, .6, 0, .2],
  sad: ['Sad', .8, -.65, 0, .3, 0, 'slump', 1], grief: ['Grieving', 1, -1, .3, .55, 1, 'slump', 1], lonely: ['Lonely', .65, -.35, 0, .2, 0, 'slump'], angry: ['Angry', -.85, -.6, .1, .05, 0, 'rage', 1], furious: ['Furious', -1, -.4, .8, -.2, 0, 'rage', 1],
  afraid: ['Afraid', .9, -.5, .35, -.45, 0, 'tremble', 1], terror: ['Terrified', 1, -.3, 1, -.7, 0, 'tremble', 1], pain: ['In pain', .9, -.8, .6, .7, 0, 0, 1], sick: ['Unwell', .6, -.5, 0, .5, 0, 'slump'], hungry: ['Hungry', .6, -.5, 0, .2, 0, 'slump'],
  tired: ['Weary', .3, -.1, 0, .55], focus: ['Determined', -.5, -.1, 0, .1], curious: ['Curious', .3, .3, .12, -.25], shame: ['Ashamed', .8, -.4, 0, .45, 0, 'slump', 1], surprise: ['Surprised', .4, .1, .7, -.6, 0, 0, 1],
};
export function feelings(Lives) {
  const feel = Lives.prototype.feel, second = Lives.prototype.second;
  Object.assign(Lives.prototype, {
    // an outburst that shows for a while
    show(p, k, len = 9) { p.emo = k; p.emoT = this.sim.t + len; p.fe = k; },
    feel(p, text, mood = 0) {
      feel.call(this, p, text, mood); const loss = /lost|dead|died|gone|buried|killed|missing/i.test(text);
      if (/marr|love|kiss/i.test(text) && mood > 0) this.show(p, 'love', 16); else if (mood >= .3) this.show(p, 'joyful', 12); else if (mood >= .12) this.show(p, 'happy', 10);
      else if (mood <= -.25) this.show(p, loss ? 'grief' : is(p, 'hot-tempered') || is(p, 'cruel') ? 'furious' : 'sad', loss ? 24 : 14); else if (mood <= -.08) this.show(p, /skin|blows|owe|stole|cheat|argu|insult/i.test(text) ? 'angry' : loss ? 'grief' : 'sad', 11);
    },
    read(p) {
      const S = this.sim, m = p.me, t = S.t, c = S.civ(p.civ), q = p.plot?.k; if (p.down || p.burn) return 'pain'; if (p.run || p.scared > t || q === 'held') return 'terror';
      if (p.army) { const a = S.war.armies.find(a => a.id === p.army || a === p.army); return ['fight', 'sack', 'siege'].includes(a?.state) ? is(p, 'timid') ? 'afraid' : 'furious' : is(p, 'timid') ? 'afraid' : 'focus'; }
      if (q === 'mourn') return 'grief'; if (q === 'avenge') return 'furious'; if (q === 'accused') return m.mo < .3 ? 'angry' : 'shame'; if (q === 'stalk' || q === 'snatch' || q === 'steal' || q === 'hunt') return 'focus'; if (p.hp < .4) return 'pain'; if (p.emoT > t) return p.emo; if (q === 'date') return 'love';
      if (m.grief > t) return (t / 6 + p.id | 0) % 3 ? 'sad' : 'grief'; if (p.sick) return 'sick'; if (c?.food < 1) return 'hungry'; if (m.mood < -.45) return is(p, 'hot-tempered') ? 'angry' : 'sad'; if (m.mood < -.2) return is(p, 'jealous') || is(p, 'hot-tempered') ? 'angry' : is(p, 'romantic') && !m.mate ? 'lonely' : 'sad';
      if (m.mood > .55) return 'happy'; if (p.age < 14) return (p.id + (t / 9 | 0)) % 3 ? 'happy' : 'curious'; if (p.age > 66 && p.id % 2) return 'tired'; if (m.mood > .28) return is(p, 'proud') ? 'proud' : 'content'; if (is(p, 'curious') || is(p, 'dreamy')) return 'curious'; if (is(p, 'gloomy') && !m.mate) return 'lonely'; return p.job === 'build' || p.job === 'guard' ? 'focus' : 'calm';
    },
    second() { second.call(this); this.sim.later(() => this.feelings()); },
    feelings() {
      const P = this.sim.people, R = this.sim.rand; for (const p of P) p.fe = this.read(p);
      // feelings spread between people who care for each other
      const at = this.touchN = ((this.touchN || 0) + 1) % 5; for (let n = at; n < P.length; n += 5) { const p = P[n], up = p.fe === 'joyful' || p.fe === 'love', low = p.fe === 'grief'; if (!up && !low) continue; for (const id in p.me.ties) { if (p.me.ties[id] < .3) continue; const q = this.sim.byId.get(+id); if (!q || hyp(q.x - p.x, q.z - p.z) > 2.5) continue; q.me.mood = clamp(q.me.mood + (up ? .04 : -.03), -1, 1); if (!(q.emoT > this.sim.t) && R() < .3) this.show(q, up ? 'happy' : 'sad', 6); } }
    },
  });
}
// the face as a small drawing, for the profile and for the marks above people's heads
export function faceSvg(k, skin = '#fff', hair = '', line = '#111', o = {}) {
  const [, brow, smile, open, lid, tear] = EMO[k] || EMO.calm, e = Math.max(.7, 3.1 * (1 - lid * .85)), y = 16.5, b = brow * 2.6, eye = o.eye || line, mouth = open > .25 ? `<path d="M${15 - open * 2} 27 Q20 ${27 - smile * 3} ${25 + open * 2} 27 Q20 ${29 + open * 6 + smile * 4} ${15 - open * 2} 27z" fill="${line}"/>` : `<path d="M13.5 ${27.5 - smile} Q20 ${27.5 + smile * 5.5} 26.5 ${27.5 - smile}" fill="none" stroke="${line}" stroke-width="1.9" stroke-linecap="round"/>`;
  const H = d => `<path d="${d}" fill="${hair}"/>`, cap = 'M3 15V11a8 8 0 0 1 8-8h18a8 8 0 0 1 8 8v4h-3l-2-4H9l-3 4z', long = 'M3 15V11a8 8 0 0 1 8-8h18a8 8 0 0 1 8 8v20h-4V14l-2-3H9l-2 3v17H3z', c = o.cut ?? 0, back = !hair ? '' : c === 7 || c === 20 ? `<circle cx="20" cy="14" r="17.500" fill="${hair}"/>` : [4, 17].includes(c) ? H('M1 17h5v18H1zM34 17h5v18h-5z') : c === 3 || c === 10 ? `<circle cx="20" cy="3" r="4" fill="${hair}"/>` : '', top = !hair || c === 24 ? '' : c === 9 ? H('M17 0h6v9h-6z') : c === 14 ? H('M4 14h3v10H4zM33 14h3v10h-3z') : c === 13 ? H('M5 10a7 7 0 0 1 7-7h16a7 7 0 0 1 7 7l-3-2H8z') : [1, 5, 6, 8, 11, 16, 22].includes(c) ? H(long) : c === 21 ? H('M4 14V1h32v13l-3-4H7z') : c === 12 ? H('M3 16V11a8 8 0 0 1 8-8h18a8 8 0 0 1 8 8v5l-4-2H7z') : c === 2 || c === 18 ? H('M3 15V9l7-7h20l7 7v6h-3l-2-6-19 1-4 5z') : c === 15 || c === 19 ? H('M3 16l1-8 4 1 1-6 5 3 4-5 4 5 5-4 2 6 5-1 3 9h-3l-2-5H8l-2 5z') : H(cap), brd = !hair || !o.brd ? '' : { 1: `<path d="M5 26h30v2a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8z" fill="${hair}" opacity=".3"/>`, 2: H('M14 24.500q6-3 12 0l-1 1.600H15z'), 3: H('M4 22l3 1 2 3 22 0 2-3 3-1v7a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z'), 4: H('M4 22l3 1 2 3 22 0 2-3 3-1v8l-9 10H13L4 30z'), 5: H('M15 30h10l-2 6h-6z'), 6: H('M4 18h4l3 12-3 3-4-4zM36 18h-4l-3 12 3 3 4-4z'), 7: H('M12 23l8 1 8-1 2-2-2 5-8 0-8 0-2-5z'), 8: H('M4 22l3 1 2 3 22 0 2-3 3-1v7l-10 7-3 4h-6l-3-4-10-7z') }[o.brd] || '';
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${back}<rect x="4" y="4" width="32" height="32" rx="8" fill="${skin}"/>${brd}${top}<ellipse cx="13" cy="${y + 2}" rx="1.9" ry="${e}" fill="${line}"/><ellipse cx="27" cy="${y + 2}" rx="1.9" ry="${e}" fill="${line}"/>${o.eye ? `<circle cx="13" cy="${y + 2}" r="1.150" fill="${eye}"/><circle cx="27" cy="${y + 2}" r="1.150" fill="${eye}"/>` : ''}<path d="M9.500 ${y - 4 + b * .5}L16 ${y - 4 - b * .5}M30.500 ${y - 4 + b * .5}L24 ${y - 4 - b * .5}" stroke="${line}" stroke-width="1.900" stroke-linecap="round"/>${mouth}${tear ? '<path d="M11.500 22c-1.600 2.500-2 4-.2 5 2-1 1.600-2.500.2-5zM28.500 22c-1.600 2.500-2 4-.2 5 2-1 1.600-2.500.2-5z" fill="#6bb6ff"/>' : ''}</svg>`;
}
// ---- the face itself. Every vertex of a feature knows which feature it is
export function features(g, HY, FZ) { const P = g.attributes.position, a = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)), y = P.getY(i) - HY, z = P.getZ(i) - FZ; if (z < -.0025) continue; if (x > .012 && x < .046 && Math.abs(y - .026) < .0052 && z < .006) a[i] = 1; else if (x > .018 && x < .04 && Math.abs(y - .006) < .012 && z < .007) a[i] = 2; else if (x < .021 && Math.abs(y + .037) < .0045 && z < .006) a[i] = 3; else if (z > .0068 && z < .0105 && x > .022 && y < .001) a[i] = 4; } g.setAttribute('aPart', a.constructor === Float32Array ? new P.constructor(a, 1) : null); return g; }
export function expressive(s, HY) {
  const h = HY.toFixed(4); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aFace,aGene;attribute float aPart;vec3 ec(float p){return pow(vec3(floor(p/65536.),mod(floor(p/256.),256.),mod(p,256.))/255.,vec3(2.2));}').replace('vec3 rp=position;', `vec3 rp=position;{float jw=smoothstep(${h}+.01,${h}-.06,position.y)*step(${h}-.071,position.y);rp.x*=1.+aGene.y*.09*jw;if(aPart<.5&&position.z>.0615&&abs(position.x)<.0095&&abs(position.y-${h}+.011)<.0105){rp.x*=1.+aGene.z*.38;rp.z+=(position.z-.06)*(.35+aGene.z*.75);rp.y+=(position.y-${h}+.011)*aGene.w*.3;}}if(aPart>1.5&&aPart<2.5&&vColor.r<.05)vColor.xyz=ec(aGene.x);if(aPart>.5){float ax=abs(position.x),tr=step(1.5,aFace.w),lid=aFace.w-tr*3.;if(aPart<1.5)rp.y+=aFace.x*(.029-ax)*.62+max(0.,-lid)*.008-max(0.,-aFace.x)*.003;else if(aPart<2.5)rp.y=${h}+.006+(position.y-${h}-.006)*(1.-lid*(lid>0.?.86:.55));else if(aPart<3.5){float u=ax/.018;rp.y=${h}-.037+(position.y-${h}+.037)*(1.+aFace.z*5.)+aFace.y*(u*u*.0115-.004)-aFace.z*.003;rp.x*=1.-aFace.z*.28;}else if(tr<.5)rp=vec3(0.,${h},0.);}`);
}
