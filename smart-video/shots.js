// ====================== BEING SMART IS AGAINST THE RULES: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth, off = 0) => shots.push({ t: (word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06) + off, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });
const MX = -24, ROAD = 0.13, WALK = 0.3, YRD = 0.12, SCH = 0.2;
const shake = (c, t, f = 9, a = 0.4) => { c.neck.rotation.y = sin(t * f) * a; };
// ---------- the classroom ----------
const KIDS = ['mochi', 'dash', 'zara', 'milo', 'k1', 'k2'];
const cls = (i = 0) => { mood('day'); shadowHalf = 30; fill(620, 9, 2, i); };
// seat the class; `f` is one face for everybody or a map of faces, `look` turns every head (radians, + = towards the door side)
function klass(f = 'smile', look = 0, skip = []) { for (const k of KIDS) { if (skip.includes(k)) continue; const c = seat(k); face(c, typeof f === 'string' ? f : (f[k] || f.all || 'smile')); c.neck.rotation.y = c === zara ? look * 0.5 : look; } }
const writing = (c, t, ph = 0) => { c.neck.rotation.x = 0.32 + sin(t * 2 + ph) * 0.03; };
const PB = [620, 6.6];
const pell = (f = 'flat', x = PB[0], z = PB[1], ry = PI) => { A(t1, x, z, ry, 0); face(t1, f); return t1; };
// camera presets
const frontCam = (t, d, o = {}) => cam(mixv([608.6, 9.6 + (o.y ?? 0), 8.9, 620.6, 2.6, -5.2, o.fov ?? 52], [609.4, 9.2 + (o.y ?? 0), 8.7, 620.6, 2.6, -5.2, o.fov ?? 52], sm(t / d)));
const boardCam = (t, d, o = {}) => cam(mixv([620.6, 6.0, -9.4, 620 + (o.tx ?? 0), 7.2 + (o.ty ?? 0), 9.7, o.fov ?? 50], [620.4, 6.0, -8.2, 620 + (o.tx ?? 0), 7.2 + (o.ty ?? 0), 9.7, o.fov ?? 50], sm(t / d)));
const deskCam = (k, t, d, o = {}) => { const x = SEATS[k][0] + (o.dx ?? 0), z = SEATS[k][1]; KID[k]().root.visible = false; cam(mixv([x, 4.75, z + 0.92, x, DESKY, z + 1.86, o.fov ?? 42], [x, 4.5, z + 0.92, x, DESKY, z + 1.86, o.fov ?? 42], eo(t / d))); };
const ruleCam = (t, d, f0 = 46, f1 = 43) => cam(mixv([629.0, 7.0, -6.2, RX, 7.6, 9.8, f0], [629.4, 7.2, -5.0, RX, 7.6, 9.8, f1], sm(t / d)));
const kcu = (k, t, d, o = {}) => { const c = KID[k](), col = SEATS[k][0] < 620 ? 1 : -1, row = SEATS[k][1]; cu(c, t, d, { yaw: row < -1 ? col * 0.5 : col * 0.18, dist: row < -8 ? 9 : 7.5, ...o }); };
const atBoard = (t, f = 'flat', point = 1) => { const c = pell(f, 617.0, 6.9, PI); c.aL.sh.rotation.set(0.25, 0, -1.25 * point); c.aL.el.rotation.set(0, 0, 0); return c; };
// ---------- the bus ----------
const KERB = [80, -3.2];
const busAtSchool = (dx = 0) => { bus(KERB[0] + dx, ROAD, KERB[1], PI / 2); aboard(mail); face(mail, 'smile'); };
const BX = 587, BY = -0.31;                                                                   // the road outside the classroom windows
const busOutside = (z, ry = 0) => { bus(BX, BY, z, ry); aboard(mail); face(mail, 'smile'); };
const seatCam = (t, d) => { const p = BUSG.position, e = new THREE.Euler(0, BUSG.rotation.y, 0), a = new THREE.Vector3(1.75, BFL + 3.9, 1.0).applyEuler(e).add(p), b = new THREE.Vector3(1.55, BFL + 3.7, 0.4).applyEuler(e).add(p), c = new THREE.Vector3(0, BFL + 2.0, -3.3).applyEuler(e).add(p); cam(mixv([a.x, a.y, a.z, c.x, c.y, c.z, 50], [b.x, b.y, b.z, c.x, c.y, c.z, 46], sm(t / d))); };

// 0 In this town, being smart is against the rules.
S(0, (t, d) => { mood('day'); shadowHalf = 40; A(zara, 82.6, -13.2 - t * 1.6, PI, SCH); walkP(zara, t, 5, 0.4); A(dash, 86.0, -10.4 - t * 1.6, PI, t * 1.6 > 1.0 ? SCH : WALK); walkP(dash, t + 1, 5, 0.4); cam(mixv([89.5, 4.2, 4.5, 83.6, 6.6, -21, 54], [88.6, 4.4, 2.5, 83.6, 6.8, -21, 54], sm(t / d))); });
const byGate = (f = 'flat') => { A(milo, 82.2, -8.6, 0.1, WALK); face(milo, f); };
S(0, (t, d) => { mood('day'); byGate('flat'); milo.neck.rotation.y = 0.5 * (1 - ramp(t, 0.1, 0.4)); cam(mixv([84.0, 5.0, 1.0, 80.4, 5.0, -10.4, 46], [83.6, 5.0, 0.2, 80.4, 5.0, -10.4, 46], sm(t / d))); }, 'against');
// 1 You see, every Friday, there's a test. And whoever comes top of the class gets sent away.
S(1, (t, d) => { cls(); chalk(['FRIDAY TEST']); klass('flat'); allPapers('blank'); pell('flat'); frontCam(t, d); });
S(1, (t, d) => { cls(30); klass('flat'); const c = pell('flat', 626.0, 7.4, PI); c.aL.sh.rotation.set(0.2, 0, -1.3); ruleCam(t, d); }, 'And');
// 2 A bus comes. They get on. And nobody has ever come back to say where it goes. Not even a postcard.
S(2, (t, d) => { mood('day'); shadowHalf = 40; busAtSchool(-16 * (1 - eo(t / 1.0))); cam(mixv([92.5, 3.4, 4.2, 80, 4.4, -3.2, 50], [91.5, 3.6, 3.6, 80, 4.4, -3.2, 50], sm(t / d))); });
S(2, (t, d) => { mood('day'); busAtSchool(); aboard(t2, 'top'); face(t2, 'sad'); cam(mixv([85.0, 6.2, -14.8, 78.6, 4.4, -3.2, 50], [84.4, 6.0, -14.0, 78.6, 4.4, -3.2, 50], sm(t / d))); }, 'They', 0, 0.15);
S(2, (t, d) => { mood('day'); shadowHalf = 44; scene.fog.near = 20; scene.fog.far = 95; const x = 84 + t * 9; bus(x, ROAD, -3.2, PI / 2); aboard(mail); aboard(t2, 'top'); face(t2, 'sad'); cam(mixv([72, 4.4, 0.6, x + 2, 4.2, -3.2, 46], [74, 4.6, 0.4, x + 2, 4.2, -3.2, 46], sm(t / d))); }, 'And');
S(2, (t, d) => { mood('day'); A(milo, MX + 1.6, -8.6, 0.25, WALK); face(milo, 'sad'); reachP(milo, 0.45); milo.neck.rotation.x = 0.25; cam(mixv([MX + 5.2, 5.0, 2.4, MX + 2.6, 4.2, -9.4, 50], [MX + 4.8, 5.0, 1.6, MX + 2.6, 4.2, -9.4, 50], sm(t / d))); }, 'Not');
// 3 I just drive.
S(3, (t, d) => { mood('day'); busAtSchool(); mail.aR.sh.rotation.z = 0.12; mail.aL.sh.rotation.z = -0.12; mail.neck.rotation.z = sin(t * 2.4) * 0.1; cam(mixv([89.4, 6.5, -1.9, 81.6, 5.0, -3.2, 36], [88.8, 6.5, -2.1, 81.6, 5.0, -3.2, 36], sm(t / d))); });
// 4 So in this town, everybody fails. On purpose.
const topCam = (t, d) => cam(mixv([620, 13.6, 7.6, 620, 1.8, -3.6, 46], [620, 12.8, 7.0, 620, 1.8, -3.6, 46], sm(t / d)));
S(4, (t, d) => { cls(); klass('smile'); allPapers('zero'); deskCam('dash', t, d); });
S(4, (t, d) => { cls(); klass('smile'); allPapers('zero'); face(milo, 'happy'); kcu('milo', t, d); }, 'On');
// 5 What is two plus two?
S(5, (t, d) => { cls(30); chalk(['2 + 2', '= ?'], { cx: 0.44 }); klass('flat'); atBoard(t); boardCam(t, d); });
// 6 Purple.
S(6, (t, d) => { cls(); klass('smile'); kcu('dash', t, d, { push: 0.5 }); }, undefined, 0, -0.2);
// 106 Zero. Good. Next.
S(106, (t, d, W) => { cls(30); chalk(['2 + 2', '= ?'], { cx: 0.44 }); klass('flat'); const c = atBoard(t, 'flat', 0); c.neck.rotation.x = 0.2 * pulse(t, W('Good'), 0.4); cu(c, t, d, { dist: 7.4, yaw: -0.25, push: 0.4 }); }, undefined, 0, 0.3);
// 7 I spell my own name wrong. Just to be safe.
S(7, (t, d) => { cls(); klass('smile'); paper('milo', 'blank', 'MEELO'); deskCam('milo', t, d); });
S(7, (t, d) => { cls(); klass('smile'); paper('milo', 'blank', 'MEELO'); face(milo, 'happy'); milo.aR.sh.rotation.z = 0.2; milo.aL.sh.rotation.z = -0.2; kcu('milo', t, d, { push: 0.4 }); }, 'Just');
// 8 And Zara studies all week, to make sure she misses every single one.
const study = (t) => { mood('dusk'); fill(618, 6, -1, 55, '#ffd9a0'); const c = seat('zara'); face(c, 'smile'); c.neck.rotation.x = 0.3; BOOKS.visible = true; BOOKS.position.set(SEATS.zara[0] - 1.42, DESKY, SEATS.zara[1] + 1.9); BOOKS2.visible = true; BOOKS2.position.set(SEATS.k1[0] + 0.9, DESKY, SEATS.k1[1] + 1.9); };
S(8, (t, d) => { study(t); paper('zara', 'blank'); cam(mixv([621.2, 4.8, 2.6, 615.9, 3.3, -4.6, 46], [620.6, 4.6, 1.8, 615.9, 3.3, -4.6, 46], sm(t / d))); });
S(8, (t, d) => { study(t); paper('zara', 'zero'); deskCam('zara', t, d); }, 'to');
// 9 You have to know the right answer to get it properly wrong.
S(9, (t, d) => { study(t); paper('zara', 'zero'); zara.neck.rotation.x = 0; kcu('zara', t, d, { push: 0.5 }); });
// 10 Every week, the whole class scores zero. Nobody on top. And the bus goes home empty.
S(10, (t, d) => { cls(30); chalk(['SCORES', 'ZARA  0', 'DASH  0', 'MILO  0', 'PIP  0', 'JUNE  0'], { cx: 0.42, w: 0.6 }); klass('smile'); atBoard(t, 'flat'); boardCam(t, d); });
S(10, (t, d) => { cls(30); chalk(['TOP OF', 'CLASS:', ['NOBODY', '#ffe27a', 1.15]], { cx: 0.42, w: 0.62 }); klass('smile'); atBoard(t, 'sad'); boardCam(t, d, { fov: 46 }); }, 'Nobody');
const busHome = (t, d, x0 = 30) => { mood('day'); shadowHalf = 40; const x = x0 + t * 7; bus(x, ROAD, -3.2, PI / 2); aboard(mail); face(mail, 'smile'); cam(mixv([x + 5.5, 6.6, 13.0, x - 0.4, 4.3, -3.2, 50], [x + 5.0, 6.4, 12.0, x - 0.4, 4.3, -3.2, 50], sm(t / d))); };
S(10, (t, d) => busHome(t, d), 'And');
// 11 It was the perfect system. It had worked for as long as anybody could remember.
S(11, (t, d) => { cls(); klass('happy'); allPapers('zero'); KIDS.forEach((k, i) => armsUpP(KID[k](), 0.5 + 0.5 * Math.abs(sin(t * 5 + i)))); pell('flat'); frontCam(t, d); });
S(11, (t, d) => { cls(); klass('happy'); allPapers('zero'); cam(mixv([619.4, 6.2, -3.0, 619, 10.4, -19.9, 50], [619.2, 6.4, -4.2, 619, 10.6, -19.9, 50], sm(t / d))); }, 'It', 1);
// 12 Then my little sister Mochi started school.
S(12, (t, d) => { mood('day'); shadowHalf = 40; A(mochi, 84, -12.6, 0, SCH); face(mochi, 'happy'); mochi.air = Math.abs(sin(t * 7)) * 0.35; armsUpP(mochi, 0.8); mochi.body.userData.tail.rotation.y = sin(t * 8) * 0.5; cam(mixv([85.4, 4.0, 0.4, 84, 5.4, -14, 50], [85.0, 4.2, -1.0, 84, 5.6, -14, 50], sm(t / d))); });
// 13 I explained the rule. Twice. But Mochi can't get things wrong. She has never even tried.
const explain = (t, k = 1) => { A(milo, 82.0, -8.8, 0.35, WALK); face(milo, 'flat'); A(mochi, 86.6, -8.8, -0.35, WALK); face(mochi, 'smile'); milo.aL.sh.rotation.set(-0.3, 0, -1.2 * k); mochi.neck.rotation.y = -0.4; milo.neck.rotation.y = 0.4; };
S(13, (t, d) => { mood('day'); explain(t); cam(mixv([85.6, 5.0, 4.4, 83.6, 4.6, -9.6, 58], [85.2, 5.0, 3.4, 83.6, 4.6, -9.6, 58], sm(t / d))); });
S(13, (t, d) => { mood('day'); explain(t, 0); reachP(milo, 0.6, sin(t * 9) * 0.12); cu(milo, t, d, { yaw: 0.1, dist: 7.6, push: 0.5 }); }, 'Twice', 0, 0.15);
S(13, (t, d) => { mood('day'); explain(t, 0); mochi.neck.rotation.set(0, 0, sin(t * 2.5) * 0.14); face(mochi, 'happy'); cu(mochi, t, d, { yaw: -0.1, push: 0.5 }); }, 'But');
S(13, (t, d) => { mood('day'); shadowHalf = 40; const k = Math.min(6.99, t * 2.4), n = Math.floor(k), f = k - n; A(mochi, 106 + [0, 0, -1, 1, 0, -1, 1][n] * 0.0, -19.4 + (n + sm(f)) * 1.0, 0, YRD); mochi.air = sin(f * PI) * 0.7; face(mochi, 'happy'); mochi.aR.sh.rotation.z = 0.7; mochi.aL.sh.rotation.z = -0.7; cam(mixv([108.6, 6.4, -6.0, 106, 2.6, -15.6, 50], [108.2, 6.0, -6.6, 106, 2.6, -15.6, 50], sm(t / d))); }, 'She');
// 14 Two plus two?
S(14, (t, d) => { cls(30); chalk(['2 + 2', '= ?'], { cx: 0.44 }); klass('flat'); atBoard(t); boardCam(t, d, { fov: 46 }); });
// 15 Four!
const four = (t) => { klass('flat'); face(mochi, 'happy'); mochi.aR.sh.rotation.set(-2.85, 0, 0.2); mochi.aR.el.rotation.set(-0.1, 0, 0); };
S(15, (t, d) => { cls(); four(t); kcu('mochi', t, d, { dist: 8.6, ty: 0.5, up: 0.5, push: 0.6 }); });
// 16 Nobody breathed. Dash fell off his chair. And Mister Pell smiled. He had not smiled in years.
const gasp = (t) => { klass('shock'); face(mochi, 'smile'); for (const k of ['dash', 'milo', 'k2']) KID[k]().neck.rotation.y = 0.38; for (const k of ['zara', 'k1']) KID[k]().neck.rotation.x = 0.1; };
S(16, (t, d) => { cls(); gasp(t); pell('shock'); frontCam(t, d, { fov: 50 }); }, undefined, 0, 0.25);
const dashDown = (t) => { DSTOOL.position.set(627.6, 0.92, -1.6); DSTOOL.rotation.z = -PI / 2; Fl(dash, 631.6, 1.45, 1.4, -PI / 2, PI / 2, 0); face(dash, 'shock'); for (const l of [dash.lR, dash.lL]) { l.sh.rotation.x = -1.35 + sin(t * 9) * 0.12; l.el.rotation.x = 0.1; } dash.aR.sh.rotation.set(-0.5, 0, 0.5); dash.aL.sh.rotation.set(-0.5, 0, -0.5); };
S(16, (t, d) => { cls(); klass('shock', 0, ['dash']); face(mochi, 'smile'); dashDown(t); cam(mixv([632.6, 4.6, 12.6, 630.6, 2.2, 1.0, 50], [632.2, 4.2, 11.8, 630.6, 2.2, 1.0, 50], sm(t / d))); }, 'Dash', 0, 0.3);
S(16, (t, d) => { cls(30); chalk(['2 + 2', '= ?'], { cx: 0.44 }); klass('shock', 0, ['dash']); dashDown(t); const c = pell('smile'); cu(c, t, d, { dist: 7.6, yaw: 0.2, push: 0.6 }); }, 'And');
S(16, (t, d) => { cls(30); chalk(['2 + 2', '= ?'], { cx: 0.44 }); klass('shock', 0, ['dash']); dashDown(t); const c = pell('happy'); cu(c, t, d, { dist: 5.2, yaw: -0.15, push: 0.5, fov: 30 }); }, 'He');
// 116 Was that wrong?
S(116, (t, d) => { cls(); klass('shock', 0, ['dash']); dashDown(t); face(mochi, 'smile'); mochi.neck.rotation.z = 0.2; kcu('mochi', t, d, { push: 0.5 }); });
// 17 We tried to teach her. All week. Flash cards. Bribes. Zara even drew a diagram.
const YM = [116, -14.6];
const yard = () => { mood('day'); shadowHalf = 40; };
const pupil = (f = 'smile', x = YM[0], ry = 0) => { A(mochi, x, YM[1], ry, YRD); face(mochi, f); return mochi; };
S(17, (t, d) => { yard(); A(mochi, 116, -17.6, 0, YRD); face(mochi, 'smile'); mochi.neck.rotation.y = sin(t * 2.4) * 0.45; A(milo, 111.6, -20.2, 0.5, YRD); A(dash, 120.4, -20.2, -0.5, YRD); [milo, dash].forEach((c, i) => { face(c, 'flat'); reachP(c, 0.5, sin(t * 6 + i) * 0.15); }); A(zara, 121.6, -22.6, -0.2, YRD); face(zara, 'smile'); zara.aL.sh.rotation.set(-0.15, 0, -1.3);
  cam(mixv([123.4, 10.4, -3.6, 117.3, 3.6, -20.4, 56], [122.6, 10.0, -4.4, 117.3, 3.6, -20.4, 56], sm(t / d))); });
const duo = (c, f = 'flat') => { A(c, 113.6, -17.6, 0.3, YRD); face(c, f); A(mochi, 118.4, -17.6, -0.3, YRD); face(mochi, 'smile'); };
S(17, (t, d) => { yard(); duo(milo); milo.aR.sh.rotation.set(-1.25, 0, 0.5); milo.aR.el.rotation.set(-0.5, 0, 0); const p = handOf(milo, 'aR'); CARD.visible = true; CARD.position.set(p.x, p.y + 1.24, p.z + 0.06); CARD.rotation.set(0, 0.15, sin(t * 7) * 0.05); mochi.neck.rotation.y = -0.3; shake(mochi, t, 7, 0.3); cam(mixv([116.6, 5.0, -5.4, 116, 5.0, -17.6, 58], [116.4, 5.0, -6.2, 116, 5.0, -17.6, 58], sm(t / d))); }, 'Flash');
S(17, (t, d) => { yard(); duo(dash, 'smile'); dash.aR.sh.rotation.set(-1.3, 0, 0.45); dash.aR.el.rotation.set(-0.3, 0, 0); const p = handOf(dash, 'aR'); LOLLY.visible = true; LOLLY.position.set(p.x, p.y + 0.1, p.z + 0.62); LOLLY.rotation.set(0, 0, sin(t * 6) * 0.2); shake(mochi, t, 7, 0.3); cam(mixv([115.6, 5.0, -5.4, 116, 5.0, -17.6, 58], [115.8, 5.0, -6.2, 116, 5.0, -17.6, 58], sm(t / d))); }, 'Bribes');
S(17, (t, d) => { yard(); A(zara, 119.3, -22.2, -0.15, YRD); face(zara, 'happy'); zara.aL.sh.rotation.set(-0.15, 0, -1.3); cam(mixv([117.0, 6.0, -8.2, 117.0, 5.4, -25, 50], [117.0, 6.0, -9.4, 117.0, 5.5, -25, 50], sm(t / d))); }, 'Zara');
// 18 Say purple.
S(18, (t, d) => { yard(); duo(dash, 'smile'); dash.neck.rotation.y = 0.35; cu(dash, t, d, { yaw: 0.3, push: 0.5 }); }, undefined, 0, -0.15);
// 19 But it's four.
S(19, (t, d) => { yard(); duo(dash, 'shock'); mochi.neck.rotation.z = -0.12; cu(mochi, t, d, { yaw: -0.2, push: 0.5 }); }, undefined, 0, 0.15);
// 20 Then Friday came. Mister Pell handed out the test. Ten questions. And outside, I could hear the bus pull up.
S(20, (t, d) => { cls(30); chalk([['FRIDAY', '#ffe27a', 1]], { cx: 0.44, w: 0.66 }); klass('flat'); atBoard(t, 'flat'); boardCam(t, d, { fov: 46 }); });
S(20, (t, d) => { cls(); chalk([['FRIDAY', '#ffe27a', 1]], { cx: 0.44, w: 0.66 }); klass('flat'); for (const k of ['mochi', 'dash']) paper(k, 'blank', ''); const z = 3.4 - t * 2.2, c = pell('flat', 620, z, PI); walkP(c, t, 5, 0.3); c.aL.sh.rotation.z = -0.02; c.aR.sh.rotation.set(-0.9, 0, 0.02); c.aR.el.rotation.set(-0.5, 0, 0); const p = handOf(c, 'aR'); const m = paper(MK[0], 'blank', ''); m.position.set(p.x, p.y + 0.12, p.z - 0.5); m.rotation.set(0, PI, 0); cam(mixv([620.9, 6.6, -16.5, 620, 3.6, -1.0, 46], [620.7, 6.2, -15.5, 620, 3.6, -1.0, 46], sm(t / d))); }, 'Mister', 0, 0.2);
S(20, (t, d) => { cls(); klass('flat'); allPapers('blank'); paper('milo', 'blank', ''); deskCam('milo', t, d); }, 'Ten');
const windowCam = (t, d) => cam(mixv([611.6, 8.6, -3.2, 588, 3.6, -3.6, 46], [610.6, 8.4, -3.3, 588, 3.6, -3.6, 46], sm(t / d)));
S(20, (t, d) => { cls(); klass("flat", -0.4); allPapers('blank'); busOutside(-30 + 26.5 * eo(t / Math.max(1.2, d * 0.8))); windowCam(t, d); }, 'And');
// 21 Mochi finished in one minute. Every answer right. Mister Pell was already writing her name on the list.
const test = (t, done = ['mochi']) => { klass('flat'); KIDS.forEach((k, i) => { if (!done.includes(k)) writing(KID[k](), t, i); paper(k, done.includes(k) ? 'right' : 'blank', done.includes(k) ? undefined : (k === 'milo' ? '' : undefined)); }); };
S(21, (t, d) => { cls(); test(t); face(mochi, 'happy'); const k = ramp(t, 0.1, 0.3); mochi.aR.sh.rotation.set(0, 0, 2.7 * k); mochi.aL.sh.rotation.set(0, 0, -2.7 * k); kcu('mochi', t, d, { dist: 8.8, ty: 0.4, up: 0.5 }); });
S(21, (t, d) => { cls(); test(t); deskCam('mochi', t, d); }, 'Every');
const listing = (t, n = 5) => { chalk(['BUS LIST', '1. ' + 'MOCHI'.slice(0, n) + '     '.slice(0, 5 - n)], { cx: 0.48, w: 0.74 }); const c = pell('smile', 616.2, 7.0, 0); c.aR.sh.rotation.set(-1.75 + sin(t * 9) * 0.06, 0, 0.1); c.aR.el.rotation.set(-0.1, 0, 0); return c; };
S(21, (t, d) => { cls(30); test(t); listing(t, Math.min(5, Math.floor(t / 0.45) + 1)); boardCam(t, d, { tx: -0.8 }); }, 'Mister');
// 121 I looked down at mine. Blank. Like always.
S(121, (t, d) => { cls(); test(t); milo.neck.rotation.x = 0.36; kcu('milo', t, d, { push: 0.4 }); });
S(121, (t, d) => { cls(); test(t); deskCam('milo', t, d); }, 'Blank', 0, 0.12);
// 22 And then I thought about the rule. The top kid gets sent away. The top kid. One.
S(22, (t, d) => { cls(); test(t); milo.neck.rotation.x = -0.12 * ramp(t, 0.3, 0.5); milo.neck.rotation.y = -0.3 * ramp(t, 0.3, 0.5); kcu('milo', t, d, { push: 0.9 }); });
S(22, (t, d) => { cls(30); test(t); listing(t); ruleCam(t, d); }, 'The', 1);
S(22, (t, d) => { cls(30); test(t); listing(t); cam(mixv([629.6, 8.4, -4.0, RX, 9.2, 9.8, 26], [629.8, 8.6, -3.0, RX, 9.2, 9.8, 22], eo(t / d))); }, 'The', 2);
S(22, (t, d) => { cls(); busOutside(-4); seatCam(t, d); }, 'One');
// 23 My hand was shaking. But I did something I had never done in school. I wrote down the right answer.
const pen = (t, k = 1, mode = 'blank') => { test(t); paper('milo', mode, '', 0.75); milo.neck.rotation.x = 0.3; milo.aR.sh.rotation.set(-1.05 + sin(t * 31) * 0.035 * k, 0, -0.12); milo.aR.el.rotation.set(-0.62 + sin(t * 27) * 0.03 * k, 0, 0);
  const hd = handOf(milo, 'aR', 1.05), tip = new THREE.Vector3(hd.x - 0.28, DESKY + 0.05, hd.z + 0.34), dir = hd.clone().add(new THREE.Vector3(-0.08, 0.1, 0.22)).sub(tip).normalize(); PENCIL.visible = true; PENCIL.scale.setScalar(0.8); PENCIL.position.copy(tip); PENCIL.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); };
S(23, (t, d) => { cls(); pen(t, 1); cam(mixv([628.0, 3.5, -1.0, 625.3, 2.3, -3.6, 38], [627.6, 3.4, -1.3, 625.3, 2.3, -3.6, 38], sm(t / d))); });
S(23, (t, d) => { cls(); pen(t, 0.4); milo.neck.rotation.x = 0.05; kcu('milo', t, d, { push: 0.8 }); }, 'But');
S(23, (t, d) => { cls(); pen(t, 0, t > 0.5 ? 'one' : 'blank'); PENCIL.visible = false; deskCam('milo', t, d, { fov: 36, dx: 0.75 }); }, 'I', 2);
// 24 Then I passed a note to Zara. Four words. Get them all right.
const pass = (t, k) => { test(t, ['mochi']); paper('milo', 'one', ''); milo.neck.rotation.set(0, 0.4, 0); zara.neck.rotation.set(0, -0.2, 0); milo.aL.sh.rotation.set(0, 0, -1.45 * k); zara.aR.sh.rotation.set(0, 0, 1.45 * k); const a = handOf(milo, 'aL', 1.25), b = handOf(zara, 'aR', 1.25); NOTE.visible = true; NOTE.position.copy(a).lerp(b, 0.5 * k * k); NOTE.rotation.set(0, 0, 0); };
S(24, (t, d) => { cls(); pass(t, ramp(t, 0.15, 0.5)); listing(t); cam(mixv([620, 3.6, 2.6, 620, 3.3, -5.5, 50], [620, 3.5, 1.9, 620, 3.3, -5.5, 50], sm(t / d))); });
const noteOn = (k) => { NOTEC.visible = true; NOTEC.position.set(SEATS[k][0] - 1.05, DESKY + 0.016, SEATS[k][1] + 1.55); NOTEC.rotation.set(0, 0.12, 0); NOTEC.scale.setScalar(0.5); };
S(24, (t, d) => { cls(); test(t); paper('zara', 'blank'); noteOn('zara'); zara.neck.rotation.x = 0.36; kcu('zara', t, d, { push: 0.4 }); }, 'Four', 0, -0.3);
S(24, (t, d) => { cls(); test(t); PAPERS.zara.visible = false; NOTEC.visible = true; NOTEC.scale.setScalar(0.62); NOTEC.position.set(SEATS.zara[0], DESKY + 0.016, SEATS.zara[1] + 1.86); deskCam('zara', t, d, { fov: 46 }); }, 'Get');
// 25 Finally.
S(25, (t, d) => { cls(); test(t, ['mochi']); zara.neck.rotation.x = 0; face(zara, 'happy'); zara.aR.sh.rotation.z = 0.25; zara.aL.sh.rotation.z = -0.25; kcu('zara', t, d, { push: 0.6 }); });
// 26 She passed it on. Desk by desk. Row by row. Dash stared at it for a long time.
const ROUTE = ['zara', 'k1', 'k2', 'milo', 'dash'];
S(26, (t, d) => { cls(); const k = Math.min(ROUTE.length - 1.001, t / d * (ROUTE.length - 1) * 1.08), n = Math.floor(k), f = sm(Math.min(1, (k - n) * 1.5)); test(t, ['mochi', ...ROUTE.slice(0, n + 1)].filter(x => x !== 'dash'));
  const a = SEATS[ROUTE[n]], b = SEATS[ROUTE[n + 1]]; NOTE.visible = true; NOTE.scale.setScalar(1.6); NOTE.position.set(lerp(a[0], b[0], f) - 1.2, DESKY + 0.08 + sin(f * PI) * 1.5, lerp(a[1], b[1], f) + 1.6); NOTE.rotation.set(0, f * 6, 0);
  cam(mixv([620, 24, -9.4, 620, 1.6, -4.4, 56], [620, 23, -9.2, 620, 1.6, -4.4, 56], sm(t / d))); }, undefined, 0, 0.2);
const stare = (t, up = 0) => { test(t, ['mochi', 'zara', 'k1', 'k2', 'milo']); PAPERS.dash.position.x += 1.2; NOTEC.visible = true; NOTEC.scale.setScalar(0.62); NOTEC.position.set(SEATS.dash[0] - 0.5, DESKY + 0.016, SEATS.dash[1] + 1.7); NOTEC.rotation.set(0, 0.1, 0); dash.neck.rotation.x = 0.26 * (1 - up); };
S(26, (t, d) => { cls(); stare(t); cam(mixv([625.8, 4.3, 6.4, 624.2, 3.5, 0.4, 44], [625.4, 4.1, 5.8, 624.2, 3.5, 0.4, 44], sm(t / d))); }, 'Dash');
// 27 It's not purple?
S(27, (t, d) => { cls(); stare(t, ramp(t, 0.05, 0.25)); face(dash, 'shock'); kcu('dash', t, d, { push: 0.5 }); });
// 28 Mister Pell marked the papers. One hundred. One hundred. One hundred. All six of us.
const TP = [607.5, 8.4];
const marker = (f = 'flat') => { klass('smile'); const c = pell(f, TP[0], TP[1], PI); c.neck.rotation.x = 0.3; return c; };
const pile = (n, t) => { for (let i = 0; i < 3; i++) { if (i > n) continue; const m = paper(MK[i], 'hundred', ['MOCHI', 'MILO', 'ZARA'][i]); const k = i === n ? eo(Math.min(1, t / 0.3)) : 1; m.position.set(TDESK[0] - 0.3 + i * 0.3 + (1 - k) * 4, TDESK[1] + 0.02 + i * 0.035, TDESK[2] + 0.1 - i * 0.06); m.rotation.set(0, PI + (i - 1) * 0.12, 0); } };
const markCam = (t, d) => cam(mixv([607.5, 6.9, 6.75, 607.5, 2.7, 5.45, 40], [607.5, 6.5, 6.75, 607.5, 2.7, 5.45, 40], eo(t / d)));
S(28, (t, d) => { cls(); marker(); const m = paper(MK[3], 'right', 'DASH'); m.position.set(TDESK[0], TDESK[1] + 0.02, TDESK[2]); m.rotation.set(0, PI, 0); cam(mixv([611.4, 5.6, -2.0, 607.8, 4.0, 7.4, 44], [610.8, 5.4, -1.2, 607.8, 4.0, 7.4, 44], sm(t / d))); });
S(28, (t, d) => { cls(); marker(); pile(0, t); markCam(t, d); }, 'One', 0);
S(28, (t, d) => { cls(); marker(); pile(1, t); markCam(t, d); }, 'One', 1);
S(28, (t, d) => { cls(); marker(); pile(2, t); markCam(t, d); }, 'One', 2);
S(28, (t, d) => { cls(); klass('happy'); pell('shock', TP[0], TP[1], PI); frontCam(t, d, { fov: 50 }); }, 'All');
// 29 Impossible. Somebody has to be on top!
S(29, (t, d, W) => { cls(30); klass('happy'); const c = pell('shock', TP[0], TP[1], PI); pile(2, 9); armsUpP(c, ramp(t, W('Somebody') - 0.1, 0.3)); cu(c, t, d, { dist: 8.4, yaw: -0.3, ty: 0.3, up: 0.3, push: 0.6 }); });
// 30 We all are. Check the rule.
S(30, (t, d, W) => { cls(); klass('happy'); const k = ramp(t, W('Check') - 0.1, 0.3); zara.aR.sh.rotation.set(-0.35 * k, 0, 1.25 * k); kcu('zara', t, d, { push: 0.5 }); });
// 31 He checked the rule. He checked it twice. The top kid gets sent away. But the bus only has one seat. And there were six of us.
const check = (t, z = 7.9) => { klass('happy'); const c = pell('flat', RX, z, 0); c.neck.rotation.x = -0.12; return c; };
S(31, (t, d) => { cls(30); check(t); cam(mixv([627.6, 6.6, -4.4, RX, 7.2, 9.8, 46], [628.0, 6.6, -3.4, RX, 7.2, 9.8, 46], sm(t / d))); });
S(31, (t, d) => { cls(30); const c = check(t, 8.4); c.neck.rotation.z = sin(t * 5) * 0.2; cam(mixv([628.6, 6.2, -0.6, RX, 6.6, 9.8, 44], [629.0, 6.2, 0.4, RX, 6.6, 9.8, 44], sm(t / d))); }, 'He', 1, 0.2);
S(31, (t, d) => { cls(30); klass('happy'); ruleCam(t, d, 44, 40); }, 'The', 1);
S(31, (t, d) => { cls(); busOutside(-4); seatCam(t, d); }, 'But');
S(31, (t, d) => { cls(); klass('happy'); KIDS.forEach((k, i) => { const c = KID[k](); c.aR.sh.rotation.set(0, 0, 2.0 + sin(t * 9 + i) * 0.14); }); frontCam(t, d, { fov: 50 }); }, 'And');
// 32 The mailman honked. Nobody moved. And the bus went home empty.
S(32, (t, d) => { cls(); busOutside(-4); mail.aR.sh.rotation.set(-0.5 - 0.25 * Math.abs(sin(t * 10)), 0, 0.03); face(mail, 'sad'); cam(mixv([590.6, 5.2, 4.6, 587, 4.4, -2.2, 40], [590.2, 5.2, 4.0, 587, 4.4, -2.2, 40], sm(t / d))); });
S(32, (t, d) => { cls(); klass("happy", -0.4); cam(mixv([603.2, 6.6, 2.0, 620, 3.4, -5.0, 52], [603.6, 6.4, 1.4, 620, 3.4, -5.0, 52], sm(t / d))); }, 'Nobody', 0, 0.15);
S(32, (t, d) => { cls(); klass("happy", -0.4); busOutside(-4 - 30 * sm(Math.max(0, t - 0.5) / 3.2), PI); face(mail, 'sad'); windowCam(t, d); }, 'And', 0, 0.3);
// 33 The next week, he changed the rule. Bottom of the class gets sent away. We all got a hundred again.
const paste = (t, n) => { klass('happy'); rule(n); const c = pell('flat', RX - 3.3, 7.0, 0); c.aR.sh.rotation.set(-1.9 + sin(t * 8) * 0.05, 0, 0.5); return c; };
S(33, (t, d) => { cls(30); paste(t, t > 0.7 ? 1 : 0); ruleCam(t, d, 50, 46); });
S(33, (t, d) => { cls(30); paste(t, 1); ruleCam(t, d, 44, 40); }, 'Bottom');
S(33, (t, d) => { cls(); klass('happy'); allPapers('hundred'); deskCam('dash', t, d); }, 'We');
// 133 The week after that, it was the middle of the class. Same thing.
S(133, (t, d) => { cls(30); paste(t, 2); ruleCam(t, d, 44, 40); });
S(133, (t, d) => { cls(30); klass('happy'); rule(2); const c = pell('sad', 626.6, 7.2, PI); c.neck.rotation.z = sin(t * 14) * 0.03; cu(c, t, d, { dist: 7.4, yaw: -0.3, push: 0.5 }); }, 'Same');
// 34 He has changed it eleven times now. It doesn't matter. You can't send away a tie.
S(34, (t, d) => { cls(30); klass('happy'); rule(Math.min(11, 3 + Math.floor(t / 0.16))); ruleCam(t, d, 44, 40); });
S(34, (t, d) => { cls(); klass('happy'); allPapers('hundred'); milo.aR.sh.rotation.z = 0.22; milo.aL.sh.rotation.z = -0.22; kcu('milo', t, d, { push: 0.5 }); }, 'It', 1);
S(34, (t, d) => { mood('day'); busAtSchool(); face(mail, 'sad'); mail.neck.rotation.x = 0.25; cam(mixv([91.0, 6.8, 2.4, 80.6, 5.2, -3.2, 46], [90.2, 6.6, 1.8, 80.6, 5.2, -3.2, 46], sm(t / d))); }, 'You');
// 35 And it turns out, when nobody has to hide it, this whole town is pretty smart.
const READERS = [[gran, 0], [painter, 1], [mom, 2], [t2, 3]];
S(35, (t, d) => { mood('day'); shadowHalf = 44; READERS.forEach(([c, i]) => { A(c, 2 + i * 5.2 - t * 1.3, -8.6, -PI / 2, WALK); walkP(c, t + i * 0.9, 4.6, 0.3); face(c, 'smile'); reading(c, i, t); }); cam(mixv([-9.5, 7.6, -3.4, 8, 3.2, -8.8, 46], [-8.5, 7.2, -3.8, 8, 3.2, -8.8, 46], sm(t / d))); });
S(35, (t, d) => { cls(30); rule(11); chalk(['E = mc²', 'a² + b² = c²', '7 x 8 = 56'], { cx: 0.44, w: 0.7 }); klass('happy', 0, ['mochi']); KIDS.forEach((k, i) => { if (k !== 'mochi') KID[k]().aR.sh.rotation.set(-2.85, 0, 0.2); }); A(mochi, 617.2, 6.9, PI, 0); face(mochi, 'happy'); mochi.aL.sh.rotation.set(0.25, 0, -1.25); boardCam(t, d); }, 'this');
// 36 He really should have studied.
S(36, (t, d) => { cls(); rule(11); klass('happy'); kcu('zara', t, d, { push: 0.5 }); });
S(36, (t, d) => { mood('dusk'); fill(622, 6, 5, 60, '#ffd9a0'); rule(11); chalk(['HOMEWORK:', 'READ THE RULE']); DSTOOL.visible = true; sitOn(t1, SEATS.dash[0], SEATS.dash[1], 0, SEATY); face(t1, 'sad'); t1.neck.rotation.x = 0.3 + sin(t * 1.5) * 0.03;
  BOOKS2.visible = true; BOOKS2.position.set(SEATS.dash[0] - 1.4, DESKY, 1.75); PBOOK.visible = true; PBOOK.scale.setScalar(0.62); PBOOK.position.set(SEATS.dash[0] + 1.3, DESKY, 2.2); PBOOK.rotation.set(-0.12, -0.2, 0); cam(mixv([625.4, 4.9, 9.3, 624.5, 3.7, 0.6, 46], [625.2, 4.7, 8.5, 624.5, 3.7, 0.6, 46], sm(t / d))); }, 'studied', 0, 0.5);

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([]);
const MOUTH = { gran: 'grannyshock', dash: 'coolshock', zara: 'happy', mochi: 'shock', pell: 'shock', mom: 'happy', milo: 'happy', mailman: 'stachesad' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open && c.faces[mf]) setFace(c, mf); if (l.spk === 'mailman') c.neck.rotation.z += 0.05 * k; }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = false; miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; mochiDoor.rotation.y = 0; mochiGlow.visible = true; OUTM.color.set('#0b1326'); padlock.visible = false; pellEyes.visible = false; tablePaper.visible = false;
  propsReset(); props2Reset(); smartReset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  farSets(); board.visible = false; speak(t); smartPost();
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.__probe = (code, t) => { animate(t); const r = code ? eval(code) : null; farSets(); smartPost(); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return r; };   // dev tool (probe.js)
window.renderAt(0);
window.__ready = true;
