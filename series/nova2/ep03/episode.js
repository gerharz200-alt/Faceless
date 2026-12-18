// Series 2 "LAST TRAIN" - Part 3 "Your stop" (no votes -> A turn around)
(() => {
const N = window.NOVA, { W, H, ease, lerp, clamp, noise } = N;
const words = window.WORDS;
const sway = (ctx, T, k = 1) => { ctx.translate(noise(T * 0.8, 1) * 10 * k, noise(T * 0.7, 5) * 8 * k); ctx.rotate(noise(T * 0.5, 9) * 0.006 * k); };
const rattle = (ctx, T, k = 1) => { ctx.translate(Math.sin(T * 47) * 4 * k, Math.sin(T * 61) * 5 * k); };
const zoomAt = (ctx, z, fx, fy) => { ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); };
const shake = (ctx, T, at, dur = 0.5, amp = 18) => { const d = T - at; if (d > 0 && d < dur) { const k = 1 - d / dur; ctx.translate(Math.sin(d * 90) * amp * k, Math.cos(d * 77) * amp * k); } };
const whip = (ctx, lt, dir = 1) => { if (lt < 0.25) ctx.translate(dir * (1 - ease(lt / 0.25)) * 600, 0); };
const closeUp = (ctx, T, o = {}) => { // conductor filling the frame, faceless
  N.drawTrain(ctx, { T, light: 1, sign: 'NEXT STOP: NONE', speed: 3 }); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H);
  N.conductor(ctx, W / 2, 2700, 2.6, T, { reach: o.reach });
  if (o.point) { ctx.save(); ctx.translate(820, 1350); ctx.rotate(-0.6); N.rr(ctx, -40, -260 * o.point, 80, 260 * o.point, 40); N.fill(ctx, '#1d2640'); N.stroke(ctx, 6); ctx.beginPath(); ctx.arc(0, -260 * o.point, 40, 0, 7); N.fill(ctx, '#d9d4cc'); N.stroke(ctx, 5); N.rr(ctx, -10, -260 * o.point - 110, 22, 80, 11); N.fill(ctx, '#d9d4cc'); N.stroke(ctx, 4); ctx.restore(); }
};
const scenes = [
  // 1) turn around: he's right there
  { t0: 0, t1: 4.0, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, -1); shake(ctx, T, 1.44, 0.6, 34); rattle(ctx, T, 2); zoomAt(ctx, lerp(1.0, 1.25, ease(lt / 4)), W / 2, 700); closeUp(ctx, T); ctx.restore(); N.vignette(ctx, 0.7);
      if (T > 1.44 && T < 1.6) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 2) no eyes, no mouth: extreme close-up of blank face
  { t0: 4.0, t1: 8.1, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T, 1.5); sway(ctx, T); zoomAt(ctx, lerp(2.2, 3.4, ease(lt / 4.1)), W / 2, 360); closeUp(ctx, T); ctx.restore(); N.vignette(ctx, 0.75);
  } },
  // 3) raises hand, points at the cap (cabin)
  { t0: 8.1, t1: 11.9, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T, 1.5);
      if (T < 10.2) { zoomAt(ctx, 1.25, W / 2, 900); closeUp(ctx, T, { point: ease((T - 8.6) / 1.2) }); }
      else { whip(ctx, T - 10.2, 1); zoomAt(ctx, lerp(1.6, 2.4, ease((T - 10.2) / 1.5)), 720, 1000); N.drawCabin(ctx, { T, speed: 3, cap: true }); }
      ctx.restore(); N.vignette(ctx, 0.65);
  } },
  // 4) phone: put it on
  { t0: 11.9, t1: 17.3, draw(ctx, lt, T) {
      N.drawCabin(ctx, { T, speed: 3, cap: true }); ctx.fillStyle = 'rgba(5,8,18,0.6)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); rattle(ctx, T, 1.5); shake(ctx, T, 12.3, 0.7, 18); whip(ctx, lt, -1);
      N.drawPhoneHeld(ctx, 540, 1130, 0.95, (c, w, h) => N.messageScreen(c, w, h, T, { time: '2:56', msgs: [{ text: "Don't stop.\nHe's faster in the dark.", t: -1 }, { text: 'Put it on.\nOr he puts you\non the tracks.', t: 14.4, red: true }] }), lt);
      ctx.restore(); N.vignette(ctx, 0.55);
  } },
  // 5) train screams into a station, sign: your stop
  { t0: 17.3, t1: 21.5, draw(ctx, lt, T) {
      ctx.save(); rattle(ctx, T, T < 19.4 ? 4 : 1); shake(ctx, T, 19.3, 0.8, 30);
      if (T < 19.5) { zoomAt(ctx, 1.1, 540, 650); N.drawCabin(ctx, { T, speed: lerp(4, 0.2, ease((T - 17.3) / 2.2)), cap: true }); }
      else { whip(ctx, T - 19.5, 1); ctx.translate(0, 520); zoomAt(ctx, lerp(2.4, 1.7, ease((T - 19.5) / 1.5)), W / 2, 440); N.drawPlatform(ctx, { T, count: 0 }); }
      ctx.restore(); N.vignette(ctx, 0.55);
      if (T > 17.9 && T < 19.3) { ctx.fillStyle = `rgba(255,220,150,${0.15 * Math.abs(Math.sin(T * 20))})`; ctx.fillRect(0, 0, W, H); }
  } },
  // 6) doors open: a hundred faceless conductors, all turn at once
  { t0: 21.5, t1: 29.3, draw(ctx, lt, T) {
      ctx.save(); sway(ctx, T, 0.8); shake(ctx, T, 28.0, 0.6, 26);
      const z = T < 28.0 ? lerp(1.0, 1.15, ease((T - 22.4) / 5)) : lerp(1.15, 1.6, ease((T - 28.0) / 1.2));
      zoomAt(ctx, z, W / 2, 1150); N.drawPlatform(ctx, { T, count: T < 23.4 ? 0 : Math.floor(clamp((T - 23.4) / 2.6, 0, 1) * 21), turn: T > 28.0 ? 1 : 0 }); ctx.restore();
      // doors sliding open
      if (T < 22.9) { const k = ease((T - 21.5) / 1.4); ctx.fillStyle = '#3e4862'; ctx.fillRect(0, 0, W / 2 * (1 - k), H); ctx.fillRect(W - W / 2 * (1 - k), 0, W / 2 * (1 - k), H); ctx.strokeStyle = '#0d1120'; ctx.lineWidth = 8; ctx.strokeRect(-10, -10, W / 2 * (1 - k) + 10, H + 20); ctx.strokeRect(W - W / 2 * (1 - k), -10, W / 2 * (1 - k) + 10, H + 20); }
      N.vignette(ctx, 0.6);
      if (T > 28.0 && T < 28.15) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 7) behind you, one step closer
  { t0: 29.3, t1: 32.0, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, -1); shake(ctx, T, 30.7, 0.6, 30); zoomAt(ctx, lerp(1.4, 2.0, ease((T - 30.7) / 0.6)), W / 2, 500); closeUp(ctx, T, { reach: T > 30.7 }); ctx.restore(); N.vignette(ctx, 0.8);
      if (T > 30.7) { ctx.fillStyle = `rgba(200,0,0,${0.35 * (1 - clamp((T - 30.7) / 1.0, 0, 1))})`; ctx.fillRect(0, 0, W, H); }
  } },
  // 8) choice
  { t0: 32.0, t1: 99, draw(ctx, lt, T) {
      ctx.save(); sway(ctx, T, 0.6); N.drawPlatform(ctx, { T, count: 21, turn: 1 }); ctx.restore();
      N.choiceScreen(ctx, T, { text: 'Put on the cap.', t: 33.2 }, { text: 'Jump onto\nthe tracks!', t: 34.96 });
      if (T > 37.04) { ctx.save(); ctx.globalAlpha = ease((T - 37.04) / 0.4); ctx.textAlign = 'center'; ctx.font = 'italic 900 58px InterBI'; ctx.fillStyle = N.C.yellow; ctx.lineWidth = 10; ctx.strokeStyle = '#000';
        ctx.strokeText('COMMENT A OR B \u2193', W / 2, 1360); ctx.fillText('COMMENT A OR B \u2193', W / 2, 1360); ctx.restore(); }
  } },
];
const glitchAt = [1.44, 10.2, 19.3, 28.0, 30.7];
window.EPISODE = {
  duration: 42,
  scenes,
  overlay(ctx, T) {
    for (const g of glitchAt) { const d = T - g; if (d >= 0 && d < 0.3) { for (let i = 0; i < 7; i++) { const y = Math.floor(N.rnd(i + g * 10 + Math.floor(d * 30)) * H), hh = 40 + N.rnd(i * 3 + g) * 120, off = (N.rnd(i * 7 + Math.floor(d * 30)) - 0.5) * 120; ctx.drawImage(ctx.canvas, 0, y, W, hh, off, y, W, hh); } } }
    if (T < 2.3) N.hook(ctx, "HE'S RIGHT BEHIND YOU.\nDON'T SCREAM.", T > 1.9 ? (2.3 - T) / 0.4 : 1);
    if (T < 3.5) N.badge(ctx, 3, 'LAST TRAIN', T > 3.0 ? (3.5 - T) / 0.5 : 1);
    if (T >= 2.3 && T < 32.0) N.captions(ctx, words, T, 400);
    else if (T >= 37.04) N.captions(ctx, words, T, 1560);
    if (T > 41.2) { ctx.fillStyle = `rgba(0,0,0,${clamp((T - 41.2) / 0.8, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  }
};
})();
