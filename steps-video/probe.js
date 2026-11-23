// node probe.js out.png "<js run inside the scene module after animate(T)>" [T=0] [w=540] [h=960]   -- dev tool: renders one still with custom staging
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [out, code, T = '0', W = '540', H = '960'] = process.argv.slice(2);
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: +W, height: +H } }); pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 400))); pg.on('console', m => { if (m.type() !== 'log') console.log('[' + m.type() + ']', m.text().slice(0, 300)); });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?w=${W}&h=${H}&shadow=1024`); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
  const res = await pg.evaluate(([code, T]) => window.__probe(code, +T), [code || '', T]); if (res !== undefined && res !== null) console.log(typeof res === 'string' ? res : JSON.stringify(res));
  await pg.screenshot({ path: out }); await b.close(); srv.close(); })();
