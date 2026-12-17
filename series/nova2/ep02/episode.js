// Series 2 "LAST TRAIN" - Part 2 "Nobody is driving" (no votes -> B run to the front)
(() => {
const N = window.NOVA, { W, H, ease, lerp, clamp, noise } = N;
const words = window.WORDS;
const sway = (ctx, T, k = 1) => { ctx.translate(noise(T * 0.8, 1) * 10 * k, noise(T * 0.7, 5) * 8 * k); ctx.rotate(noise(T * 0.5, 9) * 0.006 * k); };
const rattle = (ctx, T, k = 1) => { ctx.translate(Math.sin(T * 47) * 4 * k, Math.sin(T * 61) * 5 * k); };
const bob = (ctx, T, k = 1, f = 10) => { ctx.translate(Math.sin(T * f) * 14 * k, Math.abs(Math.sin(T * f)) * -34 * k); ctx.rotate(Math.sin(T * f) * 0.015 * k); };
const zoomAt = (ctx, z, fx, fy) => { ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); };
const shake = (ctx, T, at, dur = 0.5, amp = 18) => { const d = T - at; if (d > 0 && d < dur) { const k = 1 - d / dur; ctx.translate(Math.sin(d * 90) * amp * k, Math.cos(d * 77) * amp * k); } };
const whip = (ctx, lt, dir = 1) => { if (lt < 0.25) ctx.translate(dir * (1 - ease(lt / 0.25)) * 600, 0); };
const DX = W / 2, DY = 650;
// running through carriages: loop a zoom into the end door, cut on each pass
const runCarriage = (ctx, T, t0, per, light) => { const p = ((T - t0) / per) % 1; zoomAt(ctx, lerp(1.0, 3.4, p * p), DX, DY + 120); N.drawTrain(ctx, { T, light, sign: 'NEXT STOP: NONE', speed: 3 }); };
const scenes = [
  // 1) you run toward the front
  { t0: 0, t1: 4.0, draw(ctx, lt, T) { ctx.save(); bob(ctx, T, 1.2); rattle(ctx, T, 2); runCarriage(ctx, T, 0, 2.0, 1); ctx.restore(); N.vignette(ctx, 0.6); } },
  // 2) look back: connecting door slams open, conductor
  { t0: 4.0, t1: 6.75, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, -1); rattle(ctx, T, 2); shake(ctx, T, 5.7, 0.6, 30); zoomAt(ctx, 1.6, DX, DY + 150);
      N.drawTrain(ctx, { T, light: 1, sign: 'NEXT STOP: NONE', speed: 3, conductor: 2.0, handle: T > 5.6 ? 1 : 0 }); ctx.restore(); N.vignette(ctx, 0.65);
      if (T > 5.7 && T < 5.85) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 3) carriage after carriage, lights go out behind you
  { t0: 6.75, t1: 13.0, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, 1); bob(ctx, T, 1.3, 11); rattle(ctx, T, 2);
      const light = T < 9.6 ? 1 : (Math.floor(T * 4) % 3 === 0 ? 0 : 1) * (T < 12.2 ? 1 : 0);
      runCarriage(ctx, T, 6.75, 1.55, light); ctx.restore(); N.vignette(ctx, 0.7);
      if (T > 9.6) { const k = clamp((T - 9.6) / 3, 0, 1); const g = ctx.createLinearGradient(0, H, 0, H * (1 - k)); g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  } },
  // 4) phone: don't stop
  { t0: 13.0, t1: 17.85, draw(ctx, lt, T) {
      N.drawTrain(ctx, { T, light: 0, sign: 'NEXT STOP: NONE', speed: 3 }); ctx.fillStyle = 'rgba(5,8,18,0.55)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); bob(ctx, T, 0.9, 10); shake(ctx, T, 13.6, 0.7, 18); whip(ctx, lt, -1);
      N.drawPhoneHeld(ctx, 540, 1130, 0.95, (c, w, h) => N.messageScreen(c, w, h, T, { time: '2:51', msgs: [{ text: "Don't look at the\nnext carriage.", t: -1 }, { text: "Don't stop.\nHe's faster in the dark.", t: 15.5, red: true }] }), lt);
      ctx.restore(); N.vignette(ctx, 0.55);
  } },
  // 5) reach the cabin, pull door open (dark cabin door), then the cabin
  { t0: 17.85, t1: 20.6, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, 1); bob(ctx, T, T < 19.4 ? 1.2 : 0.3, 11); rattle(ctx, T, 2);
      zoomAt(ctx, lerp(2.0, 3.6, ease(lt / 1.5)), DX, DY + 150); N.drawTrain(ctx, { T, light: 1, sign: 'DRIVER ONLY', speed: 3, handle: T > 19.6 ? ease((T - 19.6) / 0.4) : 0 }); ctx.restore();
      if (T > 20.1) { ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - clamp((T - 20.1) / 0.5, 0, 1))})`; ctx.fillRect(0, 0, W, H); }
      N.vignette(ctx, 0.65);
  } },
  // 6) the empty driver's seat, the cap
  { t0: 20.6, t1: 27.8, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T, 2.5); sway(ctx, T, 0.8);
      const z = T < 24.2 ? lerp(1.0, 1.15, ease(lt / 3.6)) : lerp(1.15, 1.9, ease((T - 24.2) / 1.6));
      zoomAt(ctx, z, T < 24.2 ? 540 : 700, T < 24.2 ? 1300 : 1080); N.drawCabin(ctx, { T, speed: 3, cap: T > 25.5 }); ctx.restore(); N.vignette(ctx, 0.55);
      if (T > 25.6 && T < 25.75) { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 7) behind you, footsteps stop (slow push, everything still)
  { t0: 27.8, t1: 30.3, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T, 1); zoomAt(ctx, lerp(1.2, 1.5, ease(lt / 2.5)), 540, 700); N.drawCabin(ctx, { T, speed: 3, cap: true }); ctx.restore();
      ctx.fillStyle = `rgba(0,0,0,${0.3 + 0.3 * ease(lt / 2.5)})`; ctx.fillRect(0, 0, W, H); N.vignette(ctx, 0.8);
      // shadow of a figure falls over the dashboard from behind
      if (T > 29.0) { const k = ease((T - 29.0) / 1.0); ctx.fillStyle = `rgba(0,0,0,${0.7 * k})`; ctx.beginPath(); ctx.ellipse(540, 1500 - 200 * k, 260, 600, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(540, 820 - 200 * k, 110, 130, 0, 0, 7); ctx.fill(); }
  } },
  // 8) choice
  { t0: 30.3, t1: 99, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T, 1.5); N.drawCabin(ctx, { T, speed: 3, cap: true }); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, W, H); ctx.beginPath(); ctx.ellipse(540, 1300, 260, 600, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(540, 620, 110, 130, 0, 0, 7); ctx.fill(); ctx.restore();
      N.choiceScreen(ctx, T, { text: 'Turn around.', t: 31.28 }, { text: 'Lock yourself\nin the cabin!', t: 32.88 });
      if (T > 34.96) { ctx.save(); ctx.globalAlpha = ease((T - 34.96) / 0.4); ctx.textAlign = 'center'; ctx.font = 'italic 900 58px InterBI'; ctx.fillStyle = N.C.yellow; ctx.lineWidth = 10; ctx.strokeStyle = '#000';
        ctx.strokeText('COMMENT A OR B \u2193', W / 2, 1360); ctx.fillText('COMMENT A OR B \u2193', W / 2, 1360); ctx.restore(); }
  } },
];
const glitchAt = [5.7, 12.2, 20.1, 25.6, 29.5];
window.EPISODE = {
  duration: 40,
  scenes,
  overlay(ctx, T) {
    for (const g of glitchAt) { const d = T - g; if (d >= 0 && d < 0.3) { for (let i = 0; i < 7; i++) { const y = Math.floor(N.rnd(i + g * 10 + Math.floor(d * 30)) * H), hh = 40 + N.rnd(i * 3 + g) * 120, off = (N.rnd(i * 7 + Math.floor(d * 30)) - 0.5) * 120; ctx.drawImage(ctx.canvas, 0, y, W, hh, off, y, W, hh); } } }
    if (T < 2.3) N.hook(ctx, "NOBODY IS DRIVING\nTHIS TRAIN.", T > 1.9 ? (2.3 - T) / 0.4 : 1);
    if (T < 3.5) N.badge(ctx, 2, 'LAST TRAIN', T > 3.0 ? (3.5 - T) / 0.5 : 1);
    if (T >= 2.3 && T < 30.3) N.captions(ctx, words, T, 400);
    else if (T >= 34.96) N.captions(ctx, words, T, 1560);
    if (T > 39.2) { ctx.fillStyle = `rgba(0,0,0,${clamp((T - 39.2) / 0.8, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  }
};
})();
