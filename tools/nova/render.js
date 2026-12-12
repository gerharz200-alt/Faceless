// usage: node render.js <episode.js abs path> <words.json> <out_video_noaudio.mp4> [fps] [start] [end] [stillsDir]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const [ep, wordsF, out, fpsA, startA, endA, stills] = process.argv.slice(2);
  const fps = +(fpsA || 30);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => console.log('[page]', m.text())); p.on('pageerror', e => console.log('[err]', e.message));
  await p.goto('file://' + path.join(__dirname, 'render.html'));
  await p.evaluate(w => { window.WORDS = w; }, JSON.parse(fs.readFileSync(wordsF)));
  await p.evaluate(src => window.loadEpisode(src), 'file://' + path.resolve(ep));
  await p.evaluate(() => window.ready());
  const dur = await p.evaluate(() => window.EPISODE.duration);
  const t0 = +(startA || 0), t1 = +(endA || dur);
  if (stills) { // list of times -> pngs
    fs.mkdirSync(stills, { recursive: true });
    for (const t of out.split(',')) { const d = await p.evaluate(T => window.renderFrame(T), +t); fs.writeFileSync(path.join(stills, `s_${t}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
    await b.close(); return;
  }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-b:v', '4500k', '-maxrate', '5500k', '-bufsize', '11M', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((t1 - t0) * fps);
  for (let i = 0; i < n; i++) {
    const d = await p.evaluate(T => window.renderFrame(T), t0 + i / fps);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log('frame', i, '/', n);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', out);
})();
