const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  await pg.goto('file://' + path.join(__dirname, 'compose.html')); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(500);
  await pg.screenshot({ path: path.join(__dirname, 'in_this_town_banner.png') }); await b.close(); })();
