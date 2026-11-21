// Usage: node check.js [--dur 5] [--rate 60]   Scans every sampled time for interpenetrating parts. Exit code 1 if any.
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? a.concat([[v.slice(2), arr[i + 1]]]) : a), []));
const DUR = +(args.dur || 5), RATE = +(args.rate || 60), ROOT = __dirname;
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 270, height: 480 } });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?w=270&h=480&shadow=256`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  const res = await page.evaluate(({ DUR, RATE }) => { const by = {}; const n = Math.round(DUR * RATE);
    for (let i = 0; i < n; i++) { const t = i / RATE; for (const c of window.collisionsAt(t)) { const e = by[c.pair] ||= { from: t, to: t, depth: 0, at: t }; e.to = t; if (c.depth > e.depth) { e.depth = c.depth; e.at = t; } } }
    return by; }, { DUR, RATE });
  const rows = Object.entries(res).sort((a, b) => b[1].depth - a[1].depth);
  if (!rows.length) console.log(`OK: no interpenetration in ${Math.round(DUR * RATE)} sampled poses`);
  for (const [k, e] of rows) console.log(`${k.padEnd(44)} depth ${e.depth.toFixed(2)} at ${e.at.toFixed(2)}s  (seen ${e.from.toFixed(2)}-${e.to.toFixed(2)}s)`);
  await browser.close(); server.close(); process.exit(rows.length ? 1 : 0);
})();
