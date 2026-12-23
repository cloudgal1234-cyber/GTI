/* נקודות עניין, עסקים, משימות, כדורסל, צדפות, פיד */
const sideP = (i, j, side, t) => { const b = SLABS.find(q => q.i === i && q.j === j); const o = { S: [lerp(b.x0, b.x1, t), b.z1 - 2, 0, 1], N: [lerp(b.x0, b.x1, t), b.z0 + 2, 0, -1], E: [b.x1 - 2, lerp(b.z0, b.z1, t), 1, 0], W: [b.x0 + 2, lerp(b.z0, b.z1, t), -1, 0] }[side]; return { x: o[0], z: o[1], nx: o[2], nz: o[3] }; };
const ASSETS = [
  { id: 'juice', name: 'מיץ מזל', kind: 'עסק', price: 1200, inc: 45, icon: '🍹', d: 'דוכן מיצים שאף פעם לא נגמר בו המנגו.', ...sideP(3, 3, 'S', .5) },
  { id: 'surf', name: 'הגלשן השבור', kind: 'עסק', price: 2400, inc: 85, icon: '🏄', d: 'חנות גלישה. הגלשן השבור הוא קישוט.', ...sideP(1, 3, 'S', .62) },
  { id: 'loft', name: 'דירת גג ברחוב הפיגם', kind: 'בית', price: 2800, inc: 40, icon: '🏠', d: 'מיטה, נוף לים ושותף שמשלם שכירות.', ...sideP(1, 1, 'S', .4) },
  { id: 'bakery', name: 'מאפיית שלוש בבוקר', kind: 'עסק', price: 3600, inc: 120, icon: '🥐', d: 'נפתחת כשהעיר ישנה. התור כבר שם.', ...sideP(0, 2, 'E', .5) },
  { id: 'scoot', name: 'קטנועי זמזם', kind: 'עסק', price: 5200, inc: 165, icon: '🛵', d: 'השכרת קטנועים לאורך הטיילת.', ...sideP(2, 3, 'S', .4) },
  { id: 'cinema', name: 'קולנוע ירח מלא', kind: 'עסק', price: 9500, inc: 280, icon: '🎬', d: 'מסך אחד, גג נפתח, פופקורן מלוח מדי.', ...sideP(3, 2, 'S', .5) },
  { id: 'radio', name: 'רדיו טלורה', kind: 'עסק', price: 14000, inc: 390, icon: '📻', d: 'התחנה שמתנגנת בכל רכב בעיר.', ...sideP(4, 1, 'S', .5) },
  { id: 'light', name: 'המגדלור באי הקטן', kind: 'בית', price: 16000, inc: 300, icon: '🗼', d: 'מגיעים רק בסירה. תיירים משלמים על הזריחה.', x: ISLE.x, z: ISLE.z - 9, nx: 0, nz: -1, nosign: 1 },
  { id: 'ship', name: 'ספנות שלושת המלחים', kind: 'עסק', price: 21000, inc: 560, icon: '⚓', d: 'חצי מהמכולות בנמל עוברות דרכם.', ...sideP(6, 2, 'E', .5) },
  { id: 'villa', name: 'וילה אלמוגית', kind: 'בית', price: 24000, inc: 420, icon: '🏡', d: 'בריכה, דקלים, ואגף אורחים להשכרה.', ...sideP(1, 0, 'S', .3) },
  { id: 'hotel', name: 'מלון קו המים', kind: 'עסק', price: 38000, inc: 950, icon: '🏨', d: 'הכתובת הכי נחשקת על הטיילת.', ...sideP(4, 3, 'S', .5) }
];
const lvlOf = id => S.owned[id] || 0, incOf = a => Math.round(a.inc * [0, 1, 1.6, 2.4][lvlOf(a.id)]), upCost = a => Math.round(a.price * [0, .6, .9][lvlOf(a.id)] / 10) * 10, income = () => ASSETS.reduce((s, a) => s + incOf(a), 0);
const RACES = {
  city: { name: 'סיבוב הקשתות', mode: 'car', x: 128, z: 45, pay: 420, pts: [[5, 4], [5, 3], [4, 2], [3, 2], [2, 1], [1, 1], [1, 3], [1, 4], [3, 4], [4, 4]].map(([i, j]) => [XR[i], ZR[j]]), sp: 16.2, d: 'עשר נקודות ביקורת דרך מרכז העיר. צריך רכב או אופנוע.' },
  sea: { name: 'קו האופק', mode: 'boat', x: 352, z: 44, pay: 520, pts: [[352, 100], [250, 165], [130, 205], [30, 240], [-120, 245], [-215, 330], [-120, 415], [-30, 330], [90, 250], [260, 190], [352, 70]], sp: 21.5, d: 'מהנמל, סביב האי ובחזרה. צריך סירה.' },
  dawn: { name: 'ריצת הטיילת', mode: 'foot', x: -140, z: 62, pay: 260, pts: [[-170, 63], [-198, 74], [-235, 92], [-285, 86], [-318, 61], [-262, 61], [-205, 62], [-140, 62]], sp: 7.7, d: 'ברגל בלבד, על החול ובחזרה.' }
};
for (const k in RACES) { const r = RACES[k]; let L = 0, p = [r.x, r.z]; r.pts.forEach(q => { L += r.mode === 'car' ? Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) : hyp(q[0] - p[0], q[1] - p[1]); p = q; }); r.L = L; r.gold = Math.round(L / r.sp); r.lim = Math.round(r.gold * 1.65); }
const DEPOT = { x: sideP(6, 3, 'W', .45).x, z: sideP(6, 3, 'W', .45).z }, YARD = { x: 334, z: -26 }, HOOP = V3(COURT.x, 3.2, COURT.hoopZ + .08);
const POIS = [
  { t: 'depot', name: 'שליחויות דג זהב', icon: '📦', x: DEPOT.x, z: DEPOT.z, r: 4.5, sign: sideP(6, 3, 'W', .45) }, { t: 'garage', name: 'מוסך הצדף', icon: '🔧', x: GARAGE.x, z: GARAGE.z, r: 5, veh: 1 }, { t: 'garage', name: 'מספנת הצדף', icon: '🔧', x: YARD.x, z: YARD.z, r: 7, veh: 1, sea: 1 },
  { t: 'hoops', name: 'קליעות בחוף', icon: '🏀', x: COURT.x, z: 87, r: 5 }, ...Object.keys(RACES).map(k => ({ t: 'race', k, name: RACES[k].name, icon: '🏁', x: RACES[k].x, z: RACES[k].z, r: RACES[k].mode === 'boat' ? 9 : 5, sea: RACES[k].mode === 'boat' })), ...ASSETS.map(a => ({ t: 'asset', a, name: a.name, icon: a.icon, x: a.x, z: a.z, r: 2.8, sign: a.nosign ? null : a }))
];
function iconTex(em, bg, w = 128) { const c = document.createElement('canvas'); c.width = c.height = w; const g = c.getContext('2d'); g.translate(w / 2, w / 2); g.fillStyle = '#0d2b2e'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; g.lineTo(Math.cos(a) * 60, Math.sin(a) * 60); } g.fill(); g.fillStyle = bg; g.beginPath(); for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; g.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); } g.fill(); g.font = '58px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0d2b2e'; g.fillText(em, 0, 5); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const KCOL = { depot: '#f2b63c', garage: '#e8743b', hoops: '#f4ead6', race: '#7fd6c8', asset: '#f4ead6' };
const ringMat = new T.MeshBasicMaterial({ color: 0xf2b63c, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T.DoubleSide }), ringG = new T.RingGeometry(.86, 1, 40).rotateX(-PI / 2);
for (const p of POIS) {
  p.y = p.sea ? SEA + .15 : groundH(p.x, p.z); p.spr = new T.Sprite(new T.SpriteMaterial({ map: iconTex(p.icon, KCOL[p.t]), depthWrite: false, fog: false })); p.spr.scale.setScalar(1.7); scene.add(p.spr); p.ring = new T.Mesh(ringG, ringMat); p.ring.scale.setScalar(p.t === 'asset' ? 1.3 : p.r * .8); p.ring.position.set(p.x, p.y + .07, p.z); scene.add(p.ring);
  if (p.sign) { const s = p.sign, c = document.createElement('canvas'); c.width = 640; c.height = 144; const w = c.getContext('2d'); w.fillStyle = '#0d2b2e'; w.fillRect(0, 0, 640, 144); w.fillStyle = pick(['#c4532d', '#1c7f78', '#2e5d63']); w.fillRect(9, 9, 622, 126); w.strokeStyle = '#f2b63c'; w.lineWidth = 4; w.strokeRect(18, 18, 604, 108); p.drawSign = () => { w.fillStyle = '#f4ead6'; w.direction = 'rtl'; w.textAlign = 'center'; w.textBaseline = 'middle'; let z = 88; do { w.font = `700 ${z}px Karantina, Arial`; z -= 4; } while (w.measureText(p.name).width > 560); w.fillText(p.name, 320, 78); tx.needsUpdate = true; }; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(8, 1.8), new T.MeshLambertMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .25 })); m.position.set(p.x - s.nx * 1.25, 5.6, p.z - s.nz * 1.25); m.rotation.y = Math.atan2(s.nx, s.nz); scene.add(m); const b = new T.Mesh(prim('box'), new T.MeshLambertMaterial({ color: 0x0d2b2e })); b.scale.set(8.2, 2, .12); b.position.set(p.x - s.nx * 1.33, 5.6, p.z - s.nz * 1.33); b.rotation.y = m.rotation.y; scene.add(b); if (p.a && p.a.id === 'villa') for (const q of [-3.6, 3.6]) { const l = new T.Mesh(prim('box'), b.material); l.scale.set(.25, 4.7, .25); l.position.set(p.x + q, 2.35, b.position.z); scene.add(l); } }
}
/* סמני יעד */
const mkBeacon = c => { const g = new T.Group(), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: new T.Color(c) }, uTime }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float uTime;varying vec2 u;void main(){float a=pow(clamp(1.-u.y,0.,1.),2.2)*(.55+.25*sin(u.y*40.-uTime*6.));gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}' }); const cy = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 32, 1, true).translate(0, .5, 0), m); g.add(cy); g.cy = cy; g.visible = false; scene.add(g); return g; };
const beaconA = mkBeacon(0xf2b63c), beaconB = mkBeacon(0x5fe0cf), wayB = mkBeacon(0xf4ead6);
const setB = (b, t, r, h) => { b.visible = !!t; if (t) { b.position.set(t[0], Math.max(groundH(t[0], t[1]), SEA) + .05, t[1]); b.cy.scale.set(r, h, r); } };
/* ניתוב על רשת הכבישים */
let way = null, route = [];
function findRoute(x, z, tx, tz) {
  if (x > 325 || z > 120 || tx > 325 || tz > 120) return [[x, z], [tx, tz]];
  const near_ = (a, b) => { let k = 0, d = 1e9; for (let i = 0; i < XR.length; i++) for (let j = 0; j < ZR.length; j++) { const e = Math.abs(XR[i] - a) + Math.abs(ZR[j] - b); if (e < d) { d = e; k = NK(i, j); } } return k; };
  const s = near_(x, z), e = near_(tx, tz), D = { [s]: 0 }, P = {}, Q = [s], done = new Set();
  while (Q.length) { Q.sort((a, b) => D[a] - D[b]); const n = Q.shift(); if (n === e) break; if (done.has(n)) continue; done.add(n); const i = n / 10 | 0, j = n % 10; for (const [a, b] of DIRS) if (okNode(i + a, j + b)) { const m = NK(i + a, j + b), c = D[n] + Math.abs(XR[i] - XR[i + a]) + Math.abs(ZR[j] - ZR[j + b]); if (D[m] === undefined || c < D[m]) { D[m] = c; P[m] = n; Q.push(m); } } }
  let r = [], n = e; while (n !== undefined) { r.unshift([XR[n / 10 | 0], ZR[n % 10]]); n = P[n]; } const along = (a, b, p) => (a[0] === b[0] && Math.abs(p[0] - a[0]) < 17 && (p[1] - a[1]) * (p[1] - b[1]) < 0) || (a[1] === b[1] && Math.abs(p[1] - a[1]) < 17 && (p[0] - a[0]) * (p[0] - b[0]) < 0);
  if (r.length > 1 && along(r[0], r[1], [x, z])) r.shift(); if (r.length > 1 && along(r[r.length - 1], r[r.length - 2], [tx, tz])) r.pop(); return [[x, z], ...r, [tx, tz]];
}
function earn(n, why) { S.money += n; S.stats.earned += n; sfx.coin(); ui.cash(n); if (why) toast(why, plus(n), 'good'); }
/* ── משימות ── */
let job = null;
const dropPts = () => { const o = []; for (const b of SLABS) for (const [s, t] of [['S', .25], ['S', .75], ['N', .3], ['N', .7], ['E', .5], ['W', .5]]) o.push(sideP(b.i, b.j, s, t)); return o; }, DROPS = dropPts();
function startDelivery() {
  const p = me().pos, c = []; let q = [p.x, p.z]; for (let i = 0; i < 3; i++) { const cand = DROPS.filter(d => { const e = Math.abs(d.x - q[0]) + Math.abs(d.z - q[1]); return e > 110 && e < 330 && !c.includes(d); }); const d = mpick(cand.length ? cand : DROPS); c.push(d); q = [d.x, d.z]; }
  let L = 0; q = [p.x, p.z]; for (const d of c) { d.dist = Math.abs(d.x - q[0]) + Math.abs(d.z - q[1]); L += d.dist; q = [d.x, d.z]; }
  job = { type: 'delivery', name: 'משלוחי דג זהב', left: Math.round(L / 9.5 + 32), i: 0, c, earned: 0 }; toast('שלוש חבילות על הרכב', 'סע לעמוד האור הצהוב. נשאר זמן? מקבלים בונוס.'); sfx.go();
}
const ITEMS = ['עוגת קוקוס', 'גלשן באריזת מתנה', 'שני קילו מנגו', 'מאוורר עתיק', 'חבילה שמצפצפת', 'כובע קש ענק', 'צנצנת חול צבעוני', 'טלסקופ'];
function startRace(k) {
  const r = RACES[k], h = me(); if (r.mode === 'car' && (!h.v || h.v.boat)) return toast('צריך רכב', 'המרוץ הזה מתחיל מתוך מכונית או אופנוע.', 'bad'); if (r.mode === 'boat' && (!h.v || !h.v.boat)) return toast('צריך סירה', 'הסירה שלך עוגנת ברציף בנמל.', 'bad'); if (r.mode === 'foot' && h.v) return toast('ברגל בלבד', 'צא מהרכב כדי להתחיל.', 'bad');
  if (h.v) h.v.vel = { x: 0, z: 0 }; const d = Math.atan2(r.pts[0][0] - (h.v || h.pos).x, r.pts[0][1] - (h.v || h.pos).z); if (h.v) h.v.a = d; else h.a = d; cam.yaw = d; job = { type: 'race', k, r, name: r.name, cd: 3.2, t: 0, left: r.lim, i: 0, tk: 4 };
}
function endJob(ok, msg) {
  const j = job; job = null; if (!j) return; if (j.end) j.end(); $('#dial').classList.remove('on'); if (j.type === 'rob') setMask(false); setB(beaconA); setB(beaconB);
  if (!ok) { sfx.fail(); toast(msg || 'המשימה נגמרה', j.type === 'delivery' && j.earned ? 'נשאר לך מה שהספקת: ' + money(j.earned) : 'אפשר לנסות שוב מתי שרוצים.', 'bad'); if (msg !== 'ביטלת את המשימה') post('fail', 0, j); return; }
  sfx.win(); if (j.type === 'delivery') { const b = Math.round(j.left * 3); S.stats.deliveries++; earn(b, 'כל החבילות נמסרו. בונוס זמן'); post('delivery', 1, { total: j.earned + b }); goal('job'); }
  if (j.type === 'race') { const t = j.t, m = t <= j.r.gold ? 0 : t <= j.r.gold * 1.25 ? 1 : 2, pay = Math.round(j.r.pay * [1.5, 1, .6][m]), old = S.best[j.k]; S.stats.races++; const rec = !old || t < old; if (rec) S.best[j.k] = +t.toFixed(2); earn(pay, ['זהב! ', 'כסף! ', 'ארד! '][m] + t.toFixed(1) + ' שנ׳' + (rec ? ', שיא אישי' : '')); post('race', 1, { name: j.r.name, t: t.toFixed(1), m }); goal('job'); }
  save();
}
function updateJob(dt) {
  if (!job) return; const h = me(), p = h.v || h.pos, sp = h.v ? hyp(h.v.vel.x, h.v.vel.z) : 0;
  if (job.type === 'delivery') {
    job.left -= dt; const c = job.c[job.i]; setB(beaconA, [c.x, c.z], 2.6, 22); if (hyp(p.x - c.x, p.z - c.z) < 6.5 && sp < 6) { const pay = Math.round(55 + c.dist * .42); job.earned += pay; job.i++; earn(pay, 'נמסר: ' + mpick(ITEMS)); if (job.i === job.c.length) return endJob(true); }
    if (job.left <= 0) endJob(false, 'נגמר הזמן');
  } else if (job.type === 'race') {
    if (job.cd > 0) { job.cd -= dt; const n = Math.ceil(job.cd - .2); if (n !== job.tk) { job.tk = n; ui.big(n > 0 ? n : 'צא!'); n > 0 ? sfx.tick() : sfx.go(); } if (h.v) h.v.vel = { x: 0, z: 0 }; if (job.cd > .2) return; job.cd = 0; }
    job.t += dt; job.left = job.r.lim - job.t; const c = job.r.pts[job.i], n = job.r.pts[job.i + 1], R_ = job.r.mode === 'boat' ? 15 : job.r.mode === 'car' ? 10.5 : 4.5; setB(beaconA, c, R_ * .6, 26); setB(beaconB, n, R_ * .45, 14);
    if (hyp(p.x - c[0], p.z - c[1]) < R_) { job.i++; sfx.check(); if (job.i === job.r.pts.length) return endJob(true); } if (job.left <= 0) return endJob(false, 'נגמר הזמן');
    if ((job.r.mode === 'foot') === !!h.v) endJob(false, job.r.mode === 'foot' ? 'ברגל בלבד' : 'עזבת את הרכב');
  } else if (job.type === 'hoops') updateHoops(dt); else if (job.update) job.update(dt);
}
/* ── כדורסל ── */
const ballM = mesh((() => { const g = new Geo(); g.ball(0, 0, 0, .125, C(0xe8743b)); for (const [a, b] of [[0, 0], [PI / 2, 0], [0, PI / 2]]) g.add(prim('seam', () => new T.TorusGeometry(.124, .005, 4, 24)), mat4(0, 0, 0, 1, 1, 1, a, b), C(0x2a1a14)); return g; })()); ballM.visible = false; scene.add(ballM);
const SPOTS = [[0, 3.8], [-.8, 4.4], [.8, 4.4], [-.45, 5.6], [.45, 5.6], [0, 6.2], [-.9, 6.95], [.9, 6.95], [0, 7.3]], TH = 57 * PI / 180, VLO = 5.4, VHI = 11;
const idealV = d => { const dy = HOOP.y - 2.2; return Math.sqrt(9.8 * d * d / (2 * Math.cos(TH) ** 2 * (d * Math.tan(TH) - dy))); };
function startHoops() { const h = me(); if (h.v) return; job = { type: 'hoops', name: 'קליעות בחוף', left: 45, pts: 0, made: 0, shots: 0, streak: 0, bs: 0, hold: false, p: 0, ball: null, next: 0 }; hoopSpot(); toast('45 שניות', 'כוון עם העכבר או A/D, החזק לחיצה או רווח, ושחרר כשהמד בתוך האזור הירוק.'); sfx.go(); }
function hoopSpot() { const j = job, h = me(); let s; do s = mpick(SPOTS); while (s === j.spot); j.spot = s; h.pos.set(HOOP.x + Math.sin(s[0]) * s[1], .16, HOOP.z - Math.cos(s[0]) * s[1]); h.vel.x = h.vel.z = 0; j.d = s[1] - .35; j.dir = Math.atan2(HOOP.x - h.pos.x, HOOP.z - h.pos.z); j.aim = j.dir + mr(.05, .13) * (Math.random() < .5 ? -1 : 1); j.p = 0; j.hold = false; j.tol = me().f ? .036 : .027; j.pi = (idealV(j.d) - VLO) / (VHI - VLO); }
function shoot() {
  const j = job, h = me(); let v = VLO + (VHI - VLO) * j.p, a = j.aim, iv = idealV(j.d); const da = wrap(a - j.dir), g = Math.abs(v - iv) / iv < j.tol && Math.abs(da) < .034; if (g) { v = iv * (1 + mr(-.004, .004)); a = j.dir + mr(-.008, .008); } j.shots++; sfx.step(1);
  j.ball = { x: h.pos.x + Math.sin(a) * .35, y: 2.2, z: h.pos.z + Math.cos(a) * .35, vx: Math.sin(a) * v * Math.cos(TH), vy: v * Math.sin(TH), vz: Math.cos(a) * v * Math.cos(TH), t: 0, val: j.spot[1] > 6.7 ? 3 : 2, done: 0, rim: 0 }; j.anim = .5;
}
function updateHoops(dt) {
  const j = job; j.left -= dt; j.anim = Math.max(0, (j.anim || 0) - dt); const h = me(); h.a = j.aim;
  const st = (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0); j.aim = clamp(wrap(j.aim + st * dt * .28 - j.dir), -.5, .5) + j.dir; j.aim += Math.sin(uTime.value * 1.7) * dt * .02;
  const press = keys.has('Space') || mouse.down; if (!j.ball && j.left > 0) { if (press && j.ready) { j.hold = true; j.ph = (j.ph || 0) + dt * .85; const c = j.ph % 2; j.p = c < 1 ? c : 2 - c; } else if (j.hold) { shoot(); j.hold = false; j.ph = 0; } if (!press) j.ready = 1; }
  const b = j.ball;
  if (b) {
    j.ready = 0; b.t += dt; const n = Math.max(1, Math.ceil(dt / .004)), e = dt / n;
    for (let q = 0; q < n; q++) {
      const py = b.y; b.vy -= 9.8 * e; b.x += b.vx * e; b.y += b.vy * e; b.z += b.vz * e;
      const dx = b.x - HOOP.x, dz = b.z - HOOP.z, r = hyp(dx, dz) || 1e-4; if (!b.done && py >= HOOP.y && b.y < HOOP.y && r < .2) { b.done = 1; j.made++; j.streak++; j.bs = Math.max(j.bs, j.streak); const pts = b.val + (j.streak >= 3 ? 1 : 0); j.pts += pts; b.vx *= .25; b.vz *= .25; b.vy *= .55; sfx.swish(); sfx.check(); ui.big((j.streak >= 3 ? 'רצף ' + j.streak + '! ' : b.rim ? '' : 'נקי! ') + '+' + pts); }
      if (!b.done) { const cx = HOOP.x + dx / r * .24, cz = HOOP.z + dz / r * .24, ex = b.x - cx, ey = b.y - HOOP.y, ez = b.z - cz, d = Math.sqrt(ex * ex + ey * ey + ez * ez); if (d < .14) { const nx = ex / d, ny = ey / d, nz = ez / d, vn = b.vx * nx + b.vy * ny + b.vz * nz; b.x = cx + nx * .14; b.y = HOOP.y + ny * .14; b.z = cz + nz * .14; if (vn < 0) { b.vx -= nx * vn * 1.55; b.vy -= ny * vn * 1.55; b.vz -= nz * vn * 1.55; if (vn < -.6) sfx.rim(); b.rim++; } } }
      const bz = COURT.hoopZ + .35 - .125; if (b.z > bz && b.z < bz + .3 && Math.abs(b.x - HOOP.x) < .95 && b.y > 3.0 && b.y < 4.3 && b.vz > 0) { b.z = bz; b.vz *= -.6; sfx.bounce(.2); b.rim++; }
      if (b.y < .29 && b.vy < 0) { b.y = .29; sfx.bounce(-b.vy * .04); b.vy *= -.68; b.vx *= .8; b.vz *= .8; b.gr = (b.gr || 0) + 1; }
    }
    if (b.gr >= 1 || b.t > 3) { if (!b.done) j.streak = 0; const m = b.done; if (b.gr >= (m ? 1 : 1)) { j.ball = null; if (m || j.shots % 3 === 0) hoopSpot(); else { j.p = 0; j.aim = j.dir + mr(-.09, .09); } } }
  }
  if (j.left <= 0 && !j.ball) { const pay = j.pts * 12, old = S.best.hoops || 0; job = null; ballM.visible = false; S.stats.hoops++; if (j.pts > old) S.best.hoops = j.pts; pay ? earn(pay, `${j.pts} נקודות, ${j.made}/${j.shots} קליעות`) : toast('הטבעת ניצחה הפעם', `0/${j.shots}. ננסה שוב?`, 'bad'); if (j.pts > 0) sfx.win(); post('hoops', 1, { pts: j.pts, made: j.made, bs: j.bs, rec: j.pts > old }); goal('hoops'); save(); }
}
/* ── צדפות זוהרות ── */
const PEARLS = [[-316, 100], [-150, 108], [20, 110], [230, 100], [PIER.x + 20, 203], [ISLE.x + 14, ISLE.z + 12], [ISLE.x - 20, ISLE.z - 4], [393, 0], [375, -28], [345, 26], [309, -262], [300, -120], [-105, -92], [-192, -74], [72, 0], [-380, -120], [-20, -350], [160, -70]];
const pearlIM = (() => { const g = new Geo(); for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; g.box(Math.sin(a) * .24, .2 + Math.cos(a) * .24, 0, .12, .5, .1, C(i % 2 ? 0xffd9a0 : 0xff9a5a, .7), 0, 0, -a); } g.ball(0, .24, .1, .11, C(0x9ffcf0, 2)); const m = new T.InstancedMesh(g.build(), propMat, PEARLS.length); m.frustumCulled = false; scene.add(m); return m; })();
function updatePearls() { const h = me().v || me().pos; PEARLS.forEach((p, i) => { if (S.pearls.includes(i)) { pearlIM.setMatrixAt(i, ZERO); return; } const y = groundH(p[0], p[1]); pearlIM.setMatrixAt(i, mat4(p[0], Math.max(y, SEA) + .5 + Math.sin(uTime.value * 2 + i) * .12, p[1], 1.5, 1.5, 1.5, uTime.value * 1.4 + i)); if (hyp(h.x - p[0], h.z - p[1]) < 2.2 && !ui.titleOn) { S.pearls.push(i); earn(120, `צדפה זוהרת ${S.pearls.length}/${PEARLS.length}`); if (S.pearls.length === PEARLS.length) earn(5000, 'מצאת את כל הצדפות!'); post('pearl', 1, { n: S.pearls.length }); save(); } }); pearlIM.instanceMatrix.needsUpdate = true; }
/* ── קנייה והכנסה ── */
function buy(a) { if (lvlOf(a.id)) return; if (S.money < a.price) return toast('אין מספיק כסף', 'חסרים ' + money(a.price - S.money), 'bad'); S.money -= a.price; S.owned[a.id] = 1; sfx.win(); ui.cash(-a.price); toast(a.name + ' שלך', plus(incOf(a)) + ' בכל שעת משחק', 'good'); post('buy', 1, a); goal('buy'); save(); }
function upgrade(a) { const l = lvlOf(a.id); if (!l || l >= 3) return; const c = upCost(a); if (S.money < c) return toast('אין מספיק כסף', 'חסרים ' + money(c - S.money), 'bad'); S.money -= c; S.owned[a.id]++; sfx.win(); ui.cash(-c); post('up', 0, a); save(); }
let lastHour = -1; function updateEcon() { const h = Math.floor(S.time); if (lastHour < 0) lastHour = h; if (h !== lastHour) { lastHour = h; const i = income(); if (i) { S.money += i; S.stats.passive += i; S.stats.earned += i; ui.cash(i); } if (h === 6) post('morning'); if (h === 20) post('night'); if (h % 5 === 2) post('amb'); } }
function sleep(a) { S.time += 8; if (S.time >= 24) { S.time -= 24; S.day++; } lastHour = Math.floor(S.time); ui.fade(); toast('ישנת 8 שעות', 'המשחק נשמר.', 'good'); save(); }
/* ── אדווה: הרשת החברתית של טלורה ── */
const NPC = { news: ['טלורה עכשיו', '@talora.now', '📰'], naya: ['נאיה מהמזח', '@naya.mezach', '🧜'], worry: ['שכן מודאג', '@shachen', '👓'], zigi: ['זיגי קרש', '@zigi.keresh', '🏄'], rosa: ['סבתא רוזה', '@rosa.bakes', '🧁'], tito: ['טיטו מוסכניק', '@tito.tzedef', '🔧'], cat: ['החתול של הנמל', '@port.cat', '🐈'] };
const P = { // כל סוג: [מחבר, טקסט]. ME = הדמות הפעילה
  delivery: d => [['ME', `שלוש חבילות, ${money(d.total)}, אפס עוגות מעוכות. ${gen('אני מוכן', 'אני מוכנה')} לסיבוב הבא.`], ['rosa', `${me().name} הביא${me().f ? 'ה' : ''} לי את החבילה עוד לפני שהמים רתחו. חמש צדפות מתוך חמש.`]],
  race: d => [['ME', `${d.name} ב־${d.t} שניות. ${['הזהב נשאר אצלי 🥇', 'כסף. מחר זה זהב 🥈', 'ארד, אבל עם סטייל 🥉'][d.m]}`], ['zigi', `ראיתם את ${me().name} ב${d.name}?! ${d.t} שניות!! עפתי מהקרש`]],
  hoops: d => [d.pts ? ['ME', `${d.pts} נקודות במגרש בחוף${d.rec ? ', שיא חדש' : ''}. ${d.bs >= 3 ? 'רצף של ' + d.bs + ' ברצף, תשאלו את השחפים.' : 'החול היה עד.'}`] : ['zigi', `${me().name} זרק${me().f ? 'ה' : ''} היום לטבעת. הטבעת לא שמה לב.`], ['naya', `יש מצב שהטבעת בחוף התרחבה? ${me().name} קולע${me().f ? 'ת' : ''} ${d.made} בלי להזיע`]],
  buy: a => [['ME', `${a.name} ${a.icon} רשמית במשפחה. הראשון שבא מקבל חיבוק.`], ['news', `עסקה בעיר: ${me().full} רכש${me().f ? 'ה' : ''} את "${a.name}" תמורת ${money(a.price)}.`]],
  up: a => [['news', `"${a.name}" עובר שדרוג. בשכונה מדווחים על ריח של צבע טרי ואופטימיות.`]],
  paint: d => [['tito', `יצא מהמוסך עכשיו: ${d.v} בצבע ${d.c}. ${me().name}, תשטפ${me().f ? 'י' : ''} אותו לפעמים.`]], tune: d => [['tito', `שדרגתי ל${me().name} את ה${d.v} לרמה ${d.l}. אני לא אחראי למה שקורה בכביש החוף.`]],
  crash: () => [['worry', `מישהו עם שם שמתחיל ב־${me().name[0]} בדק עכשיו אם הקיר ברחוב שלי אמיתי. הוא אמיתי.`], ['cat', 'בום. התעוררתי. חזרתי לישון.']], scare: () => [['worry', `לתשומת לב ${me().name}: מדרכה היא לא נתיב. תודה, כל המדרכה.`]],
  pearl: d => [['ME', `צדפה זוהרת מספר ${d.n} 🐚 לא מגלה איפה.`]], fail: j => [['ME', `${j.name}: היום הכביש ניצח. מחר אני.`], ['cat', `ראיתי את ${me().name} מפסיד${me().f ? 'ה' : ''} לשעון. גם אני לא קם בזמן.`]],
  switch: () => [['ME', mpick(['תורי.', 'מישהו אמר ים?', 'סידורים, ואז שקיעה.'])]], swim: () => [['naya', `${me().name} נכנס${me().f ? 'ה' : ''} למים עם נעליים. אני לא שופטת. אני כן.`]],
  morning: () => [['rosa', 'יצאו לחמניות. מי שמגיע אחרי שבע מקבל רק ריח.'], ['news', 'בוקר טוב טלורה. הים שטוח, הכבישים פחות.']], night: () => [['naya', 'המים התחילו לזהור. תרדו לחוף ותפסיקו לגלול.'], ['zigi', 'גלישת לילה במים זוהרים. אין דבר כזה בשום מקום.']],
  amb: () => [['cat', 'מנוף 2 הוא שלי. תודה על ההבנה.'], ['worry', 'למה גלגל השחף מסתובב גם כשאף אחד לא עולה? שואל ברצינות.'], ['zigi', 'שמעתי שיש צדפות זוהרות על האי. מי משאיל סירה?'], ['news', 'סקר: 9 מתוך 10 תושבים מעדיפים מנגו. העשירי הוא החתול של הנמל.'], ['tito', 'טיפ: אופנוע מהיר יותר בפניות אם לא נבהלים.']]
};
let shotQ = null;
function post(kind, photo = 0, d = {}) {
  const [w, tx] = mpick(P[kind](d)), n = w === 'ME' ? [me().full, '@' + me().id, me().f ? '🌊' : '🛠️'] : NPC[w]; const p = { n: n[0], h: n[1], e: n[2], me: w === 'ME' ? me().id : 0, tx, day: S.day, tm: S.time, likes: 1 + (Math.random() * 6 | 0), grow: Math.random() * 60 + 15, img: null, liked: 0, id: Date.now() + Math.random() };
  S.posts.unshift(p); if (S.posts.length > 30) S.posts.length = 30; if (photo) shotQ = p; ui.newPost(p);
}
const GOALS = [['drive', 'היכנס לרכב (F)', 50], ['job', 'סיים משלוח או מרוץ', 150], ['hoops', 'שחק כדורסל בחוף', 100], ['buy', 'קנה עסק ראשון', 200], ['swap', 'החלף דמות (Tab)', 50]];
function goal(k) { S.goals = S.goals || []; if (S.goals.includes(k)) return; S.goals.push(k); const g = GOALS.find(q => q[0] === k); earn(g[2], 'צעד ראשון הושלם'); ui.goals(); }
function save() { try { const s = { ...S, posts: S.posts.slice(0, 14).map((p, i) => i < 8 ? p : { ...p, img: null }), veh: vehicles.filter(v => v.owned).map(v => ({ o: v.owned, type: v.type, x: v.x, z: v.z, a: v.a, c: v.color, l: v.lvl })), hp: heroes.map(h => { const q = h.v || h.pos; return [q.x, q.z]; }) }; localStorage.setItem(SAVE_KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
function applySave(d) {
  const { veh = [], hp = [], ...st } = d; Object.assign(S, st); if (!heroes[S.ci]) S.ci = 0; let nid = 0;
  for (const q of veh) { if (!SPEC[q.type]) continue; let v = RIDE[q.o]; if (!v) v = makeVehicle(q.type, q.x, q.z, q.a, q.c); if (q.type === 'bike' && !v.rider) { v.rider = mesh(riderGeo); v.grp.add(v.rider); } v.owned = q.o; v.x = q.x; v.z = q.z; v.a = q.a; v.lvl = q.l; paintV(v, q.c); }
  heroes.forEach((h, i) => { if (hp[i]) { const q = { x: hp[i][0], z: hp[i][1] }; if (groundH(q.x, q.z) > SEA) { q.x += 1.8; if (!freeSpot(q.x, q.z, .5)) q.x -= 3.6; } h.pos.set(q.x, groundH(q.x, q.z), q.z); } }); lastHour = -1;
}
