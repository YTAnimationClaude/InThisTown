// node dbg.js t "js run after animate (scene vars are not global: use window.__eval)" out.png [w]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const t = +process.argv[2], code = process.argv[3] || '', out = process.argv[4] || 'dbg.png', W = +(process.argv[5] || 432), H = Math.round(W * 16 / 9);
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300))); pg.on('console', m => console.log('[page]', m.text().slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + `/index.html?w=${W}&h=${H}&shadow=1024`); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  console.log(await pg.evaluate(([t, code]) => window.__dbg(t, code), [t, code])); await pg.screenshot({ path: out }); await b.close(); srv.close(); })();
