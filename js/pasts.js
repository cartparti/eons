// Going back in time: dated copies of every world, made by the game itself as the years go by and kept on this device.
// Going back never touches the world you have. It opens the old days as a world of their own.
import { YEAR } from './config.js';
import { pack, unpack } from './save.js';
const MOST = 12, ALL = 40; let db = null, L = [], line = Promise.resolve();
const ready = new Promise(ok => { try { const q = indexedDB.open('eons-past', 1); q.onupgradeneeded = () => { q.result.createObjectStore('meta', { keyPath: 'k' }); q.result.createObjectStore('world'); }; q.onsuccess = () => { db = q.result; tx('readonly', m => m.getAll()).then(r => { L = r || []; ok(true); }, () => ok(false)); }; q.onerror = q.onblocked = () => ok(false); setTimeout(() => ok(!!db), 4000); } catch { ok(false); } });
const tx = (mode, fn) => new Promise((ok, no) => { if (!db) return no(new Error('no copies')); const t = db.transaction(['meta', 'world'], mode), r = fn(t.objectStore('meta'), t.objectStore('world')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); });
export const pastsOf = id => L.filter(q => q.id === id).sort((a, b) => b.t - a.t);
// when there are too many, the one goes that leaves the smallest hole: many of the last years, a few of the old days
export function spare(Q, now) { const S = [...Q].sort((a, b) => a.t - b.t); let o = null, v = 1e99; for (let i = 1; i < S.length - 1; i++) { const q = (S[i + 1].t - S[i - 1].t) / (now - S[i].t + YEAR * 2) * (S[i].mine ? 4 : 1); if (q < v) { v = q; o = S[i]; } } return o; }
const LOUD = /enter the|falls|gone|crown|war |peace|Games|found|earthquake|volcano|murder|revolt|Uprising|plague|spreads/i;
// one at a time, in the order they were asked for
export const remember = (d, mine) => line = line.then(() => make(d, mine));
async function make(d, mine) {
  if (!d?.id || !Array.isArray(d.people) || !d.people.length) return false;
  try {
    await ready; if (!db) return false; const Q = pastsOf(d.id), last = Q[0]; if (last && !mine && d.t - last.t < YEAR * 2 && d.t >= last.t) return false; if (last && mine && Math.abs(d.t - last.t) < 5) { last.mine = 1; await tx('readwrite', M => { M.put(last); }); return true; }
    const n = [...(d.log || [])].reverse().find(e => LOUD.test(e.text) && (!last || (e.t ?? 0) > last.t)) || (d.log || []).at(-1), m = { k: `${d.id}:${Math.round(d.t)}:${Date.now().toString(36)}`, id: d.id, t: d.t, year: d.meta?.year || 1, people: d.meta?.people || d.people.length, towns: d.meta?.towns || 0, era: d.meta?.era || '', at: Date.now(), text: n?.text || '', mine: mine ? 1 : 0 }, z = await pack(d);
    const out = []; let all = [...Q, m]; while (all.length > MOST) { const o = spare(all, d.t) || all.at(-1); out.push(o); all = all.filter(q => q !== o); } const rest = L.filter(q => q.id !== d.id).sort((a, b) => a.at - b.at); while (all.length + rest.length > ALL && rest.length) out.push(rest.shift());
    await tx('readwrite', (M, W) => { for (const o of out) { M.delete(o.k); W.delete(o.k); } M.put(m); W.put(z, m.k); }); L = L.filter(q => !out.includes(q)); L.push(m); return true;
  } catch (e) { console.warn('no dated copy made', e); return false; }
}
export async function recallPast(m) { await ready; const z = await tx('readonly', (_, W) => W.get(m.k)); if (!z) throw new Error('This copy is gone.'); return unpack(z); }
export async function forgetPasts(id) { await ready; const Q = L.filter(q => q.id === id); L = L.filter(q => q.id !== id); if (Q.length) await tx('readwrite', (M, W) => { for (const q of Q) { M.delete(q.k); W.delete(q.k); } }).catch(() => {}); }
export const pastReady = ready;
