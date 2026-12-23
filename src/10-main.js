/* לולאה ראשית */
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); post_.size(Math.round(w * pr), Math.round(h * pr)); camera.aspect = w / h; camera.updateProjectionMatrix(); }
let pr = Math.min(devicePixelRatio || 1, 1.6);
function applyQuality() { const hi = S.quality === 'high'; pr = Math.min(devicePixelRatio || 1, hi ? 1.6 : 1); sun.castShadow = hi; const q = hi ? 1 : .62; scene.fog.near = 60 * q; scene.fog.far = 1300 * q; post_.hi = hi; waterU.fogN.value = scene.fog.near; waterU.fogF.value = scene.fog.far; resize(); }
addEventListener('resize', resize);
const shotC = document.createElement('canvas'); shotC.width = 320; shotC.height = 190;
function step(dt) {
  uTime.value += dt; S.time += dt * 24 / DAYLEN; if (S.time >= 24) { S.time -= 24; S.day++; }
  updatePlayer(dt); updateJob(dt); updateHeists(dt); updateCombat(dt); if (vaultT && BANK.door.position.x < BANK.x + 3.5) BANK.door.position.x += dt * 1.6; const h = me(), f = h.v || h.pos; updateVehicles(dt, f.x, f.z); updatePeds(dt, f.x, f.z); updatePearls(); updateEcon(); updateCamera(dt); common(dt, f);
  const v = h.v; head.intensity = v && !v.boat ? uNight.value * 260 : 0; if (v) { const s = Math.sin(v.a), c = Math.cos(v.a); head.position.set(v.x + s * 1.6, v.y + 1.1, v.z + c * 1.6); head.target.position.set(v.x + s * 16, v.y - .4, v.z + c * 16); }
  waterU.boat.value.set(f.x, f.z, v && v.boat ? clamp(hyp(v.vel.x, v.vel.z) / 14, 0, 1) : h.swim ? .3 : 0, v ? v.a : h.a); sfx.update(v, clamp(Math.min(Math.abs(118 - f.z) * (f.z > 118 ? 0 : 1), Math.max(0, 320 - f.x)), 0, 200));
}
function common(dt, f) { for (const p of POIS) { const d = hyp(p.x - camera.position.x, p.z - camera.position.z), on = d < 170 && !job && !ui.titleOn; p.spr.visible = on; p.ring.visible = on; if (on) { p.spr.position.set(p.x, p.y + (p.t === 'asset' ? 2.9 : 3.4) + Math.sin(uTime.value * 2 + p.x) * .12, p.z); p.spr.scale.setScalar(1.1 + clamp(d / 60, 0, 2.2)); } } updateSky(f.x, f.z, dt); }
/* כוונון אוטומטי: אם קצב הפריימים נמוך, מורידים רזולוציה ואחר כך צללים */
let ft = 0, fn = 0, slow = 0; function adapt(d) { ft += d; if (++fn < 90) return; const a = ft / fn; ft = fn = 0; if (a > 1 / 42) { if (++slow >= 2) { slow = 0; if (pr > .8) { pr = Math.max(.75, pr * .8); resize(); } else if (post_.hi) post_.hi = false; else if (sun.castShadow) sun.castShadow = false; } } else slow = 0; }
let prev = 0, saveT = 0, manual = false;
function frame(now) {
  if (manual) return; requestAnimationFrame(frame); const raw = (now - prev) / 1000; prev = now; const dt = clamp(raw, .001, .05);
  if (ui.titleOn) titleStep(dt); else if (!ui.modal) { step(dt); updateHud(dt); if (raw < .25) adapt(raw); saveT += dt; if (saveT > 25 && !job) { saveT = 0; save(); } } else if (ui.modal === 'garage') { const v = me().v; cam.yaw += dt * .3; cam.idle = 0; updateCamera(dt); updateVehicles(0, v.x, v.z); }
  render();
}
function render() { post_.render(); if (shotQ && !ui.modal) { try { shotC.getContext('2d').drawImage(canvas, 0, canvas.height * .04, canvas.width, canvas.width * 190 / 320 > canvas.height * .96 ? canvas.height * .96 : canvas.width * 190 / 320, 0, 0, 320, 190); shotQ.img = shotC.toDataURL('image/jpeg', .72); } catch (e) { } shotQ = null; } }
/* מסך פתיחה: העיר חיה ברקע */
let titleT = 0;
function titleStep(dt) {
  titleT += dt; uTime.value += dt; S.time = 17.75 + Math.sin(titleT * .05) * .35; const cx = PIER.x, cz = 128; heroes.forEach((h, i) => { h.m.root.position.set(cx + (i ? .75 : -.55), .45, cz + i * .25); h.m.root.rotation.y = PI + (i ? .28 : -.22); h.m.root.visible = true; poseHero(h.m, { speed: 0 }, dt); });
  const a = Math.sin(titleT * .12) * .1; camera.position.set(cx - 1.9 + a * 3, 1.72, cz - 5.2); camera.lookAt(cx - 1.9 + a * -4, 2.35, cz + 6); camera.fov = 50; camera.updateProjectionMatrix(); updateVehicles(dt, cx, 60); updatePeds(dt, cx, 100); updatePearls(); common(dt, { x: cx, z: cz });
}
function start(cont) {
  sfx.init(); const d = cont && loadSave(); if (d) applySave(d); else { S.time = 8.5; } ui.titleOn = false; document.body.classList.add('play'); for (const h of heroes) h.m.root.visible = true; const h = me(); cam.yaw = h.a; cam.pitch = -.14; cam.sw = { t: 0, d: 2.2, p: camera.position.clone(), l: V3(PIER.x, 2, 140) }; prev = performance.now();
  applyQuality(); sfx.mute(); ui.hero(); ui.goals(); ui.veh(null); lock(); if (!S.posts.length) { post('morning'); setTimeout(() => toast('ברוכים הבאים לטלורה', 'המכונית הצהובה לידך היא שלך. לחץ F כדי להיכנס.'), 2300); }
}
$('#new').onclick = () => { if (loadSave() && !$('#new').dataset.ok) { $('#new').dataset.ok = 1; $('#new').textContent = 'בטוח? זה מוחק את השמירה'; return; } start(false); };
$('#cont').onclick = () => start(true); if (loadSave()) $('#cont').hidden = false; $('#tkeys').innerHTML = KEYS;
$('#who').onclick = () => switchHero(); document.querySelectorAll('#ptabs button').forEach(b => b.onclick = () => { ui.tab = b.dataset.t; sfx.ui(); ui.renderPhone(); }); $('#pclose').onclick = () => ui.phone(false);
document.fonts.load('700 60px Karantina', 'טלורה').catch(() => { }).finally(() => { drawShopSigns(); for (const p of POIS) p.drawSign && p.drawSign(); });
applyQuality(); poseHero(heroes[0].m, { speed: 0 }, 1); poseHero(heroes[1].m, { speed: 0 }, 1); $('#load').remove(); window.TALORA_READY = 1; requestAnimationFrame(t => { prev = t; frame(t); });
window.TALORA = { S, post_, step, render, start, ui, heroes, vehicles, peds, cam, camera, keys, mouse, renderer, scene, RACES, ASSETS, POIS, PEARLS, titleStep, updateHud, enter, leave, buy, post, startDelivery, startRace, startHoops, switchHero, interact, groundH, freeSpot, applySave, loadSave, save, nodeLock, setWay, idealV, get job() { return job; }, get route() { return route; }, get near() { return nearPoi; }, FIGHT, GUNF, attack, throwNut, hurtMe, setWpn, get bust() { return bust; }, units, cops, BANK, HIDE, STORES, startBank, startPort, robStore, robHouse, HOUSES, addHeat, dialPress, armored, ramArmored, stop() { manual = true; } };
const autosave = () => { if (!ui.titleOn && !job) save(); }; addEventListener('pagehide', autosave); document.addEventListener('visibilitychange', () => { if (document.hidden) autosave(); });
