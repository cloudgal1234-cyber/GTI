/* צליל: הכול מסונתז, בלי קבצים */
const sfx = (() => {
  let sir, sirG, ac, master, eng, o1, o2, ef, sea, seaG, nb, rad, nextNote = 0, beat = 0;
  const init = () => {
    if (ac) { ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = S.sound ? .55 : 0; master.connect(ac.destination);
    nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    eng = ac.createGain(); eng.gain.value = 0; ef = ac.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 400; o1 = ac.createOscillator(); o1.type = 'sawtooth'; o2 = ac.createOscillator(); o2.type = 'square'; const g2 = ac.createGain(); g2.gain.value = .5; o1.connect(ef); o2.connect(g2); g2.connect(ef); ef.connect(eng); eng.connect(master); o1.start(); o2.start();
    sea = ac.createBufferSource(); sea.buffer = nb; sea.loop = true; const sf = ac.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 520; seaG = ac.createGain(); seaG.gain.value = 0; sea.connect(sf); sf.connect(seaG); seaG.connect(master); sea.start();
    sir = ac.createOscillator(); sir.type = 'triangle'; sirG = ac.createGain(); sirG.gain.value = 0; sir.connect(sirG); sirG.connect(master); sir.start();
    rad = ac.createGain(); rad.gain.value = 0; rad.connect(master);
  };
  const tone = (f, t, d, v = .2, type = 'sine', out = master, slide = 0) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); };
  const noise = (d, v, f, type = 'lowpass') => { if (!ac) return; const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = nb; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); s.connect(b); b.connect(g); g.connect(master); s.start(0, Math.random()); s.stop(ac.currentTime + d); };
  const seq = (n, dt, v, ty) => { if (ac) n.forEach((f, i) => tone(f, ac.currentTime + i * dt, .28, v, ty)); };
  const SC = [0, 2, 4, 7, 9], CH = [[0, 45], [3, 41], [4, 43], [0, 45]];
  return {
    init, mute() { if (master) master.gain.value = S.sound ? .55 : 0; },
    gun: (v = 1) => { noise(.16, .8 * v, 2600); noise(.35, .3 * v, 500); if (ac) tone(160, ac.currentTime, .12, .4 * v, 'square', master, 40); }, punch: () => { noise(.09, .45, 700); if (ac) tone(120, ac.currentTime, .1, .3, 'sine', master, 55); }, swing: () => noise(.1, .07, 1800, 'highpass'), coin: () => seq([880, 1318], .08, .14, 'triangle'), win: () => seq([523, 659, 784, 1046], .1, .16, 'triangle'), fail: () => seq([392, 330, 262], .14, .14, 'triangle'), ui: () => seq([660], 0, .06), tick: () => seq([740], 0, .16, 'square'), go: () => seq([1180], 0, .2, 'square'),
    check: () => seq([784, 1175], .07, .16), ping: () => seq([1046, 1568], .06, .07), horn: () => { seq([392], 0, .16, 'square'); seq([494], 0, .14, 'square'); }, honk: v => { if (ac) { tone(330, ac.currentTime, .3, v, 'square'); tone(415, ac.currentTime, .3, v, 'square'); } },
    bump: v => { noise(.22, clamp(v * .05, .05, .6), 500); if (ac) tone(90, ac.currentTime, .16, clamp(v * .03, .05, .4), 'sine', master, 40); }, step: r => noise(.06, .035 + r * .03, 900), bounce: v => { if (ac) tone(150, ac.currentTime, .1, clamp(v, .03, .3), 'sine', master, 70); }, swish: () => noise(.25, .25, 3200, 'highpass'), rim: () => seq([620, 930], 0, .12, 'triangle'), splash: () => noise(.6, .3, 1300), shot: () => noise(.05, .3, 4000, 'highpass'),
    update(v, seaD) {
      if (!ac) return; const t = ac.currentTime, k = .08; sirG.gain.setTargetAtTime(sirenV * .05, t, .1); sir.frequency.setTargetAtTime(620 + 330 * Math.sin(t * 2.6), t, .03);
      if (v) { const s = hyp(v.vel.x, v.vel.z), m = v.spec.max, g = v.boat ? s / m : (s / m * 4.2) % 1 * .55 + s / m * .45, base = v.type === 'bike' ? 74 : v.boat ? 48 : 52; o1.frequency.setTargetAtTime(base + g * base * 1.7, t, k); o2.frequency.setTargetAtTime((base + g * base * 1.7) * .5, t, k); ef.frequency.setTargetAtTime(260 + g * 900 + Math.abs(v.thr || 0) * 380, t, k); eng.gain.setTargetAtTime(.075 + Math.abs(v.thr || 0) * .06, t, k); } else eng.gain.setTargetAtTime(0, t, .15);
      seaG.gain.setTargetAtTime(clamp(1 - seaD / 90, .04, 1) * (.13 + .07 * Math.sin(t * .7)), t, .3);
      const on = v && S.radio; rad.gain.setTargetAtTime(on ? .5 : 0, t, .4);
      if (nextNote < t) nextNote = t + .05; // רדיו טלורה: מרימבה גנרטיבית
      while (on && nextNote < t + .25) { const bar = (beat / 16 | 0) % 4, st = beat % 16, [deg, bass] = CH[bar]; if (st % 8 === 0 || st === 6 || st === 14) tone(440 * 2 ** ((bass - 69) / 12), nextNote, .4, .3, 'triangle', rad); if (Math.random() < (st % 2 ? .35 : .6)) { const n = SC[(Math.random() * 5 | 0)] + 12 * (Math.random() < .3 ? 1 : 0); tone(440 * 2 ** ((bass + 24 + n - 69) / 12), nextNote, .32, .13, 'sine', rad); tone(440 * 2 ** ((bass + 36 + n - 69) / 12), nextNote, .08, .05, 'sine', rad); } if (st % 4 === 2) tone(6200, nextNote, .03, .03, 'square', rad); if (st % 8 === 4) tone(190, nextNote, .1, .15, 'triangle', rad, 90); nextNote += .135; beat++; }
    }
  };
})();
