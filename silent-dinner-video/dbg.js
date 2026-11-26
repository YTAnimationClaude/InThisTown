// node dbg.js out.png t cam(json)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const dir = process.cwd(); const jobs = JSON.parse(process.argv[2]);
const srv = http.createServer((q, r) => { const p = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 360, height: 640 } });
  pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html?w=360&h=640&shadow=1024'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  let i = 0; for (const [t, c] of jobs) { await pg.evaluate(([t, c]) => { window.DBGCAM = c; window.renderAt(t); }, [t, c]); await pg.screenshot({ path: `/tmp/claude-0/dbg${i++}.png` }); }
  await b.close(); srv.close(); })();
