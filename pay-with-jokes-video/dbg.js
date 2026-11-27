// node dbg.js <t> "<js expression>" : evaluates an expression after animating to time t
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 180, height: 320 } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html?w=180&h=320&shadow=256'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  for (const t of process.argv[2].split(',')) console.log(t, JSON.stringify(await pg.evaluate(([t, e]) => { window.renderAt(+t); return window.__eval(e); }, [t, process.argv[3]])));
  await b.close(); srv.close(); })();
