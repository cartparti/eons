// Saves. The world being played is written to this device at once; every world is also kept in a small library here,
// and in the player's private claude.ai storage when it is there, so it can be opened on another device.
import { GAME } from './config.js';
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const phone = matchMedia('(pointer: coarse)').matches;
export const prefs = Object.assign({ quality: phone ? 'medium' : 'high', sound: true, seen: false, blood: 'full', speech: true, pace: 'steady', weather: 'natural', fate: 'natural', crowd: phone ? 'medium' : 'large' }, get(GAME.prefsKey));
export const savePrefs = () => put(GAME.prefsKey, prefs);
export const local = () => get(GAME.saveKey);
export const store = { cloud: null, ready: new Set(), busy: false, last: 0, metas: new Map() };
const metaOf = d => ({ id: d.id, name: d.name || 'Unnamed world', saved: d.saved, year: d.meta?.year || 1, people: d.meta?.people || 0, towns: d.meta?.towns || 0, era: d.meta?.era || '' });

// ---- the library on this device
let idb = null; const opened = new Promise(ok => { try { const q = indexedDB.open('eons', 1); q.onupgradeneeded = () => { q.result.createObjectStore('meta', { keyPath: 'id' }); q.result.createObjectStore('world'); }; q.onsuccess = () => { idb = q.result; ok(true); }; q.onerror = q.onblocked = () => ok(false); setTimeout(() => ok(!!idb), 4000); } catch { ok(false); } });
const tx = (mode, fn) => new Promise((ok, no) => { if (!idb) return no(new Error('no library')); const t = idb.transaction(['meta', 'world'], mode), r = fn(t.objectStore('meta'), t.objectStore('world')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); });
export const shelf = () => !!idb;
export function keep(d) { const ok = put(GAME.saveKey, d); tx('readwrite', (m, w) => { m.put(metaOf(d)); w.put(d, d.id); }).catch(() => {}); return ok || shelf(); }
export async function open() { await opened; const d = local(); if (d?.id && idb) { const m = await tx('readonly', m => m.get(d.id)).catch(() => null); if (!m || m.saved < d.saved) await tx('readwrite', (m, w) => { m.put(metaOf(d)); w.put(d, d.id); }).catch(() => {}); } }
export async function list() { await opened; const L = new Map(), d = local(); if (d?.id) L.set(d.id, { ...metaOf(d), here: true }); for (const m of await tx('readonly', m => m.getAll()).catch(() => []) || []) if (!L.has(m.id) || L.get(m.id).saved < m.saved) L.set(m.id, { ...m, here: true }); for (const m of store.metas.values()) { const q = L.get(m.id); if (!q || m.saved > q.saved + 5000) L.set(m.id, { ...m, cloud: true }); } return [...L.values()].sort((a, b) => b.saved - a.saved); }
export async function fetchWorld(m) { if (m.cloud) return pull(m); const d = local(); if (d?.id === m.id && d.saved >= m.saved) return d; return tx('readonly', (_, w) => w.get(m.id)); }
export async function drop(id) { if (local()?.id === id) try { localStorage.removeItem(GAME.saveKey); } catch {} await tx('readwrite', (m, w) => { m.delete(id); w.delete(id); }).catch(() => {}); const c = store.cloud; store.metas.delete(id); if (c) try { await c.db.doc(c.root + '/lists/worlds/' + id).delete(); await c.db.doc(c.root + '/w-' + id).delete(); const old = c.db.doc(c.root + '/world'); if (store.oldId === id) await old.delete(); } catch (e) { console.warn('cloud copy not removed', e); } }

// ---- the player's own storage on claude.ai
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
export const pack = async d => { const s = JSON.stringify(d); if (!window.CompressionStream) return { json: s }; return { gz: b64(await pipe(new TextEncoder().encode(s), new CompressionStream('gzip'))) }; }; export const unpack = async q => JSON.parse(q.json || new TextDecoder().decode(await pipe(un64(q.gz), new DecompressionStream('gzip'))));
async function pull(m) { const c = store.cloud; if (!c) throw new Error('not signed in'); const s = await c.db.doc(c.root + (m.old ? '/world' : '/w-' + m.id)).get(); if (!s.exists) throw new Error('gone'); return unpack(s.data()); }
export async function connect(onReady) {
  try {
    if (!window.claude?.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; const root = 'data/users/' + id;
    const L = await db.collection(root + '/lists/worlds').get(); if (L.metadata?.fromCache && !L.docs.length) return; for (const s of L.docs) { const m = s.data(); if (m?.id) store.metas.set(m.id, { ...m }); }
    // a world saved before there was a library
    const s = await db.doc(root + '/world').get(); if (s.exists) try { const d = await unpack(s.data()); store.oldId = d.id; if (d.id && !store.metas.has(d.id)) store.metas.set(d.id, { ...metaOf(d), year: d.meta?.year || Math.floor(d.t / 48) + 1, people: d.people?.length || 0, old: true }); } catch {}
    store.cloud = { db, root }; onReady();
  } catch (e) { console.warn('cloud save unavailable', e); }
}
// never write over a newer copy made on another device: the caller marks a world ready once that is settled
export async function saveCloud(d, force) {
  const c = store.cloud; if (!c || !store.ready.has(d.id) || store.busy || (!force && Date.now() - store.last < 60000)) return; store.busy = true; store.last = Date.now(); const m = metaOf(d);
  try { await c.db.doc(c.root + '/w-' + d.id).set({ ...await pack(d), saved: d.saved }); await c.db.doc(c.root + '/lists/worlds/' + d.id).set(m); store.metas.set(d.id, m); } catch (e) { console.warn('cloud save failed', e); } store.busy = false;
}
