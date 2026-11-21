const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const X = 3000, Z = 3000;
const PICS = {
  v: () => { const x = __x; pfpReset('#000'); x.mood('night'); x.scene.fog.near = 1e5; x.scene.fog.far = 2e5; x.hemi.intensity = 2.3; x.hemi.color.set('#e4e8ff'); x.hemi.groundColor.set('#6a6f90'); x.sun.intensity = 2.4; x.sun.color.set('#fff2dc'); const X = 3000, Z = 3000;
    const m = x.A(x.milo, X - 0.9, Z + 1.5, 0.4); x.holdUp(1, 1); x.face(m, 'shock');
    x.stick(X + 2.6, 0.3, Z - 1.5, -0.75, { bend: 0.8, head: [0.1, 0.35, 0], armR: [-0.5, 0.5, -0.9], armL: [-1.1, -0.3, -0.8] });
    const h = new x.THREE.Vector3(); x.ST.root.updateMatrixWorld(true); x.ST.head.getWorldPosition(h); window.__h = h.toArray();
    x.cam([X + 0.2, 3.4, Z + 13, X + 0.3, 6.6, Z, 44]); },
};
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index_pfp.html?w=1080&h=1920&shadow=2048'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(PICS);
  for (const k of only) { await pg.evaluate(`(${PICS[k].toString()})(); pfpDraw();`); await pg.screenshot({ path: `thumb/${k}.png` }); console.log(k, JSON.stringify(await pg.evaluate(() => window.__h))); }
  await b.close(); srv.close(); })();
