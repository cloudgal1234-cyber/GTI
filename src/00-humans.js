/* גופים אנושיים: נבנו מרשת הבסיס של MakeHuman (נכסים ברישיון CC0) עם בגדים, שלד ומשקלים שנוצרו למשחק */
const HUMAN_DATA = /*HUMANS*/;
const HUM = {};
for (const k in HUMAN_DATA) {
  const d = HUMAN_DATA[k], raw = Uint8Array.from(atob(d.data), c => c.charCodeAt(0)), buf = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(), n = d.n, f = d.nf; let o = 0; const u8 = l => { const a = new Uint8Array(buf, o, l); o += l; return a; };
  const q = new Uint16Array(buf.slice(0, n * 6)); o = n * 6; const idx = new Uint16Array(buf.slice(o, o + f * 6)); o += f * 6; const pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = d.mn[i % 3] + q[i] / 65535 * (d.mx[i % 3] - d.mn[i % 3]);
  HUM[k] = { ...d, data: null, pos, idx, si: u8(n * 4), sw: u8(n * 4), cut: u8(n), mat: u8(n), col: u8(n * 3) }; d.data = null;
}
