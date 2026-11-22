// ====================== RED: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const run = (c, t, f = 12) => { runP(c, t, f); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.75; };
const ROAD = 0.13, FLOOR = 0.05, PORCH = 1.2, MX = -24, HX = -37, HZ = -2, KX = 30;
// sit on something low (kerb, step): hips just above seatY, feet flat on floorY in front
function sitLow(c, x, z, ry, seatY, floorY, phi = 0.85, toe = 0.5) { const hip = seatY + 0.5 + 0.014; Fl(c, x, hip + 0.5, z, 0, ry, 0); idleP(c, _T); c.body.position.y = 2; const v = new THREE.Vector3();
  const low = (th) => { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -(PI / 2 + th); l.el.rotation.x = PI / 2 + th - phi; l.ft.rotation.x = phi - toe; } c.root.updateMatrixWorld(true); let m = 9; for (const l of [c.lR, c.lL]) for (const zz of [-0.55, 0.89]) { v.set(0, -0.28, zz).applyMatrix4(l.ft.matrixWorld); m = Math.min(m, v.y); } return m; };
  let a = -0.4, b = 1.0; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (low(m) < floorY + 0.016) a = m; else b = m; } low(b);
  c.aR.sh.rotation.set(-0.55, 0, 0.03); c.aL.sh.rotation.set(-0.55, 0, -0.03); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.5; return c; }
const sitKerb = (c, x, ry = 0) => sitLow(c, x, -6.36, ry, 0.445, 0.12);
// Grandma's armchair (faces +z); feet dangle
function sitChair(c, t) { Fl(c, 389.6, 2.914, 2.3, 0, 0, 0); idleP(c, t); c.body.position.y = 2; for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -PI / 2; l.el.rotation.x = PI / 2 - 0.12; l.ft.rotation.x = 0.12; } c.aR.sh.rotation.set(-0.5, 0, 0.1); c.aL.sh.rotation.set(-0.5, 0, -0.1); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.6; return c; }
const scarf = (on = true, tail = 1) => { SCARF.visible = on; SCARF.userData.tail.scale.y = tail; };
const runner = (c, a, b, k, t, f = 12) => { const x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k); A(c, x, z, Math.atan2(b[0] - a[0], b[1] - a[1]), a[2] ?? 0.3); if (k < 0.999) run(c, t, f); return c; };

// 0 In this town, nothing is allowed to be red.
S(0, (t, d) => { mood('day'); A(milo, HX, HZ, 0.1, ROAD); face(milo, 'happy'); spread(milo, 0.35 + ramp(t, 0.3, 0.4) * 0.5); cam(mixv([HX + 1.5, 6.4, 15, HX - 0.5, 5.2, -8, 54], [HX + 1, 5.4, 11.5, HX - 0.2, 4.6, -6, 52], sm(t / d))); });
// 1 You see, our apples are green. Our stop signs are blue. And the fire truck is yellow.
S(1, (t, d) => { mood('day'); cam(mixv([3.5 + 2.6, 5.4, 4.5, 3.5, 4.0, -12.6, 48], [3.5 + 1.2, 4.6, 0.5, 3.5 - 0.6, 3.4, -12.6, 44], sm(t / d))); });
S(1, (t, d) => { mood('day'); cam(mixv([-8.6, 5.6, 6.4, -9.5, 6.8, -6.7, 46], [-9.2, 6.2, 2.6, -9.5, 6.9, -6.7, 42], eo(t / d))); }, 'Our', 1);
S(1, (t, d) => { mood('day'); const x = 34 - t * 7; put(TRUCK, x, 0.12, 2.6, 0); cam([x - 15, 5.2, 11.5, x - 1.6, 3.0, 2.4, 54]); }, 'And');
// 2 Tomatoes get picked early. Strawberries aren't even allowed in.
S(2, (t, d) => { mood('day'); cam(mixv([3.5 + 3.4, 4.8, -4.6, 3.5 + 1.5, 2.7, -12.4, 40], [3.5 + 2.6, 4.4, -6.0, 3.5 + 1.5, 2.7, -12.4, 38], eo(t / d))); });
S(2, (t, d) => { mood('day'); cam(mixv([3.5 + 0.5, 5.0, 1.5, 3.5, 5.15, -13.4, 44], [3.5 + 0.3, 5.1, -0.6, 3.5, 5.15, -13.4, 42], eo(t / d))); }, 'Strawberries');
// 3 Nobody knows why. There's just a sign at town hall. No red. Ever.
const shrug = (c, k) => { c.aR.sh.rotation.set(0, 0, 0.75 * k); c.aL.sh.rotation.set(0, 0, -0.75 * k); c.aR.el.rotation.z = 0.5 * k; c.aL.el.rotation.z = -0.5 * k; c.neck.rotation.z = 0.12 * k; };
S(3, (t, d) => { mood('day'); A(milo, HX, HZ, 0.05, ROAD); face(milo, 'smile'); shrug(milo, ramp(t, 0.15, 0.35)); cu(milo, t, d, { dist: 9.5, fov: 44, ty: -0.6, push: 0.5 }); });
S(3, (t, d) => { mood('day'); shadowHalf = 40; cam(mixv([TH + 2.5, 5.5, 13, TH, 6.6, -15, 58], [TH + 1.2, 5.2, 8.5, TH, 6.4, -15, 56], sm(t / d))); }, "There's");
S(3, (t, d) => { mood('day'); cam(mixv([TH + 0.6, 5.6, 4.6, TH, 5.9, -13.2, 54], [TH + 0.3, 5.7, 2.6, TH, 5.9, -13.2, 54], eo(t / d))); }, 'No');
S(3, (t, d) => { mood('day'); cam(mixv([TH + 0.3, 4.2, -3.0, TH, 3.95, -13.2, 40], [TH + 0.2, 4.1, -4.6, TH, 3.9, -13.2, 40], eo(t / d))); }, 'Ever');
// 37 I asked the mailman once. He just walked faster.
S(37, (t, d) => { mood('day'); const x = -14 + t * 2.2; A(mail, x, 2.0, PI / 2, ROAD); walkP(mail, t, 5, 0.38); face(mail, 'smile'); A(milo, x - 4.6, 2.0, PI / 2, ROAD); walkP(milo, t + 0.3, 5.6, 0.4); face(milo, 'happy'); milo.aR.sh.rotation.set(-2.6, 0, 0.2); cam([x + 7.5, 4.8, 11.5, x - 2.4, 3.7, 2.0, 54]); });
S(37, (t, d) => { mood('day'); const x0 = -14 + (WT(37, 'He') - LN[37].start) * 2.2, x = x0 + t * 8.5; A(mail, x, 2.0, PI / 2, ROAD); walkP(mail, t, 13, 0.55); face(mail, 'shock'); A(milo, x0 - 4.6, 2.0, PI / 2 - 0.6, ROAD); face(milo, 'flat'); cam([x0 + 7.5, 4.8, 11.5, x0 - 2.4, 3.7, 2.0, 54]); }, 'He');
// 4 Mister Pell checks. Every morning. He has a little card.
const PX = -46;
S(4, (t, d) => { mood('dawn'); const x = PX - 9 + t * 2.4; A(pell, x, -3.6, PI / 2, ROAD); walkP(pell, t, 5.5, 0.4); face(pell, 'flat'); pell.neck.rotation.y = -0.5 + sin(t * 1.6) * 0.3; cam([x + 6, 4.8, 8.6, x + 0.6, 4.0, -3.6, 48]); });
S(4, (t, d) => { mood('dawn'); A(pell, PX - 1.5, -3.4, 0.1, ROAD); face(pell, 'flat'); cardP(ramp(t, 0.1, 0.45), -2.75, 0.3, 0); pell.neck.rotation.set(-0.15, -0.2, 0); cu(pell, t, d, { dist: 12.5, fov: 44, ty: 1.5, tx: 0.9, up: 1.6, yaw: 0.25, push: 1.2 }); }, 'He');
// 5 Orange. Fine. Pink. Fine.
const check = (who, x, k = 1, lift = -1.55) => { A(pell, x - 4.9, -3.4, PI / 2, ROAD); face(pell, 'flat'); cardP(k, lift, 0, PI / 2); pell.neck.rotation.x = 0.12; A(who, x, -3.4, -0.55, ROAD); };
S(5, (t, d) => { mood('dawn'); check(milo, PX, ramp(t, 0, 0.3), -1.45); face(milo, 'smile'); milo.neck.rotation.y = -0.3; cam(mixv([PX - 1.2, 4.6, 9.1, PX - 2.2, 3.9, -3.4, 54], [PX - 1.9, 4.4, 8.4, PX - 2.2, 3.9, -3.4, 54], sm(t / d))); });
S(5, (t, d) => { mood('dawn'); check(zara, PX, ramp(t, 0, 0.25), -2.05); face(zara, 'smile'); zara.neck.rotation.y = -0.1; cam(mixv([PX - 1.0, 5.6, 8.7, PX - 1.3, 5.0, -3.4, 50], [PX - 1.1, 5.5, 7.7, PX - 1.3, 5.0, -3.4, 50], sm(t / d))); }, 'Pink');
// 6 Dash's hat gets checked twice a day.
S(6, (t, d) => { mood('day'); check(dash, PX, 1, -2.0 + sin(t * 5) * 0.05); face(dash, 'flat'); pell.neck.rotation.set(-0.1, 0, 0); pell.body.rotation.x = 0.06; cam(mixv([PX - 0.8, 5.8, 8.9, PX - 1.2, 5.1, -3.4, 50], [PX - 0.9, 5.7, 7.5, PX - 1.2, 5.2, -3.4, 48], sm(t / d))); });
// 7 It's tangerine.
S(7, (t, d) => { mood('day'); check(dash, PX, 1, -2.0); face(dash, 'flat'); dash.neck.rotation.y = 0.2; cu(dash, t, d, { dist: 8.4, yaw: 0.45, fov: 38 }); });
// 8 I never thought about it. Until Grandma knitted my little sister Mochi a scarf.
S(8, (t, d) => { mood('day'); const x = -20 + t * 2.6; A(milo, x, -2.4, PI / 2, ROAD); walkP(milo, t, 6, 0.45); face(milo, 'happy'); milo.neck.rotation.y = -0.5; cam([x + 5.5, 4.6, 8, x + 1.2, 3.8, -2.4, 48]); });
const GR = (t, f = 'smile') => { sitChair(gran, t); face(gran, f); return gran; };
S(8, (t, d) => { mood('inside'); GR(t); knit(gran, t, false); cu(gran, t, d, { dist: 7.6, yaw: 0.2, ty: -0.3, up: 0.3, fov: 38 }); }, 'Until');
// 9 Grandma's eyes aren't what they used to be. She found the yarn at the bottom of an old trunk.
S(9, (t, d) => { mood('inside'); A(gran, 390.7, -5.4, -0.2, FLOOR); face(gran, 'happy'); gran.neck.rotation.y = -0.6; gran.aL.sh.rotation.set(0, 0, -0.1); gran.aR.sh.rotation.set(0, 0, 2.2); gran.aR.el.rotation.z = 0.3 + sin(t * 8) * 0.3; cam(mixv([390.4, 8.6, 5.4, 390.1, 5.0, -6.0, 58], [390.3, 8.4, 4.8, 390.1, 5.0, -6.0, 58], sm(t / d))); });
S(9, (t, d) => { mood('inside'); TRUNKLIGHT.intensity = 34 + sin(t * 9) * 4; const k = ramp(t, 0.3, 0.6); A(gran, 393.3, -4.3, PI / 2, FLOOR); face(gran, k > 0.5 ? 'shock' : 'smile'); gran.body.rotation.x = 0.3 * k; gran.neck.rotation.x = 0.3 * k; gran.aR.sh.rotation.set(-0.9 * k, 0, 0.1); gran.aL.sh.rotation.set(-0.9 * k, 0, -0.1);
  cam(mixv([400.2, 6.4, 1.6, 395.6, 3.0, -5.3, 54], [399.6, 6.0, 0.8, 395.6, 3.0, -5.3, 52], sm(t / d))); }, 'She');
// 10 Such a lovely brown.
S(10, (t, d) => { mood('inside'); GR(t, 'happy'); knit(gran, t, false, 0.5); gran.neck.rotation.x = 0.1; cu(gran, t, d, { dist: 6.6, yaw: 0.35, ty: 0.1, up: 0.4, fov: 36 }); });
// 11 It was not brown.
const ASK = [394.8, 4.2, -1.1];
S(11, (t, d) => { mood('inside'); GR(t); A(milo, ASK[0], ASK[1], ASK[2], FLOOR); face(milo, 'shock'); cu(milo, t, d, { dist: 7.0, yaw: 0.2, push: 1.2 }); });
// 12 It was the reddest thing I had ever seen. It was the only red thing I had ever seen.
const MSPOT = [396.6, 7.4];
const reveal = (t, mf = 'happy') => { GR(t); A(mochi, MSPOT[0], MSPOT[1], -0.15, FLOOR); scarf(); face(mochi, mf); A(milo, 401.4, 6.0, -0.9, FLOOR); face(milo, 'shock'); };
S(12, (t, d) => { mood('inside'); reveal(t); mochi.air = Math.abs(sin(t * 6)) * 0.12 * (t < 1.2 ? 1 : 0); const h = headP(mochi); cam(mixv([h.x + 0.6, h.y - 0.6, h.z + 11, h.x, h.y - 1.5, h.z, 44], [h.x + 0.4, h.y - 0.8, h.z + 6.4, h.x, h.y - 1.0, h.z, 40], eo(t / d))); });
S(12, (t, d) => { mood('inside'); reveal(t, 'cat'); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; cam(mixv([396.6, 7.4, 25, 396.0, 4.2, 5, 54], [396.6, 7.0, 22.5, 396.0, 4.2, 5, 54], sm(t / d))); }, 'It', 1);
// 13 I love it.
S(13, (t, d) => { mood('inside'); reveal(t, 'cat'); mochi.neck.rotation.z = 0.05; cu(mochi, t, d, { dist: 7.0, yaw: 0.25, ty: -0.5, fov: 38 }); });
// 14 I tried everything. I said it was itchy. I said it was haunted. She wore it to bed.
const plead = (t, mf, kf = 'cat') => { A(mochi, 393.0, 7.0, 0.6, FLOOR); scarf(); face(mochi, kf); A(milo, 398.6, 7.0, -0.6, FLOOR); face(milo, mf); };
const pleadCam = (t, d) => cam(mixv([395.9, 5.0, 19.4, 395.7, 3.9, 7.0, 58], [395.8, 4.8, 18.2, 395.7, 3.9, 7.0, 58], sm(t / d)));
S(14, (t, d) => { mood('inside'); plead(t, 'sad'); milo.aR.sh.rotation.set(-1.1, 0, 0.3); milo.aL.sh.rotation.set(-1.1, 0, -0.3); milo.aR.el.rotation.x = milo.aL.el.rotation.x = -0.5; pleadCam(t, d); });
S(14, (t, d) => { mood('inside'); plead(t, 'shock'); milo.aR.sh.rotation.set(-0.5, 0, 1.75 + sin(t * 18) * 0.12); milo.aR.el.rotation.z = 0.7; milo.body.rotation.z = sin(t * 18) * 0.03; pleadCam(t, d); }, 'I', 1);
S(14, (t, d) => { mood('inside'); plead(t, 'shock', 'blink'); armsUpP(milo, 1, sin(t * 7) * 0.15); milo.body.rotation.z = sin(t * 3.5) * 0.08; pleadCam(t, d); }, 'I', 2);
S(14, (t, d) => { mood('night'); BEDLIGHT.intensity = 30; Fl(mochi, 449, 2.92, -2.0, -PI / 2, 0, 0); scarf(); setFace(mochi, 'sleep'); cam(mixv([453.6, 10.5, -0.4, 449, 3.0, -3.7, 40], [453.0, 10.0, -1.0, 449, 3.0, -3.8, 38], sm(t / d))); }, 'She');
// 15 So the next morning, I walked her to school the back way. Behind the bakery. Behind the bank.
S(15, (t, d) => { mood('dawn'); A(milo, MX + 2.7, -17.4, 0, PORCH); milo.neck.rotation.y = sin(t * 3.2) * 0.8; face(milo, 'flat'); A(mochi, MX - 2.7, -17.4, 0.1, PORCH); scarf(); face(mochi, 'happy'); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5;
  cam(mixv([MX + 3.6, 5.6, -4.4, MX + 0.2, 4.6, -17.6, 54], [MX + 2.6, 5.2, -6.2, MX + 0.2, 4.6, -17.6, 52], sm(t / d))); });
const sneak = (t, x0, sp = 2.2) => { const x = x0 + t * sp; A(milo, x + 1.7, -35.4, PI / 2, 0.11); walkP(milo, t, 7, 0.3); milo.body.rotation.x = 0.18; milo.neck.rotation.y = sin(t * 2.6) * 0.7; face(milo, 'flat'); A(mochi, x - 1.7, -38.4, PI / 2, 0.11); walkP(mochi, t + 0.4, 6, 0.45); scarf(); face(mochi, 'happy'); mochi.neck.rotation.y = -0.4; return x; };
S(15, (t, d) => { mood('dawn'); const x = sneak(t, 2.5); cam([x + 9.5, 4.8, -44.5, x + 0.2, 3.8, -36.4, 50]); }, 'Behind', 0);
S(15, (t, d) => { mood('dawn'); const x = sneak(t, 13.5); cam([x + 9.5, 4.8, -44.5, x + 0.2, 3.8, -36.4, 50]); }, 'Behind', 1);
// 16 It didn't work. The mailman saw us first.
const kids = (mf = 'flat', kf = 'cat') => { A(milo, KX, -7.6, 0, 0.3); face(milo, mf); A(mochi, KX, -9.9, 0, 0.3); scarf(); face(mochi, kf); };
const MSTART = [KX - 1.8, 7.9];
const mailAt = (t, f = 'shock') => { A(mail, MSTART[0], MSTART[1], PI + 0.25, 0.3); face(mail, f); };
S(16, (t, d) => { mood('day'); A(milo, KX - 2.5, -8.6, 0); face(milo, 'flat'); A(mochi, KX + 2.5, -8.6, 0); scarf(); face(mochi, 'happy'); milo.neck.rotation.y = sin(t * 3) * 0.8; cam(mixv([KX + 2.5, 5.2, 4.6, KX, 3.9, -8.6, 52], [KX + 2.0, 5.0, 3.4, KX, 3.9, -8.6, 52], sm(t / d))); });
const held = (c) => { c.aL.sh.rotation.set(-1.2, 0, -0.05); c.aL.el.rotation.set(-0.3, 0, 0); c.aL.el.updateWorldMatrix(true, false); const p = c.aL.el.localToWorld(new THREE.Vector3(0, -1.1, 0.35)); LSTACK.visible = true; LSTACK.position.copy(p); LSTACK.rotation.set(0, c.root.rotation.y, 0); };
S(16, (t, d) => { mood('day'); const k = ramp(t, 0.5, 0.25); mailAt(t, k > 0.5 ? 'shock' : 'smile'); held(mail); mail.neck.rotation.y = -0.7 * (1 - k); kids(); cam(mixv([MSTART[0] - 1.2, 5.2, -1.6, MSTART[0] + 0.1, 4.9, 7.9, 46], [MSTART[0] - 0.9, 5.2, 0.2, MSTART[0] + 0.1, 5.0, 7.9, 42], eo(t / d))); }, 'The');
// 17 He didn't shout. He didn't point. He dropped his letters, and he ran. Straight at us.
S(17, (t, d) => { mood('day'); mailAt(t); held(mail); kids(); cu(mail, t, d, { dist: 6.6, yaw: -0.3, push: 1.0 }); });
const drop = (t) => { LFALL.forEach((l, i) => { const k = clamp((t - i * 0.07) / 0.55), y = lerp(3.3, 0.33 + i * 0.012, k * k); l.visible = true; l.position.set(MSTART[0] - 0.8 + (i % 3) * 0.8 + sin(i * 2.1) * 0.15, y, MSTART[1] - 0.98 - Math.floor(i / 3) * 0.28 - k * 0.06); l.rotation.set((1 - k) * sin(t * 14 + i) * 0.9, i * 1.1, (1 - k) * cos(t * 11 + i * 2) * 0.7); }); };
S(17, (t, d) => { mood('day'); mailAt(t); mail.aL.sh.rotation.set(-0.4, 0, -0.5); mail.aR.sh.rotation.set(-0.3, 0, 0.5); drop(t); kids(); cam(mixv([MSTART[0] - 0.6, 3.4, 0.6, MSTART[0] + 0.2, 2.2, 7.0, 44], [MSTART[0] - 0.4, 2.6, 1.6, MSTART[0] + 0.2, 1.2, 6.6, 44], sm(t / d))); }, 'He', 2);
const mailRun = (t, d) => { const k = clamp(t / d); return runner(mail, [MSTART[0] + 0.8, 4.5, ROAD], [KX - 1.6, -2.6, ROAD], k, t, 13); };
S(17, (t, d) => { mood('day'); drop(9); const m = mailRun(t, d * 1.25); face(mail, 'shock'); kids('shock'); const mx = m.root.position.x, mz = m.root.position.z; cam([mx - 7.5, 4.6, mz + 5.5, mx + 0.6, 3.7, mz - 1.0, 54]); }, 'and');
S(17, (t, d) => { mood('day'); const z = 2.4 - t * 3.4; A(mail, KX - 0.4, z, PI, ROAD); run(mail, t, 13); face(mail, 'shock'); cam([KX - 0.2, 4.5, z - 8.6, KX - 0.4, 4.7, z, 44]); }, 'Straight');
// 18 Then the baker. Then my mom. Then everybody. The whole town, running, right at my sister.
S(18, (t, d) => { mood('day'); const x = 9 + t * 7; A(baker, x, -3.6, PI / 2, ROAD); run(baker, t, 12); carryPie(baker); baker.body.rotation.x = 0.08; face(baker, 'shock'); cam([x + 10.5, 4.8, 4.4, x + 1.6, 3.9, -3.6, 50]); });
S(18, (t, d) => { mood('day'); const x = 60 - t * 8; A(mom, x, -1.6, -PI / 2, ROAD); run(mom, t, 12.5); face(mom, 'shock'); cam([x - 10.5, 4.8, 6.4, x - 1.2, 3.9, -1.6, 50]); }, 'Then', 1);
// the ring the town ends up in around the two kids (slot = [x, z, floor])
const RING = [[mail, KX - 1.7, -2.7, ROAD], [mom, KX + 3.0, -2.9, ROAD], [baker, KX - 8.6, -4.0, ROAD], [k2, KX + 7.8, -4.2, ROAD], [t2, KX - 4.4, 1.4, ROAD], [zara, KX + 0.6, 2.4, ROAD], [dash, KX + 5.4, 2.2, ROAD], [painter, KX + 10.6, 1.4, ROAD], [t1, KX - 9.6, 0.4, ROAD], [pell, KX + 12.4, -4.0, ROAD]];
const FROM = { mail: [KX - 3, 4], mom: [KX + 16, -1.6], baker: [KX - 16, -4.4], k2: [KX + 22, -4.2], t2: [KX - 16, 3], zara: [KX + 22, 2.4], dash: [KX + 27, 2.2], painter: [KX + 35, 1.4], t1: [KX - 26, 0.4], pell: [KX + 31, -4.0] };
const ringFace = (c, x, z) => Math.atan2(KX - x, -8.4 - z);
function crowd(k, t, fc = 'shock') { RING.forEach(([c, x, z, fl], i) => { const kk = clamp(k * 1.25 - i * 0.025), f = FROM[c.o.name]; if (kk < 0.999) { const px = lerp(f[0], x, kk), pz = lerp(f[1], z, kk); A(c, px, pz, Math.atan2(x - f[0], z - f[1]), fl); run(c, t + i * 0.37, 12); } else A(c, x, z, ringFace(c, x, z), fl); face(c, fc); if (c === baker) carryPie(baker); }); }
S(18, (t, d) => { mood('day'); shadowHalf = 46; kids('shock'); crowd(clamp(t / (d + 2.2)) * 0.62, t); cam(mixv([KX + 22, 13, 16, KX + 2, 2.5, -3, 58], [KX + 19, 12, 14, KX + 1, 2.5, -4, 56], sm(t / d))); }, 'Then', 2);
S(18, (t, d) => { mood('day'); shadowHalf = 46; kids('shock'); milo.neck.rotation.y = sin(t * 5) * 0.7; crowd(0.6 + clamp(t / d) * 0.36, t); cam(mixv([KX + 1.5, 22, 10, KX, 1.5, -5.2, 48], [KX + 1.2, 19, 8.5, KX, 1.5, -5.6, 46], sm(t / d))); }, 'whole');
// 19 I stood in front of her, and I closed my eyes.
const guard = (t, f = 'shock') => { kids(f); spread(milo, 1.25); milo.body.rotation.x = -0.05; };
S(19, (t, d) => { mood('day'); guard(t); crowd(0.93 + 0.07 * clamp(t / 0.5), t); cam(mixv([KX + 8.5, 8.8, -16.5, KX + 0.2, 3.4, -5.6, 54], [KX + 7.8, 8.2, -15.5, KX + 0.2, 3.4, -5.6, 54], sm(t / d))); });
S(19, (t, d) => { mood('day'); guard(t, 'wince'); crowd(1, t); milo.body.rotation.z = sin(t * 30) * 0.012; cu(milo, t, d, { dist: 6.6, yaw: 0.2, push: 1.0 }); }, 'and');
// 20 Is she hurt?
const after = (t, fc = 'sad') => { kids('wince'); spread(milo, 1.25); crowd(1, t, fc); RING.forEach(([c], i) => { c.body.rotation.x = 0.1 + sin(t * 7 + i) * 0.04; c.body.position.y = 2 + sin(t * 7 + i) * 0.05; }); if (cast.includes(baker)) carryPie(baker); };
S(20, (t, d) => { mood('day'); after(t); mail.body.rotation.x = 0.22; mail.neck.rotation.x = -0.1; cu(mail, t, d, { dist: 7.0, yaw: -0.5, fov: 38, ty: -0.1 }); });
// 21 Is she lost?
S(21, (t, d) => { mood('day'); after(t); mom.body.rotation.x = 0.2; cu(mom, t, d, { dist: 7.0, yaw: 0.45, fov: 38, ty: -0.1 }); });
// 22 I'm just cold.
S(22, (t, d) => { mood('day'); after(t); spread(milo, 0.5); face(milo, 'flat'); milo.neck.rotation.y = 0.9; mochi.root.position.x = KX + 1.5; mochi.neck.rotation.x = -0.1; cam(mixv([KX + 2.2, 10.4, -1.6, KX + 1.2, 4.4, -9.7, 36], [KX + 2.0, 10.0, -2.4, KX + 1.2, 4.5, -9.7, 34], eo(t / d))); });
// 23 Nobody was angry. They were scared. And then they were just out of breath. The baker was still holding a pie.
const relief = (t, fc = 'sad') => { kids('flat'); crowd(1, t, fc); RING.forEach(([c], i) => { const b = sin(t * 5.5 + i * 1.3); c.body.rotation.x = 0.16 + b * 0.07; c.body.position.y = 2 + b * 0.06; c.neck.rotation.x = 0.1; }); carryPie(baker); };
S(23, (t, d) => { mood('day'); shadowHalf = 40; relief(t); cam(mixv([KX + 7, 9.6, -17.6, KX + 0.5, 3, -3.6, 50], [KX + 6.4, 9.0, -16.8, KX + 0.5, 3, -3.6, 50], sm(t / d))); });
S(23, (t, d) => { mood('day'); relief(t, 'sad'); mail.body.rotation.x = 0.14 + sin(t * 5.5) * 0.06; mail.neck.rotation.x = 0; cu(mail, t, d, { dist: 4.5, push: 0.3, yaw: -0.25, fov: 58, ty: -0.5, up: -0.5 }); }, 'And');
S(23, (t, d) => { mood('day'); relief(t, 'sad'); face(baker, 'flat'); const p = wpos(PIE), h = headP(baker), m = h.clone().lerp(p, 0.55); cam(mixv([KX - 0.6, m.y + 1.4, -6.6, m.x, m.y, m.z, 50], [KX - 1.0, m.y + 1.2, -6.4, m.x, m.y, m.z, 48], eo(t / d))); }, 'The');
// 24 Mister Pell sat down on the curb. And he told us.
const kerb = (t, pf = 'flat', mf = 'cat', lf = 'smile') => { sitKerb(pell, KX + 4.6); face(pell, pf); sitKerb(mochi, KX); scarf(true, 0.62); face(mochi, mf); mochi.neck.rotation.y = 0.5; sitKerb(milo, KX - 4.6); face(milo, lf); milo.neck.rotation.y = 0.5; pell.neck.rotation.y = -0.25;
  [[mail, KX - 2.3, -9.9], [mom, KX + 2.3, -9.9], [baker, KX + 7.8, -9.6], [zara, KX - 7.6, -9.6]].forEach(([c, x, z]) => { A(c, x, z, 0); face(c, 'smile'); c.neck.rotation.x = 0.2; }); };
const kerbCam = (t, d) => cam(mixv([KX + 13, 5.6, 5.4, KX + 0.4, 2.6, -7.2, 52], [KX + 12, 5.2, 4.6, KX + 0.4, 2.6, -7.2, 52], sm(t / d)));
S(24, (t, d) => { mood('day'); kids('flat'); milo.neck.rotation.y = 0.6; mochi.neck.rotation.y = 0.5; const k = sm(t / (d * 0.8)); A(pell, lerp(KX + 5.6, KX + 4.6, k), lerp(-9.4, -7.9, k), 0.2); if (k < 1) walkP(pell, t, 5, 0.35); face(pell, 'flat'); [[mail, KX - 2.6, -2.9], [mom, KX + 3.0, -2.9]].forEach(([c, x, z]) => { A(c, x, z, PI, ROAD); face(c, 'smile'); });
  cam(mixv([KX + 11, 5.6, -1.4, KX + 3, 3.6, -8.4, 52], [KX + 10, 5.2, -2.4, KX + 3, 3.6, -8.4, 52], sm(t / d))); });
S(24, (t, d) => { mood('day'); kerb(t, 'sad'); kerbCam(t, d); }, 'And');
// 25 Sixty years ago, the fog came in. And my little brother didn't come home.
S(25, (t, d) => { mood('day'); kerb(t, 'sad'); cu(pell, t, d, { dist: 7.4, yaw: 0.4, fov: 38, up: 0.5 }); });
const FX = -91;                                                  // the edge of the woods, sixty years ago
const BOY = [FX + 2, -30];
const fogIn = (k) => { mood('fog'); scene.fog.far = lerp(260, 46, k); scene.fog.near = scene.fog.far * 0.25; };
S(25, (t, d) => { fogIn(sm(t / d)); cam(mixv([-86, 6, 9, -99, 4.6, -1, 56], [-88, 5.6, 8, -100, 4.4, -1, 56], sm(t / d))); }, 'the');
const boy = (x, z, ry, t, up = 0) => { k1.root.scale.setScalar(0.72); A(k1, x, z, ry, 0.02); face(k1, 'smile'); MITTS.forEach(m => m.visible = true); if (up) { armsUpP(k1, up, sin(t * 7) * 0.22); } return k1; };
S(25, (t, d) => { mood('fog'); boy(FX - 2 - t * 0.5, 3.4 - t * 1.4, PI, t); k1.o.baseY = ROAD; walkP(k1, t, 6, 0.4); MITTS.forEach(m => m.visible = false); cam(mixv([FX + 0.6, 3.6, 11.5, FX - 2.6, 2.4, 1, 48], [FX + 0.2, 3.4, 10.5, FX - 3.0, 2.4, 0, 48], sm(t / d))); }, 'And');
// 26 We looked all night. You can't see a thing in that fog. Not blue. Not green.
const SEARCH = [[t2, FX + 3.4, 2.0, -0.5], [k2, FX - 2.6, -0.6, 0.3], [painter, FX + 8.0, -1.6, -0.9], [t1, FX - 7.6, 2.4, 0.7]];
const search = (t, n = 4) => SEARCH.slice(0, n).forEach(([c, x, z, ry], i) => { A(c, x + sin(t * 0.5 + i) * 0.5, z, ry + sin(t * 0.9 + i * 2) * 0.5, ROAD); face(c, 'sad'); lantern(i, c, -1.4, sin(t * 2 + i) * 0.1); c.neck.rotation.y = sin(t * 1.3 + i) * 0.6; });
S(26, (t, d) => { mood('fog'); search(t); cam(mixv([FX + 1.5, 5.4, 17.5, FX, 3.6, 0, 54], [FX + 1.0, 5.0, 15.5, FX, 3.6, 0, 54], sm(t / d))); });
S(26, (t, d) => { mood('fog'); scene.fog.far = 30; scene.fog.near = 5; search(t); cam(mixv([FX + 6.4, 4.6, 9.6, FX + 3.4, 4.6, 2, 44], [FX + 6.0, 4.6, 8.6, FX + 3.2, 4.7, 2, 42], sm(t / d))); }, 'You');
S(26, (t, d) => { mood('fog'); scene.fog.far = 26; scene.fog.near = 3; search(t); cam(mixv([FX + 3.0, 5.0, 26, FX, 4.0, 0, 44], [FX + 3.0, 5.0, 28.5, FX, 4.0, 0, 44], sm(t / d))); }, 'Not');
// 27 Just his mittens. They were red.
S(27, (t, d) => { mood('fog'); scene.fog.far = 30; scene.fog.near = 4; boy(BOY[0], BOY[1], 0, t, 1); cam(mixv([FX + 1, 4.4, 8, BOY[0], 4.0, BOY[1], 40], [FX + 1.2, 4.2, 3, BOY[0], 4.0, BOY[1], 34], sm(t / d))); });
S(27, (t, d) => { mood('fog'); scene.fog.far = 40; scene.fog.near = 6; boy(BOY[0], BOY[1], 0, t, 1); cam(mixv([BOY[0] + 0.8, 3.6, BOY[1] + 12, BOY[0], 4.2, BOY[1], 44], [BOY[0] + 0.6, 3.6, BOY[1] + 8.5, BOY[0], 4.3, BOY[1], 42], eo(t / d))); }, 'They');
// 38 Brightest thing I ever saw.
S(38, (t, d) => { mood('day'); kerb(t, 'happy'); pell.neck.rotation.set(-0.3 * ramp(t, 0.1, 0.6), -0.1, 0); cu(pell, t, d, { dist: 6.8, yaw: 0.3, fov: 36, up: 0.2 }); });
// 28 That's how they found him. And the next day, the town made a rule.
S(28, (t, d) => { mood('fog'); scene.fog.far = 60; scene.fog.near = 12; boy(BOY[0], BOY[1], 0, t, 0.9); face(k1, 'happy'); [[t2, BOY[0] + 4.0, BOY[1] + 1.8, -1.1], [k2, BOY[0] - 5.0, BOY[1] + 2.0, 1.0]].forEach(([c, x, z, ry], i) => { A(c, x, z, ry, 0.02); face(c, 'happy'); lantern(i, c, -1.5); });
  cam(mixv([BOY[0] + 1.0, 5.0, BOY[1] + 14.5, BOY[0], 3.3, BOY[1] + 1, 56], [BOY[0] + 0.6, 4.6, BOY[1] + 13, BOY[0], 3.3, BOY[1] + 1, 56], sm(t / d))); });
S(28, (t, d) => { mood('dawn'); A(t2, TH - 0.8, -10.0, PI); face(t2, 'smile'); t2.aR.sh.rotation.set(-2.6, 0, 0.25); t2.aR.el.rotation.x = -0.1 - Math.abs(sin(t * 9)) * 0.3; A(k2, TH + 4.6, -10.0, PI + 0.3); face(k2, 'smile'); k2.neck.rotation.x = -0.3;
  cam(mixv([TH + 3.0, 7.8, 6.6, TH + 0.6, 4.9, -13.2, 54], [TH + 2.2, 7.4, 4.6, TH + 0.6, 5.0, -13.2, 52], sm(t / d))); }, 'And');
// 29 Red means one thing. Come quick. Somebody needs you.
S(29, (t, d) => { mood('day'); kerb(t, 'happy'); pell.neck.rotation.y = -0.1; cu(pell, t, d, { dist: 7.0, yaw: 0.35, fov: 38, up: 0.5 }); });
S(29, (t, d) => { mood('day'); kerb(t, 'happy', 'cat', 'smile'); cam(mixv([KX - 7.4, 4.4, 4.6, KX - 1.6, 3.0, -6.6, 50], [KX - 6.8, 4.2, 4.0, KX - 1.6, 3.0, -6.6, 50], sm(t / d))); }, 'Come');
S(29, (t, d) => { mood('day'); kerb(t, 'happy'); pell.neck.rotation.y = -0.55 * ramp(t, 0.1, 0.5); cu(pell, t, d, { dist: 6.4, yaw: 0.3, fov: 36, up: 0.4 }); }, 'Somebody');
// 30 So they painted the doors. They changed the signs. They kept the whole town empty of red, for sixty years. So if it ever showed up, nobody could miss it.
const PD = -74;
S(30, (t, d) => { mood('dawn'); OLDDOOR.visible = true; H_PELL.sign.visible = false; A(painter, PD - 1.2, -17.0, PI, PORCH); face(painter, 'happy'); BRUSH.visible = true; painter.aL.sh.rotation.set(-2.4 + sin(t * 4.2) * 0.2, 0, 0.0); painter.aL.el.rotation.x = -0.05; painter.aR.sh.rotation.set(0, 0, 0); put(BUCKET, PD + 2.6, PORCH, -17.2);
  cam(mixv([PD + 6.0, 5.2, -6.4, PD + 0.3, 4.5, -19.6, 40], [PD + 5.2, 5.0, -7.6, PD + 0.3, 4.5, -19.6, 38], sm(t / d))); });
S(30, (t, d) => { mood('dawn'); const x = 4 - t * 2.4; put(WAGON, x, 0.12, 1.6, PI); A(t1, x - 9.6, 1.6, -PI / 2, ROAD); walkP(t1, t, 5, 0.4); face(t1, 'smile'); cam([x - 17.5, 5.8, 13.5, x - 5.6, 2.9, 1.6, 54]); }, 'They', 1);
const TOWNCAM = (k) => mixv([-6, 26, 30, -36, 2, -12, 50], [-12, 21, 22, -37, 2.5, -10, 46], k);
S(30, (t, d) => { mood('day'); shadowHalf = 60; A(k2, -52, -1.4, PI / 2, ROAD); walkP(k2, t, 5); A(mail, -30 - t * 2.2, 3.2, -PI / 2, ROAD); walkP(mail, t, 5); k2.root.position.x += t * 2.2; cam(TOWNCAM(sm(t / (d + 3.5)) * 0.5)); }, 'They', 2);
S(30, (t, d) => { mood('day'); shadowHalf = 60; A(mochi, -37, -3.2, 0.3, ROAD); scarf(); face(mochi, 'happy'); A(k2, -46 + t * 2.2, -1.4, PI / 2, ROAD); walkP(k2, t, 5); A(mail, -38 - t * 2.2, 3.2, -PI / 2, ROAD); walkP(mail, t, 5); const k = sm(t / d); cam(mixv(TOWNCAM(0.5), [-30.5, 9.5, 9, -37, 3.4, -3.2, 40], k)); }, 'So', 1);
// 31 The rule was never, no red. It was, save it.
S(31, (t, d) => { mood('day'); A(milo, TH - 2.6, -3.0, PI, ROAD); A(mochi, TH + 2.6, -3.0, PI, ROAD); scarf(); milo.neck.rotation.x = -0.4; mochi.neck.rotation.x = -0.16; cam(mixv([TH + 0.8, 6.6, 11, TH, 5.6, -13, 50], [TH + 0.5, 6.2, 8.6, TH, 5.7, -13, 48], sm(t / d))); });
S(31, (t, d) => { mood('day'); const k = sm((t - 0.05) / 0.6), ry = lerp(PI, 0.3, k); A(milo, TH - 2.6, -3.0, ry, ROAD); face(milo, k > 0.6 ? 'happy' : 'smile'); A(mochi, TH + 2.6, -3.0, PI, ROAD); scarf(); cu(milo, t, d, { dist: 6.6, yaw: 0.45 - ry, up: 0.4 }); }, 'It');
// 32 Mochi looked at her scarf for a long time. Then she gave it back. Grandma knitted her a new one. Green. Probably.
S(32, (t, d) => { mood('day'); A(mochi, TH + 2.6, -3.0, 0.1, ROAD); scarf(); face(mochi, 'catsad'); mochi.neck.rotation.x = 0.17; mochi.body.rotation.x = 0.06; cu(mochi, t, d, { dist: 7.4, yaw: 0.3, ty: -0.7, up: 0.2, fov: 38 }); });
const give = (t, k) => { GR(t, 'smile'); gran.neck.rotation.y = 0.35; A(mochi, 395.4, 4.0, -1.1, FLOOR); face(mochi, 'cat'); mochi.aR.sh.rotation.set(-1.45 * k, 0, 0); mochi.aL.sh.rotation.set(-1.45 * k, 0, 0); mochi.body.updateWorldMatrix(true, false); const p = mochi.body.localToWorld(new THREE.Vector3(0, 1.62, 2.3)); FOLD.visible = true; FOLD.position.copy(p); FOLD.rotation.set(0, -1.1, 0); };
S(32, (t, d) => { mood('inside'); give(t, ramp(t, 0.1, 0.5)); cam(mixv([393.8, 5.2, 14.8, 392.4, 3.9, 2.8, 58], [393.5, 5.0, 13.8, 392.4, 3.9, 2.8, 58], sm(t / d))); }, 'Then');
S(32, (t, d) => { mood('inside'); GR(t, 'happy'); knit(gran, t, false, 1.6); cu(gran, t, d, { dist: 7.2, yaw: 0.3, ty: -0.3, up: 0.3, fov: 38 }); }, 'Grandma');
const newScarf = (t, mf = 'happy') => { A(mochi, MSPOT[0], MSPOT[1], -0.15, FLOOR); SCARF2.visible = true; face(mochi, mf); A(milo, 401.4, 6.0, -0.9, FLOOR); };
S(32, (t, d) => { mood('inside'); GR(t); newScarf(t); mochi.air = Math.abs(sin(t * 7)) * 0.2; face(milo, 'flat'); const h = headP(mochi); cam(mixv([h.x + 0.5, 4.3, h.z + 8.6, h.x, 3.5, h.z, 42], [h.x + 0.4, 4.2, h.z + 7.2, h.x, 3.5, h.z, 40], eo(t / d))); }, 'Green');
S(32, (t, d) => { mood('inside'); GR(t); newScarf(t); face(milo, 'flat'); milo.neck.rotation.y = 0.25; cu(milo, t, d, { dist: 6.8, yaw: 0.55, push: 0.5 }); }, 'Probably');
// 33 Then she kept going. One red scarf for every house in town. They hang by the front door. Just in case.
S(33, (t, d) => { mood('inside'); GR(t, 'happy'); knit(gran, t, true, 2.4); PILE.visible = true; put(YARN, 393.0, 0.5, 3.2); cam(mixv([394.4, 5.4, 15.2, 392.0, 2.8, 3.0, 54], [394.0, 5.0, 14.0, 392.0, 2.8, 3.0, 54], sm(t / d))); });
const hooks = () => HOOKS.forEach(h => h.visible = true);
S(33, (t, d) => { mood('day'); hooks(); cam(mixv([-50 + 2.6, 5.6, -8.0, -50 - 1.6, 5.0, -19.8, 46], [-50 + 2.0, 5.4, -9.6, -50 - 1.8, 5.0, -19.8, 44], sm(t / d))); }, 'One');
S(33, (t, d) => { mood('day'); hooks(); cam(mixv([-74 + 2.6, 5.6, -8.0, -74 - 1.2, 5.2, -19.8, 46], [-74 + 2.0, 5.4, -9.6, -74 - 1.4, 5.2, -19.8, 44], sm(t / d))); }, 'every');
S(33, (t, d) => { mood('day'); hooks(); cam(mixv([MX + 1.6, 5.6, -8.6, MX - 2.0, 5.0, -19.8, 44], [MX + 0.6, 5.4, -10.6, MX - 2.4, 5.0, -19.8, 40], sm(t / d))); }, 'They');
S(33, (t, d) => { mood('day'); hooks(); cam(mixv([MX - 2.4, 5.6, -13.4, MX - 3.0, 5.4, -19.8, 40], [MX - 2.6, 5.7, -14.6, MX - 3.0, 5.6, -19.8, 38], eo(t / d))); }, 'Just');
// 34 Nobody's needed one yet.
S(34, (t, d) => { mood('night'); hooks(); shadowHalf = 40; cam(mixv([MX + 9, 5.4, 4.4, MX - 1, 5.2, -19, 50], [MX + 8, 5.4, 2.4, MX - 1, 5.2, -19, 50], sm(t / d))); });
// 35 Except Dash.
const DX = -37, DZ = 0.6;
const dashOut = (t, f = 'smile') => { A(dash, DX, DZ, 0.1, ROAD); SCARFD.visible = true; face(dash, f); hooks(); };
S(35, (t, d) => { mood('day'); dashOut(t); spread(dash, 0.5); cam(mixv([DX + 1.4, 4.4, 10.5, DX, 3.6, DZ, 46], [DX + 1.0, 4.4, 8.6, DX, 3.8, DZ, 44], eo(t / d))); });
// 36 It was an emergency! I forgot my lunch.
S(36, (t, d) => { mood('day'); dashOut(t); spread(dash, 0.9); cu(dash, t, d, { dist: 7.2, yaw: 0.15, ty: -0.5, fov: 40 }); });
const MOB = [[mom, -1, -4.0, 3.2], [baker, -1, -4.0, 11.5], [mail, -1, 0.6, 6.4], [zara, -1, 5.0, 3.2], [painter, -1, 5.0, 9.4], [t2, 1, -4.0, 3.2], [pell, 1, -4.0, 9.4], [milo, 1, 0.6, 6.4], [k2, 1, 5.0, 3.2], [t1, 1, 5.0, 9.4]];
S(36, (t, d) => { mood('day'); shadowHalf = 50; dashOut(t, 'shock'); spread(dash, 0.9); dash.neck.rotation.y = sin(t * 6) * 0.8; const k = clamp(t / (d * 0.72));
  MOB.forEach(([c, sg, z, x1], i) => { const x = DX + sg * lerp(x1 + 17, x1, k); A(c, x, z, -sg * PI / 2, ROAD); if (k < 1) run(c, t + i * 0.4, 12.5); face(c, 'shock'); if (c === baker) carryPie(baker); });
  cam(mixv([DX + 3, 16, 25, DX, 2.5, -1, 58], [DX + 2, 13.5, 21, DX, 2.5, -1.5, 56], sm(t / d))); }, 'I');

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
// whoever is speaking nods on each word and opens their mouth (the "talk" face that matches their mood)
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => pell, mom: () => mom };
const MILO_TALKS = new Set([]), TALKF = { 20: 'sadtalk', 21: 'sadtalk', 25: 'sadtalk', 26: 'sadtalk', 27: 'sadtalk', 38: 'softtalk', 29: 'softtalk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; if (open) face(c, TALKF[l.id] || 'talk'); }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) c.body.userData.tail.rotation.y = 0; });
  propsReset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t);
  speak(t);
  cast.forEach(c => { if (!c.floating) ground(c); });
  setRain(false, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.dbgActors = () => [...new Set(cast)].map(c => `${c.o.name} x=${c.root.position.x.toFixed(2)} y=${c.root.position.y.toFixed(2)} z=${c.root.position.z.toFixed(2)} ry=${c.root.rotation.y.toFixed(2)}`);
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
// thumbnail still (node thumb/shot.js): Mochi in the scarf under the sign, two grown-ups behind her
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); }); propsReset(); capEl.style.display = 'none'; mood('day'); shadowHalf = 30;
  A(mochi, TH + 0.1, -7.7, 0.05); scarf(); face(mochi, 'happy'); mochi.neck.rotation.x = -0.14; mochi.aR.sh.rotation.set(0, 0, 0.55); mochi.aL.sh.rotation.set(0, 0, -0.55);
  A(mail, TH - 5.0, -10.9, 0.5, 0.02); face(mail, 'shock'); mail.neck.rotation.x = -0.2; mail.aR.sh.rotation.set(-1.2, 0, 0.5); mail.aL.sh.rotation.set(-1.2, 0, -0.5);
  A(pell, TH + 5.0, -10.9, -0.5, 0.02); face(pell, 'shock'); pell.neck.rotation.x = -0.2; pell.aL.sh.rotation.set(-1.2, 0, -0.5); pell.aR.sh.rotation.set(-1.2, 0, 0.5);
  cast.forEach(c => ground(c)); cam([TH + 0.3, 9.6, 4.4, TH + 0.05, 4.9, -9.6, 50]); renderer.render(scene, camera); return 'ok'; };
window.renderAt(0);
window.__ready = true;
