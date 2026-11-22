// ====================== FROWN: shots cut on the narration's word timings ======================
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
const ROAD = 0.13, FLOOR = 0.05, PORCH = 1.2, MX = -24, HX = -37, HZ = -2;
// sit on something low (kerb, step): hips just above seatY, feet flat on floorY in front
function sitLow(c, x, z, ry, seatY, floorY, phi = 0.85, toe = 0.5) { const hip = seatY + 0.5 + 0.014; Fl(c, x, hip + 0.5, z, 0, ry, 0); idleP(c, _T); c.body.position.y = 2; const v = new THREE.Vector3();
  const low = (th) => { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -(PI / 2 + th); l.el.rotation.x = PI / 2 + th - phi; l.ft.rotation.x = phi - toe; } c.root.updateMatrixWorld(true); let m = 9; for (const l of [c.lR, c.lL]) for (const zz of [-0.55, 0.89]) { v.set(0, -0.28, zz).applyMatrix4(l.ft.matrixWorld); m = Math.min(m, v.y); } return m; };
  let a = -0.4, b = 1.0; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (low(m) < floorY + 0.016) a = m; else b = m; } low(b);
  c.aR.sh.rotation.set(-0.55, 0, 0.03); c.aL.sh.rotation.set(-0.55, 0, -0.03); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.5; return c; }
const sitKerb = (c, x, ry = 0) => sitLow(c, x, -6.36, ry, 0.445, 0.12);
// sit on something high (bench, chair, bed edge): thighs level, feet dangling
function sitHigh(c, x, z, ry, seatY, bend = 0.25) { Fl(c, x, seatY + 0.5 + 0.014 + 0.5, z, 0, ry, 0); idleP(c, _T); c.body.position.y = 2; for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -PI / 2; l.el.rotation.x = PI / 2 - bend; l.ft.rotation.x = bend; } c.aR.sh.rotation.set(-0.5, 0, 0.06); c.aL.sh.rotation.set(-0.5, 0, -0.06); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.6; return c; }
// sit flat on the ground, legs straight out, toes up
function sitGround(c, x, z, ry, floorY) { Fl(c, x, floorY + 0.58 + 0.5, z, 0, ry, 0); idleP(c, _T); c.body.position.y = 2; for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -PI / 2; l.el.rotation.x = 0; l.ft.rotation.x = 0; } c.aR.sh.rotation.set(0.25, 0, 0.3); c.aL.sh.rotation.set(0.25, 0, -0.3); return c; }
const runner = (c, a, b, k, t, f = 12) => { const x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k); A(c, x, z, Math.atan2(b[0] - a[0], b[1] - a[1]), a[2] ?? 0.3); if (k < 0.999) run(c, t, f); return c; };

const KX = 51, WEST = -PI / 2, EAST = PI / 2;
const wave = (c, t, arm = 'aR') => { const s = arm === 'aR' ? 1 : -1; c[arm].sh.rotation.set(0, 0, s * 2.2); c[arm].el.rotation.z = s * (0.3 + sin(t * 8) * 0.3); };
const tremble = (c, t, a = 0.014) => { c.body.rotation.z = sin(t * 34) * a; c.neck.rotation.z = sin(t * 29) * a * 1.5; };
// 0 In this town, nobody is allowed to frown.
S(0, (t, d) => { mood('day'); A(milo, TH + 1.5, -4.2, 0.05, ROAD); face(milo, 'happy'); spread(milo, 0.35 + ramp(t, 0.3, 0.4) * 0.5); cam(mixv([TH + 2.3, 9.8, 10.5, TH + 1.5, 4.4, -8, 56], [TH + 2.0, 9.0, 9.0, TH + 1.5, 4.4, -8, 54], sm(t / d))); });
// 1 You see, everybody smiles. All day. At breakfast. At the dentist. Mister Pell smiled when a tree fell on his car.
S(1, (t, d) => { mood('day'); A(mail, 20 - 2.4, -2, 0.15, ROAD); face(mail, 'grin'); wave(mail, t, 'aL'); A(baker, 20 + 2.4, -2, -0.15, ROAD); face(baker, 'grin'); wave(baker, t + 0.4, 'aR'); cam(mixv([20.4, 4.8, 10, 20, 4.2, -2, 58], [20.3, 4.7, 9, 20, 4.2, -2, 58], sm(t / d))); });
S(1, (t, d) => { mood('inside'); BOWLS.forEach(b => b.visible = true); BOWL.visible = false; PHOTO.visible = false; A(milo, 400.7, -0.9, 0, FLOOR); face(milo, 'grin'); A(mochi, 405.3, -0.9, 0, FLOOR); face(mochi, 'grin'); for (const c of [milo, mochi]) tremble(c, t, 0.008); cam(mixv([403.2, 4.9, 14, 403, 4.1, 0, 58], [403.1, 4.7, 12.6, 403, 4.1, 0, 58], sm(t / d))); }, 'At', 0);
const dentist = (c, t) => { sitHigh(c, 477.6, 0.25, 0, DENTSEAT + 0.006); A(mom, 482.4, 0.2, -0.7, 0); face(mom, 'grin'); mom.aR.sh.rotation.set(-1.2, 0, 0.1); MIRROR.visible = true; };
S(1, (t, d) => { mood('inside'); dentist(dash, t); face(dash, 'grin'); tremble(dash, t, 0.008); cam(mixv([480.2, 4.6, 13.5, 480, 3.9, -0.5, 58], [480.1, 4.4, 12.2, 480, 3.9, -0.5, 58], sm(t / d))); }, 'At', 1);
const lovely = (t) => { A(pell, -67.6, -1.6, 0.2, ROAD); face(pell, 'grin'); tremble(pell, t, 0.01); };
S(1, (t, d) => { mood('day'); lovely(t); cam(mixv([-60, 6.8, 15, -70.6, 3.0, 0.6, 56], [-61, 6.2, 13.5, -70.6, 3.0, 0.6, 54], sm(t / d))); }, 'Mister');
// 2 Lovely.
S(2, (t, d) => { mood('day'); lovely(t); cu(pell, t, d, { dist: 6.6, yaw: 0.2, fov: 38, up: 0.3 }); });
// 3 And if you do frown, even a little, the bell rings. And the whole town comes to cheer you up.
const EX = [KX - 19, -3.0];                                       // where the example frowner stands
const victim = (t, f) => { A(k1, EX[0], EX[1], 0.1, ROAD); face(k1, f); };
S(3, (t, d) => { mood('day'); victim(t, t > 1.05 ? 'sad' : 'smile'); cu(k1, t, d, { dist: 6.8, yaw: 0.2, push: 1.0 }); });
const bellCam = (t, d, a = 34) => cam(mixv([BELLX + 1.6, 5.4, -1.0, BELLX, 6.9, BELLZ, a], [BELLX + 1.2, 5.6, -2.6, BELLX, 6.9, BELLZ, a], eo(t / d)));
S(3, (t, d) => { mood('day'); ring(t); bellCam(t, d); }, 'bell');
const SQUAD = [[mail, -6.9, 3.0], [baker, -2.3, 4.2], [t2, 2.3, 4.2], [mom, 6.9, 3.0]];
const squad = (t, k, f = 'grin') => SQUAD.forEach(([c, dx, dz], i) => { const s = Math.sign(dx), x = EX[0] + dx + s * 20 * (1 - k); A(c, x, EX[1] + dz, k < 1 ? -s * EAST : Math.atan2(-dx, -dz), ROAD); if (k < 1) run(c, t + i * 0.3, 12); face(c, f); balloon(i, c, t, s > 0 ? 'aL' : 'aR'); });
S(3, (t, d) => { mood('day'); shadowHalf = 40; ring(t); victim(t, 'shock'); squad(t, clamp(t / (d * 0.9))); cam(mixv([EX[0] + 1, 13, 17, EX[0], 2.5, -1, 54], [EX[0] + 0.8, 11, 15, EX[0], 2.5, -1, 54], sm(t / d))); }, 'And', 1);
// 4 With balloons. And a song. It has nine verses.
S(4, (t, d) => { mood('day'); victim(t, 'grin'); squad(t, 1); SQUAD.forEach(([c], i) => { c.air = Math.abs(sin(t * 6 + i)) * 0.25; }); cam(mixv([EX[0] + 0.6, 7.0, -14.5, EX[0], 4.2, 0.5, 60], [EX[0] + 0.5, 6.6, -13.5, EX[0], 4.2, 0.5, 60], sm(t / d))); });
const sing = (t, list) => list.forEach(([c], i) => { c.body.rotation.z = sin(t * 3.2 + i * 0.4) * 0.07; face(c, sin(t * 6.4 + i) > 0 ? 'happy' : 'grin'); });
S(4, (t, d) => { mood('day'); victim(t, 'grin'); squad(t, 1); sing(t, SQUAD); SHEET.visible = true; balloon(0, mail, t, 'aL'); mail.aR.sh.rotation.set(-1.3, 0, 0); mail.aR.el.rotation.set(0, 0, 0); cu(mail, t, d, { dist: 8.6, yaw: 0.25, fov: 44, ty: -0.2, tx: 0.6 }); }, 'And');
S(4, (t, d) => { mood('day'); victim(t, 'grin'); squad(t, 1); sing(t, SQUAD); tremble(k1, t, 0.01); cu(k1, t, d, { dist: 6.4, yaw: 0.15, push: 0.6 }); }, 'It');
// 30 Verse six is just the word smile, forty times.
S(30, (t, d) => { mood('day'); victim(t, 'grin'); squad(t, 1); SHEET.visible = true; balloon(0, mail, t, 'aL'); mail.aR.sh.rotation.set(-2.75, 0, 0.25); mail.aR.el.rotation.set(0, 0, 0); mail.body.rotation.z = 0; face(mail, 'grin'); SHEET.updateWorldMatrix(true, false); const p = wpos(SHEET), n = new THREE.Vector3(0, 0, -1).transformDirection(SHEET.matrixWorld); cam(mixv([p.x + n.x * 7.6, p.y + n.y * 7.6, p.z + n.z * 7.6, p.x, p.y, p.z, 36], [p.x + n.x * 5.4, p.y + n.y * 5.4 - 0.3, p.z + n.z * 5.4, p.x, p.y - 0.3, p.z, 36], eo(t / d))); });
// 5 So you learn to hold it. My best time is a whole dentist visit.
S(5, (t, d) => { mood('day'); A(milo, HX, HZ, 0.1, ROAD); face(milo, 'grin'); tremble(milo, t, 0.012); cu(milo, t, d, { dist: 6.8, yaw: 0.15, push: 1.0 }); });
S(5, (t, d) => { mood('inside'); dentist(milo, t); face(milo, 'grin'); tremble(milo, t, 0.01); cam(mixv([479.6, 4.4, 9.5, 478.4, 4.2, -0.4, 50], [479.3, 4.3, 8.4, 478.4, 4.2, -0.4, 48], sm(t / d))); }, 'My');
// 6 My little sister Mochi was the best smiler in her class. Until the Sunday her goldfish died.
S(6, (t, d) => { mood('day'); A(mochi, 116, -24, 0.05, 0.13); RIBBON.visible = true; face(mochi, 'happy'); armsUpP(mochi, 0.8, sin(t * 7) * 0.12); mochi.air = Math.abs(sin(t * 7)) * 0.3; mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; cu(mochi, t, d, { dist: 9.6, fov: 44, ty: -1.0, up: -0.3, yaw: 0.2 }); });
const atBowl = (t, f, alive) => { captain(t, alive); A(mochi, 403, -1.55, 0, FLOOR); face(mochi, f); mochi.neck.rotation.x = 0.22; };
S(6, (t, d) => { mood('inside'); atBowl(t, 'sad', false); cam(mixv([404.4, 4.7, 9.5, 403, 4.0, 0.6, 44], [404.0, 4.5, 7.6, 403, 4.1, 0.6, 42], sm(t / d))); }, 'Until');
// 7 His name was Captain. He was four. That's a hundred, for a fish.
S(7, (t, d) => { mood('inside'); atBowl(t, 'sad', false); cam(mixv([405.4, 4.5, 5.2, 404.6, 4.2, 1.2, 34], [405.2, 4.4, 4.3, 404.6, 4.2, 1.2, 32], eo(t / d))); });
S(7, (t, d) => { mood('inside'); captain(t * 1.4 + 2, true); cam(mixv([403.8, 4.6, 5.4, 403, 4.1, 1.3, 34], [403.6, 4.5, 4.6, 403, 4.1, 1.3, 32], eo(t / d))); }, 'He');
S(7, (t, d) => { mood('inside'); captain(0, false); A(milo, 396.5, 5.5, 0.2, FLOOR); face(milo, 'smile'); milo.aR.sh.rotation.set(0, 0, 0.7); milo.aL.sh.rotation.set(0, 0, -0.7); cu(milo, t, d, { dist: 7.2, yaw: 0.1 }); }, "That's");
// 8 On Monday, she tried. She really did. But her smile kept falling off.
const tries = (t, f) => { const x = -30 - t * 1.6; A(mochi, x, -1.4, WEST, ROAD); walkP(mochi, t, 4.5, 0.3); face(mochi, f); return x; };
S(8, (t, d) => { mood('day'); const x = tries(t, 'grin'); cam([x - 9.5, 4.6, 2.6, x, 3.8, -1.4, 46]); });
S(8, (t, d) => { mood('day'); tries(t + 2, 'grin'); tremble(mochi, t, 0.012); cu(mochi, t, d, { dist: 6.8, yaw: 0.25, fov: 38 }); }, 'She', 1);
S(8, (t, d) => { mood('day'); tries(t + 4, ((t * 2.6) % 1) < 0.45 ? 'grin' : 'sad'); mochi.neck.rotation.x = ((t * 2.6) % 1) < 0.45 ? 0 : 0.14; cu(mochi, t, d, { dist: 6.4, yaw: 0.25, fov: 38 }); }, 'But');
// 9 It won't stay.
S(9, (t, d) => { mood('day'); tries(8, 'sad'); resetPose(mochi); A(mochi, -45, -1.4, WEST + 0.5, ROAD); face(mochi, 'sad'); cu(mochi, t, d, { dist: 6.6, yaw: 0.15, fov: 38 }); });
// 10 So we helped. I told my best joke. Zara did the dance. Dash drew a smile on a balloon, and she held it in front of her face.
const HQ = [-37, -2.4];
const help = (t, mf = 'sad') => { A(mochi, HQ[0], HQ[1], 0, ROAD); face(mochi, mf); };
S(10, (t, d) => { mood('day'); help(t); [[milo, -4.2, -2.6, 0.3], [zara, 4.2, -2.6, -0.1], [dash, 2.4, -5.6, 0]].forEach(([c, dx, dz, ny]) => { A(c, HQ[0] + dx, HQ[1] + dz, 0, dz < -4 ? 0.3 : ROAD); face(c, 'smile'); c.neck.rotation.y = ny; }); cam(mixv([HQ[0] + 0.6, 7.8, HQ[1] + 14, HQ[0], 3.2, HQ[1] - 2.4, 56], [HQ[0] + 0.5, 7.2, HQ[1] + 13, HQ[0], 3.2, HQ[1] - 2.4, 56], sm(t / d))); });
S(10, (t, d) => { mood('day'); help(t); A(milo, HQ[0] + 5.6, HQ[1], -0.25, ROAD); face(milo, 'happy'); milo.aR.sh.rotation.set(-0.6, 0, 0.8 + sin(t * 7) * 0.2); milo.aL.sh.rotation.set(-0.6, 0, -0.8 - sin(t * 7) * 0.2); cam(mixv([HQ[0] + 3.1, 4.8, 11.4, HQ[0] + 2.8, 4.0, HQ[1], 58], [HQ[0] + 3.0, 4.6, 10.6, HQ[0] + 2.8, 4.0, HQ[1], 58], sm(t / d))); }, 'I');
S(10, (t, d) => { mood('day'); help(t); A(zara, HQ[0] + 5.4, HQ[1], sin(t * 5) * 0.9, ROAD); face(zara, 'happy'); armsUpP(zara, 1, sin(t * 10) * 0.25); zara.air = Math.abs(sin(t * 10)) * 0.6; zara.lR.sh.rotation.x = -0.5 * Math.max(0, sin(t * 10)); zara.lL.sh.rotation.x = -0.5 * Math.max(0, -sin(t * 10)); cam(mixv([HQ[0] + 2.8, 4.8, 10.4, HQ[0] + 2.7, 4.2, HQ[1], 58], [HQ[0] + 2.7, 4.6, 9.6, HQ[0] + 2.7, 4.2, HQ[1], 58], sm(t / d))); }, 'Zara');
S(10, (t, d) => { mood('day'); A(dash, HQ[0] - 1.2, HQ[1], 0.1, ROAD); face(dash, 'smile'); dash.aR.sh.rotation.set(-1.0, 0, 0.35); dash.aR.el.rotation.set(0, 0, 0); dash.aR.el.updateWorldMatrix(true, false); const p = dash.aR.el.localToWorld(new THREE.Vector3(0, -1.05, 0)); BFACE.visible = true; BFACE.position.set(p.x, p.y + 1.3 + sin(t * 3) * 0.05, p.z); BFACE.rotation.set(0, 0.1, sin(t * 2) * 0.05); cam(mixv([HQ[0] + 1.6, 5.2, 9.4, HQ[0] + 0.3, 5.0, HQ[1], 46], [HQ[0] + 1.4, 5.2, 8.2, HQ[0] + 0.3, 5.0, HQ[1], 44], eo(t / d))); }, 'Dash');
const masked = (t) => { A(mochi, HQ[0], HQ[1], 0, ROAD); face(mochi, 'sad'); faceBalloon(mochi, t); };
S(10, (t, d) => { mood('day'); masked(t); const x = HQ[0] + 14 - t * 3.4; A(mail, x, 3.6, WEST, ROAD); walkP(mail, t, 5, 0.4); face(mail, 'smile'); mail.neck.rotation.y = -0.6; cam(mixv([HQ[0] + 1.2, 4.9, 9.6, HQ[0] + 0.3, 4.6, HQ[1], 46], [HQ[0] + 1.0, 4.8, 8.4, HQ[0] + 0.3, 4.6, HQ[1], 44], sm(t / d))); }, 'and');
// 11 It worked till lunch. Then the balloon popped. And the bell rang.
const lunch = (t, mf = 'sad') => { A(mochi, KX, -3.0, 0, ROAD); face(mochi, mf); A(milo, KX - 4.9, -3.0, 0.3, ROAD); face(milo, 'smile'); };
const lunchCam = (t, d) => cam(mixv([KX - 1.6, 4.9, 8.6, KX - 2.3, 4.2, -3.0, 58], [KX - 1.8, 4.8, 7.6, KX - 2.3, 4.2, -3.0, 58], sm(t / d)));
S(11, (t, d) => { mood('day'); lunch(t); faceBalloon(mochi, t); lunchCam(t, d); });
S(11, (t, d) => { mood('day'); lunch(t, 'shock'); face(milo, 'shock'); mochi.aR.sh.rotation.set(-1.75, 0, 0); const h = headP(mochi); POP.visible = t < 0.42; POP.position.set(h.x, h.y, h.z + 1.9); POP.scale.setScalar(2.2 + t * 6); SCRAP.forEach((s, i) => { const a = i * 0.9, k = Math.min(1, t * 1.6); s.visible = true; s.position.set(h.x + Math.cos(a) * k * 2.2, Math.max(0.16, h.y + sin(a) * k * 1.6 - t * t * 5), h.z + 1.6 + sin(a * 2) * 0.5); s.rotation.set(t * 7 + i, t * 5, i); });
  cam(mixv([KX + 0.9, 5.0, 4.6, KX, 5.0, -3.0, 46], [KX + 0.7, 5.0, 4.0, KX, 5.0, -3.0, 44], eo(t / d))); }, 'Then');
S(11, (t, d) => { mood('day'); ring(t); bellCam(t, d, 30); }, 'And');
// 12 They came from everywhere. The mailman. The baker. The whole town, smiling as hard as they could.
const RC = 2.3;                                                  // the crowd centres on the gap between Mochi and the place where Grandma will sit
const RING = [[mail, -2.4, -0.2], [pell, -7.2, 0.0], [mom, 2.4, -0.2], [baker, 7.2, 0.2], [k1, -5.3, 4.7], [painter, -10.1, 4.7], [t1, 5.3, 4.7], [t2, 10.1, 4.7], [zara, -2.4, 8.9], [dash, 2.4, 8.9], [k2, -7.2, 8.9]];
const kerbKids = (t, kf = 'cry', mf = 'grin') => { sitKerb(mochi, KX); face(mochi, kf); sitKerb(milo, KX - 4.6); face(milo, mf); milo.neck.rotation.y = 0.5; };
// k: 0 = running in from both ends of the street, 1 = standing in the ring; opts: f(c, i) face, droop, bal
function crowd(t, k, o = {}) { RING.forEach(([c, dx0, dz], i) => { const s = Math.sign(dx0), dx = dx0 + (dz < 2 ? s * 2.2 * (o.part || 0) : 0), kk = dz > 6.5 ? 1 : clamp(k * 1.2 - i * 0.02); /* the back row is already standing on the far pavement */ const x = KX + RC + dx + s * 24 * (1 - kk); A(c, x, dz, kk < 1 ? -s * EAST : Math.atan2(-dx, -6.4 - dz), dz > 6.5 ? 0.3 : ROAD); if (kk < 1) run(c, t + i * 0.37, 12);
    face(c, typeof o.f === 'function' ? o.f(c, i) : (o.f || 'grin')); if (o.bal !== false && c !== zara && c !== dash) balloon(i, c, t, (s > 0) === (dz < 2) ? 'aL' : 'aR', o.droop || 0); if (o.each) o.each(c, i); }); }   // front row holds balloons in the outer hand, second row in the inner hand
S(12, (t, d) => { mood('day'); shadowHalf = 50; ring(t); kerbKids(t, 'cry', 'shock'); crowd(t, clamp(t / (d + 3.4)) * 0.6); cam(mixv([KX + 4, 17, 21, KX, 1.5, -1.5, 54], [KX + 3, 15, 19, KX, 1.5, -1.5, 54], sm(t / d))); });
S(12, (t, d) => { mood('day'); ring(t); const x = KX - 20 + t * 8; A(mail, x, -0.2, EAST, ROAD); run(mail, t, 12); face(mail, 'grin'); balloon(0, mail, t, 'aR'); cam([x + 7.5, 4.8, 4.6, x + 1.2, 4.6, -0.2, 46]); }, 'The', 0);
S(12, (t, d) => { mood('day'); ring(t); const x = KX + 26 - t * 8; A(baker, x, 0.2, WEST, ROAD); run(baker, t, 12); face(baker, 'grin'); balloon(3, baker, t, 'aL'); cam([x - 7.5, 4.8, 4.8, x - 1.2, 4.9, 0.2, 46]); }, 'The', 1);
const ringCam = (t, d, a = 62) => cam(mixv([KX + RC + 1.2, 9.4, -11.6, KX + RC, 3.2, 1.5, a], [KX + RC + 1.1, 9.0, -11.0, KX + RC, 3.2, 1.5, a], sm(t / d)));
S(12, (t, d) => { mood('day'); kerbKids(t, 'cry', 'shock'); crowd(t, 0.66 + 0.34 * clamp(t / 0.9)); ringCam(t, d); }, 'The', 2);
// 13 Turn that frown upside down!
S(13, (t, d) => { mood('day'); kerbKids(t); crowd(t, 1); mail.body.rotation.x = 0.12; cu(mail, t, d, { dist: 4.6, push: 0.3, yaw: 0.1, fov: 56, ty: -0.3, up: -0.4 }); });
// 29 Think of puppies!
S(29, (t, d) => { mood('day'); kerbKids(t); crowd(t, 1); mom.body.rotation.x = 0.12; cu(mom, t, d, { dist: 5.4, push: 0.3, yaw: -0.15, fov: 52, ty: -0.3, up: -0.4 }); });
// 14 They sang all nine verses. Mochi cried through every one.
S(14, (t, d) => { mood('day'); kerbKids(t); crowd(t, 1, { each: (c, i) => { c.body.rotation.z = sin(t * 3.2 + i * 0.4) * 0.07; face(c, sin(t * 6.4 + i) > 0 ? 'happy' : 'grin'); } }); SHEET.visible = true; balloon(0, mail, t, 'aL'); mail.aR.sh.rotation.set(-1.3, 0, 0); mail.aR.el.rotation.set(0, 0, 0); ringCam(t, d, 62); });
const kidCam = (t, d, a = 52) => cam(mixv([KX + 0.4, 3.4, 2.6, KX - 2.0, 3.0, -6.2, a], [KX + 0.2, 3.3, 1.6, KX - 2.0, 3.0, -6.2, a], sm(t / d)));
S(14, (t, d) => { mood('day'); kerbKids(t); tremble(milo, t, 0.01); mochi.body.position.y = 2 + Math.abs(sin(t * 6)) * 0.04; cam(mixv([KX + 2.4, 3.2, -0.8, KX, 3.3, -6.3, 40], [KX + 2.0, 3.2, -1.6, KX, 3.3, -6.3, 38], eo(t / d))); }, 'Mochi');
// 15 And they didn't know what to do. Nobody had ever not cheered up before.
S(15, (t, d) => { mood('day'); kerbKids(t); crowd(t, 1, { f: 'flat', droop: ramp(t, 0.2, 0.8) * 0.5, each: (c, i) => { c.neck.rotation.y = sin(t * 1.4 + i * 1.7) * (c === zara ? 0.12 : 0.5); } }); ringCam(t, d, 62); });
S(15, (t, d) => { mood('day'); kerbKids(t); crowd(t, 1, { f: 'flat', droop: 0.5 }); mail.neck.rotation.set(0, sin(t * 2.4) * 0.5, 0.1); cu(mail, t, d, { dist: 4.6, push: 0.2, yaw: 0.15, fov: 56, ty: -0.4, up: -0.3 }); }, 'Nobody');
// 16 Then Grandma pushed through. She didn't have a balloon. She sat down on the curb, right next to Mochi. And she did something I had never seen a grown-up do.
const GPX = KX + RC;
const stuck = (t, o = {}) => { kerbKids(t, o.kf || 'cry', o.mf || 'grin'); crowd(t, 1, { f: 'flat', droop: 0.5, part: 1, ...o }); };
S(16, (t, d) => { mood('day'); stuck(t, { part: sm(t / (d * 0.55)) }); const z = lerp(4.4, 0.8, sm((t - d * 0.3) / (d * 0.7))); A(gran, GPX, z, PI, ROAD); walkP(gran, t, 4.4, 0.3); face(gran, 'smile'); mail.neck.rotation.y = -0.6; mom.neck.rotation.y = 0.6; ringCam(t, d, 58); });
S(16, (t, d) => { mood('day'); stuck(t); const z = lerp(0.8, -2.6, sm(t / d)); A(gran, GPX, z, PI, ROAD); walkP(gran, t, 4.4, 0.3); face(gran, 'smile'); const h = headP(gran); cam([KX + 5.6, 4.4, -5.4, h.x, h.y - 0.2, h.z, 46]); }, 'She', 0);
const granSits = (f = 'smile') => { sitKerb(gran, KX + 4.6); face(gran, f); gran.neck.rotation.y = -0.45; };
const duoCam = (t, d, a = 54) => cam(mixv([KX + RC + 0.3, 3.9, 5.4, KX + RC, 3.1, -6.2, a + 2], [KX + RC + 0.2, 3.8, 4.9, KX + RC, 3.1, -6.2, a + 2], sm(t / d)));
S(16, (t, d) => { mood('day'); stuck(t); granSits(); mochi.neck.rotation.y = 0.5 * ramp(t, 0.6, 0.5); duoCam(t, d); }, 'She', 1);
S(16, (t, d) => { mood('day'); stuck(t); granSits(); mochi.neck.rotation.y = 0.5; cam(mixv([KX + 6.6, 3.5, 0.4, KX + 4.6, 3.45, -6.3, 40], [KX + 6.0, 3.5, -1.4, KX + 4.6, 3.5, -6.3, 34], sm(t / d))); }, 'And');
// 17 She frowned.
S(17, (t, d) => { mood('day'); stuck(t); granSits(t > 0.12 ? 'sad' : 'smile'); mochi.neck.rotation.y = 0.5; cam(mixv([KX + 6.0, 3.5, -1.4, KX + 4.6, 3.5, -6.3, 34], [KX + 5.8, 3.5, -1.9, KX + 4.6, 3.5, -6.3, 32], sm(t / d))); });
// 18 I miss him too. He was a good fish. He always listened.
const together = (t, kf = 'sad') => { stuck(t, { f: 'shock', kf, mf: 'shock' }); granSits('sad'); mochi.neck.rotation.y = 0.5; };
S(18, (t, d) => { mood('day'); together(t, 'cry'); duoCam(t, d); });
S(18, (t, d) => { mood('day'); together(t); cu(gran, t, d, { dist: 4.4, push: 0.3, yaw: 0.25, fov: 50, up: 0.1 }); }, 'He', 0);
S(18, (t, d) => { mood('day'); together(t); mochi.body.rotation.z = -0.05; cu(mochi, t, d, { dist: 4.4, push: 0.3, yaw: 0.3, fov: 50, up: 0.1, ty: -0.2 }); }, 'He', 1);
// 19 Nobody moved. The bell didn't even ring. I think it was confused.
S(19, (t, d) => { mood('day'); together(t); ringCam(t, d, 60); });
S(19, (t, d) => { mood('day'); bellCam(t, d, 30); }, 'The');
S(19, (t, d) => { mood('day'); BELLSW.rotation.z = pulse(t, 0.25, 0.5) * 0.12; bellCam(t + 2, d + 2, 30); }, 'I');
// 20 Then Mister Pell took off his hat.
const pellHat = (t, f, k = 1) => { together(t); if (k > 0.5) { hatOff(pell); BAL[1].visible = false; } face(pell, f); };
S(20, (t, d) => { mood('day'); pellHat(t, 'grin', ramp(t, 0.5, 0.3)); cu(pell, t, d, { dist: 5.2, push: 0.2, yaw: 0.2, fov: 54, ty: -0.9, up: -0.4 }); });
// 21 I really loved that car.
S(21, (t, d) => { mood('day'); pellHat(t, 'sad'); cu(pell, t, d, { dist: 4.8, push: 0.3, yaw: 0.15, fov: 52, ty: -0.5, up: -0.3 }); });
// 22 And his smile just went. Then the mailman's. Then the baker's. One by one, like porch lights at bedtime.
const fade = (t, lit) => { stuck(t, { droop: 0.7, kf: 'sad', mf: 'sad', each: (c, i) => face(c, (c === pell || lit(c, i)) ? 'sad' : 'grin') }); granSits('sad'); hatOff(pell); BAL[1].visible = false; face(pell, 'sad'); };
S(22, (t, d) => { mood('day'); fade(t, () => false); pell.body.rotation.x = 0.08; cu(pell, t, d, { dist: 4.8, push: 0.2, yaw: 0.15, fov: 52, ty: -0.5, up: -0.3 }); });
S(22, (t, d) => { mood('day'); fade(t, (c) => c === mail && t > 0.3); cu(mail, t, d, { dist: 4.6, push: 0.3, yaw: 0.1, fov: 52, ty: -0.3, up: -0.3 }); }, 'Then', 0);
S(22, (t, d) => { mood('day'); fade(t, (c) => c === mail || (c === baker && t > 0.3)); cu(baker, t, d, { dist: 5.0, push: 0.3, yaw: -0.2, fov: 52, ty: 0.3, up: -0.2 }); }, 'Then', 1);
S(22, (t, d) => { mood('day'); const x = lerp(KX + RC - 12, KX + RC + 12, clamp((t - d * 0.1) / (d * 0.75))); fade(t, (c) => c === mail || c === baker || c.root.position.x < x); ringCam(t, d, 62); }, 'One');
// 23 Zara cried about her old house. Dash took off his sunglasses. I didn't even know he had eyes.
const allSad = (t) => { fade(t, () => true); };
S(23, (t, d) => { mood('day'); allSad(t); face(zara, 'cry'); cu(zara, t, d, { dist: 3.5, push: 0.2, yaw: -0.3, fov: 56 }); });
const noShades = (t, k) => { allSad(t); if (k > 0.5) { SHADES.visible = true; dash.aR.sh.rotation.set(-0.9, 0, 0.1); setFace(dash, 'sad'); } else setFace(dash, 'coolsad'); };
S(23, (t, d) => { mood('day'); noShades(t, ramp(t, 0.5, 0.25)); cu(dash, t, d, { dist: 3.5, push: 0.2, yaw: 0.3, fov: 56 }); }, 'Dash');
S(23, (t, d) => { mood('day'); noShades(t, 1); setFace(dash, (t % 1.1) > 0.95 ? 'cry' : 'sad'); cu(dash, t, d, { dist: 3.2, push: 0.3, yaw: 0.3, fov: 48 }); }, 'I');
// 24 The whole town sat on the curb and frowned, till it got dark. It was the saddest day we ever had.
const ROW = [[gran, KX + 4.6], [mochi, KX], [milo, KX - 4.6], [pell, KX - 13.4], [mail, KX - 18.0], [baker, KX - 22.6]];
const row = (t) => { ROW.forEach(([c, x], i) => { sitKerb(c, x); face(c, 'sad'); c.neck.rotation.x = 0.12; c.body.position.y = 2 + sin(t * 1.3 + i) * 0.02; }); pell.hat.visible = false; [[dash, KX - 12, 3.0, 2.6], [mom, KX - 17, 2.6, 2.9], [k1, KX - 22, 3.2, 2.7]].forEach(([c, x, z, ry]) => { sitGround(c, x, z, ry, ROAD); face(c, 'sad'); }); setFace(dash, 'sad'); A(zara, KX - 7, 2.4, 2.8, ROAD); face(zara, 'sad'); zara.neck.rotation.x = 0.25; };   // Zara stands: her skirt cannot fold into a sitting pose
const rowCam = (k) => { shadowHalf = 50; cam(mixv([KX + 11.5, 5.2, -2.2, KX - 9, 1.8, -5.6, 46], [KX + 13.5, 8.5, 0.6, KX - 9, 1.8, -5.4, 46], k)); };
S(24, (t, d) => { mood('dusk'); row(t); rowCam(sm(t / (d + 3)) * 0.5); });
S(24, (t, d) => { mood('night'); row(t); BAL.forEach((b, i) => { b.visible = true; b.position.set(KX - 22 + i * 3.4 + sin(t + i) * 0.6, 9 + t * 1.5 + (i % 3) * 2.2, -3 + (i % 4) * 2.2); b.rotation.set(0, i, sin(t * 1.4 + i) * 0.1); }); rowCam(0.5 + sm(t / d) * 0.5); }, 'It', 1);
// 25 And the next morning, everybody felt lighter. Like after rain.
S(25, (t, d) => { mood('dawn'); const x = 22 + t * 2.6; A(mail, x, -1.4, EAST, ROAD); walkP(mail, t, 6.2, 0.45); mail.air += Math.abs(sin(t * 6.2)) * 0.2; face(mail, 'smile'); wave(mail, t, 'aL'); A(baker, 36, -8.9, 0.3); face(baker, 'happy'); wave(baker, t + 0.3); cam([x + 9.5, 4.9, 6.5, x + 1.4, 4.0, -2.6, 54]); });
S(25, (t, d) => { mood('dawn'); [[zara, -2.7, 0.2], [dash, 2.7, -0.2]].forEach(([c, dx, ry]) => { A(c, HX + dx, HZ, ry, ROAD); face(c, 'happy'); armsUpP(c, 0.9 * ramp(t, 0.1, 0.5), 0); }); cam(mixv([HX + 0.4, 5.6, HZ + 15.5, HX, 4.6, HZ, 56], [HX + 0.3, 5.4, HZ + 14.5, HX, 4.6, HZ, 56], sm(t / d))); }, 'Like');
// 31 Even the bell slept in.
S(31, (t, d) => { mood('dawn'); BELL.userData.cap.visible = true; BELLSW.rotation.z = sin(t * 1.6) * 0.03; bellCam(t, d, 30); });
// 26 We buried Captain under the big tree. The whole town came. Nobody brought a balloon.
const GX = BIGTREE[0] + 1.6, GZ = BIGTREE[1] + 1.9;
const funeral = (t) => { GRAVE.visible = true; A(mochi, GX - 4.1, -9.3, PI - 0.25); face(mochi, 'sad'); mochi.neck.rotation.x = 0.16; A(gran, GX + 1.9, -9.3, PI + 0.25); face(gran, 'sad'); gran.neck.rotation.x = 0.2;
  [[milo, GX - 8.8, -9.3], [pell, GX - 13.5, -9.3], [mail, GX - 10, -3.2], [mom, GX - 5.2, -3.2], [baker, GX - 0.4, -3.2], [zara, GX + 4.4, -3.2], [dash, GX + 9.2, -3.2], [t2, GX - 7.6, 1.6], [t1, GX - 2.6, 1.6], [k1, GX + 2.4, 1.6], [k2, GX + 7.4, 1.6]].forEach(([c, x, z]) => { A(c, x, z, Math.atan2(GX - x, GZ - z), z > -6 ? ROAD : 0.3); face(c, 'sad'); c.neck.rotation.x = 0.14; }); pell.hat.visible = false; setFace(dash, 'sad'); };
S(26, (t, d) => { mood('dawn'); funeral(t); cam(mixv([GX - 1.1, 2.3, -9.3, GX - 0.2, 1.0, GZ - 0.3, 60], [GX - 1.1, 2.1, -9.6, GX - 0.2, 1.1, GZ - 0.3, 58], sm(t / d))); });
S(26, (t, d) => { mood('dawn'); shadowHalf = 44; funeral(t); cam(mixv([GX + 3, 10.5, 13, GX, 3.6, -7, 56], [GX + 4, 13, 16, GX, 3.6, -7, 56], sm(t / d))); }, 'whole');
S(26, (t, d) => { mood('dawn'); funeral(t); cam(mixv([GX - 1.1, 9.4, -4.6, GX - 0.4, 0.9, GZ, 30], [GX - 1.1, 8.8, -5.2, GX - 0.4, 0.9, GZ, 28], eo(t / d))); }, 'Nobody');
// 27 The sign's still there. No frowning. But somebody painted a line underneath. Unless you need to.
const SX = TH + 1.5;
S(27, (t, d) => { mood('day'); shadowHalf = 40; cam(mixv([SX + 2.5, 5.5, 12, SX, 6.6, -15, 58], [SX + 1.4, 5.3, 8.5, SX, 6.4, -15, 56], sm(t / d))); });
S(27, (t, d) => { mood('day'); cam(mixv([SX + 0.6, 6.2, 3.6, SX, 6.5, -13.2, 54], [SX + 0.4, 6.3, 2.0, SX, 6.5, -13.2, 54], eo(t / d))); }, 'No');
const painted = () => { NOSIGN.userData.line.visible = true; PAINT.visible = true; };
S(27, (t, d) => { mood('day'); painted(); cam(mixv([SX + 1.0, 4.8, 2.6, SX + 0.4, 4.8, -13.2, 52], [SX + 0.8, 4.4, 0.4, SX + 0.4, 4.4, -13.2, 50], sm(t / d))); }, 'But');
S(27, (t, d) => { mood('day'); painted(); cam(mixv([SX - 1.4, 4.1, -3.4, SX - 1.4, 3.95, -13.2, 44], [SX + 1.4, 4.1, -3.4, SX + 1.4, 3.95, -13.2, 44], sm(t / d))); }, 'Unless');
// 28 Mochi smiled again on Thursday. Nobody made her. It just came back. They do that.
const last = (t, kf = 'sad', mf = 'smile') => { painted(); sitKerb(mochi, KX); face(mochi, kf); sitKerb(milo, KX - 4.6); face(milo, mf); milo.neck.rotation.y = 0.45; };
S(28, (t, d) => { mood('dawn'); last(t); cam(mixv([KX - 0.6, 4.2, 5.6, KX - 2.3, 3.0, -6.2, 52], [KX - 0.9, 3.9, 4.4, KX - 2.3, 3.0, -6.2, 52], sm(t / d))); });
S(28, (t, d) => { mood('dawn'); last(t); cu(milo, t, d, { dist: 5.6, push: 0.3, yaw: 0.1, fov: 44, up: 0.1 }); }, 'Nobody');
S(28, (t, d) => { mood('dawn'); const k = t > 0.55; last(t, k ? 'smile' : 'sad'); mochi.body.userData.tail.rotation.y = k ? sin(t * 6) * 0.5 : 0; cam(mixv([KX + 2.4, 3.4, -0.2, KX, 3.3, -6.3, 40], [KX + 1.9, 3.4, -1.6, KX, 3.35, -6.3, 36], sm(t / d))); }, 'It');
S(28, (t, d) => { mood('dawn'); shadowHalf = 44; last(t, 'happy', 'happy'); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; BAL[0].visible = true; BAL[0].position.set(KX + 7 + t * 0.5, 13 + t * 1.2, -16); cam(mixv([KX + 0.5, 4.4, 6.5, KX - 2.3, 3.4, -6.2, 54], [KX + 3.5, 9.5, 17, KX - 2.3, 5.0, -6.2, 54], sm(t / d))); }, 'They');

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
const MILO_TALKS = new Set([]), TALKF = { 2: 'grin', 9: 'sadtalk', 13: 'grin', 29: 'grin', 18: 'sadtalk', 21: 'sadtalk' };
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
  setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.dbgActors = () => [...new Set(cast)].map(c => `${c.o.name} x=${c.root.position.x.toFixed(2)} y=${c.root.position.y.toFixed(2)} z=${c.root.position.z.toFixed(2)} ry=${c.root.rotation.y.toFixed(2)}`);
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
// thumbnail still (node thumb/shot.js): Mochi cannot smile; the grown-ups behind her are trying very hard to
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); }); propsReset(); capEl.style.display = 'none'; mood('day'); shadowHalf = 34;
  const X = TH - 12; A(mochi, X, 1.8, 0, ROAD); face(mochi, 'sad'); mochi.neck.rotation.x = 0.1;
  [[mail, -2.7, -2.6, 0.3, 'aL', 0], [mom, 2.7, -2.6, -0.3, 'aR', 2]].forEach(([c, dx, z, ry, arm, i]) => { A(c, X + dx, z, ry, ROAD); face(c, 'grin'); c.body.rotation.x = 0.1; balloon(i, c, 0.4, arm); });
  cast.forEach(c => ground(c)); [[mail, 'aL', 0], [mom, 'aR', 2]].forEach(([c, arm, i]) => balloon(i, c, 0.4, arm));
  cam([X + 0.5, 6.6, 13.4, X, 4.5, -1.2, 50]); renderer.render(scene, camera); return 'ok'; };
window.renderAt(0);
window.__ready = true;
window.dbgBal = () => BAL.map((b, i) => b.visible ? i + ': ' + b.position.x.toFixed(1) + ',' + b.position.y.toFixed(1) + ',' + b.position.z.toFixed(1) : null).filter(Boolean);
