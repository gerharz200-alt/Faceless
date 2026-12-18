// Nova-style flat 2D horror animation engine (canvas 1080x1920).
// Episode files define window.EPISODE = {title, part, words:[[w,s,e]...], scenes:[{t0,t1,draw:(ctx,lt,T,dur)=>{}}], choice:{t0, a, b}}
const W = 1080, H = 1920;
const C = {
  wall: '#2b3553', wallDark: '#1c2338', line: '#0d1120', door: '#323d5e', doorDark: '#262f4a',
  blanket: '#1e2a4a', blanketHi: '#2c3c66', wood: '#3a3040', woodDark: '#2a2230', skin: '#e9c9a8',
  skinDark: '#c9a283', sleeve: '#2e4a52', red: '#ff2a2a', nv: '#5fae7a', nvDark: '#13261b', yellow: '#ffe066'
};
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const lerp = (a, b, x) => a + (b - a) * x;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function rnd(seed) { const x = Math.sin(seed * 12.9898) * 43758.5453; return x - Math.floor(x); }
function noise(t, s = 1) { return Math.sin(t * 1.3 + s) * 0.5 + Math.sin(t * 2.7 + s * 3) * 0.3 + Math.sin(t * 0.7 + s * 7) * 0.2; }

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function stroke(ctx, w = 6, c = C.line) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function fill(ctx, c) { ctx.fillStyle = c; ctx.fill(); }

// ---------- room ----------
function drawRoom(ctx, o = {}) {
  const T = o.T || 0;
  // wall
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#232c46'); g.addColorStop(1, '#2f3a5a');
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  // window with blinds (left)
  const wx = 110, wy = 260, ww = 380, wh = 470;
  rr(ctx, wx - 18, wy - 18, ww + 36, wh + 36, 6); fill(ctx, '#3a4566'); stroke(ctx, 6);
  g = ctx.createRadialGradient(wx + 250, wy + 130, 10, wx + 250, wy + 130, 300);
  g.addColorStop(0, '#8fa6d6'); g.addColorStop(0.25, '#4d5f8f'); g.addColorStop(1, '#1b2340');
  rr(ctx, wx, wy, ww, wh, 2); fill(ctx, g);
  // moon
  ctx.beginPath(); ctx.arc(wx + 250, wy + 130, 46, 0, 7); fill(ctx, '#dfe7ff');
  for (let i = 0; i < 14; i++) { // blinds
    const y = wy + 12 + i * 33;
    ctx.fillStyle = i % 2 ? 'rgba(20,26,48,0.85)' : 'rgba(25,32,58,0.9)';
    ctx.fillRect(wx, y, ww, 17);
  }
  ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + ww, wy); stroke(ctx, 4, '#151a2e');
  // shelf with books under window
  ctx.fillStyle = '#3a4566'; ctx.fillRect(wx - 10, wy + wh + 70, 300, 16);
  const bc = ['#9b3b3b', '#c9a23a', '#4f8a5b', '#3b5f9b', '#9b3b3b'];
  for (let i = 0; i < 5; i++) { rr(ctx, wx + 10 + i * 34, wy + wh + 70 - (70 + (i % 2) * 14), 28, 70 + (i % 2) * 14, 3); fill(ctx, bc[i]); stroke(ctx, 3); }
  // door (right)
  const dx = 640, dy = 360, dw = 330, dh = 880;
  rr(ctx, dx - 20, dy - 20, dw + 40, dh + 20, 4); fill(ctx, '#3b4769'); stroke(ctx, 6);
  rr(ctx, dx, dy, dw, dh, 2); fill(ctx, o.doorOpen ? '#05070d' : C.door); stroke(ctx, 6);
  if (!o.doorOpen) {
    rr(ctx, dx + 40, dy + 50, dw - 80, 330, 4); stroke(ctx, 4, '#1f2740');
    rr(ctx, dx + 40, dy + 440, dw - 80, 360, 4); stroke(ctx, 4, '#1f2740');
    rr(ctx, dx + 20, dy + 470, 48, 16, 8); fill(ctx, '#c7ccd8'); stroke(ctx, 3);
  }
  // floor
  ctx.fillStyle = '#1d2337'; ctx.fillRect(-400, 1240, W + 800, 900);
  // light under door
  const fl = o.doorLight == null ? 1 : o.doorLight;
  g = ctx.createLinearGradient(0, dy + dh - 4, 0, dy + dh + 120);
  g.addColorStop(0, `rgba(255,214,140,${0.9 * fl})`); g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(dx, dy + dh); ctx.lineTo(dx + dw, dy + dh); ctx.lineTo(dx + dw + 80, dy + dh + 120); ctx.lineTo(dx - 80, dy + dh + 120); ctx.fill();
  ctx.fillStyle = `rgba(255,220,150,${fl})`; ctx.fillRect(dx, dy + dh - 6, dw, 6);
  if (o.feet) { // shadow of two feet blocking the light
    ctx.fillStyle = '#0b0e18';
    ctx.fillRect(dx + 80, dy + dh - 8, 70, 10); ctx.fillRect(dx + 180, dy + dh - 8, 70, 10);
    ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(dx + 95, dy + dh); ctx.lineTo(dx + 145, dy + dh); ctx.lineTo(dx + 165, dy + dh + 110); ctx.lineTo(dx + 60, dy + dh + 110); ctx.fill();
    ctx.beginPath(); ctx.moveTo(dx + 185, dy + dh); ctx.lineTo(dx + 235, dy + dh); ctx.lineTo(dx + 275, dy + dh + 110); ctx.lineTo(dx + 175, dy + dh + 110); ctx.fill(); ctx.globalAlpha = 1;
  }
  // nightstand (left bottom)
  const nx = 20, ny = 1190;
  rr(ctx, nx, ny, 430, 330, 8); fill(ctx, C.wood); stroke(ctx, 6);
  rr(ctx, nx + 30, ny + 60, 370, 110, 6); fill(ctx, C.woodDark); stroke(ctx, 4);
  rr(ctx, nx + 180, ny + 108, 70, 14, 7); fill(ctx, '#c7ccd8');
  ctx.fillStyle = '#4a3f52'; ctx.fillRect(nx - 10, ny - 22, 450, 26); ctx.beginPath(); ctx.rect(nx - 10, ny - 22, 450, 26); stroke(ctx, 5);
  // clock
  rr(ctx, nx + 10, ny - 120, 170, 98, 10); fill(ctx, '#151515'); stroke(ctx, 5);
  ctx.font = '800 62px Inter'; ctx.fillStyle = C.red; ctx.shadowColor = C.red; ctx.shadowBlur = 18;
  ctx.fillText(o.clock || '3:12', nx + 28, ny - 46); ctx.shadowBlur = 0;
  // jar/speaker (NOVA device) with glowing ring
  rr(ctx, nx + 230, ny - 190, 110, 168, 16); fill(ctx, '#3c4762'); stroke(ctx, 5);
  ctx.beginPath(); ctx.ellipse(nx + 285, ny - 188, 55, 14, 0, 0, 7);
  const ring = o.novaGlow || 0.35; ctx.strokeStyle = `rgba(120,200,255,${ring})`; ctx.lineWidth = 8; ctx.shadowColor = '#78c8ff'; ctx.shadowBlur = 30 * ring; ctx.stroke(); ctx.shadowBlur = 0;
  // phone on nightstand
  if (!o.phoneTaken) {
    ctx.save(); ctx.translate(nx + 330, ny - 34); ctx.transform(1, 0, -0.5, 0.35, 0, 0);
    rr(ctx, -60, -60, 120, 120, 14); fill(ctx, '#0d0f16'); stroke(ctx, 4);
    if (o.phoneLit) { rr(ctx, -52, -52, 104, 104, 10); ctx.fillStyle = `rgba(190,225,255,${0.55 + 0.45 * o.phoneLit})`; ctx.shadowColor = '#bfe2ff'; ctx.shadowBlur = 60 * o.phoneLit; ctx.fill(); ctx.shadowBlur = 0; }
    ctx.restore();
  }
  // blanket foreground
  ctx.save(); ctx.translate(0, o.blanketY || 0);
  ctx.beginPath(); ctx.moveTo(-400, 1560);
  for (let x = -400; x <= W + 400; x += 40) ctx.lineTo(x, 1520 + Math.sin(x / 140 + T * 0.6) * 40 + Math.sin(x / 57) * 14);
  ctx.lineTo(W + 400, H + 400); ctx.lineTo(-400, H + 400); ctx.closePath();
  g = ctx.createLinearGradient(0, 1480, 0, H); g.addColorStop(0, C.blanketHi); g.addColorStop(1, '#141c33');
  fill(ctx, g); stroke(ctx, 6);
  ctx.restore();
}

// ---------- hands / phone ----------
function drawArmReach(ctx, x0, y0, x1, y1, open = 1) {
  // sleeve from bottom (x0,y0) to wrist (x1,y1), simple hand at wrist
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save();
  ctx.beginPath(); const nx = -Math.sin(a) * 55, ny = Math.cos(a) * 55;
  ctx.moveTo(x0 + nx * 1.2, y0 + ny * 1.2); ctx.lineTo(x1 + nx, y1 + ny); ctx.lineTo(x1 - nx, y1 - ny); ctx.lineTo(x0 - nx * 1.2, y0 - ny * 1.2); ctx.closePath();
  fill(ctx, C.sleeve); stroke(ctx, 6);
  ctx.translate(x1, y1); ctx.rotate(a + Math.PI / 2);
  drawHand(ctx, open);
  ctx.restore();
}
function drawHand(ctx, open = 1) {
  // palm pointing "up" (negative y) in local coords
  ctx.beginPath(); ctx.roundRect(-60, -110, 120, 120, 40); fill(ctx, C.skin); stroke(ctx, 5);
  for (let i = 0; i < 4; i++) {
    const fx = -48 + i * 32, len = (70 + (i === 1 || i === 2 ? 18 : 0)) * (0.55 + 0.45 * open);
    ctx.beginPath(); ctx.roundRect(fx - 14, -110 - len, 28, len + 20, 14); fill(ctx, C.skin); stroke(ctx, 4);
  }
  ctx.beginPath(); ctx.roundRect(52, -80, 26, 70, 13); fill(ctx, C.skin); stroke(ctx, 4);
}
function drawPhoneHeld(ctx, cx, cy, s, screenFn, lt) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const pw = 760, ph = 1500;
  // phone body
  rr(ctx, -pw / 2, -ph / 2, pw, ph, 90); fill(ctx, '#0c0e14'); stroke(ctx, 8, '#000');
  rr(ctx, -pw / 2 + 18, -ph / 2 + 18, pw - 36, ph - 36, 74); ctx.save(); ctx.clip();
  ctx.translate(-pw / 2 + 18, -ph / 2 + 18);
  screenFn(ctx, pw - 36, ph - 36, lt);
  ctx.restore();
  rr(ctx, -110, -ph / 2 + 40, 220, 50, 25); fill(ctx, '#000');
  // hands holding bottom corners
  for (const sgn of [-1, 1]) {
    ctx.save(); ctx.translate(sgn * (pw / 2), ph / 2 - 180);
    ctx.beginPath(); ctx.ellipse(sgn * 60, 260, 190, 330, sgn * -0.25, 0, 7); fill(ctx, C.skin); stroke(ctx, 6);
    ctx.beginPath(); ctx.ellipse(sgn * 120, 330, 120, 260, sgn * -0.25, 0, 7); fill(ctx, C.skinDark);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.roundRect(sgn > 0 ? 0 : -56, -40 - i * 95, 56, 80, 28); fill(ctx, C.skin); stroke(ctx, 5); }
    ctx.save(); ctx.translate(sgn * -90, 40); ctx.rotate(sgn * -0.55);
    ctx.beginPath(); ctx.roundRect(-36, -150, 72, 230, 36); fill(ctx, C.skin); stroke(ctx, 6);
    ctx.beginPath(); ctx.ellipse(0, -105, 22, 30, 0, 0, 7); fill(ctx, '#f1d9c0');
    ctx.restore(); ctx.restore();
  }
  ctx.restore();
}

// ---------- phone screens ----------
function statusBar(ctx, w, time = '3:12') {
  ctx.fillStyle = '#fff'; ctx.font = '600 38px Inter'; ctx.fillText(time, 70, 92);
  for (let i = 0; i < 4; i++) ctx.fillRect(w - 230 + i * 14, 84 - i * 8, 9, 8 + i * 8);
  rr(ctx, w - 160, 62, 70, 32, 9); stroke(ctx, 3, '#fff'); ctx.fillStyle = '#fff'; ctx.fillRect(w - 154, 68, 46, 20);
}
function lockScreen(ctx, w, h, lt, o = {}) {
  let g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b2140'); g.addColorStop(1, '#0d1022');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  statusBar(ctx, w, o.time);
  ctx.fillStyle = '#cfd6ee'; ctx.font = '600 40px Inter'; ctx.textAlign = 'center';
  ctx.fillText(o.date || 'Sunday, December 13', w / 2, 300);
  ctx.fillStyle = '#fff'; ctx.font = '800 220px Inter'; ctx.fillText(o.time || '3:12', w / 2, 520); ctx.textAlign = 'left';
  if (o.notif != null) {
    const k = ease(o.notif); ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * -60);
    rr(ctx, 40, 620, w - 80, 230, 40); fill(ctx, 'rgba(40,48,80,0.92)');
    novaLogo(ctx, 120, 700, 34);
    ctx.fillStyle = '#fff'; ctx.font = '800 40px Inter'; ctx.fillText('NOVA', 180, 714);
    ctx.fillStyle = '#9aa3c4'; ctx.font = '500 32px Inter'; ctx.fillText('now', w - 160, 714);
    ctx.fillStyle = '#fff'; ctx.font = '700 44px Inter'; ctx.fillText(o.notifTitle || 'Motion detected', 80, 790);
    ctx.fillStyle = '#c9cfe6'; ctx.font = '500 38px Inter'; ctx.fillText(o.notifBody || 'Kids Room · just now', 80, 830 + 10);
    ctx.restore();
  }
}
function novaLogo(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.lineWidth = r * 0.28; ctx.strokeStyle = '#7fd0ff'; ctx.stroke(); }
function appHeader(ctx, w, cam, live = true, time) {
  ctx.fillStyle = '#0e1220'; ctx.fillRect(0, 0, w, 330);
  statusBar(ctx, w, time);
  novaLogo(ctx, 110, 220, 40);
  ctx.fillStyle = '#fff'; ctx.font = '800 62px Inter'; ctx.fillText('NOVA', 175, 215);
  ctx.fillStyle = '#aab2cc'; ctx.font = '500 38px Inter'; ctx.fillText('Home · ' + cam, 175, 265);
  if (live) { rr(ctx, w - 210, 230, 150, 56, 12); fill(ctx, '#d42a2a'); ctx.fillStyle = '#fff'; ctx.font = '800 36px Inter'; ctx.fillText('LIVE', w - 178, 272); }
}
function camFeed(ctx, x, y, w, h, lt, label, stamp, contentFn) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y);
  let g = ctx.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.45, h * 0.8);
  g.addColorStop(0, '#3d6b4c'); g.addColorStop(1, '#0f1f15'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  if (contentFn) contentFn(ctx, w, h, lt);
  // tint + scanlines + vignette
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#7fd69a'; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let yy = 0; yy < h; yy += 6) ctx.fillRect(0, yy, w, 2);
  g = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // overlay
  ctx.strokeStyle = 'rgba(220,255,230,0.85)'; ctx.lineWidth = 4;
  for (const [cx, cy, sx, sy] of [[30, 30, 1, 1], [w - 30, 30, -1, 1], [30, h - 30, 1, -1], [w - 30, h - 30, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx, cy + sy * 60); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * 60, cy); ctx.stroke(); }
  ctx.fillStyle = 'rgba(230,255,235,0.95)'; ctx.font = '600 36px monospace'; ctx.fillText(label, 50, 90); ctx.fillText(stamp, 50, 136);
  if (Math.floor(lt * 1.5) % 2 === 0) { ctx.beginPath(); ctx.arc(w - 150, 78, 13, 0, 7); fill(ctx, '#ff3030'); }
  ctx.fillStyle = 'rgba(230,255,235,0.95)'; ctx.fillText('REC', w - 128, 92);
  ctx.restore();
}
function appScreen(ctx, w, h, lt, o) {
  ctx.fillStyle = '#0b0e18'; ctx.fillRect(0, 0, w, h);
  appHeader(ctx, w, o.cam, true, o.time);
  const s = Math.floor(lt) + (o.sec0 || 14);
  const stamp = `03:12:${String(s % 60).padStart(2, '0')} AM`;
  camFeed(ctx, 0, 330, w, h - 560, lt, o.label, stamp, o.content);
  // bottom controls
  ctx.fillStyle = '#0e1220'; ctx.fillRect(0, h - 230, w, 230);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(w / 2 + (i - 1) * 220, h - 120, 52, 0, 7); fill(ctx, '#1d2438'); }
  if (o.toast != null) {
    const k = ease(o.toast); ctx.save(); ctx.globalAlpha = k;
    rr(ctx, 40, h - 520, w - 80, 250, 36); fill(ctx, 'rgba(20,26,44,0.95)'); stroke(ctx, 3, '#7fd0ff');
    novaLogo(ctx, 110, h - 440, 30);
    ctx.fillStyle = '#7fd0ff'; ctx.font = '800 38px Inter'; ctx.fillText('NOVA', 160, h - 427);
    ctx.fillStyle = '#fff'; ctx.font = 'italic 900 50px InterBI';
    const lines = o.toastText.split('\n'); lines.forEach((l, i) => ctx.fillText(l, 80, h - 365 + i * 62));
    ctx.restore();
  }
}

// ---------- cam contents ----------
function kidsRoom(ctx, w, h, lt, o = {}) {
  ctx.save();
  const k = o.zoom || 1; ctx.translate(w / 2, h / 2); ctx.scale(k, k); ctx.translate(-w / 2 + (o.panX || 0), -h / 2 + (o.panY || 0));
  // back wall & floor perspective
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(140, 120, w - 280, h * 0.55);
  ctx.strokeStyle = 'rgba(200,255,210,0.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(140, 120); ctx.moveTo(w, 0); ctx.lineTo(w - 140, 120);
  ctx.moveTo(0, h); ctx.lineTo(140, 120 + h * 0.55); ctx.moveTo(w, h); ctx.lineTo(w - 140, 120 + h * 0.55); ctx.stroke();
  // drawing on wall
  if (!o.noDrawing) {
  ctx.save(); ctx.translate(w * 0.5, 330); ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(230,255,235,0.8)'; ctx.fillRect(-90, -70, 180, 140);
  miniDrawing(ctx, -90, -70, 180, 140, 0.9);
  ctx.restore();
  } else { ctx.strokeStyle = 'rgba(200,255,210,0.25)'; ctx.lineWidth = 3; ctx.strokeRect(w * 0.5 - 90, 260, 180, 140); }
  // small bed (left)
  ctx.fillStyle = 'rgba(10,30,18,0.8)'; ctx.strokeStyle = 'rgba(200,255,210,0.6)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(170, 560, 300, 120, 10); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(170, 480, 30, 220, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(200, 540, 90, 40, 14); ctx.fillStyle = 'rgba(200,255,210,0.35)'; ctx.fill();
  // rocking chair (right), rocking
  const ang = Math.sin(lt * 1.6) * 0.16 * (o.rock == null ? 1 : o.rock);
  ctx.save(); ctx.translate(w - 260, 690); ctx.rotate(ang);
  ctx.strokeStyle = 'rgba(210,255,220,0.85)'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(0, 30, 110, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-70, 10); ctx.lineTo(-60, -80); ctx.lineTo(70, -80); ctx.lineTo(70, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-60, -80); ctx.lineTo(-80, -260); ctx.moveTo(-60, -260 + 10); ctx.lineTo(50, -230); ctx.lineTo(70, -80); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-70 + i * 4, -120 - i * 40); ctx.lineTo(60, -110 - i * 40); ctx.stroke(); }
  ctx.restore();
  // toy on floor
  ctx.fillStyle = 'rgba(200,255,210,0.5)'; ctx.beginPath(); ctx.arc(w * 0.5, 820, 28, 0, 7); ctx.fill();
  ctx.restore();
}
function miniDrawing(ctx, x, y, w, h, a = 1) {
  // crayon drawing: bed with person, door with tall figure
  ctx.save(); ctx.translate(x, y); ctx.scale(w / 180, h / 140); ctx.globalAlpha = a;
  ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.strokeStyle = '#3a6fd8'; ctx.beginPath(); ctx.rect(20, 80, 80, 30); ctx.stroke(); // bed
  ctx.strokeStyle = '#d83a3a'; ctx.beginPath(); ctx.arc(35, 75, 9, 0, 7); ctx.stroke(); // head
  ctx.beginPath(); ctx.moveTo(45, 80); ctx.lineTo(95, 78); ctx.stroke();
  ctx.strokeStyle = '#7a4a1a'; ctx.beginPath(); ctx.rect(125, 30, 40, 85); ctx.stroke(); // door
  ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(145, 45, 8, 0, 7); ctx.moveTo(145, 53); ctx.lineTo(145, 95); ctx.moveTo(145, 95); ctx.lineTo(137, 112); ctx.moveTo(145, 95); ctx.lineTo(153, 112); ctx.moveTo(130, 65); ctx.lineTo(160, 65); ctx.stroke();
  ctx.fillStyle = '#111'; ctx.fillRect(141, 42, 3, 3); ctx.fillRect(147, 42, 3, 3);
  ctx.restore();
}


// ---------- characters ----------
function girl(ctx, x, y, s, lt, o = {}) { // feet at (x,y), height ~ 520*s
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sway = Math.sin(lt * 0.9) * 0.02; ctx.rotate(sway);
  const body = o.body || '#cfd8d4', hair = o.hair || '#07090c';
  // legs
  ctx.fillStyle = o.skin || '#b9c4bf'; ctx.fillRect(-34, -110, 24, 110); ctx.fillRect(10, -110, 24, 110);
  // dress
  ctx.beginPath(); ctx.moveTo(-50, -330); ctx.lineTo(50, -330); ctx.lineTo(95, -100); ctx.lineTo(-95, -100); ctx.closePath(); fill(ctx, body); stroke(ctx, 6);
  // arms
  ctx.fillStyle = o.skin || '#b9c4bf';
  ctx.save(); ctx.translate(-52, -320); ctx.rotate(0.12 + (o.reach || 0) * -0.9); rr(ctx, -14, 0, 28, 190, 14); fill(ctx, o.skin || '#b9c4bf'); stroke(ctx, 5); ctx.restore();
  ctx.save(); ctx.translate(52, -320); ctx.rotate(-0.12); rr(ctx, -14, 0, 28, 190, 14); fill(ctx, o.skin || '#b9c4bf'); stroke(ctx, 5); ctx.restore();
  // head + long wet hair covering face
  ctx.beginPath(); ctx.arc(0, -390, 62, 0, 7); fill(ctx, o.skin || '#b9c4bf'); stroke(ctx, 6);
  ctx.beginPath(); ctx.moveTo(-68, -400); ctx.quadraticCurveTo(0, -500, 68, -400); ctx.lineTo(78, -200); ctx.lineTo(40, -215); ctx.lineTo(22, -180); ctx.lineTo(0, -205); ctx.lineTo(-24, -178); ctx.lineTo(-44, -212); ctx.lineTo(-80, -200); ctx.closePath(); fill(ctx, hair);
  // one eye visible through the hair
  if (o.eye !== false) { ctx.beginPath(); ctx.arc(18, -385, 9, 0, 7); fill(ctx, '#f4fff6'); ctx.beginPath(); ctx.arc(18, -385, 3.5, 0, 7); fill(ctx, '#000'); }
  // drips
  for (let i = 0; i < 6; i++) { const ph = (lt * 0.9 + i * 0.37) % 1; const dx = -70 + i * 28; ctx.beginPath(); ctx.ellipse(dx, -190 + ph * 200, 5, 9, 0, 0, 7); ctx.fillStyle = `rgba(200,230,255,${0.8 * (1 - ph)})`; ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, 6, 120, 18, 0, 0, 7); ctx.fillStyle = 'rgba(160,200,230,0.35)'; ctx.fill(); // puddle
  ctx.restore();
}
function bedroomCam(ctx, w, h, lt, o = {}) { // high corner view of your bedroom
  ctx.save();
  const k = o.zoom || 1; ctx.translate(o.fx || w / 2, o.fy || h / 2); ctx.scale(k, k); ctx.translate(-(o.fx || w / 2), -(o.fy || h / 2));
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, w, h * 0.28); // back wall
  ctx.strokeStyle = 'rgba(200,255,210,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, h * 0.28); ctx.lineTo(w, h * 0.28); ctx.stroke();
  // door (open, dark) on back wall
  ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(w * 0.68, h * 0.05, w * 0.18, h * 0.23); ctx.strokeRect(w * 0.68, h * 0.05, w * 0.18, h * 0.23);
  // nightstand
  ctx.fillStyle = 'rgba(10,30,18,0.8)'; ctx.strokeStyle = 'rgba(200,255,210,0.6)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(w * 0.06, h * 0.3, w * 0.16, h * 0.1, 6); ctx.fill(); ctx.stroke();
  // bed
  const bx = w * 0.24, by = h * 0.3, bw = w * 0.42, bh = h * 0.5;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(bx + 30, by + 24, bw - 60, 90, 30); ctx.fillStyle = 'rgba(200,255,210,0.35)'; ctx.fill(); // pillow
  // you: head + blanket bump
  ctx.beginPath(); ctx.arc(bx + bw / 2, by + 90, 48, 0, 7); ctx.fillStyle = 'rgba(190,240,200,0.65)'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(bx + 20, by + 150, bw - 40, bh - 170, 30); ctx.fillStyle = 'rgba(120,180,140,0.55)'; ctx.fill(); ctx.stroke();
  // phone glow in your hands
  const g = ctx.createRadialGradient(bx + bw / 2, by + 190, 4, bx + bw / 2, by + 190, 90); g.addColorStop(0, 'rgba(240,255,245,0.95)'); g.addColorStop(1, 'rgba(240,255,245,0)');
  ctx.fillStyle = g; ctx.fillRect(bx + bw / 2 - 100, by + 90, 200, 200);
  // girl
  if (o.girl) girl(ctx, o.gx || w * 0.82, o.gy || h * 0.72, o.gs || 0.55, lt, { body: '#d6ffe0', skin: '#a9d8b4', reach: o.reach || 0 });
  if (o.hand) { // her hand on the blanket
    ctx.save(); ctx.translate(bx + bw - 30, by + bh * 0.6); ctx.rotate(-1.4);
    ctx.fillStyle = '#a9d8b4'; rr(ctx, -12, 0, 24, 140 * o.hand, 12); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}


// ---------- hallway (POV down a corridor to the front door) ----------
function drawHallway(ctx, o = {}) {
  const T = o.T || 0, lit = o.lit || 0, run = o.run || 0; // run: forward progress offset for footprints/doors
  const vx = W / 2, vy = 820, fw = 300, fh = 520; // far wall (front door wall) rect centered at vanishing point
  const fx0 = vx - fw / 2, fy0 = vy - fh / 2, fx1 = vx + fw / 2, fy1 = vy + fh / 2;
  const dark = (c1, c2) => lit > 0.5 ? c2 : c1;
  // ceiling, floor, walls
  ctx.fillStyle = dark('#141a2c', '#c9c1ae'); ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(W + 200, -200); ctx.lineTo(fx1, fy0); ctx.lineTo(fx0, fy0); ctx.fill();
  ctx.fillStyle = dark('#10141f', '#6b5a48'); ctx.beginPath(); ctx.moveTo(-200, H + 200); ctx.lineTo(W + 200, H + 200); ctx.lineTo(fx1, fy1); ctx.lineTo(fx0, fy1); ctx.fill();
  ctx.fillStyle = dark('#1c2337', '#d8cfb8'); ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(fx0, fy0); ctx.lineTo(fx0, fy1); ctx.lineTo(-200, H + 200); ctx.fill();
  ctx.fillStyle = dark('#192033', '#cfc6ae'); ctx.beginPath(); ctx.moveTo(W + 200, -200); ctx.lineTo(fx1, fy0); ctx.lineTo(fx1, fy1); ctx.lineTo(W + 200, H + 200); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.line;
  ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(fx0, fy0); ctx.moveTo(W + 200, -200); ctx.lineTo(fx1, fy0); ctx.moveTo(-200, H + 200); ctx.lineTo(fx0, fy1); ctx.moveTo(W + 200, H + 200); ctx.lineTo(fx1, fy1); ctx.stroke();
  // far wall + front door
  rr(ctx, fx0, fy0, fw, fh, 0); fill(ctx, dark('#222a40', '#e3dcc8')); stroke(ctx, 5);
  rr(ctx, vx - 80, fy1 - 330, 160, 330, 3); fill(ctx, dark('#3a2c2a', '#7a4a2a')); stroke(ctx, 5);
  ctx.beginPath(); ctx.arc(vx + 52, fy1 - 165, 9, 0, 7); fill(ctx, '#d8c27a');
  rr(ctx, vx - 40, fy1 - 300, 80, 60, 4); fill(ctx, dark('#5a6a90', '#a8c4e8')); stroke(ctx, 3); // small window
  if (o.lockRed) { ctx.beginPath(); ctx.arc(vx + 52, fy1 - 195, 9, 0, 7); ctx.fillStyle = '#ff2a2a'; ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 25; ctx.fill(); ctx.shadowBlur = 0; }
  // side doors along walls (perspective)
  for (let i = 0; i < 3; i++) {
    const z = ((i / 3 + run) % 1); const k = 1 - z; // 0 far .. 1 near
    const x = lerp(fx0, -60, k * k), top = lerp(fy0 + 40, -150, k * k), bot = lerp(fy1, H + 100, k * k), wd = lerp(10, 220, k * k);
    ctx.fillStyle = dark('#2a3048', '#a08870'); ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + wd, top + (vy - top) * 0.12); ctx.lineTo(x + wd, bot - (bot - vy) * 0.12); ctx.lineTo(x, bot); ctx.fill(); ctx.stroke();
    const x2 = W - x;
    ctx.beginPath(); ctx.moveTo(x2, top); ctx.lineTo(x2 - wd, top + (vy - top) * 0.12); ctx.lineTo(x2 - wd, bot - (bot - vy) * 0.12); ctx.lineTo(x2, bot); ctx.fill(); ctx.stroke();
  }
  // ceiling lamps
  for (let i = 0; i < 3; i++) { const k = 1 - ((i / 3 + run) % 1); const y = lerp(fy0 + 10, -40, k * k), r = lerp(6, 70, k * k);
    ctx.beginPath(); ctx.ellipse(vx, y, r * 1.6, r * 0.5, 0, 0, 7); ctx.fillStyle = lit > 0.5 ? '#fff6d8' : '#2b3350'; if (lit > 0.5) { ctx.shadowColor = '#fff2c0'; ctx.shadowBlur = 60; } ctx.fill(); ctx.shadowBlur = 0; }
  // wet tiny footprints leading to the door
  if (o.prints !== false) for (let i = 0; i < 9; i++) { const k = 1 - ((i / 9 + run) % 1); const y = lerp(fy1 + 10, H + 60, k * k), sc = lerp(0.15, 1.5, k * k), x = vx + (i % 2 ? 1 : -1) * 40 * sc;
    ctx.beginPath(); ctx.ellipse(x, y, 16 * sc, 30 * sc, 0, 0, 7); ctx.fillStyle = lit > 0.5 ? 'rgba(60,80,110,0.55)' : 'rgba(150,190,230,0.35)'; ctx.fill(); }
  if (lit < 0.5) { ctx.fillStyle = 'rgba(0,0,8,0.35)'; ctx.fillRect(-200, -200, W + 400, H + 400); }
}
function hook(ctx, text, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
  const lines = text.split('\n'); ctx.font = 'italic 900 88px InterBI';
  const mw = Math.max(...lines.map(l => ctx.measureText(l).width)); const fs = mw > 960 ? Math.floor(88 * 960 / mw) : 88; ctx.font = `italic 900 ${fs}px InterBI`;
  lines.forEach((l, i) => { const y = 860 + i * 104; ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.strokeText(l, W / 2, y); ctx.fillStyle = i === lines.length - 1 ? C.yellow : '#fff'; ctx.fillText(l, W / 2, y); });
  ctx.restore();
}


// ---------- outside: snowy yard, house facade ----------
function snow(ctx, T, n = 120, k = 1) {
  ctx.fillStyle = 'rgba(235,240,255,0.85)';
  for (let i = 0; i < n; i++) { const x = (rnd(i) * W + Math.sin(T * 0.7 + i) * 30) % W, y = ((rnd(i + 99) * H + T * (120 + rnd(i + 7) * 160) * k) % (H + 40)) - 20, r = 2 + rnd(i + 3) * 5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
}
function drawHouse(ctx, o = {}) {
  const T = o.T || 0, lit = o.lit || 0;
  let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1024'); g.addColorStop(1, '#1b2442'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.beginPath(); ctx.arc(860, 230, 60, 0, 7); fill(ctx, '#e6ecff'); // moon
  // trees silhouettes
  ctx.fillStyle = '#070b18'; for (let i = 0; i < 6; i++) { const x = -60 + i * 230; ctx.beginPath(); ctx.moveTo(x, 1180); ctx.lineTo(x + 70, 760 + (i % 2) * 80); ctx.lineTo(x + 140, 1180); ctx.fill(); }
  // house
  const hx = 120, hy = 640, hw = 840, hh = 560;
  ctx.beginPath(); ctx.moveTo(hx - 50, hy); ctx.lineTo(hx + hw / 2, hy - 300); ctx.lineTo(hx + hw + 50, hy); ctx.closePath(); fill(ctx, '#1c2236'); stroke(ctx, 6);
  rr(ctx, hx, hy, hw, hh, 0); fill(ctx, '#2a3250'); stroke(ctx, 6);
  const wins = [[hx + 70, hy + 80], [hx + 330, hy + 80], [hx + 600, hy + 80], [hx + 70, hy + 320], [hx + 600, hy + 320], [hx + 360, hy - 170]];
  wins.forEach(([x, y], i) => {
    const on = lit > 0 && (o.litAt == null || T > o.litAt + i * 0.07);
    const ww = i === 5 ? 120 : 170, wh = i === 5 ? 110 : 170;
    rr(ctx, x, y, ww, wh, 4); fill(ctx, on ? '#ffd98a' : '#0d1224'); stroke(ctx, 5);
    if (on) { ctx.save(); ctx.shadowColor = '#ffcf70'; ctx.shadowBlur = 50; rr(ctx, x, y, ww, wh, 4); fill(ctx, 'rgba(255,217,138,0.6)'); ctx.restore(); }
    if (i === 4 && o.broken) { ctx.fillStyle = '#05070d'; ctx.beginPath(); ctx.moveTo(x + 20, y + 20); ctx.lineTo(x + 150, y + 30); ctx.lineTo(x + 140, y + 150); ctx.lineTo(x + 30, y + 140); ctx.fill(); }
    if (on && o.girls) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, ww, wh); ctx.clip(); ctx.fillStyle = '#0a0a10'; const cx = x + ww / 2, s = wh / 170;
      ctx.beginPath(); ctx.arc(cx, y + 70 * s, 30 * s, 0, 7); ctx.fill(); ctx.fillRect(cx - 34 * s, y + 70 * s, 68 * s, 110 * s); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(x + ww / 2, y); ctx.lineTo(x + ww / 2, y + wh); ctx.moveTo(x, y + wh / 2); ctx.lineTo(x + ww, y + wh / 2); stroke(ctx, 4);
  });
  rr(ctx, hx + 360, hy + 330, 130, 230, 3); fill(ctx, '#3a2c2a'); stroke(ctx, 5); // front door
  // snowy ground
  ctx.beginPath(); ctx.moveTo(-300, 1200); for (let x = -300; x <= W + 300; x += 60) ctx.lineTo(x, 1190 + Math.sin(x / 170) * 25); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); fill(ctx, '#c9d3ea'); stroke(ctx, 6);
  // footprints in snow toward camera
  ctx.fillStyle = 'rgba(80,95,130,0.5)'; for (let i = 0; i < 8; i++) { const k = i / 8, y = lerp(1240, 1900, k * k), sc = lerp(0.3, 1.6, k * k); ctx.beginPath(); ctx.ellipse(W / 2 + 60 + (i % 2 ? 30 : -30) * sc, y, 16 * sc, 28 * sc, 0, 0, 7); ctx.fill(); }
}
function carCam(ctx, w, h, lt, o = {}) { // dashcam looking back into the car
  ctx.save();
  ctx.strokeStyle = 'rgba(200,255,210,0.6)'; ctx.lineWidth = 6; ctx.fillStyle = 'rgba(8,24,14,0.85)';
  // roof line + rear window
  ctx.beginPath(); ctx.moveTo(0, h * 0.05); ctx.quadraticCurveTo(w / 2, -h * 0.05, w, h * 0.05); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(w * 0.2, h * 0.12, w * 0.6, h * 0.22, 30); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fill(); ctx.stroke();
  // rear bench
  ctx.beginPath(); ctx.roundRect(w * 0.08, h * 0.36, w * 0.84, h * 0.3, 40); ctx.fillStyle = 'rgba(20,50,30,0.9)'; ctx.fill(); ctx.stroke();
  if (o.girl) girl(ctx, w * 0.5, h * 0.78, o.gs || 0.75, lt, { body: '#d6ffe0', skin: '#a9d8b4' });
  // front seats (foreground)
  ctx.fillStyle = 'rgba(5,15,9,0.95)';
  ctx.beginPath(); ctx.roundRect(-40, h * 0.55, w * 0.36, h * 0.6, 50); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(w * 0.68, h * 0.55, w * 0.36, h * 0.6, 50); ctx.fill(); ctx.stroke();
  if (o.hand) { ctx.fillStyle = 'rgba(200,240,210,0.7)'; ctx.beginPath(); ctx.ellipse(w * 0.33, h * 0.24, 26, 34, 0.2, 0, 7); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.fillRect(w * 0.33 - 24 + i * 14, h * 0.24 - 70, 9, 40); } }
  ctx.restore();
}


// ---------- series 2: last train ----------
function conductor(ctx, x, y, s, lt, o = {}) { // feet at (x,y), ~ 900*s tall, faceless
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const st = Math.sin(lt * (o.walk || 0) * 9) * 0.25 * (o.walk ? 1 : 0);
  ctx.fillStyle = '#10131c';
  ctx.save(); ctx.translate(-40, -420); ctx.rotate(st); rr(ctx, -32, 0, 64, 420, 20); fill(ctx, '#151a28'); stroke(ctx, 6); ctx.restore();
  ctx.save(); ctx.translate(40, -420); ctx.rotate(-st); rr(ctx, -32, 0, 64, 420, 20); fill(ctx, '#151a28'); stroke(ctx, 6); ctx.restore();
  rr(ctx, -120, -800, 240, 420, 40); fill(ctx, '#1d2640'); stroke(ctx, 6); // coat
  ctx.fillStyle = '#c9a23a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, -740 + i * 90, 9, 0, 7); ctx.fill(); }
  for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * 120, -780); ctx.rotate(sg * (o.reach ? -1.2 : -0.12) * sg); rr(ctx, -28, 0, 56, 360, 26); fill(ctx, '#1d2640'); stroke(ctx, 6); ctx.beginPath(); ctx.arc(0, 375, 32, 0, 7); fill(ctx, '#d9d4cc'); stroke(ctx, 5); ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(0, -900, 80, 100, 0, 0, 7); fill(ctx, '#e8e2d8'); stroke(ctx, 6); // blank face
  rr(ctx, -100, -1030, 200, 70, 14); fill(ctx, '#1d2640'); stroke(ctx, 6); rr(ctx, -125, -970, 250, 22, 10); fill(ctx, '#151a28'); stroke(ctx, 5); // cap
  ctx.fillStyle = '#c9a23a'; ctx.fillRect(-20, -1015, 40, 26);
  ctx.restore();
}
function drawTrain(ctx, o = {}) {
  const T = o.T || 0, fl = o.light == null ? 1 : o.light, speed = o.speed || 1;
  const vx = W / 2, vy = 820, fw = 360, fh = 640, fx0 = vx - fw / 2, fy0 = vy - fh / 2, fx1 = vx + fw / 2, fy1 = vy + fh / 2;
  const L = (a, b) => fl > 0.5 ? b : a;
  ctx.fillStyle = L('#1a2030', '#566078'); ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(W + 200, -200); ctx.lineTo(fx1, fy0); ctx.lineTo(fx0, fy0); ctx.fill(); // ceiling
  ctx.fillStyle = L('#151a26', '#2a3142'); ctx.beginPath(); ctx.moveTo(-200, H + 200); ctx.lineTo(W + 200, H + 200); ctx.lineTo(fx1, fy1); ctx.lineTo(fx0, fy1); ctx.fill(); // floor
  for (const sd of [-1, 1]) { // side walls with windows
    const ox = sd < 0 ? -200 : W + 200, ix = sd < 0 ? fx0 : fx1;
    ctx.fillStyle = L('#202842', '#47536e'); ctx.beginPath(); ctx.moveTo(ox, -200); ctx.lineTo(ix, fy0); ctx.lineTo(ix, fy1); ctx.lineTo(ox, H + 200); ctx.fill();
    for (let i = 0; i < 3; i++) { const k0 = ((i / 3) + (T * 0.0)) , a = 1 - k0, b = a - 0.22; // windows along wall
      const P = (k, yy) => { const kk = k * k; return [lerp(ix, ox, kk), lerp(yy === 0 ? fy0 + 0.25 * fh : fy0 + 0.55 * fh, yy === 0 ? 120 : 900, kk)]; };
      const [x1, y1] = P(a, 0), [x2, y2] = P(a, 1), [x3, y3] = P(b, 1), [x4, y4] = P(b, 0);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4); ctx.closePath(); ctx.fillStyle = '#05070c'; ctx.fill(); ctx.save(); ctx.clip();
      for (let j = 0; j < 4; j++) { const ph = ((T * 1.6 * speed + j / 4 + i * 0.13) % 1); const lx = lerp(x4, x1, ph); ctx.fillStyle = 'rgba(255,210,140,0.85)'; ctx.fillRect(lx - 30 * speed, Math.min(y1, y4), 60 * speed, Math.abs(y2 - y1) + 200); }
      ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = C.line; ctx.stroke(); }
  }
  ctx.lineWidth = 6; ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(fx0, fy0); ctx.moveTo(W + 200, -200); ctx.lineTo(fx1, fy0); ctx.moveTo(-200, H + 200); ctx.lineTo(fx0, fy1); ctx.moveTo(W + 200, H + 200); ctx.lineTo(fx1, fy1); ctx.stroke();
  // seats along both sides (blue benches)
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const k = 1 - i / 3, kk = k * k; const x = sd < 0 ? lerp(fx0, -80, kk) : lerp(fx1, W + 80, kk), y = lerp(fy1 - 0.25 * fh, 1500, kk), w2 = lerp(30, 260, kk) * -sd, h2 = lerp(30, 220, kk);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w2, y + h2 * 0.2); ctx.lineTo(x + w2, y + h2); ctx.lineTo(x, y + h2 * 0.8); ctx.closePath(); fill(ctx, L('#1e3466', '#2c4c96')); stroke(ctx, 4); }
  // poles
  for (let i = 0; i < 2; i++) { const k = 0.35 + i * 0.4, kk = k * k; for (const sd of [-1, 1]) { const x = vx + sd * lerp(fw * 0.35, 380, kk); ctx.fillStyle = '#c7ccd8'; ctx.fillRect(x - lerp(3, 14, kk), lerp(fy0, -100, kk), lerp(6, 28, kk), lerp(fh, 2100, kk)); } }
  // end wall + connecting door with window
  rr(ctx, fx0, fy0, fw, fh, 0); fill(ctx, L('#252d48', '#3e4862')); stroke(ctx, 5);
  const dx0 = vx - 90, dy0 = fy0 + 120, dw = 180, dh = fh - 120;
  rr(ctx, dx0, dy0, dw, dh, 6); fill(ctx, L('#2e3756', '#5a6684')); stroke(ctx, 5);
  rr(ctx, dx0 + 25, dy0 + 30, dw - 50, 200, 6); fill(ctx, '#070a12'); stroke(ctx, 4);
  if (o.conductor) { ctx.save(); rr(ctx, dx0 + 25, dy0 + 30, dw - 50, 200, 6); ctx.clip(); { const sc = 0.17 * o.conductor; conductor(ctx, vx, dy0 + 130 + 900 * sc, sc, T, { walk: 1 }); } ctx.restore(); }
  if (o.handle) { ctx.save(); ctx.translate(dx0 + dw - 30, dy0 + 300); ctx.rotate(-0.5 * o.handle); rr(ctx, -6, -6, 40, 12, 6); fill(ctx, '#c7ccd8'); ctx.restore(); }
  // LED sign above door
  rr(ctx, vx - 150, fy0 + 30, 300, 70, 8); fill(ctx, '#05060a'); stroke(ctx, 4);
  ctx.fillStyle = '#ff7a1a'; ctx.font = '700 30px monospace'; ctx.textAlign = 'center'; ctx.fillText(o.sign || 'NEXT STOP: ---', vx, fy0 + 76); ctx.textAlign = 'left';
  // ceiling light strip
  ctx.fillStyle = fl > 0.5 ? 'rgba(255,255,240,0.95)' : 'rgba(60,70,90,0.9)'; ctx.beginPath(); ctx.moveTo(vx - 25, fy0); ctx.lineTo(vx + 25, fy0); ctx.lineTo(vx + 120, -200); ctx.lineTo(vx - 120, -200); ctx.fill();
  if (fl < 0.5) { ctx.fillStyle = 'rgba(0,0,10,0.45)'; ctx.fillRect(-200, -200, W + 400, H + 400); }
}
function messageScreen(ctx, w, h, lt, o = {}) {
  ctx.fillStyle = '#0b0d14'; ctx.fillRect(0, 0, w, h);
  statusBar(ctx, w, o.time || '2:47');
  ctx.fillStyle = '#151a28'; ctx.fillRect(0, 130, w, 170);
  ctx.beginPath(); ctx.arc(110, 215, 46, 0, 7); fill(ctx, '#3a3f52'); ctx.fillStyle = '#fff'; ctx.font = '800 44px Inter'; ctx.textAlign = 'center'; ctx.fillText('?', 110, 231); ctx.textAlign = 'left';
  ctx.fillStyle = '#fff'; ctx.font = '700 44px Inter'; ctx.fillText(o.from || 'Unknown', 180, 210); ctx.fillStyle = '#8a93ad'; ctx.font = '500 32px Inter'; ctx.fillText('No caller ID', 180, 255);
  (o.msgs || []).forEach((m, i) => { const k = ease(clamp((lt - m.t) / 0.25, 0, 1)); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k;
    ctx.font = 'italic 900 48px InterBI'; const lines = m.text.split('\n'); const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 70;
    const y = 400 + i * 220; rr(ctx, 50, y, bw, 60 + lines.length * 60, 36); fill(ctx, m.red ? '#b3141c' : '#2a3048');
    ctx.fillStyle = '#fff'; lines.forEach((l, j) => ctx.fillText(l, 85, y + 85 + j * 60)); ctx.restore(); });
}


function drawCabin(ctx, o = {}) { // train driver's cabin, looking forward into the tunnel
  const T = o.T || 0, sp = o.speed || 2;
  ctx.fillStyle = '#05060a'; ctx.fillRect(-200, -200, W + 400, H + 400);
  // tunnel through windscreen
  const vx = W / 2, vy = 620;
  ctx.save(); rr(ctx, 80, 220, W - 160, 760, 40); ctx.clip();
  ctx.fillStyle = '#0b0e16'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 10; i++) { const k = ((i / 10 + T * 0.35 * sp) % 1), kk = k * k * k; const r = lerp(20, 1400, kk);
    ctx.beginPath(); ctx.ellipse(vx, vy, r, r * 0.8, 0, 0, 7); ctx.strokeStyle = `rgba(90,100,130,${0.15 + 0.5 * kk})`; ctx.lineWidth = 2 + 30 * kk; ctx.stroke();
    ctx.fillStyle = `rgba(255,200,120,${0.8 * kk})`; ctx.beginPath(); ctx.arc(vx - r * 0.9, vy - r * 0.2, 4 + 26 * kk, 0, 7); ctx.fill(); }
  // rails
  ctx.strokeStyle = 'rgba(200,205,220,0.6)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(vx - 10, vy + 10); ctx.lineTo(vx - 420, 1000); ctx.moveTo(vx + 10, vy + 10); ctx.lineTo(vx + 420, 1000); ctx.stroke();
  const hl = ctx.createRadialGradient(vx, vy + 60, 10, vx, vy + 60, 500); hl.addColorStop(0, 'rgba(255,250,220,0.35)'); hl.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = hl; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  rr(ctx, 80, 220, W - 160, 760, 40); stroke(ctx, 14, '#1c2236');
  // dashboard
  ctx.beginPath(); ctx.moveTo(-200, 1000); ctx.lineTo(W + 200, 1000); ctx.lineTo(W + 200, H + 200); ctx.lineTo(-200, H + 200); ctx.closePath(); fill(ctx, '#232a40'); stroke(ctx, 6);
  rr(ctx, 60, 1040, W - 120, 300, 24); fill(ctx, '#161b2b'); stroke(ctx, 5);
  for (let i = 0; i < 3; i++) { const cx = 220 + i * 320; ctx.beginPath(); ctx.arc(cx, 1190, 95, 0, 7); fill(ctx, '#0b0e16'); stroke(ctx, 5);
    const a = -2.4 + (i === 0 ? clamp(sp / 4, 0, 1) * 3.6 + Math.sin(T * 13) * 0.05 : 1.2 + i * 0.6); ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx, 1190); ctx.lineTo(cx + Math.cos(a) * 75, 1190 + Math.sin(a) * 75); ctx.stroke(); }
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(150 + i * 155, 1300, 16, 0, 7); ctx.fillStyle = (Math.floor(T * 3 + i) % 3 === 0) ? '#ff3030' : '#2e6b3a'; ctx.fill(); }
  // empty driver's seat
  rr(ctx, 300, 1420, 480, 560, 60); fill(ctx, '#2c3552'); stroke(ctx, 6); rr(ctx, 360, 1380, 360, 140, 40); fill(ctx, '#323d5e'); stroke(ctx, 6);
  if (o.cap) { ctx.save(); ctx.translate(720, 1015); rr(ctx, -80, -50, 160, 50, 12); fill(ctx, '#1d2640'); stroke(ctx, 5); rr(ctx, -100, -6, 200, 18, 9); fill(ctx, '#151a28'); stroke(ctx, 4); ctx.fillStyle = '#c9a23a'; ctx.fillRect(-14, -40, 28, 20);
    for (let i = 0; i < 3; i++) { const ph = (T * 0.6 + i / 3) % 1; ctx.strokeStyle = `rgba(220,220,230,${0.35 * (1 - ph)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30 + i * 30, -60 - ph * 120); ctx.quadraticCurveTo(-10 + i * 30, -90 - ph * 120, -30 + i * 30, -120 - ph * 120); ctx.stroke(); }
    ctx.restore(); }
}


function drawPlatform(ctx, o = {}) { // view out of open train doors onto a station platform full of conductors
  const T = o.T || 0, n = o.count || 0, turn = o.turn || 0;
  ctx.fillStyle = '#1b2236'; ctx.fillRect(-200, -200, W + 400, H + 400);
  // station back wall with tiles
  ctx.fillStyle = '#2c3654'; ctx.fillRect(-200, 300, W + 400, 700);
  ctx.strokeStyle = 'rgba(10,14,28,0.6)'; ctx.lineWidth = 3; for (let y = 300; y < 1000; y += 50) { ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke(); }
  rr(ctx, 240, 380, 600, 120, 10); fill(ctx, '#7a1a1a'); stroke(ctx, 6); // station sign
  ctx.fillStyle = '#fff'; ctx.font = '900 76px Inter'; ctx.textAlign = 'center'; ctx.fillText(o.sign || 'YOUR STOP', W / 2, 468); ctx.textAlign = 'left';
  for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,240,200,0.9)'; ctx.fillRect(60 + i * 270, 240, 180, 26); }
  // platform floor
  ctx.fillStyle = '#3a4258'; ctx.fillRect(-200, 1000, W + 400, 1100); ctx.fillStyle = '#d8c25a'; ctx.fillRect(-200, 1560, W + 400, 24);
  // crowd of faceless conductors (back rows small)
  const rows = [[0.33, 1080, 9], [0.42, 1180, 7], [0.55, 1320, 5]];
  let k = 0;
  rows.forEach(([s, y, cnt], r) => { for (let i = 0; i < cnt; i++) { if (k++ >= n) return; const x = (i + 0.5) / cnt * W + (r % 2 ? 40 : -40);
    ctx.save(); ctx.translate(x, y); ctx.scale(turn < 1 && (i + r) % 2 ? -1 : 1, 1); ctx.translate(-x, -y); conductor(ctx, x, y, s, T, {}); ctx.restore(); } });
  // door frame
  ctx.fillStyle = '#10141f'; ctx.fillRect(-200, -200, 230, H + 400); ctx.fillRect(W - 30, -200, 230, H + 400); ctx.fillRect(-200, -200, W + 400, 260); ctx.fillRect(-200, 1850, W + 400, 300);
  ctx.strokeStyle = C.line; ctx.lineWidth = 8; ctx.strokeRect(30, 60, W - 60, 1790);
}

// ---------- overlays ----------
function eyelids(ctx, open) { // open 0..1
  if (open >= 1) return;
  const o = ease(open), gap = o * H * 0.75;
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.moveTo(-50, -50); ctx.lineTo(W + 50, -50); ctx.lineTo(W + 50, H / 2 - gap);
  ctx.quadraticCurveTo(W / 2, H / 2 - gap + 260 * (1 - o) + 120, -50, H / 2 - gap); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-50, H + 50); ctx.lineTo(W + 50, H + 50); ctx.lineTo(W + 50, H / 2 + gap);
  ctx.quadraticCurveTo(W / 2, H / 2 + gap - 260 * (1 - o) - 120, -50, H / 2 + gap); ctx.fill();
}
function vignette(ctx, k = 0.55) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function badge(ctx, part, sub, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = '800 44px Inter'; const t = 'PART ' + part, tw = ctx.measureText(t).width;
  rr(ctx, W / 2 - tw / 2 - 34, 120, tw + 68, 74, 37); fill(ctx, '#e5232b');
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(t, W / 2, 173);
  ctx.font = 'italic 900 38px InterBI'; ctx.fillText(sub, W / 2, 250); ctx.textAlign = 'left';
  ctx.restore();
}
function captions(ctx, words, T, y = 470) {
  // group words into lines of max ~4 words / 22 chars, break at sentence end
  if (!window._lines) {
    const L = []; let cur = [];
    words.forEach((w, i) => { cur.push(i); const txt = cur.map(j => words[j][0]).join(' ');
      if (/[.?!…"”:,]$/.test(w[0]) || cur.length >= 4 || txt.length > 17) { L.push(cur); cur = []; } });
    if (cur.length) L.push(cur); window._lines = L;
  }
  const L = window._lines;
  let li = -1;
  for (let i = 0; i < L.length; i++) if (T >= words[L[i][0]][1] - 0.05) li = i;
  if (li < 0) return;
  const line = L[li], lastEnd = words[line[line.length - 1]][2];
  const next = L[li + 1]; if (T > lastEnd + 0.6 && (!next || T < words[next[0]][1] - 0.05)) return;
  ctx.font = 'italic 900 76px InterBI';
  const parts = line.map(j => words[j][0]);
  let tw = parts.reduce((a, p) => a + ctx.measureText(p + ' ').width, 0);
  if (tw > 980) ctx.font = `italic 900 ${Math.floor(76 * 980 / tw)}px InterBI`;
  const widths = parts.map(p => ctx.measureText(p + ' ').width);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = W / 2 - total / 2;
  line.forEach((j, k) => {
    const active = T >= words[j][1] - 0.03 && (k === line.length - 1 || T < words[line[k + 1]][1] - 0.03);
    ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round';
    ctx.strokeText(parts[k], x, y); ctx.fillStyle = active ? C.yellow : '#fff'; ctx.fillText(parts[k], x, y);
    x += widths[k];
  });
}
function choiceScreen(ctx, lt, a, b, title = 'WHAT DO YOU DO?') {
  ctx.fillStyle = 'rgba(5,7,14,0.72)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.font = '900 92px Inter'; ctx.fillStyle = '#fff';
  ctx.lineWidth = 12; ctx.strokeStyle = '#000'; if (ctx.measureText(title).width > 960) ctx.font = `900 ${Math.floor(92 * 960 / ctx.measureText(title).width)}px Inter`; ctx.strokeText(title, W / 2, 640); ctx.fillText(title, W / 2, 640); ctx.textAlign = 'left';
  const cards = [[a, '#e5232b', 'A'], [b, '#2f7bf0', 'B']];
  cards.forEach(([txt, col, L], i) => {
    const k = ease((lt - (i === 0 ? a.t : b.t)) / 0.35); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * 80, 0);
    const y = 760 + i * 250;
    rr(ctx, 80, y, W - 160, 200, 30); fill(ctx, 'rgba(14,18,30,0.92)'); stroke(ctx, 7, col);
    ctx.beginPath(); ctx.arc(190, y + 100, 56, 0, 7); fill(ctx, col);
    ctx.fillStyle = '#fff'; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.fillText(L, 190, y + 123); ctx.textAlign = 'left';
    ctx.font = 'italic 900 48px InterBI'; const lines = txt.text.split('\n');
    lines.forEach((l, j) => ctx.fillText(l, 280, y + 112 - (lines.length - 1) * 30 + j * 60));
    ctx.restore();
  });
}
window.NOVA = { drawPlatform, drawCabin, conductor, drawTrain, messageScreen, snow, drawHouse, carCam, drawHallway, hook, girl, bedroomCam, W, H, C, ease, lerp, clamp, rnd, noise, rr, stroke, fill, drawRoom, drawArmReach, drawHand, drawPhoneHeld, lockScreen, appScreen, camFeed, kidsRoom, miniDrawing, eyelids, vignette, badge, captions, choiceScreen, novaLogo, statusBar };
