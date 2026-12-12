// Nova Horror Series 1 "The Kids Room" - Part 1
(() => {
const N = window.NOVA, { W, H, ease, lerp, clamp, noise } = N;
const words = window.WORDS;
const sway = (ctx, T, k = 1) => { ctx.translate(noise(T * 0.8, 1) * 10 * k, noise(T * 0.7, 5) * 8 * k); ctx.rotate(noise(T * 0.5, 9) * 0.006 * k); };
const zoomAt = (ctx, z, fx, fy) => { ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); };
const shake = (ctx, T, at, dur = 0.5, amp = 18) => { const d = T - at; if (d > 0 && d < dur) { const k = 1 - d / dur; ctx.translate(Math.sin(d * 90) * amp * k, Math.cos(d * 77) * amp * k); } };
const flick = T => { // flicker of door light from 41.4 on
  if (T < 41.4) return 1;
  const v = Math.sin(T * 37) * Math.sin(T * 13.3) + Math.sin(T * 5.1);
  return v > 0.2 ? 1 : v > -0.5 ? 0.45 : 0.12;
};
const kids = (o) => (ctx, w, h, lt) => N.kidsRoom(ctx, w, h, lt, o);

const scenes = [
  // 1) wake up, bedroom, phone lights up, arm reaches
  { t0: 0, t1: 5.05, draw(ctx, lt, T) {
      ctx.save(); sway(ctx, T, 0.6); zoomAt(ctx, 1.05 + lt * 0.01, 540, 1100);
      N.drawRoom(ctx, { T, clock: '3:12', phoneLit: T > 2.0 ? clamp((T - 2.0) * 3, 0, 1) * (0.75 + 0.25 * Math.sin(T * 6)) : 0, novaGlow: 0.35, doorLight: 0.8 });
      if (T > 3.2) { const k = ease((T - 3.2) / 1.6); N.drawArmReach(ctx, 380, 2050, lerp(330, 300, k), lerp(1900, 1210, k), k); }
      ctx.restore();
      N.vignette(ctx, 0.6);
      N.eyelids(ctx, clamp(lt / 1.6, 0, 1) - (lt > 0.6 && lt < 0.85 ? 0.4 : 0));
  } },
  // 2) phone in hands: lock screen notification
  { t0: 5.05, t1: 7.6, draw(ctx, lt, T) {
      N.drawRoom(ctx, { T, phoneTaken: true, doorLight: 0.8 }); ctx.fillStyle = 'rgba(5,8,18,0.55)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); sway(ctx, T); shake(ctx, T, 5.1, 0.4, 10);
      const s = lerp(0.85, 0.95, ease(lt / 0.6));
      N.drawPhoneHeld(ctx, 540, 1130 + (1 - ease(lt / 0.5)) * 300, s, (c, w, h) => N.lockScreen(c, w, h, lt, { notif: clamp((T - 5.15) / 0.35, 0, 1), notifTitle: 'Motion detected', notifBody: 'Kids Room · just now' }), lt);
      ctx.restore(); N.vignette(ctx, 0.5);
  } },
  // 3) room: you live alone, slow push toward the door
  { t0: 7.6, t1: 16.85, draw(ctx, lt, T, d) {
      ctx.save(); sway(ctx, T, 0.8); zoomAt(ctx, 1.0 + 0.35 * ease(lt / d), 805, 800);
      N.drawRoom(ctx, { T, phoneTaken: true, doorLight: 0.75 });
      ctx.restore();
      ctx.fillStyle = `rgba(0,0,0,${0.15 + 0.2 * ease(lt / d)})`; ctx.fillRect(0, 0, W, H); N.vignette(ctx, 0.7);
  } },
  // 4) open the app -> Kids Room cam
  { t0: 16.85, t1: 23.5, draw(ctx, lt, T) {
      N.drawRoom(ctx, { T, phoneTaken: true, doorLight: 0.75 }); ctx.fillStyle = 'rgba(5,8,18,0.6)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); sway(ctx, T);
      N.drawPhoneHeld(ctx, 540, 1130, 0.95, (c, w, h) => {
        if (T < 17.6) { N.lockScreen(c, w, h, lt, { notif: 1 }); c.fillStyle = `rgba(11,14,24,${ease((T - 17.2) / 0.4)})`; c.fillRect(0, 0, w, h); return; }
        N.appScreen(c, w, h, lt, { cam: 'Kids Room', label: 'CAM 04 · KIDS ROOM', sec0: 31, time: '3:13', content: kids({ rock: 0 }) });
        if (T > 19.4 && T < 21.5) { c.save(); c.globalAlpha = Math.min(1, (T - 19.4) * 4, (21.5 - T) * 4); N.rr(c, 60, h - 520, w - 120, 120, 26); N.fill(c, 'rgba(229,35,43,0.92)'); c.fillStyle = '#fff'; c.font = '800 40px Inter'; c.fillText('New camera added: CAM 04', 100, h - 446); c.restore(); }
      }, lt);
      ctx.restore(); N.vignette(ctx, 0.5);
  } },
  // 5) cam fills the screen: empty room, rocking chair
  { t0: 23.5, t1: 29.4, draw(ctx, lt, T, d) {
      ctx.save(); sway(ctx, T, 0.5);
      const z = 1 + 0.25 * ease((T - 26.2) / 3);
      N.camFeed(ctx, 0, 0, W, H, lt, 'CAM 04 · KIDS ROOM', `03:13:${String(Math.floor(T - 23.5) + 38).padStart(2, '0')} AM`, (c, w, h, l) => {
        c.save(); c.translate(0, 420); N.kidsRoom(c, w, h * 0.55, l, { rock: T < 26.3 ? 0 : clamp((T - 26.3) / 1.2, 0, 1), zoom: z, panX: -120 * ease((T - 26.2) / 3) }); c.restore(); });
      ctx.restore(); N.vignette(ctx, 0.5);
  } },
  // 6) zoom on the crayon drawing
  { t0: 29.4, t1: 38.2, draw(ctx, lt, T, d) {
      const z = lerp(1.2, 3.6, ease((T - 29.6) / 2.2)) + 0.6 * ease((T - 35.8) / 2.4);
      N.camFeed(ctx, 0, 0, W, H, lt, 'CAM 04 · KIDS ROOM', `03:13:${String(Math.floor(T - 29.4) + 44).padStart(2, '0')} AM`, (c, w, h, l) => {
        c.save(); c.translate(0, 420); const hh = h * 0.55;
        c.translate(w / 2, 330 * 0.55 + 20); c.scale(z, z); c.translate(-w / 2, -(330 * 0.55 + 20));
        N.kidsRoom(c, w, hh, l, { rock: 1 }); c.restore();
      });
      N.vignette(ctx, 0.55);
  } },
  // 7) look up: the door, light flickers, feet shadow
  { t0: 38.2, t1: 45.25, draw(ctx, lt, T, d) {
      ctx.save(); sway(ctx, T, 1.2); shake(ctx, T, 43.2, 0.6, 14);
      zoomAt(ctx, lerp(1.3, 1.55, ease(lt / d)), 805, 1150);
      N.drawRoom(ctx, { T, phoneTaken: true, doorLight: flick(T), feet: T > 43.15 });
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H); N.vignette(ctx, 0.75);
  } },
  // 8) phone buzzes, NOVA speaks
  { t0: 45.25, t1: 52.0, draw(ctx, lt, T) {
      N.drawRoom(ctx, { T, phoneTaken: true, doorLight: 1, feet: true, novaGlow: T > 46.6 ? 0.6 + 0.4 * Math.sin(T * 7) : 0.35 }); ctx.fillStyle = 'rgba(5,8,18,0.6)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); sway(ctx, T); shake(ctx, T, 45.75, 0.8, 16);
      N.drawPhoneHeld(ctx, 540, 1130, 0.95, (c, w, h) => N.appScreen(c, w, h, lt, { cam: 'Kids Room', label: 'CAM 04 · KIDS ROOM', sec0: 2, time: '3:14', content: kids({ rock: 1 }), toast: clamp((T - 46.6) / 0.4, 0, 1), toastText: T < 49.0 ? '...' : "“She says she's cold.\nShould I let her in?”" }), lt);
      ctx.restore(); N.vignette(ctx, 0.55);
  } },
  // 9) choice
  { t0: 52.0, t1: 99, draw(ctx, lt, T) {
      ctx.save(); sway(ctx, T, 0.6); zoomAt(ctx, 1.4, 805, 1150);
      N.drawRoom(ctx, { T, phoneTaken: true, doorLight: flick(T + 3), feet: true });
      ctx.restore();
      N.choiceScreen(ctx, T, { text: '“NOVA, lock\nevery door.”', t: 53.2 }, { text: '“NOVA...\nlet her in.”', t: 55.84 });
      if (T > 58.4) { ctx.save(); ctx.globalAlpha = ease((T - 58.4) / 0.4); ctx.textAlign = 'center'; ctx.font = 'italic 900 58px InterBI'; ctx.fillStyle = N.C.yellow; ctx.lineWidth = 10; ctx.strokeStyle = '#000';
        ctx.strokeText('COMMENT A OR B ↓', W / 2, 1360); ctx.fillText('COMMENT A OR B ↓', W / 2, 1360); ctx.restore(); }
  } },
];
window.EPISODE = {
  duration: 63.5,
  scenes,
  overlay(ctx, T) {
    if (T < 4.5) N.badge(ctx, 1, 'THE KIDS ROOM', T < 0.3 ? T / 0.3 : T > 4 ? (4.5 - T) / 0.5 : 1);
    if (T < 52.0) N.captions(ctx, words, T, 400);
    else if (T < 58.4) {} else N.captions(ctx, words, T, 1560);
    // fade from black at very start, flash cut on scene changes
    for (const c of [5.05, 16.85, 38.2, 45.25]) { const d = T - c; if (d >= 0 && d < 0.12) { ctx.fillStyle = `rgba(0,0,0,${1 - d / 0.12})`; ctx.fillRect(0, 0, W, H); } }
    if (T > 62.7) { ctx.fillStyle = `rgba(0,0,0,${clamp((T - 62.7) / 0.8, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  }
};
})();
