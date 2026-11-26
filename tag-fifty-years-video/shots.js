// ====================== THE SAME GAME OF TAG: shots cut on the narration's word timings ======================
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
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });
const sunFrom = (dx, dy, dz) => sun.position.set(sun.target.position.x + dx, dy, sun.target.position.z + dz);
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
const WZ = -6.1;
const atWin = (c, x, f = 'smile', z = WZ) => { A(c, x, z, PI, 0); face(c, f); c.aR.sh.rotation.z = 0.03; c.aL.sh.rotation.z = -0.03; return c; };
const outWin = (t, d, a = [WXC + 0.5, 4.5, -16.5, WXC, 4.2, -6, 40], b = [WXC + 0.4, 4.4, -15.4, WXC, 4.2, -6, 40]) => { push(a, b, t, d); sunFrom(14, 46, -44); };
// ---------- this story ----------
const SW = -9.2, SWY = 0.3, ROAD = 0.12, YY = 0.12, PORCH = 1.2;                    // the north sidewalk line people walk on (clear of lamps and hedges), heights
const pell = t1;
FACEMAP.mail = (k) => k === 'stachetalk' ? k : (k === 'shock' || k === 'sad') ? 'stachesad' : 'stache';
// Mister Pell walking with his groceries in his left hand and his right hand out
function groc(c = pell, sw = 0) { BAG.visible = true; c.aL.sh.rotation.set(sw, 0, -0.24); c.aL.el.rotation.set(-0.04, 0, 0); }
function handOut(c = pell, k = 1, shake = 0) { c.aR.sh.rotation.set(-1.32 * k + shake, 0, 0.1); c.aR.el.rotation.set(-0.08 * k, 0, 0); }
function pellWalks(t, x0, v = 0.9, f = 'flat', z = SW, out = 1) { const x = x0 + v * t; A(pell, x, z, v >= 0 ? PI / 2 : -PI / 2, SWY); walkP(pell, t, 3.6, 0.26); groc(pell, sin(t * 3.6) * 0.12); handOut(pell, out); face(pell, f); return x; }
function runs(c, x, z, ry, y, t, f = 'shock', fr = 12) { A(c, x, z, ry, y); runP(c, t, fr); if (c === zara) { walkP(c, t, fr, 0.8); c.aR.el.rotation.x = c.aL.el.rotation.x = -1.3; c.body.rotation.x = 0.14; c.air = Math.abs(sin(t * fr)) * 0.35; } face(c, f); return c; }
const along = (x0, v, t) => x0 + v * t;
// a crouch: knees bent, body leaning forward; k = 0..1
function crouch(c, k = 1, lean = 0.3) { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.0 * k; l.el.rotation.x = 1.6 * k; } c.body.rotation.x = lean * k; c.neck.rotation.x = -lean * k * 0.9; c.aR.sh.rotation.set(-0.4 * k, 0, 0.05); c.aL.sh.rotation.set(-0.4 * k, 0, -0.05); }
// sitting on a step or edge: the feet rest at y, the knees bent
function sits(c, x, z, ry, y, knee = 1.5) { A(c, x, z, ry, y); sitP(c, knee); return c; }
// standing behind a hedge, peeking over it
const HB = HEDGE_Z - 2.75;
const yOf = (z) => { const a = Math.abs(z); return a < 4.5 ? ROAD : a < 7.9 ? 0.47 : a < 12.0 ? SWY : 0; };      // ground height for a runner (feet reach far ahead)
function peek(c, x, f = 'shock', ry = 0, low = 0.4) { A(c, x, HB, ry, 0); crouch(c, low, 0.2); face(c, f); return c; }
function hedgeCrowd(f = 'shock') { peek(zara, -46.2, f, 0.25); peek(dash, -41.6, f, 0.2); peek(mail, -57.8, f, 0.35); peek(k1, -53.4, f, 0.3); peek(mom, -32.3, f, 0.15); peek(milo, -27.9, f, 0.1); }
// Mochi at Mister Pell's gate, Pell just inside it
const GX = -74, MZ = -8.75, PZ = -10.6;
const atGate = (mf = 'cat', pf = 'flat', back = 0) => { A(mochi, GX, MZ, PI, SWY); face(mochi, mf); A(pell, GX, PZ - back, 0, PZ - back > -11.0 ? SWY : 0.16); face(pell, pf); pell.aL.sh.rotation.z = -0.03; pell.aR.sh.rotation.z = 0.03; };
const cuMochi = (t, d, s = 1) => push([GX + 7 * s, 5.0, MZ - 3.4, GX, 4.9, MZ, 34], [GX + 6.4 * s, 4.95, MZ - 3.1, GX, 4.9, MZ, 34], t, d);
const cuPell = (t, d, s = 1, back = 0) => push([GX - 7 * s, 5.4, PZ - back + 3.4, GX, 4.7, PZ - back, 34], [GX - 6.4 * s, 5.35, PZ - back + 3.1, GX, 4.7, PZ - back, 34], t, d);
// the living room: Grandma knitting in her armchair
function granKnits(t, stop = 0) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); const k = 1 - stop; gran.aR.el.rotation.x = -0.9 + sin(t * 10) * 0.1 * k; gran.aL.el.rotation.x = -0.9 - sin(t * 10) * 0.1 * k; face(gran, 'smile'); gran.neck.rotation.x = 0.22 * k; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
const cuGran = (t, d, o = {}) => cu(gran, t, d, { dist: 7.6, yaw: 0.25, ...o });
const room = () => { md('inday'); SUN1.visible = true; };
function md(name, flash = 0) { mood(name, flash); }
// fifty years ago
const past = () => { md('past'); board.visible = false; };
const KIDS = () => [yp, fA, fB, fC, fD];
function yardTag(t, slow = 1, cx = 113, cz = -21, r = 5.6) { KIDS().forEach((c, i) => { const a = -t * 0.75 * slow + i * TAU / 5; A(c, cx + Math.cos(a) * r, cz + Math.sin(a) * r, -a + PI, YY); runP(c, t * slow + i * 0.3, 12 * slow); face(c, i === 1 ? 'happy' : 'laugh'); c.air *= slow; }); }

// 0 In this town, the same game of tag has lasted fifty years.
S(0, (t, d) => { md('day'); shadowHalf = 40; const x = pellWalks(t, -66.5); runs(k1, along(-55, 5.2, t), -3.2, PI / 2, ROAD, t); runs(k2, along(-50, 5.6, t), 2.2, PI / 2, ROAD, t + 0.4); setDog(along(-47, 6.5, t), -0.6, 0, t);
  push([-41, 17, 13, -58, 2.4, -6, 50], [-42.5, 15.5, 12, -58, 2.4, -6, 50], t, d); });
S(0, (t, d) => { md('day'); const x = pellWalks(t + 1.2, -66.5, 0.9, 'flat'); cam([x + 6.6, 5.4, SW + 2.6, x, 4.6, SW, 40]); }, 'tag');
S(0, (t, d) => { md('day'); push([106.4, 4.4, -12.5, 106, 4.2, -28, 40], [106.3, 4.3, -14.5, 106, 4.2, -28, 40], t, d, eo); }, 'fifty');
// 1 Mister Pell has been it since he was nine years old. And in fifty years, he has never tagged anybody.
S(1, (t, d) => { md('day'); const x = pellWalks(t + 4, -66.5, 0.9, 'smile'); push([x - 1.2, 4.6, SW + 8.4, x, 4.2, SW, 44], [x - 1.0, 4.6, SW + 7.6, x, 4.2, SW, 44], t, d); });
S(1, (t, d) => { md('day'); shadowHalf = 36; const x = pellWalks(t + 7, -72.5, 0.9, 'flat'); const k = ramp(t, 0.15, 0.5); A(k2, x + 3.4 + 2.6 * k, SW + 4.6 + 2.2 * k, -2.3, ROAD); face(k2, 'shock'); armsUpP(k2, k); k2.air = 0.6 * pulse(t, 0.15, 0.5);
  push([x + 3.4, 4.6, 13.5, x + 3.4, 3.4, SW + 2, 50], [x + 3.2, 4.6, 12.8, x + 3.4, 3.4, SW + 2, 50], t, d); }, 'And');
// 2 Because the second he turns the corner, the whole town runs.
S(2, (t, d) => { md('day'); shadowHalf = 34; const x = pellWalks(t, -51, 0.9, 'flat', SW, ramp(t, 0.4, 0.6)); push([x + 6.2, 1.5, SW + 2.6, x, 4.8, SW, 46], [x + 5.8, 1.5, SW + 2.4, x, 4.8, SW, 46], t, d); });
S(2, (t, d) => { md('day'); shadowHalf = 60; pellWalks(t + 3, -66.5); const run = (c, x0, z, v, ph) => runs(c, along(x0, v, t), z, v > 0 ? PI / 2 : -PI / 2, ROAD, t + ph);
  run(k1, -55, -3.6, 5.6, 0); run(k2, -51, 3.6, 5.2, 0.3); run(zara, -48, 0, 6, 0.5); run(dash, -44, -3.6, 6.4, 0.2); run(t2, -60.5, 3.6, 4.4, 0.1); run(mail, -40, 0, 5.0, 0.4);
  push([-44, 26, 22, -50, 1, -5, 54], [-43, 27, 22, -48, 1, -5, 54], t, d); }, 'whole');
// 3 Kids run. Dogs run. The mailman throws his letters in the air and runs.
S(3, (t, d) => { md('day'); shadowHalf = 34; runs(zara, along(-30, 6, t), -2.4, PI / 2, ROAD, t, 'shock'); runs(dash, along(-34, 6.4, t), 2.0, PI / 2, ROAD, t + 0.3, 'shock'); const xm = along(-28, 6, t);
  push([xm + 9, 3.4, 9.5, xm - 2, 3.4, 0, 46], [xm + 10, 3.4, 9.5, xm - 1, 3.4, 0, 46], t, d); });
S(3, (t, d) => { md('day'); shadowHalf = 34; const x = along(-14, 7.5, t); setDog(x, 2.4, 0, t); push([x + 6, 2.8, 9.5, x, 1.6, 2.4, 40], [x + 6.6, 2.8, 9.5, x + 0.6, 1.6, 2.4, 40], t, d); }, 'Dogs');
const MAILX = -6;
S(3, (t, d) => { md('day'); shadowHalf = 30; const tt = t - 0.45; A(mail, MAILX, -3, -0.4, ROAD); face(mail, 'shock'); const k = ramp(t, 0.1, 0.35); armsUpP(mail, k); throwLetters(tt, MAILX, 6.2, -3);
  if (t > d - 0.4) { const kk = ramp(t, d - 0.4, 0.3); mail.root.rotation.y = lerp(-0.4, PI / 2, kk); }
  push([MAILX - 1.6, 4.0, 9.5, MAILX, 6.0, -3, 50], [MAILX - 1.4, 4.0, 8.6, MAILX, 6.2, -3, 50], t, d); }, 'mailman');
// 4 Not today, Pell!
S(4, (t, d) => { md('day'); shadowHalf = 30; const x = along(MAILX + 1, 5, t); runs(mail, x, -3, PI / 2, ROAD, t, 'stache'); mail.neck.rotation.y = -0.9; throwLetters(t + 1.1, MAILX, 6.2, -3); cam([x + 7.5, 5.4, 4.4, x, 4.6, -3, 40]); });
// 5 Even Mom hides behind the hedge when he walks by with his groceries.
const momHides = (k = 1) => { A(mom, -32.3, HB, 0.15, 0); crouch(mom, k, 0.3); face(mom, 'shock'); };
S(5, (t, d) => { md('day'); shadowHalf = 34; momHides(ramp(t, 0.15, 0.4)); pellWalks(t, -42, 0.9); push([-25.6, 6.2, -18.4, -37.5, 2.8, -9, 50], [-26.0, 6.1, -17.8, -37.5, 2.8, -9, 50], t, d); });
S(5, (t, d) => { md('day'); shadowHalf = 34; momHides(); const x = pellWalks(t + 3, -42, 0.9); push([x - 1.5, 3.4, 3.4, x + 0.5, 3.9, SW - 1.5, 46], [x - 1.3, 3.4, 3.0, x + 0.5, 3.9, SW - 1.5, 46], t, d); }, 'walks');
// 6 Get down! He's got bananas.
S(6, (t, d) => { md('day'); shadowHalf = 30; momHides(); mom.neck.rotation.y = 0.45; A(milo, -27.9, HB, -0.1, 0); crouch(milo, ramp(t, 0.15, 0.4), 0.3); face(milo, 'shock');
  push([-30.1, 8.6, -1.6, -30.1, 4.0, -15, 50], [-30.1, 8.4, -2.4, -30.1, 4.0, -15, 50], t, d); });
// 7 He never runs. He never shouts. He just walks by, very slowly, with one hand out.
S(7, (t, d) => { md('day'); const x = pellWalks(t, -20, 0.9); cam([x + 0.2, 4.2, 4.6, x + 0.2, 4.3, SW, 46]); });
S(7, (t, d) => { md('day'); const x = pellWalks(t + 2.4, -20, 0.9); push([x + 9.5, 3.6, SW + 1.2, x, 3.8, SW, 36], [x + 8.6, 3.6, SW + 1.1, x, 3.8, SW, 36], t, d); }, 'just');
S(7, (t, d) => { md('day'); const x = pellWalks(t + 4.2, -20, 0.6, 'flat'); cam([x + 1.6, 4.2, SW + 7.4, x + 1.4, 3.9, SW, 40]); }, 'one');
// 8 Tag?
S(8, (t, d) => { md('day'); A(pell, -14.2, SW, PI / 2 + 0.3, SWY); groc(pell); handOut(pell, 1); face(pell, 'smile'); cu(pell, t, d, { dist: 7.2, yaw: 0.1, push: 0.2 }); });
// 9 And nobody is ever there.
S(9, (t, d) => { md('day'); shadowHalf = 50; A(pell, -14.2, SW, PI / 2 + 0.3, SWY); groc(pell); handOut(pell, 1 - 0.3 * ramp(t, 0.5, 0.6)); face(pell, 'sad'); push([0, 11, 10, -13, 2.6, -8, 50], [2, 13, 12, -13, 2.6, -8, 50], t, d); });
// 10 My little sister Mochi is four. She's too small to run from anything.
const MOCHIPORCH = () => { sits(milo, -24, -15.9, 0, 0.5, 1.32); face(milo, 'smile'); A(mochi, -19.2, -14.9, 0, 0); face(mochi, 'cat'); };
S(10, (t, d) => { md('day'); A(mochi, -21, -13.8, 0.2, 0); face(mochi, 'cat'); mochi.aR.sh.rotation.set(-2.6 + sin(t * 8) * 0.25, 0, 0.3); cu(mochi, t, d, { dist: 7.4, yaw: 0.1, push: 0.5 }); });
S(10, (t, d) => { md('day'); shadowHalf = 30; const x = along(2, 0.6, t); A(mochi, x, SW, PI / 2, SWY); runP(mochi, t, 7); mochi.air *= 0.4; face(mochi, 'happy'); push([x + 5.2, 3.2, 1.6, x + 0.6, 3.0, SW, 48], [x + 5.0, 3.2, 1.2, x + 0.8, 3.0, SW, 48], t, d); }, 'small');
// 11 Milo, why does nobody let Mister Pell catch them?
S(11, (t, d) => { md('day'); MOCHIPORCH(); mochi.neck.rotation.y = 0.1; milo.neck.rotation.y = -0.35; push([-21.0, 4.8, -1.6, -21.0, 3.2, -15, 54], [-21.0, 4.7, -2.4, -21.0, 3.2, -15, 54], t, d); });
// 12 I didn't know. So I asked around.
S(12, (t, d) => { md('day'); MOCHIPORCH(); face(milo, 'flat'); milo.aR.sh.rotation.set(0, 0, 0.35 * pulse(t, 0.2, 0.7)); milo.aL.sh.rotation.set(0, 0, -0.35 * pulse(t, 0.2, 0.7)); cu(milo, t, d, { dist: 7.0, yaw: 0.2 }); });
const ZDX = 8, ZDZ = SW;
S(12, (t, d) => { md('day'); const x = along(ZDX - 4.4, 2.2, Math.min(t, 1.5)); A(milo, x, ZDZ, PI / 2, SWY); if (t < 1.5) walkP(milo, t, 4.6, 0.3); face(milo, 'smile'); A(zara, ZDX + 1.6, ZDZ - 0.6, -1.25, SWY); A(dash, ZDX + 3.4, ZDZ + 1.6, -1.75, SWY);
  push([ZDX - 1.0, 6.4, 9.6, ZDX + 0.6, 3.6, ZDZ, 60], [ZDX - 0.8, 6.2, 8.8, ZDX + 0.6, 3.6, ZDZ, 60], t, d); }, 'asked');
// 13 If he tags you, you're it. Do you want to be it for fifty years?
S(13, (t, d) => { md('day'); A(milo, ZDX - 1.1, ZDZ, PI / 2, SWY); A(zara, ZDX + 1.6, ZDZ - 0.6, -1.25, SWY); face(zara, 'flat'); A(dash, ZDX + 3.4, ZDZ + 1.6, -1.75, SWY); cu(zara, t, d, { dist: 7.2, yaw: -0.75 }); });
// 14 My uncle got close once. He still sleeps in his running shoes.
S(14, (t, d) => { md('day'); A(milo, ZDX - 1.1, ZDZ, PI / 2, SWY); A(zara, ZDX + 1.6, ZDZ - 0.6, -1.25, SWY); A(dash, ZDX + 3.4, ZDZ + 1.6, -1.75, SWY); face(dash, 'smile'); dash.neck.rotation.z = -0.08; cu(dash, t, d, { dist: 7.0, yaw: 0.7 }); });
S(14, (t, d) => { room(); Fl(uncle, 395.5, 2.78, -5.0, -PI / 2, PI / 2, 0); face(uncle, 'blink'); for (const l of [uncle.lR, uncle.lL]) l.sh.rotation.x = 0; uncle.lR.sh.rotation.x = -0.08 * sin(t * 2); push([395.8, 10.5, 3.2, 395.6, 2.6, -5.0, 48], [395.8, 10.0, 2.6, 395.6, 2.6, -5.0, 48], t, d); }, 'sleeps');
// 15 So I asked Grandma. She was there when it started.
const tellGran = (t, f = 'smile') => { granKnits(t); A(milo, 395.4, 4.6, -1.2, 0); face(milo, f); };
S(15, (t, d) => { room(); granKnits(t); const x = lerp(399.5, 395.4, sm(t / (d * 0.6))); A(milo, x, 4.6, -1.2 - 0.3, 0); if (t < d * 0.6) walkP(milo, t, 4.6, 0.3); push([393.3, 5.6, 15.2, 392.6, 4.1, 3.6, 56], [393, 5.4, 14.2, 392.6, 4.1, 3.6, 56], t, d); });
// 16 It was the last day of summer, dear. All of little Pell's friends were moving away that night. Every single one.
S(16, (t, d) => { room(); tellGran(t); cuGran(t, d, { dist: 7.2, yaw: 0.35 }); });
S(16, (t, d) => { past(); shadowHalf = 40; yardTag(t); push([126, 9, -3.5, 113, 2.8, -21, 50], [125, 8.5, -4.5, 113, 2.8, -21, 50], t, d); }, 'All');
const TRX = -38, PKX = -60;
function trucks(t, drive = 0) { put(TRUCK, TRX + drive * 1.0, 0.12, -3, 0); put(PICKUP, PKX + drive, 0.12, -3, 0); put(BOXES, -54.5, 0.3, -8.8, 0); }
S(16, (t, d) => { past(); shadowHalf = 50; trucks(t); A(fA, -48, -8.8, 0.4, SWY); face(fA, 'sad'); A(fB, -61, SW, -0.3, SWY); face(fB, 'sad'); push([-58, 9.5, 20, -46, 3.2, -6, 52], [-57, 9.5, 19.2, -46, 3.2, -6, 52], t, d); }, 'moving');
S(16, (t, d) => { past(); shadowHalf = 70; trucks(t); put(TRUCK, -12, 0.12, -3, 0); A(fA, -48, -8.8, 0.4, SWY); face(fA, 'sad'); push([-64, 30, 26, -36, 0, -8, 52], [-62, 32, 27, -36, 0, -8, 52], t, d); }, 'Every');
// 17 So they played one last game of tag in the school yard. And the last one tagged was Pell.
S(17, (t, d) => { past(); shadowHalf = 40; yardTag(t + 2); push([113, 22, 2, 113, 0, -20, 50], [113, 24, 3, 113, 0, -20, 50], t, d); });
const YP = [113, -19.6];
const tagMoment = (t, k) => { A(yp, YP[0], YP[1], 0.0, YY); face(yp, k > 0.5 ? 'shock' : 'laugh'); A(fA, YP[0], YP[1] - 1.92 - 1.4 * (1 - k), 0.0, YY); face(fA, 'laugh'); if (k < 1) walkP(fA, t, 8, 0.3 * (1 - k)); fA.aR.sh.rotation.set(-lerp(2.3, 1.94, k), 0, 0.1); fA.aR.el.rotation.set(-0.05, 0, 0); };
S(17, (t, d) => { past(); shadowHalf = 30; tagMoment(t, ramp(t, 0.05, 0.4)); cam([YP[0] + 4.6, 4.6, YP[1] + 7.6, YP[0] + 0.5, 4.0, YP[1] - 0.8, 44]); }, 'last', 1);
S(17, (t, d) => { past(); shadowHalf = 30; A(yp, YP[0], YP[1], 0.0, YY); face(yp, 'smile'); handOut(yp, ramp(t, 0.2, 0.5)); cu(yp, t, d, { dist: 7.2, yaw: 0.25, push: 0.4 }); }, 'Pell');
// 18 Then the trucks drove off. And nobody ever came back to tag him.
S(18, (t, d) => { past(); shadowHalf = 60; const dx = 6 * t; trucks(t, dx); pickupSeat(fB, t, PKX + dx, 'sad'); A(yp, -44, -8.4, 0.3, SWY); face(yp, 'sad'); yp.aR.sh.rotation.set(-2.7 + sin(t * 8) * 0.2, 0, 0.3);
  push([-38, 6.5, 17, -47, 3.0, -5, 52], [-38.6, 6.3, 16.4, -47, 3.0, -5, 52], t, d); });
S(18, (t, d) => { past(); shadowHalf = 60; A(yp, -44, -8.4, 0.5, SWY); face(yp, 'sad'); handOut(yp, 0.85); push([-30, 3.2, 8, -44, 3.6, -8.4, 40], [-31.5, 3.2, 7.4, -44, 3.6, -8.4, 40], t, d); }, 'nobody');
// 19 But why is he still it?
S(19, (t, d) => { room(); tellGran(t, 'shock'); cu(milo, t, d, { dist: 6.8, yaw: -0.3 }); });
// 20 As long as he's it, the game isn't over. And as long as the game isn't over, they're all still playing.
S(20, (t, d) => { room(); tellGran(t); granKnits(t, ramp(t, 0.3, 0.6)); gran.neck.rotation.x = 0.22 * (1 - ramp(t, 0.3, 0.6)); cuGran(t, d, { dist: 6.8, yaw: 0.4 }); });
S(20, (t, d) => { past(); shadowHalf = 40; yardTag(t + 5, 0.45); push([113, 9.5, -2.5, 113, 2.6, -21, 48], [113, 9.0, -4.0, 113, 2.6, -21, 48], t, d); }, 'still');
// 21 That night, I looked out at his porch. Mister Pell was sitting all alone, counting to ten. Then he waited. Then he started again.
const PPX = -74, PPZ = -14.9;
function night() { md('night'); PORCHL.intensity = 60; PORCHL.position.set(-71.4, 7.2, -12.6); hemi.intensity += 0.5; }
const pellSits = (t, f = 'flat', counting = false) => { sits(pell, PPX, PPZ, 0, 0.5, 1.25); face(pell, f); pell.aR.sh.rotation.set(-0.35, 0, 0.12); pell.aL.sh.rotation.set(-0.35, 0, -0.12); if (counting) { const k = (t * 1.6) % 1; if (k < 0.45) face(pell, 'talk'); pell.neck.rotation.x = 0.05 * sin(t * 10); } };
S(21, (t, d) => { night(); PORCHL.position.set(WXC, 7, -13); SUN1.visible = false; atWin(milo, WXC + 1.9, 'flat'); atWin(mochi, WXC - 2.4, 'cat'); outWin(t, d, [WXC - 0.2, 5.2, -18.5, WXC - 0.2, 4.9, -6, 46], [WXC - 0.2, 5.1, -17.4, WXC - 0.2, 4.9, -6, 46]); });
S(21, (t, d) => { night(); shadowHalf = 34; pellSits(t); push([-80.5, 5.2, 1.5, -74, 3.4, -15, 46], [-80.0, 5.0, 0.6, -74, 3.4, -15, 46], t, d); }, 'Mister');
S(21, (t, d) => { night(); pellSits(t, 'flat', true); cu(pell, t, d, { dist: 8.4, yaw: 0.3, up: 0.6, ty: -0.4, push: 0.4 }); }, 'counting');
S(21, (t, d) => { night(); shadowHalf = 50; pellSits(t, 'sad'); push([-82, 4.2, -15, -60, 2.4, 2, 50], [-82, 4.2, -15.5, -60, 2.4, 2, 50], t, d); }, 'Then', 0);
S(21, (t, d) => { night(); pellSits(t + 2, 'flat', true); cu(pell, t, d, { dist: 9.0, yaw: -0.35, up: 0.6, ty: -0.4, push: 0.3 }); }, 'Then', 1);
// 22 The next morning, Mochi walked straight down the middle of the street, to Mister Pell's gate.
S(22, (t, d) => { md('dawn'); shadowHalf = 60; const x = along(-36, -2.0, t); A(mochi, x, 0, -PI / 2, ROAD); walkP(mochi, t, 5, 0.32); face(mochi, 'cat'); push([x + 16, 13, 9, x - 4, 1.4, 0, 46], [x + 14, 12, 8, x - 4, 1.4, 0, 46], t, d); });
S(22, (t, d) => { md('dawn'); shadowHalf = 40; const k = sm(t / Math.max(0.1, d - 0.3)); const zz = lerp(-3.6, MZ, k); A(mochi, GX + 0.2, zz, PI, zz < -7.9 ? SWY : zz < -4.5 ? 0.47 : ROAD); if (k < 1) walkP(mochi, t, 5, 0.32); face(mochi, 'cat'); A(pell, GX, PZ - 2.6, 0, 0.16); face(pell, 'shock'); push([GX + 4.4, 4.6, 4.5, GX, 3.6, -10, 50], [GX + 4, 4.4, 3.6, GX, 3.6, -10, 50], t, d); }, 'Mister');
// 23 The whole street watched from behind the hedges.
S(23, (t, d) => { md('dawn'); shadowHalf = 60; hedgeCrowd('shock'); atGate(); push([-40, 11, 8, -46, 3.2, -14, 58], [-39, 11.5, 9, -46, 3.2, -14, 58], t, d); });
// 24 She's not running. Why isn't she running?
S(24, (t, d) => { md('dawn'); hedgeCrowd('shock'); cu(dash, t, d, { dist: 7.0, yaw: -0.35, ty: 0.2 }); });
// 25 Mister Pell looked down at her. His hand was shaking.
S(25, (t, d) => { md('dawn'); atGate('cat', 'flat', 1.6); pell.neck.rotation.x = 0.35; mochi.neck.rotation.x = -0.3; push([GX - 9.6, 4.6, -10.0, GX, 3.9, -10.2, 44], [GX - 9.0, 4.6, -10.0, GX, 3.9, -10.2, 44], t, d); });
S(25, (t, d) => { md('dawn'); atGate('cat', 'sad', 1.6); pell.neck.rotation.x = 0.35; mochi.neck.rotation.x = -0.3; handOut(pell, 0.75, sin(t * 40) * 0.04); cam([GX + 4.6, 4.4, -7.0, GX + 1.5, 3.9, -10.4, 36]); }, 'His');
// 26 You can tag me. I'm slow anyway.
S(26, (t, d) => { md('dawn'); atGate('happy', 'sad', 1.6); mochi.neck.rotation.x = -0.3; cuMochi(t, d); });
// 27 And very, very gently, he did.
const tagMochi = (k, step = 1) => { atGate('cat', 'smile', 1.6 * (1 - step)); if (step < 1) walkP(pell, step * 3, 4, 0.25 * (1 - step)); pell.aR.sh.rotation.set(-lerp(2.15 * sm(step / 0.6), 1.9, k), 0, 0.03); pell.aR.el.rotation.set(-0.04, 0, 0); };
S(27, (t, d) => { md('dawn'); tagMochi(sm((t - 0.55) / (d - 0.65)), sm(t / 0.55)); push([GX + 7.4, 7.8, MZ - 0.9, GX + 0.6, 3.9, MZ - 0.9, 44], [GX + 7.0, 7.6, MZ - 0.9, GX + 0.6, 3.9, MZ - 0.9, 44], t, d); });
// 28 Tag.
S(28, (t, d) => { md('dawn'); tagMochi(0.85); cuPell(t, d); });
// 29 For the first time in fifty years, Mister Pell was not it. He just stood there. He didn't know what to do with his hands.
S(29, (t, d) => { md('dawn'); shadowHalf = 40; atGate('happy', 'shock'); push([GX + 10.5, 7.6, -3.6, GX, 3.6, -9.8, 50], [GX + 10, 7.4, -4.2, GX, 3.6, -9.8, 50], t, d); });
S(29, (t, d) => { md('dawn'); atGate('happy', 'shock'); cuPell(t, d); }, 'He');
S(29, (t, d) => { md('dawn'); atGate('happy', 'flat'); const a = sin(t * 3.4), b = sin(t * 2.3 + 1); pell.aR.sh.rotation.set(-0.15 - 0.2 * a, 0, 0.05); pell.aL.sh.rotation.set(-0.3 + 0.3 * b, 0, -0.05 - 0.05 * a); pell.aR.el.rotation.x = -0.3; pell.aL.el.rotation.x = -0.3 - 0.2 * b;
  push([GX - 7.4, 4.2, PZ + 3.6, GX, 3.4, PZ, 50], [GX - 6.8, 4.2, PZ + 3.3, GX, 3.4, PZ, 50], t, d); }, 'hands');
// 30 So Mochi tagged him right back.
// Mochi steps back, lifts her arm high, steps in, and lowers her hand onto his shoulder (k = 0..1)
const tagBack = (k) => { atGate('happy', 'flat'); const up = sm(k / 0.35), inn = sm((k - 0.35) / 0.35), down = sm((k - 0.7) / 0.3); mochi.root.position.z = MZ + 1.0 * (1 - inn); mochi.o.baseY = SWY; if (k > 0.35 && k < 0.7) walkP(mochi, k * 6, 6, 0.2); mochi.aL.sh.rotation.set(-lerp(2.15 * up, 1.9, down), 0, -0.03); mochi.aL.el.rotation.set(-0.04, 0, 0); mochi.neck.rotation.x = -0.2; };
S(30, (t, d) => { md('dawn'); tagBack(clamp((t - 0.1) / 1.0)); if (t > 0.5) face(pell, 'shock'); push([GX + 7.4, 7.8, MZ - 0.9, GX + 0.6, 3.9, MZ - 0.9, 44], [GX + 7.0, 7.6, MZ - 0.9, GX + 0.6, 3.9, MZ - 0.9, 44], t, d); });
// 31 Tag! You're it.
S(31, (t, d) => { md('dawn'); tagBack(1); face(mochi, 'happy'); face(pell, 'shock'); cuMochi(t, d, -1); });
// 32 Hey! No tag-backs!
S(32, (t, d) => { md('dawn'); atGate('happy', 'shock', 1.2); pell.aR.sh.rotation.set(-0.15, 0, 1.15); cuPell(t, d, -1, 1.2); });
// 33 I'm four. I don't know that rule.
S(33, (t, d) => { md('dawn'); atGate('happy', 'shock', 1.2); mochi.neck.rotation.z = 0.15; cuMochi(t, d, -1); });
// 34 And Mister Pell ran. Nobody had ever seen him run. He was surprisingly fast.
S(34, (t, d) => { md('day'); shadowHalf = 30; const z = lerp(PZ, -3, sm(t / d)); A(pell, GX - 0.3 * t, z, 0.25, yOf(z)); runP(pell, t, 11); face(pell, 'laugh'); const xm = GX + 3 + 3 * t; A(mochi, xm, -4.2, PI / 2, ROAD); runP(mochi, t, 7); mochi.air *= 0.5; face(mochi, 'happy');
  push([GX + 3.6, 1.4, 4.2, GX, 4.4, -8, 52], [GX + 3.6, 1.4, 4.6, GX, 4.6, -6, 52], t, d); });
S(34, (t, d) => { md('day'); shadowHalf = 60; hedgeCrowd('shock'); zara.air = 0.3 * pulse(t, 0.1, 0.35); dash.air = 0.3 * pulse(t, 0.2, 0.35); push([-38, 6.2, 2, -46, 4.8, -14, 56], [-38.5, 6.2, 1.2, -46, 4.8, -14, 56], t, d); }, 'Nobody');
S(34, (t, d) => { md('day'); shadowHalf = 36; const x = along(-66, 9, t); runs(pell, x, -2.4, PI / 2, ROAD, t, 'laugh', 13); cam([x + 3, 3.6, 9.5, x + 1, 3.6, -2.4, 46]); }, 'He');
// 35 He chased Dash over a fence. He chased the mailman around the mailbox. He chased Mom right through her own hedge.
const FX = 110, FZ = -8.9;
S(35, (t, d) => { md('day'); shadowHalf = 34; const z = lerp(-16, -2, t / d); const j = clamp((z - (FZ - 3.6)) / 7.2), air = Math.sin(j * PI) * 2.9; A(dash, FX, z, 0, j > 0 && j < 1 ? YY : (z > FZ ? yOf(z) : YY)); face(dash, 'shock');
  if (j > 0 && j < 1) { dash.air = air; armsUpP(dash, 0.8); sitP(dash, 1.4); } else runP(dash, t, 12);
  const zp = Math.min(z - 6.5, FZ - 2.8); runs(pell, FX - 0.6, zp, 0, YY, t + 0.2, 'laugh'); if (zp >= FZ - 2.8) { walkP(pell, t, 6, 0.1); armsUpP(pell, 0.7); } cam([FX + 9.5, 4.2, -0.5, FX, 3.0, -9.5, 50]); });
S(35, (t, d) => { md('day'); shadowHalf = 30; const r = 3.9, a0 = t * 2.2; for (const [c, off, f] of [[mail, 0, 'shock'], [pell, PI * 0.85, 'laugh']]) { const a = a0 - off; A(c, MBX + Math.cos(a) * r, MBZ + Math.sin(a) * r, -a, yOf(MBZ + Math.sin(a) * r)); runP(c, t * 1.2 + off, 12); face(c, f); }
  cam([MBX + 0.5, 15, MBZ + 11, MBX, 1.6, MBZ, 46]); }, 'He', 1);
S(35, (t, d) => { md('day'); shadowHalf = 30; const tb = 0.04; burst(t - tb); const z = -14.6 + 6.5 * t; runs(mom, -30.45, z, 0, yOf(z), t, 'shock'); const zp = -14.6 + 6.5 * (t - 0.75); if (zp > -14.6) runs(pell, -30.45, zp, 0, yOf(zp), t + 0.3, 'laugh');
  push([-27, 4.6, 6, -30.3, 3.2, -11, 50], [-27.4, 4.4, 5, -30.3, 3.2, -11, 50], t, d); }, 'He', 2);
// 36 And he laughed the whole way. Nobody had ever heard him laugh, either.
S(36, (t, d) => { md('day'); shadowHalf = 34; const x = along(-10, 8, t); runs(pell, x, -1.5, PI / 2, ROAD, t, (t * 3) % 1 < 0.5 ? 'laugh' : 'happy', 12); cam([x + 4.6, 4.8, 5.6, x, 4.6, -1.5, 38]); });
S(36, (t, d) => { md('day'); A(gran, -20.2, -17.2, 0.25, PORCH); face(gran, t < 0.6 ? 'shock' : 'smile'); A(mochi, -24.8, -17.0, 0.0, PORCH); face(mochi, 'happy'); cu(gran, t, d, { dist: 8.2, yaw: 0.15, ty: -0.3 }); }, 'Nobody');
// 37 By sunset, he was lying in the grass, out of breath, still it.
const LIEX = -14, LIEZ = 20;
function lies(c, x, z, yaw, f) { Fl(c, x, 0.77, z, -PI / 2, yaw, 0); face(c, f); return c; }
// five of them on their backs, heads together like a star; Pell's feet point to the bottom of the picture
function lawn(t, breathe = 1) { [[pell, 'laugh'], [mochi, 'happy'], [dash, 'cool'], [zara, 'happy'], [milo, 'happy']].forEach(([c, f], i) => { const a = i * TAU / 5, dx = Math.sin(a), dz = Math.cos(a); lies(c, LIEX + dx * 5.6, LIEZ + dz * 5.6, Math.atan2(dx, dz), f); });
  pell.body.position.y = 2 + 0.04 * sin(t * 7) * breathe; }
S(37, (t, d) => { md('sunset'); shadowHalf = 34; lawn(t); push([LIEX, 31, LIEZ + 4.2, LIEX, 0, LIEZ + 0.6, 50], [LIEX, 28, LIEZ + 3.9, LIEX, 0, LIEZ + 0.6, 50], t, d); });
// 38 Fifty more years, then.
S(38, (t, d) => { md('sunset'); shadowHalf = 30; lawn(t, 0.6); face(pell, 'smile'); const h = wpos(pell.neck); push([h.x, 9.0, h.z + 3.0, h.x, 0.6, h.z + 0.6, 40], [h.x, 8.4, h.z + 2.8, h.x, 0.6, h.z + 0.6, 40], t, d); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => pell, mom: () => mom }, MILO_TALKS = new Set([19]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk', mochi: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room, the street outside its window, the hallway) must never show up on the horizon of the old town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false; treset();
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  skyWall(false);
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
