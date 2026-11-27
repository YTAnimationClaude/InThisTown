// node quick.js : loads the page once and reports script errors fast
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 180, height: 320 } }); let err = 0;
  pg.on('pageerror', e => { err++; console.log('[err]', e.message.slice(0, 300)); }); pg.on('console', m => console.log('[console]', m.text().slice(0, 200)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html?w=180&h=320&shadow=256');
  for (let i = 0; i < 120 && !err; i++) { if (await pg.evaluate(() => window.__ready === true)) { console.log('ready', await pg.evaluate(() => window.SHOTS.length + ' shots, ' + window.DUR.toFixed(1) + ' s')); break; } await new Promise(r => setTimeout(r, 500)); }
  await b.close(); srv.close(); })();
