/* דמויות: גיבורים עם מפרקים, והולכי רגל באינסטנסים */
const CHARS = [
  { id: 'kaya', f: true, name: 'קאיה', full: 'קאיה מרון', role: 'שליחה וגולשת לשעבר', perk: 'רצה מהר יותר, וטווח הדיוק שלה בכדורסל רחב יותר', color: '#1fa59a', run: 9.2, skin: 0x94633f, hair: 0x21140e },
  { id: 'oren', f: false, name: 'אורן', full: 'אורן דה־לוק', role: 'מכונאי סירות', perk: 'רכבים מאיצים אצלו חזק יותר, ו־15% הנחה במוסך', color: '#e8743b', run: 7.9, skin: 0xcf9d78, hair: 0x40261a }
];
const BONES = ['hips', 'torso', 'head', 'armL', 'foreL', 'handL', 'legL', 'shinL', 'footL', 'armR', 'foreR', 'handR', 'legR', 'shinR', 'footR'], BPAR = [-1, 0, 1, 1, 3, 4, 0, 6, 7, 1, 9, 10, 0, 12, 13];
function rig(h) { const root = new T.Group(), J = {}, list = []; BONES.forEach((n, i) => { const b = new T.Bone(), p = h.J[n], q = BPAR[i] < 0 ? [0, 0, 0] : h.J[BONES[BPAR[i]]]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); (BPAR[i] < 0 ? root : list[BPAR[i]]).add(b); list.push(b); J[n] = b; }); root.updateMatrixWorld(true); return { root, J, list, HY: h.J.hips[1], ph: 0 }; }
function humanGeo(h) {
  const g = new T.BufferGeometry(), col = new Float32Array(h.n * 3), c = new T.Color(); g.setAttribute('position', new T.BufferAttribute(h.pos, 3)); g.setIndex(new T.BufferAttribute(h.idx, 1)); for (let i = 0; i < h.n; i++) { c.setRGB(h.col[i * 3] / 255, h.col[i * 3 + 1] / 255, h.col[i * 3 + 2] / 255, T.SRGBColorSpace); c.toArray(col, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(Array.from(h.si), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(Float32Array.from(h.sw, v => v / 255), 4)); g.setAttribute('aCut', new T.BufferAttribute(h.cut, 1, true)); g.setAttribute('aMat', new T.BufferAttribute(Float32Array.from(h.mat), 1)); g.computeVertexNormals(); return g;
}
/* חומר אנושי: עור עם פנים מצוירות לכל פיקסל, בד, נעל, שיער */
const HFRAG = `if(vCut<.5)discard;int mk=int(vMat+.5);vec4 hn=texture2D(uNoise,vOP.xy*vec2(3.1,3.1)+vOP.z*2.),hf=texture2D(uNoise,vOP.xy*17.+vOP.z*13.);
  if(mk==0){ vec3 sk=vSkin;float ax=abs(vOP.x);bool fr=vOP.z>FC.z-.055&&vOP.y>FC.y-.13;sk*=.93+.14*hn.r;sk*=.96+.08*hf.g;
    if(fr){ float ch=exp(-(sq((ax-.042)/.022)+sq((vOP.y-FC.y+.045)/.02)))+.8*exp(-(ax*ax/.00016+sq((vOP.y-FC.y+.040)/.011)));sk=mix(sk,sk*vec3(1.08,.80,.76),ch*.55);
      float lx=ax/.0265,ly=vOP.y-LP.y;float top=.0085*(1.-lx*lx)*(1.-.22*exp(-ax*ax/.00002)),bot=-.0100*(1.-lx*lx);float lm=smoothstep(.0014,-.0004,max(ly-top,bot-ly))*step(ax,.0265);sk=mix(sk,sk*LIP,lm*.75);sk*=1.-.55*exp(-sq(ly/.0011))*smoothstep(1.02,.85,lx);roughnessFactor=mix(.52,.34,lm);
      float ex=ax-FC.x,ey=vOP.y-FC.y;float er=length(vec2(ex/.0175,(ey-.0008)/.0088));sk*=1.-.62*smoothstep(1.35,.98,er)*step(-.002,ey+.004);sk*=1.-.16*smoothstep(2.1,1.2,er);
      float bx=(ax-.013)/.040,by=FC.y+BROW+.0065*sin(clamp(bx,0.,1.)*2.35)-.002,bt=BRT*(1.-.55*bx)*smoothstep(-.05,.12,bx);float bm=smoothstep(bt+.0012,bt*.35,abs(vOP.y-by))*smoothstep(1.04,.88,bx)*step(-.04,bx);bm*=.55+.6*texture2D(uNoise,vec2(vOP.x*14.+vOP.y*9.,vOP.y*5.)).g;sk=mix(sk,vHair*.75,clamp(bm,0.,.93));
      sk*=1.-STB*.30*smoothstep(.02,-.01,vOP.y-LP.y-.016)*smoothstep(.45,.6,hf.g); }
    diffuseColor.rgb=sk;roughnessFactor=min(roughnessFactor,.56);hB=hf.g*.0004; }
  else if(mk==1||mk==2){ vec3 cl=mk==1?vTop*diffuseColor.rgb:vBot*diffuseColor.rgb;vec2 wv=vec2(atan(vOP.x,vOP.z+.05)*.16,vOP.y);float we=sin(wv.x*2600.)*sin(wv.y*2600.);float fd=texture2D(uNoise,vec2(wv.x*2.2+vOP.x*2.,vOP.y*.75+hn.r*.12)).r,fe=texture2D(uNoise,vec2(vOP.x*4.6,vOP.y*2.1)).r;cl*=(.80+.28*fd)*(.94+.10*hf.g);float ed=smoothstep(.60,.55,vCut);cl*=1.-.22*ed;if(mk==2)cl*=.90+.22*smoothstep(.3,.7,hn.a);diffuseColor.rgb=cl;roughnessFactor=.92;hB=fd*.011+fe*.004+ed*.002; }
  else if(mk==3){ diffuseColor.rgb*=.8+.3*hn.r;roughnessFactor=.5; }
  else { float st=texture2D(uNoise,vec2(atan(vOP.x,vOP.z-FC.z+.09)*2.4,vOP.y*1.1)).g,s2=texture2D(uNoise,vec2(vOP.x*21.,vOP.y*3.)).g;diffuseColor.rgb=vHair*(.45+.6*st+.35*s2);if(vCut<.5+.16*hf.g)discard;roughnessFactor=.48;hB=st*.004; }`;
function humanMat(h, o) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide }), v3 = c => { const q = new T.Color(c); return `vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`; };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uNight, uTime, uNoise }, o.uni || {}); const ft = `const vec3 FC=vec3(${h.eyeX.toFixed(4)},${h.eyeY.toFixed(4)},${h.eyeZ.toFixed(4)}),LP=vec3(0.,${((h['oris01____tail'][1] + h['oris06____tail'][1]) / 2).toFixed(4)},0.),LIP=${o.f ? 'vec3(.92,.52,.50)' : 'vec3(.86,.62,.60)'};const float BROW=${o.f ? '.0215' : '.0195'},BRT=${o.f ? '.0026' : '.0040'},STB=${o.f ? '0.' : '1.'};\n`, inst = !!o.inst;
    sh.vertexShader = `attribute float aCut;attribute float aMat;varying float vCut,vMat;varying vec3 vOP,vON,vSkin,vHair,vTop,vBot;\n${inst ? 'attribute float aVid;attribute vec3 iF,iSkin,iHair,iTop,iBot;uniform sampler2D uVat;vec3 vat(int r){vec3 a=texelFetch(uVat,ivec2(int(aVid+.5),int(iF.x+.5)*2+r),0).xyz,b=texelFetch(uVat,ivec2(int(aVid+.5),int(iF.y+.5)*2+r),0).xyz;return mix(a,b,iF.z);}\n' : ''}` + sh.vertexShader.replace('#include <beginnormal_vertex>', inst ? 'vec3 objectNormal=normalize(vat(1));' : '#include <beginnormal_vertex>').replace('#include <begin_vertex>', `${inst ? 'vec3 transformed=vat(0);' : '#include <begin_vertex>'}\n vOP=position;vON=normal;vCut=aCut;vMat=aMat;${inst ? 'vSkin=iSkin;vHair=iHair;vTop=iTop;vBot=iBot;' : `vSkin=${v3(o.skin)};vHair=${v3(o.hair)};vTop=vBot=vec3(1.);`}`);
    sh.fragmentShader = 'float sq(float x){return x*x;}uniform float uNight;uniform sampler2D uNoise;varying float vCut,vMat;varying vec3 vOP,vON,vSkin,vHair,vTop,vBot;\n' + ft + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat hB=0.;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + HFRAG)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float fd=clamp(1.-length(vViewPosition)/14.,0.,1.);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt_=dot(sx,r1);vec3 gd=sign(dt_)*(dFdx(hB)*r1+dFdy(hB)*r2)*fd;normal=normalize(abs(dt_)*normal-gd);}');
  }; m.customProgramCacheKey = () => 'human' + (o.key || 'x'); return m;
}
const hairTex = kind => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = mulberry(kind ? 3 : 4); g.lineCap = 'round'; for (let i = 0; i < (kind ? 90 : 150); i++) { const l = 90 + r() * 130 | 0; g.strokeStyle = `rgb(${l},${l},${l})`; g.lineWidth = kind ? 3.4 : 2.2; g.beginPath(); if (kind) { let x = 30 + r() * 196, y = 20 + r() * 190, R0 = 7 + r() * 9, a = r() * 6; for (let k = 0; k < 40; k++) { const xx = x + Math.cos(a + k * .42) * R0, yy = y + k * .75 + Math.sin(a + k * .42) * R0; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } } else { const x = 20 + r() * 216; g.moveTo(x, 6 + r() * 30); g.quadraticCurveTo(x + (r() - .5) * 40, 130, x + (r() - .5) * 60, 200 + r() * 50); } g.stroke(); } const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; };
function hairCards(h, c) {
  const g = new Geo(true), r = mulberry(12), pts = [], ey = h.eyeY, cz = h.eyeZ - .085; for (let i = 0; i < h.n; i++) if (h.mat[i] === 4 && h.cut[i] > 140) { const x = h.pos[i * 3], y = h.pos[i * 3 + 1], z = h.pos[i * 3 + 2]; if (c.f || y > ey - .03) pts.push([x, y, z]); } const o = h.J.head, W = C(0xffffff); W.setRGB(1, 1, 1);
  const N = c.f ? 250 : 150; for (let i = 0; i < N; i++) { const p = pts[r() * pts.length | 0], nx = p[0], ny = (p[1] - ey - .015), nz = p[2] - cz, l = hyp(nx, ny, nz) || 1, n = [nx / l, ny / l, nz / l]; let s, out, dir;
    if (c.f) { s = .040 + r() * .022; const low = sstep(.03, -.08, p[1] - ey); out = .010 + r() * .040 + low * .012; dir = [(r() - .5) * 1.2, -1, (r() - .5) * 1.2]; } else { s = .026 + r() * .012; out = .004; dir = [n[0] * .2, -.35, -1]; }
    const dn = dir[0] * n[0] + dir[1] * n[1] + dir[2] * n[2]; let d = dir.map((v, k) => v - n[k] * dn * (c.f ? .75 : 1)), dl = hyp(...d) || 1; d = d.map(v => v / dl); const t = [n[1] * d[2] - n[2] * d[1], n[2] * d[0] - n[0] * d[2], n[0] * d[1] - n[1] * d[0]], m = [p[0] + n[0] * out - o[0], p[1] + n[1] * out - o[1], p[2] + n[2] * out - o[2]], Q = (a, b) => m.map((v, k) => v + t[k] * a * s + d[k] * b * s * 1.15 + n[k] * (b > 0 && !c.f ? .006 : 0)); g.card([Q(-1, 1), Q(1, 1), Q(1, -1), Q(-1, -1)], [[0, 0], [1, 0], [1, 1], [0, 1]], [n[0], n[1] * .8 + .25, n[2]], W); }
  if (!c.f) for (let i = 0; i < 46; i++) { const a = r() * TAU, e = Math.asin(r() * 2 - 1), n = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], bx = [0, h.top - .012 - o[1], cz - .078 - o[2]], m = bx.map((v, k) => v + n[k] * .027), t = [-n[2], 0, n[0]], u = [n[1] * t[2], n[2] * t[0] - n[0] * t[2], -n[1] * t[0]], Q = (p, q) => m.map((v, k) => v + (t[k] * p + u[k] * q) * .021); g.card([Q(-1, 1), Q(1, 1), Q(1, -1), Q(-1, -1)], [[0, 0], [1, 0], [1, 1], [0, 1]], n, W); }
  const mt = new T.MeshStandardMaterial({ map: hairTex(c.f), color: new T.Color(c.hair).multiplyScalar(c.f ? 2.6 : 2.2), alphaTest: .4, side: T.DoubleSide, roughness: .5, vertexColors: true }), m = new T.Mesh(g.build(), mt); m.castShadow = true; m.receiveShadow = true; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: mt.map, alphaTest: .4, side: T.DoubleSide }); return m;
}
const eyeMat = new T.MeshStandardMaterial({ roughness: .12 }); eyeMat.onBeforeCompile = sh => { sh.vertexShader = 'varying vec3 vE;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=normal;'); sh.fragmentShader = 'varying vec3 vE;\n' + sh.fragmentShader.replace('#include <color_fragment>', 'float ea=acos(clamp(normalize(vE).z,-1.,1.));float en=.8+.4*fract(sin(floor(atan(vE.y,vE.x)*18.)*91.)*47.);vec3 ec=mix(vec3(.13,.055,.02)*en*1.4,vec3(.44,.41,.38),smoothstep(.40,.45,ea));ec*=smoothstep(.13,.18,ea);ec*=1.-.6*smoothstep(.07,.0,abs(ea-.41));ec*=1.-.55*smoothstep(.0,.75,vE.y);diffuseColor.rgb=ec;'); };
function makeHero(c) {
  const h = HUM[c.id], m = rig(h), sm = new T.SkinnedMesh(humanGeo(h), humanMat(h, { ...c, key: c.id })); sm.frustumCulled = false; sm.castShadow = sm.receiveShadow = true; m.root.add(sm); sm.bind(new T.Skeleton(m.list), new T.Matrix4());
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(h.eyeR * .97, 18, 12), eyeMat); e.position.set(s * h.eyeX - h.J.head[0], h.eyeY - h.J.head[1], h.eyeZ - h.J.head[2] - .0012); m.J.head.add(e); } m.J.head.add(hairCards(h, c)); scene.add(m.root); return m;
}
function poseHero(m, st, dt) { // st: {speed, air, swim, seat:'car'|'bike'|'boat', shoot, idle}
  if (st.ph !== undefined) m.ph = st.ph; const J = m.J, k = Math.min(1, dt * 14), LZ = st.seat ? 0 : .082, set = (n, x, z = 0, y = 0) => { const r = J[n].rotation; if (n[0] === 'l') z += n === 'legL' ? -LZ : LZ; if (n[0] === 'f') x += .22; r.x += (x - r.x) * k; r.z += (z - r.z) * k; r.y += (y - r.y) * k; };
  let hy = .94, lean = 0; const t = uTime.value + (m.off || 0);
  if (st.ground) { hy = .115; set('legL', -1.35, .1); set('legR', -1.42, -.1); set('shinL', .35); set('shinR', .15); set('armL', .55, .25); set('armR', .55, -.25); set('foreL', -.1); set('foreR', -.1); lean = -.42; set('head', .2); }
  else if (st.seat) {
    const b = st.seat === 'bike'; hy = .3; set('legL', -1.35, b ? .28 : .1); set('legR', -1.35, b ? -.28 : -.1); set('shinL', b ? 1.45 : 1.1); set('shinR', b ? 1.45 : 1.1); set('armL', b ? -1.1 : -1.0, .1); set('armR', b ? -1.1 : -1.0, -.1); set('foreL', -.45); set('foreR', -.45); lean = b ? .42 : -.05; set('head', b ? -.3 : 0, 0, 0);
  } else if (st.swim) { m.ph += dt * 5; const s = Math.sin(m.ph); hy = .35; lean = 1.25; set('armL', -2.6 + s * .9, .2); set('armR', -2.6 - s * .9, -.2); set('foreL', -.3); set('foreR', -.3); set('legL', s * .4); set('legR', -s * .4); set('shinL', .3); set('shinR', .3); set('head', -.9); }
  else if (st.shoot) { set('armL', -2.6 * st.shoot, .1); set('armR', -2.7 * st.shoot, -.1); set('foreL', -1.2 + st.shoot * .9); set('foreR', -1.2 + st.shoot * .9); set('legL', -.25); set('legR', -.1); set('shinL', .4); set('shinR', .3); hy = .9 + st.shoot * .05; set('head', -.2); }
  else if (st.air) { set('legL', -.7); set('legR', .25); set('shinL', .9); set('shinR', .5); set('armL', -.5, .7); set('armR', .3, -.7); set('foreL', -.5); set('foreR', -.5); set('head', 0); }
  else if (st.speed > .3) {
    const run = clamp((st.speed - 3) / 4, 0, 1); m.ph += dt * (4.2 + st.speed * 1.05); const s = Math.sin(m.ph), c = Math.cos(m.ph), A = lerp(.48, .95, run);
    set('legL', -s * A - run * .15); set('legR', s * A - run * .15); set('shinL', .15 + Math.max(0, c) * lerp(.7, 1.6, run)); set('shinR', .15 + Math.max(0, -c) * lerp(.7, 1.6, run)); set('armL', s * A * .85, .08); set('armR', -s * A * .85, -.08); set('foreL', -lerp(.25, 1.5, run)); set('foreR', -lerp(.25, 1.5, run)); lean = lerp(.03, .2, run); hy = .94 + Math.abs(c) * lerp(.02, .06, run) - run * .03; set('head', -lean * .6);
    if (Math.sign(s) !== m.step) { m.step = Math.sign(s); if (m.active) sfx.step(run); }
  } else { const b = Math.sin(t * 1.6) * .02; set('legL', 0, .05); set('legR', 0, -.05); set('shinL', .02); set('shinR', .02); set('armL', .06 + b * 2, .03 + b); set('armR', .06 - b * 2, -.03 - b); set('foreL', -.20); set('foreR', -.20); if (st.up) { set('armL', -.2, 2.7); set('armR', -.2, -2.7); set('foreL', -.7); set('foreR', -.7); } if (st.wave) { set('armR', -.2, -2.5); set('foreR', -.5, .3 * Math.sin(st.wave)); } lean = b * .4; set('head', b, 0, Math.sin(t * .37) * .4); }
  J.footL.rotation.z = damp(J.footL.rotation.z, LZ, 9, dt); J.footR.rotation.z = -J.footL.rotation.z; { const fa = st.speed > .3 && !st.seat && !st.swim ? 1 : 0; J.footL.rotation.x = clamp(-(J.legL.rotation.x + J.shinL.rotation.x) * .6, -.5, .5) * fa; J.footR.rotation.x = clamp(-(J.legR.rotation.x + J.shinR.rotation.x) * .6, -.5, .5) * fa; if (st.air || st.swim) J.footL.rotation.x = J.footR.rotation.x = .6; }
  if (st.aim) { const p = st.pitch || 0; J.armR.rotation.set(-1.35 - p, 0, .10); J.foreR.rotation.set(.48, 0, 0); J.armL.rotation.set(-1.12 - p, 0, -.42); J.foreL.rotation.set(.05, 0, -.25); J.torso.rotation.y = 0; }
  else if (st.atk && !st.seat) { const q = Math.sin(clamp(1 - st.atk.t / st.atk.len, 0, 1) * PI), R1 = n => { J[n].rotation.set(0, 0, 0); return J[n].rotation; }; if (st.atk.kind === 2) { const l = R1('legR'); l.x = -1.45 * q; l.z = .08; R1('shinR').x = .9 * (1 - q); lean -= .22 * q; } else { const s = st.atk.kind ? 'L' : 'R', o = s === 'L' ? 'R' : 'L', a = R1('arm' + s); a.x = lerp(-.7, -1.5, q); a.z = s === 'L' ? -.12 : .12; R1('fore' + s).x = lerp(-1.5, .55, q); R1('arm' + o).x = -.75; R1('fore' + o).x = -1.5; J.torso.rotation.y = (s === 'L' ? -1 : 1) * .5 * q; } }
  else { J.torso.rotation.y = damp(J.torso.rotation.y, 0, 12, dt); if (st.block) { set('armL', -1.1, -.25); set('armR', -1.1, .25); set('foreL', -1.75); set('foreR', -1.75); lean += .12; } if (st.hurt > 0) lean -= .3; }
  if (st.sneak) { hy -= .14; lean += .38; const w = Math.sin(m.ph) * (st.speed > .3 ? .42 : 0); set('legL', -.62 - w); set('legR', -.62 + w); set('shinL', 1.02); set('shinR', 1.02); }
  hy = hy > .6 ? hy * m.HY / .94 : hy + (st.seat ? .03 : 0); J.hips.position.y = damp(J.hips.position.y, hy, 16, dt); J.hips.rotation.x = damp(J.hips.rotation.x, st.swim ? lean : 0, 12, dt); J.torso.rotation.x = damp(J.torso.rotation.x, st.swim ? 0 : lean, 12, dt);
}
const heroes = CHARS.map((c, i) => ({ ...c, i, m: makeHero(c), pos: V3(i ? 236 : -196, .14, i ? 58.5 : 60), a: i ? 0 : PI / 2, vy: 0, vel: { x: 0, z: 0 }, v: null, air: false, swim: false }));
heroes[1].m.off = 7;
const me = () => heroes[S.ci];
const gen = (m, f) => me().f ? f : m;

/* הולכי רגל */
const NP = 81, peds = [];
const PED = ['pm', 'pf'].map((id, f) => {
  const h = HUM[id], r = rig(h), g = humanGeo(h), n = h.n, fr = [{ speed: 0 }, { ground: 1 }]; for (let i = 0; i < 16; i++) fr.push({ speed: 1.5, ph: i / 16 * TAU }); for (let i = 0; i < 12; i++) fr.push({ speed: 6, ph: i / 12 * TAU }); fr.push({ speed: 0, wave: 1 }, { speed: 0, wave: 4 }, { speed: 0, up: 1 }, { speed: 0, atk: { t: .5, len: 1, kind: 0 } }, { speed: 0, block: 1 }, { speed: 0, hurt: 1 }, { speed: 0, aim: 1 }, { seat: 'bike' });
  const F = fr.length, D = new Float32Array(n * F * 2 * 4), P = h.pos, N = g.attributes.normal.array, inv = r.list.map(b => b.matrixWorld.clone().invert()), M = r.list.map(() => new T.Matrix4()); scene.remove(r.root);
  fr.forEach((st, q) => { for (let k = 0; k < 3; k++) poseHero(r, st, 1); r.root.updateMatrixWorld(true); r.list.forEach((b, i) => M[i].multiplyMatrices(b.matrixWorld, inv[i])); for (let v = 0; v < n; v++) { let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0; for (let k = 0; k < 4; k++) { const w = h.sw[v * 4 + k] / 255; if (!w) continue; const e = M[h.si[v * 4 + k]].elements, X = P[v * 3], Y = P[v * 3 + 1], Z = P[v * 3 + 2], U = N[v * 3], V = N[v * 3 + 1], S_ = N[v * 3 + 2]; x += w * (e[0] * X + e[4] * Y + e[8] * Z + e[12]); y += w * (e[1] * X + e[5] * Y + e[9] * Z + e[13]); z += w * (e[2] * X + e[6] * Y + e[10] * Z + e[14]); a += w * (e[0] * U + e[4] * V + e[8] * S_); b += w * (e[1] * U + e[5] * V + e[9] * S_); c += w * (e[2] * U + e[6] * V + e[10] * S_); } D.set([x, y, z, 1], (q * 2 * n + v) * 4); D.set([a, b, c, 0], ((q * 2 + 1) * n + v) * 4); } });
  const t = new T.DataTexture(D, n, F * 2, T.RGBAFormat, T.FloatType); t.needsUpdate = true; const uVat = { value: t }; g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.setAttribute('aVid', new T.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1)); const at = {}; for (const k of ['iF', 'iSkin', 'iHair', 'iTop', 'iBot']) { at[k] = new T.InstancedBufferAttribute(new Float32Array(NP * 3), 3); at[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, at[k]); }
  const m = new T.InstancedMesh(g, humanMat(h, { f: !!f, inst: 1, uni: { uVat }, key: 'p' + f }), NP), dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); dm.onBeforeCompile = sh => { sh.uniforms.uVat = uVat; sh.vertexShader = 'attribute float aVid;attribute vec3 iF;uniform sampler2D uVat;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=mix(texelFetch(uVat,ivec2(int(aVid+.5),int(iF.x+.5)*2),0).xyz,texelFetch(uVat,ivec2(int(aVid+.5),int(iF.y+.5)*2),0).xyz,iF.z);'); }; m.customDepthMaterial = dm; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return { m, at, n, D, h, bike: (F - 1) * 2 * n * 4 };
});
const SKIN = [0xd8ab8a, 0xc9966f, 0xa87650, 0x85583a, 0x5f3d29, 0xd0a07c], CLOTH = [0xd9d4c8, 0x2f4a55, 0x8d3f2e, 0xc7a45a, 0x3c3f3e, 0x6f8f8a, 0x9d5b45, 0xb9c4c0, 0x4d5d3e, 0x7a8794], PANTS = [0x2e3a4c, 0x47505a, 0x9a8a6c, 0x2b2b2b, 0xb7ab95, 0x55607a], HAIRC = [0x1a100c, 0x2c1a10, 0x4a2f1c, 0x7a5a38, 0x141210, 0x77706a];
const LINES = ['איזה יום יפה, הא?', 'טלורה בבוקר זה משהו אחר', 'ניסית את המיץ ליד המזח?', 'הים זוהר בלילה, תבדוק', 'שמעת על המרוצים?', 'סליחה, ממהרים לגלגל השחף', 'כל הרכבים פה שיתופיים, קח אחד', 'השקיעה היום תהיה מטורפת', 'אומרים שיש צדפות זוהרות באי', 'מי בנה את הפסל הזה בכלל?'];
const DODGE = ['היי! תסתכל בדרך!', 'וואו וואו וואו!', 'כמעט!', 'איזה נהיגה…', 'זה מדרכה!'];
function pedCorner(b, k) { const o = 1.9; return [k === 0 || k === 3 ? b.x0 + o : b.x1 - o, k < 2 ? b.z0 + o : b.z1 - o]; }
for (let i = 0; i < NP; i++) {
  const p = { i, x: 0, z: 0, y: .14, a: 0, ph: mr(0, 9), sp: mr(1.1, 1.8), s: mr(.92, 1.06), say: 0, line: '', fall: 0, dodge: 0, dx: 0, dz: 0, pause: 0, hat: R() < .25, wave: 0 };
  if (i < 52) { p.t = 'walk'; p.b = pick(SLABS); p.k = R() * 4 | 0; p.dir = R() < .5 ? 1 : 3; const a = pedCorner(p.b, p.k), c = pedCorner(p.b, (p.k + p.dir) % 4), t = R(); p.x = lerp(a[0], c[0], t); p.z = lerp(a[1], c[1], t); p.tx = c[0]; p.tz = c[1]; p.k = (p.k + p.dir) % 4; }
  else if (i < 62) { p.t = 'prom'; p.x = rr(-320, 280); p.z = rr(60, 69); p.tx = rr(-320, 280); p.tz = rr(60, 69); if (i % 3 === 0) p.sp = 3.4; }
  else if (i >= 72) { const q = i - 72; p.t = 'staff'; if (q > 5) { p.home = HOUSES[q - 6]; p.x = p.home.cx - 3; p.z = p.home.cz + .6; p.y = .17; } else { p.x = BANK.x + [-6.5, 0, 6.5, -9, 8, 3][q]; p.z = BANK.z + [-13.4, -13.4, -13.4, -5, -7, -3][q]; p.a = q < 3 ? 0 : [2.6, -2, 3][q - 3]; p.y = .17; } }
  else { const s = shades[(i - 62) * 4 % shades.length]; p.t = 'sit'; p.x = s[0] + 1.7; p.z = s[2] + .1; p.y = s[1]; p.a = rr(-.5, .5); }
  p.g = R() < .5 ? 1 : 0; p.cl = [pick(SKIN), pick(HAIRC), pick(CLOTH), pick(PANTS)].map(c => { const q = new T.Color(c); return [q.r, q.g, q.b]; }); peds.push(p);
}
function pedNext(p) {
  if (p.t === 'prom') { p.tx = mr(-320, 280); p.tz = mr(60, 69); if (Math.random() < .5) p.pause = mr(1, 5); return; }
  if (p.exit) { p.exit = 0; }
  if (Math.random() < .3) { // חוצה לבלוק שכן דרך מעבר החציה
    const o = mpick([[1, 0], [-1, 0], [0, 1], [0, -1]]), nb = SLABS.find(b => b.i === p.b.i + o[0] && b.j === p.b.j + o[1]);
    if (nb) { let bk = 0, bd = 1e9; for (let k = 0; k < 4; k++) { const c = pedCorner(nb, k), d = hyp(c[0] - p.x, c[1] - p.z); if (d < bd) { bd = d; bk = k; } } if (bd < 24) { p.b = nb; p.k = bk; const c = pedCorner(nb, bk); p.tx = c[0]; p.tz = c[1]; return; } }
  }
  p.k = (p.k + p.dir) % 4; const c = pedCorner(p.b, p.k); p.tx = c[0] + mr(-.8, .8); p.tz = c[1] + mr(-.8, .8); if (Math.random() < .15) p.pause = mr(1, 4);
}
const mB = new T.Matrix4(), mL = new T.Matrix4(), eul = new T.Euler(), quat = new T.Quaternion(), ONE = V3(1, 1, 1), ZERO = new T.Matrix4().makeScale(0, 0, 0), pv = V3(0, 0, 0);
function updatePeds(dt, cx, cz) { const cnt = [0, 0];
  const pl = me(), pv_ = pl.v, vs = pv_ ? hyp(pv_.vel.x, pv_.vel.z) : 0;
  for (const p of peds) {
    const dc = hyp(p.x - cx, p.z - cz); p.say = Math.max(0, p.say - dt); let sp = 0;
    if (p.fall > 0) { p.fall -= dt; if (p.fall <= 0) p.fl = 0; }
    else if (p.stag > 0) { }
    else if (p.mad > 0 && !pv_ && !p.cop) { const dx = pl.pos.x - p.x, dz = pl.pos.z - p.z, d = hyp(dx, dz) || 1; if (d > 1.15) { sp = 4.6; p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; collide(p, .3, 1); } p.a = dampA(p.a, Math.atan2(dx, dz), 10, dt); }
    else if (p.dodge > 0) { p.dodge -= dt; p.x += p.dx * dt * 6; p.z += p.dz * dt * 6; p.a = Math.atan2(p.dx, p.dz); sp = 6; collide(p, .3, 1); }
    else if (p.t === 'sit') { } else if (p.t === 'staff') sp = p.msp || 0;
    else if (p.t === 'cop') { const tx = (pv_ || pl.pos).x - p.x, tz = (pv_ || pl.pos).z - p.z, d = hyp(tx, tz); if (d > (p.aim ? 9 : .9)) { sp = p.aim ? 3.6 : 7.1; p.x += tx / d * sp * dt; p.z += tz / d * sp * dt; collide(p, .32, 1); } p.a = dampA(p.a, Math.atan2(tx, tz), 10, dt); }
    else if (p.panic > 0) { p.panic -= dt; const dx = p.x - p.px, dz = p.z - p.pz, d = hyp(dx, dz) || 1; sp = 5; p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; collide(p, .3, 1); p.a = dampA(p.a, Math.atan2(dx, dz), 8, dt); }
    else if (p.pause > 0) p.pause -= dt;
    else if (p.talk > 0) { p.talk -= dt; p.a = dampA(p.a, Math.atan2(pl.pos.x - p.x, pl.pos.z - p.z), 8, dt); }
    else { const dx = p.tx - p.x, dz = p.tz - p.z, d = hyp(dx, dz); if (d < .4) pedNext(p); else { sp = p.sp; p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; p.a = dampA(p.a, Math.atan2(dx, dz), 7, dt); } }
    if (pv_ && !pv_.boat && vs > 4 && dc < 30 && p.fall <= 0) { // קופצים הצידה לפני שמגיעים אליהם
      const rx = p.x - pv_.x, rz = p.z - pv_.z, ux = pv_.vel.x / vs, uz = pv_.vel.z / vs, f = rx * ux + rz * uz, l = rx * -uz + rz * ux;
      if (f > -1 && f < vs * .75 + 3 && Math.abs(l) < 2.3 && p.dodge <= 0) { const s = l >= 0 ? 1 : -1; p.dx = -uz * s; p.dz = ux * s; p.dodge = .55; if (p.say <= 0) { p.line = mpick(DODGE); p.say = 2; } S.scares = (S.scares || 0) + 1; if (S.scares % 6 === 0) post('scare'); }
      if (Math.abs(f) < pv_.len / 2 + .2 && Math.abs(l) < pv_.wid / 2 + .25) { p.fall = 2.2; p.dodge = 0; p.x += -uz * Math.sign(l || 1) * .9; p.z += ux * Math.sign(l || 1) * .9; p.line = 'אאוץ׳! אני בסדר!'; p.say = 2.4; addHeat(p.cop ? 2 : .4); }
    }
    if (p.t !== 'sit') p.y = damp(p.y, groundH(p.x, p.z), 14, dt);
    p.hid = dc > 230; if (p.hid) continue;
    const st = sp > 3 ? 1 : 0; p.ph = (p.ph + dt * (sp > 0 ? st ? 9.5 : 2.6 + sp * 1.9 : 0) / TAU) % 1; const fl = p.fall > 0 ? Math.min(1, Math.min(p.fall * 2.5, ((p.fl || 2.2) - p.fall) * 6)) : p.lie ? 1 : 0, o = PED[p.g], i = cnt[p.g]++;
    mB.compose(pv.set(p.x, p.y + fl * .16, p.z), quat.setFromEuler(eul.set(-fl * 1.5, p.a, 0, 'YXZ')), _s.setScalar(p.s)); eul.order = 'XYZ'; o.m.setMatrixAt(i, mB); let a = 0, b = 0, k = 0;
    if (p.t === 'sit' && p.fall <= 0) a = b = 1; else if (p.up) a = b = 32; else if (p.stag > 0) a = b = 35; else if (p.cop && p.aim && sp < .1) a = b = 36; else if (p.sw > 0) { a = 34; b = 33; k = Math.sin(p.sw / .35 * PI); } else if (p.mad > 0 && sp < .1) a = b = 34; else if (sp > 0) { const n = st ? 12 : 16, q = p.ph * n; a = (st ? 18 : 2) + Math.floor(q) % n; b = (st ? 18 : 2) + (Math.floor(q) + 1) % n; k = q % 1; } else if (p.talk > 0) { a = 30; b = 31; k = .5 + .5 * Math.sin(uTime.value * 9); }
    o.at.iF.setXYZ(i, a, b, k); o.at.iSkin.setXYZ(i, ...p.cl[0]); o.at.iHair.setXYZ(i, ...p.cl[1]); o.at.iTop.setXYZ(i, ...p.cl[2]); o.at.iBot.setXYZ(i, ...p.cl[3]);
  }
  PED.forEach((o, i) => { o.m.count = cnt[i]; o.m.instanceMatrix.needsUpdate = true; for (const k in o.at) o.at[k].needsUpdate = true; });
}
