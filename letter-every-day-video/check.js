// node check.js [rate=6] : scans the whole video for interpenetrating body parts; lists worst cases per shot
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const RATE = +(process.argv[2] || 6);
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 180, height: 320 } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300))); pg.on('console', m => { if (m.text().includes('word not found')) console.log(m.text()); });
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html?w=180&h=320&shadow=256'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
  const res = await pg.evaluate((RATE) => { const by = {}; const n = Math.floor(window.DUR * RATE); const S = window.SHOTS;
    for (let i = 0; i < n; i++) { const t = i / RATE; let k = 0; while (k < S.length - 1 && S[k + 1] <= t) k++; for (const nm of window.faceIssuesAt(t)) { const key = 'shot ' + String(k).padStart(2, '0') + '  NO FACE: ' + nm; const e = by[key] ||= { depth: 9, at: t, n: 0 }; e.n++; } for (const c of window.collisionsAt(t)) { const key = 'shot ' + String(k).padStart(2, '0') + '  ' + c.pair; const e = by[key] ||= { depth: 0, at: t, n: 0 }; e.n++; if (c.depth > e.depth) { e.depth = c.depth; e.at = t; } } }
    return { by, n }; }, RATE);
  const rows = Object.entries(res.by).sort();
  if (!rows.length) console.log(`OK: no interpenetration and every visible character has a face in ${res.n} sampled poses`);
  for (const [k, e] of rows) console.log(`${k.padEnd(52)} depth ${e.depth.toFixed(2)} at ${e.at.toFixed(2)}s x${e.n}`);
  await b.close(); srv.close(); process.exit(rows.length ? 1 : 0); })();
