// node probe.js t1,t2,... [w=540] [out=probe] : stills at absolute times; also prints console warnings
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ts = (process.argv[2] || '0').split(',').map(Number), W = +(process.argv[3] || 540), out = process.argv[4] || 'probe';
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const H = Math.round(W * 16 / 9); const pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300))); pg.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') console.log('[page]', m.text().slice(0, 200)); });
  await pg.goto('http://127.0.0.1:' + srv.address().port + `/index.html?w=${W}&h=${H}&shadow=1024`); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  fs.mkdirSync(out, { recursive: true }); const S = await pg.evaluate(() => window.SHOTS);
  for (const t of ts) { const k = await pg.evaluate(t => window.renderAt(t), t); await pg.screenshot({ path: `${out}/t${t.toFixed(2)}.png` }); console.log('t', t, 'shot', k, 'starts', S[k].toFixed(2)); }
  await b.close(); srv.close(); })();
