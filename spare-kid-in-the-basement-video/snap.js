// node snap.js out.png t "x,y,z,tx,ty,tz,fov"  : one still at time t with a custom camera
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [out, tS, cs] = [process.argv[2], +process.argv[3], process.argv[4].split(',').map(Number)];
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html?w=540&h=960&shadow=1024'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  await pg.evaluate(([t, c]) => { window.__ev('animate(' + t + ')'); window.__ev('cam([' + c.join(',') + '])'); window.__ev('renderer.render(scene, camera)'); }, [tS, cs]);
  await pg.screenshot({ path: out }); await b.close(); srv.close(); })();
