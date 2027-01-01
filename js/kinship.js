// What two people are to each other by blood and marriage: mother, half brother, great-grandfather, second cousin, sister-in-law.
const NTH = ['', '', 'second ', 'third ', 'fourth ', 'fifth '];
const climb = (S, id, n = 7) => { const M = new Map([[id, 0]]), Q = [[id, 0]]; while (Q.length) { const [i, d] = Q.shift(); if (d >= n) continue; const s = S.soulOf(i); for (const q of [s?.mo, s?.da]) if (q && !M.has(q[0])) { M.set(q[0], d + 1); Q.push([q[0], d + 1]); } } return M; };
const great = n => 'great-'.repeat(Math.max(0, n));
export function kinMap(S, id) { return climb(S, id); }
// what b is to a. A is the climb of a, if it is already known
export function kinWord(S, a, b, A, deep) {
  if (a === b) return ''; const sa = S.soulOf(a), sb = S.soulOf(b); if (!sa || !sb) return ''; const f = !!sb.s, w = (m, x) => f ? x : m; if (sa.ma?.[0] === b || sb.ma?.[0] === a) return w('husband', 'wife');
  A = A || climb(S, a); const B = climb(S, b); let up = 99, dn = 99, n = 0; for (const [i, d] of A) { const e = B.get(i); if (e === undefined) continue; if (d + e < up + dn) { up = d; dn = e; n = 1; } else if (d + e === up + dn && d === up) n++; }
  if (up < 99) { if (!dn) return up === 1 ? w('father', 'mother') : great(up - 2) + w('grandfather', 'grandmother'); if (!up) return dn === 1 ? w('son', 'daughter') : great(dn - 2) + w('grandson', 'granddaughter'); if (up === 1 && dn === 1) return (n > 1 ? '' : sa.mo && sb.mo && sa.da && sb.da ? 'half ' : '') + w('brother', 'sister'); if (dn === 1) return great(up - 2) + w('uncle', 'aunt'); if (up === 1) return great(dn - 2) + w('nephew', 'niece'); const k = Math.min(up, dn) - 1; return k > 3 ? 'distant relative' : `${NTH[k]}cousin`; }
  if (deep) return ''; for (const [m, o] of [[sa.ma, b], [sb.ma, a]]) if (m) { const r = m === sa.ma ? kinWord(S, m[0], o, null, 1) : kinWord(S, a, m[0], A, 1); if (!r) continue; if (m === sa.ma) { if (/^(father|mother|brother|sister|half)/.test(r)) return `${r.replace('half ', '')}-in-law`; if (/^(son|daughter)$/.test(r)) return 'step' + r; } else { if (/^(son|daughter)$/.test(r)) return w('son-in-law', 'daughter-in-law'); if (/^(father|mother)$/.test(r)) return w('stepfather', 'stepmother'); if (/brother|sister/.test(r)) return w('brother-in-law', 'sister-in-law'); } }
  return '';
}
