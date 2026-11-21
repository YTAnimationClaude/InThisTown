const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const X = 3000, Z = 3000;
const PICS = {
  a_shock: () => { const x = __x; pfpReset('#19b5a5'); const m = x.A(x.milo, 3000, 3000, 0.25); window.__h = Object.keys(m.faces); x.face(m, 'shock'); x.cam([3000.5, 5.6, 3007.2, 3000, 5.15, 3000, 30]); },
  a_happy: () => { const x = __x; pfpReset('#19b5a5'); const m = x.A(x.milo, 3000, 3000, 0.25); window.__h = Object.keys(m.faces); x.face(m, 'happy'); x.cam([3000.5, 5.6, 3007.2, 3000, 5.15, 3000, 30]); },
  a_smile: () => { const x = __x; pfpReset('#19b5a5'); const m = x.A(x.milo, 3000, 3000, 0.25); window.__h = Object.keys(m.faces); x.face(m, 'smile'); x.cam([3000.5, 5.6, 3007.2, 3000, 5.15, 3000, 30]); },
  a_flat: () => { const x = __x; pfpReset('#19b5a5'); const m = x.A(x.milo, 3000, 3000, 0.25); window.__h = Object.keys(m.faces); x.face(m, 'flat'); x.cam([3000.5, 5.6, 3007.2, 3000, 5.15, 3000, 30]); },
  a_sad: () => { const x = __x; pfpReset('#19b5a5'); const m = x.A(x.milo, 3000, 3000, 0.25); window.__h = Object.keys(m.faces); x.face(m, 'sad'); x.cam([3000.5, 5.6, 3007.2, 3000, 5.15, 3000, 30]); },
  a_blink: () => { const x = __x; pfpReset('#19b5a5'); const m = x.A(x.milo, 3000, 3000, 0.25); window.__h = Object.keys(m.faces); x.face(m, 'blink'); x.cam([3000.5, 5.6, 3007.2, 3000, 5.15, 3000, 30]); },
};
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index_pfp.html?w=1024&h=1024&shadow=2048'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(PICS);
  for (const k of only) { await pg.evaluate(`(${PICS[k].toString()})(); pfpDraw();`); await pg.screenshot({ path: `pfp/${k}.png` }); console.log(k, JSON.stringify(await pg.evaluate(() => window.__h))); }
  await b.close(); srv.close(); })();
