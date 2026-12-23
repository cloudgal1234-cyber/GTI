/* קלט, שליטה, מצלמה */
const keys = new Set(), mouse = { down: false, drag: false }, cam = { yaw: PI * .5, pitch: -.16, dist: 5, idle: 9, pos: V3(), look: V3(), sw: null, back: 0 };
const locked = () => document.pointerLockElement === canvas;
function lock() { try { const p = canvas.requestPointerLock && canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
function look(dx, dy) { const k = .0023 * S.sens; if (job && job.type === 'hoops') { job.aim = clamp(wrap(job.aim - dx * k * .35 - job.dir), -.5, .5) + job.dir; return; } cam.yaw = wrap(cam.yaw - dx * k); cam.pitch = clamp(cam.pitch - dy * k, -1.15, .5); cam.idle = 0; }
addEventListener('mousemove', e => { if (ui.modal || ui.titleOn) return; if (locked() || mouse.drag) look(e.movementX, e.movementY); });
canvas.addEventListener('mousedown', e => { if (ui.modal || ui.titleOn) return; sfx.init(); if (ui.phoneOn) ui.phone(false); const was = locked(); if (!was) lock(); mouse.drag = true; if (e.button === 2) mouse.rmb = true; if (e.button === 0 && (was || (job && job.type === 'hoops'))) mouse.down = true; if (was && !(job && job.type === 'hoops')) attack(e.button === 2 ? 'kick' : 'punch'); });
addEventListener('mouseup', () => { mouse.down = mouse.drag = mouse.rmb = false; }); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { cam.zoom = clamp((cam.zoom || 1) + Math.sign(e.deltaY) * .1, .6, 1.8); }, { passive: true });
document.addEventListener('pointerlockchange', () => { if (locked() && (ui.modal || ui.phoneOn)) { ui.selfUnlock = true; document.exitPointerLock(); return; } if (!locked() && !ui.modal && !ui.phoneOn && !ui.titleOn && !ui.selfUnlock) ui.show('pause'); ui.selfUnlock = false; });
addEventListener('blur', () => { keys.clear(); mouse.down = mouse.drag = false; });
const GAMEK = new Set(['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return; if (GAMEK.has(e.code) && !ui.titleOn && !ui.modal) e.preventDefault(); if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code;
  if (ui.titleOn) return; if (c === 'Escape') { if (ui.modal) ui.close(); else if (ui.phoneOn) ui.phone(false); else ui.show('pause'); return; }
  if (c === 'KeyI' || c === 'KeyM') { const w = c === 'KeyI' ? 'empire' : 'map'; ui.modal === w ? ui.close() : (!ui.modal && ui.show(w)); return; } if (ui.modal) { if (c === 'KeyE' && ui.modal !== 'pause') ui.close(); return; }
  keys.add(c); sfx.init(); if (c === 'KeyF') toggleVehicle(); else if (c === 'KeyJ') attack('punch'); else if (c === 'KeyK') attack('kick'); else if (c === 'KeyG') throwNut(); else if (c === 'Digit1') setWpn(0); else if (c === 'Digit2') setWpn(1); else if (c === 'Digit3') setWpn(2); else if (c === 'KeyL') reload(); else if ((c === 'KeyE' || c === 'Space') && job && job.dial) dialPress(); else if (c === 'KeyE') interact(); else if (c === 'Tab' || c === 'KeyQ') switchHero(); else if (c === 'KeyP') ui.phone(!ui.phoneOn); else if (c === 'KeyH' && me().v) sfx.horn(); else if (c === 'KeyX' && job) { if (job.type === 'hoops') job.left = 0; else endJob(false, 'ביטלת את המשימה'); } else if (c === 'KeyN') { S.sound = !S.sound; sfx.mute(); toast(S.sound ? 'הצליל פועל' : 'הצליל כבוי'); } else if (c === 'KeyR') { S.radio = !S.radio; toast('רדיו טלורה', S.radio ? 'פועל ברכב' : 'כבוי'); } 
});
addEventListener('keyup', e => keys.delete(e.code));
const ax = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);

const SEAT = { sport: [.4, .5, -.42], bike: [0, .55, -.38], boat: [.5, .2, -.6] };
function nearVehicle() { const h = me(); let b = null, bd = 1.9; for (const v of vehicles) { if (v.gone || v.driver >= 0 || Math.abs(v.x - h.pos.x) > 9 || Math.abs(v.z - h.pos.z) > 9) continue; const dx = h.pos.x - v.x, dz = h.pos.z - v.z, s = Math.sin(v.a), c = Math.cos(v.a), lx = Math.abs(dx * c - dz * s) - v.wid / 2, lz = Math.abs(dx * s + dz * c) - v.len / 2, d = hyp(Math.max(0, lx), Math.max(0, lz)) - (v.boat ? 1.6 : 0); if (d < bd) { bd = d; b = v; } } return b; }
function enter(v) {
  const h = me(); if (v.police) { addHeat(3, 'לקחת ניידת!'); v.mode = 'parked'; v.police = 0; units[units.indexOf(v)] = Object.assign(makeVehicle('patrol', 0, 0, 0, 0xeef1ee, 'patrol'), { gone: 1, police: 1 }); v.tr = 1; }
  if (v.mode === 'traffic') { freeLock(v); v.mode = 'parked'; const p = peds.filter(q => q.t === 'walk').sort((a, b) => hyp(b.x - v.x, b.z - v.z) - hyp(a.x - v.x, a.z - v.z))[0]; p.x = v.x - Math.cos(v.a) * -1.9; p.z = v.z + Math.sin(v.a) * -1.9; p.line = mpick(['קח, אני ממילא בקפה', 'רק תחזיר עם דלק!', 'שיתופי זה שיתופי', 'תשמור עליו, הוא רגיש']); p.say = 3; p.talk = 1.5; let bs = null, bd = 1e9; for (const s of SLABS) { const d = hyp(clamp(v.x, s.x0, s.x1) - v.x, clamp(v.z, s.z0, s.z1) - v.z); if (d < bd) { bd = d; bs = s; } } p.b = bs; let k = 0, kd = 1e9; for (let q = 0; q < 4; q++) { const c = pedCorner(bs, q), d = hyp(c[0] - v.x, c[1] - v.z); if (d < kd) { kd = d; k = q; } } p.k = k; [p.tx, p.tz] = pedCorner(bs, k); v.vel.x = v.vel.z = 0; v.off = { x: 0, z: 0, vx: 0, vz: 0 }; }
  v.driver = S.ci; h.v = v; h.vel.x = h.vel.z = 0; const s = SEAT[v.type]; if (s) { v.grp.add(h.m.root); h.m.root.position.set(...s); h.m.root.rotation.set(0, 0, 0); } else h.m.root.visible = false; cam.idle = 9; sfx.step(1); goal('drive'); ui.veh(v);
}
function leave() {
  const h = me(), v = h.v; if (!v) return; if (hyp(v.vel.x, v.vel.z) > 9) return toast('מהר מדי', 'תאט לפני שיוצאים.', 'bad'); const c = Math.cos(v.a), s = Math.sin(v.a); let best = null;
  if (v.boat) { for (let r = 2; r < 7 && !best; r += .5) for (let a = 0; a < 16; a++) { const x = v.x + Math.sin(a / 16 * TAU) * r, z = v.z + Math.cos(a / 16 * TAU) * r; if (groundH(x, z) > SEA - .3 && freeSpot(x, z, .4)) { best = [x, z]; break; } } }
  if (!best) for (const [o, f] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) { const w = v.wid / 2 + .6, l = v.len / 2 + .6, x = v.x + c * o * w + s * f * l, z = v.z - s * o * w + c * f * l; if (freeSpot(x, z, .35)) { best = [x, z]; break; } } if (!best) best = [v.x, v.z];
  v.driver = -1; v.thr = 0; h.v = null; h.pos.set(best[0], Math.max(groundH(best[0], best[1]), SEA - .5), best[1]); h.a = v.a; scene.add(h.m.root); h.m.root.visible = true; ui.veh(null); sfx.step(1); if (v.owned) save();
}
function toggleVehicle() { if (cam.sw || (job && job.type === 'hoops')) return; if (me().v) leave(); else { const v = nearVehicle(); if (v) enter(v); } }
function switchHero() {
  if (cam.sw) return; if (job) return toast('באמצע משימה', 'סיים אותה, או בטל עם X, ואז תחליף.', 'bad'); if (S.heat > 0) return toast('המשמר עליך', 'תתחמק לפני שמחליפים.', 'bad'); const a = me(); a.m.active = 0; if (a.v) a.v.vel = { x: 0, z: 0 }; S.ci = 1 - S.ci; const h = me(); cam.sw = { t: 0, d: 1.7, p: camera.position.clone(), l: cam.look.clone() }; cam.yaw = h.v ? h.v.a : h.a; cam.pitch = -.16; ui.hero(); ui.veh(h.v); sfx.check(); goal('swap'); if (Math.random() < .5) post('switch');
}
let nearPoi = null;
function interact() {
  const h = me(); if (job && job.act) { job.act[1](); return; } if (cam.sw || job) return; if (nearPoi) { const p = nearPoi; if (p.t === 'depot') startDelivery(); else if (p.t === 'garage') h.v ? (h.v.vel = { x: 0, z: 0 }, ui.show('garage')) : toast('צריך להגיע עם רכב', 'היכנס לרכב ותיסע אל הטבעת.', 'bad'); else if (p.t === 'race') startRace(p.k); else if (p.t === 'hoops') h.v ? 0 : startHoops(); else if (p.t === 'rob') robStore(p.s); else if (p.t === 'hide' || p.t === 'bank') ui.show('heist'); else if (p.t === 'port') startPort(); else if (p.t === 'home') robHouse(p.h); else if (p.t === 'arms') ui.show('arms'); else ui.show('asset', p.a); return; }
  if (!h.v) { const q = peds.filter(p => p.fall <= 0 && hyp(p.x - h.pos.x, p.z - h.pos.z) < 2.6)[0]; if (q) { q.talk = 2.6; q.say = 3; q.line = mpick(LINES); sfx.ping(); } }
}
function canDo() { // מה אפשר לעשות כאן ועכשיו
  const h = me(), p = h.v || h.pos, o = []; nearPoi = null; if (job && job.act) return [['E', job.act[0]]]; if (job || cam.sw) { return h.v || (job && job.type === 'hoops') ? o : nearVehicle() ? [['F', 'היכנס ל' + nearVehicle().spec.name]] : o; }
  for (const q of POIS) if (hyp(q.x - p.x, q.z - p.z) < q.r + (h.v ? 1.5 : 0) && (!q.sea || (h.v && h.v.boat))) { if (q.t === 'hoops' && h.v) continue; if (h.v && q.t === 'asset' && hyp(h.v.vel.x, h.v.vel.z) > 6) continue; nearPoi = q; break; }
  if (nearPoi) { const q = nearPoi; o.push(['E', { depot: 'קח שלוש חבילות', garage: h.v ? 'היכנס ל' + q.name : q.name + ': צריך רכב', race: 'התחל: ' + q.name, hoops: 'שחק קליעות', rob: q.s && q.s.safe ? 'פרוץ את ' + q.name : 'שדוד את ' + q.name, hide: 'לוח השודים', bank: 'תכנן שוד בנק', port: 'גנוב את מכולה 417', home: 'פרוץ ל' + q.name, arms: 'היכנס לחנות הציוד', asset: q.a && lvlOf(q.a.id) ? q.name + (q.a.kind === 'בית' ? ': כנס הביתה' : ': נהל') : q.name + (q.a ? ' · ' + money(q.a.price) : '') }[q.t]]); }
  if (!h.v) { const v = nearVehicle(); if (v) o.push(['F', 'היכנס ל' + v.spec.name]); else if (!nearPoi && peds.some(q => hyp(q.x - p.x, q.z - p.z) < 2.6 && q.fall <= 0 && !(q.talk > 0))) o.push(['E', 'אמור שלום']); } return o;
}
function walk(h, dt) {
  const f = ax('KeyW', 'ArrowUp') - ax('KeyS', 'ArrowDown'), r = ax('KeyD', 'ArrowRight') - ax('KeyA', 'ArrowLeft'), run = ax('ShiftLeft', 'ShiftRight'), sn = keys.has('KeyC') && !h.swim && !h.air; h.sneak = sn; let mx = 0, mz = 0; const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw); if (f || r) { mx = s * f - c * r; mz = c * f + s * r; const l = hyp(mx, mz); mx /= l; mz /= l; }
  const max = h.swim ? (run ? 3.6 : 2.4) : sn || FIGHT.block ? 1.7 : aiming() ? 2.4 : run ? h.run : 3.4, tx = mx * max, tz = mz * max, k = h.air ? 2.5 : 11; h.vel.x = damp(h.vel.x, tx, k, dt); h.vel.z = damp(h.vel.z, tz, k, dt); if (f || r) h.a = dampA(h.a, Math.atan2(mx, mz), 11, dt);
  const ox = h.pos.x, oz = h.pos.z, tryMove = (nx, nz) => { const up = groundH(nx, nz) - Math.max(h.pos.y, h.swim ? SEA - .5 : -99); return up < (h.swim ? 1.7 : .65); };
  let nx = clamp(ox + h.vel.x * dt, WORLD.x0, WORLD.x1), nz = clamp(oz + h.vel.z * dt, WORLD.z0, WORLD.z1); if (tryMove(nx, nz)) { h.pos.x = nx; h.pos.z = nz; } else if (tryMove(nx, oz)) h.pos.x = nx; else if (tryMove(ox, nz)) h.pos.z = nz; collide(h.pos, .36, h.pos.y + .4);
  for (const v of vehicles) { if (v.gone || Math.abs(v.x - h.pos.x) > 6 || Math.abs(v.z - h.pos.z) > 6) continue; const dx = h.pos.x - v.x, dz = h.pos.z - v.z, S_ = Math.sin(v.a), C_ = Math.cos(v.a), lx = dx * C_ - dz * S_, lz = dx * S_ + dz * C_, hx = v.wid / 2 + .32 - Math.abs(lx), hz = v.len / 2 + .32 - Math.abs(lz); if (hx > 0 && hz > 0) { const px = hx < hz ? Math.sign(lx || 1) * hx : 0, pz = hx < hz ? 0 : Math.sign(lz || 1) * hz; h.pos.x += px * C_ + pz * S_; h.pos.z += -px * S_ + pz * C_; } }
  const g = groundH(h.pos.x, h.pos.z), was = h.swim; h.swim = g < SEA - 1.0 && h.pos.y < SEA - .3; if (h.swim && !was) { sfx.splash(); S.sw = (S.sw || 0) + 1; if (S.sw % 4 === 1) post('swim', 1); }
  if (h.swim) { h.pos.y = damp(h.pos.y, SEA - .5 + Math.sin(uTime.value * 2) * .04, 6, dt); h.vy = 0; h.air = false; }
  else { if (!h.air && (keys.has('Space')) && !h.jl) { h.vy = 5.6; h.air = true; h.jl = 1; } if (!keys.has('Space')) h.jl = 0; if (h.air || h.pos.y - g > .5) { h.air = true; h.vy -= 15 * dt; h.pos.y += h.vy * dt; if (h.pos.y <= g) { h.pos.y = g; h.air = false; h.vy = 0; } } else h.pos.y = damp(h.pos.y, g, 18, dt); }
  S.stats.km += hyp(h.pos.x - ox, h.pos.z - oz) / 1000;
}
function updatePlayer(dt) {
  const h = me(); h.m.active = 1; let inp = null;
  if (cam.sw) { } else if (h.v) {
    const v = h.v; inp = { thr: ax('KeyW', 'ArrowUp') - ax('KeyS', 'ArrowDown'), steer: ax('KeyD', 'ArrowRight') - ax('KeyA', 'ArrowLeft'), brake: keys.has('Space') }; if (job && job.cd > .2) inp.thr = 0; drive(v, inp, dt); integrate(v, dt); vehVeh(v); h.pos.set(v.x, v.y, v.z); h.a = v.a; S.stats.km += hyp(v.vel.x, v.vel.z) * dt / 1000;
    if (!v.boat && groundH(v.x, v.z) < SEA - 1.6) { sfx.splash(); const b = v; v.vel.x = v.vel.z = 0; leave(); h.pos.y = SEA - .5; let n = null, nd = 1e9; for (const x of XR) for (const z of ZR) { const d = hyp(x - b.x, z - b.z); if (d < nd) { nd = d; n = [x, z]; } } b.x = n[0] + (n[0] > 0 ? -18 : 18); b.z = n[1] - 4.95 * Math.sign(n[1]); b.a = PI / 2; b.y = 0; toast('הרכב נגרר לחוף', 'הוא מחכה לך בצומת הקרוב.'); }
  } else if (!(job && job.type === 'hoops') && !(job && (job.cd > .2 || job.freeze))) walk(h, dt); else h.vel.x = h.vel.z = 0;
  for (const q of heroes) { const v = q.v, m = q.m; if (v) { poseHero(m, { seat: v.type === 'bike' ? 'bike' : 'car' }, dt); if (v.type === 'bike') m.J.torso.rotation.z = -v.roll * .3; continue; } if (q !== h) { q.vel.x = q.vel.z = 0; q.pos.y = groundH(q.pos.x, q.pos.z); if (q.pos.y < SEA - 1) q.pos.y = SEA - .5; } const hs = job && job.type === 'hoops' && q === h; m.root.position.copy(q.pos); m.root.rotation.y = q.a; m.J.torso.rotation.z = 0; poseHero(m, { aim: q === h && aiming(), pitch: cam.pitch, atk: q === h && FIGHT.t > 0 ? FIGHT : 0, block: q === h && FIGHT.block, hurt: q === h ? FIGHT.hurt : 0, sneak: q === h && q.sneak, speed: hyp(q.vel.x, q.vel.z), air: q.air, swim: q === h ? q.swim : q.pos.y < SEA - .3, shoot: hs ? (job.anim > 0 ? 1 : .55) : 0 }, dt); }
  if (job && job.type === 'hoops') { ballM.visible = true; const b = job.ball; if (b) { ballM.position.set(b.x, b.y, b.z); ballM.rotation.x -= dt * 9; } else ballM.position.set(h.pos.x + Math.sin(h.a) * .3, 1.75 + (job.hold ? -.1 : 0), h.pos.z + Math.cos(h.a) * .3); } else ballM.visible = false;
}
function camBlock(tx, ty, tz, dx, dy, dz, d) { for (let s = .6; s < d; s += .35) { const x = tx - dx * s, y = ty - dy * s, z = tz - dz * s; for (const q of near(x, z)) if (!q.c && y < q.h + .3 && y > q.y0 && x > q.x0 - .3 && x < q.x1 + .3 && z > q.z0 - .3 && z < q.z1 + .3) return Math.max(.7, s - .4); } return d; }
let fov = 62;
function updateCamera(dt) {
  const h = me(), v = h.v; cam.idle += dt; let tx, ty, tz, d, p = cam.pitch, sp = 0;
  if (job && job.type === 'hoops') { const a = job.aim, px = h.pos.x - Math.sin(a) * 3.1 - Math.cos(a) * -.75, pz = h.pos.z - Math.cos(a) * 3.1 + Math.sin(a) * -.75; cam.pos.lerp(_v.set(px, 2.35, pz), 1 - Math.exp(-9 * dt)); cam.look.set(h.pos.x + Math.sin(a) * job.d, 3.05, h.pos.z + Math.cos(a) * job.d); camera.position.copy(cam.pos); camera.lookAt(cam.look); fov = damp(fov, 52, 5, dt); camera.fov = fov; camera.updateProjectionMatrix(); return; }
  if (v) { sp = hyp(v.vel.x, v.vel.z); if (cam.idle > 1.1 && !mouse.drag) { const back = vspeed(v) < -3 && v.thr < 0; cam.yaw = dampA(cam.yaw, v.a + (back ? PI : 0), 2.2 + Math.min(sp * .06, 1.6), dt); cam.pitch = damp(cam.pitch, -.19, 1.6, dt); } tx = v.x; ty = v.y + (v.type === 'bike' ? 1.5 : 1.55); tz = v.z; d = { boat: 11, bike: 5.6, van: 8.6, pickup: 8.2 }[v.type] || 7.4; d += sp * .03; }
  else { tx = h.pos.x; ty = h.pos.y + (h.swim ? 1.1 : 1.62); tz = h.pos.z; const ai = aiming(), sd = ai ? .62 : .35; d = ai ? 2.3 : 4.4; if (!h.swim) { tx -= Math.cos(cam.yaw) * sd; tz += Math.sin(cam.yaw) * sd; } }
  d *= cam.zoom || 1; const cp = Math.cos(p), dx = Math.sin(cam.yaw) * cp, dy = Math.sin(p), dz = Math.cos(cam.yaw) * cp, bd = camBlock(tx, ty, tz, dx, dy, dz, d); cam.dist = bd < cam.dist ? bd : damp(cam.dist, bd, 4, dt); const D = cam.dist; let x = tx - dx * D, y = ty - dy * D, z = tz - dz * D; y = Math.max(y, Math.max(groundH(x, z), SEA) + .35);
  if (!v) h.m.root.visible = D > 1.15 || !!cam.sw; shake = Math.max(0, shake - dt * 2.2); const sh = shake * shake * .35; cam.pos.set(x + mr(-sh, sh), y + mr(-sh, sh), z + mr(-sh, sh)); cam.look.set(tx + dx * 6, ty + dy * 6, tz + dz * 6); fov = damp(fov, (aiming() ? 50 : 62) + clamp(sp - 12, 0, 30) * .5, 4, dt);
  if (cam.sw) { const w = cam.sw; w.t += dt; const k = sstep(0, 1, w.t / w.d); camera.position.lerpVectors(w.p, cam.pos, k); camera.position.y += Math.sin(k * PI) * 85; _v.lerpVectors(w.l, cam.look, k); camera.lookAt(_v); if (w.t >= w.d) cam.sw = null; } else { camera.position.copy(cam.pos); camera.lookAt(cam.look); }
  camera.fov = fov; camera.updateProjectionMatrix();
}
