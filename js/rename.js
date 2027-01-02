// Any name in the world can be changed: people, families, towns, faiths, holy places, buildings, caves, animals, heirlooms, the world
// itself. The new name then stands everywhere the old one stood, in friendships, family trees and the chronicle too.
const SHORT = 24, COMMON = new Set(['The', 'And', 'But', 'They', 'She', 'His', 'Her', 'One', 'Two', 'You', 'All', 'For', 'Not', 'Now', 'Year', 'Day', 'War', 'God', 'Our', 'From', 'With', 'After', 'When', 'There', 'This', 'That', 'Nobody', 'Everyone', 'People', 'Games', 'House', 'Town', 'King', 'Queen']);
export const cleanName = t => { const s = String(t || '').replace(/[^\p{L}\p{N} '’.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, SHORT).trim(); return s ? s[0].toUpperCase() + s.slice(1) : ''; };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function renaming(Sim) {
  const S0 = Sim.prototype;
  Object.assign(S0, {
    // everything that remembers the old name. With an id, only what belongs to that one; without, every mention
    recall9(was, now, id, wide) {
      const rx = wide && was.length > 2 && !COMMON.has(was) ? new RegExp(`(?<![\\p{L}\\p{N}])${esc(was)}(?![\\p{L}\\p{N}])`, 'gu') : null, seen = new Set([this.world]), str = (v, k, o) => typeof v !== 'string' || v.length < was.length ? v : v === was ? wide || id !== undefined && o.id === id && (k === 'n' || k === 'name' || k === 'nm') ? now : v : rx && v.includes(was) ? v.replace(rx, now) : v;
      const S = [this]; while (S.length) {
        const o = S.pop(); if (!o || typeof o !== 'object' || seen.has(o) || ArrayBuffer.isView(o)) continue; seen.add(o);
        if (o instanceof Map || o instanceof Set) { for (const v of o.values()) if (v && typeof v === 'object') S.push(v); continue; }
        if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) { const v = o[i]; if (typeof v === 'string') { const n = i && id !== undefined && v === was && o[i - 1] === id ? now : str(v, i, o); if (n !== v) o[i] = n; } else if (v && typeof v === 'object') S.push(v); } continue; }
        for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string') { const n = str(v, k, o); if (n !== v) o[k] = n; } else if (v && typeof v === 'object') S.push(v); }
      }
    },
    // returns why not, or nothing
    rename(k, o, text) {
      const now = cleanName(text); if (!now) return 'Type a name first.'; const lone = (was, but) => !this.civs.some(c => c !== but && (c.name === was || c.culture.god === was || c.culture.name === was)) && !this.houses?.[was] && !this.people.some(p => p !== but && (p.name === was || p.me.house === was)) && !(this.dead || []).some(d => d.n === was && d.id !== but?.id);
      if (k === 'world') { this.title = now; return ''; }
      if (k === 'person') { const was = o.name; if (was === now) return ''; const w = lone(was, o) && o.me.house !== was; o.name = now; this.recall9(was, now, o.id, w); return ''; }
      if (k === 'town') { const was = o.name; if (was === now) return ''; if (this.civs.some(c => c !== o && c.name === now) || this.olym?.name === now) return 'Another town already has that name.'; const kin = this.civs.some(c => c !== o && c.culture.name === was); o.name = now; if (o.culture.name === was && !kin) o.culture.name = now; this.recall9(was, now, undefined, lone(was, o) && !kin); return ''; }
      if (k === 'house') { const was = o; if (was === now) return ''; if (this.houses?.[now] || this.people.some(p => p.me.house === now)) return 'Another family already has that name.'; if (this.houses?.[was]) { this.houses[now] = this.houses[was]; delete this.houses[was]; } for (const p of this.people) if (p.me.house === was) p.me.house = now; for (const d of this.dead || []) if (d.sn === was) d.sn = now; for (const r of this.heir8 || []) if (r.fam === was) r.fam = now; const rx = new RegExp(`(house(?: of)? )${esc(was)}(?![\\p{L}\\p{N}])`, 'giu'); for (const e of this.log || []) for (const f of Object.keys(e)) if (typeof e[f] === 'string') e[f] = e[f].replace(rx, `$1${now}`); this.kin9 = null; return ''; }
      if (k === 'faith') { const was = o; if (was === now) return ''; if (this.civs.some(c => c.culture.god === now)) return 'Another faith already has that name.'; const l = !this.civs.some(c => c.name === was || c.culture.name === was) && !this.people.some(p => p.name === was || p.me.house === was); for (const c of this.civs) { if (c.culture.god === was) c.culture.god = now; if (c.culture.root === was) c.culture.root = now; } for (const h of this.holy || []) if (h.god === was) h.god = now; if (l) this.recall9(was, now, undefined, true); return ''; }
      if (k === 'ground') { const was = o.name; o.name = now; if (o.c) o.c.name = now; if (was !== now) this.recall9(was, now, undefined, lone(was)); return ''; }
      if (k === 'ward') { const d = o.c.dn63?.[o.key]; if (d) d.n = now; this.wdV = (this.wdV || 0) + 1; this.dm63?.clear(); return ''; }
      if (k === 'build') { if (o.nm) { const was = o.nm; o.nm = now; if (was !== now && was.includes(' ')) this.recall9(was, now, undefined, true); } else o.cal = now; return ''; }
      if (k === 'arm') { const was = o.nm; o.nm = now; for (const r of this.heir8 || []) if (was && r.arm?.nm === was) { r.arm.nm = now; if (r.n === was) r.n = now; } return ''; }
      if (k === 'relic') { const was = o.n; o.n = now; if (o.arm) o.arm.nm = now; for (const p of this.people) if (p.me.arm?.nm === was) p.me.arm.nm = now; return ''; }
      if (k === 'pet') { o.n = now; return ''; } if (k === 'animal') { o.cal = now; return ''; } if (k === 'place') { const was = o.name; o.name = now; if (was !== now && was.includes(' ') && !/^an? /.test(was)) this.recall9(was, now, undefined, true); return ''; } return 'That cannot be renamed.';
    },
  });
}
// the pencil next to a title. A tap turns the title itself into a field
export function pencil({ $, el, btn, play, sim, news, back }) {
  const pen = $('sheetPen'), title = $('sheetTitle'); let T = null;
  const shut = () => { title.hidden = false; $('sheetName').hidden = true; pen.hidden = !T; };
  const open = () => {
    play.tap(); const f = $('sheetName'), i = el('input'), ok = btn('Save', () => done(), 'main'); const [k, o, was] = T; i.type = 'text'; i.maxLength = SHORT; i.value = was; i.autocomplete = 'off'; i.spellcheck = false; i.enterKeyHint = 'done'; i.setAttribute('aria-label', 'New name');
    const done = () => { const v = cleanName(i.value), w = v === was ? '' : sim().rename(k, o, v); if (w) return news(w, null, true); T = null; shut(); if (v !== was) { title.textContent = v; back(k, v, was); } }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') done(); if (e.key === 'Escape') shut(); }; f.replaceChildren(i, ok); title.hidden = true; pen.hidden = true; f.hidden = false; i.focus(); i.select();
  };
  pen.onclick = open; return { set(k, o, was) { T = k ? [k, o, was] : null; shut(); }, edit(k, o, was) { T = [k, o, was]; open(); } };
}
