// ====================== THE EXTRA NAME (roll call): shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth, off = 0) => shots.push({ t: (word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06) + off, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo(Math.min(1, Math.max(0, (t - t0) / d)));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(Math.min(1, t / d))));
const YRD = 0.12, SCH = 0.2, WALK = 0.3;
const at0 = (i, w, nth = 0) => WT(i, w, nth);           // absolute time of a word
// ---------- the classroom ----------
const KIDS = ['mochi', 'dash', 'zara', 'milo', 'k1', 'k2'];
const cls = (i = 0) => { mood('day'); shadowHalf = 30; fill(620, 9, 2, i); };
function klass(f = 'flat', look = 0, skip = []) { for (const k of KIDS) { if (skip.includes(k)) continue; const c = seat(k); face(c, typeof f === 'string' ? f : (f[k] || f.all || 'flat')); c.neck.rotation.y = c === zara ? look * 0.5 : look; } }
const day = (n) => chalk(n === 2 ? [['TUESDAY', '#ffe27a', 1]] : n === 1 ? [['MONDAY', '#ffe27a', 1]] : ['GOOD MORNING']);
const PD = [607.5, 8.25];
// Mister Pell behind his desk, facing the class; look = head turn (- = towards the windowless side, the back desk is about -0.5)
const pellAt = (f = 'flat', look = 0, ry = PI) => { A(t1, PD[0], PD[1], ry, 0); face(t1, f); t1.neck.rotation.y = look; return t1; };
const pellRead = (f = 'flat', k = 1) => { const c = pellAt(f); c.neck.rotation.x = 0.42 * k; for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-0.95 * k, 0, s * 0.08); l.el.rotation.set(-0.7 * k, 0, 0); } return c; };   // hands just above the open book, clear of the desk
const pellTick = (f = 'flat', wig = 0) => { const c = pellRead(f); c.aR.sh.rotation.set(-0.92 + wig, 0, 0.02); c.aR.el.rotation.set(-0.72, 0, 0); PEN.visible = true; return c; };
const LOOK_BACK = -0.5;
// camera presets
const clockCam = (t, d, f0 = 30, f1 = 26) => push([629.6, 12.9, 4.6, 631.4, 14.2, 9.98, f0], [629.8, 13.1, 5.2, 631.4, 14.2, 9.98, f1], t, d);
const deskWide = (t, d) => push([616.6, 7.6, -4.0, 607.4, 4.8, 7.0, 46], [616.0, 7.4, -3.2, 607.4, 4.8, 7.0, 46], t, d);
const bookL = (t, d) => push([606.05, 6.7, 5.62, 606.05, 2.95, 5.36, 46], [606.05, 6.35, 5.6, 606.05, 2.95, 5.36, 46], t, d);
const bookR = (t, d) => push([607.75, 6.7, 5.62, 607.75, 2.95, 5.36, 46], [607.75, 6.35, 5.6, 607.75, 2.95, 5.36, 46], t, d);
const bookS = (t, d) => push([606.9, 9.7, 5.75, 606.9, 2.95, 5.36, 52], [606.9, 9.3, 5.72, 606.9, 2.95, 5.36, 52], t, d);
const overPell = (t, d, tg = [620, 2.4, -14.6], f0 = 40, f1 = 34) => push([620.4, 9.6, 9.0, ...tg, f0], [620.4, 9.3, 8.4, ...tg, f1], t, d);
const pcu = (c, t, d, o = {}) => cu(c, t, d, { dist: 10.5, fov: 34, ty: -0.5, ...o });
const frontCam = (t, d, o = {}) => push([632.4, 9.8, 8.8, 619.6, 2.6, -6.2, o.fov ?? 54], [631.8, 9.5, 8.6, 619.6, 2.6, -6.2, o.fov ?? 54], t, d);
const nellCam = (t, d) => push([620.4, 5.4, -9.9, 620, 1.7, -15.2, 46], [620.3, 5.0, -10.6, 620, 1.7, -15.2, 44], t, d);
const pencilCam = (t, d, k = 'nell', dx = 0) => { const [x, z] = SEATS[k]; push([x + 5.4 + dx, 4.6, z + 3.4, x + 0.2, DESKY + 0.1, z + 1.65, 40], [x + 4.8 + dx, 4.3, z + 3.1, x + 0.2, DESKY + 0.1, z + 1.65, 38], t, d); };
const kcu = (k, t, d, o = {}) => { const c = KID[k](), col = SEATS[k][0] < 620 ? 1 : -1, row = SEATS[k][1]; cu(c, t, d, { yaw: row < -1 ? col * 0.5 : col * 0.18, dist: row < -8 ? 9 : 7.5, ...o }); };
// hand up: out to the side first, then up (a forward swing from the lap catches the desk edge)
const handUp = (c, k = 1, a = -2.6) => { c.aR.sh.rotation.set(a * k * k, 0, 0.18 * k + 1.1 * sin(k * PI)); c.aR.el.rotation.set(-0.15 * k, 0, 0); };
const book1 = (o = {}) => reg({ day: 1, ticks: 0, ...o });
const atBack = (f = 'flat') => { const c = sitOn(milo, SEATS.nell[0], SEATS.nell[1], 0, SEATY); face(c, f); return c; };
// kids turned round on their stools, all staring at Milo's old desk (row 2, right)
const OLD = [SEATS.milo[0], SEATS.milo[1] + 1.85];
// they stand up into the aisle, every face on Milo's empty old desk
const STAND = { mochi: [618.9, 0.6], dash: [621.1, -2.0], zara: [621.1, -7.0], k1: [619.3, -10.4], k2: [623.2, -12.9] };
function turned(skip = []) { for (const k of KIDS) { if (k === 'milo' || skip.includes(k)) continue; const [x, z] = STAND[k], c = KID[k](); A(c, x, z, Math.atan2(OLD[0] - x, OLD[1] - z), 0); face(c, 'flat'); } }
// ---------- yard ----------
const yard = () => { mood('day'); shadowHalf = 40; };
const YC = [116, -12.2];
const ring = (c, ang, f = 'smile', r = 2.7) => { const x = YC[0] + Math.cos(ang) * r, z = YC[1] + Math.sin(ang) * r; A(c, x, z, Math.atan2(YC[0] - x, YC[1] - z), YRD); face(c, f); return c; };
const arc = (c, x, z, ry, f) => { A(c, x, z, ry, YRD); face(c, f); return c; };
const trio = (fm = 'smile', fd = 'smile', fz = 'smile') => { arc(milo, 111.8, -12.4, 0.75, fm); arc(zara, 116.0, -14.8, 0, fz); arc(dash, 120.2, -12.4, -0.75, fd); };
// ---------- home ----------
const home = () => { mood('inside'); shadowHalf = 30; };
function granKnits(t, k = 1) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.9 + sin(t * 10) * 0.1 * k; gran.aL.el.rotation.x = -0.9 - sin(t * 10) * 0.1 * k; face(gran, 'smile'); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
const byGran = (f = 'flat') => { A(milo, 394.4, 3.4, -1.1, 0); face(milo, f); return milo; };
const PLATEP = [[-3.0, -0.7], [0.4, -0.7], [3.1, 0.0]];
const table = (n = 3) => { for (let i = 0; i < 3; i++) { const p = PLATES[i]; p.visible = i < n; p.position.set(TBL[0] + PLATEP[i][0], TBLY + 0.02, TBL[1] + PLATEP[i][1]); } };
const family = () => { A(mom, TBL[0] - 4.2, TBL[1] - 3.4, 0, 0); face(mom, 'smile'); A(gran, TBL[0] + 0.4, TBL[1] - 3.4, 0, 0); face(gran, 'smile'); A(mochi, TBL[0] + 6.7, TBL[1] + 0.1, -PI / 2, 0); face(mochi, 'cat'); A(milo, TBL[0] - 6.1, TBL[1] + 0.3, PI / 2, 0); face(milo, 'flat'); };
const still = (v) => cam(v);

// 0 In this town, the teacher calls one extra name at roll call.
S(0, (t, d) => { mood('day'); shadowHalf = 40; A(zara, 82.6, -13.2 - t * 1.6, PI, SCH); walkP(zara, t, 5, 0.4); A(dash, 86.0, -10.4 - t * 1.6, PI, t * 1.6 > 1.0 ? SCH : WALK); walkP(dash, t + 1, 5, 0.4); push([89.5, 4.2, 4.5, 83.6, 6.6, -21, 54], [88.6, 4.4, 2.5, 83.6, 6.8, -21, 54], t, d); });
S(0, (t, d) => { cls(30); day(0); klass('flat'); pellAt('flat', LOOK_BACK); book1({ ticks: 6, leaf: 1 }); deskPencil(NPEN, 'nell'); overPell(t, d); }, 'extra');
// 1 Every morning at eight, Mister Pell opens the big green book and reads the list. Same order. Same voice. Never late.
S(1, (t, d) => { cls(30); clock(7, 59, 52 + Math.floor(t * 1.6)); clockCam(t, d); if (t > 4.5) clock(8, 0, 0); });
S(1, (t, d) => { cls(30); day(0); klass('flat'); pellRead('flat'); book1(); deskWide(t, d); }, 'Mister');
S(1, (t, d) => { cls(30); pellTick('flat', sin(t * 2) * 0.05); book1(); bookL(t, d); }, 'Same');
S(1, (t, d) => { cls(30); day(0); pellRead('flat'); book1(); pcu(t1, t, d, { dist: 10.0, yaw: -0.3, push: 0.5 }); }, 'Never');
// 2 Zara?  3 Here.  4 Dash?  5 Here!  6 Mochi?  7 Here!
S(2, (t, d) => { cls(30); day(0); klass('flat'); const c = pellRead('flat', 0.35); c.neck.rotation.y = 0.15; book1(); pcu(c, t, d, { dist: 10.0, yaw: 0.3, push: 0.4 }); });
S(3, (t, d) => { cls(); day(0); klass('flat'); face(zara, 'smile'); handUp(zara, ramp(t, 0, 0.25)); kcu('zara', t, d, { push: 0.4 }); });
S(4, (t, d) => { cls(30); pellTick('flat'); book1({ ticks: 1 + ramp(_T, LN[5].start + 0.1, 0.35) }); bookL(t, d); });
S(5, (t, d) => { cls(); day(0); klass('flat'); handUp(dash, ramp(t, 0, 0.25)); kcu('dash', t, d, { push: 0.4 }); });
S(6, (t, d) => { cls(30); day(0); klass('flat'); const c = pellRead('flat', 0.35); c.neck.rotation.y = 0.35; book1({ ticks: 2 }); pcu(c, t, d, { dist: 10.0, yaw: -0.25, push: 0.4 }); });
S(7, (t, d) => { cls(); day(0); klass('flat'); face(mochi, 'happy'); handUp(mochi, ramp(t, 0, 0.2), -2.85); mochi.body.userData.tail.rotation.y = sin(t * 8) * 0.4; kcu('mochi', t, d, { dist: 8.4, ty: 0.4, up: 0.4, push: 0.4 }); });
// 8 And when he gets to the end, he turns the page, and reads one more.
S(8, (t, d) => { cls(30); pellTick('flat', sin(t * 6) * 0.04); book1({ ticks: Math.min(6, 3 + t * 2.2) }); bookL(t, d); });
S(8, (t, d) => { cls(30); pellRead('flat'); book1({ ticks: 6, leaf: ramp(t, 0.1, 0.7) }); bookR(t, d); }, 'turns');
S(8, (t, d) => { cls(30); day(0); klass('flat'); const c = pellRead('flat'); c.neck.rotation.x = 0.42 * (1 - ramp(t, 0.1, 0.5)); c.neck.rotation.y = LOOK_BACK * ramp(t, 0.2, 0.6); book1({ ticks: 6, leaf: 1 }); pcu(c, t, d, { dist: 10.0, yaw: -0.15, push: 0.5, fov: 34 }); }, 'reads');
// 9 Nell Avery?
S(9, (t, d) => { cls(30); day(0); klass('flat'); pellAt('flat', LOOK_BACK); book1({ ticks: 6, leaf: 1 }); deskPencil(NPEN, 'nell'); overPell(t, d, undefined, 40, 30); }, undefined, 0, 0.1);
// 10 Then he looks at the empty desk at the back. And he waits. A whole minute. Every single day. Nobody laughs. Nobody whispers.
S(10, (t, d) => { cls(); day(0); klass('flat'); deskPencil(NPEN, 'nell'); nellCam(t, d); }, 'empty');
S(10, (t, d) => { cls(30); day(0); klass('flat'); pellAt('flat', LOOK_BACK); book1({ ticks: 6, leaf: 1 }); pcu(t1, t, d, { dist: 10.0, yaw: -0.55, push: 0.3, fov: 34 }); }, 'waits');
S(10, (t, d) => { cls(30); const s = Math.min(60, t / Math.max(0.6, d - 0.1) * 60); clock(8, 1, s); clockCam(t, d, 34, 30); }, 'whole');
S(10, (t, d) => { cls(30); day(0); klass('flat'); pellAt('flat', LOOK_BACK); book1({ ticks: 6, leaf: 1 }); deskPencil(NPEN, 'nell'); frontCam(t, d); }, 'Every');
S(10, (t, d) => { cls(); day(0); klass('flat'); deskPencil(NPEN, 'nell'); push([619.0, 4.6, 6.6, 619.6, 3.0, -9, 40], [619.0, 4.5, 5.6, 619.6, 3.0, -9, 38], t, d); }, 'Nobody');
// 110 Absent.
S(110, (t, d) => { cls(30); pellTick('flat'); book1({ ticks: 6, leaf: 1, mark: t > 0.15 ? 'A' : '' }); bookR(t, d); }, undefined, 0, -0.05);
// 11 Nobody knows who Nell Avery is. She isn't in the class photo. She doesn't have a coat hook. But every morning, there's a sharp new pencil on her desk.
S(11, (t, d) => { cls(); day(0); klass('flat'); deskPencil(NPEN, 'nell'); milo.neck.rotation.y = -0.6 * ramp(t, 0.2, 0.6); kcu('milo', t, d, { yaw: -0.2, push: 0.4 }); });
S(11, (t, d) => { cls(30); push([630.9, 7.4, -1.6, 631.4, 7.6, 9.84, 56], [630.9, 7.4, -0.6, 631.4, 7.6, 9.84, 56], t, d); }, 'class');
S(11, (t, d) => { cls(30); push([628.6, 7.2, -11.4, 639.8, 7.0, -11.4, 56], [628.6, 7.2, -4.8, 639.8, 7.0, -4.8, 56], t, d); }, 'coat');
S(11, (t, d) => { cls(); day(0); klass('flat'); deskPencil(NPEN, 'nell'); pencilCam(t, d); }, 'But');
// 12 Dash says she's a ghost.
S(12, (t, d) => { yard(); trio('smile', 'smile', 'smile'); cu(dash, t, d, { yaw: 0.25, push: 0.4 }); });
// 13 A very tidy ghost.
S(13, (t, d) => { yard(); trio('smile', 'happy', 'smile'); armsUpP(dash, 0.75, sin(t * 9) * 0.15); dash.body.rotation.z = sin(t * 5) * 0.06; cu(dash, t, d, { dist: 10, yaw: 0.2, ty: -0.6, push: 0.5 }); });
// 14 Zara says she moved away, and nobody told him.
S(14, (t, d) => { yard(); trio('smile', 'happy', 'smile'); cu(zara, t, d, { yaw: 0.25, push: 0.4 }); });
// 15 Somebody really should. It's been a while.
S(15, (t, d) => { yard(); trio('smile', 'smile', 'smile'); spread(zara, 0.35 + 0.15 * ramp(t, 0.3, 0.3)); cu(zara, t, d, { yaw: -0.25, push: 0.4 }); });
// 16 So I asked Grandma. Mister Pell was her teacher too. He looked exactly the same back then.
S(16, (t, d) => { home(); granKnits(t); byGran('flat'); push([386.6, 6.2, 15.4, 392.4, 3.6, 2.4, 44], [387.0, 6.0, 14.4, 392.4, 3.6, 2.4, 44], t, d); });
const pellBoard = (t, d) => { A(t1, 616.2, 7.0, PI, 0); face(t1, 'flat'); t1.aR.sh.rotation.set(0.25, 0, 1.2); push([617.7, 6.4, -1.9, 617.6, 6.6, 9.7, 62], [617.7, 6.4, -1.2, 617.6, 6.6, 9.7, 62], t, d); };
S(16, (t, d) => { cls(30); chalk([['2026', '#f6f5ea', 1.2]], { cx: 0.5, w: 0.25 }); klass('flat', 0, ['mochi']); pellBoard(t, d); }, 'Mister');
S(16, (t, d) => { cls(30); chalk([['1956', '#f6f5ea', 1.2]], { cx: 0.5, w: 0.25 }); seat('k1'); seat('k2'); face(k1, 'flat'); face(k2, 'flat'); pellBoard(t + 2, d + 2); CANVAS.style.filter = 'sepia(0.9) contrast(1.08) brightness(0.98)'; }, 'exactly');
// 17 Nell Avery? Oh, I remember Nell. She sat at the back. Lovely girl. Very quiet.
S(17, (t, d, W) => { home(); const k = 1 - ramp(t, W('Very', 1) - 0.1, 0.3); granKnits(t, k); gran.neck.rotation.x = 0.22 - 0.25 * (1 - k); gran.neck.rotation.y = 0.35 * (1 - k); byGran('flat'); cu(gran, t, d, { dist: 7.4, yaw: 0.35, push: 0.6 }); });
// 18 Then Grandma went back to her knitting, and she wouldn't say anything else.
S(18, (t, d) => { home(); granKnits(t); byGran('flat'); milo.neck.rotation.x = 0.1; push([385.8, 7.6, 19.6, 392.2, 3.4, 2.2, 40], [386.2, 7.3, 18.4, 392.2, 3.4, 2.2, 40], t, d); });
// 19 On Monday, Dash dared me. One word. Just for a laugh.
const dare = (f = 'happy') => { klass('flat', 0, ['dash']); DSTOOL.rotation.y = PI; DSTOOL.position.z = SEATS.dash[1] - 0.45; const c = sitOn(dash, SEATS.dash[0], SEATS.dash[1] - 0.45, PI, SEATY); face(c, f); return c; };
S(19, (t, d) => { cls(30); day(1); dare('happy'); pointP(dash, -1.2); push([637.6, 5.6, -2.9, 624.2, 3.2, -2.9, 52], [637.0, 5.5, -2.9, 624.2, 3.2, -2.9, 52], t, d); });
// 20 Say here. What's the worst that could happen?
S(20, (t, d) => { cls(30); day(1); dare('happy'); dash.neck.rotation.z = sin(t * 3) * 0.08; cu(dash, t, d, { yaw: 0.5, push: 0.5 }); });
// 21 Mister Pell turned the page.
S(21, (t, d) => { cls(30); pellRead('flat'); book1({ ticks: 6, leaf: ramp(t, 0.25, 0.7) }); bookR(t, d); });
// 22 Nell Avery?
S(22, (t, d) => { cls(30); day(1); klass('flat'); pellAt('flat', LOOK_BACK); book1({ ticks: 6, leaf: 1 }); pcu(t1, t, d, { dist: 10.0, yaw: -0.2, push: 0.4 }); }, undefined, 0, 0.1);
// 23 Here.
S(23, (t, d) => { cls(); day(1); klass('flat'); face(dash, 'happy'); face(milo, 'happy'); handUp(milo, ramp(t, 0, 0.2), -2.2); kcu('milo', t, d, { push: 0.4 }); });
// 24 Nobody moved. It was so quiet I could hear the clock. Zara dropped her pencil. And Mister Pell looked right at me, and slowly ticked the name.
S(24, (t, d) => { cls(30); day(1); klass('shock'); face(milo, 'flat'); handUp(milo, 1, -2.2); for (const k of ['mochi', 'dash']) KID[k]().neck.rotation.y = -0.5; pellAt('flat', LOOK_BACK); book1({ ticks: 6, leaf: 1 }); frontCam(t, d, { fov: 52 }); }, undefined, 0, 0.1);
S(24, (t, d) => { cls(30); clock(8, 2, 10 + Math.floor(t * 1.2)); clockCam(t, d, 28, 24); }, 'clock');
const zaraDrop = (t) => { const c = seat('zara'); face(c, 'shock'); c.aR.sh.rotation.set(-0.95, 0, 0.05); c.aR.el.rotation.set(-0.5, 0, 0); const h = handOf(c, 'aR', 1.3), k = Math.min(1, Math.max(0, (t - 0.25) / 0.38)), y = lerp(h.y, 0.09, k * k);
  ZPEN.visible = true; ZPEN.position.set(h.x + 0.1 * k, y, h.z + 0.3 + 0.5 * k); ZPEN.rotation.set(0, 0.4 + k * 1.2, k * 0.0); };
S(24, (t, d) => { cls(); day(1); klass('shock'); zaraDrop(t); kcu('zara', t, d, { push: 0.3, ty: -0.6, up: 0.2 }); }, 'Zara');
S(24, (t, d) => { cls(30); day(1); klass('shock'); const c = pellAt('flat', -0.5); c.root.rotation.y = PI - 0.45 * ramp(t, 0.2, 0.9); c.neck.rotation.y = -0.42 * ramp(t, 0.2, 0.9); book1({ ticks: 6, leaf: 1 }); pcu(c, t, d, { dist: 10.0, yaw: -0.15, push: 0.6, fov: 34 }); }, 'And');
S(24, (t, d) => { cls(30); pellTick('flat'); book1({ ticks: 6, leaf: 1, mark: Math.min(1, t / Math.max(0.5, d - 0.2)) }); bookR(t, d); }, 'slowly');
// 25 Welcome back, Nell.
S(25, (t, d) => { cls(30); day(1); klass('shock'); const c = pellAt('smile', -0.4); c.root.rotation.y = PI - 0.45; c.neck.rotation.y = -0.42; book1({ ticks: 6, leaf: 1, mark: 1 }); pcu(c, t, d, { dist: 10.0, yaw: -0.1, push: 0.5, fov: 34 }); });
S(25, (t, d) => { cls(); day(1); klass('shock'); face(milo, t > 0.25 ? 'shock' : 'flat'); kcu('milo', t, d, { push: 0.5 }); }, 'Nell');
// 26 Everybody laughed about it at lunch. Dash laughed so hard, milk came out of his nose. It was just a joke.
const lunch = (t) => { yard(); trio('happy', 'happy', 'happy'); arc(mochi, 109.6, -15.2, 0.6, 'happy'); arc(k1, 122.4, -15.2, -0.6, 'happy'); [milo, dash, zara, mochi, k1].forEach((c, i) => { c.body.rotation.x = -0.12 + Math.abs(sin(t * 9 + i)) * 0.1; c.neck.rotation.x = -0.25; }); };
S(26, (t, d) => { lunch(t); push([115.2, 9.0, -1.8, 116, 3.0, -12.8, 50], [115.4, 8.6, -2.6, 116, 3.0, -12.8, 50], t, d); });
S(26, (t, d) => { lunch(t); cu(dash, t, d, { dist: 8, yaw: 0.3, ty: -0.5, push: 0.5 }); }, 'Dash');
S(26, (t, d) => { lunch(t); face(milo, t > d * 0.5 ? 'flat' : 'smile'); milo.body.rotation.x = 0; milo.neck.rotation.x = 0; cu(milo, t, d, { yaw: -0.2, push: 0.5 }); }, 'It', 1);
// 27 Dash even saved me a seat. Then he put his bag on it.
const onBench = () => { const c = sitOn(dash, BENCHP[0] - 1.3, BENCHP[1] + 0.75, 0, 1.625); face(c, 'smile'); return c; };
S(27, (t, d) => { yard(); onBench(); dash.aL.sh.rotation.set(-0.2, 0, -0.9); A(milo, 122 - t * 1.4, -12.4 + t * 0.2, -1.2, YRD); walkP(milo, t, 5, 0.3); face(milo, 'happy'); push([116.4, 6.0, -1.6, 117.6, 2.6, -16.6, 58], [116.6, 5.8, -2.6, 117.6, 2.6, -16.6, 58], t, d); });
S(27, (t, d) => { yard(); onBench(); A(milo, 120.6, -15.0, -1.25, YRD); face(milo, 'flat'); const k = ramp(t, 0.15, 0.5); dash.aL.sh.rotation.set(-0.7 + 0.3 * k, 0, -0.5); BAG.visible = true; BAG.position.set(BENCHP[0] + 1.45, 1.625 + 1.6 * (1 - k), BENCHP[1] + 0.1); push([117.9, 5.0, -3.4, 117.9, 2.6, -16.2, 60], [117.9, 4.9, -4.0, 117.9, 2.6, -16.2, 60], t, d); }, 'Then');
// 28 Sorry. I thought nobody was there.
S(28, (t, d) => { yard(); onBench(); dash.neck.rotation.y = -0.15; dash.neck.rotation.x = -0.1; BAG.visible = true; BAG.position.set(BENCHP[0] + 1.45, 1.625, BENCHP[1] + 0.1); A(milo, 120.6, -15.0, -1.25, YRD); face(milo, 'sad'); cu(dash, t, d, { yaw: -0.05, dist: 7.6, push: 0.4 }); });
// 29 That night, Mom set the table for three. She counted us twice, and still got three.
S(29, (t, d) => { home(); family(); const k = ramp(t, 0.3, 0.6); table(k > 0.99 ? 3 : 2); mom.aR.sh.rotation.set(-1.35, 0, 0.1 - 0.25 * k); push([401.4, 9.0, 27.6, 401.8, 3.2, 8.6, 54], [401.4, 8.7, 26.4, 401.8, 3.2, 8.6, 54], t, d); });
S(29, (t, d) => { home(); family(); table(3); face(mom, 'smile'); pointP(mom, -1.3); mom.aR.sh.rotation.z = 0.1 + 0.12 * sin(t * 3.2); mom.neck.rotation.y = -0.3 * sin(t * 3.2); cu(mom, t, d, { dist: 9.4, yaw: 0.25, ty: -0.6, push: 0.5 }); }, 'She');
// 30 You forgot Milo!
const plateUp = () => { for (const [l, sg] of [[mochi.aR, 1], [mochi.aL, -1]]) { l.sh.rotation.set(-1.45, 0, sg * 0.12); l.el.rotation.set(-0.3, 0, 0); } const a = handOf(mochi, 'aR', 1.25), b = handOf(mochi, 'aL', 1.25), p = PLATES[3]; p.visible = true; p.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.25, (a.z + b.z) / 2 + 0.2); p.rotation.set(1.2, 0, 0); };
S(30, (t, d) => { home(); family(); table(3); face(mochi, 'shock'); plateUp(); const h = headP(mochi); push([h.x - 3.4, h.y + 0.6, h.z + 7.4, h.x, h.y - 0.9, h.z, 40], [h.x - 3.1, h.y + 0.5, h.z + 6.7, h.x, h.y - 0.9, h.z, 40], t, d); });
// 31 Did I? Silly me.
S(31, (t, d) => { home(); family(); table(3); face(mom, 'happy'); spread(mom, 0.16); mom.neck.rotation.z = sin(t * 4) * 0.08; cu(mom, t, d, { yaw: 0.15, push: 0.5 }); });
// 32 The next morning, my feet walked straight past my desk, all the way to the back. My old desk looked very far away. And there was a sharp new pencil waiting for me.
S(32, (t, d) => { cls(); day(2); klass('flat', 0, ['milo']); const z = 3.2 - t * 2.4; A(milo, 620, Math.max(-11.6, z), PI, 0); walkP(milo, t, 5, 0.3); face(milo, 'flat'); push([621.6, 4.4, -13.2, 620, 3.6, -1.0, 46], [621.4, 4.4, -12.8, 620, 3.6, -2.0, 46], t, d); });
S(32, (t, d) => { cls(); day(2); klass('flat', 0, ['milo']); atBack('flat'); deskPencil(NPEN, 'nell'); push([621.2, 5.0, -9.4, 620, 3.3, -16.4, 42], [621.0, 4.8, -10.2, 620, 3.3, -16.4, 40], t, d); }, 'all');
S(32, (t, d) => { cls(); day(2); klass('flat', 0, ['milo']); const k = sm(Math.min(1, t / d)), z = lerp(-14.2, -19.0, k), D0 = 10.1, D = -3.6 - z, fov = 2 * Math.atan(Math.tan(15 * PI / 180) * D / D0) * 180 / PI; cam([619.8, 6.6, z, 624.2, 2.0, -3.6, fov]); }, 'My', 2);
S(32, (t, d) => { cls(); day(2); klass('flat', 0, ['milo']); atBack('flat'); milo.neck.rotation.x = 0.35; deskPencil(NPEN, 'nell'); push([618.4, 4.8, -12.0, 620.1, 1.95, -14.7, 38], [618.6, 4.5, -12.4, 620.1, 1.95, -14.7, 34], t, d); }, 'And');
// 33 Mister Pell read the list. Zara. Dash. Mochi. Nell Avery.
S(33, (t, d) => { cls(30); day(2); klass('flat', 0, ['milo']); atBack('flat'); pellRead('flat'); reg({ day: 2, ticks: 0 }); deskWide(t, d); });
S(33, (t, d, W) => { cls(30); pellTick('flat', sin(t * 5) * 0.04); const n = [W('Zara'), W('Dash'), W('Mochi')].reduce((a, w) => a + ramp(t, w + 0.1, 0.3), 0); reg({ day: 2, ticks: n }); bookL(t, d); }, 'Zara');
S(33, (t, d) => { cls(30); day(2); klass('flat', 0, ['milo']); atBack('flat'); pellAt('flat', LOOK_BACK); reg({ day: 2, ticks: 3 }); pcu(t1, t, d, { dist: 10.0, yaw: -0.2, push: 0.4 }); }, 'Nell');
// 34 Here.
const backCu = (t, d, o = {}) => cu(milo, t, d, { yaw: 0.25, dist: 7.0, push: 0.5, ...o });
S(34, (t, d) => { cls(); day(2); klass('flat', 0, ['milo']); atBack('flat'); backCu(t, d); });
// 35 It came out all by itself.
S(35, (t, d) => { cls(); day(2); klass('flat', 0, ['milo']); atBack('shock'); backCu(t, d, { dist: 5.6, yaw: -0.15, fov: 32 }); });
// 36 Then he turned the page, and read one more.
S(36, (t, d) => { cls(30); pellRead('flat'); reg({ day: 2, ticks: 3, mark: 1, milo: true, leaf: ramp(t, 0.3, 0.7) }); bookR(t, d); });
// 37 Milo?
S(37, (t, d) => { cls(30); day(2); klass('flat', 0, ['milo']); atBack('flat'); const c = pellAt('flat', -0.35); c.root.rotation.y = PI - 0.45; c.neck.rotation.y = -0.42; reg({ day: 2, ticks: 3, mark: 1, milo: true, leaf: 1 }); pcu(c, t, d, { dist: 10.0, yaw: -0.1, push: 0.4, fov: 34 }); }, undefined, 0, 0.05);
// 38 He looked at my old desk, and he waited. I opened my mouth. Nothing came out. Not a sound.
S(38, (t, d) => { cls(30); day(2); klass('flat', 0, ['milo']); atBack('flat'); const c = pellAt('flat', -0.35); c.root.rotation.y = PI - 0.45; c.neck.rotation.y = -0.42; reg({ day: 2, ticks: 3, mark: 1, milo: true, leaf: 1 }); deskPencil(OPEN, 'milo'); deskPencil(NPEN, 'nell'); push([614.6, 8.8, 8.6, 624.2, 2.2, -3.6, 40], [615.0, 8.6, 8.0, 624.2, 2.2, -3.6, 36], t, d); });
S(38, (t, d) => { cls(); day(2); klass('flat', 0, ['milo']); atBack(t > 0.3 ? 'shock' : 'flat'); deskPencil(NPEN, 'nell'); backCu(t, d, { dist: 6.0, yaw: 0.1, push: 1.0, fov: 32 }); }, 'I');
S(38, (t, d) => { cls(30); day(2); klass('flat', 0, ['milo']); atBack('shock'); { const c = pellAt('flat', -0.35); c.root.rotation.y = PI - 0.45; c.neck.rotation.y = -0.42; } reg({ day: 2, ticks: 3, mark: 1, milo: true, leaf: 1 }); deskPencil(OPEN, 'milo'); deskPencil(NPEN, 'nell'); push([620.2, 11.8, -19.9, 619.6, 1.0, -10.0, 54], [620.2, 11.5, -19.7, 619.6, 1.0, -10.0, 54], t, d); }, 'Not');
// 39 Nobody sits at my old desk now. Every morning, Mister Pell calls my name, and the whole class turns around, and waits.
S(39, (t, d) => { cls(); day(2); klass('flat', 0, ['milo']); atBack('flat'); deskPencil(OPEN, 'milo'); pencilCam(t, d, 'milo', 0.4); });
S(39, (t, d) => { cls(30); day(2); klass('flat', 0, ['milo']); atBack('flat'); const c = pellAt('flat', -0.35); c.root.rotation.y = PI - 0.45; c.neck.rotation.y = -0.42; reg({ day: 2, ticks: 3, mark: 1, milo: true, leaf: 1 }); pcu(c, t, d, { dist: 10.0, yaw: 0.1, push: 0.4 }); }, 'Every');
S(39, (t, d) => { cls(30); day(2); klass('flat', 0, ['milo']); atBack('flat'); const k = ramp(t, 0.2, 0.9); for (const kk of ['mochi', 'dash', 'zara', 'k1', 'k2']) KID[kk]().neck.rotation.y = (SEATS[kk][0] < 620 ? (kk === 'zara' ? -0.28 : -0.6) : 0.0) * k + (kk === 'dash' ? 0.6 * k : 0); deskPencil(OPEN, 'milo'); frontCam(t, d, { fov: 50 }); }, 'whole');
S(39, (t, d) => { cls(); day(2); turned(); atBack('flat'); deskPencil(OPEN, 'milo'); deskPencil(NPEN, 'nell'); push([632.0, 11.6, 4.6, 620.0, 2.6, -7.0, 54], [631.6, 11.3, 4.2, 620.0, 2.6, -7.0, 52], t, d); }, 'waits');
// 40 Only Mochi looks the right way. Right at me.
S(40, (t, d) => { cls(); day(2); turned(); atBack('flat'); const [mx, mz] = STAND.mochi, a0 = Math.atan2(OLD[0] - mx, OLD[1] - mz), a1 = Math.atan2(SEATS.nell[0] - mx, SEATS.nell[1] - mz); mochi.root.rotation.y = lerp(a0, a1, ramp(t, 0.1, 0.6)); face(mochi, 'cat'); const w = ramp(t, 0.6, 0.3); mochi.aR.sh.rotation.set(-2.3 * w, 0, 0.25 * w + sin(t * 7) * 0.2 * w); mochi.aR.el.rotation.set(-0.2 * w, 0, 0);
  const h = headP(mochi); push([619.6, h.y + 0.3, -4.9, h.x, h.y - 0.3, h.z, 38], [619.5, h.y + 0.2, -4.3, h.x, h.y - 0.3, h.z, 36], t, d); });
S(40, (t, d) => { cls(); day(2); turned(); atBack('smile'); deskPencil(NPEN, 'nell'); backCu(t, d, { dist: 5.0, yaw: 0.05, push: 0.4, fov: 38 }); }, 'Right', 1);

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
// whoever is speaking nods on each word and opens their mouth (Milo only on the lines he says aloud in the scene)
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([23, 34]);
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
  propsReset(); props2Reset(); smartReset(); rollReset();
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
window.__probe = (code, t) => { animate(t); const r = code ? eval(code) : null; farSets(); smartPost(); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return r; };   // dev tool (stage.js)
window.renderAt(0);
window.__ready = true;
