// ====================== NOBODY STANDS: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + Math.cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });
const inHand = (c, o, dd = 1.5, arm = 'aR') => { c[arm].el.updateWorldMatrix(true, false); o.visible = true; o.position.copy(c[arm].el.localToWorld(new THREE.Vector3(0, -dd, 0))); return o; };
const SW = -8.6, SWY = 0.3, RDY = 0.12, LIFT = 0.05;
// ---------- sitting, rolling, crawling, getting up ----------
function Sit(c, x, z, ry = 0, gy = SWY, o = {}) { c.root.visible = true; c.floating = true; cast.push(c); c.o.ry = ry; idleP(c, _T); c.body.position.y = 2; gy += LIFT; c.root.rotation.set(0, ry, 0); c.root.position.set(x, gy + SEAT + 0.48 - 2, z);
  const k = o.legs ?? 1; for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -PI / 2; l.el.rotation.x = PI / 2 * k; }
  if (o.paddle) { const s = sin(_T * o.paddle); c.lR.el.rotation.x = PI / 2 - Math.max(0, s) * 0.5; c.lL.el.rotation.x = PI / 2 - Math.max(0, -s) * 0.5; }
  for (const l of [c.lR, c.lL]) if (l.el.rotation.x > 1) l.ft.rotation.x = PI / 2 - l.el.rotation.x;
  if (c === zara) ZSKIRT.scale.z = 0.78;
  const ch = o.chair === undefined ? CH[c.o.name] : o.chair; if (ch) { ch.visible = true; ch.position.set(x, gy, z); ch.rotation.set(0, ry, 0); } return c; }
function SitWagon(c, x, z, ry = 0, gy = SWY) { c.root.visible = true; c.floating = true; cast.push(c); idleP(c, _T); c.body.position.y = 2; c.root.rotation.set(0, ry, 0); c.root.position.set(x, gy + 0.5 + 0.48 - 2, z); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -PI / 2; l.el.rotation.x = 0; } c.aR.sh.rotation.x = c.aL.sh.rotation.x = -0.6;
  if (c.body.userData.tail) c.body.userData.tail.visible = false; WAGON.visible = true; WAGON.position.set(x, gy, z); WAGON.rotation.set(0, ry, 0); return c; }
const CRP = 1.28;
function Crawl(c, x, z, ry = 0, gy = SWY, ph = 0, look = -0.85) { c.root.visible = true; c.floating = true; cast.push(c); c.body.position.y = 2; const s = sin(ph); c.root.rotation.set(CRP, ry, 0); const off = new THREE.Vector3(0, 2, 0).applyEuler(c.root.rotation); c.root.position.set(x - off.x, gy + 1.5 - off.y, z - off.z);
  c.aR.sh.rotation.set(-CRP + s * 0.32, 0, 0.03); c.aL.sh.rotation.set(-CRP - s * 0.32, 0, -0.03); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.02;
  for (const [l, q, sd] of [[c.lR, -s, 1], [c.lL, s, -1]]) { l.sh.rotation.x = -CRP + q * 0.22; l.el.rotation.x = PI / 2 - q * 0.22; l.ft.rotation.set(0, sd * PI / 2, 0); } c.neck.rotation.x = look; return c; }
// k = 0 seated ... 1 standing (the chair rolls away behind)
function rise(c, k, x, z, ry, gy = SWY) { k = Math.min(1, Math.max(0, k)); c.root.visible = true; c.floating = true; cast.push(c); c.o.ry = ry; idleP(c, _T); c.body.position.y = 2; const a = PI / 2 * (1 - k), fw = k * 1.0;
  c.root.rotation.set(0, ry, 0); c.root.position.set(x + sin(ry) * fw, gy + 1.0 + Math.cos(a) + (0.04 + LIFT) * (1 - k) - 2, z + Math.cos(ry) * fw); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -a; l.el.rotation.x = a; }
  const ch = CH[c.o.name], cb = Math.min(1, k * 3) * 1.7; ch.visible = true; ch.position.set(x - sin(ry) * cb, gy + LIFT * (1 - k), z - Math.cos(ry) * cb); ch.rotation.set(0, ry, 0); return c; }
const wave = (c, t, arm = 'aR', s = 1) => { c[arm].sh.rotation.set(0, 0, s * 2.3); c[arm].el.rotation.z = s * (0.35 + sin(t * 9) * 0.3); };
const shrug = (c, t) => { c.aR.sh.rotation.set(-0.5, 0, 0.32); c.aL.sh.rotation.set(-0.5, 0, -0.32); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.75; c.neck.rotation.z = 0.12 + sin(t * 2) * 0.03; };
const lookAtY = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

// 0 In this town, nobody is allowed to stand up.
const street = (t, a = 0) => { Sit(mom, 21 - (t + a) * 2.4, -3.2, -PI / 2, RDY, { paddle: 7 }); Sit(k2, 15.2 + (t + a) * 3, 3.4, PI / 2, RDY, { paddle: 8 }); face(k2, 'happy'); Crawl(painter, 12.4 + (t + a) * 0.8, -8.5, PI / 2, SWY, (t + a) * 5); face(painter, 'happy'); };
const streetCam = (t, d) => cam(mixv([15.4, 5.4, 15.5, 15, 3, -9, 50], [15.3, 5.2, 14.3, 15, 3, -9, 50], sm(t / d)));
S(0, (t, d) => { mood('day'); shadowHalf = 40; street(t); streetCam(t, d); });
// 1 Not ever. We sit. We scoot. We roll. And on a really good day, we crawl.
S(1, (t, d) => { mood('day'); Sit(milo, -26.6, SW, 0.15); face(milo, 'smile'); milo.neck.rotation.y = sin(t * 10) * 0.32; wide(milo, t, d, 11.5, { ty: -1.5, yaw: 0.1 }); });
S(1, (t, d) => { mood('day'); Sit(zara, -44, SW, 0.1); face(zara, 'happy'); wave(zara, t); wide(zara, t, d, 11.5, { ty: -1.5, yaw: -0.15 }); }, 'We', 0);
S(1, (t, d) => { mood('day'); const x = 30 + t * 4.2; Sit(dash, x, SW, PI / 2, SWY, { paddle: 11 }); spread(dash, 0.35); cam([x + 9.5, 4, 1.6, x + 0.7, 2.9, SW, 48]); }, 'We', 1);
S(1, (t, d) => { mood('day'); const x = -52 + t * 13; Sit(milo, x, 0.4, PI / 2, RDY, { legs: 0.45 }); armsUpP(milo, 1, sin(t * 10) * 0.1); face(milo, 'happy'); puffs(x - 1.2, RDY, 0.4, 1, t, 5, 0.6); cam([x + 8.5, 3.4, 9.5, x + 1.6, 3, 0.4, 50]); }, 'We', 2);
S(1, (t, d) => { mood('day'); const x = -66 + t * 1.3; Crawl(k1, x, SW, PI / 2, SWY, t * 7); face(k1, 'happy'); cam(mixv([x + 9.6, 3, -2.2, x + 1.5, 2, SW, 44], [x + 9, 2.9, -2.8, x + 1.5, 2, SW, 44], sm(t / d))); }, 'And');
// 2 The mailman delivers everything from an office chair.
const mailRoll = (t) => { const x = -27 + t * 2.6; Sit(mail, x, -3.6, PI / 2, RDY, { paddle: 7 }); mail.aR.sh.rotation.set(-1.25, 0, 0.1); HANDL.visible = true; return x; };
S(2, (t, d) => { mood('day'); const x = mailRoll(t); cam([x + 8, 4.2, 6, x + 0.8, 2.8, -3.6, 48]); });
// 3 Coming through!
S(3, (t, d) => { mood('day'); mailRoll(t + 2.3); cu(mail, t, d, { dist: 8, yaw: -0.7, push: 0 }); });
// 4 Grandma put wheels on her rocking chair. She's the fastest thing in town.
S(4, (t, d) => { mood('day'); Sit(gran, 30, -9.1, 0.55); face(gran, 'granny'); gran.aR.sh.rotation.set(0, 0, 0.5); cam(mixv([35.5, 2.5, -2.5, 30.4, 2.1, -9.1, 46], [34.6, 2.3, -3.3, 30.4, 1.7, -9.1, 44], sm(t / d))); });
const granZoom = (t) => { const x = -34 + t * 24; Sit(gran, x, 1, PI / 2, RDY, { legs: 0.7 }); armsUpP(gran, 0.9, sin(t * 14) * 0.08); puffs(x - 1.8, RDY, 1, 1, t, 9, 1); return x; };
S(4, (t, d) => { mood('day'); shadowHalf = 34; const x = granZoom(t); face(gran, 'granny'); cam([x + 10, 3.2, 11.5, x + 2.4, 2.9, 1, 54]); }, "She's");
// 5 Eat my dust!
S(5, (t, d) => { mood('day'); const x = granZoom(t + 1.7); cam([x + 6.4, 4.4, 5.6, x + 0.2, 4.1, 1, 38]); });
// 6 Mister Pell crawls everywhere. He says wheels are cheating.
const pell = (t) => { const x = -80 + t * 0.8; Crawl(t1, x, SW, PI / 2, SWY, t * 4.4); face(t1, 'flat'); return x; };
S(6, (t, d) => { mood('day'); const x = pell(t); cam(mixv([x + 10, 3.3, -1, x + 1.6, 2.1, SW, 46], [x + 9.4, 3.1, -1.6, x + 1.6, 2.1, SW, 46], sm(t / d))); });
S(6, (t, d) => { mood('day'); const x = pell(t + 2); Sit(k1, x - 16 + t * 15, -2.2, PI / 2, RDY, { legs: 0.5 }); face(k1, 'happy'); armsUpP(k1, 1); t1.neck.rotation.y = -0.5 * ramp(t, 0.5, 0.3); cam([x + 6.6, 2.5, -4.6, x + 1.6, 2.1, SW, 40]); }, 'He');
// 7 And my little sister Mochi has never stood up in her whole life.
const wagon = (t, f = 'cat') => { SitWagon(mochi, -27, -9.5, 0.35); face(mochi, f); };
S(7, (t, d) => { mood('day'); wagon(t, 'happy'); mochi.aR.sh.rotation.set(0, 0, 1.2 + sin(t * 8) * 0.2); mochi.aL.sh.rotation.set(0, 0, -1.2 - sin(t * 8) * 0.2); cam(mixv([-22, 4.4, 3.6, -26.6, 2.3, -8.6, 46], [-22.6, 4.1, 2.4, -26.6, 2.3, -8.6, 46], sm(t / d))); });
// 8 What's a knee?
S(8, (t, d) => { mood('day'); wagon(t, 'cat'); mochi.neck.rotation.x = 0.45 * (1 - ramp(t, 0.35, 0.3)); cu(mochi, t, d, { dist: 8, yaw: 0.1, ty: -0.4 }); });
// 9 Our school has no stairs. Our basketball hoop is on the ground. The tallest thing in town is a sunflower, and we're all a little bit scared of it.
S(9, (t, d) => { mood('day'); shadowHalf = 40; Sit(k1, 82.4, -12 - t * 1.6, PI, 0.2, { paddle: 8 }); Sit(k2, 85.8, -9.4 - t * 1.6, PI, -9.4 - t * 1.6 < -10.7 ? 0.2 : SWY, { paddle: 8 }); cam(mixv([86.5, 5.6, 5.5, 84, 6.4, -22, 52], [86, 5.4, 4, 84, 6.4, -22, 52], sm(t / d))); });
S(9, (t, d) => { mood('day'); Sit(dash, 109.2, -23.5, PI / 2, RDY); const k = ramp(t, 0.5, 0.5); dash.aR.sh.rotation.set(-1.5, 0, 0); dash.aL.sh.rotation.set(-1.5, 0, 0); BALL.visible = true; BALL.position.set(113, lerp(3.6, 0.85, k * k), -23.55 + 0.0); cam(mixv([113.6, 3.4, -13.4, 111.3, 2.1, -23.6, 46], [113.2, 3.2, -14.2, 111.3, 2.1, -23.6, 46], sm(t / d))); }, 'Our', 1);
S(9, (t, d) => { mood('day'); SUNF.userData.hd.rotation.x = 0.5 + sin(t * 1.6) * 0.06; cam(mixv([118.1, 1.4, -12, 119, 6.4, -21, 56], [118.3, 1.3, -13.2, 119, 6.8, -21, 56], sm(t / d))); }, 'the', 1);
S(9, (t, d) => { mood('day'); for (const [c, x, z] of [[k2, 117.4, -15.8], [k1, 120.6, -12.2]]) { Sit(c, x, z, PI + (119 - x) * 0.12, RDY); face(c, 'shock'); c.neck.rotation.x = -0.5; c.body.rotation.z = sin(t * 30 + x) * 0.012; } cam(mixv([119, 8.4, -19.4, 119, 3.2, -14.2, 66], [119, 8.1, -19.1, 119, 3.2, -14.2, 64], sm(t / d))); }, 'and');
// 10 Nobody remembers why. There's just a sign on every corner. No standing. Any time.
S(10, (t, d) => { mood('day'); Sit(t2, 9, -8.9, 0.2); shrug(t2, t); face(t2, 'flat'); wide(t2, t, d, 11.5, { ty: -1.4 }); });
const sgn = (a, b) => (t, d) => { mood('day'); Sit(t2, 9, -8.9, 0.2); shrug(t2, t); face(t2, 'flat'); cam(mixv(a, b, eo(t / d))); };
S(10, sgn([14.8, 3.8, 3.4, 13.2, 3.4, -10.9, 34], [14.4, 3.7, 2.2, 13.2, 3.4, -10.9, 34]), "There's");
S(10, sgn([13.7, 3.9, 1.8, 13.2, 3.55, -10.9, 30], [13.7, 3.9, 1.2, 13.2, 3.55, -10.9, 30]), 'No');
S(10, sgn([13.6, 3.4, 1.0, 13.2, 3.25, -10.9, 30], [13.6, 3.4, 0.4, 13.2, 3.25, -10.9, 30]), 'Any');
// 11 Dash thinks the sky is lower here. Zara thinks legs are just for decoration.
S(11, (t, d) => { mood('day'); Sit(dash, 46, SW, 0.2); pointP(dash, -2.7); dash.neck.rotation.x = -0.45; cam(mixv([48.4, 1.9, 2.2, 46.2, 4.4, SW, 48], [48, 1.8, 1.4, 46.2, 4.6, SW, 48], sm(t / d))); });
const legs = (t, f = 'flat') => { Sit(zara, -64, SW, 0, SWY, { legs: 0 }); face(zara, f); zara.neck.rotation.x = 0.35; zara.lR.sh.rotation.x = -PI / 2 - Math.max(0, sin(t * 5)) * 0.14; zara.lL.sh.rotation.x = -PI / 2 - Math.max(0, -sin(t * 5)) * 0.14; };
S(11, (t, d) => { mood('day'); legs(t); cam(mixv([-57.4, 3.8, -1.6, -63.7, 2.7, -8.2, 46], [-57.8, 3.7, -2, -63.7, 2.7, -8.2, 46], sm(t / d))); }, 'Zara');
// 12 Look at them. So long. For what?
S(12, (t, d) => { mood('day'); legs(t, 'smile'); zara.neck.rotation.x = 0.3 * (1 - ramp(t, 1.0, 0.3)); zara.aR.sh.rotation.set(-1.2, 0, 0.25); zara.aL.sh.rotation.set(-1.2, 0, -0.25); cam(mixv([-58.2, 3.9, -2.4, -63.8, 2.9, -8.2, 44], [-58.6, 3.9, -2.8, -63.8, 3, -8.2, 44], sm(t / d))); });
// 13 Then last Tuesday, my kite got stuck on top of the fence.
const MXK = -8.75, KX = MXK + 1.3, MZK = -9.15;
const kite = () => { KITE.visible = true; KITE.position.set(KX, 6.5, -11.28); KITE.rotation.set(0.5, 0, 0.35); KITE.scale.setScalar(1); };
const under = (t, up = 0, f = 'flat') => { kite(); Sit(milo, MXK, MZK, PI / 2); face(milo, f); milo.neck.rotation.set(-0.4, -0.25, 0); if (up) { milo.aR.sh.rotation.set(-2.85 * up, 0, 0.05 * up); milo.aR.el.rotation.x = -0.05; } };
S(13, (t, d) => { mood('day'); under(t, 0, 'sad'); cam(mixv([-3.7, 4.6, 1.5, -8.1, 4.5, -11.4, 50], [-4.3, 4.4, 0, -8.1, 4.6, -11.4, 50], sm(t / d))); });
// 14 I reached. I stretched. I was this close.
S(14, (t, d) => { mood('day'); under(t, ramp(t, 0.05, 0.35)); cam(mixv([-3.1, 4, -2.4, -8.4, 4.4, -10.4, 46], [-3.5, 4, -3, -8.4, 4.5, -10.4, 46], sm(t / d))); });
S(14, (t, d) => { mood('day'); under(t, 1); milo.aR.sh.rotation.x = -2.85 - Math.abs(sin(t * 9)) * 0.05; cam(mixv([-3.5, 4.6, -3.4, -8.3, 4.9, -10.4, 40], [-3.9, 4.7, -4, -8.3, 5, -10.4, 40], sm(t / d))); }, 'I', 1);
S(14, (t, d) => { mood('day'); under(t, 1); milo.aR.sh.rotation.x = -2.85 - Math.abs(sin(t * 9)) * 0.05; cam(mixv([-5.3, 5.4, -5, -7.9, 5.3, -11, 30], [-5.6, 5.4, -5.6, -7.9, 5.3, -11, 28], eo(t / d))); }, 'I', 2);
// 15 So I looked left. I looked right. And I stood up.
S(15, (t, d) => { mood('day'); under(t, 0); milo.neck.rotation.set(0, -0.7 * ramp(t, 0.1, 0.25), 0); cu(milo, t, d, { dist: 7.6, yaw: -0.2, push: 0.4 }); });
S(15, (t, d) => { mood('day'); under(t, 0); milo.neck.rotation.set(0, -0.7 + 1.2 * ramp(t, 0, 0.25), 0); cu(milo, t, d, { dist: 7.6, yaw: -0.2, push: 0.4 }); }, 'I', 1);
const up = (k, f = 'happy') => { kite(); rise(milo, k, MXK, MZK, PI / 2); face(milo, f); };
S(15, (t, d) => { mood('day'); up(ramp(t, 0.35, 0.55), 'smile'); milo.neck.rotation.y = -0.45; cam(mixv([-2.5, 1.3, -4.6, -8.3, 3.2, -9.4, 52], [-2.7, 1.2, -5, -8.1, 4.4, -9.4, 52], sm((t - 0.3) / 0.7))); }, 'And');
// 16 It was amazing. Everything has a top! Fences. Hedges. Mister Pell.
S(16, (t, d) => { mood('day'); up(1); for (const [l, sg] of [[milo.aR, 0.14], [milo.aL, -0.3]]) { l.sh.rotation.set(-2.85 + sin(t * 9) * 0.06, 0, sg); l.el.rotation.x = -0.1; } milo.neck.rotation.y = -0.45 + sin(t * 2.5) * 0.25; cam(mixv([-2.1, 1.6, -5, -7.9, 4.7, -9.4, 50], [-2.5, 1.5, -5.4, -7.9, 4.8, -9.4, 50], sm(t / d))); });
S(16, (t, d) => { mood('day'); up(1); milo.neck.rotation.y = -0.25; pointP(milo, -1.4); cu(milo, t, d, { dist: 7.4, yaw: -0.45, up: -0.4 }); }, 'Everything');
S(16, (t, d) => { mood('day'); up(1); milo.aR.sh.rotation.set(-2.85, 0, 0.05); milo.neck.rotation.set(-0.3, 0.5, 0); cam(mixv([KX + 0.8, 10.6, -6.6, KX, 5.7, -11.2, 40], [KX + 0.6, 10, -7, KX, 5.7, -11.2, 40], eo(t / d))); }, 'Fences');
S(16, (t, d) => { mood('day'); Crawl(t1, -50, SW, PI / 2, SWY, 0.6, -0.85 - 0.5 * ramp(t, 0.3, 0.3)); face(t1, 'shock'); cam(mixv([-47.6, 8.4, -5.4, -49.2, 1.8, SW, 40], [-47.8, 7.6, -5.8, -49.2, 1.8, SW, 40], eo(t / d))); }, 'Mister');
// 17 Then the whole street went quiet.
const MST = [MXK + 1, MZK];                                          // where Milo stands
const CROWD = [[zara, -12.6, -3.4], [dash, -8.1, -2.4], [mom, -3.6, -3.6], [mail, -1.6, -8.5], [gran, -15.2, -7.6]];
const kiteUp = () => { milo.aR.sh.rotation.set(-2.8, 0, 0.3); milo.aR.el.updateWorldMatrix(true, false); const p = milo.aR.el.localToWorld(new THREE.Vector3(0, -2.7, 0)); KITE.visible = true; KITE.position.copy(p); KITE.rotation.set(0, 0.4, 0.2); KITE.scale.setScalar(0.8); };
const hush = (t, o = {}) => { A(milo, MST[0], MST[1], o.ry ?? 0.5, SWY); face(milo, o.mf || 'smile'); CH.milo.visible = true; CH.milo.position.set(MXK - 1.7, SWY, MZK); CH.milo.rotation.set(0, PI / 2, 0); milo.root.updateMatrixWorld(true); kiteUp();
  for (const [c, x, z] of CROWD) { Sit(c, x, z, lookAtY(x, z, MST[0], MST[1]), z > -6 ? RDY : SWY); face(c, 'shock'); c.neck.rotation.x = c === zara ? 0 : -0.28; } HANDL.visible = false; };
S(17, (t, d) => { mood('day'); shadowHalf = 36; hush(t); cam(mixv([-8.2, 15, 15.5, -8.3, 2.4, -6.2, 52], [-8.2, 14.2, 14.5, -8.3, 2.4, -6.2, 52], sm(t / d))); });
// 18 Oh no. He's taller than her.
S(18, (t, d) => { mood('day'); hush(t); for (let i = 0; i < 5; i++) { const k = Math.min(1, Math.max(0, (t - 0.1 - i * 0.12) / 0.6)), e = FLY[i]; e.visible = true; e.position.set(-4.3 + sin(i * 2) * 0.3, lerp(2.3, 0.34 + i * 0.03, k * k), -7.0 + sin(i * 3.1) * 0.22); e.rotation.set(k < 1 ? k * 5 + i : 0, i * 1.3, k < 1 ? k * 3 : 0); } mail.neck.rotation.y = 0.35; mail.aR.sh.rotation.set(-1.3, 0, 0.1); cu(mail, t, d, { dist: 7.6, yaw: 0.9, push: 0.5 }); });
// 19 Taller than who?
S(19, (t, d) => { mood('day'); hush(t, { mf: 'flat' }); milo.neck.rotation.z = 0.12; cu(milo, t, d, { dist: 7.6, yaw: -0.35, ty: -0.2 }); });
// 20 That's when I heard it.   (HONK)
S(20, (t, d) => { mood('day'); hush(t, { mf: 'flat' }); milo.neck.rotation.y = 0.75 * ramp(t, 0.35, 0.3); cu(milo, t, d, { dist: 7.6, yaw: -0.35, ty: -0.2, push: 1.2 }); });
const HONK1 = LN[20].end + 0.3;
S(20, (t, d, w, T) => { mood('day'); shadowHalf = 40; const h = pulse(T, HONK1, 0.5); goose(34, RDY, 0.6, -PI / 2 + 0.45, { angry: 0.5, honk: h, neck: -h * 0.25, flap: h * 0.6 }); cam(mixv([10, 3.2, 3.4, 34, 3.1, 0.6, 26], [13, 3.2, 3.2, 34, 3.1, 0.6, 22], eo(t / d))); }, 'it');
// 21 A goose. A very tall, very angry goose. Wearing a sash. It said, Mayor.
const G1 = [14, -1];
S(21, (t, d) => { mood('day'); goose(G1[0], RDY, G1[1], 0.35, { angry: 0.4 }); cam(mixv([16.6, 1.5, 8.4, 14.2, 2.9, -1, 48], [16.2, 1.5, 7.6, 14.2, 3, -1, 48], sm(t / d))); });
S(21, (t, d) => { mood('day'); goose(G1[0], RDY, G1[1], 0.35, { angry: 0.75 + sin(t * 30) * 0.03, flap: 0.25 + sin(t * 22) * 0.1 }); cam(mixv([16, 2.2, 6.4, 14.3, 1.6, -1, 40], [15.6, 3.6, 5.6, 14.5, 4.1, -0.2, 34], sm(t / d))); }, 'A', 1);
const sashCu = (a, b) => (t, d) => { mood('day'); goose(G1[0], RDY, G1[1], 0.2, { angry: 0.15 }); const p = wpos(GOOSE.userData.sash); cam(mixv([p.x + 1.4, p.y + 0.5, p.z + a, p.x + 0.2, p.y, p.z + 0.9, 30], [p.x + 1.2, p.y + 0.4, p.z + b, p.x + 0.2, p.y, p.z + 0.9, 30], eo(t / d))); };
S(21, sashCu(8.4, 7.4), 'Wearing'); S(21, sashCu(5.6, 5), 'It');
// 22 See, the law says the mayor has to be the tallest one in town. And she got elected in nineteen eighty-seven.
S(22, (t, d) => { mood('day'); cam(mixv([37.8, 4.6, 3.2, 36.9, 4.3, -12.8, 44], [37.6, 4.5, 1.6, 36.9, 4.4, -12.8, 44], sm(t / d))); });
S(22, (t, d) => { mood('day'); goose(36.9, SWY, -8.4, 0.1, { neck: -0.1 - 0.05 * sin(t * 3) }); Sit(t2, 33.6, SW, 0.25); Sit(painter, 40.2, SW, -0.25); for (const c of [t2, painter]) { c.neck.rotation.x = -0.3; c.neck.rotation.y = c === t2 ? 0.5 : -0.5; face(c, 'flat'); } cam(mixv([37.3, 4.3, 5.6, 36.9, 3.3, SW, 50], [37.2, 4.2, 4.6, 36.9, 3.3, SW, 50], sm(t / d))); }, 'tallest');
S(22, (t, d) => { mood('day'); renderer.domElement.style.filter = 'sepia(0.85) contrast(1.05) brightness(1.05)'; put(PODIUM, 56, 0, -13.4); const h = pulse(t, 0.6, 0.5); goose(56, 2.2, -13.4, 0, { honk: h, flap: 0.5 + sin(t * 9) * 0.4, neck: -0.1 });
  for (const [c, x, z, s, y] of [[t1, 53.9, -7.5, 1, SWY], [mom, 59, -8.9, -1, SWY]]) { A(c, x, z, PI + s * 0.25, y); armsUpP(c, 0.85, sin(t * 11 + x) * 0.14); c.air = Math.abs(sin(t * 8 + x)) * 0.25; } cam(mixv([56.4, 6.4, 7, 56, 5.6, -13.4, 54], [56.3, 6.2, 5.8, 56, 5.8, -13.4, 54], sm(t / d))); }, 'And');
// 23 So for almost forty years, everybody just sat down. It was easier than another election.
const ROW = [[mom, 7.2], [t2, 12.8]];
S(23, (t, d) => { mood('day'); ROW.forEach(([c, x], i) => { rise(c, 1 - ramp(t, 1.0 + i * 0.55, 0.4), x, -9, (10 - x) * 0.05); face(c, t > 1.2 + i * 0.55 ? 'smile' : 'flat'); }); cam(mixv([10.4, 5, 10.6, 10, 3, -9, 54], [10.3, 4.8, 9.6, 10, 3, -9, 54], sm(t / d))); });
S(23, (t, d) => { mood('day'); ROW.forEach(([c, x]) => { Sit(c, x, -9, (10 - x) * 0.05); shrug(c, t); face(c, 'smile'); }); goose(15.5 - t * 2.4, RDY, -3.4, -PI / 2, { walk: t * 9, neck: -0.12 }); cam(mixv([10.3, 4.8, 9.6, 10, 3, -8.4, 54], [10.2, 4.7, 9.2, 10, 3, -8.4, 54], sm(t / d))); }, 'It');
// 24 And now the tallest one in town was me. Which made me...
const trio = (t, mf = 'flat') => { Sit(zara, 20.6, -1.6, 0.2, RDY); face(zara, 'smile'); zara.neck.rotation.y = -0.25; goose(23.6, RDY, -1.6, 0.15, { angry: 0.35, look: -0.7, nod: -0.25 }); A(milo, 26.8, -1.6, -0.25, RDY); face(milo, mf); milo.neck.rotation.set(0.25, 0.5, 0); };
S(24, (t, d) => { mood('day'); trio(t); cam(mixv([24.2, 4.2, 14, 23.7, 3.3, -1.6, 50], [24.1, 4.1, 12.6, 23.7, 3.3, -1.6, 50], sm(t / d))); });
S(24, (t, d) => { mood('day'); trio(t, 'shock'); milo.neck.rotation.set(0, 0, 0); cu(milo, t, d, { dist: 7.4, yaw: 0.25, push: 1.0 }); }, 'Which');
// 25 Mayor Milo!
S(25, (t, d) => { mood('day'); trio(t); armsUpP(zara, 1, sin(t * 12) * 0.12); zara.neck.rotation.y = 0; cu(zara, t, d, { dist: 8.4, yaw: 0, ty: -0.3, fov: 40 }); });
// 26 The goose did not agree.
S(26, (t, d) => { mood('day'); const k = ramp(t, 0.5, 0.25); goose(23.6, RDY, -1.6, 0.2, { angry: 0.5 + 0.5 * k, flap: k * (0.7 + sin(t * 26) * 0.3), honk: pulse(t, 0.55, 0.5) }); const p = wpos(GOOSE.userData.hd); cam(mixv([24.6, 4.5, 6, p.x, 4.3, p.z, 40], [24.4, 4.1, 4.6, p.x, p.y + 0.1, p.z, 40], eo(t / d))); });
// 27 She chased me past the bakery. Past the school. Twice around town hall.
const chase = (x, dir, t, gap = 5.6, mf = 'shock', gy = RDY, z = -2) => { A(milo, x, z, dir * PI / 2, gy); runP(milo, t, 13); face(milo, mf); goose(x - dir * gap, gy, z, dir * PI / 2, { walk: t * 22, angry: 0.85, flap: 0.6 + sin(t * 30) * 0.4 }); };
S(27, (t, d) => { mood('day'); shadowHalf = 34; const x = -2 + t * 11; chase(x, 1, t); cam([x + 1.6, 3.8, 13.5, x - 2.6, 3.4, -2, 54]); });
S(27, (t, d) => { mood('day'); shadowHalf = 34; const x = 96 - t * 11; chase(x, -1, t); cam([x - 1.6, 3.8, 13.5, x + 2.6, 4.6, -2, 56]); }, 'Past', 1);
const loop = (a) => [55.5 + Math.cos(a) * 4.6, -14.1 + Math.sin(a) * 2.0];
S(27, (t, d) => { mood('day'); shadowHalf = 60; const a0 = PI / 2 + 0.5 - t / d * TAU2 * 2, [mx, mz] = loop(a0), [gx, gz] = loop(a0 + 2.2); A(milo, mx, mz, PI - a0, 0); runP(milo, t, 13); face(milo, 'shock'); goose(gx, 0, gz, PI - a0 - 2.2, { walk: t * 22, angry: 0.85, flap: 0.8 }); cam(mixv([55.5, 15, 7.5, 55.5, 4.2, -15, 50], [55.5, 14, 6.5, 55.5, 4.2, -15, 50], sm(t / d))); }, 'Twice');
// 28 I had never run before. Running is great! You go so fast. I don't know why we stopped.
const run = (t, x, mf = 'happy', gap = 6.2) => chase(x, 1, t, gap, mf, RDY, -2);
S(28, (t, d) => { mood('day'); const x = -70 + t * 11; run(t, x); cam([x + 6.2, 4.7, 4.4, x + 0.6, 4.6, -2, 40]); });
S(28, (t, d) => { mood('day'); const x = -52 + t * 11; run(t, x); armsUpP(milo, 1, sin(t * 13) * 0.12); cam([x + 7.5, 3.4, 8, x - 1.4, 3.6, -2, 54]); }, 'Running');
S(28, (t, d) => { mood('day'); shadowHalf = 40; const x = -40 + t * 15; run(t, x, 'happy', 6.6); for (const [c, cx] of [[k2, -36.6], [t2, -27.4], [dash, -21.2], [zara, -13.2]]) { Sit(c, cx, SW, 0.2); face(c, 'shock'); c.neck.rotation.y = Math.max(-0.28, Math.min(0.28, (x - cx) * 0.1)); } cam([x + 3, 3.9, 13.5, x - 2.4, 3.4, -3, 56]); }, 'You');
S(28, (t, d) => { mood('day'); const x = -84 + t * 11; run(t, x); Crawl(t1, -76 + t * 0.7, SW, PI / 2, SWY, t * 4.4, -0.85); face(t1, 'flat'); t1.neck.rotation.y = -0.5; cam(mixv([-71, 3.6, 11.5, -74.6, 3, -5, 54], [-71.4, 3.5, 10.5, -74.6, 3, -5, 54], sm(t / d))); }, 'I', 1);
// 29 She cornered me against the fence. I thought, this is it. Bitten by the government.
const CNR = [FENCE.x, -10.35];
const corner = (t, gz, o = {}) => { A(milo, CNR[0], CNR[1], o.mry ?? 0, SWY); spread(milo, 0.75); face(milo, o.mf || 'shock'); milo.body.rotation.z = sin(t * 30) * 0.01; goose(CNR[0] + (o.gx ?? 0.2), gz < -6.4 ? SWY : RDY, gz, PI + (o.gry ?? 0), { angry: o.angry ?? 0.8, walk: o.walk, flap: o.flap ?? 0.3, sash: o.sash, held: o.held, nod: o.nod, neck: o.neck, honk: o.honk }); };
S(29, (t, d) => { mood('day'); corner(t, lerp(1.5, -3.4, sm(t / d)), { walk: t * 8 }); cam(mixv([-4.6, 5.2, 5.4, -8.2, 3.4, -9, 52], [-5, 5, 4.4, -8.2, 3.4, -9, 52], sm(t / d))); });
S(29, (t, d) => { mood('day'); corner(t, -3.4); cu(milo, t, d, { dist: 7.2, yaw: 0.3, push: 1.2 }); }, 'I');
S(29, (t, d) => { mood('day'); corner(t, -5.2, { gx: 0, angry: 1, flap: 0.5, neck: 0.1 }); const p = wpos(GOOSE.userData.hd); cam(mixv([CNR[0] + 0.5, 3.9, -10.6, p.x, p.y + 0.15, p.z, 50], [CNR[0] + 0.4, 3.8, -10.0, p.x, p.y + 0.15, p.z, 46], eo(t / d))); milo.root.visible = false; cast = cast.filter(c => c !== milo); }, 'Bitten');
// 30 But she didn't bite. She took off the sash. And she dropped it at my feet.
const twoG = (t, d) => cam(mixv([-1.4, 4.6, -1.2, -8, 3.5, -8.2, 48], [-1.8, 4.5, -1.6, -8, 3.5, -8.2, 48], sm(t / d)));
S(30, (t, d) => { mood('day'); const k = ramp(t, 0.15, 0.6); corner(t, -5.3, { angry: 1 - k, flap: 0.5 * (1 - k), gry: -0.3 }); face(milo, k > 0.6 ? 'flat' : 'shock'); twoG(t, d); });
S(30, (t, d) => { mood('day'); const k = ramp(t, 0.2, 0.5), k2 = ramp(t, 0.8, 0.4); corner(t, -5.3, { angry: 0, flap: 0, gry: -0.3, nod: 0.9 * k * (1 - k2), sash: k2 < 0.3, held: k2 >= 0.3 }); face(milo, 'flat'); spread(milo, 0.3); twoG(t, d); }, 'She', 1);
const SASHP = [CNR[0] + 0.1, -8.75];
S(30, (t, d) => { mood('day'); A(milo, CNR[0], CNR[1], 0, SWY); milo.neck.rotation.x = 0.4; const k = ramp(t, 0.1, 0.35); put(SASHG, SASHP[0], SWY + lerp(1.2, 0, k * k), SASHP[1], 0.15); cam(mixv([SASHP[0], 7.4, SASHP[1] + 1.6, SASHP[0], 0.3, SASHP[1] - 0.5, 44], [SASHP[0], 6.6, SASHP[1] + 1.5, SASHP[0], 0.3, SASHP[1] - 0.5, 44], eo(t / d))); }, 'And');
// 31 Then she honked, once, and waddled off toward the pond. Like she'd been waiting forty years for somebody to take the job.
S(31, (t, d, w) => { mood('day'); const h = pulse(t, w('honked') - 0.05, 0.45); corner(t, -5.3, { angry: 0, flap: h * 0.4, gry: -0.5, sash: false, honk: h, neck: -h * 0.2 }); put(SASHG, SASHP[0], SWY, SASHP[1], 0.15); face(milo, 'flat'); spread(milo, 0.3); const p = wpos(GOOSE.userData.hd); cam(mixv([-3.4, 4.6, -1.4, p.x, p.y - 0.3, p.z, 40], [-3.8, 4.6, -1.8, p.x, p.y - 0.3, p.z, 40], sm(t / d))); });
S(31, (t, d) => { mood('dusk'); shadowHalf = 40; const x = 96 + t * 1.5; goose(x, RDY, -0.6, PI / 2, { walk: t * 6.5, sash: false, neck: -0.1 }); cam(mixv([x - 11, 2.8, 2.6, x + 10, 3.4, -1.4, 40], [x - 12.5, 3, 3.2, x + 10, 3.4, -1.4, 40], sm(t / d))); }, 'and');
const holdSash = (f = 'flat') => { A(milo, -7.4, -8.9, 0.6, SWY); face(milo, f); milo.aR.sh.rotation.set(-1.2, 0, 0.5); milo.aR.el.rotation.x = -0.3; SASHH.visible = true; SASHH.rotation.x = 1.5; };
S(31, (t, d) => { mood('dusk'); holdSash(); milo.neck.rotation.set(0.3 * (1 - ramp(t, 1.6, 0.5)), 0.45 * ramp(t, 1.6, 0.5), 0); cam(mixv([-2.2, 4.2, 3, -5.9, 3.1, -8.9, 48], [-2.6, 4.2, 2, -5.9, 3.2, -8.9, 46], sm(t / d))); }, 'Like');
// 32 So now I'm the mayor. I have a desk. I get four hundred letters a day. Mister Pell wants wheels banned. Mochi wants a law against bedtime.
const DK = [TH, -12.6];
S(32, (t, d) => { mood('day'); A(milo, TH, -14.5, 0.1, 0); MSASH.visible = true; face(milo, 'flat'); cam(mixv([TH + 1.6, 2, -5.4, TH, 4.6, -15.5, 52], [TH + 1.4, 2, -6.2, TH, 4.6, -15.5, 52], sm(t / d))); });
const desk = (t, f = 'flat', n = 0) => { put(DESK, DK[0], 0, DK[1]); Sit(milo, DK[0], DK[1] - 2.0, 0, 0); MSASH.visible = true; face(milo, f); milo.aR.sh.rotation.set(-1.1, 0, 0.06); milo.aL.sh.rotation.set(-1.1, 0, -0.06); milo.aR.el.rotation.x = milo.aL.el.rotation.x = -0.47; if (n) { put(PILE, DK[0] + 0.2, 1.92, DK[1] + 0.72); PILE.scale.z = 0.7; PILE.children.forEach((e, i) => e.visible = i < n); armsUpP(milo, 0.9, sin(t * 16) * 0.1); milo.aR.el.rotation.x = milo.aL.el.rotation.x = -0.2; } };
const deskCam = (t, d, a = 10.5, b = 9.5) => cam(mixv([DK[0] + 1.2, 4.4, DK[1] + a, DK[0], 2.7, DK[1] - 0.8, 50], [DK[0] + 1, 4.2, DK[1] + b, DK[0], 2.7, DK[1] - 0.8, 50], sm(t / d)));
S(32, (t, d) => { mood('day'); desk(t, 'smile'); deskCam(t, d); }, 'I', 0);
S(32, (t, d) => { mood('day'); const n = Math.floor(46 * sm(t / (d * 0.85))); desk(t, n > 20 ? 'shock' : 'flat', Math.max(1, n)); for (let i = 0; i < 10; i++) { const k = ((t * 1.7 + i * 0.1) % 1), e = FLY[i]; e.visible = t < d * 0.85; e.position.set(DK[0] + 0.2 + sin(i * 2.2) * 1.4, lerp(8.2, 3.6, k), DK[1] + 0.5 + sin(i * 3.7) * 0.4); e.rotation.set(k * 6 + i, i, k * 4); } milo.neck.rotation.x = -0.25; deskCam(t, d, 9.5, 8.8); }, 'I', 1);
const letter = (L) => (t, d) => { mood('day'); put(L, 20, 121 + sin(t * 2) * 0.04, 40, 0, 1); L.rotation.z = sin(t * 1.4) * 0.03 - 0.03; cam(mixv([20, 120, 53.6, 20, 120, 40, 30], [20, 120, 52.4, 20, 120, 40, 30], eo(t / d))); };
S(32, letter(LET_PELL), 'Mister'); S(32, letter(LET_MOCHI), 'Mochi');
// 33 Everybody's allowed to stand up now. Nobody does.
const okSigns = () => { NOSTAND.forEach(s => s.visible = false); OKSTAND.forEach(s => s.visible = true); };
S(33, (t, d) => { mood('day'); okSigns(); cam(mixv([14.6, 3.7, 2.8, 13.2, 3.4, -10.9, 32], [14.2, 3.6, 1.6, 13.2, 3.4, -10.9, 32], eo(t / d))); });
S(33, (t, d) => { mood('day'); okSigns(); shadowHalf = 40; street(t, 0.6); streetCam(t, d); }, 'Nobody');
// 34 Have you felt this chair?
S(34, (t, d) => { mood('day'); okSigns(); Sit(gran, 30, -9.1, 0.35); face(gran, 'granny'); gran.neck.rotation.z = 0.1; gran.aR.sh.rotation.set(-0.5, 0, 0.6); gran.aR.el.rotation.x = -0.6 + sin(t * 8) * 0.12; cam(mixv([33.6, 3.6, -1.3, 30.3, 3.1, -9.1, 44], [33.2, 3.6, -2.3, 30.3, 3.3, -9.1, 42], sm(t / d))); });
// 35 I tried to give the sash back. But she's retired. She has a tiny sun hat now.
const swim = (t) => goose(POND.x + 1 + sin(t * 0.5) * 0.6, -1.62 + sin(t * 2) * 0.03, POND.z + 1.5, 2.4 + t * 0.12, { swim: true, sash: false, hat: true, neck: -0.12 });
S(35, (t, d) => { mood('day'); shadowHalf = 40; goose(POND.x - 2.6, -1.62 + sin(t * 2) * 0.03, POND.z + 0.6, -1.2 - t * 0.1, { swim: true, sash: false, hat: true, neck: -0.12 }); A(milo, POND.x - 5.6, POND.z + 11.5, 2.75, 0); MSASH.visible = false; face(milo, 'sad'); milo.aR.sh.rotation.set(-1.45, 0, 0.25); SASHH.visible = true; SASHH.rotation.x = 1.45; cam(mixv([POND.x + 2.2, 3.6, POND.z - 5.5, POND.x - 3.2, 3.3, POND.z + 6, 46], [POND.x + 2, 3.5, POND.z - 4.5, POND.x - 3.2, 3.3, POND.z + 6, 46], sm(t / d))); });
const gcu = (a, b) => (t, d) => { mood('day'); swim(t); const p = wpos(GOOSE.userData.hd); cam(mixv([p.x - 3.4, a[0], p.z + a[1], p.x, p.y + a[2], p.z, a[3]], [p.x - 3, b[0], p.z + b[1], p.x, p.y + b[2], p.z, b[3]], sm(t / d))); };
S(35, gcu([3.6, 11, -1.3, 44], [3.4, 10, -1.2, 44]), 'But'); S(35, gcu([4.0, 6.4, 0.35, 34], [3.9, 5.4, 0.4, 32]), 'She', 0);
// 36 She does send me a postcard, every single week. They all say the same thing.   (HONK)
S(36, (t, d) => { mood('day'); desk(t, 'smile', 30); milo.aL.sh.rotation.set(0, 0, -0.1); milo.aL.el.rotation.x = 0; milo.aR.sh.rotation.set(-2.2, 0, 0.25); milo.aR.el.rotation.x = -0.3; milo.aR.el.updateWorldMatrix(true, false); const p = milo.aR.el.localToWorld(new THREE.Vector3(0, -2.1, 0.1)); put(PCARD, p.x, p.y, p.z, PI + 0.25, 0.62); milo.neck.rotation.set(-0.15, -0.35, 0); deskCam(t, d, 9, 8.2); });
const HONK2 = LN[36].end + 0.45;
S(36, (t, d, w, T) => { mood('day'); const h = pulse(T, HONK2, 0.5); put(PCARD, 20, 120.7, 40, 0, 1 + h * 0.06); PCARD.rotation.z = -0.04 + sin(T * 60) * 0.02 * h; cam(mixv([20, 120, 55, 20, 120, 40, 30], [20, 120, 53.4, 20, 120, 40, 30], eo(t / d))); }, 'They');

shots.sort((a, b) => a.t - b.t); shots[0].t = 0;

// ---------- per-frame driver ----------
const capEl = document.getElementById('cap');
const WORDS = LINES.flatMap(l => l.words);
function caption(t) {
  let cur = null; for (const w of WORDS) { if (w.s <= t + 1e-4) cur = w; else break; }
  const idx = cur ? WORDS.indexOf(cur) : -1, next = WORDS[idx + 1];
  if (!cur || (t > cur.e + 0.45 && (!next || next.s - cur.e > 0.5))) { capEl.style.display = 'none'; return; }
  const txt = cur.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if (!txt) { capEl.style.display = 'none'; return; }
  const f = Math.round((t - cur.s) * 30), sc = [0.8, 1.1, 1.06][f] || 1;
  capEl.style.display = 'block'; capEl.textContent = txt; capEl.style.fontSize = (W * 0.092) + 'px'; capEl.style.webkitTextStroke = (W * 0.02) + 'px #101018';
  capEl.style.textShadow = `0 ${W * 0.006}px ${W * 0.012}px rgba(0,0,0,0.55)`; capEl.style.transform = `translate(-50%,-50%) scale(${sc})`;
}
// whoever is speaking nods on each word and opens their mouth
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom, pell: () => t1 }, MILO_TALKS = new Set([19]);
const MOUTH = { gran: 'grannyshock', dash: 'coolshock', mailman: 'stacheshock', zara: 'happy', mochi: 'happy', milo: 'shock', mom: 'happy', pell: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; if (open) setFace(c, MOUTH[l.spk]); }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(1); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = false; miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; mochiDoor.rotation.y = 0; mochiGlow.visible = true; OUTM.color.set('#0b1326'); padlock.visible = false; pellEyes.visible = false; tablePaper.visible = false;
  storyReset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t, t);
  speak(t);
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t); window.SHOTI = shots.map(s => s.i);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
// thumbnail still: Milo on his feet in front of the sign, a seated friend staring up at him
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; }); storyReset(); mood('day'); _T = 0.4;
  A(milo, 14.9, -8.8, -0.1, SWY); face(milo, 'happy'); armsUpP(milo, 1); milo.aR.sh.rotation.z = 0.22; milo.aL.sh.rotation.z = -0.22;
  Sit(zara, 11.7, -5.6, 0.85, SWY); face(zara, 'shock'); zara.neck.rotation.set(-0.3, 0.1, 0);
  NOSTAND[1].position.x = 12.2; NOSTAND[1].position.z = -11.6; NOSTAND[1].position.y += 5.0;
  cast.forEach(c => { if (!c.floating) ground(c); }); capEl.style.display = 'none'; shadowHalf = 30; cam([13.3, 2.4, 4.8, 13.3, 4.7, -9, 50]); renderer.render(scene, camera); return 'ok'; };
window.renderAt(0);
window.__ready = true;
