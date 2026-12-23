/* צמחייה מכרטיסי עלים: אטלס מצויר עם שקיפות */
const leafAtlas = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), r = mulberry(5); g.clearRect(0, 0, 1024, 1024);
  const tint = (a, b) => `rgb(${a.map((v, i) => (v + (b[i] - v) * r()) | 0).join(',')})`;
  // כף דקל: צלע מרכזית ועלעלים צפופים (שמאל, לאורך ציר Y)
  g.lineCap = 'round'; for (let i = 0; i < 150; i++) { const k = i / 150, y = 1010 - k * 985, L = 225 * Math.sin(Math.PI * Math.min(1, .12 + k * .93)) ** .7 * (.85 + r() * .25); for (const s of [-1, 1]) { const x1 = 256 + s * L, y1 = y - 46 - r() * 34 + k * 10, d = r() < .13; g.strokeStyle = tint([88, 112, 44], [168, 184, 92]); if (d) g.strokeStyle = tint([150, 132, 70], [180, 160, 96]); g.lineWidth = 4.2 * (1 - k * .45); g.beginPath(); g.moveTo(256, y); g.quadraticCurveTo(256 + s * L * .55, y - 34, x1, y1 + r() * 22); g.stroke(); } } g.strokeStyle = '#a9a262'; g.lineWidth = 7; g.beginPath(); g.moveTo(256, 1018); g.lineTo(256, 20); g.stroke();
  // אשכול עלים (ימין למעלה)
  for (let i = 0; i < 330; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 212, x = 768 + Math.cos(a) * d, y = 256 + Math.sin(a) * d, L = 20 + r() * 17, b = r() * TAU, sh = .55 + .45 * r(); g.save(); g.translate(x, y); g.rotate(b); g.fillStyle = `rgb(${150 * sh | 0},${168 * sh | 0},${96 * sh | 0})`; g.beginPath(); g.ellipse(0, 0, L, L * .4, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(230,235,190,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke(); g.restore(); }
  // עשב (ימין למטה)
  for (let i = 0; i < 90; i++) { const x = 545 + r() * 440, h = 150 + r() * 250, b = (r() - .5) * 170; g.strokeStyle = tint([88, 112, 44], [190, 196, 112]); g.lineWidth = 5; g.beginPath(); g.moveTo(x, 990); g.quadraticCurveTo(x, 990 - h * .6, x + b, 990 - h); g.stroke(); }
  g.fillStyle = '#fff'; g.fillRect(996, 996, 28, 28);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
})();
const leafMat = pbr('leaf', { side: T.DoubleSide, map: leafAtlas, alphaTest: .42 }, SWAY);
const leafDepth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: leafAtlas, alphaTest: .42, side: T.DoubleSide });
/* כרטיס עם נורמל מותאם: v = [x,y,z] לארבע פינות, uv במלבן */
Geo.prototype.card = function (P, uv, n, col) { for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...P[i]); const m = Array.isArray(n[0]) ? n[i] : n; this.n.push(...m); this.c.push(col.r, col.g, col.b); this.u.push(...uv[i]); } };
const UVL = [[.52, .52], [.98, .52], [.98, .98], [.52, .98]], UVG = [[.53, .03], [.965, .03], [.965, .46], [.53, .46]];
function frond(g, ox, oy, oz, yaw, lift, L, col, w = .82) {
  const N = 6, s = Math.sin(yaw), c = Math.cos(yaw), pts = []; let x = 0, y = 0, a = lift; for (let i = 0; i <= N; i++) { pts.push([x, y, a]); x += Math.cos(a) * L / N; y += Math.sin(a) * L / N; a -= .11 + i * .075; }
  for (let i = 0; i < N; i++) for (const q of [-1, 1]) { const A = pts[i], B = pts[i + 1], dr = .34, P = (p, k) => { const hw = k * w, r = p[0], yy = p[1] - k * dr; return [ox + s * r + c * hw * q, oy + yy, oz + c * r - s * hw * q]; }, n = [s * -Math.sin(A[2]) * .5 + c * q * .35, .85, c * -Math.sin(A[2]) * .5 - s * q * .35], u = q > 0 ? .5 : 0, v0 = .01 + i / N * .97, v1 = .01 + (i + 1) / N * .97; g.card([P(A, 0), P(A, 1), P(B, 1), P(B, 0)], [[.25, v0], [u, v0], [u, v1], [.25, v1]], n, col); }
}
function crown(g, cx, cy, cz, rx, ry, n, size, cols, seed) {
  const r = mulberry(seed); for (let i = 0; i < n; i++) { const a = r() * TAU, e = Math.asin(r() * 1.5 - .5), d = .62 + r() * .38, nx = Math.cos(a) * Math.cos(e), ny = Math.sin(e), nz = Math.sin(a) * Math.cos(e), x = cx + nx * rx * d, y = cy + ny * ry * d, z = cz + nz * rx * d, s = size * (.7 + r() * .6), t1 = r() * TAU, t2 = (r() - .5) * 1.6, ux = Math.cos(t1), uz = Math.sin(t1), vx = -uz * Math.sin(t2), vy = Math.cos(t2), vz = ux * Math.sin(t2), Q = (p, q) => [x + (ux * p + vx * q) * s, y + vy * q * s, z + (uz * p + vz * q) * s], ao = .45 + .55 * sstep(-.7, .8, ny * .8 + d - .5), c = cols[r() * cols.length | 0].clone().multiplyScalar(ao); g.card([Q(-1, -1), Q(1, -1), Q(1, 1), Q(-1, 1)], UVL, [nx * .8, Math.max(ny, -.1) * .8 + .45, nz * .8], c); }
}
const LC = h => { const c = new T.Color(h); return c.multiplyScalar(1.5); };
