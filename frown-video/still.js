// node still.js t1,t2,... [out=stills] [w=540] [h=960] [page=index.html] : full-frame stills at given times (seconds)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ts = (process.argv[2] || '0').split(',').map(Number), out = process.argv[3] || 'stills', W = +(process.argv[4] || 540), H = +(process.argv[5] || 960), PAGE = process.argv[6] || 'index.html';
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 400))); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 300)); });
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/' + PAGE + `?w=${W}&h=${H}&shadow=2048`); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  fs.mkdirSync(out, { recursive: true });
  for (const t of ts) { await pg.evaluate(t => window.renderAt(t), t); await pg.screenshot({ path: `${out}/t${t.toFixed(2)}.png` }); }
  await b.close(); srv.close(); console.log('stills', ts.length); })();
