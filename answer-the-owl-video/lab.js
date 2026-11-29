// node lab.js file.json [w=360] [out=lab] : renders test setups; file = [{name, code}] where code poses and sets the camera (runs inside the scene module)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), W = +(process.argv[3] || 360), out = process.argv[4] || 'lab';
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const H = Math.round(W * 16 / 9); const pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + `/index.html?w=${W}&h=${H}&shadow=1024`); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  fs.mkdirSync(out, { recursive: true });
  for (const j of jobs) { const r = await pg.evaluate((code) => window.__eval(`(() => { window.__labOut = null; animate(0.01); cast = []; ALL.forEach(c => { c.root.visible = false; }); owlReset(); capEl.style.display = 'none'; farHidden.forEach(o => { o.visible = true; }); farHidden = []; ${code}; cast.forEach(c => { if (!c.floating) ground(c); }); farCull(); renderer.render(scene, camera); return JSON.stringify(window.__labOut || null); })()`), j.code); if (r !== 'null') console.log(j.name, r); await pg.screenshot({ path: `${out}/${j.name}.png` }); }
  await b.close(); srv.close(); })();
