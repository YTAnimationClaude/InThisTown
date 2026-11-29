const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'); const ROOT = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index_thumb.html?w=1080&h=1920&shadow=2048'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  console.log(await pg.evaluate(() => window.thumb())); await pg.screenshot({ path: path.join(__dirname, 'v.png') }); await b.close(); srv.close(); })();
