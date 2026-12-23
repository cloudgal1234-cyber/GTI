/* כלים בסיסיים, מצב המשחק, בונה גאומטריה */
const T = THREE;
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
const dampA = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt));
const hyp = Math.hypot;
const $ = s => document.querySelector(s);
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = mulberry(7341);                       // אקראיות קבועה לעולם (העיר זהה בכל משחק)
const rr = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];
const mr = (a, b) => a + Math.random() * (b - a), mpick = a => a[Math.random() * a.length | 0];
const fmt = n => Math.round(n).toLocaleString('en-US');
const money = n => '\u2066◈' + fmt(n) + '\u2069', plus = n => '\u2066' + (n < 0 ? '−' : '+') + '◈' + fmt(Math.abs(n)) + '\u2069';

const SAVE_KEY = 'talora-save-v1';
const S = {
  money: 450, time: 8.5, day: 1, ci: 0,
  owned: {},            // id -> level
  best: {}, pearls: [], posts: [],
  stats: { deliveries: 0, races: 0, hoops: 0, earned: 0, passive: 0, km: 0, tricks: 0 },
  sound: true, radio: true, quality: 'high', sens: 1
};

/* גוונים מעל 1 בערוץ הצבע = פולט אור בלילה (ראו propMat) */
const _hsl = {};
const C = (h, glow = 0) => { const c = new T.Color(h); if (!glow) { c.getHSL(_hsl); c.setHSL(_hsl.h, _hsl.s * .68, _hsl.l * .94); } if (glow) { c.r = 1 + c.r * glow; c.g = 1 + c.g * glow; c.b = 1 + c.b * glow; } return c; };

const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _v = new T.Vector3(), _n = new T.Vector3();
const mat4 = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) =>
  new T.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));

const G = {};
const prim = (k, f) => G[k] || (G[k] = (() => { const g = f(); return g.index ? g.toNonIndexed() : g; })());
const flat = g => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };

class Geo {
  constructor(uv) { this.p = []; this.n = []; this.c = []; this.u = uv ? [] : null; }
  add(g, m, col) {
    const p = g.attributes.position, n = g.attributes.normal, c = col && col.isColor ? col : C(col ?? 0xffffff);
    const nm = new T.Matrix3().getNormalMatrix(m), idx = g.index, N = idx ? idx.count : p.count;
    for (let k = 0; k < N; k++) {
      const i = idx ? idx.getX(k) : k;
      _v.fromBufferAttribute(p, i).applyMatrix4(m); this.p.push(_v.x, _v.y, _v.z);
      _n.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); this.n.push(_n.x, _n.y, _n.z);
      this.c.push(c.r, c.g, c.b); if (this.u) this.u.push(.985, .015);
    }
    return this;
  }
  box(x, y, z, w, h, d, col, ry = 0, rx = 0, rz = 0) { return this.add(prim('box', () => new T.BoxGeometry(1, 1, 1)), mat4(x, y, z, w, h, d, ry, rx, rz), col); }
  cyl(x, y, z, r, h, col, seg = 10, rt = null, rx = 0, rz = 0, ry = 0) {
    const k = rt === null ? 1 : +(rt / r).toFixed(2);
    return this.add(prim('cyl' + seg + '_' + k, () => new T.CylinderGeometry(k, 1, 1, seg)), mat4(x, y, z, r, h, r, ry, rx, rz), col);
  }
  sph(x, y, z, r, col, d = 1, sy = 1, sz = 1, sx = 1) { return this.add(prim('ico' + d, () => flat(new T.IcosahedronGeometry(1, d))), mat4(x, y, z, r * sx, r * sy, r * sz), col); }
  ball(x, y, z, r, col, sy = 1, sz = 1, sx = 1, rx = 0) { return this.add(this.lo ? prim('ballL', () => new T.SphereGeometry(1, 7, 5)) : prim('ball', () => new T.SphereGeometry(1, 11, 8)), mat4(x, y, z, r * sx, r * sy, r * sz, 0, rx), col); }
  cap(x, y, z, r, h, col, rx = 0, rz = 0) { const k = (h / r).toFixed(1); return this.add(prim('cap' + k, () => new T.CapsuleGeometry(1, +k, 2, 8)), mat4(x, y, z, r, r, r, 0, rx, rz), col); }
  limb(x, y0, y1, z, r0, r1, col, seg = 9) { // גליל מתחדד עם קצוות עגולים: מפרק חלק
    const h = y0 - y1; this.add(prim('lm' + seg + '_' + (r0 / r1).toFixed(2), () => new T.CylinderGeometry(r0 / r1, 1, 1, seg, 1, true)), mat4(x, (y0 + y1) / 2, z, r1, h, r1), col);
    this.ball(x, y0, z, r0, col); return this.ball(x, y1, z, r1, col);
  }
  loft(key, pts, flat_, col, y = 0, z = 0) { return this.add(prim('lf' + key, () => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 14)), mat4(0, y, z, 1, 1, flat_), col); }
  quad(a, b, c, d, col, uv) {          // a,b,c,d נגד כיוון השעון
    _v.subVectors(b, a); _n.subVectors(d, a); _v.cross(_n).normalize();
    for (const [q, i] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) {
      this.p.push(q.x, q.y, q.z); this.n.push(_v.x, _v.y, _v.z); this.c.push(col.r, col.g, col.b); if (this.u) this.u.push(uv[i][0], uv[i][1]);
    }
  }
  floor(x, y, z, w, d, col, ry = 0) { return this.add(prim('pl', () => new T.PlaneGeometry(1, 1).rotateX(-PI / 2)), mat4(x, y, z, w, 1, d, ry), col); }
  get empty() { return !this.p.length; }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); if (this.u) g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    g.computeBoundingSphere(); this.p = this.n = this.c = null; return g;
  }
}

/* מנוע רינדור */
const canvas = $('#view');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('#nogl').style.display = 'grid'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.NoToneMapping; renderer.info.autoReset = false;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(62, 1, 0.3, 2600);
scene.fog = new T.Fog(0xcfe6df, 60, 1300);
const uTime = { value: 0 }, uNight = { value: 0 };

/* טקסטורת רעש רציפה: R גושים, G גרעין עדין, B סדקים, A כתמים גדולים */
const noiseTex = (() => {
  const N = 256, d = new Uint8Array(N * N * 4), r = mulberry(77), grid = {}, val = (x, y, p, s) => { const k = p + '_' + s, g = grid[k] || (grid[k] = Float32Array.from({ length: p * p }, () => r())); const X = x / N * p, Y = y / N * p, i = X | 0, j = Y | 0, f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), q = (a, b) => g[(b % p) * p + a % p]; return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4; let a = 0, w = .5, p = 8; for (let o = 0; o < 5; o++) { a += w * val(x, y, p, o); w *= .5; p *= 2; } let c = 1; for (let o = 0; o < 2; o++) c = Math.min(c, Math.abs(val(x, y, 7 + o * 6, 'c' + o) * .7 + val(x, y, 29, 'd') * .2 + val(x, y, 61, 'e') * .1 - .5) * 9); d[k] = a * 255; d[k + 1] = (val(x, y, 128, 'g') * .5 + r() * .5) * 255; d[k + 2] = clamp(c, 0, 1) * 255; d[k + 3] = (val(x, y, 4, 'b') * .6 + val(x, y, 9, 'b2') * .4) * 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
})();
const uNoise = { value: noiseTex };
/* חומר פיזיקלי עם פירוט פרוצדורלי. kind: prop / road / walk / land / leaf */
const DETAIL = {
  prop: `vec3 an=abs(vON);vec2 q=an.y>.6?vOP.xz:an.x>an.z?vOP.zy:vOP.xy;vec4 n1=texture2D(uNoise,q*.11),n2=texture2D(uNoise,q*.9);
    float grn=step(diffuseColor.r*1.08,diffuseColor.g)*step(diffuseColor.b*1.15,diffuseColor.g)*step(.9,vON.y);
    float k=mix(1.,.80+.4*n1.r,.75)*(.90+.2*n2.r);vec4 n4=texture2D(uNoise,q*1.7);diffuseColor.rgb=mix(diffuseColor.rgb*k,mix(vec3(.075,.115,.028),vec3(.17,.185,.062),n1.r*1.2-.2)*(.5+.9*n2.r)*(.45+1.*n4.g),grn);hB=n2.r*.0035+n2.g*.0006+grn*n2.g*.03;roughnessFactor=clamp(roughnessFactor*(.8+.4*n1.r),.05,1.);`,
  road: `vec2 q=vOP.xz;vec4 n1=texture2D(uNoise,q*.035),n2=texture2D(uNoise,q*.42),n3=texture2D(uNoise,q*2.3);float line=step(.35,diffuseColor.r);
    float dx=1e3,dz=1e3;for(int i=0;i<8;i++)dx=min(dx,abs(q.x-RX[i]));for(int i=0;i<5;i++)dz=min(dz,abs(q.y-RZ[i]));float dd=min(dx,dz);float tr=exp(-sq((abs(dd-2.75)-.85)*2.2))*step(6.,max(dx,dz));float oil=exp(-sq((dd-2.75)*2.6))*step(6.,max(dx,dz));
    vec3 asp=vec3(.098,.096,.094)*(.62+.75*n1.r)*(.62+.8*n3.g);asp*=mix(1.,.72,oil*(.4+.6*n2.r));asp=mix(asp,asp*1.18,tr*.6);float cr=(1.-texture2D(uNoise,q*.055+.3).b)*smoothstep(.52,.66,n1.a);asp*=1.-.75*cr;float pt=smoothstep(.60,.61,texture2D(uNoise,q*.013+.17).a);asp*=mix(1.,.68,pt);
    float wear=smoothstep(.28,.62,n2.r*.6+n3.g*.5);diffuseColor.rgb=mix(asp,vec3(.62,.59,.52)*(.75+.3*n1.r),line*mix(.25,.95,wear));hB=n3.g*.010+n3.r*.006-cr*.004;roughnessFactor=mix(.92,.62,oil*.7+tr*.25)-.1*pt;`,
  walk: `vec2 q=vOP.xz;vec4 n1=texture2D(uNoise,q*.05),n2=texture2D(uNoise,q*.5),n3=texture2D(uNoise,q*2.1);float top=step(.8,vON.y);vec2 c=q/vec2(.8,.4);c.x+=.5*mod(floor(c.y),2.);vec2 fw=fwidth(c)+1e-4;vec2 f=abs(fract(c)-.5);vec2 g=smoothstep(.5-.018-fw,vec2(.5),f);float gr=max(g.x,g.y)*top*clamp(1.-max(fw.x,fw.y)*1.6,0.,1.);float id=fract(sin(dot(floor(c),vec2(12.9,78.2)))*4375.5);
    diffuseColor.rgb*=.5*(.72+.42*n1.r)*(.82+.3*n3.g)*mix(1.,.86+.24*id,top);diffuseColor.rgb*=1.-.45*gr;diffuseColor.rgb*=1.-.28*smoothstep(.56,.72,n1.a)*n2.r;hB=n3.g*.003+n2.r*.004;roughnessFactor=.78+.2*n2.r-.12*id;`,
  land: `vec2 q=vOP.xz;vec4 n1=texture2D(uNoise,q*.021),n2=texture2D(uNoise,q*.23),n3=texture2D(uNoise,q*1.7);float gs=smoothstep(.0,.08,diffuseColor.g-diffuseColor.r);
    vec3 grs=mix(vec3(.085,.125,.032),vec3(.20,.20,.075),n1.r*1.2-.2)*(.45+.9*n2.r)*(.5+.95*n3.g);float rp=sin(q.y*5.5+n2.r*9.+n1.r*14.)*.5+.5;float hh=vOP.y;float wet=smoothstep(-.28,-.62,hh);
    vec3 snd=vec3(.62,.50,.345)*(.80+.28*n1.r)*(.84+.3*n3.g);snd=mix(snd,snd*vec3(.42,.42,.44),wet);diffuseColor.rgb=mix(snd,grs,gs);hB=mix(rp*.012*(1.-wet)+n2.r*.05*(1.-wet)+n3.g*.004,n3.g*.05+n2.r*.1,gs);roughnessFactor=mix(mix(.95,.22,wet),.95,gs);`,
  leaf: `roughnessFactor=.62;`
};
const glowPatch = (sh, kind, extraV) => {
  Object.assign(sh.uniforms, { uNight, uTime, uNoise }); const road = kind === 'road' ? `const float RX[8]=float[8](${XRF.join(',')});const float RZ[5]=float[5](${ZRF.join(',')});\n` : '';
  sh.vertexShader = 'uniform float uTime;varying vec3 vOP;varying vec3 vON;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP=position;vON=normal;\n' + (extraV || ''));
  sh.fragmentShader = 'float sq(float x){return x*x;}uniform float uNight;uniform sampler2D uNoise;varying vec3 vOP;varying vec3 vON;\n' + road + sh.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n vec3 glo=max(vColor.rgb-1.0,0.0);diffuseColor.rgb=min(diffuseColor.rgb,vec3(1.0));totalEmissiveRadiance+=glo*(.10+2.6*uNight);float hB=0.;')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{' + DETAIL[kind] + '}')
    .replace('#include <normal_fragment_maps>', kind === 'leaf' ? '#include <normal_fragment_maps>\n normal=normalize(vNormal);' : `#include <normal_fragment_maps>
    { vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float fd=clamp(1.-length(vViewPosition)/70.,0.,1.);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt_=dot(sx,r1);vec3 gd=sign(dt_)*(dFdx(hB)*r1+dFdy(hB)*r2)*fd*1.6;normal=normalize(abs(dt_)*normal-gd); }`);
};
const XRF = [-330, -235, -150, -60, 30, 115, 205, 285].map(v => v.toFixed(1)), ZRF = [-310, -220, -135, -50, 50].map(v => v.toFixed(1));
const pbr = (kind, o = {}, extraV) => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, ...o }); m.onBeforeCompile = s => glowPatch(s, kind, extraV); m.customProgramCacheKey = () => kind + (extraV ? 'w' : ''); return m; };
const propMat = pbr('prop'), roadMat = pbr('road'), walkMat = pbr('walk'), landMat = pbr('land');
const SWAY = `
  #ifdef USE_INSTANCING
  float ph_=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17;float k_=position.y*position.y*.0011;float r_=length(position.xz);
  transformed.x+=sin(uTime*1.1+ph_)*k_*1.4+sin(uTime*2.7+ph_+position.z*1.3)*.022*r_;transformed.z+=cos(uTime*.9+ph_)*k_;transformed.y+=sin(uTime*2.1+ph_+position.x*1.7)*.02*r_;
  #endif`;
const mesh = (geo, mat = propMat, cast = true, recv = true) => { const m = new T.Mesh(geo instanceof Geo ? geo.build() : geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
const statics = [];
const addStatic = m => { m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); statics.push(m); return m; };
