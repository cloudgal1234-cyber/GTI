/* העולם: טלורה — רשת כבישים, רובעים, חוף, נמל, אי */
const SEA = -0.7, XR = [-330, -235, -150, -60, 30, 115, 205, 285], ZR = [-310, -220, -135, -50, 50], RW = 6, SW = 3.4;
const WORLD = { x0: -470, x1: 560, z0: -470, z1: 470 };
const KIND = ['VVVAAII', 'OOATTBI', 'OPTTTGI', 'HHHMHHW'];
const PAL = {
  wall: { O: [0xf0dcb8, 0xe9b98a, 0xe58f6a, 0xd9e3c8, 0x9fc9bb, 0xf2c879, 0xf4ece0], V: [0xf7f0e2, 0xf3dfc3, 0xe6ece0, 0xf0cfae], A: [0xf1e3cb, 0xcfe0d2, 0xeec59c, 0xdfe6e2, 0xf3d79c],
    T: [0xe8efe9, 0xcfe3df, 0xf0e6d4, 0xb9d3cd], H: [0xfaf2e3, 0xf6d9b6, 0xd3ebe3, 0xf0b391, 0xfbe3a2], I: [0xb7c4bd, 0xd29b72, 0xa9b9c0, 0xd8c79b], W: [0xb7c4bd, 0xd29b72, 0x8fb3ad] },
  tile: [0xc4532d, 0x1c7f78, 0xe0a02c, 0x2e5d63, 0xb8452f], leaf: [0x3f8a4a, 0x2f7447, 0x5c9c46, 0x78a842], bloom: [0xe8582b, 0xf0a42c, 0xf4efe0, 0xd8392e]
};
const solids = [], trunks = [], bRects = [], poolRects = [], platforms = [], hash = new Map();
const HK = (x, z) => ((x + 1000) / 20 | 0) * 1000 + ((z + 1000) / 20 | 0);
function addSolid(x0, x1, z0, z1, h = 50, y0 = -20) {
  const s = { x0, x1, z0, z1, h, y0 }; solids.push(s);
  for (let x = Math.floor((x0 + 998) / 20); x <= Math.floor((x1 + 1002) / 20); x++) for (let z = Math.floor((z0 + 998) / 20); z <= Math.floor((z1 + 1002) / 20); z++) {
    const k = x * 1000 + z; (hash.get(k) || hash.set(k, []).get(k)).push(s);
  } return s;
}
function addTrunk(x, z, r) { const s = { x, z, r, h: 6, c: true }; trunks.push(s); for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const k = HK(x + a, z + b), l = hash.get(k) || hash.set(k, []).get(k); if (!l.includes(s)) l.push(s); } return s; }
const NOHIT = [];
const near = (x, z) => hash.get(HK(x, z)) || NOHIT;
/* דוחף מעגל מתוך מכשולים. מחזיר וקטור נורמל אם הייתה פגיעה */
const hit = { n: 0, x: 0, z: 0 };
function collide(p, r, y = 0) {
  hit.n = 0; hit.x = hit.z = 0;
  for (const s of near(p.x, p.z)) {
    let nx, nz, d;
    if (s.c) { nx = p.x - s.x; nz = p.z - s.z; d = hyp(nx, nz); const m = r + s.r; if (d >= m || d < 1e-5) continue; nx /= d; nz /= d; p.x += nx * (m - d); p.z += nz * (m - d); }
    else {
      if (y > s.h || y < s.y0) continue;
      const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1); nx = p.x - cx; nz = p.z - cz; d = hyp(nx, nz);
      if (d >= r) continue;
      if (d < 1e-5) { const a = p.x - s.x0, b = s.x1 - p.x, c = p.z - s.z0, e = s.z1 - p.z, m = Math.min(a, b, c, e); nx = nz = 0; if (m === a) nx = -1; else if (m === b) nx = 1; else if (m === c) nz = -1; else nz = 1; p.x += nx * (m + r); p.z += nz * (m + r); }
      else { nx /= d; nz /= d; p.x += nx * (r - d); p.z += nz * (r - d); }
    }
    hit.n++; hit.x += nx; hit.z += nz;
  }
  if (hit.n) { const l = hyp(hit.x, hit.z) || 1; hit.x /= l; hit.z /= l; }
  return hit.n > 0;
}
const freeSpot = (x, z, r) => { for (const s of near(x, z)) { if (s.c) { if (hyp(x - s.x, z - s.z) < r + s.r) return false; } else if (x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r) return false; } return true; };

const ISLE = { x: -120, z: 335 };
function landH(x, z) {
  let h;
  const wob = 5 * Math.sin(x * 0.02) + 3 * Math.sin(x * 0.053 + 1);
  if (x > 320) h = -7.5;
  else {
    const zz = z + wob * sstep(72, 100, z);
    h = z < 72 ? 0 : zz < 118 ? -(zz - 72) * 0.0153 : Math.max(-8, SEA - (zz - 118) * 0.055);
    if (z > 72) h = Math.min(h, 0);
    const d = hyp(Math.max(0, -326 - z), Math.max(0, -346 - x));
    if (d > 0) h += 48 * sstep(6, 170, d) * (0.72 + 0.2 * Math.sin(x * 0.021 + z * 0.013) + 0.12 * Math.sin(z * 0.037 - x * 0.02)) * (1 - sstep(40, 100, z)) * (1 - sstep(220, 316, x));
    if (x > 296 && z > 72) h = Math.min(h, lerp(h, -7.5, sstep(296, 320, x)));
  }
  const di = hyp(x - ISLE.x, z - ISLE.z); if (di < 80) h = Math.max(h, -8 + 12.5 * (1 - sstep(8, 72, di)));
  return h;
}
const SLABS = [];
for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) SLABS.push({ x0: XR[i] + RW, x1: XR[i + 1] - RW, z0: ZR[j] + RW, z1: ZR[j + 1] - RW, i, j, k: KIND[j][i] });
const PROM = { x0: -336, x1: 320, z0: 56, z1: 72 }, QUAY = { x0: 291, x1: 320, z0: -318, z1: 72 };
const PIER = { x: -40, z0: 70, z1: 172 }, COURT = { x: -215, z: 87, hoopZ: 95.2 };
platforms.push({ x0: 318, x1: 396, z0: -4, z1: 4, y: 0.3 }, { x0: 343, x1: 347, z0: 4, z1: 28, y: 0.3 }, { x0: 373, x1: 377, z0: 4, z1: 28, y: 0.3 }, { x0: 373, x1: 377, z0: -30, z1: -4, y: 0.3 },
  { x0: PIER.x - 7, x1: PIER.x + 7, z0: 70, z1: 172, y: 0.45 }, { x0: PIER.x - 24, x1: PIER.x + 24, z0: 168, z1: 208, y: 0.45 },
  { x0: COURT.x - 8, x1: COURT.x + 8, z0: 78, z1: 98, y: 0.16 }, { x0: ISLE.x - 3, x1: ISLE.x + 3, z0: ISLE.z - 62, z1: ISLE.z - 30, y: 0.2 });
function groundH(x, z) {
  for (const p of platforms) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return Math.max(p.y, landH(x, z));
  if (x > -342 && x < 320 && z > -322 && z < 72) {
    if (z >= 56 || x >= 291) return 0.14;
    for (let i = 0; i < 7; i++) if (x > XR[i] + RW && x < XR[i + 1] - RW) { for (let j = 0; j < 4; j++) if (z > ZR[j] + RW && z < ZR[j + 1] - RW) return 0.14; break; }
    return 0;
  }
  return landH(x, z);
}
const onRoad = (x, z) => x > -337 && x < 292 && z > -317 && z < 57 && groundH(x, z) === 0;
const surface = (x, z) => { if (x > -342 && x < 320 && z > -322 && z < 72) return 0; for (const p of platforms) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return 0; return 1; };

/* ── חזיתות: צבע + מפת חומר (גובה / חספוס / זכוכית), וחדרים אמיתיים מאחורי החלונות ── */
function facade(style) {
  const shop = style === 4, N = 8, S_ = 128, NY = shop ? 1 : 8, HH = shop ? 144 : 128, a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = N * S_; a.height = b.height = shop ? 128 : NY * S_;
  const g = a.getContext('2d'), m = b.getContext('2d'), r = mulberry(50 + style); if (shop) { g.scale(1, 128 / 144); m.scale(1, 128 / 144); }
  g.fillStyle = '#f2efe8'; g.fillRect(0, 0, 4096, 4096); const M = (h, ro, gl) => `rgb(${h * 255 | 0},${ro * 255 | 0},${gl * 255 | 0})`, wallM = M(.6, .9, 0); m.fillStyle = wallM; m.fillRect(0, 0, 4096, 4096);
  const R_ = (x, y, w, h, c, mt) => { g.fillStyle = c; g.fillRect(x, y, w, h); if (mt) { m.fillStyle = mt; m.fillRect(x, y, w, h); } }, GL = M(.3, .06, 1), FR = M(.45, .4, 0);
  const win = (x, y, w, h, nx, ny, fr) => { R_(x - 5, y - 5, w + 10, h + 10, fr, FR); R_(x, y, w, h, '#10181a', GL); for (let i = 1; i < nx; i++) R_(x + w * i / nx - 2, y, 4, h, fr, FR); for (let i = 1; i < ny; i++) R_(x, y + h * i / ny - 2, w, 4, fr, FR); const q = g.createLinearGradient(0, y - 5, 0, y + 14); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); };
  for (let y = 0; y < NY; y++) for (let x = 0; x < N; x++) {
    const X = x * S_, Y = y * S_;
    for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(80,66,50,${r() * .05})`; g.beginPath(); g.ellipse(X + r() * S_, Y + r() * HH, 8 + r() * 34, 6 + r() * 26, 0, 0, TAU); g.fill(); }
    if (style === 0) {
      R_(X, Y + 122, 128, 6, '#d9d3c6', M(.85, .9, 0)); const arch = (c, o, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(X + 42 - o, Y + 100 + o); c.lineTo(X + 42 - o, Y + 46); c.arc(X + 64, Y + 46, 22 + o, PI, 0); c.lineTo(X + 86 + o, Y + 100 + o); c.fill(); };
      arch(g, 8, '#fbf7ee'); arch(m, 8, M(.85, .85, 0)); arch(g, 3, '#5b4a3a'); arch(m, 3, FR); arch(g, 0, '#10181a'); arch(m, 0, GL); R_(X + 62, Y + 26, 4, 74, '#5b4a3a', FR); R_(X + 42, Y + 62, 44, 3, '#5b4a3a', FR); R_(X + 32, Y + 104, 64, 6, '#e9e3d6', M(1, .85, 0));
      if (r() < .8) for (const q of [18, 92]) { R_(X + q, Y + 34, 18, 68, '#7d8a80', M(.8, .7, 0)); for (let k = 0; k < 11; k++) { R_(X + q + 2, Y + 37 + k * 6, 14, 2, '#4f5a53', M(.55, .8, 0)); } }
      if (r() < .3) { g.strokeStyle = 'rgba(70,58,44,.30)'; g.lineWidth = 1.3; g.beginPath(); let cx = X + r() * 128, cy = Y; g.moveTo(cx, cy); for (let k = 0; k < 9; k++) g.lineTo(cx += (r() - .5) * 16, cy += 9); g.stroke(); }
    } else if (style === 1) {
      win(X + 14, Y + 22, 100, 100, 3, 1, r() < .5 ? '#e6e4de' : '#3a3d3e'); if (r() < .3) { R_(X + 100, Y + 2, 26, 17, '#dcdcd6', M(1, .5, 0)); for (let k = 0; k < 4; k++) R_(X + 103, Y + 5 + k * 3.4, 20, 1.3, '#8b8d89'); }
    } else if (style === 2) {
      R_(X, Y + 16, 128, 100, '#141c1f', GL); R_(X, Y, 128, 16, '#c9c7bf', M(.7, .5, 0)); R_(X, Y + 116, 128, 12, '#b9b7af', M(.8, .5, 0)); for (const q of [0, 42.6, 85.3]) R_(X + q - 1.5, Y + 16, 4, 100, '#6d7374', M(.75, .35, 0)); R_(X, Y + 84, 128, 3, '#6d7374', M(.75, .35, 0));
    } else if (style === 3) {
      for (let k = 0; k < 16; k++) { R_(X + k * 8, Y, 4, 128, k % 2 ? '#e4e1d8' : '#d6d2c8', M(.85, .55, 0)); m.fillStyle = M(.45, .55, 0); m.fillRect(X + k * 8 + 4, Y, 4, 128); } for (let k = 0; k < 5; k++) if (r() < .5) { const h = 30 + r() * 90, xx = X + r() * 120, q = g.createLinearGradient(0, Y, 0, Y + h); q.addColorStop(0, 'rgba(120,62,30,.42)'); q.addColorStop(1, 'rgba(120,62,30,0)'); g.fillStyle = q; g.fillRect(xx, Y, 5 + r() * 9, h); } if (y % 2 === 0) win(X + 14, Y + 28, 100, 34, 4, 1, '#59605e');
    } else {
      R_(X, 0, 128, 12, '#d8d2c4', M(.8, .8, 0)); R_(X, 132, 128, 12, '#9c958a', M(.75, .8, 0)); const t = x % 8;
      if (t === 1 || t === 5) { R_(X + 34, 26, 60, 118, '#4a3526', M(.7, .5, 0)); R_(X + 40, 32, 24, 60, '#6b4c34', M(.5, .5, 0)); R_(X + 66, 32, 24, 60, '#6b4c34', M(.5, .5, 0)); R_(X + 40, 98, 24, 40, '#6b4c34', M(.5, .5, 0)); R_(X + 66, 98, 24, 40, '#6b4c34', M(.5, .5, 0)); R_(X + 61, 88, 6, 12, '#c9b27a', M(1, .2, 0)); }
      else if (t === 6) { R_(X + 8, 22, 112, 116, '#a7aca9', M(.6, .45, 0)); for (let k = 0; k < 19; k++) { R_(X + 8, 23 + k * 6, 112, 2, '#7d8280', M(.35, .5, 0)); } if (r() < 2) { g.fillStyle = 'rgba(60,90,96,.55)'; g.font = 'italic 700 34px Arial'; g.fillText('~TLR~', X + 18, 100); } }
      else if (t === 3) { win(X + 6, 24, 72, 104, 1, 1, '#2b2e2f'); win(X + 86, 24, 36, 112, 1, 1, '#2b2e2f'); R_(X + 89, 82, 3, 20, '#d8d8d2', M(1, .2, 0)); }
      else win(X + 6, 24, 116, 102, 2, 1, t % 2 ? '#2b2e2f' : '#d9d6cd');
    }
    const q = g.createLinearGradient(0, Y + HH - 26, 0, Y + HH); q.addColorStop(0, 'rgba(70,58,42,0)'); q.addColorStop(1, `rgba(70,58,42,${.08 + r() * .10})`); g.fillStyle = q; g.fillRect(X, Y + HH - 26, 128, 26); if (r() < .4) { const xx = X + r() * 110, h = 40 + r() * 60, q2 = g.createLinearGradient(0, Y, 0, Y + h); q2.addColorStop(0, 'rgba(60,54,44,.22)'); q2.addColorStop(1, 'rgba(60,54,44,0)'); g.fillStyle = q2; g.fillRect(xx, Y, 3 + r() * 10, h); }
  }
  const mk = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }, mt = mk(b);
  const mat = new T.MeshStandardMaterial({ map: mk(a, 1), roughnessMap: mt, roughness: 1, bumpMap: mt, bumpScale: 2.2, vertexColors: true, metalness: 0 });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uNight, uNoise }); sh.vertexShader = 'varying vec3 vWP;varying vec3 vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP=position;vWN=normal;');
    sh.fragmentShader = 'uniform float uNight;uniform sampler2D uNoise;varying vec3 vWP;varying vec3 vWN;float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}\n' + sh.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
    { vec4 ms=texture2D(roughnessMap,vRoughnessMapUv);vec3 N=normalize(vWN);vec3 Tn=vec3(N.z,0.,-N.x);vec2 wq=vec2(dot(vWP,Tn),vWP.y);vec4 n1=texture2D(uNoise,wq*.045),n2=texture2D(uNoise,wq*vec2(.35,.09)),n3=texture2D(uNoise,wq*1.2);
      float gr=(.74+.36*n1.r)*(.86+.2*n2.r)*(.93+.12*n3.g);gr*=mix(.62,1.,smoothstep(.1,1.6+n1.r*1.6,vWP.y));diffuseColor.rgb*=mix(vec3(gr),vec3(1.),ms.b);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.74,.64),smoothstep(.55,.75,n1.a)*.5);
      if(ms.b>.5){ vec2 cu=vMapUv*vec2(8.,${shop ? '1.' : '8.'});vec2 cell=floor(cu),o=fract(cu);vec3 V=normalize(vWP-cameraPosition);vec3 d=vec3(dot(V,Tn)/4.,V.y/${shop ? '4.2' : '3.2'},-dot(V,N)/${shop ? '6.' : '4.5'});d+=vec3(1e-4);
        vec3 t3=(step(vec3(0.),d)-vec3(o,0.))/d;float tm=min(min(t3.x,t3.y),t3.z);vec3 h=vec3(o,0.)+d*tm;float s0=fract(vColor.r*37.7+vColor.b*11.3),r1=hh(cell+s0),r2=hh(cell*1.7+s0+3.1),r3=hh(cell*2.3+s0+8.7);
        vec3 wc=mix(vec3(.62,.55,.45),vec3(.50,.58,.58),r1)*(.7+.5*r3);vec3 ic;if(tm==t3.z){ic=wc*.85;vec2 e=h.xy*vec2(${shop ? '9.,6.' : '5.,4.'});vec2 ei=floor(e);float rr=hh(ei+r1*50.);${shop ? 'float sh=step(.12,fract(e.y))*step(h.y,.72);ic=mix(ic*.45,mix(vec3(.55,.30,.18),mix(vec3(.75,.68,.5),vec3(.2,.36,.38),fract(rr*7.)),fract(rr*3.))*(.4+.8*rr),sh*step(.10,fract(e.x)));' : 'ic=mix(ic,vec3(.20,.14,.10)+.25*r3,step(h.y,.34)*step(.25,fract(h.x*1.+r1))*step(.15,rr));ic=mix(ic,vec3(.30,.34,.30)*rr,step(.70,rr)*step(.5,h.y)*step(h.y,.75)*step(.2,fract(e.x)));'}}else if(tm==t3.y){ic=d.y>0.?wc*1.15:vec3(.26,.19,.13)*(.7+.5*r1);}else ic=wc*.62;
        float la=1./(1.+5.*dot((h-vec3(.5,.9,.45))*vec3(1.,.8,1.),(h-vec3(.5,.9,.45))*vec3(1.,.8,1.)));float deep=mix(1.,.28,h.z);${shop ? '' : `float cw=.08+.34*r2;float cur=step(o.x,cw)+step(1.-cw,o.x);if(r3>.86)cur=1.;if(cur>.5&&r1>.22){float fo=.80+.20*sin(o.x*46.)*clamp(1.-fwidth(o.x)*14.,0.,1.);ic=mix(vec3(.72,.67,.58),vec3(.55,.5,.44),r2)*fo;deep=1.;la=.6;}`}
        float lit=step(${[0, 1, 2, 3].includes(style) ? ['.56', '.50', '.58', '.75'][style] : '.22'},r2*.6+r3*.4);vec3 lc=mix(vec3(1.,.66,.34),vec3(1.,.86,.66),r1);
        totalEmissiveRadiance+=ic*mix(vec3(.30,.32,.33)*deep,lc*lit*la*${shop ? '3.4' : '2.6'}+vec3(.004,.006,.008),smoothstep(.15,.75,uNight));diffuseColor.rgb=vec3(${style === 2 ? '.24,.31,.32' : '.02,.025,.026'});metalnessFactor=${style === 2 ? '.72' : '.0'};roughnessFactor=.045+.05*n1.r; } }`);
  }; mat.customProgramCacheKey = () => 'wall' + style; return mat;
}
/* שילוט חנויות מקורי */
const SHOPS = ['קפה קצה הרציף', 'מכולת אלמוג', 'ספרי הגאות', 'מספרת לולה', 'פלאפל השחף', 'תיקוני נעליים', 'בית מרקחת הטיילת', 'דגים טריים', 'גלידה שתי כפות', 'תקליטים ומחטים', 'פרחי הלגונה', 'אופטיקה אופק', 'מאפה וחצי', 'כלי בית זהבי', 'סטודיו לצילום', 'משלוח חוצות'];
const signCv = document.createElement('canvas'); signCv.width = 1024; signCv.height = 1024; const signTx = new T.CanvasTexture(signCv); signTx.colorSpace = T.SRGBColorSpace; signTx.anisotropy = 8;
function drawShopSigns() { const g = signCv.getContext('2d'), bg = ['#20353a', '#8c3b26', '#d9cdb4', '#1f5a56', '#30302e', '#b98a3a']; SHOPS.forEach((n, i) => { const x = i % 2 * 512, y = (i >> 1) * 128, c = bg[i % 6]; g.fillStyle = c; g.fillRect(x, y, 512, 128); g.fillStyle = c === '#d9cdb4' ? '#26302f' : '#f3e8d0'; g.font = `700 ${i % 3 ? 76 : 58}px ${i % 3 ? 'Karantina' : 'Assistant'},Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(n, x + 256, y + 66, 470); g.fillStyle = 'rgba(40,30,20,.12)'; g.fillRect(x, y + 112, 512, 16); }); signTx.needsUpdate = true; }
drawShopSigns();
const signMat = new T.MeshStandardMaterial({ map: signTx, roughness: .5, vertexColors: true, emissive: 0xffffff, emissiveMap: signTx, emissiveIntensity: 0 });
const wallMats = [0, 1, 2, 3, 4].map(facade).concat(signMat);

/* ── צ'אנקים: כל בלוק נבנה לכמה רשתות בלבד ── */
const chunks = {};
const chunk = k => chunks[k] || (chunks[k] = { prop: new Geo(), wall: [0, 1, 2, 3, 4, 5].map(() => new Geo(true)) });
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const FH = 3.2, SH = 4.2, CW = 4;
function walls(ch, style, cx, cz, w, d, y0, h, col) {
  const g = ch.wall[style], x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y0 + h;
  const tw = CW * 8, th = style === 4 ? SH : FH * 8, ou = (R() * 8 | 0) / 8, ov = style === 4 ? 0 : (R() * 8 | 0) / 8;
  const face = (a, b, L) => { const u = L / tw, v = h / th; g.quad(V3(a[0], y0, a[1]), V3(b[0], y0, b[1]), V3(b[0], y1, b[1]), V3(a[0], y1, a[1]), col, [[ou, ov], [ou + u, ov], [ou + u, ov + v], [ou, ov + v]]); };
  face([x0, z1], [x1, z1], w); face([x1, z0], [x0, z0], w); face([x1, z1], [x1, z0], d); face([x0, z0], [x0, z1], d);
}
const tuft = (g, x, y, z, r) => { g.sph(x, y + r * .5, z, r, pick(PAL.leaf), 0, .8); if (R() < .4) g.sph(x + r * .3, y + r * 1.0, z, r * .35, pick(PAL.bloom), 0); };
const STY = { O: 0, V: 0, A: 1, H: 1, T: 2, I: 3, W: 3 };
function building(ch, cx, cz, w, d, fl, k) {
  w = Math.max(8, Math.round(w / 4) * 4); d = Math.max(8, Math.round(d / 4) * 4);
  const st = STY[k], col = C(pick(PAL.wall[k])), tile = pick(PAL.tile), g = ch.prop, y0 = 0.14;
  const indus = st === 3; let y = y0;
  if (k === 'V') fl++; else if (!indus) { walls(ch, 4, cx, cz, w, d, y, SH, col); y += SH; g.box(cx, y + .12, cz, w + .7, .34, d + .7, C(tile)); y += .29; } // פס אריחים מעל קומת הרחוב
  let cw = w, cd = d, left = fl, ox = cx, oz = cz; const dir = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
  while (left > 0) {
    const terr = (k === 'H' || k === 'A' || k === 'T') && left > 3 && cw > 12 && cd > 12;
    const n = terr ? Math.max(2, Math.ceil(left * rr(.35, .6))) : left, h = n * FH;
    walls(ch, st, ox, oz, cw, cd, y, h, col); if (st === 1) for (let f = 0; f < n; f++) for (const q of [-1, 1]) { const bz = oz + q * (cd / 2 + .55), yy = y + f * FH; g.box(ox, yy + .02, bz, cw, .16, 1.1, C(0xe9e4da)); g.box(ox, yy + .62, bz + q * .5, cw, .06, .07, C(0x4a4f50)); g.box(ox, yy + .36, bz + q * .5, cw, .5, .03, C(k === 'H' ? 0x9fb4b2 : 0xd8d2c6)); if (cw <= 24) for (let e = 0; e <= cw / 8; e++) g.box(ox - cw / 2 + e * 8, yy + FH / 2, bz, .12, FH, 1.05, col); } y += h; left -= n;
    g.box(ox, y + .05, oz, cw + .3, .3, cd + .3, C(0xf3ead8)); // גג
    if (left > 0) { // נסיגה מדורגת עם גינה
      const px = ox, pz = oz, pw = cw, pd = cd;
      if (dir[0]) { cw -= 4; ox -= dir[0] * 2; } else { cd -= 4; oz -= dir[1] * 2; }
      for (let q = 0; q < 6; q++) { const t = (q + .5) / 6 - .5; dir[0] ? tuft(g, px + dir[0] * (pw / 2 - 1), y + .2, pz + t * pd * .9, rr(.6, 1.1)) : tuft(g, px + t * pw * .9, y + .2, pz + dir[1] * (pd / 2 - 1), rr(.6, 1.1)); }
    }
  }
  const top = y;
  if (indus || (k === 'O' && R() < .55)) { // גג קמור
    const n = Math.max(1, Math.round(cw / 9)), s = cw / n, vault = prim('vault', () => new T.CylinderGeometry(1, 1, 1, 14, 1, false, -PI / 2, PI).rotateX(-PI / 2));
    for (let q = 0; q < n; q++) g.add(vault, mat4(ox - cw / 2 + s * (q + .5), y + .1, oz, s * .48, s * .26, cd), C(indus ? 0xc9d2c8 : tile));
  } else {
    for (const [a, b, e, f] of [[0, 1, cw, .3], [0, -1, cw, .3], [1, 0, .3, cd], [-1, 0, .3, cd]]) g.box(ox + a * (cw / 2 - .1), y + .55, oz + b * (cd / 2 - .1), e, 1, f, col);
    if (k === 'T') { const s = Math.min(cw, cd); g.cyl(ox, y + 2.4, oz, s * .34, 4.4, C(0xf3ead8), 16); g.cyl(ox, y + 4.7, oz, s * .4, .5, C(tile), 16); g.cyl(ox, y + 9, oz, .16, 9, C(0xe9e4d4), 5); g.sph(ox, y + 13.7, oz, .42, C(0xffa24a, 1.6), 1); }
    else for (let q = 0; q < 5; q++) tuft(g, ox + rr(-.38, .38) * cw, y + .2, oz + rr(-.38, .38) * cd, rr(.6, 1.3));
    if (k === 'O' || k === 'A') { const tx = ox + cw * .25, tz = oz - cd * .25; g.cyl(tx, y + 2, tz, 1.1, 1.8, C(0xb98a5c), 9); g.cyl(tx, y + 3.2, tz, 1.3, .7, C(tile), 9, .1); for (const s of [-1, 1]) g.box(tx + s * .7, y + .7, tz, .15, 1.2, .15, C(0x6d5a48)); }
    if (k === 'H') { g.box(ox - cw * .2, y + 2.6, oz, cw * .4, .16, cd * .6, C(0xf4ead6)); for (let q = 0; q < 5; q++) g.box(ox - cw * .38 + q * cw * .09, y + 2.75, oz, .2, .2, cd * .66, C(0xb77a48)); for (const [a, b] of [[-.38, -.28], [-.02, -.28], [-.38, .28], [-.02, .28]]) g.box(ox + a * cw, y + 1.4, oz + b * cd, .2, 2.5, .2, C(0xb77a48)); }
  }
  if (!indus && k !== 'V') for (const q of [-1, 1]) for (let e = 0; e < w / 8 - .4; e++) if (R() < .7) { const i = R() * 16 | 0, u = i % 2 * .5, v = 1 - (i >> 1) / 8, X = cx - w / 2 + 4 + e * 8 + rr(-.5, .5), Z = cz + q * (d / 2 + .1), hw = 1.9; ch.wall[5].quad(V3(X - q * hw, 3.58, Z), V3(X + q * hw, 3.58, Z), V3(X + q * hw, 4.5, Z), V3(X - q * hw, 4.5, Z), C(0xffffff), [[u, v - .125], [u + .5, v - .125], [u + .5, v], [u, v]]); }
  if (!indus && k !== 'V') for (const [nx, nz, L] of [[0, 1, w], [0, -1, w], [1, 0, d], [-1, 0, d]]) if (R() < (k === 'O' ? .75 : .45)) { // סוככי מפרש
    const c1 = pick(PAL.tile), aw = Math.min(L * .4, 6), bx = cx + nx * (w / 2 + .75), bz = cz + nz * (d / 2 + .75), sg = Math.round(aw / 1.2);
    for (let q = 0; q < sg; q++) { const t = (q + .5) / sg - .5; g.box(bx + (nz ? t * aw : 0), 3.2, bz + (nx ? t * aw : 0), nx ? 1.7 : aw / sg, .09, nz ? 1.7 : aw / sg, C(q % 2 ? 0xf8f0df : c1), 0, nz * .3, -nx * .3); }
  }
  addSolid(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, top); bRects.push([cx - w / 2, cz - d / 2, w, d]);
  return top;
}
/* צמחייה: אינסטנסים */
const palms = [], blooms = [], bushes = [], lampPos = [], lampGlow = [];
const palm = (x, z, y = 0.14, s = 1) => { palms.push([x, y, z, s * rr(.85, 1.2), rr(0, TAU)]); addTrunk(x, z, .32).palm = 1; };
const bloomTree = (x, z, y = .14) => { blooms.push([x, y, z, rr(.8, 1.25), rr(0, TAU)]); addTrunk(x, z, .4); };
const bush = (x, z, y = .14, s = 1) => bushes.push([x, y, z, s * rr(.7, 1.3), rr(0, TAU)]);
const lamp = (x, z, dx, dz, y = .14) => { lampPos.push([x, y, z, Math.atan2(dx, dz)]); lampGlow.push([x + dx * 1.6, z + dz * 1.6, y]); };

function lots(ch, b, k) { // שתי שורות מגרשים בכל בלוק
  const x0 = b.x0 + SW + .3, x1 = b.x1 - SW - .3, z0 = b.z0 + SW + .3, z1 = b.z1 - SW - .3, D = z1 - z0, dep = k === 'T' ? Math.min(28, D / 2 - 3) : Math.min(D / 2 - 3, k === 'H' ? 28 : 24);
  for (const s of [0, 1]) {
    let x = x0; const cz = s ? z1 - dep / 2 : z0 + dep / 2;
    while (x1 - x > 9) {
      let w = Math.round(rr(k === 'O' ? 12 : 18, k === 'O' ? 20 : 30) / 4) * 4; if (x1 - x - w < 12) w = Math.floor((x1 - x) / 4) * 4;
      const fl = { O: 1 + (R() * 3 | 0), A: 3 + (R() * 4 | 0), T: 8 + (R() * 12 | 0), H: s ? 3 + (R() * 4 | 0) : 5 + (R() * 6 | 0), I: 2 + (R() * 2 | 0), W: 2 + (R() * 2 | 0) }[k];
      const d = Math.floor(dep / 4) * 4, zc = s ? z1 - d / 2 : z0 + d / 2; building(ch, x + w / 2, zc, w - (R() < .5 ? 0 : 4), d, fl, k); x += w + (R() < .35 ? 3 : 0);
    }
  }
  const cy = (z0 + z1) / 2; ch.prop.floor(b.x0 + (b.x1 - b.x0) / 2, .16, cy, x1 - x0, D - dep * 2, C(k === 'I' || k === 'W' ? 0xb7a993 : 0x86a860));
  for (let q = 0; q < 6; q++) { const x = rr(x0 + 4, x1 - 4), z = cy + rr(-.3, .3) * (D - dep * 2); if (freeSpot(x, z, 1.2)) k === 'I' || k === 'W' ? crate(ch.prop, x, z) : (R() < .5 ? palm(x, z) : bush(x, z)); }
}
function crate(g, x, z) { const s = rr(1, 1.8); g.box(x, .14 + s / 2, z, s, s, s, C(pick([0xb98a5c, 0xa8794c, 0x6f8f86])), 0); addSolid(x - s / 2, x + s / 2, z - s / 2, z + s / 2, s); }
/* בית שאפשר להיכנס אליו: סלון, חדר שינה וחדר עבודה עם כספת */
const HOUSES = [];
function house(ch, cx, cz) {
  const g = ch.prop, H = 3.1, wall = C(0xe9dfcc), out = C(pick([0xe4c9a4, 0xd9d3c2, 0xcfd6cb])), wood = C(0x6d4a30), dk = C(0x2b3032), B = (x, y, z, w, h, d, c, ry = 0) => g.box(cx + x, y + .16, cz + z, w, h, d, c, ry), W = (x, z, w, d) => { B(x, H / 2, z, w, H, d, wall); addSolid(cx + x - w / 2, cx + x + w / 2, cz + z - d / 2, cz + z + d / 2, H + 1); }, S_ = (x, z, w, d, h) => addSolid(cx + x - w / 2, cx + x + w / 2, cz + z - d / 2, cz + z + d / 2, h);
  W(0, -5.9, 16, .2); W(-7.9, 0, .2, 12); W(7.9, 0, .2, 12); W(-4.4, 5.9, 7.2, .2); W(4.4, 5.9, 7.2, .2); B(0, 2.75, 5.9, 1.7, .7, .2, wall); W(2, 5, .15, 2.4); W(2, .4, .15, 3.4); W(2, -5.2, .15, 1.4); B(2, 2.75, 3, .15, .7, 1.8, wall); B(2, 2.75, -2.9, .15, .7, 3.2, wall); W(5, -.6, 6, .15);
  const w = ch.wall[0], q = (a, b) => { const L = hyp(b[0] - a[0], b[1] - a[1]); w.quad(V3(cx + a[0], .14, cz + a[1]), V3(cx + b[0], .14, cz + b[1]), V3(cx + b[0], 3.6, cz + b[1]), V3(cx + a[0], 3.6, cz + a[1]), out, [[0, 0], [L / 32, 0], [L / 32, .125], [0, .125]]); };
  q([-8.05, 6.05], [-.9, 6.05]); q([.9, 6.05], [8.05, 6.05]); q([8.05, 6.05], [8.05, -6.05]); q([8.05, -6.05], [-8.05, -6.05]); q([-8.05, -6.05], [-8.05, 6.05]); B(0, 3.05, 6.05, 1.8, .8, .06, out); B(0, H + .16, 0, 16.4, .24, 12.4, C(0xd8d0c0)); for (const [x, z, a, d] of [[0, 6.1, 16.4, .22], [0, -6.1, 16.4, .22], [8.1, 0, .22, 12.4], [-8.1, 0, .22, 12.4]]) B(x, H + .5, z, a, .6, d, out); B(0, 2.75, 7, 3.2, .12, 1.9, wood); for (const s of [-1.4, 1.4]) B(s, 1.35, 7.8, .12, 2.7, .12, wood);
  g.floor(cx, .172, cz, 15.8, 11.8, C(0x8c6a48)); for (let i = -7; i < 8; i++) g.floor(cx + i * 1.05, .176, cz, .02, 11.8, C(0x5e452e)); g.floor(cx - 3.6, .18, cz + .6, 4.4, 3.2, C(0x35524f)); for (const [x, z] of [[-3.5, 0], [5, 3], [5, -3.4]]) B(x, H - .04, z, 1, .05, .5, C(0xffe6c0, 1.3));
  B(-3.6, .32, 2.7, 3, .4, 1, C(0x5c6a63)); B(-3.6, .7, 3.15, 3, .6, .25, C(0x5c6a63)); S_(-3.6, 2.8, 3, 1.1, 1); B(-3.6, .28, .7, 1.4, .08, .8, wood); B(-3.6, .3, -1.5, 2.4, .5, .5, wood); S_(-3.6, -1.5, 2.4, .5, .8); B(-5.4, .5, -5.3, 4.6, .95, .7, C(0xd9d4c8)); B(-5.4, 1, -5.3, 4.7, .06, .8, dk); S_(-5.4, -5.3, 4.6, .8, 1); B(-.6, .95, -5.4, .8, 1.9, .7, C(0xc9cdca)); S_(-.6, -5.4, .8, .7, 2);
  B(6.4, .3, 3.2, 2.6, .5, 2, wood); B(6.3, .6, 3.2, 2.4, .2, 1.9, C(0xe4ded0)); B(7.3, .74, 3.2, .5, .14, 1.5, C(0xf0ece2)); B(5.7, .68, 3.2, 1.4, .12, 1.95, C(0x7d3f34)); S_(6.4, 3.2, 2.6, 2, 1); B(4.3, .45, 5.5, 1.6, .9, .5, wood); S_(4.3, 5.5, 1.6, .5, 1); B(4.9, .72, -3.2, 1.6, .06, .8, wood); for (const s of [-.7, .7]) B(4.9 + s, .36, -3.2, .06, .7, .7, dk); S_(4.9, -3.2, 1.6, .8, .9); for (let k = 0; k < 4; k++) { B(3.1, .5 + k * .5, -5.65, 1.6, .05, .3, wood); for (let e = 0; e < 7; e++) B(2.5 + e * .19, .66 + k * .5, -5.65, .1, .26, .2, C(pick([0x7d3f34, 0x35524f, 0xb59455, 0x3a4660]))); }
  const mk = f => { const e = new Geo(); f(e); const m = mesh(e); scene.add(m); return m; }, at = (m, x, y, z) => { m.position.set(cx + x, y + .16, cz + z); return m; }, door = at(mk(e => { e.box(.8, 1.2, 0, 1.6, 2.4, .08, C(0x7a4b30)); e.ball(1.42, 1.1, .08, .05, C(0xc9a75a)); }), -.8, 0, 5.95);
  const safe = at(mk(e => { e.box(0, .45, 0, .8, .9, .7, C(0x3c4446)); e.box(0, .45, .36, .7, .8, .04, C(0x59625f)); e.cyl(-.08, .5, .4, .1, .06, C(0xc9cfcd), 18, null, PI / 2); e.box(.2, .5, .4, .05, .2, .05, C(0xc9cfcd)); }), 7.2, 0, -5.4); S_(7.2, -5.4, .8, .7, 1);
  const items = [[at(mk(e => { e.box(0, .4, 0, 1.5, .85, .05, dk); e.box(0, .42, .03, 1.42, .76, .01, C(0x0a0d0e)); }), -3.6, .55, -1.5), -3.6, -.9, 260, 'טלוויזיה'], [at(mk(e => { e.box(0, .1, 0, .4, .2, .28, C(0x6b2f28)); e.ball(0, .22, 0, .06, C(0xffd98a, .3)); }), 4.3, .9, 5.5), 4.3, 4.7, 480, 'קופסת תכשיטים'], [at(mk(e => { e.box(0, 0, 0, 1.2, .9, .05, C(0xb08a4a)); e.box(0, 0, .03, 1.05, .75, .02, C(0x2c6f73)); e.box(-.1, -.1, .045, .5, .3, .01, C(0xd9834a)); }), 5.2, 1.7, -5.75), 5.2, -5, 390, 'ציור מקורי'], [at(mk(e => { e.box(0, .02, 0, .42, .03, .3, C(0x8d9294)); e.box(0, .16, -.14, .42, .28, .02, C(0x1a2022)); }), 4.9, .76, -3.2), 4.9, -2.4, 210, 'מחשב נייד']].map(([m, x, z, n, name]) => ({ m, x: cx + x, z: cz + z, n, name }));
  HOUSES.push({ i: HOUSES.length, cx, cz, x: cx, z: cz + 7.4, door, solid: S_(0, 5.9, 1.7, .3, 5), safe: { x: cx + 7, z: cz - 4.5, m: safe }, items, bed: [cx + 6.2, cz + 3.2], walk: [[cx - 5.8, cz + .8], [cx - 1, cz + 1], [cx - 1, cz - 3.6], [cx - 5.8, cz - 3.6]] }); bRects.push([cx - 8, cz - 6, 16, 12]);
}
function villas(ch, b) {
  const g = ch.prop; g.floor((b.x0 + b.x1) / 2, .155, (b.z0 + b.z1) / 2, b.x1 - b.x0 - 2 * SW, b.z1 - b.z0 - 2 * SW, C(0x8db35f));
  const W = (b.x1 - b.x0 - 2 * SW) / 2, D = (b.z1 - b.z0 - 2 * SW) / 2;
  for (const i of [0, 1]) for (const j of [0, 1]) {
    const cx = b.x0 + SW + W * (i + .5), cz = b.z0 + SW + D * (j + .5), out = j ? 1 : -1;
    if (i && j) house(ch, cx - 4, cz + 5); else building(ch, cx - 4, cz + out * 5, 16, 12, 1, 'V'); building(ch, cx + 9, cz + out * 3, 8, 12, 0, 'V');
    const pz = cz - out * 11; g.box(cx, .2, pz, 14, .14, 8, C(0xf4ead6)); g.box(cx, .24, pz, 12, .12, 6, C(0x35c1b5, .35)); poolRects.push([cx - 6, pz - 3, 12, 6]);
    for (const q of [-1, 1]) { g.box(cx + q * 9, .5, pz, .8, .25, 2, C(pick(PAL.tile))); }
    palm(cx + 14, cz - out * 12); palm(cx - 14, cz - out * 9); for (let q = 0; q < 5; q++) { const x = cx + rr(-16, 16), z = cz + out * (D / 2 - 1.4); bush(x, z); } bloomTree(cx - 15, cz + out * 2);
  }
}
const FG = { fountain: null };
function park(ch, b) {
  const g = ch.prop, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; g.floor(cx, .155, cz, b.x1 - b.x0 - 2 * SW, b.z1 - b.z0 - 2 * SW, C(0x7fae58));
  g.floor(cx, .165, cz, 5, b.z1 - b.z0, C(0xeedcba)); g.floor(cx, .166, cz, b.x1 - b.x0, 5, C(0xeedcba)); g.cyl(cx, .16, cz, 13, .06, C(0xeedcba), 24);
  g.cyl(cx, .5, cz, 6, .8, C(0xf4ead6), 20); g.cyl(cx, .93, cz, 5.4, .06, C(0x35c1b5, .5), 20); g.cyl(cx, 1.6, cz, 1, 2.6, C(PAL.tile[1]), 10, .5); g.cyl(cx, 3, cz, 2.2, .4, C(0xf4ead6), 12, 2.6); addSolid(cx - 5, cx + 5, cz - 5, cz + 5, 1.5);
  for (let q = 0; q < 26; q++) { const x = rr(b.x0 + 6, b.x1 - 6), z = rr(b.z0 + 6, b.z1 - 6); if (Math.abs(x - cx) < 5 || Math.abs(z - cz) < 5 || hyp(x - cx, z - cz) < 16) continue; R() < .5 ? bloomTree(x, z) : R() < .5 ? palm(x, z) : bush(x, z, .14, 1.5); }
  for (let q = 0; q < 8; q++) { const a = q / 8 * TAU + .39; g.box(cx + Math.sin(a) * 11, .6, cz + Math.cos(a) * 11, 2.2, .14, .6, C(0xb77a48), a); g.box(cx + Math.sin(a) * 11.3, .95, cz + Math.cos(a) * 11.3, 2.2, .5, .1, C(0xb77a48), a); }
}
const GARAGE = { x: 160, z: -84, a: 0 };
function garageLot(ch, b) {
  const g = ch.prop, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; g.floor(cx, .155, cz, b.x1 - b.x0 - 2 * SW, b.z1 - b.z0 - 2 * SW, C(0x9b948c));
  building(ch, cx - 26, b.z0 + 18, 16, 24, 3, 'A'); building(ch, cx + 26, b.z0 + 18, 16, 24, 2, 'O');
  // מוסך פתוח בצורת צדף
  const z0 = b.z0 + 8, w = 26, d = 18; GARAGE.x = cx; GARAGE.z = z0 + d + 7;
  g.box(cx, 3.2, z0, w, 6, .6, C(0xf0dcb8)); for (const s of [-1, 1]) { g.box(cx + s * w / 2, 3.2, z0 + d / 2, .6, 6, d, C(0xf0dcb8)); addSolid(cx + s * w / 2 - .5, cx + s * w / 2 + .5, z0, z0 + d, 7); } addSolid(cx - w / 2, cx + w / 2, z0 - .5, z0 + .5, 7);
  for (let q = 0; q < 9; q++) { const t = q / 8 * 2 - 1; g.box(cx + t * w * .46, 6.8 + 2.4 * Math.cos(t * 1.3), z0 + d / 2, w / 8, .35, d + 3, C(q % 2 ? 0xe8743b : 0xf6d9b6), 0, 0, -t * .32); }
  g.box(cx, .18, z0 + d / 2, w, .06, d, C(0x6b6660)); for (let q = 0; q < 5; q++) g.box(cx - 10 + q * 5, 1, z0 + 1.2, 3, 1.6, 1, C(pick(PAL.tile))); for (const s of [-6, 6]) g.box(cx + s, 6.1, z0 + d / 2, 3, .12, 8, C(0xfff0cc, 1.2));
  bRects.push([cx - w / 2, z0, w, d]);
  for (let q = 0; q < 9; q++) g.floor(cx - 32 + q * 8, .165, b.z1 - 9, .18, 6, C(0xf4ead6)); palm(b.x0 + 6, b.z1 - 6); palm(b.x1 - 6, b.z1 - 6);
}
/* בנק עם פנים אמיתי: אולם, דלפק, כספת */
const BANK = { x: 0, z: 0, vz: 0, bags: [], door: null, solid: null };
function bank(ch, b) {
  const g = ch.prop, cx = (b.x0 + b.x1) / 2, z1 = b.z1 - SW - .6, z0 = z1 - 17.5, zv = z0 - 10, W = 28, H = 6.4, wall = C(0xe6dcc6), dk = C(0x3a4644), mar = C(0xcfc6b4); BANK.x = cx; BANK.z = z1; BANK.vz = z0; g.floor(cx, .155, (b.z0 + b.z1) / 2, b.x1 - b.x0 - 2 * SW, b.z1 - b.z0 - 2 * SW, C(0xa9a08e));
  const wl = (x, z, w, d, h = H, y = 0) => { g.box(x, y + h / 2 + .14, z, w, h, d, wall); if (!y) addSolid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h); };
  for (const s of [-1, 1]) { wl(cx + s * (W / 4 + 1.25), z1, W / 2 - 2.5, .5); wl(cx + s * W / 2, (z0 + z1) / 2, .5, z1 - z0); wl(cx + s * (W / 4 + .85), z0, W / 2 - 1.7, .6); wl(cx + s * 7, (z0 + zv) / 2, .6, z0 - zv); g.cyl(cx + s * 4, 3.3, z1 + 1.3, .48, 6.4, mar, 18, .42); g.cyl(cx + s * 9.5, 3.3, z1 + 1.3, .48, 6.4, mar, 18, .42); addTrunk(cx + s * 4, z1 + 1.3, .5); addTrunk(cx + s * 9.5, z1 + 1.3, .5); }
  wl(cx, z1, 5, .5, H - 3.4, 3.4); wl(cx, z0, 3.4, .6, H - 2.9, 2.9); wl(cx, zv, 14.6, .6); g.box(cx, H + .4, (z0 + z1) / 2 + .8, W + 1.4, .5, z1 - z0 + 3.4, mar); g.box(cx, H + 1.2, z1 + 1.6, W + 1.4, 1.5, .5, wall); g.box(cx, H + .4, (z0 + zv) / 2, 15.4, .5, z0 - zv + 1, mar);
  g.floor(cx, .17, (z0 + z1) / 2, W - .4, z1 - z0, C(0x9f9684)); for (let i = -3; i <= 3; i++) g.floor(cx + i * 3.8, .176, (z0 + z1) / 2, .07, z1 - z0, C(0x5b5548)); g.floor(cx, .17, (z0 + zv) / 2, 13.4, z0 - zv, C(0x4b5150)); g.floor(cx, .18, z1 - 4.5, 4, 8, C(0x7d3a2c));
  g.box(cx, .72, z0 + 6, 17, 1.15, .8, C(0x6d4a30)); g.box(cx, 1.33, z0 + 6, 17.4, .09, 1.1, dk); addSolid(cx - 8.6, cx + 8.6, z0 + 5.5, z0 + 6.5, 1.3); for (let i = -2; i <= 2; i++) { g.box(cx + i * 3.3, 1.62, z0 + 6, .5, .4, .06, C(0x20282a)); g.box(cx + i * 3.3, 6.0, z0 + 7, 1.6, .06, 5, C(0xfff0d8, 2.2)); } g.box(cx, 6.0, zv + 5, 5, .06, 3, C(0xfff0d8, 2.2));
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) { g.box(cx + s * 6.5, .55 + k * .5, zv + 1.4 + i * 1.7, .35, .44, 1.6, C(k % 2 ? 0x8f9795 : 0x7d8583)); }
  for (const s of [-1, 1]) { g.box(cx + s * 11.6, .5, z1 - 5, 1.2, .5, 3, C(0x3f5a56)); addSolid(cx + s * 11, cx + s * 12.2, z1 - 6.5, z1 - 3.5, 1); palm(cx + s * 12.6, z1 + 1.9, .14, .7); }
  const D = new Geo(); D.box(0, 1.5, 0, 3.4, 2.9, .34, C(0x8d9695)); D.cyl(0, 1.5, .26, 1.1, .2, C(0xa9b1af), 30, null, PI / 2); D.cyl(0, 1.5, .4, .2, .16, C(0x565f5e), 16, null, PI / 2); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; D.box(Math.sin(a) * .33, 1.5 + Math.cos(a) * .33, .44, .07, .5, .07, C(0xc9cfcd), 0, 0, -a); } BANK.door = mesh(D); BANK.door.position.set(cx, .14, z0); scene.add(BANK.door); BANK.solid = addSolid(cx - 1.7, cx + 1.7, z0 - .3, z0 + .3, 6);
  for (const [x, z] of [[-4, 2.2], [4, 2.2], [-4, 6], [4, 6], [0, 1.6]]) { const t = new Geo(); t.box(0, .45, 0, 1.1, .1, .7, C(0x6d7675)); for (const a of [-.5, .5]) for (const q of [-.28, .28]) t.cyl(a, .22, q, .03, .44, C(0x3c4242), 6); for (let i = 0; i < 8; i++) t.box((i % 4 - 1.5) * .25, .58 + (i > 3 ? .13 : 0), 0, .22, .12, .46, C(0xb9d0a8)); t.box(0, .84, 0, .5, .1, .3, C(0xd9b24a, .2)); const m = mesh(t); m.position.set(cx + x, .16, zv + z); scene.add(m); BANK.bags.push({ m, x: cx + x, z: zv + z }); }
  building(ch, b.x0 + SW + 6.5, z1 - 9, 12, 16, 4, 'A'); building(ch, b.x1 - SW - 6.5, z1 - 9, 12, 16, 5, 'A'); for (let i = 0; i < 3; i++) building(ch, b.x0 + SW + 10.5 + i * 20.5, b.z0 + SW + 10, 20, 20, 3 + i, 'A'); bRects.push([cx - W / 2, z0, W, z1 - z0], [cx - 7, zv, 14, z0 - zv]);
}
let vaultT = 0; const openVault = () => { vaultT = 1; BANK.solid.h = -99; }, resetBank = () => { vaultT = 0; BANK.solid.h = 6; BANK.door.position.x = BANK.x; for (const b of BANK.bags) b.m.visible = true; };
function market(ch, b) {
  const g = ch.prop, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; g.floor(cx, .155, cz, b.x1 - b.x0 - 2 * SW, b.z1 - b.z0 - 2 * SW, C(0xe9cfa4));
  for (let q = 0; q < 7; q++) g.add(prim('ring' + q, () => new T.RingGeometry(3 + q * 4.6, 5 + q * 4.6, 40).rotateX(-PI / 2)), mat4(cx, .165, cz), C(q % 2 ? 0xd9854f : 0x3d948c));
  building(ch, b.x0 + 14, b.z0 + 13, 20, 16, 2, 'O'); building(ch, b.x1 - 14, b.z0 + 13, 20, 16, 3, 'O'); building(ch, cx, b.z0 + 12, 16, 12, 1, 'O');
  for (let q = 0; q < 14; q++) { const a = q / 14 * TAU, x = cx + Math.sin(a) * 24, z = cz + 8 + Math.cos(a) * 21; if (Math.abs(Math.sin(a)) < .3) continue; const c = pick(PAL.tile);
    g.box(x, .65, z, 3, 1, 1.6, C(0xb77a48)); for (const s of [-1, 1]) g.box(x + s * 1.4, 1.5, z, .12, 2.7, .12, C(0x8a5a36)); for (let e = 0; e < 5; e++) g.box(x - 1.6 + e * .8, 2.95, z, .8, .1, 2.8, C(e % 2 ? 0xf8f0df : c)); for (let e = 0; e < 8; e++) g.sph(x - 1.2 + (e % 4) * .8, 1.25, z - .3 + (e > 3 ? .6 : 0), .26, pick([0xf0a42c, 0xd8392e, 0x78a842, 0xf4d35a]), 0); addSolid(x - 1.6, x + 1.6, z - .9, z + .9, 2); }
  { const z = b.z1 - 5.3, c = 0xe8743b; g.box(cx, 2.3, z, 8, 4.4, 3.4, C(0xf4ead6)); g.box(cx, 1.9, z + 1.72, 6, 1.7, .1, C(0xffe2a8, .8)); g.box(cx, .95, z + 1.9, 6.6, .2, .7, C(0xb77a48)); for (let e = 0; e < 8; e++) g.box(cx - 3.5 + e, 3.1, z + 2.3, 1, .09, 1.5, C(e % 2 ? 0xf8f0df : c), 0, .3); for (let e = 0; e < 7; e++) g.sph(cx - 2.4 + e * .8, 1.25, z + 1.95, .2, pick([0xf0a42c, 0xd8392e, 0x78a842]), 0); addSolid(cx - 4, cx + 4, z - 1.7, z + 1.8, 5); bRects.push([cx - 4, z - 1.7, 8, 3.5]); }
  // פסל הגל — סמל העיר
  for (let q = 0; q < 9; q++) { const t = q / 8; g.cyl(cx + Math.sin(t * 5) * (1.8 - t), 1 + t * 9, cz + 8 + Math.cos(t * 5) * (1.8 - t), 1.1 - t * .75, 1.6, C(q % 2 ? 0x1c9f96 : 0x35c1b5, .25), 8); } g.cyl(cx, .5, cz + 8, 3.2, .8, C(0xf4ead6), 16); addSolid(cx - 2.6, cx + 2.6, cz + 5.4, cz + 10.6, 9);
}

/* בניית כל הבלוקים */
const roadG = new Geo(), sideG = new Geo();
{
  const asph = C(0x77736f), walk = C(0xe3d3b6), curb = C(0xf4ead6);
  roadG.floor((-342 + 291) / 2, 0, (-322 + 56) / 2, 291 + 342, 56 + 322, asph);
  roadG.floor(-342, -.03, -130, 14, 400, C(0xcdb98e)); roadG.floor(-20, -.03, -322, 660, 14, C(0xcdb98e));
  for (const b of SLABS) {
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, w = b.x1 - b.x0, d = b.z1 - b.z0; sideG.box(cx, .02, cz, w, .23, d, curb); sideG.floor(cx, .142, cz, w - .5, d - .5, walk);
    for (let q = 1; q < w / 6; q++) { sideG.floor(b.x0 + q * 6, .148, b.z0 + SW / 2, .08, SW - .6, C(0xcdb98e)); sideG.floor(b.x0 + q * 6, .148, b.z1 - SW / 2, .08, SW - .6, C(0xcdb98e)); }
    const ch = chunk(b.i + '_' + b.j), k = b.k; k === 'V' ? villas(ch, b) : k === 'P' ? park(ch, b) : k === 'G' ? garageLot(ch, b) : k === 'M' ? market(ch, b) : k === 'B' ? bank(ch, b) : lots(ch, b, k);
    for (const [ax, az, nx, nz, L] of [[b.x0, b.z0, 0, -1, w], [b.x0, b.z1, 0, 1, w], [b.x0, b.z0, -1, 0, d], [b.x1, b.z0, 1, 0, d]]) { // תאורה ועצים לאורך המדרכות
      const n = Math.round(L / 26); for (let q = 0; q < n; q++) { const t = (q + .5) / n * L, x = nx ? ax - nx * .6 : ax + t, z = nz ? az - nz * .6 : az + t; if ((k === 'M' || k === 'B') && nz > 0 && Math.abs(t - L / 2) < 7) continue; if ((q + (nx + nz > 0 ? 1 : 0)) % 2 === 0) lamp(x, z, nx, nz); else if (k !== 'I') (k === 'O' || k === 'P' || k === 'V') && R() < .5 ? bloomTree(x, z) : palm(x, z); }
    }
  }
  const mark = C(0xf6e9c8), dash = (x, z, w, d) => roadG.floor(x, .025, z, w, d, mark);
  for (let i = 0; i < XR.length; i++) for (let j = 0; j < 4; j++) for (let z = ZR[j] + 14; z < ZR[j + 1] - 12; z += 7) dash(XR[i], z, .22, 3);
  for (let j = 0; j < ZR.length; j++) for (let i = 0; i < 7; i++) for (let x = XR[i] + 14; x < XR[i + 1] - 12; x += 7) dash(x, ZR[j], 3, .22);
  for (let i = 0; i < XR.length; i++) for (let j = 0; j < ZR.length; j++) for (let q = 0; q < 7; q++) { const o = -4.5 + q * 1.5; if (j < 4) dash(XR[i] + o, ZR[j] + 8, .75, 2.4); if (j > 0) dash(XR[i] + o, ZR[j] - 8, .75, 2.4); if (i < 7) dash(XR[i] + 8, ZR[j] + o, 2.4, .75); if (i > 0) dash(XR[i] - 8, ZR[j] + o, 2.4, .75); }
  // טיילת ורציף
  sideG.box((PROM.x0 + PROM.x1) / 2, .02, 64, PROM.x1 - PROM.x0, .23, 16, curb); sideG.box(305.5, .02, -123, 29, .23, 390, C(0xcfc3ac)); sideG.box(320.6, -3, -123, 1.2, 6.4, 392, C(0xb8a98d));
  { const cv = x => 64 + Math.sin(x * .09) * 3; for (let x = PROM.x0; x < 288; x += 2) [[-1.5, -.5, 0x3d948c], [-.5, .5, 0xf2c56b], [.5, 1.5, 0xd9704a]].forEach(([a, b, c]) => { const p = cv(x), q = cv(x + 2); sideG.quad(V3(x, .15, p + b), V3(x + 2, .15, q + b), V3(x + 2, .15, q + a), V3(x, .15, p + a), C(c)); }); }
  for (let x = PROM.x0 + 8; x < 288; x += 13) { const m = Math.round(x / 13) % 2; if (Math.abs(x - PIER.x) < 9) continue; m ? lamp(x, 57, 0, -1) : palm(x, 58.4); if (!m) lamp(x, 70.6, 0, 1); else palm(x, 70, .14, 1.15); }
  for (let z = -300; z < 40; z += 34) lamp(292.2, z, -1, 0);
}
/* חוף: צלים, מגבות, דוכנים, מזח, מגרש, אי, נמל */
const shades = [], WHEEL = { x: PIER.x, y: 20, z: 190, r: 16 };
{
  const ch = chunk('beach'), g = ch.prop;
  for (let q = 0; q < 58; q++) { const x = rr(-325, 285), z = rr(79, 104); if (Math.abs(x - PIER.x) < 12 || Math.abs(x - COURT.x) < 13) continue; const y = landH(x, z); shades.push([x, y, z]); const c = pick(PAL.tile); g.cyl(x, y + 1.2, z, .05, 2.5, C(0xf4ead6), 5); for (let e = 0; e < 8; e++) { const a = e / 8 * TAU; g.box(x + Math.sin(a) * .85, y + 2.4, z + Math.cos(a) * .85, .8, .05, 1.8, C(e % 2 ? 0xf8f0df : c), a, .3); } g.box(x + 1.7, y + .06, z + .4, 1, .05, 2.1, C(pick(PAL.tile)), rr(-.3, .3)); }
  for (const [x, c] of [[-290, 0], [-120, 1], [60, 2], [170, 3]]) { g.box(x, 1.4, 66, 5, 2.5, 3.4, C(0xf4ead6)); g.box(x, 1.5, 64.2, 4, 1, .2, C(0xffe2a8, .9)); g.box(x, 2.9, 65.6, 6, .3, 5, C(PAL.tile[c])); g.sph(x, 3.9, 66, .9, pick([0xf0a42c, 0xe8582b]), 1); addSolid(x - 2.6, x + 2.6, 64.2, 67.8, 3); bRects.push([x - 2.5, 64, 5, 4]); }
  for (let x = -310; x < 270; x += 23) { g.box(x, .6, 71, 2.4, .14, .7, C(0xb77a48)); g.box(x, .3, 71, 1.8, .4, .4, C(0xf4ead6)); }
  // תחנות הצלה
  for (const x of [-260, -90, 110]) { const y = landH(x, 98); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.box(x + a, y + 1.4, 98 + b, .18, 3, .18, C(0xb77a48)); g.box(x, y + 2.9, 98, 3, .2, 3, C(0xf4ead6)); g.box(x, y + 3.9, 97.6, 2.4, 1.8, 2, C(0x35a99e)); g.box(x, y + 5, 98, 3.4, .2, 3.2, C(0xe8743b)); addSolid(x - 1.2, x + 1.2, 96.8, 99.2, 5); }
  // מזח וגלגל השחף
  g.box(PIER.x, .3, 121, 14, .3, 102, C(0xc08a58)); for (let z = 72; z < 172; z += 2) g.box(PIER.x, .47, z, 14, .02, .1, C(0x9a6a40)); g.box(PIER.x, .3, 188, 48, .3, 40, C(0xc99a68));
  for (let z = 80; z < 206; z += 12) for (const s of z > 168 ? [-22, -8, 8, 22] : [-6, 6]) g.cyl(PIER.x + s, -3, z, .4, 7, C(0x8a5f3c), 7);
  for (let z = 80; z < 168; z += 14) { for (const s of [-1, 1]) g.box(PIER.x + s * 6.8, .95, z, .1, 1, 14, C(0xf4ead6)); lamp(PIER.x + (z / 14 % 2 | 0 ? 6.4 : -6.4), z, z / 14 % 2 | 0 ? -1 : 1, 0, .45); }
  for (const s of [-1, 1]) { g.box(PIER.x + s * 23.8, .95, 188, .1, 1, 40, C(0xf4ead6)); for (const e of [-1, 1]) g.box(PIER.x + s * 5, WHEEL.y / 2, WHEEL.z + e * 2.4, .6, WHEEL.y + 2, .6, C(0xf4ead6), 0, 0, s * .25); } g.box(PIER.x, .95, 207.8, 48, 1, .1, C(0xf4ead6)); g.box(PIER.x, .9, WHEEL.z, 11, .9, 6, C(0x1c7f78)); addSolid(PIER.x - 6, PIER.x + 6, WHEEL.z - 3, WHEEL.z + 3, 3);
  g.box(PIER.x - 16, 2, 178, 7, 3, 5, C(0xe9b98a)); g.box(PIER.x - 16, 3.8, 178, 8, .5, 6, C(0xc4532d)); addSolid(PIER.x - 19.5, PIER.x - 12.5, 175.5, 180.5, 4);
  // מגרש כדורסל
  g.box(COURT.x, -.4, 88, 16, 1.1, 20, C(0x2a9187)); const hz = COURT.hoopZ; g.floor(COURT.x, .165, 93, 5.4, 9, C(0xe8a24a));
  for (const [x, z, w, d] of [[0, 78.3, 15.6, .12], [0, 97.7, 15.6, .12], [-7.8, 88, .12, 19.4], [7.8, 88, .12, 19.4]]) g.floor(COURT.x + x, .17, z, w, d, C(0xf4ead6)); g.add(prim('arc3', () => new T.RingGeometry(6.7, 6.85, 40, 1, PI, PI).rotateX(-PI / 2).rotateY(PI)), mat4(COURT.x, .172, hz), C(0xf4ead6));
  g.cyl(COURT.x, 2, hz + 1.7, .14, 4.2, C(0xf4ead6), 8); g.box(COURT.x, 3.75, hz + 1, .12, .12, 1.5, C(0xf4ead6)); g.box(COURT.x, 3.65, hz + .38, 1.8, 1.15, .06, C(0xfbf6ea)); g.box(COURT.x, 3.45, hz + .34, .6, .45, .03, C(0xe8743b)); g.add(prim('rim', () => new T.TorusGeometry(.24, .022, 6, 18).rotateX(PI / 2)), mat4(COURT.x, 3.2, hz + .08), C(0xe8582b, .4)); for (let e = 0; e < 10; e++) { const a = e / 10 * TAU; g.box(COURT.x + Math.sin(a) * .19, 2.98, hz + .08 + Math.cos(a) * .19, .012, .42, .012, C(0xffffff), a, .15); } addTrunk(COURT.x, hz + 1.7, .2);
  lamp(COURT.x - 8.6, 88, 1, 0, 0); lamp(COURT.x + 8.6, 88, -1, 0, 0);
}
{ // האי והמגדלור
  const g = chunk('isle').prop, y = landH(ISLE.x, ISLE.z); g.box(ISLE.x, .1, ISLE.z - 46, 6, .3, 32, C(0xc08a58)); for (let z = -60; z < -30; z += 8) for (const s of [-2.6, 2.6]) g.cyl(ISLE.x + s, -3, ISLE.z + z, .25, 7, C(0x8a5f3c), 6);
  for (let q = 0; q < 6; q++) g.cyl(ISLE.x, y + 2 + q * 3.4, ISLE.z, 3.2 - q * .28, 3.4, C(q % 2 ? 0xe8743b : 0xf8f0df), 16, 3.2 - (q + 1) * .28); g.cyl(ISLE.x, y + 20.8, ISLE.z, 2.5, .4, C(0x1c7f78), 16); g.cyl(ISLE.x, y + 22, ISLE.z, 1.2, 2.2, C(0xffe2a0, 2), 12); g.cyl(ISLE.x, y + 23.8, ISLE.z, 1.9, 1.4, C(0xc4532d), 12, .05); addSolid(ISLE.x - 2.8, ISLE.x + 2.8, ISLE.z - 2.8, ISLE.z + 2.8, 22);
  g.box(ISLE.x + 9, y + 1.4, ISLE.z + 4, 7, 3.4, 5, C(0xf0dcb8)); g.box(ISLE.x + 9, y + 3.4, ISLE.z + 4, 8, .5, 6, C(0xc4532d)); g.box(ISLE.x + 9, y + 1.5, ISLE.z + 1.45, 1.4, 1.2, .1, C(0xffd58a, 1)); addSolid(ISLE.x + 5.5, ISLE.x + 12.5, ISLE.z + 1.5, ISLE.z + 6.5, 5);
  for (let q = 0; q < 22; q++) { const a = rr(0, TAU), d = rr(12, 30), x = ISLE.x + Math.sin(a) * d, z = ISLE.z + Math.cos(a) * d; if (Math.abs(x - ISLE.x) < 4 && z < ISLE.z) continue; q % 3 ? palm(x, z, landH(x, z) - .1) : bush(x, z, landH(x, z), 1.4); }
}
{ // נמל: רציפים, מנופים, מכולות, סירות עוגנות
  const g = chunk('port').prop; for (const p of platforms.slice(0, 4)) { g.box((p.x0 + p.x1) / 2, .12, (p.z0 + p.z1) / 2, p.x1 - p.x0, .36, p.z1 - p.z0, C(0xc08a58)); for (let x = p.x0 + 2; x < p.x1; x += 9) for (let z = p.z0 + .4; z < p.z1; z += 7) g.cyl(x, -3.4, z, .28, 7.4, C(0x8a5f3c), 6); }
  for (let x = 330; x < 396; x += 16) lamp(x, 3.4, 0, -1, .3);
  for (let q = 0; q < 20; q++) { const z = -295 + q * 10.5; if (z > -92) break; const n = 1 + (R() * 3 | 0); for (let e = 0; e < n; e++) { const c = C(pick([0xc4532d, 0x1c7f78, 0xe0a02c, 0x2e5d63, 0xd8c79b])); g.box(312, 1.45 + e * 2.6, z, 2.6, 2.5, 7.6, c); for (let k = 0; k < 8; k++) g.box(310.66, 1.45 + e * 2.6, z - 3.3 + k * .94, .08, 2.3, .2, c.clone().multiplyScalar(.8)); } addSolid(310.7, 313.3, z - 3.8, z + 3.8, 1 + n * 2.6); }
  for (const z of [-250, -150]) { const c = C(0xe8743b); for (const [a, b] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) g.box(309 + a, 9, z + b, .9, 18, .9, c); g.box(309, 18, z, 16, 1, 11, c); g.box(322, 21, z, 52, 1.2, 2, c); g.box(309, 23, z, 1, 9, 1, c); g.box(300, 20.4, z, 4, 3, 3, C(0xf4ead6)); g.box(332, 15, z, .12, 11, .12, C(0x444444)); g.box(332, 9, z, 2.6, 2.5, 7.6, C(0x1c7f78)); g.sph(309, 28, z, .4, C(0xff6a3c, 2), 1); for (const s of [-7, 7]) for (const e of [-5, 5]) addSolid(309 + s - .5, 309 + s + .5, z + e - .5, z + e + .5, 18); }
  // אוניית משא
  g.box(352, 1.4, -200, 18, 6, 78, C(0x2e5d63)); g.box(352, 4.5, -200, 18.3, .5, 78.3, C(0xf4ead6)); g.box(352, 9, -230, 13, 9, 12, C(0xf8f0df)); g.box(352, 14, -230, 14, 1.6, 9, C(0x34595b)); g.cyl(352, 16, -234, 1.6, 5, C(0xe8743b), 12); for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) for (let e = 0; e < 1 + (R() * 3 | 0); e++) g.box(346.5 + b * 5.4, 6.1 + e * 2.6, -212 + a * 9.5, 5, 2.5, 8.6, C(pick([0xc4532d, 0x1c7f78, 0xe0a02c, 0x8fb3ad, 0xd8c79b]))); addSolid(343, 361, -239, -161, 12);
  for (const [x, z] of [[340, 14], [351, 22], [369, 15], [381, 12], [382, 23], [368, -20], [382, -14]]) { const c = pick(PAL.tile), s = R() < .5; g.box(x, -.3, z, 2.6, 1.3, 6.4, C(0xf8f0df)); g.box(x, .34, z, 2.7, .16, 6.5, C(c)); g.add(prim('cone4', () => flat(new T.ConeGeometry(1, 1, 4, 1).rotateY(PI / 4))), mat4(x, -.3, z - 4.1, 1.8, 1.9, .9, 0, -PI / 2), C(0xf8f0df)); if (s) { g.cyl(x, 5, z - .6, .09, 10, C(0xf4ead6), 5); g.box(x, 1.7, z + 1, .3, .3, 3.6, C(c)); } else g.box(x, 1, z + .5, 1.8, 1.2, 2.4, C(0x34595b)); addSolid(x - 1.4, x + 1.4, z - 4.6, z + 3.3, 2, -3); }
}
for (const k in chunks) { const c = chunks[k]; if (!c.prop.empty) addStatic(mesh(c.prop)); c.wall.forEach((w, i) => { if (!w.empty) addStatic(mesh(w, wallMats[i])); }); }
{ const m = addStatic(mesh(roadG, roadMat, false)); addStatic(mesh(sideG, walkMat, false)); }

/* פני שטח: גבעות, חול, קרקעית */
{
  const st = 12, x0 = -720, x1 = 720, z0 = -700, z1 = 660, nx = (x1 - x0) / st | 0, nz = (z1 - z0) / st | 0, P = [], Cc = [], I = [], sand = C(0xf0dbaa), wet = C(0xcfb27e), gr = [C(0x7da456), C(0x5f8f4c), C(0x9aa95a)], rock = C(0xb39b78), c = new T.Color();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + i * st, z = z0 + j * st; let h = landH(x, z); const inC = x > -340 && x < 321 && z > -320 && z < 66;
    const e = landH(x + 4, z) - h, f = landH(x, z + 4) - h, sl = hyp(e, f) / 4;
    if (h < SEA + .12) c.copy(wet); else if (h < .02 && z > 60) c.copy(sand).lerp(wet, sstep(-.35, -.7, h)); else if (z > 200 && h < 1) c.copy(sand); else { c.copy(gr[0]); c.lerp(rock, sstep(.35, .7, sl)); }
    P.push(x, inC ? -.4 : h, z); Cc.push(c.r, c.g, c.b); if (i < nx && j < nz) { const a = j * (nx + 1) + i; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals(); addStatic(mesh(g, landMat, false));
  for (let q = 0; q < 130; q++) { const w = R() < .4, x = w ? rr(-450, -352) : rr(-440, 240), z = w ? rr(-330, 40) : rr(-450, -332); R() < .6 ? palm(x, z, landH(x, z) - .1) : bloomTree(x, z, landH(x, z) - .1); }
}
/* אינסטנסים של עצים, שיחים, פנסים והילות */
function inst(geo, list, mat, f, cast = true) { // מחולק לתאים כדי שרק מה שבמסך יצויר
  const g = geo instanceof Geo ? geo.build() : geo, cells = new Map(); for (const q of list) { const M = f(q), k = Math.floor(M.elements[12] / 170) * 99 + Math.floor(M.elements[14] / 170); (cells.get(k) || cells.set(k, []).get(k)).push(M); }
  for (const l of cells.values()) { const m = new T.InstancedMesh(g, mat, l.length); l.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = cast; m.receiveShadow = cast; if (mat === leafMat) m.customDepthMaterial = leafDepth; m.computeBoundingSphere(); scene.add(m); }
}
{
  const V = LC(0x9aa585), D = LC(0x7f8c6a), Y = LC(0xb3b48a);
  const palmG = sd => { const g = new Geo(true), r = mulberry(sd); let px = 0; const N = 11, H = 7.4; for (let q = 0; q < N; q++) { const y = (q + .5) * H / N, rad = .25 - q * .011 + (q === 0 ? .06 : 0); g.add(prim('trk', () => new T.CylinderGeometry(.90, 1.06, 1, 9, 1, true)), mat4(px + .04, y, 0, rad, H / N + .02, rad, q, 0, -.045), C(q % 2 ? 0x9a8468 : 0x8a765c)); px += .02 + q * .006; }
    const n = 17; for (let q = 0; q < n; q++) { const lay = q % 3; frond(g, px, H + .05, 0, q / n * TAU * 3 + r() * .4, [.95, .5, .02][lay] + r() * .15, 3.1 + r() * .7, [Y, V, D][lay], .84); } for (let q = 0; q < 5; q++) g.ball(px + Math.sin(q * 1.3) * .22, H - .12, Math.cos(q * 1.3) * .22, .13, C(0x8a6a3a)); return g; };
  inst(palmG(3), palms, leafMat, q => mat4(q[0], q[1], q[2], q[3], q[3], q[3], q[4]));
  const b = new Geo(true); b.limb(0, 1.9, 0, 0, .17, .3, C(0x7d6a55), 8); for (const [x, z, y, a] of [[.9, .2, 3.4, 0], [-.8, .5, 3.5, 1], [.1, -.9, 3.6, 2], [-.2, .2, 4, 3]]) { const L = hyp(x, z, y - 1.8); b.add(prim('br', () => new T.CylinderGeometry(.45, 1, 1, 6, 1, true)), new T.Matrix4().compose(V3(x / 2, (1.8 + y) / 2, z / 2), new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(x, y - 1.8, z).normalize()), V3(.13, L, .13)), C(0x7d6a55)); }
  crown(b, 0, 4.4, 0, 2.7, 1.5, 78, .95, [V, V, D, LC(0xd86a3c), LC(0xc85a30)], 4); inst(b, blooms, leafMat, q => mat4(q[0], q[1], q[2], q[3], q[3], q[3], q[4]));
  const s = new Geo(true); crown(s, 0, .55, 0, .85, .6, 26, .5, [V, D, V, Y], 8); inst(s, bushes, leafMat, q => mat4(q[0], q[1], q[2], q[3], q[3], q[3], q[4]));
  // עשב: רק היכן שיש גינה
  const tufts = [], gt = new Geo(true); for (let q = 0; q < 3; q++) { const a = q * 1.05, c = Math.cos(a) * .5, z = Math.sin(a) * .5; gt.card([[-c, 0, -z], [c, 0, z], [c, .42, z], [-c, .42, -z]], UVG, [0, 1, 0], V); }
  for (const b of SLABS) if (b.k === 'P' || b.k === 'V') for (let q = 0; q < (b.k === 'P' ? 3600 : 1300); q++) { const x = rr(b.x0 + 4, b.x1 - 4), z = rr(b.z0 + 4, b.z1 - 4), cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; if (b.k === 'P' && (Math.abs(x - cx) < 2.9 || Math.abs(z - cz) < 2.9 || hyp(x - cx, z - cz) < 13.6)) continue; if (!freeSpot(x, z, .4) || HOUSES.some(h => Math.abs(x - h.cx) < 8.6 && Math.abs(z - h.cz) < 7.8) || poolRects.some(p => x > p[0] - 1.4 && x < p[0] + p[2] + 1.4 && z > p[1] - 1.4 && z < p[1] + p[3] + 1.4)) continue; tufts.push([x, .15, z, rr(.35, .8), rr(0, TAU)]); }
  inst(gt, tufts, leafMat, q => mat4(q[0], q[1], q[2], q[3], q[3], q[3], q[4]), false);
  const l = new Geo(); l.cyl(0, 2.6, 0, .09, 5.2, C(0x2e5d63), 6); l.cyl(0, .3, 0, .2, .6, C(0x2e5d63), 8); l.box(0, 5.2, .7, .08, .08, 1.6, C(0x2e5d63)); l.box(0, 5.16, 1.35, .24, .1, .7, C(0x3a3f40)); l.box(0, 5.1, 1.35, .18, .03, .6, C(0xffd592, 3)); inst(l, lampPos, propMat, q => mat4(q[0], q[1], q[2], 1, 1, 1, q[3]));
}
const radial = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
const poolMat = new T.MeshBasicMaterial({ map: radial, color: 0xffb765, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
inst(new T.PlaneGeometry(15, 15).rotateX(-PI / 2), lampGlow, poolMat, q => mat4(q[0], q[2] + .06, q[1]), false);

/* גלגל השחף */
const wheel = new T.Group(); let cabins;
{
  const g = new Geo(), r = WHEEL.r; for (const z of [-1, 1]) { g.add(prim('wr', () => new T.TorusGeometry(r, .2, 5, 40)), mat4(0, 0, z * 1.2), C(0xf4ead6)); for (let q = 0; q < 12; q++) { const a = q / 12 * TAU; g.box(Math.sin(a) * r / 2, Math.cos(a) * r / 2, z * 1.2, .14, r, .14, C(0xf4ead6), 0, 0, -a); g.sph(Math.sin(a) * r, Math.cos(a) * r, z * 1.45, .28, C(q % 2 ? 0xffb347 : 0x4fe0cf, 2), 0); } } g.cyl(0, 0, 0, 1.1, 5, C(0xe8743b), 14, null, PI / 2);
  wheel.add(mesh(g)); wheel.position.set(WHEEL.x, WHEEL.y, WHEEL.z); scene.add(wheel);
  const c = new Geo(); c.box(0, -1.5, 0, 2, .9, 1.7, C(0xffffff)); c.box(0, -.1, 0, 2.2, .16, 1.9, C(0xf4ead6)); for (const s of [-1, 1]) c.box(s * .9, -.7, 0, .08, 1.2, 1.5, C(0xf4ead6));
  cabins = new T.InstancedMesh(c.build(), propMat, 12); for (let i = 0; i < 12; i++) cabins.setColorAt(i, new T.Color(PAL.tile[i % 5])); cabins.frustumCulled = false; scene.add(cabins);
}
const beamMat = new T.MeshBasicMaterial({ color: 0xffe7b0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
beamMat.vertexColors = true; const beamGeo = new T.CylinderGeometry(9, .5, 150, 18, 6, true).translate(0, 75, 0).rotateX(PI / 2); { const p = beamGeo.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = (1 - p.getZ(i) / 150) ** 2; c.push(k, k, k); } beamGeo.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
const beam = new T.Mesh(beamGeo, beamMat); beam.position.set(ISLE.x, landH(ISLE.x, ISLE.z) + 22, ISLE.z); scene.add(beam);
