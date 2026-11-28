// node render.js --w 1080 --h 1920 --from 0 --to N --out seg.mp4   (frames [from,to) at 30 fps; omit range for whole video)
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process'); const { chromium } = require('playwright');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? a.concat([[v.slice(2), arr[i + 1]]]) : a), []));
const W = +(args.w || 540), H = +(args.h || 960), FPS = 30, OUT = args.out || 'out.mp4', SHADOW = +(args.shadow || 2048), ROOT = __dirname;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?w=${W}&h=${H}&shadow=${SHADOW}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  const total = Math.ceil(await page.evaluate(() => window.DUR) * FPS), A = +(args.from || 0), B = Math.min(total, +(args.to || total));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', path.resolve(ROOT, OUT)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = A; i < B; i++) { await page.evaluate(t => window.renderAt(t), i / FPS); const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - A) % 150 === 0) console.log(`${OUT} frame ${i - A}/${B - A} ${(((Date.now() - t0) / (i - A + 1)) / 1000).toFixed(2)} s/frame`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(OUT, 'done', ((Date.now() - t0) / 1000).toFixed(0), 's'); await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
