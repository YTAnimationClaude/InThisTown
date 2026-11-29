// node look.js file.json [w=360] [out=look] : renders setups [{name, code}] (code runs in the page, then renders) to check sets and poses
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const list = JSON.parse(fs.readFileSync(process.argv[2])), W = +(process.argv[3] || 360), out = process.argv[4] || 'look';
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const H = Math.round(W * 16 / 9); const pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300))); pg.on('console', m => { if (m.type() === 'warning' || m.type() === 'error' || m.type() === 'log') console.log('[page]', m.text().slice(0, 300)); });
  await pg.goto('http://127.0.0.1:' + srv.address().port + `/index.html?w=${W}&h=${H}&shadow=1024`); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  fs.mkdirSync(out, { recursive: true });
  for (const s of list) { const r = await pg.evaluate((code) => { try { return window.dbg(code); } catch (e) { return 'ERR ' + e.message; } }, s.code); if (r !== undefined) console.log(s.name, r); await pg.screenshot({ path: `${out}/${s.name}.png` }); }
  await b.close(); srv.close(); })();
