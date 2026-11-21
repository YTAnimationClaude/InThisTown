// Usage:
//   node render.js [--w 540 --h 960] [--fps 30] [--dur 5] [--out final.mp4] [--stills stills] [--only 0.5,2.0,4.2 --probe outdir]
// Serves this directory over HTTP, opens index.html in headless Chromium, calls window.renderAt(t)
// for every frame, screenshots the page (WebGL canvas + HTML caption overlay), and pipes PNGs to ffmpeg.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? a.concat([[v.slice(2), arr[i + 1]]]) : a), []));
const W = +(args.w || 540), H = +(args.h || 960), FPS = +(args.fps || 30), DUR = +(args.dur || 5);
const OUT = args.out || 'final.mp4', STILLS = args.stills || 'stills', SHADOW = +(args.shadow || 2048);
const ROOT = __dirname;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?w=${W}&h=${H}&shadow=${SHADOW}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  const gl = await page.evaluate(() => { const g = document.querySelector('canvas').getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); });
  console.log('WebGL renderer:', gl);

  if (args.only) { // quick probe stills
    const dir = path.resolve(ROOT, args.probe || 'probe_frames'); fs.mkdirSync(dir, { recursive: true });
    for (const ts of args.only.split(',').map(Number)) {
      await page.evaluate(t => window.renderAt(t), ts);
      await page.screenshot({ path: path.join(dir, `t${ts.toFixed(2)}.png`) });
    }
    await browser.close(); server.close(); return;
  }

  const N = Math.round(FPS * DUR);
  fs.mkdirSync(path.resolve(ROOT, STILLS), { recursive: true });
  const stillIdx = new Set(Array.from({ length: 6 }, (_, i) => Math.round((i + 0.5) * N / 6)));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.resolve(ROOT, OUT)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now(); let tRender = 0, tShot = 0;
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    const a = Date.now(); await page.evaluate(t => window.renderAt(t), t); const b = Date.now();
    const buf = await page.screenshot({ type: 'png' }); const c = Date.now();
    tRender += b - a; tShot += c - b;
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (stillIdx.has(i)) fs.writeFileSync(path.resolve(ROOT, STILLS, `still_${String(i).padStart(3, '0')}_t${t.toFixed(2)}.png`), buf);
    if (i % 30 === 0) console.log(`frame ${i}/${N}  ${(((Date.now() - t0) / (i + 1)) / 1000).toFixed(3)} s/frame`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  const total = (Date.now() - t0) / 1000;
  const m = { resolution: `${W}x${H}`, fps: FPS, frames: N, shadowMap: SHADOW, total_s: +total.toFixed(1), s_per_frame: +(total / N).toFixed(3),
    render_ms_per_frame: +(tRender / N).toFixed(1), screenshot_ms_per_frame: +(tShot / N).toFixed(1), webgl: gl };
  console.log(JSON.stringify(m));
  fs.writeFileSync(path.resolve(ROOT, `metrics_${W}x${H}.json`), JSON.stringify(m, null, 2));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
