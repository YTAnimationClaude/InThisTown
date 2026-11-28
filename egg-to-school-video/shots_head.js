// ====================== EVERY KID CARRIES AN EGG: shots cut on the narration's word timings ======================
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
const yard = () => { mood('day'); shadowHalf = 40; RELIGHT = true; };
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

