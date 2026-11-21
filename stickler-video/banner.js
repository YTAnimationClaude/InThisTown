const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const X = 3000, Z = 3000;
const PICS = {
  bg: () => { const x = __x; pfpReset('#19b5a5'); x.mood('day'); const CX = -37, Z = -2;
    const m = x.A(x.milo, CX - 4.3, Z, 0.15); x.face(m, 'happy'); m.aR.sh.rotation.set(0, 0, 2.3); m.aR.el.rotation.z = 0.35;
    const c = x.A(x.mochi, CX - 8.4, Z - 0.6, 0.3); x.face(c, 'smile');
    const z = x.A(x.zara, CX + 7.4, Z - 0.4, -0.25); x.face(z, 'happy'); x.hipsP(z);
    const d = x.A(x.dash, CX + 9.9, Z - 1.6, -0.35); x.face(d, 'smile');
    x.cam([CX, 5.2, 14, CX, 5.2, Z, 40]); },
};
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index_pfp.html?w=2560&h=1440&shadow=2048'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(PICS);
  for (const k of only) { await pg.evaluate(`(${PICS[k].toString()})(); pfpDraw();`); await pg.screenshot({ path: `banner/${k}.png` }); console.log(k, JSON.stringify(await pg.evaluate(() => window.__h))); }
  await b.close(); srv.close(); })();
