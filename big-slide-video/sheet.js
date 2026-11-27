// node sheet.js [frac=0.5] [out=sheets] : one still per shot (at frac of the shot), tiled into contact sheets with shot numbers
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const frac = +(process.argv[2] || 0.5), out = process.argv[3] || 'sheets', only = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
const srv = http.createServer((q, r) => { const p = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 324, height: 576 } });
  pg.on('pageerror', e => console.log('[err]', e.message.slice(0, 300)));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html?w=324&h=576&shadow=1024'); await pg.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  const S = await pg.evaluate(() => window.SHOTS), D = await pg.evaluate(() => window.DUR); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const idx = only || S.map((_, i) => i);
  for (const i of idx) { const t = S[i] + ((i < S.length - 1 ? S[i + 1] : D) - S[i]) * frac; await pg.evaluate(t => window.renderAt(t), t); await pg.screenshot({ path: `${out}/s${String(i).padStart(2, '0')}.png` }); }
  await b.close(); srv.close();
  const files = idx.map(i => `${out}/s${String(i).padStart(2, '0')}.png`);
  for (let k = 0; k * 18 < files.length; k++) { const part = files.slice(k * 18, k * 18 + 18); const ins = part.map(f => `-i ${f}`).join(' ');
    const lab = part.map((f, j) => `[${j}]drawtext=text='${idx[k * 18 + j]}':fontcolor=yellow:fontsize=30:box=1:boxcolor=black@0.7:x=4:y=4[v${j}]`).join(';');
    if (part.length === 1) { execSync(`ffmpeg -y -v error ${ins} -vf "drawtext=text='${idx[k * 18]}':fontcolor=yellow:fontsize=30:box=1:boxcolor=black@0.7:x=4:y=4" ${out}/sheet_${k}.jpg`); continue; }
    execSync(`ffmpeg -y -v error ${ins} -filter_complex "${lab};${part.map((_, j) => `[v${j}]`).join('')}xstack=inputs=${part.length}:layout=${part.map((_, j) => `${(j % 6) * 324}_${Math.floor(j / 6) * 576}`).join('|')}" ${out}/sheet_${k}.jpg`); }
  console.log('sheets', Math.ceil(files.length / 18)); })();
