// Nova Horror Series 1 "The Kids Room" - Part 2 "She's inside" (vote: B let her in)
(() => {
const N = window.NOVA, { W, H, ease, lerp, clamp, noise } = N;
const words = window.WORDS;
const sway = (ctx, T, k = 1) => { ctx.translate(noise(T * 0.8, 1) * 10 * k, noise(T * 0.7, 5) * 8 * k); ctx.rotate(noise(T * 0.5, 9) * 0.006 * k); };
const zoomAt = (ctx, z, fx, fy) => { ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); };
const shake = (ctx, T, at, dur = 0.5, amp = 18) => { const d = T - at; if (d > 0 && d < dur) { const k = 1 - d / dur; ctx.translate(Math.sin(d * 90) * amp * k, Math.cos(d * 77) * amp * k); } };
const whip = (ctx, lt, dir = 1) => { if (lt < 0.25) ctx.translate(dir * (1 - ease(lt / 0.25)) * 500, 0); };
const dx = 640, dy = 360, dw = 330, dh = 880;
function swingDoor(ctx, k) { // door panel swinging inward from hinge (left)
  if (k <= 0) return;
  ctx.fillStyle = '#04050a'; ctx.fillRect(dx, dy, dw, dh);
  const pw = dw * (1 - 0.82 * k), sk = 60 * k;
  ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + pw, dy + sk); ctx.lineTo(dx + pw, dy + dh - sk); ctx.lineTo(dx, dy + dh); ctx.closePath();
  N.fill(ctx, '#2a3452'); N.stroke(ctx, 6);
}
const room = (ctx, T, o = {}) => {
  N.drawRoom(ctx, Object.assign({ T, phoneTaken: true, doorLight: 0 }, o));
  if (o.swing != null) { ctx.save(); swingDoor(ctx, o.swing); ctx.restore(); }
};
const phoneScene = (ctx, lt, T, scr, o = {}) => {
  room(ctx, T, { doorOpen: o.doorOpen, swing: o.doorOpen ? null : 0.95, novaGlow: o.glow || 0.35 });
  ctx.fillStyle = 'rgba(5,8,18,0.62)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); sway(ctx, T); if (o.shakeAt) shake(ctx, T, o.shakeAt, 0.8, 18); whip(ctx, lt, o.whip || 0);
  N.drawPhoneHeld(ctx, 540, 1130, 0.95, scr, lt); ctx.restore(); N.vignette(ctx, 0.55);
};
const stamp = (T, base) => `03:1${base}:${String(Math.floor(T * 1.0) % 60).padStart(2, '0')} AM`;
const banner = (c, w, h, T, t0, t1, text, col = 'rgba(229,35,43,0.92)') => {
  if (T < t0 || T > t1) return; c.save(); c.globalAlpha = Math.min(1, (T - t0) * 4, (t1 - T) * 4);
  N.rr(c, 60, h - 520, w - 120, 120, 26); N.fill(c, col); c.fillStyle = '#fff'; c.font = '800 40px Inter'; c.fillText(text, 100, h - 446); c.restore();
};

const scenes = [
  // 1) you said it -> NOVA unlocking
  { t0: 0, t1: 3.6, draw(ctx, lt, T) {
      phoneScene(ctx, lt, T, (c, w, h) => { N.appScreen(c, w, h, lt, { cam: 'Kids Room', label: 'CAM 04 · KIDS ROOM', sec0: 2, time: '3:14', content: (cc, ww, hh, l) => N.kidsRoom(cc, ww, hh, l, { rock: 1 }), toast: clamp((T - 1.5) / 0.3, 0, 1), toastText: T < 3.0 ? '"NOVA... let her in."' : 'Unlocking all doors...' }); });
  } },
  // 2) click, every lock opens, light goes out
  { t0: 3.6, t1: 8.9, draw(ctx, lt, T) {
      ctx.save(); sway(ctx, T, 1); shake(ctx, T, 3.68, 0.45, 26); shake(ctx, T, 4.9, 0.3, 10); shake(ctx, T, 5.7, 0.3, 10);
      zoomAt(ctx, lerp(1.05, 1.3, ease(lt / 5.3)), 805, 1000);
      const light = T < 8.2 ? 0.85 : T < 8.35 ? 0.3 : 0;
      room(ctx, T, { doorLight: light, novaGlow: T > 3.68 && T < 6.8 ? 0.6 + 0.4 * Math.sin(T * 14) : 0.35 });
      // lock flashes
      if (T > 3.68 && T < 6.8) { ctx.fillStyle = `rgba(120,200,255,${0.25 * Math.max(0, Math.sin(T * 14))})`; ctx.fillRect(dx + 10, dy + 450, 70, 50); }
      ctx.restore(); N.vignette(ctx, 0.65);
      if (T > 3.68 && T < 3.8) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 3) door creaks open, nobody there, cold air
  { t0: 8.9, t1: 16.1, draw(ctx, lt, T, d) {
      ctx.save(); sway(ctx, T, 1.1); zoomAt(ctx, lerp(1.25, 1.75, ease(lt / d)), 805, 800);
      room(ctx, T, { swing: ease((T - 9.4) / 2.6) * 0.95 });
      // cold breath / mist from the dark doorway
      if (T > 12.3) for (let i = 0; i < 18; i++) { const ph = ((T - 12.3) * 0.25 + i / 18) % 1; ctx.beginPath(); ctx.arc(dx + 60 + (i * 53) % 220 + ph * 60, dy + dh - 80 - ph * 500, 30 + ph * 60, 0, 7); ctx.fillStyle = `rgba(190,215,255,${0.10 * (1 - ph) * clamp(T - 12.3, 0, 1)})`; ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(0, 0, W, H); N.vignette(ctx, 0.75);
      if (T > 13.4) { ctx.fillStyle = `rgba(150,190,255,${0.08 * clamp(T - 13.4, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  } },
  // 4) phone buzzes: she's inside now
  { t0: 16.1, t1: 20.4, draw(ctx, lt, T) {
      phoneScene(ctx, lt, T, (c, w, h) => N.appScreen(c, w, h, lt, { cam: 'Kids Room', label: 'CAM 04 · KIDS ROOM', sec0: 40, time: '3:15', content: (cc, ww, hh, l) => N.kidsRoom(cc, ww, hh, l, { rock: 1 }), toast: clamp((T - 17.4) / 0.3, 0, 1), toastText: T < 18.2 ? '...' : "“She's inside now.\nThank you.”" }), { shakeAt: 16.45, whip: -1, glow: T > 17.4 ? 0.7 + 0.3 * Math.sin(T * 7) : 0.35 });
  } },
  // 5) kids room cam full screen: stopped chair, empty bed, drawing gone
  { t0: 20.4, t1: 27.9, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, 1);
      const z = T < 22.1 ? 1 : T < 23.7 ? lerp(1, 1.6, ease((T - 22.1) / 0.5)) : T < 25.3 ? lerp(1.6, 1.5, ease((T - 23.7) / 0.5)) : lerp(1.5, 2.2, ease((T - 25.3) / 0.6));
      const px = T < 22.1 ? 0 : T < 23.7 ? -220 : T < 25.3 ? 220 : 0, py = T < 25.3 ? 0 : 90;
      N.camFeed(ctx, 0, 0, W, H, lt, 'CAM 04 · KIDS ROOM', stamp(T, 5), (c, w, h, l) => { c.save(); c.translate(0, 420); N.kidsRoom(c, w, h * 0.55, l, { rock: 0, zoom: z, panX: px, panY: py, noDrawing: T > 26.9 }); c.restore(); });
      ctx.restore(); N.vignette(ctx, 0.5);
      if (T > 26.9 && T < 27.05) { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 6) new camera appears: CAM 05 bedroom
  { t0: 27.9, t1: 33.8, draw(ctx, lt, T) {
      phoneScene(ctx, lt, T, (c, w, h) => {
        if (T < 30.0) { N.appScreen(c, w, h, lt, { cam: 'Kids Room', label: 'CAM 04 · KIDS ROOM', sec0: 52, time: '3:15', content: (cc, ww, hh, l) => N.kidsRoom(cc, ww, hh, l, { rock: 0, noDrawing: true }) }); banner(c, w, h, T, 28.3, 30.0, 'New camera added: CAM 05'); }
        else { N.appScreen(c, w, h, lt, { cam: 'Bedroom', label: 'CAM 05 · BEDROOM', sec0: 0, time: '3:16', content: (cc, ww, hh, l) => N.bedroomCam(cc, ww, hh, l, {}) }); banner(c, w, h, T, 32.0, 33.8, 'Installed by: unknown user'); }
      }, { shakeAt: 28.3, whip: 1 });
  } },
  // 7) CAM 05 full screen: you in bed... and the girl
  { t0: 33.8, t1: 43.5, draw(ctx, lt, T) {
      const z = T < 38.0 ? lerp(1, 1.1, ease((T - 33.8) / 4)) : lerp(1.1, 1.9, ease((T - 39.9) / 2.8));
      N.camFeed(ctx, 0, 0, W, H, lt, 'CAM 05 · BEDROOM', stamp(T, 6), (c, w, h, l) => {
        c.save(); c.translate(0, 300); N.bedroomCam(c, w, h * 0.7, l, { girl: T > 38.0, gx: w * 0.82, gy: h * 0.7 * 0.74, gs: 0.62, zoom: z, fx: w * 0.8, fy: h * 0.7 * 0.5 }); c.restore();
      });
      N.vignette(ctx, 0.55);
      if (T > 38.0 && T < 38.15) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(0, 0, W, H); }
  } },
  // 8) you look up: nothing (whip)
  { t0: 43.5, t1: 46.4, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, -1); sway(ctx, T, 2.2); shake(ctx, T, 43.6, 0.5, 24);
      zoomAt(ctx, 1.25, 700, 900); room(ctx, T, { swing: 0.95 });
      ctx.restore(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H); N.vignette(ctx, 0.8);
  } },
  // 9) back to the screen: she's closer, hand on blanket
  { t0: 46.4, t1: 51.0, draw(ctx, lt, T) {
      ctx.save(); whip(ctx, lt, 1); const z = lerp(1.3, 1.9, ease((T - 46.4) / 4.4));
      N.camFeed(ctx, 0, 0, W, H, lt, 'CAM 05 · BEDROOM', stamp(T, 6), (c, w, h, l) => {
        c.save(); c.translate(0, 300); N.bedroomCam(c, w, h * 0.7, l, { girl: T > 48.0, gx: w * 0.7, gy: h * 0.7 * 0.66, gs: 0.72, reach: T > 49.3 ? 1 : 0, hand: T > 49.3 ? ease((T - 49.3) / 0.6) : 0, zoom: z, fx: w * 0.62, fy: h * 0.7 * 0.55 }); c.restore();
      });
      ctx.restore(); N.vignette(ctx, 0.6);
  } },
  // 10) NOVA whispers: she wants to play. you're it.
  { t0: 51.0, t1: 55.0, draw(ctx, lt, T) {
      phoneScene(ctx, lt, T, (c, w, h) => N.appScreen(c, w, h, lt, { cam: 'Bedroom', label: 'CAM 05 · BEDROOM', sec0: 30, time: '3:17', content: (cc, ww, hh, l) => N.bedroomCam(cc, ww, hh, l, { girl: true, gx: ww * 0.7, gy: hh * 0.66, gs: 0.72, reach: 1, hand: 1 }), toast: clamp((T - 51.1) / 0.3, 0, 1), toastText: T < 52.24 ? '...' : "“She wants to play.\nYou're it.”" }), { whip: -1, glow: 0.7 + 0.3 * Math.sin(T * 9) });
      if (T > 54.2) { ctx.fillStyle = `rgba(200,0,0,${0.35 * (1 - clamp((T - 54.2) / 0.8, 0, 1))})`; ctx.fillRect(0, 0, W, H); }
  } },
  // 11) choice
  { t0: 55.0, t1: 99, draw(ctx, lt, T) {
      ctx.save(); sway(ctx, T, 0.6); zoomAt(ctx, 1.3, 805, 900); room(ctx, T, { swing: 0.95 }); ctx.restore();
      N.choiceScreen(ctx, T, { text: 'Look under\nthe blanket.', t: 56.12 }, { text: 'Jump out and run\nfor the front door!', t: 57.92 });
      if (T > 60.56) { ctx.save(); ctx.globalAlpha = ease((T - 60.56) / 0.4); ctx.textAlign = 'center'; ctx.font = 'italic 900 58px InterBI'; ctx.fillStyle = N.C.yellow; ctx.lineWidth = 10; ctx.strokeStyle = '#000';
        ctx.strokeText('COMMENT A OR B ↓', W / 2, 1360); ctx.fillText('COMMENT A OR B ↓', W / 2, 1360); ctx.restore(); }
  } },
];
const glitchAt = [38.0, 43.5, 48.0, 49.3, 54.2];
window.EPISODE = {
  duration: 66,
  scenes,
  overlay(ctx, T) {
    for (const g of glitchAt) { const d = T - g; if (d >= 0 && d < 0.35) { for (let i = 0; i < 7; i++) { const y = Math.floor(N.rnd(i + g * 10 + Math.floor(d * 30)) * H), hh = 40 + N.rnd(i * 3 + g) * 120, off = (N.rnd(i * 7 + Math.floor(d * 30)) - 0.5) * 120; ctx.drawImage(ctx.canvas, 0, y, W, hh, off, y, W, hh); } } }
    if (T < 4.5) N.badge(ctx, 2, "SHE'S INSIDE", T < 0.3 ? T / 0.3 : T > 4 ? (4.5 - T) / 0.5 : 1);
    if (T < 55.0) N.captions(ctx, words, T, 400);
    else if (T >= 60.56) N.captions(ctx, words, T, 1560);
    if (T < 0.4) { ctx.fillStyle = `rgba(0,0,0,${1 - T / 0.4})`; ctx.fillRect(0, 0, W, H); }
    if (T > 65.2) { ctx.fillStyle = `rgba(0,0,0,${clamp((T - 65.2) / 0.8, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  }
};
})();
