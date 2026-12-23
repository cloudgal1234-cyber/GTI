/* רכבים: גאומטריה, פיזיקת ארקייד, תנועה עצמאית */
const SPEC = {
  compact: { name: 'ניצוץ', max: 27, acc: 9.5, grip: 8.5, turn: 2.5, len: 3.7, wid: 1.72, rw: .32 },
  sedan: { name: 'שונית', max: 31, acc: 10.5, grip: 8, turn: 2.3, len: 4.6, wid: 1.86, rw: .34 },
  sport: { name: 'סופת־חול', max: 41, acc: 16, grip: 9, turn: 2.45, len: 4.3, wid: 1.92, rw: .35, open: 1 },
  pickup: { name: 'מחרשה', max: 28, acc: 9.5, grip: 7, turn: 2.1, len: 5.0, wid: 1.98, rw: .42 },
  van: { name: 'חבית', max: 25, acc: 7.5, grip: 7, turn: 2.0, len: 4.9, wid: 1.98, rw: .36 },
  bike: { name: 'צרעה', max: 38, acc: 17, grip: 9, turn: 2.7, len: 2.1, wid: .8, rw: .33, open: 1 },
  patrol: { name: 'ניידת משמר', max: 36, acc: 13.5, grip: 9.5, turn: 2.6, len: 4.6, wid: 1.86, rw: .34 },
  boat: { name: 'שחף', max: 27, acc: 8.5, grip: 1.7, turn: 1.55, len: 6.6, wid: 2.5, rw: 0, open: 1, boat: 1 }
};
const COLORS = [['חמר', 0xe8743b], ['לגונה', 0x1fa59a], ['חרדל', 0xf2b63c], ['עצם', 0xf4ead6], ['עמוק', 0x1f4d5a], ['פלפל', 0xb8321f], ['דקל', 0x5c9c46], ['לילה', 0x20262b], ['קרח', 0x9fd3d6], ['נחושת', 0x9c5a36]];
const glass = C(0x1f3a3f), dark = C(0x25292b), chrome = C(0xdfe5e0), LAMPF = C(0xfff0cc, 1.6), LAMPR = C(0xff3a1c, 1.1);
function extr(pts, w, taper, y0, y1, bev = .06, arches) {
  const s = new T.Shape(); s.moveTo(pts[0][0], pts[0][1]);
  if (arches) for (const [z, r] of arches) { s.lineTo(z - r, pts[0][1]); s.absarc(z, pts[0][1], r, PI, 0, true); }
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelSize: bev * .8, bevelThickness: bev, bevelSegments: 2, curveSegments: 7 }); g.translate(0, 0, -(w - bev * 2) / 2); g.rotateY(-PI / 2);
  if (taper) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = clamp((p.getY(i) - y0) / (y1 - y0), 0, 1); p.setX(i, p.getX(i) * (1 - taper * k)); } g.computeVertexNormals(); } return g;
}
const ID = new T.Matrix4(), WHITE = C(0xffffff);
const vgeo = {};
/* מרכב רציף: חתכים מעוגלים לאורך הרכב. חלונות, דלתות, פנסים וגריל מחושבים לכל פיקסל */
const BODY = {
  compact: { belt: .93, roof: 1.49, top: [[-1.85, .72], [-1.80, 1.0], [-1.42, 1.41], [-.95, 1.49], [.05, 1.48], [.45, 1.33], [1.0, 1.0], [1.5, .90], [1.78, .76], [1.85, .6]], pil: [-1.25, -.28, .62], door: [-.98, -.26, .72], z: [-1.2, .42] },
  sedan: { belt: .92, roof: 1.43, top: [[-2.3, .70], [-2.22, .95], [-1.72, 1.03], [-1.12, 1.34], [-.62, 1.43], [.2, 1.42], [.55, 1.29], [1.12, .99], [1.85, .87], [2.2, .72], [2.3, .56]], pil: [-1.15, -.18, .86], door: [-1.08, -.17, .82], z: [-1.0, .5] },
  sport: { belt: .80, roof: 9, top: [[-2.15, .58], [-2.08, .84], [-1.75, .91], [-1.25, .92], [-1.0, .85], [.6, .85], [1.1, .82], [1.7, .70], [2.05, .54], [2.15, .42]], pil: [9, 9, 9], door: [9, -.72, .52], z: [9, 9], open: 1 },
  pickup: { belt: 1.12, roof: 1.77, top: [[-2.5, 1.02], [-2.46, 1.13], [-.62, 1.13], [-.55, 1.70], [-.40, 1.77], [.45, 1.76], [.72, 1.62], [1.18, 1.21], [1.95, 1.14], [2.38, 1.02], [2.5, .8]], pil: [-.34, .02, .98], door: [9, -.38, .92], z: [-.58, .7] },
  van: { belt: 1.12, roof: 1.96, top: [[-2.45, .95], [-2.42, 1.80], [-2.32, 1.95], [.9, 1.95], [1.22, 1.84], [1.95, 1.21], [2.25, 1.05], [2.42, .86], [2.45, .62]], pil: [.35, .36, 1.66], door: [-.75, .30, 1.42], z: [-9, 1.15] }
};
BODY.patrol = BODY.sedan;
function bodyLoft(t) {
  const sp = SPEC[t], B = BODY[t], L = sp.len / 2, W = sp.wid / 2, NS = 52, NR = 15, y0 = t === 'pickup' ? .36 : .24, raw = z => { const p = B.top; for (let i = 0; i < p.length - 1; i++) if (z <= p[i + 1][0]) return lerp(p[i][1], p[i + 1][1], clamp((z - p[i][0]) / (p[i + 1][0] - p[i][0]), 0, 1)); return p[p.length - 1][1]; }, top = z => { let a = 0; for (let k = -3; k <= 3; k++) a += raw(clamp(z + k * .035, -L, L)); return a / 7; };
  const P = [], I = [], ring = 2 * NR - 1, st = []; for (let i = 0; i <= NS; i++) { const k = i / NS, e = .5 - .5 * Math.cos(k * PI); st.push(lerp(-L, L, lerp(k, e, .55))); }
  const sec = (z, yT, wS, inset) => { const bl = Math.min(B.belt, yT - .015), gh = Math.max(0, yT - bl), roofy = sstep(.10, .34, gh), o = []; for (let q = 0; q < NR; q++) { let x, y; if (q === 0) { x = .84; y = y0 + .02; } else if (q === 1) { x = .955; y = y0 + .06; } else if (q <= 5) { const u = (q - 1) / 4; y = lerp(y0 + .06, bl - .05, u); x = .955 + .045 * Math.sin(u * PI * .8); } else if (q === 6) { x = .982; y = bl; } else { const u = (q - 6) / 8; const xr = u < .5 ? lerp(.945, .775, u * 2) : .775 * Math.cos((u - .5) * PI) ** .62, yr = u < .5 ? lerp(bl + .012, yT - .085, u * 2) : lerp(yT - .085, yT, Math.sin((u - .5) * PI) ** .8), xh = .955 * Math.cos(u * PI / 2) ** .55, yh = bl + (yT - bl) * Math.sin(u * PI / 2) ** .75; x = lerp(xh, xr, roofy); y = lerp(yh, yr, roofy); } o.push([x * W * wS, lerp(y, (y0 + yT) / 2, inset)]); } return o; };
  const push = (z, wS, ins) => { const s = sec(z, top(z), wS, ins); for (let q = 0; q < NR; q++) P.push(s[q][0], s[q][1], z); for (let q = NR - 2; q >= 0; q--) P.push(-s[q][0], s[q][1], z); };
  const plan = z => { const d = L - Math.abs(z), r = z > 0 ? .62 : .40; return d >= r ? 1 : 1 - .20 * (1 - Math.sqrt(Math.max(0, 1 - (1 - d / r) ** 2))); };
  push(-L + .03, plan(-L) * .55, .55); push(-L + .004, plan(-L) * .93, .10); st.forEach(z => push(clamp(z, -L, L), plan(z), 0)); push(L - .004, plan(L) * .93, .10); push(L - .03, plan(L) * .55, .55); const n = P.length / 3 / ring;
  for (let i = 0; i < n - 1; i++) for (let q = 0; q < ring - 1; q++) { const a = i * ring + q, b = a + ring; I.push(a, b, a + 1, a + 1, b, b + 1); } for (const [i, f] of [[0, 0], [n - 1, 1]]) for (let q = 1; q < ring - 1; q++) f ? I.push(i * ring, i * ring + q + 1, i * ring + q) : I.push(i * ring, i * ring + q, i * ring + q + 1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const nn = g.attributes.normal; if (nn.getX(((n >> 1) * ring) + 4) < 0) { for (let i = 0; i < I.length; i += 3) { const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } g.setIndex(I); g.computeVertexNormals(); } g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); return g;
}
function carMat(t, color) {
  const B = BODY[t], sp = SPEC[t], m = new T.MeshPhysicalMaterial({ color, roughness: .42, metalness: .25, clearcoat: 1, clearcoatRoughness: .04, side: T.DoubleSide }); if (!B) return m; const u = { cB: { value: new T.Vector4(B.belt, B.roof, sp.len / 2, sp.wid / 2) }, cP: { value: new T.Vector4(...B.pil, B.open || 0) }, cD: { value: new T.Vector4(...B.door, sp.rw + .075) }, cZ: { value: new T.Vector4(...B.z, sp.len / 2 - (t === 'sport' ? .8 : .78), sp.rw) }, uOn: { value: 0 } }; m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uNight }); sh.vertexShader = 'varying vec3 vO,vM;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vM=normal;');
    sh.fragmentShader = 'uniform vec4 cB,cP,cD,cZ;uniform float uNight,uOn;varying vec3 vO,vM;\n' + sh.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
    float glassK=0.;{ vec3 p=vO,n=normalize(vM);float ax=abs(p.x),wd=min(length(vec2(p.z-cZ.z,p.y-cZ.w)),length(vec2(p.z+cZ.z,p.y-cZ.w)));if(wd<cD.w&&ax>cB.w-.32)discard;if(cP.w>.5&&ax<cB.w*.74&&p.z>-1.02&&p.z<.50&&p.y>.74)discard;
      float aa=.004+fwidth(p.z)+fwidth(p.y);float up=smoothstep(cB.x+.020,cB.x+.020+aa,p.y)*smoothstep(cB.y-.062,cB.y-.062-aa,p.y);float side=smoothstep(.66,.74,abs(n.x)),fb=smoothstep(.62,.50,abs(n.x));float zin=smoothstep(cP.x-aa,cP.x+aa,p.z)*smoothstep(cP.z+aa,cP.z-aa,p.z-(cB.x-p.y)*.55*step(0.,p.z)),bp=smoothstep(.030,.030+aa,abs(p.z-cP.y));
      float g=up*side*zin*bp+up*fb*step(cZ.y-.05,p.z)+up*fb*step(p.z,cZ.x+.25)*step(-5.,cZ.x);glassK=clamp(g,0.,1.);float rub=up*(1.-glassK)*side*.0;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.016,.017),glassK);roughnessFactor=mix(roughnessFactor,.04,glassK);metalnessFactor=mix(metalnessFactor,0.,glassK);
      float dl=min(abs(p.z-cD.x),min(abs(p.z-cD.y),abs(p.z-cD.z)));float gap=smoothstep(.0035+aa*.5,.0025,dl)*smoothstep(.6,.8,abs(n.x))*step(.33,p.y)*step(p.y,cB.x+.02)*clamp(1.6-aa*60.,0.,1.);float hood=smoothstep(.0035+aa*.5,.0025,abs(ax-cB.w*.80))*step(.6,n.y)*step(cZ.y+.55,p.z)*clamp(1.6-aa*60.,0.,1.);float beltl=smoothstep(.012+aa,.010,abs(p.y-cB.x-.012))*step(.5,abs(n.x))*step(cB.y,8.)*step(cP.x-.05,p.z)*step(p.z,cP.z+.12);
      diffuseColor.rgb*=1.-.85*max(gap,hood);if(beltl>.5&&glassK<.5){diffuseColor.rgb=vec3(.03);roughnessFactor=.4;}
      float skirt=smoothstep(.355,.345,p.y);float arch=smoothstep(cD.w+.028,cD.w+.022,wd)*step(cB.w-.4,ax);float blk=max(skirt,arch);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022),blk);roughnessFactor=mix(roughnessFactor,.75,blk);metalnessFactor*=1.-blk;
      float F=step(cB.z-.42,p.z),K=step(p.z,-cB.z+.30),hy=min(cB.x-.24,.70);if(F>.5){float gr=step(abs(p.y-(hy-.17)),.075)*step(ax,cB.w*.52);if(gr>.5){diffuseColor.rgb=vec3(.015)+.10*step(.62,fract(p.y*38.));roughnessFactor=.5;metalnessFactor=.6;}
        float q=length(max(abs(vec2(ax-cB.w*.70,p.y-hy))-vec2(cB.w*.155,.030),0.))-.028;if(q<0.){float c=smoothstep(.05,.0,abs(fract((ax-cB.w*.70)*9.)-.5)*.1);diffuseColor.rgb=vec3(.30,.32,.33);roughnessFactor=.08;metalnessFactor=.7;totalEmissiveRadiance+=vec3(1.,.90,.74)*(.10+uOn*uNight*7.);}}
      if(K>.5){float ty=cB.x-.17;float q=length(max(abs(vec2(ax-cB.w*.70,p.y-ty))-vec2(cB.w*.17,.028),0.))-.026;if(q<0.){diffuseColor.rgb=vec3(.28,.012,.008);roughnessFactor=.12;metalnessFactor=0.;totalEmissiveRadiance+=vec3(1.,.035,.012)*(.05+uOn*uNight*2.6);}if(abs(p.y-(ty-.20))<.055&&ax<.23){diffuseColor.rgb=vec3(.62,.60,.52)*(.75+.25*step(.3,fract(p.x*22.)));roughnessFactor=.5;metalnessFactor=0.;}} }`);
  }; m.customProgramCacheKey = () => 'car'; return m;
}
function vehicleGeo(t) {
  if (vgeo[t]) return vgeo[t]; const s = SPEC[t], P = new Geo(), D = new Geo(), L = s.len / 2, W = s.wid, wh = []; let zf = L - (t === 'sport' ? .8 : .78), zr = -zf, loft = null;
  if (BODY[t]) { const B = BODY[t], rub = C(0x17191a), mz = Math.max(...B.pil.filter(v => v < 5), .42) - .12; loft = bodyLoft(t);
    for (const z of [zf, zr]) D.cyl(0, s.rw, z, s.rw + .07, W - .56, C(0x0c0d0e), 14, null, 0, PI / 2); D.box(0, .30, 0, W * .80, .12, s.len * .86, C(0x101112));
    for (const q of [-1, 1]) { D.ball(q * (W / 2 + .09), B.belt + .085, mz, .1, rub, .62, .55, 1.0); D.box(q * (W / 2 + .01), B.belt + .04, mz, .12, .03, .05, rub); for (const d of B.door.slice(1)) if (d < 5) D.box(q * (W * .497), B.belt - .11, d - (t === 'sport' && d > 0 ? .2 : .82) + (d === B.door[1] && t !== 'sport' ? 0 : 0), .035, .028, .17, C(0x8d9293)); D.cyl(q * .45, .26, -L + .02, .035, .16, C(0x8d9293), 8, null, PI / 2); }
    if (t === 'patrol') { D.box(0, 1.50, -.15, 1.1, .05, .26, rub); for (const q of [-1, 1]) { D.box(q * W * .503, .70, -.1, .012, .16, 2.6, C(0x155e63)); D.box(q * W * .503, .58, -.1, .012, .04, 2.6, C(0xc79a3a)); } D.box(0, .52, L + .06, 1.1, .34, .08, rub); }
    if (t === 'compact') for (const q of [-1, 1]) D.box(q * .55, 1.53, -.45, .035, .035, 1.15, rub);
    if (t === 'pickup') { D.box(0, 1.10, -1.58, W * .80, .08, 1.72, C(0x141516)); for (const q of [-1, 1]) D.box(q * W * .43, 1.15, -1.55, .07, .05, 1.85, rub); D.box(.32, 1.32, -1.95, .72, .42, .62, C(0xa88a62)); D.box(-.42, 1.26, -1.6, .55, .30, .8, C(0x5d7468)); }
    if (t === 'sport') { D.box(0, .52, -.25, W * .72, .06, 1.6, C(0x141516)); for (const q of [-1, 1]) { D.box(q * .38, .66, -.42, .50, .20, .52, C(0x8a5a38)); D.box(q * .38, .93, -.76, .48, .58, .15, C(0x8a5a38), 0, -.24); D.ball(q * .38, 1.21, -.86, .11, C(0x8a5a38), .9, .6, 1.3); } D.box(0, .78, .36, W * .72, .16, .34, C(0x17191a), 0, .25); D.add(prim('swh', () => new T.TorusGeometry(.17, .017, 6, 20)), mat4(.38, .86, .12, 1, 1, 1, 0, -.35), C(0x17191a)); for (const q of [-1, 1]) D.box(q * W * .36, 1.0, .46, .035, .46, .045, C(0x17191a), 0, -.68); D.box(0, 1.17, .29, W * .73, .03, .04, C(0x17191a)); }
  }
  if (BODY[t]) { } else if (t === 'bike') {
    zf = .74; zr = -.72; P.ball(0, .82, .16, .2, WHITE, .85, 1.7); P.ball(0, .72, -.62, .15, WHITE, .5, 2.1); P.ball(0, .78, .72, .13, WHITE, .35, 1.9); D.box(0, .82, -.35, .26, .1, .66, C(0x4a2f1f)); D.cyl(0, .48, .05, .2, .32, dark, 10, null, 0, PI / 2); D.box(0, .5, -.1, .16, .3, .7, C(0x4a5052)); for (const q of [-1, 1]) { D.cyl(q * .1, .68, .66, .03, .85, chrome, 6, null, -.3); D.cyl(q * .17, .4, -.55, .055, .75, chrome, 8, null, PI / 2 - .1); D.box(q * .28, 1.08, .42, .26, .045, .05, dark); D.box(q * .08, .5, -.45, .05, .06, .6, dark); } D.ball(0, .94, .68, .1, LAMPF); D.box(0, .85, -.95, .16, .06, .05, LAMPR);
  } else { // סירה: גוף מחתכים
    const N = 10, st = []; for (let i = 0; i <= N; i++) { const k = i / N, z = -L + k * s.len, w = W / 2 * (k < .45 ? .92 + k * .18 : Math.sqrt(Math.max(0, 1 - ((k - .45) / .55) ** 2.4))); st.push({ z, w, g: .5 + k * k * .42, c: -.05 + k ** 3 * .55, k: -.38 + k ** 4 * .95 }); }
    for (let i = 0; i < N; i++) { const a = st[i], b = st[i + 1]; for (const q of [1, -1]) { const F = (A, B, E, H, G_, c) => q > 0 ? G_.quad(A, B, E, H, c) : G_.quad(B, A, H, E, c); F(V3(q * b.w, b.g, b.z), V3(q * a.w, a.g, a.z), V3(q * a.w * .82, a.c, a.z), V3(q * b.w * .82, b.c, b.z), P, WHITE); F(V3(q * b.w * .82, b.c, b.z), V3(q * a.w * .82, a.c, a.z), V3(0, a.k, a.z), V3(0, b.k, b.z), D, C(0xf4ead6)); F(V3(q * a.w, a.g, a.z), V3(q * b.w, b.g, b.z), V3(q * b.w * .8, b.g + .03, b.z), V3(q * a.w * .8, a.g + .03, a.z), D, C(0xb77a48)); if (i > 5) F(V3(q * a.w * .8, a.g + .03, a.z), V3(q * b.w * .8, b.g + .03, b.z), V3(0, b.g + .1, b.z), V3(0, a.g + .1, a.z), D, C(0xf8f0df)); } }
    D.box(0, .12, -1.1, W * .78, .06, 4.2, C(0xc99a68)); D.box(0, .3, -L + .02, W * .9, .7, .08, C(0xf4ead6)); for (const q of [-1, 1]) { D.box(q * .5, .35, -.55, .62, .4, .6, C(0xf4ead6)); D.box(q * .5, .72, -.88, .6, .5, .12, C(0xe8a24a)); } D.box(0, .35, -2.2, 1.8, .36, .6, C(0xe8a24a)); D.box(0, .65, .55, W * .72, .4, .4, C(0xf8f0df)); D.box(0, .55, -L - .25, .5, .7, .5, dark); D.box(0, .95, -L - .25, .56, .2, .6, C(0xe8743b)); D.box(.7, .8, 2.1, .1, .1, .1, C(0x4fe0cf, 2)); D.box(-.7, .8, 2.1, .1, .1, .1, C(0xff5a30, 2));
  }
  if (t === 'bike') wh.push([0, zf], [0, zr]); else if (t !== 'boat') for (const z of [zf, zr]) for (const q of [-1, 1]) wh.push([q * (W / 2 - .13), z]);
  return vgeo[t] = { paint: loft || P.build(), detail: D.build(), wheels: wh };
}
const vehicles = [], MAXW = 260;
const wheelIM = (() => { const g = new Geo(), ti = C(0x131415), al = C(0xa9adad); g.add(prim('tyre', () => new T.LatheGeometry([[.66, -.42], [.72, -.5], [.90, -.52], [.975, -.42], [1, -.25], [1, .25], [.975, .42], [.90, .52], [.72, .5], [.66, .42]].map(p => new T.Vector2(...p)), 28).rotateZ(PI / 2)), ID, ti); for (const q of [-1, 1]) { g.add(prim('rimr', () => new T.TorusGeometry(.65, .035, 6, 28).rotateY(PI / 2)), mat4(q * .43, 0, 0), al); g.cyl(q * .34, 0, 0, .13, .16, al, 10, null, 0, PI / 2); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.box(q * .36, Math.cos(a) * .37, Math.sin(a) * .37, .10, .54, .075, al, 0, a); } } g.cyl(0, 0, 0, .60, .30, C(0x1c1e1f), 18, null, 0, PI / 2); const m = new T.InstancedMesh(g.build(), propMat, MAXW); m.frustumCulled = false; m.castShadow = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(m); return m; })();
const beamG = new T.PlaneGeometry(5, 13).rotateX(-PI / 2).translate(0, 0, 7.6);
const carBeams = new T.InstancedMesh(beamG, poolMat.clone(), 64); carBeams.material.color.set(0xffdfa8); carBeams.frustumCulled = false; scene.add(carBeams);
let vid = 0;
const wsMat = new T.MeshPhysicalMaterial({ color: 0x9fb8b4, roughness: .04, metalness: 0, transparent: true, opacity: .28, side: T.DoubleSide }), windshield = b => { const m = new T.Mesh(new T.PlaneGeometry(b ? 1.7 : 1.36, .44), wsMat); m.position.set(0, b ? 1.0 : 1.0, b ? .72 : .46); m.rotation.x = b ? -.5 : -.68; return m; };

function makeVehicle(type, x, z, a, color, mode = 'parked') {
  const sp = SPEC[type], g = vehicleGeo(type), grp = new T.Group(); grp.rotation.order = 'YXZ';
  const pm = carMat(type, color), paint = mesh(g.paint, pm), det = mesh(g.detail, propMat); if (type === 'sport') grp.add(windshield()); if (type === 'boat') grp.add(windshield(1)); grp.add(paint, det); scene.add(grp);
  const v = { id: vid++, type, spec: sp, boat: !!sp.boat, len: sp.len, wid: sp.wid, x, z, y: sp.boat ? SEA + .25 : groundH(x, z), a, vel: { x: 0, z: 0 }, steer: 0, thr: 0, roll: 0, pitch: 0, spin: 0, mode, color, lvl: 0, grp, pm, wheels: g.wheels, off: { x: 0, z: 0, vx: 0, vz: 0 }, driver: -1, stun: 0, wait: 0 };
  if (type === 'patrol') v.bar = [[-.3, 0x2f8cff], [.3, 0xff3a22]].map(([bx, c]) => { const m = new T.Mesh(prim('box'), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .2, roughness: .2 })); m.scale.set(.46, .11, .24); m.position.set(bx, 1.57, -.15); grp.add(m); return m; });
  vehicles.push(v); return v;
}
const paintV = (v, c) => { v.color = c; v.pm.color.set(c); };
const fwd = v => [Math.sin(v.a), Math.cos(v.a)];
const vmax = v => v.spec.max * (1 + v.lvl * .12), vspeed = v => v.vel.x * Math.sin(v.a) + v.vel.z * Math.cos(v.a);

let shake = 0;
function crash(v, imp, o) { if (v.driver === S.ci && imp > 6) S.hits = (S.hits || 0) + 1; if (v.driver === S.ci && o) { if (o === armored) ramArmored(imp); if (o.police && imp > 8 && S.heat > 0) addHeat(Math.min(5, S.heat + .3)); } if (imp > 3) { sfx.bump(imp); if (v.driver === S.ci) shake = Math.min(1, shake + imp * .04); if (imp > 14 && v.driver === S.ci) { S.crashes = (S.crashes || 0) + 1; if (S.crashes % 5 === 1) post('crash', 1); } } }
function drive(v, inp, dt) { // inp: thr -1..1, steer -1..1 (ימינה חיובי), brake
  const s = v.spec, f = fwd(v), r = [-f[1], f[0]]; let vf = v.vel.x * f[0] + v.vel.z * f[1], vl = v.vel.x * r[0] + v.vel.z * r[1];
  const off = !v.boat && surface(v.x, v.z), mx = vmax(v) * (off ? v.type === 'bike' || v.type === 'pickup' ? .75 : .58 : 1), up = (heroes[v.driver] && heroes[v.driver].i === 1 ? 1.12 : 1) * (1 + v.lvl * .1), deep = !v.boat && landHere(v) < SEA - .35;
  v.thr = inp.thr; const v0 = vf;
  if (inp.thr > 0) vf += (vf < -.5 ? 24 : s.acc * up * Math.max(0, 1 - (vf / mx) ** 2)) * inp.thr * dt; else if (inp.thr < 0) vf += (vf > .5 ? -26 : -s.acc * .6 * Math.max(0, 1 + vf / (mx * .3))) * -inp.thr * dt; else vf -= Math.sign(vf) * Math.min(Math.abs(vf), (1.6 + Math.abs(vf) * .16) * dt);
  if (vf > mx) vf -= (vf - mx) * 2.2 * dt; if (inp.brake) vf -= Math.sign(vf) * Math.min(Math.abs(vf), (v.boat ? 5 : 11) * dt); if (deep) { vf *= Math.exp(-3 * dt); vl *= Math.exp(-3 * dt); }
  v.steer = damp(v.steer, inp.steer, inp.steer ? 7 : 10, dt); const sf = clamp(vf / 6, -1, 1) / (1 + Math.max(0, Math.abs(vf) - 6) * .03), yaw = v.steer * s.turn * (v.boat ? clamp(Math.abs(vf) / 5 + Math.abs(inp.thr) * .4, 0, 1) * Math.sign(vf || 1) : sf) * (inp.brake && Math.abs(vf) > 7 ? 1.35 : 1);
  vl *= Math.exp(-(inp.brake && !v.boat ? 1.5 : off ? s.grip * .5 : s.grip) * dt); v.slip = Math.abs(vl);
  v.vel.x = f[0] * vf + r[0] * vl; v.vel.z = f[1] * vf + r[1] * vl; v.a = wrap(v.a - yaw * dt);
  const lat = yaw * vf; v.roll = damp(v.roll, v.type === 'bike' ? clamp(lat * .035, -.65, .65) : v.boat ? clamp(lat * .018, -.3, .3) : clamp(-lat * .0032, -.08, .08), 7, dt); v.acc = damp(v.acc || 0, (vf - v0) / dt, 5, dt);
}
const landHere = v => groundH(v.x, v.z);
const circ = (v, k) => v.type === 'bike' ? [v.x + Math.sin(v.a) * k * .6, v.z + Math.cos(v.a) * k * .6] : [v.x + Math.sin(v.a) * k * (v.len / 2 - v.wid / 2), v.z + Math.cos(v.a) * k * (v.len / 2 - v.wid / 2)];
const tp = { x: 0, z: 0 };
function integrate(v, dt) {
  const sp = hyp(v.vel.x, v.vel.z), n = Math.max(1, Math.ceil(sp * dt / .7)), h = dt / n;
  for (let q = 0; q < n; q++) {
    const ox = v.x, oz = v.z; v.x += v.vel.x * h; v.z += v.vel.z * h;
    for (const k of [1, 0, -1]) { const c = circ(v, k), rad = v.wid / 2; tp.x = c[0]; tp.z = c[1]; if (collide(tp, rad, v.y + .5)) { const dx = tp.x - c[0], dz = tp.z - c[1]; v.x += dx; v.z += dz; const vn = v.vel.x * hit.x + v.vel.z * hit.z; if (vn < 0) { v.vel.x -= hit.x * vn * 1.25; v.vel.z -= hit.z * vn * 1.25; v.vel.x *= .97; v.vel.z *= .97; crash(v, -vn); const s = Math.sin(v.a) * hit.z - Math.cos(v.a) * hit.x; v.a -= clamp(s * k * -vn * .012, -.09, .09); } } }
    if (v.boat) { for (const k of [1, -1]) { const c = circ(v, k * 1.15); if (groundH(c[0], c[1]) > SEA - .45) { v.x = ox; v.z = oz; const g = [groundH(c[0] + 1, c[1]) - groundH(c[0] - 1, c[1]), groundH(c[0], c[1] + 1) - groundH(c[0], c[1] - 1)], l = hyp(...g); crash(v, sp); if (l > .01) { v.vel.x = -g[0] / l * Math.min(4, sp * .4 + .6); v.vel.z = -g[1] / l * Math.min(4, sp * .4 + .6); } else { v.vel.x *= -.3; v.vel.z *= -.3; } break; } } }
    else if (groundH(v.x, v.z) - groundH(ox, oz) > .9) { v.x = ox; v.z = oz; crash(v, sp); v.vel.x *= -.25; v.vel.z *= -.25; }
    v.x = clamp(v.x, WORLD.x0, WORLD.x1); v.z = clamp(v.z, WORLD.z0, WORLD.z1);
  }
}
function vehVeh(v) { // נהוג או מתגלגל מול שאר הרכבים
  for (const o of vehicles) {
    if (o === v || o.gone || Math.abs(o.x - v.x) > 8 || Math.abs(o.z - v.z) > 8) continue;
    for (const i of [1, 0, -1]) for (const j of [1, 0, -1]) {
      const a = circ(v, i), b = circ(o, j), dx = a[0] - b[0], dz = a[1] - b[1], d = hyp(dx, dz) || .01, m = (v.wid + o.wid) / 2 * .97; if (d >= m) continue;
      const nx = dx / d, nz = dz / d, ov = m - d; v.x += nx * ov * .7; v.z += nz * ov * .7; if (o.mode === 'traffic') { o.off.x -= nx * ov * .3; o.off.z -= nz * ov * .3; } else { o.x -= nx * ov * .3; o.z -= nz * ov * .3; }
      const rv = (v.vel.x - o.vel.x) * nx + (v.vel.z - o.vel.z) * nz; if (rv < 0) { const J = -rv * .75; v.vel.x += nx * J * .8; v.vel.z += nz * J * .8; if (o.mode === 'traffic') { o.off.vx -= nx * J * .8; o.off.vz -= nz * J * .8; o.stun = 1.6; if (J > 2) sfx.honk(.1); } else if (o.driver < 0) { o.vel.x -= nx * J; o.vel.z -= nz * J; } crash(v, -rv, o); }
    }
  }
}
/* ── גרף תנועה ── */
const nodeLock = {}, NK = (i, j) => i * 10 + j, DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]], ND = 9.5, LANE = 2.75;
const okNode = (i, j) => i >= 0 && i < XR.length && j >= 0 && j < ZR.length;
function setEdge(v, i, j, d, s = 0) { const D = DIRS[d]; v.e = { i, j, d }; const ax = XR[i], az = ZR[j], bx = XR[i + D[0]], bz = ZR[j + D[1]], ox = -D[1] * LANE, oz = D[0] * LANE; v.path = { x0: ax + D[0] * ND + ox, z0: az + D[1] * ND + oz, x1: bx - D[0] * ND + ox, z1: bz - D[1] * ND + oz }; v.path.L = hyp(v.path.x1 - v.path.x0, v.path.z1 - v.path.z0); v.s = s; v.turn = null; v.nextD = -1; }
function chooseTurn(v) { const D = DIRS[v.e.d], i = v.e.i + D[0], j = v.e.j + D[1], o = []; for (let d = 0; d < 4; d++) if ((d + 2) % 4 !== v.e.d && okNode(i + DIRS[d][0], j + DIRS[d][1])) { o.push(d); if (d === v.e.d) o.push(d); } v.nextD = mpick(o); v.ni = i; v.nj = j; }
function trafficSpawn(v, far) { for (let q = 0; q < 40; q++) { const i = Math.random() * XR.length | 0, j = Math.random() * ZR.length | 0, d = Math.random() * 4 | 0; if (!okNode(i + DIRS[d][0], j + DIRS[d][1])) continue; setEdge(v, i, j, d); v.s = Math.random() * v.path.L * .85; const k = v.s / v.path.L; v.x = lerp(v.path.x0, v.path.x1, k); v.z = lerp(v.path.z0, v.path.z1, k); const p = me().pos; if (far && hyp(v.x - p.x, v.z - p.z) < 130) continue; if (vehicles.some(o => o !== v && !o.gone && hyp(o.x - v.x, o.z - v.z) < 9)) continue; break; } v.mode = 'traffic'; v.cs = 8; v.stun = 0; v.wait = 0; v.off = { x: 0, z: 0, vx: 0, vz: 0 }; v.a = Math.atan2(DIRS[v.e.d][0], DIRS[v.e.d][1]); v.y = 0; v.roll = v.pitch = 0; v.cruise = mr(8.5, 13); }
function freeLock(v) { for (const k in nodeLock) if (nodeLock[k] === v) delete nodeLock[k]; }
function updateTraffic(v, dt) {
  let target = v.cruise; const f = fwd(v), inT = !!v.turn, look = inT ? 7 : 6 + v.cs * 1.3; let block = 1e9;
  const chk = (x, z, rad, len) => { const dx = x - v.x, dz = z - v.z; if (Math.abs(dx) > 26 || Math.abs(dz) > 26) return; const fd = dx * f[0] + dz * f[1], l = Math.abs(dx * -f[1] + dz * f[0]); if (fd > 0 && l < rad) block = Math.min(block, fd - v.len / 2 - len); };
  for (const o of vehicles) if (o !== v && !o.gone && !o.boat) chk(o.x, o.z, 1.75, o.len / 2);
  const h = me(); if (!h.v) chk(h.pos.x, h.pos.z, 1.7, .5); for (const p of peds) if (p.t !== 'sit') chk(p.x, p.z, 1.5, .5);
  if (block < look) target = block < 2 ? 0 : Math.min(target, (block - 1.6) * 1.1); if (v.stun > 0) { v.stun -= dt; target = 0; }
  if (!inT) {
    if (v.nextD < 0) chooseTurn(v); const rem = v.path.L - v.s, k = NK(v.ni, v.nj);
    if (rem < 14) { target = Math.min(target, v.nextD === v.e.d ? 9 : 5.5); const L = nodeLock[k]; if (L !== v) { if (!L) { const D = DIRS[v.nextD]; const ex = XR[v.ni] + D[0] * (ND + 3) - D[1] * LANE, ez = ZR[v.nj] + D[1] * (ND + 3) + D[0] * LANE; if (rem < 9 && !vehicles.some(o => o !== v && !o.gone && Math.abs(o.x - ex) < 5 && Math.abs(o.z - ez) < 5)) { nodeLock[k] = v; v.lockT = 0; } } if (nodeLock[k] !== v) target = Math.min(target, Math.max(0, (rem - 1.2) * 1.2)); } }
  } else { target = Math.min(target, v.nextD === v.e.d ? 9 : 5); v.lockT += dt; }
  v.cs += clamp(target - v.cs, -16 * dt, 4.5 * dt); if (v.cs < .02) v.cs = 0; v.s += v.cs * dt;
  if (v.cs < .3) { v.wait += dt; if (v.wait > 5 && block < 4 && h.v && hyp(h.v.x - v.x, h.v.z - v.z) < 9) { sfx.honk(.07); v.wait = 1; } if (v.wait > 14 && hyp(h.pos.x - v.x, h.pos.z - v.z) > 70) { freeLock(v); trafficSpawn(v, 1); return; } } else v.wait = Math.max(0, v.wait - dt * 2);
  let x, z, dx, dz;
  if (!inT && v.s >= v.path.L) { if (nodeLock[NK(v.ni, v.nj)] !== v) v.s = v.path.L - .01; else { const D = DIRS[v.nextD], p = v.path, i = v.ni, j = v.nj, q = { x: XR[i] + D[0] * ND - D[1] * LANE, z: ZR[j] + D[1] * ND + D[0] * LANE }, D0 = DIRS[v.e.d], st = v.nextD === v.e.d; v.turn = { x0: p.x1, z0: p.z1, x1: q.x, z1: q.z, cx: st ? (p.x1 + q.x) / 2 : D0[0] ? q.x : p.x1, cz: st ? (p.z1 + q.z) / 2 : D0[1] ? q.z : p.z1 }; const u = v.turn; u.L = st ? hyp(u.x1 - u.x0, u.z1 - u.z0) : (hyp(u.cx - u.x0, u.cz - u.z0) + hyp(u.x1 - u.cx, u.z1 - u.cz)) * .82; v.s = 0; } }
  if (v.turn && v.s >= v.turn.L) { const s = v.s - v.turn.L; if (nodeLock[NK(v.ni, v.nj)] === v) delete nodeLock[NK(v.ni, v.nj)]; setEdge(v, v.ni, v.nj, v.nextD, s); }
  if (v.turn) { const u = v.turn, k = v.s / u.L, w = 1 - k; x = w * w * u.x0 + 2 * w * k * u.cx + k * k * u.x1; z = w * w * u.z0 + 2 * w * k * u.cz + k * k * u.z1; dx = w * (u.cx - u.x0) + k * (u.x1 - u.cx); dz = w * (u.cz - u.z0) + k * (u.z1 - u.cz); }
  else { const p = v.path, k = v.s / p.L; x = lerp(p.x0, p.x1, k); z = lerp(p.z0, p.z1, k); dx = p.x1 - p.x0; dz = p.z1 - p.z0; }
  const o = v.off; o.x += o.vx * dt; o.z += o.vz * dt; o.vx *= Math.exp(-4 * dt); o.vz *= Math.exp(-4 * dt); if (v.stun <= 0) { o.x = damp(o.x, 0, 1.2, dt); o.z = damp(o.z, 0, 1.2, dt); }
  const a = Math.atan2(dx, dz); v.steer = clamp(wrap(v.a - a) * 6, -1, 1); v.a = v.turn ? a : dampA(v.a, a, 10, dt); v.x = x + o.x; v.z = z + o.z; v.vel.x = Math.sin(v.a) * v.cs; v.vel.z = Math.cos(v.a) * v.cs; v.y = 0;
}
let wIdx = 0, bIdx = 0;
function poseVehicle(v, dt, cx, cz) {
  const d = hyp(v.x - cx, v.z - cz), vis = !v.gone && d < 380; v.grp.visible = vis; if (!vis) return; const sp = vspeed(v), t = uTime.value; let pt = 0, gr = 0;
  if (v.boat) { const b = Math.sin(t * 1.3 + v.id) * .07; v.y = SEA + .28 + b; pt = -clamp(sp * .011, -.05, .16) + Math.sin(t * 1.1 + v.id) * .02; gr = Math.sin(t * .9 + v.id * 2) * .03; }
  else if (v.mode !== 'traffic') { const f = fwd(v), h1 = groundH(v.x + f[0] * 1.3, v.z + f[1] * 1.3), h2 = groundH(v.x - f[0] * 1.3, v.z - f[1] * 1.3), g = Math.max((h1 + h2) / 2, SEA - 1.1); v.y = v.y - g > .5 ? Math.max(g, v.y - 9 * dt) : damp(v.y, g, 16, dt); v.pitch = damp(v.pitch, Math.abs(h1 - h2) > 1.2 ? 0 : -Math.atan2(h1 - h2, 2.6), 10, dt); pt = v.pitch - clamp((v.acc || 0) * .003, -.05, .04); }
  if (v.pm.userData.u) v.pm.userData.u.uOn.value = v.mode !== 'parked' || v.driver >= 0 ? 1 : 0; v.grp.position.set(v.x, v.y, v.z); v.grp.rotation.set(pt, v.a, v.roll + gr); v.grp.updateMatrixWorld(); v.spin += sp * dt / (v.spec.rw || 1);
  if (v.type === 'bike' && v.driver < 0) v.grp.rotation.z = .16, v.grp.updateMatrixWorld();
  if (d < 200) for (let i = 0; i < v.wheels.length && wIdx < MAXW; i++) { const w = v.wheels[i], front = w[1] > 0, r = v.spec.rw; mL.compose(pv.set(w[0], r, w[1]), quat.setFromEuler(eul.set(v.spin, front ? -v.steer * .45 : 0, 0, 'YXZ')), _s.set(v.type === 'bike' ? .13 : .24, r, r)); mL.premultiply(v.grp.matrixWorld); wheelIM.setMatrixAt(wIdx++, mL); } eul.order = 'XYZ';
  if (!v.boat && (v.mode === 'traffic' || v.driver >= 0) && uNight.value > .3 && bIdx < 64) { mL.compose(pv.set(v.x, v.y + .09, v.z), quat.setFromEuler(eul.set(0, v.a, 0)), ONE); carBeams.setMatrixAt(bIdx++, mL); }
}
/* יצירת הצי */
const RIDE = {};
{
  RIDE.kaya = makeVehicle('compact', -186, 55 - .05, -PI / 2, 0xf2b63c); RIDE.oren = makeVehicle('bike', 233, 54.6, PI / 2, 0xb8321f); RIDE.boat = makeVehicle('boat', 356, -9, PI / 2, 0x1fa59a); RIDE.boat2 = makeVehicle('boat', ISLE.x + 7, ISLE.z - 64, PI, 0xe8743b); RIDE.boat3 = makeVehicle('boat', PIER.x + 32, 190, 0, 0xf2b63c); RIDE.boat4 = makeVehicle('boat', 336, -14, PI / 2, 0xf4ead6);
  for (const k of ['kaya', 'oren', 'boat']) RIDE[k].owned = k;
  const ty = ['sport', 'sedan', 'pickup', 'compact', 'sport', 'van', 'bike', 'sedan', 'sport', 'bike', 'pickup', 'compact'], col = COLORS.map(c => c[1]);
  [[0, 3, 1], [1, 2, 0], [2, 1, 1], [3, 1, 0], [4, 3, 1], [5, 2, 0], [2, 4, 1], [5, 3, 1], [3, 2, 1], [4, 1, 0], [1, 4, 1], [5, 4, 1]].forEach(([i, j, s], q) => { const x = (XR[i] + XR[i + 1]) / 2 + rr(-14, 14); makeVehicle(ty[q], x, ZR[j] - (s ? 4.95 : -4.95), s ? -PI / 2 : PI / 2, col[q % col.length]); });
  makeVehicle('sport', GARAGE.x + 22, GARAGE.z + 22, 0, 0x20262b); makeVehicle('bike', COURT.x + 24, 58, 1.2, 0x5c9c46);
}
const TRAFFIC = 30; for (let q = 0; q < TRAFFIC; q++) { const v = makeVehicle(pick(['compact', 'compact', 'sedan', 'sedan', 'sedan', 'pickup', 'van', 'sport', 'bike']), 0, 0, 0, pick(COLORS)[1], 'traffic'); v.tr = 1; trafficSpawn(v); }
/* נהגי אופנוע בתנועה: רוכב קטן צמוד */
const riderGeo = (() => { const o = PED[0], g = new T.BufferGeometry(), P = new Float32Array(o.n * 3), N = new Float32Array(o.n * 3), K = new Float32Array(o.n * 3), pal = [0x94633f, 0x8d3f2e, 0x2e3a4c, 0x333333, 0x20262b].map(c => new T.Color(c)); for (let i = 0; i < o.n; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = o.D[o.bike + i * 4 + k] + [0, .55, -.38][k]; N[i * 3 + k] = o.D[o.bike + (o.n + i) * 4 + k]; pal[o.h.mat[i]].toArray(K, i * 3); } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); g.setIndex(new T.BufferAttribute(o.h.idx, 1)); return g; })();
for (const v of vehicles) if (v.type === 'bike') { v.rider = mesh(riderGeo); v.rider.visible = false; v.grp.add(v.rider); }
function updateVehicles(dt, cx, cz) {
  wIdx = bIdx = 0; const h = me();
  for (const v of vehicles) {
    if (v.gone) { v.grp.visible = false; continue; }
    if (v.mode === 'traffic') updateTraffic(v, dt); else if (v.mode === 'patrol' && v.driver < 0) { if (dt > 0) { if (v.wreck > 0) { drive(v, { thr: 0, steer: 0, brake: true }, dt); integrate(v, dt); v.dist = 999; } else updatePatrol(v, dt); } if (v.gone) { v.grp.visible = false; continue; } }
    else if (v.driver !== S.ci) { if (hyp(v.vel.x, v.vel.z) > .05) { v.vel.x *= Math.exp(-2.4 * dt); v.vel.z *= Math.exp(-2.4 * dt); integrate(v, dt); } if (v.tr && !v.owned && v.driver < 0 && hyp(v.x - h.pos.x, v.z - h.pos.z) > 150) trafficSpawn(v, 1); v.roll = damp(v.roll, 0, 5, dt); v.thr = 0; v.steer = damp(v.steer, 0, 4, dt); }
    if (v.rider) v.rider.visible = v.mode === 'traffic';
    poseVehicle(v, dt, cx, cz);
  }
  for (let i = wIdx; i < (updateVehicles.lw || MAXW); i++) wheelIM.setMatrixAt(i, ZERO); updateVehicles.lw = wIdx; wheelIM.count = wIdx; wheelIM.instanceMatrix.needsUpdate = true; carBeams.count = bIdx; carBeams.instanceMatrix.needsUpdate = true; carBeams.material.opacity = uNight.value * .45;
}
