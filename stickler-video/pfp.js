const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const X = 3000, Z = 3000;
const PICS = {
  a_milo_shock: () => { const x = __x; pfpReset('#19b5a5'); const m = x.A(x.milo, 3000, 3000, 0.25); x.face(m, 'shock'); x.cam([3000.5, 5.6, 3007.2, 3000, 5.15, 3000, 30]); },
  b_milo_mochi: () => { const x = __x; pfpReset('#ffc93c'); const m = x.A(x.milo, 2998.75, 3000, 0.3); const c = x.A(x.mochi, 3001.25, 3000, -0.3); x.face(m, 'happy'); x.face(c, 'smile'); x.cam([3000, 5.6, 3010, 3000, 5.3, 3000, 30]); },
  c_stickler_behind: () => { const x = __x; pfpReset('#3b2a78'); x.mood('dusk'); x.scene.background = new x.THREE.Color('#4a2f8f'); x.scene.fog.near = 1e5; x.scene.fog.far = 2e5; const m = x.A(x.milo, 2999.3, 3000, 0.1); x.face(m, 'shock'); x.stick(3002.2, 0.3, 2988, -0.1, {}); const h = new x.THREE.Vector3(); x.ST.root.updateMatrixWorld(true); x.ST.head.getWorldPosition(h); window.__h = h.toArray(); x.cam([3000.3, 6.6, 3010, 3000.3, 6.6, 3000, 32]); },
  d_stickler_eyes: () => { const x = __x; pfpReset('#1a1440'); x.mood('night'); x.scene.background = new x.THREE.Color('#2a1f6b'); x.scene.fog.near = 1e5; x.scene.fog.far = 2e5; x.stick(3000, 0.3, 3000, 0, {}); const h = new x.THREE.Vector3(); x.ST.root.updateMatrixWorld(true); x.ST.head.getWorldPosition(h); window.__h = h.toArray(); x.cam([h.x + 0.6, h.y - 0.6, h.z + 9, h.x, h.y + 0.2, h.z, 30]); },
  e_cast: () => { const x = __x; pfpReset('#5ec8ff'); const L = [[x.zara, -3.35, -1.2, 0.3], [x.milo, -1.05, 0, 0.12], [x.mochi, 1.05, 0, -0.12], [x.dash, 3.35, -1.2, -0.3]]; for (const [c, dx, dz, ry] of L) { const k = x.A(c, 3000 + dx, 3000 + dz, ry); x.face(k, c === x.milo ? 'happy' : 'smile'); } x.cam([3000, 5.8, 3015.5, 3000, 5.0, 3000, 30]); },
};
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index_pfp.html?w=1024&h=1024&shadow=2048'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(PICS);
  for (const k of only) { await pg.evaluate(`(${PICS[k].toString()})(); pfpDraw();`); await pg.screenshot({ path: `pfp/${k}.png` }); console.log(k, JSON.stringify(await pg.evaluate(() => window.__h))); }
  await b.close(); srv.close(); })();
