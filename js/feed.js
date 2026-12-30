// What the graphics chip is told each picture. Hundreds of small lists (where everybody stands, what they wear) are written anew sixty times a second,
// and most of them have not changed. A phone pays for every one: it has to wait for, or copy, a list it is still drawing from.
// So a list that is the same as last time is not sent, and one that did change is handed over whole, in a size that fits what is used.
export function feed(gl) {
  const T = gl.ARRAY_BUFFER, D = gl.DYNAMIC_DRAW, B = new WeakMap(), sub = gl.bufferSubData.bind(gl), full = gl.bufferData.bind(gl), bind = gl.bindBuffer.bind(gl); let at = null;
  const same = (a, b, n) => { for (let i = 0; i < n; i++) if (a[i] !== b[i]) return false; return true; };
  gl.bindBuffer = (t, b) => { if (t === T) at = b; bind(t, b); };
  gl.bufferData = (t, d, ...r) => { if (t === T && at) B.delete(at); full(t, d, ...r); };
  gl.bufferSubData = (t, off, d, from = 0, len = 0) => {
    if (t !== T || !at || !(d instanceof Float32Array)) return sub(t, off, d, from, len); const n = len || d.length - from; let q = B.get(at);
    // only lists that are always written from their beginning
    if (off || from) { if (q) { q.odd = 1; q.n = 0; if (q.size < d.length) { full(T, d, D); q.size = d.length; return; } } else B.set(at, { odd: 1, n: 0, size: d.length, last: null }); return sub(t, off, d, from, len); }
    if (!q) B.set(at, q = { n: 0, size: d.length, last: null, top: 0, odd: 0, still: 0 }); if (q.odd) return sub(t, off, d, from, len);
    if (q.n >= n && same(q.last, d, n)) return;
    if (!q.last || q.last.length < n) q.last = new Float32Array(Math.min(d.length, Math.ceil(n * 1.4) + 64)); q.last.set(n === d.length ? d : d.subarray(0, n)); q.n = n;
    q.top = Math.max(q.top, n); if (q.size < q.top || q.size > q.top * 2 + 256) q.size = Math.min(d.length, Math.ceil(q.top * 1.4) + 64); full(T, d, D, 0, q.size);
  };
}
