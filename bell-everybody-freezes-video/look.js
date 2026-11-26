// node look.js <t> "<js run after animate(t), before rendering>" [out.png] [w=540] : one still with a custom setup (debugging poses and cameras)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const t = +process.argv[2], code = process.argv[3] || '', out = process.argv[4] || 'look.png', W = +(process.argv[5] || 540), H = Math.round(W * 16 / 9);
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300))); pg.on('console', m => { if (!m.text().includes('GPU stall')) console.log('[page]', m.text().slice(0, 300)); });
  await pg.goto('http://127.0.0.1:' + srv.address().port + `/index.html?w=${W}&h=${H}&shadow=1024`); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  const res = await pg.evaluate(([t, code]) => window.__ev(`animate(${t}); const __r = (() => { ${code} })(); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); __r`), [t, code]);
  if (res !== undefined) console.log(JSON.stringify(res)); await pg.screenshot({ path: out }); await b.close(); srv.close(); })();
