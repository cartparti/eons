// A world as a file, to carry it between the app on the phone, the page on claude.ai and other devices.
import { pack, unpack, keep, list } from './save.js';
const MARK = 'eons-world';
export async function toFile(d) { return JSON.stringify({ kind: MARK, v: 1, name: d.name, year: d.meta?.year, ...await pack(d) }); }
// read a file back, and be sure it is a world before anything is kept
export async function fromFile(file) {
  if (!file.size) throw new Error('That file is empty.'); if (file.size > 6e7) throw new Error('That file is too big to be a world.');
  let q, d; try { q = JSON.parse(await file.text()); } catch { throw new Error('That file is not a world from this game, or only part of it arrived.'); } if (q?.kind !== MARK || !(q.gz || q.json)) throw new Error('That file is not a world from this game.');
  try { d = await unpack(q); } catch { throw new Error('The world in that file is damaged.'); } if (!d || typeof d !== 'object' || !Array.isArray(d.people) || !Array.isArray(d.civs) || !Number.isFinite(d.t) || !Number.isFinite(d.seed)) throw new Error('The world in that file is damaged.'); return d;
}
// kept as a world of its own, never over one that is already here
export async function adopt(d) { const L = await list(); d.id = 'w' + Date.now().toString(36); d.saved = Date.now(); const base = String(d.name || 'Unnamed world').slice(0, 40); let n = base, k = 2; while (L.some(m => m.name === n)) n = `${base} (${k++})`; d.name = n; if (!keep(d)) throw new Error('There is no room on this device for another world.'); return d; }
export async function give(name, text) {
  const file = name.replace(/[^\p{L}\p{N} ()-]+/gu, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'world', filename = `${file}.json`;
  if (window.claude?.use) { const d = await claude.use('downloads').catch(() => null); if (!d) throw new Error('This view cannot save files. Try the page in a browser.'); try { await d.save({ filename, data: text }); return 'Saved'; } catch (e) { if (e?.code === 'declined') return ''; throw new Error(e?.code === 'rate_limited' ? 'Too many tries. Wait a moment, then try again.' : e?.code === 'host_unavailable' ? 'This app cannot save files. Open the page in a browser.' : 'The file could not be saved here.'); } }
  const f = new File([text], filename, { type: 'application/json' }), touch = matchMedia('(pointer: coarse)').matches; if (touch && navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f], title: name }); return 'Saved'; } catch (e) { if (e?.name === 'AbortError') return ''; }
  const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return 'Saved';
}
