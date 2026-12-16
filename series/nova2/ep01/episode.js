// Series 2 "LAST TRAIN" - Part 1
(() => {
const N = window.NOVA, { W, H, ease, lerp, clamp, noise } = N;
const words = window.WORDS;
const sway = (ctx, T, k = 1) => { ctx.translate(noise(T * 0.8, 1) * 10 * k, noise(T * 0.7, 5) * 8 * k); ctx.rotate(noise(T * 0.5, 9) * 0.006 * k); };
const rattle = (ctx, T, k = 1) => { ctx.translate(Math.sin(T * 47) * 4 * k, Math.sin(T * 61) * 5 * k); };
const zoomAt = (ctx, z, fx, fy) => { ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); };
const shake = (ctx, T, at, dur = 0.5, amp = 18) => { const d = T - at; if (d > 0 && d < dur) { const k = 1 - d / dur; ctx.translate(Math.sin(d * 90) * amp * k, Math.cos(d * 77) * amp * k); } };
const whip = (ctx, lt, dir = 1) => { if (lt < 0.25) ctx.translate(dir * (1 - ease(lt / 0.25)) * 600, 0); };
const flick = T => { const v = Math.sin(T * 23) * Math.sin(T * 7.7) + Math.sin(T * 3.1); return v > -0.6 ? 1 : 0; };
const sign = T => T < 9.0 ? 'NEXT STOP: ---' : (Math.floor(T * 3) % 2 ? 'NEXT STOP: NONE' : 'NEXT STOP:     ');
const train = (ctx, T, o = {}) => N.drawTrain(ctx, Object.assign({ T, light: flick(T), sign: sign(T), speed: T > 24.0 ? lerp(1, 3, clamp((T - 24) / 1.5, 0, 1)) : 1 }, o));
const DX = W / 2, DY = 820 - 320 + 120 + 30 + 100; // door window centre
const scenes = [
  // 1) wake up on the last train
  { t0: 0, t1: 4.25, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T); sway(ctx, T, 1.2); zoomAt(ctx, 1.05, W / 2, 900); train(ctx, T, { light: T < 3.3 ? 1 : flick(T) }); ctx.restore();
      N.vignette(ctx, 0.6); N.eyelids(ctx, clamp(T / 1.4, 0, 1) - (T > 0.5 && T < 0.7 ? 0.35 : 0));
  } },
  // 2) empty carriage, lights flicker
  { t0: 4.25, t1: 7.05, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, 1); rattle(ctx, T); sway(ctx, T); zoomAt(ctx, lerp(1.0, 1.15, ease(lt / 2.8)), W / 2, 900); train(ctx, T); ctx.restore(); N.vignette(ctx, 0.6);
  } },
  // 3) the screen: next stop none
  { t0: 7.05, t1: 10.95, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T); sway(ctx, T); zoomAt(ctx, lerp(1.4, 3.6, ease((T - 7.05) / 1.6)), W / 2, 545); train(ctx, T, { light: 1 }); ctx.restore(); N.vignette(ctx, 0.6);
      if (T > 10.08 && T < 10.2) { ctx.fillStyle = 'rgba(255,120,30,0.25)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 4) phone: unknown number
  { t0: 10.95, t1: 15.45, draw(ctx, lt, T) {
      train(ctx, T, { light: 1 }); ctx.fillStyle = 'rgba(5,8,18,0.6)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); rattle(ctx, T); sway(ctx, T); shake(ctx, T, 11.4, 0.7, 18); whip(ctx, lt, -1);
      N.drawPhoneHeld(ctx, 540, 1130, 0.95, (c, w, h, l) => N.messageScreen(c, w, h, T, { time: '2:47', msgs: [{ text: "Don't look at the\nnext carriage.", t: 12.8, red: true }] }), lt);
      ctx.restore(); N.vignette(ctx, 0.55);
  } },
  // 5) you look: conductor in the glass door, no face
  { t0: 15.45, t1: 21.3, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, 1); rattle(ctx, T); sway(ctx, T, 0.8);
      const z = T < 17.0 ? lerp(1.0, 2.0, ease((T - 15.6) / 1.2)) : T < 20.3 ? lerp(2.0, 2.6, ease((T - 17.0) / 3.3)) : lerp(2.6, 4.4, ease((T - 20.3) / 0.5));
      zoomAt(ctx, z, DX, DY); train(ctx, T, { light: 1, conductor: T > 17.8 ? lerp(0.6, 1.0, ease((T - 17.8) / 3)) : 0 }); ctx.restore(); N.vignette(ctx, 0.6);
  } },
  // 6) walking toward you, fast. train speeds up, doors won't open
  { t0: 21.3, t1: 26.45, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T, T > 24 ? 3 : 1); shake(ctx, T, 25.2, 0.6, 26); sway(ctx, T, 1.2);
      const z = T < 23.8 ? lerp(2.4, 3.2, ease((T - 21.3) / 2.4)) : lerp(1.2, 1.4, ease((T - 23.8) / 2.6));
      zoomAt(ctx, z, DX, DY); train(ctx, T, { conductor: T < 23.8 ? lerp(1.0, 1.9, ease((T - 21.3) / 2.4)) : 2.0 }); ctx.restore(); N.vignette(ctx, 0.65);
      if (T > 23.8 && T < 23.95) { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 7) he grabs the handle
  { t0: 26.45, t1: 28.85, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T, 3); whip(ctx, lt, -1); zoomAt(ctx, lerp(2.6, 3.4, ease(lt / 2.4)), DX + 60, DY + 160);
      train(ctx, T, { light: 1, conductor: 2.2, handle: ease((T - 27.2) / 1.0), speed: 3 }); ctx.restore(); N.vignette(ctx, 0.7);
      if (T > 27.9) { ctx.fillStyle = `rgba(200,0,0,${0.35 * (1 - clamp((T - 27.9) / 0.9, 0, 1))})`; ctx.fillRect(0, 0, W, H); }
  } },
  // 8) choice
  { t0: 28.85, t1: 99, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T, 2); zoomAt(ctx, 1.3, DX, DY); train(ctx, T, { light: flick(T), conductor: 2.2, handle: 1, speed: 3 }); ctx.restore();
      N.choiceScreen(ctx, T, { text: 'Pull the\nemergency brake!', t: 30.0 }, { text: 'Run to the front\nof the train!', t: 32.16 });
      if (T > 34.32) { ctx.save(); ctx.globalAlpha = ease((T - 34.32) / 0.4); ctx.textAlign = 'center'; ctx.font = 'italic 900 58px InterBI'; ctx.fillStyle = N.C.yellow; ctx.lineWidth = 10; ctx.strokeStyle = '#000';
        ctx.strokeText('COMMENT A OR B ↓', W / 2, 1360); ctx.fillText('COMMENT A OR B ↓', W / 2, 1360); ctx.restore(); }
  } },
];
const glitchAt = [10.08, 17.8, 20.56, 23.8, 27.9];
window.EPISODE = {
  duration: 39.5,
  scenes,
  overlay(ctx, T) {
    for (const g of glitchAt) { const d = T - g; if (d >= 0 && d < 0.3) { for (let i = 0; i < 7; i++) { const y = Math.floor(N.rnd(i + g * 10 + Math.floor(d * 30)) * H), hh = 40 + N.rnd(i * 3 + g) * 120, off = (N.rnd(i * 7 + Math.floor(d * 30)) - 0.5) * 120; ctx.drawImage(ctx.canvas, 0, y, W, hh, off, y, W, hh); } } }
    if (T < 2.3) N.hook(ctx, "A MAN WITH NO FACE\nIS COMING FOR YOU.", T > 1.9 ? (2.3 - T) / 0.4 : 1);
    if (T < 3.5) N.badge(ctx, 1, 'LAST TRAIN', T > 3.0 ? (3.5 - T) / 0.5 : 1);
    if (T >= 2.3 && T < 28.85) N.captions(ctx, words, T, 400);
    else if (T >= 34.32) N.captions(ctx, words, T, 1560);
    if (T > 38.7) { ctx.fillStyle = `rgba(0,0,0,${clamp((T - 38.7) / 0.8, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  }
};
})();
