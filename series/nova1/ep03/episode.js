// Nova Horror Series 1 "The Kids Room" - Part 3 "Run" (vote: B run for the front door)
(() => {
const N = window.NOVA, { W, H, ease, lerp, clamp, noise } = N;
const words = window.WORDS;
const sway = (ctx, T, k = 1) => { ctx.translate(noise(T * 0.8, 1) * 10 * k, noise(T * 0.7, 5) * 8 * k); ctx.rotate(noise(T * 0.5, 9) * 0.006 * k); };
const bob = (ctx, T, k = 1, f = 9) => { ctx.translate(Math.sin(T * f) * 14 * k, Math.abs(Math.sin(T * f)) * -34 * k); ctx.rotate(Math.sin(T * f) * 0.015 * k); };
const zoomAt = (ctx, z, fx, fy) => { ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); };
const shake = (ctx, T, at, dur = 0.5, amp = 18) => { const d = T - at; if (d > 0 && d < dur) { const k = 1 - d / dur; ctx.translate(Math.sin(d * 90) * amp * k, Math.cos(d * 77) * amp * k); } };
const whip = (ctx, lt, dir = 1) => { if (lt < 0.25) ctx.translate(dir * (1 - ease(lt / 0.25)) * 600, 0); };
const phone = (ctx, lt, T, toast, text, o = {}) => {
  N.drawHallway(ctx, { T, lit: o.lit || 0, run: T * 0.5 });
  ctx.fillStyle = 'rgba(5,8,18,0.5)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); bob(ctx, T, 0.8); shake(ctx, T, o.shakeAt || -9, 0.7, 20); whip(ctx, lt, o.whip || 1);
  N.drawPhoneHeld(ctx, 540, 1130, 0.95, (c, w, h) => N.appScreen(c, w, h, lt, { cam: 'Hallway', label: 'CAM 02 · HALLWAY', sec0: 10, time: '3:18', content: (cc, ww, hh, l) => { cc.save(); cc.scale(ww / W, hh / H); N.drawHallway(cc, { T, lit: o.lit || 0, run: 0, prints: true }); N.girl(cc, W / 2 + 40, 1400, 1.1, l, { body: '#d6ffe0', skin: '#a9d8b4' }); cc.restore(); }, toast: clamp((T - toast) / 0.3, 0, 1), toastText: text }), lt);
  ctx.restore(); N.vignette(ctx, 0.55);
};
const scenes = [
  // 1) jump out of bed, lunge to the open door
  { t0: 0, t1: 2.7, draw(ctx, lt, T) {
      ctx.save(); shake(ctx, T, 1.6, 0.4, 30); if (T > 1.6) bob(ctx, T, 1.2, 11);
      zoomAt(ctx, lerp(1.0, 2.6, ease((T - 1.6) / 1.1)), 805, 800);
      N.drawRoom(ctx, { T, phoneTaken: true, doorOpen: true, doorLight: 0, blanketY: T > 1.6 ? ease((T - 1.6) / 0.4) * 700 : 0 });
      ctx.restore(); N.vignette(ctx, 0.7);
  } },
  // 2) dark hallway, running, tiny wet footprints
  { t0: 2.7, t1: 9.9, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, -1); bob(ctx, T, 1, 10); zoomAt(ctx, 1.05, W / 2, 820);
      N.drawHallway(ctx, { T, lit: 0, run: T * 0.55 });
      ctx.restore(); N.vignette(ctx, 0.8);
      if (T > 5.84 && T < 8.4) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(40,60,90,0.15)'; ctx.fillRect(0, 1200, W, 720); ctx.restore(); }
  } },
  // 3) phone buzzes while running
  { t0: 9.9, t1: 13.3, draw(ctx, lt, T) { phone(ctx, lt, T, 11.2, T < 12.0 ? '...' : "“She's faster than you.”", { shakeAt: 10.3 }); } },
  // 4) the front door: twenty steps, ten
  { t0: 13.3, t1: 16.1, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, -1); bob(ctx, T, 1.3, 12);
      const z = T < 14.6 ? lerp(1.2, 1.7, ease((T - 13.3) / 1.2)) : T < 15.3 ? 1.7 : lerp(2.2, 2.9, ease((T - 15.36) / 0.6));
      zoomAt(ctx, z, W / 2, 900); N.drawHallway(ctx, { T, lit: 0, run: T * 1.0 });
      ctx.restore(); N.vignette(ctx, 0.75);
  } },
  // 5) lights on, door locks itself
  { t0: 16.1, t1: 21.5, draw(ctx, lt, T) {
      ctx.save(); shake(ctx, T, 16.3, 0.4, 16); shake(ctx, T, 20.8, 0.5, 28); sway(ctx, T, 1.4);
      zoomAt(ctx, lerp(2.6, 3.4, ease(lt / 5.4)), W / 2, 950);
      N.drawHallway(ctx, { T, lit: T > 16.3 ? 1 : 0, run: 0.33, lockRed: T > 20.8 });
      ctx.restore(); N.vignette(ctx, 0.5);
      if (T > 16.3 && T < 16.6) { ctx.fillStyle = `rgba(255,255,240,${0.8 * (1 - (T - 16.3) / 0.3)})`; ctx.fillRect(0, 0, W, H); }
  } },
  // 6) NOVA: sorry
  { t0: 21.5, t1: 24.6, draw(ctx, lt, T) { phone(ctx, lt, T, 21.6, T < 22.37 ? '...' : 'Sorry. She told me\nto lock every door.', { lit: 1, whip: -1 }); } },
  // 7) turn around: wet footsteps coming, then the girl
  { t0: 24.6, t1: 30.4, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, 1); sway(ctx, T, 1.6); shake(ctx, T, 28.1, 0.5, 22);
      const lit = T < 27.9 ? 1 : (Math.sin(T * 31) > 0.3 ? 1 : 0);
      zoomAt(ctx, lerp(1.0, 1.25, ease(lt / 5.8)), W / 2, 820);
      N.drawHallway(ctx, { T, lit, run: -(T - 24.6) * 0.35 });
      if (T > 28.1) { const k = ease((T - 28.1) / 2.0); N.girl(ctx, W / 2 + 20, lerp(1090, 1500, k), lerp(0.45, 1.25, k), lt, { eye: true }); }
      ctx.restore(); N.vignette(ctx, 0.65);
  } },
  // 8) choice
  { t0: 30.4, t1: 99, draw(ctx, lt, T) {
      ctx.save(); sway(ctx, T, 0.8); N.drawHallway(ctx, { T, lit: 0, run: 0.2 }); N.girl(ctx, W / 2 + 20, 1500, 1.25, T, {}); ctx.restore();
      N.choiceScreen(ctx, T, { text: 'Hide in\nthe closet.', t: 31.44 }, { text: 'Smash the window\nand jump!', t: 33.2 });
      if (T > 35.52) { ctx.save(); ctx.globalAlpha = ease((T - 35.52) / 0.4); ctx.textAlign = 'center'; ctx.font = 'italic 900 58px InterBI'; ctx.fillStyle = N.C.yellow; ctx.lineWidth = 10; ctx.strokeStyle = '#000';
        ctx.strokeText('COMMENT A OR B ↓', W / 2, 1360); ctx.fillText('COMMENT A OR B ↓', W / 2, 1360); ctx.restore(); }
  } },
];
const glitchAt = [16.3, 20.8, 28.1, 29.3];
window.EPISODE = {
  duration: 41,
  scenes,
  overlay(ctx, T) {
    for (const g of glitchAt) { const d = T - g; if (d >= 0 && d < 0.3) { for (let i = 0; i < 7; i++) { const y = Math.floor(N.rnd(i + g * 10 + Math.floor(d * 30)) * H), hh = 40 + N.rnd(i * 3 + g) * 120, off = (N.rnd(i * 7 + Math.floor(d * 30)) - 0.5) * 120; ctx.drawImage(ctx.canvas, 0, y, W, hh, off, y, W, hh); } } }
    if (T < 2.3) N.hook(ctx, "THE DOOR IS LOCKED.\nSHE'S RIGHT BEHIND YOU.", T > 1.9 ? (2.3 - T) / 0.4 : 1);
    if (T < 3.5) N.badge(ctx, 3, 'RUN', T > 3.0 ? (3.5 - T) / 0.5 : 1);
    if (T >= 1.5 && T < 30.4) N.captions(ctx, words, T, 400);
    else if (T >= 35.52) N.captions(ctx, words, T, 1560);
    if (T > 40.2) { ctx.fillStyle = `rgba(0,0,0,${clamp((T - 40.2) / 0.8, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  }
};
})();
