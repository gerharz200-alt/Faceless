// Nova Horror Series 1 "The Kids Room" - Part 4 FINALE "Coming with you" (vote: B smash the window)
(() => {
const N = window.NOVA, { W, H, ease, lerp, clamp, noise } = N;
const words = window.WORDS;
const sway = (ctx, T, k = 1) => { ctx.translate(noise(T * 0.8, 1) * 10 * k, noise(T * 0.7, 5) * 8 * k); ctx.rotate(noise(T * 0.5, 9) * 0.006 * k); };
const bob = (ctx, T, k = 1, f = 9) => { ctx.translate(Math.sin(T * f) * 14 * k, Math.abs(Math.sin(T * f)) * -34 * k); ctx.rotate(Math.sin(T * f) * 0.015 * k); };
const zoomAt = (ctx, z, fx, fy) => { ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); };
const shake = (ctx, T, at, dur = 0.5, amp = 18) => { const d = T - at; if (d > 0 && d < dur) { const k = 1 - d / dur; ctx.translate(Math.sin(d * 90) * amp * k, Math.cos(d * 77) * amp * k); } };
const whip = (ctx, lt, dir = 1) => { if (lt < 0.25) ctx.translate(dir * (1 - ease(lt / 0.25)) * 600, 0); };
const wx = 110, wy = 260, ww = 380, wh = 470; // bedroom window
function shards(ctx, T, t0) { const d = T - t0; if (d < 0) return; for (let i = 0; i < 26; i++) { const a = N.rnd(i) * 6.28, v = 300 + N.rnd(i + 5) * 900; const x = wx + ww / 2 + Math.cos(a) * v * d, y = wy + wh / 2 + Math.sin(a) * v * d + 900 * d * d, r = 14 + N.rnd(i + 9) * 30;
  ctx.save(); ctx.translate(x, y); ctx.rotate(d * 8 + i); ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.6, r * 0.7); ctx.lineTo(-r * 0.7, r * 0.4); ctx.closePath(); ctx.fillStyle = 'rgba(200,225,255,0.85)'; ctx.fill(); ctx.strokeStyle = '#0d1120'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); } }
function car(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-260, 0); ctx.lineTo(-250, -90); ctx.lineTo(-140, -110); ctx.lineTo(-80, -190); ctx.lineTo(120, -190); ctx.lineTo(190, -110); ctx.lineTo(260, -95); ctx.lineTo(270, 0); ctx.closePath(); N.fill(ctx, '#3c4f7a'); N.stroke(ctx, 7);
  ctx.beginPath(); ctx.moveTo(-60, -175); ctx.lineTo(25, -175); ctx.lineTo(25, -115); ctx.lineTo(-115, -115); ctx.closePath(); N.fill(ctx, '#0b0f1c'); N.stroke(ctx, 5);
  ctx.beginPath(); ctx.moveTo(45, -175); ctx.lineTo(110, -175); ctx.lineTo(165, -115); ctx.lineTo(45, -115); ctx.closePath(); N.fill(ctx, '#0b0f1c'); N.stroke(ctx, 5);
  for (const wx2 of [-160, 170]) { ctx.beginPath(); ctx.arc(wx2, 0, 52, 0, 7); N.fill(ctx, '#111'); N.stroke(ctx, 6); ctx.beginPath(); ctx.arc(wx2, 0, 20, 0, 7); N.fill(ctx, '#888'); }
  ctx.fillStyle = 'rgba(235,240,255,0.9)'; ctx.fillRect(-240, -100, 470, 10); ctx.restore(); }
const outsidePhone = (ctx, lt, T, scr, o = {}) => {
  N.drawHouse(ctx, { T, lit: 1, girls: true }); N.snow(ctx, T, 90);
  ctx.fillStyle = 'rgba(5,8,18,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); sway(ctx, T, 1.2); if (o.shakeAt) shake(ctx, T, o.shakeAt, 0.7, 20); whip(ctx, lt, o.whip || 1);
  N.drawPhoneHeld(ctx, 540, 1130, 0.95, scr, lt); ctx.restore(); N.vignette(ctx, 0.55);
};
const scenes = [
  // 1) grab a chair, smash the window
  { t0: 0, t1: 4.0, draw(ctx, lt, T) {
      ctx.save(); sway(ctx, T, 1.4); shake(ctx, T, 2.8, 0.6, 34);
      zoomAt(ctx, lerp(1.2, 1.9, ease(T / 2.8)), wx + ww / 2, wy + wh / 2);
      N.drawRoom(ctx, { T, phoneTaken: true, doorOpen: true, doorLight: 0 });
      if (T > 2.8) { ctx.fillStyle = '#04060c'; ctx.beginPath(); ctx.moveTo(wx + 40, wy + 60); ctx.lineTo(wx + 200, wy + 20); ctx.lineTo(wx + 350, wy + 120); ctx.lineTo(wx + 330, wy + 400); ctx.lineTo(wx + 160, wy + 450); ctx.lineTo(wx + 30, wy + 330); ctx.fill(); N.snow(ctx, T, 30, 0.5); }
      shards(ctx, T, 2.8);
      ctx.restore();
      // chair legs swinging in from the bottom
      if (T > 1.5 && T < 3.0) { const k = ease((T - 1.5) / 1.3); ctx.save(); ctx.translate(lerp(900, 420, k), lerp(2100, 1100, k)); ctx.rotate(lerp(0.6, -0.3, k)); ctx.fillStyle = N.C.wood; for (let i = 0; i < 2; i++) { N.rr(ctx, -120 + i * 200, -380, 36, 420, 10); N.fill(ctx, N.C.wood); N.stroke(ctx, 6); } N.rr(ctx, -140, 20, 300, 60, 10); N.fill(ctx, N.C.woodDark); N.stroke(ctx, 6); ctx.restore(); }
      N.vignette(ctx, 0.6);
      if (T > 2.8 && T < 3.0) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 2) glass everywhere, you jump (dive through the hole)
  { t0: 4.0, t1: 6.5, draw(ctx, lt, T) {
      ctx.save(); bob(ctx, T, 1.2, 12); zoomAt(ctx, lerp(2.2, 7, ease((T - 5.6) / 0.9)), wx + 190, wy + 240);
      N.drawRoom(ctx, { T, phoneTaken: true, doorOpen: true, doorLight: 0 });
      ctx.fillStyle = '#04060c'; ctx.beginPath(); ctx.moveTo(wx + 40, wy + 60); ctx.lineTo(wx + 200, wy + 20); ctx.lineTo(wx + 350, wy + 120); ctx.lineTo(wx + 330, wy + 400); ctx.lineTo(wx + 160, wy + 450); ctx.lineTo(wx + 30, wy + 330); ctx.fill();
      N.snow(ctx, T, 40, 0.6); shards(ctx, T, 2.8); ctx.restore(); N.vignette(ctx, 0.6);
  } },
  // 3) snow, land hard, run
  { t0: 6.5, t1: 10.75, draw(ctx, lt, T) {
      ctx.save();
      if (T < 8.56) { ctx.translate(0, lerp(-900, 0, ease((T - 6.5) / 2.0))); ctx.rotate(lerp(0.3, 0, ease((T - 6.5) / 2))); }
      shake(ctx, T, 8.56, 0.6, 40); if (T > 9.8) bob(ctx, T, 1.3, 11);
      zoomAt(ctx, 2.2, 300, 1250); N.drawHouse(ctx, { T, lit: 0 }); ctx.restore();
      N.snow(ctx, T, 160, 1.4); N.vignette(ctx, 0.7);
      if (T > 8.56 && T < 8.75) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 4) look back: every light on, she's in every window
  { t0: 10.75, t1: 17.3, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, 1); bob(ctx, T, T < 12.3 ? 1 : 0.3, 10); shake(ctx, T, 12.4, 0.4, 14);
      zoomAt(ctx, T < 15.0 ? lerp(1.0, 1.1, ease(lt / 4)) : lerp(1.1, 1.6, ease((T - 15.0) / 1.2)), 540, 800);
      N.drawHouse(ctx, { T, lit: T > 12.4 ? 1 : 0, litAt: 12.4, girls: T > 15.0, broken: true }); ctx.restore();
      N.snow(ctx, T, 120); N.vignette(ctx, 0.55);
  } },
  // 5) reach your car. safe.
  { t0: 17.3, t1: 19.4, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, -1); bob(ctx, T, T < 18.3 ? 1 : 0.2, 10); zoomAt(ctx, 2.6, 160, 1300);
      N.drawHouse(ctx, { T, lit: 1, girls: true }); ctx.restore();
      car(ctx, 540, 1500, lerp(1.4, 1.8, ease(lt / 2))); N.snow(ctx, T, 120); N.vignette(ctx, 0.6);
  } },
  // 6) phone: new camera connected, CAM 06 your car
  { t0: 19.4, t1: 24.4, draw(ctx, lt, T) {
      outsidePhone(ctx, lt, T, (c, w, h) => {
        if (T < 23.8) { N.lockScreen(c, w, h, lt, { time: '3:21', notif: clamp((T - 20.6) / 0.3, 0, 1), notifTitle: 'New camera connected', notifBody: 'CAM 06 · Your Car' }); }
        else N.appScreen(c, w, h, lt, { cam: 'Your Car', label: 'CAM 06 · YOUR CAR', sec0: 40, time: '3:21', content: (cc, ww2, hh, l) => N.carCam(cc, ww2, hh, l, {}) });
      }, { shakeAt: 19.8 });
  } },
  // 7) CAM 06 full screen: the back seat... the girl
  { t0: 24.4, t1: 30.25, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, 1);
      const z = T < 26.5 ? lerp(1, 1.1, ease(lt / 2)) : lerp(1.1, 1.7, ease((T - 26.5) / 3.4));
      N.camFeed(ctx, 0, 0, W, H, lt, 'CAM 06 · YOUR CAR', `03:21:${String(Math.floor(T) % 60).padStart(2, '0')} AM`, (c, w, h, l) => { c.save(); c.translate(w / 2, h * 0.5); c.scale(z, z); c.translate(-w / 2, -h * 0.5); N.carCam(c, w, h, l, { girl: T > 26.5, gs: 0.95, hand: T > 28.9 }); c.restore(); });
      ctx.restore(); N.vignette(ctx, 0.55);
      if (T > 28.9) { ctx.fillStyle = `rgba(200,0,0,${0.4 * (1 - clamp((T - 28.9) / 1.0, 0, 1))})`; ctx.fillRect(0, 0, W, H); }
  } },
  // 8) THE END? + would you have survived
  { t0: 30.25, t1: 99, draw(ctx, lt, T) {
      ctx.fillStyle = '#05070d'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = 0.45; sway(ctx, T, 0.6); N.drawHouse(ctx, { T, lit: 1, girls: true }); ctx.restore(); N.snow(ctx, T, 80);
      if (T < 31.8) { const a = Math.min(1, (T - 30.25) * 4, (31.8 - T) * 4); ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.font = 'italic 900 150px InterBI'; ctx.lineWidth = 18; ctx.strokeStyle = '#000'; ctx.strokeText('THE END?', W / 2, 960); ctx.fillStyle = '#e5232b'; ctx.fillText('THE END?', W / 2, 960); ctx.restore(); }
      else N.choiceScreen(ctx, T, { text: 'No way.', t: 33.12 }, { text: 'Easy.', t: 34.72 }, 'WOULD YOU SURVIVE?');
      if (T > 36.08) { ctx.save(); ctx.globalAlpha = ease((T - 36.08) / 0.4); ctx.textAlign = 'center'; ctx.font = 'italic 900 58px InterBI'; ctx.fillStyle = N.C.yellow; ctx.lineWidth = 10; ctx.strokeStyle = '#000';
        ctx.strokeText('COMMENT A OR B ↓', W / 2, 1360); ctx.fillText('COMMENT A OR B ↓', W / 2, 1360); ctx.restore(); }
  } },
];
const glitchAt = [2.8, 15.0, 26.5, 28.9];
window.EPISODE = {
  duration: 39.5,
  scenes,
  overlay(ctx, T) {
    for (const g of glitchAt) { const d = T - g; if (d >= 0 && d < 0.3) { for (let i = 0; i < 7; i++) { const y = Math.floor(N.rnd(i + g * 10 + Math.floor(d * 30)) * H), hh = 40 + N.rnd(i * 3 + g) * 120, off = (N.rnd(i * 7 + Math.floor(d * 30)) - 0.5) * 120; ctx.drawImage(ctx.canvas, 0, y, W, hh, off, y, W, hh); } } }
    if (T < 2.3) N.hook(ctx, "SMASH THE WINDOW.\nDON'T LOOK BACK.", T > 1.9 ? (2.3 - T) / 0.4 : 1);
    if (T < 3.5) N.badge(ctx, 4, 'FINALE', T > 3.0 ? (3.5 - T) / 0.5 : 1);
    if (T >= 1.3 && T < 30.25) N.captions(ctx, words, T, 400);
    else if (T >= 36.08) N.captions(ctx, words, T, 1560);
    if (T > 38.7) { ctx.fillStyle = `rgba(0,0,0,${clamp((T - 38.7) / 0.8, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  }
};
})();
