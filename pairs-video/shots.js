// ====================== PAIRS: shots cut on the narration's word timings ======================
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

const LZ = [-3.6, 1.2];                                          // two lanes on the road for a pair walking side by side
const pairWalk = (a, b, x, dir, t, f = 5, amp = 0.4) => { A(a, x, LZ[0], dir, ROAD); walkP(a, t, f, amp); A(b, x, LZ[1], dir, ROAD); walkP(b, t + 0.5, f, amp); };
const WEST = -PI / 2, EAST = PI / 2;
// 0 In this town, nobody goes anywhere alone.
S(0, (t, d) => { mood('day'); shadowHalf = 40; const x = -40 - t * 2.4; pairWalk(milo, zara, x, WEST, t, 5.6); face(milo, 'happy'); face(zara, 'happy'); pairWalk(t1, t2, x + 9, WEST, t + 0.3, 5); pairWalk(k1, k2, x + 18, WEST, t + 0.7, 5.4); cam(mixv([x - 15, 7.0, 4.6, x + 0.6, 3.2, -1.4, 54], [x - 13.5, 6.2, 3.8, x + 0.4, 3.4, -1.4, 52], sm(t / d))); });
// 1 You see, you get a partner on your first day of school. And you keep them.
const holdHands = (a, b, x, z, half, y, sc = 1) => { a.root.scale.setScalar(sc); b.root.scale.setScalar(sc); A(a, x - half, z, 0, y); A(b, x + half, z, 0, y); a.aR.sh.rotation.set(0, 0, 0.5); b.aL.sh.rotation.set(0, 0, -0.5); };
S(1, (t, d) => { mood('day'); BANNER.visible = true; holdHands(milo, zara, 84, -13.5, 2.37, 0.2, 0.8); face(milo, 'happy'); face(zara, 'smile'); A(t2, 84, -18.6, 0, 0.2); face(t2, 'happy'); armsUpP(t2, 0.9, sin(t * 6) * 0.1); cam(mixv([84.8, 4.6, -1.5, 84, 4.0, -15, 56], [84.6, 4.3, -3.2, 84, 3.9, -15, 54], sm(t / d))); });
S(1, (t, d) => { mood('day'); holdHands(milo, zara, 84, -13.5, 2.96, 0.2, 1); face(milo, 'happy'); face(zara, 'flat'); cam(mixv([84.6, 4.6, -2.2, 84, 4.2, -15, 54], [84.5, 4.6, -3.2, 84, 4.2, -15, 54], sm(t / d))); }, 'And');
// 2 To the bakery. To the mailbox. To the bathroom. Well. To the bathroom door.
S(2, (t, d) => { mood('day'); const z = -17 + t * 1.6; A(gran, 12.0, z, 0, 0.02); walkP(gran, t, 4, 0.3); face(gran, 'smile'); A(mochi, 16.6, z, 0, 0.02); walkP(mochi, t + 0.4, 6, 0.4); face(mochi, 'happy'); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; cam([14.6, 4.6, -2.5, 14.3, 3.8, -16, 54]); });
S(2, (t, d) => { mood('day'); A(mail, -48.75, -10.5, 1.1); face(mail, 'happy'); mail.neck.rotation.y = -0.45; mail.aR.sh.rotation.set(-1.45 * ramp(t, 0.2, 0.4), 0, 0); mail.aR.el.rotation.set(0, 0, 0); A(dash, -43.4, -8.0, -0.45); face(dash, 'flat'); dash.lR.sh.rotation.x = -0.25 * Math.max(0, sin(t * 9)); cam(mixv([-45.6, 5.2, 5.2, -45.9, 3.7, -10.5, 58], [-45.6, 5.0, 4.2, -45.9, 3.7, -10.5, 58], sm(t / d))); }, 'To', 1);
const waits = (t, f = 'flat') => { A(zara, 483.2, -1.6, 0, 0.0); face(zara, f); zara.lR.sh.rotation.x = -0.25 * Math.max(0, sin(t * 9)); };
S(2, (t, d) => { mood('inside'); waits(t); cam(mixv([480.6, 5.2, 12.5, 480.4, 4.2, -4, 58], [480.6, 5.0, 11.2, 480.4, 4.2, -4, 58], sm(t / d))); }, 'To', 2);
S(2, (t, d) => { mood('inside'); waits(t, t > 0.25 ? 'blink' : 'flat'); cu(zara, t, d, { dist: 6.6, yaw: 0.2, push: 0.6 }); }, 'Well');
S(2, (t, d) => { mood('inside'); waits(t); cam(mixv([478.8, 5.8, 5.5, 477.9, 5.8, -4.8, 40], [478.6, 5.8, 4.0, 477.9, 5.8, -4.8, 40], eo(t / d))); }, 'To', 3);
// 3 Benches have two seats. Bikes have two seats. And the crosswalk button only works if two people push it.
S(3, (t, d) => { mood('day'); sitHigh(t1, BX - 2.35, BZ + 0.3, 0, BENCHSEAT); face(t1, 'smile'); sitHigh(t2, BX + 2.35, BZ + 0.3, 0, BENCHSEAT); face(t2, 'happy'); t1.neck.rotation.y = 0.4; t2.neck.rotation.y = -0.4; cam(mixv([BX + 0.8, 5.0, 7.6, BX, 3.3, BZ, 58], [BX + 0.6, 4.6, 6.4, BX, 3.3, BZ, 58], sm(t / d))); });
S(3, (t, d) => { mood('day'); cam(mixv([-10.5, 5.0, 15.5, -22.3, 2.0, 4.9, 46], [-11.5, 4.6, 14.5, -22.3, 2.0, 4.9, 46], sm(t / d))); }, 'Bikes');
const press = (c, i, k = 1, arm = 'aL') => { const s = arm === 'aL' ? 1 : -1; A(c, PB[i].g.position.x + s * 1.54, -9.6, 0); c[arm].sh.rotation.set(-1.45 * k, 0, 0); c[arm].el.rotation.set(0, 0, 0); PB[i].btn[1].position.z = -0.34 + 0.07 * (k > 0.9 ? 1 : 0); return c; };
S(3, (t, d) => { mood('day'); const k = ramp(t, 0.5, 0.25); press(k1, 0, k); press(k2, 1, k, 'aR'); face(k1, 'happy'); face(k2, 'happy'); signal(t > 0.95); cam(mixv([0.9, 6.4, 9.0, 0, 4.2, -7.4, 56], [0.7, 6.0, 7.6, 0, 4.2, -7.4, 56], sm(t / d))); }, 'And');
// 4 My sister Mochi got Grandma. Dash got the mailman.
S(4, (t, d) => { mood('day'); const x = 22 - t * 1.9; A(mochi, x, LZ[0], WEST, ROAD); walkP(mochi, t, 6.5, 0.45); mochi.air += Math.abs(sin(t * 6.5)) * 0.18; face(mochi, 'happy'); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; A(gran, x, LZ[1], WEST, ROAD); walkP(gran, t, 4.2, 0.28); face(gran, 'smile'); cam([x - 11.5, 5.4, 4.6, x + 1.5, 3.4, -1.2, 52]); });
const slowPair = (t) => { const x = 62 - t * 0.9; A(dash, x, LZ[0], WEST, ROAD); walkP(dash, t, 2.6, 0.22); face(dash, 'flat'); dash.neck.rotation.x = 0.12; A(mail, x, LZ[1], WEST, ROAD); walkP(mail, t, 2.6, 0.22); face(mail, 'happy'); return x; };
S(4, (t, d) => { mood('day'); const x = slowPair(t); cam([x - 13, 5.6, 4.0, x + 0.3, 3.4, -1.4, 52]); }, 'Dash');
// 5 He walks so slow.
S(5, (t, d) => { mood('day'); slowPair(t + 3); cu(dash, t, d, { dist: 7.0, yaw: 0.35, fov: 38 }); });
// 6 And I got Zara.
const zaraLead = (t) => { const x = -36 - t * 4.2; A(zara, x, LZ[1], WEST, ROAD); walkP(zara, t, 9, 0.5); face(zara, 'happy'); A(milo, x + 3.2, LZ[0], WEST, ROAD); run(milo, t, 11); face(milo, 'shock'); return x; };
S(6, (t, d) => { mood('day'); const x = zaraLead(t); cam([x - 11, 5.2, 5.0, x + 2.2, 3.4, -1.2, 52]); });
// 7 Keep up.
S(7, (t, d) => { mood('day'); zaraLead(t + 2); zara.body.rotation.y = -0.3; zara.neck.rotation.y = -0.12; cu(zara, t, d, { dist: 6.8, yaw: 0.3, fov: 38 }); });
// 8 If you do go alone, they call you an odd. And everybody knows what happens to odds.
S(8, (t, d) => { mood('dusk'); shadowHalf = 44; const x = -30 + t * 2.0; A(k1, x, -1.2, EAST, ROAD); walkP(k1, t, 5, 0.38); face(k1, 'sad'); cam(mixv([x - 9, 13, 15, x + 1, 2, -1, 46], [x - 10, 15, 17, x + 1, 2, -1, 46], sm(t / d))); });
const huddle = (t, f = 'shock') => { A(dash, HX, -1.5, 0, ROAD); face(dash, 'smile'); [[milo, -4.9, 2.6, 2.3], [zara, 4.9, 2.6, -2.3], [k1, -5.4, -4.4, 1.2], [k2, 5.4, -4.4, -1.2]].forEach(([c, dx, dz, ry], i) => { A(c, HX + dx, dz, ry, ROAD); face(c, f); c.body.rotation.x = 0.1; c.neck.rotation.z = sin(t * 1.5 + i) * 0.05; }); };
S(8, (t, d) => { mood('dusk'); huddle(t); cam(mixv([HX + 0.6, 7.6, 14.5, HX, 3.6, -2.4, 56], [HX + 0.4, 6.8, 12.5, HX, 3.6, -2.4, 56], sm(t / d))); }, 'And');
// 9 You get evened.
S(9, (t, d) => { mood('dusk'); huddle(t); dash.body.rotation.x = 0.1; cu(dash, t, d, { dist: 5.6, yaw: 0.0, up: -1.3, ty: 0.25, fov: 40, push: 0.8 }); });
// 10 Nobody knows what that means. That's the scary part.
S(10, (t, d) => { mood('dusk'); A(milo, HX, HZ, 0.1, ROAD); face(milo, 'shock'); milo.neck.rotation.y = sin(t * 2.4) * 0.3; cu(milo, t, d, { dist: 7.0, yaw: 0.15 }); });
S(10, (t, d) => { mood('dusk'); [[zara, -2.35], [k2, 2.35]].forEach(([c, dx], i) => { A(c, HX + dx, HZ, 0, ROAD); face(c, 'shock'); c.neck.rotation.x = 0.16 * Math.max(0, sin(t * 7 + i)); }); cam(mixv([HX + 0.3, 4.9, 10.5, HX, 4.3, HZ, 58], [HX + 0.2, 4.8, 9.6, HX, 4.3, HZ, 58], sm(t / d))); }, "That's");
// 11 Then one Thursday, Zara got the flu.
const sick = (t) => { BEDLIGHT.intensity = 34; Fl(zara, 449, 2.92, -1.6, -PI / 2, 0, 0); face(zara, 'sad'); };
S(11, (t, d) => { mood('inside'); sick(t); cam(mixv([454.2, 11.5, 1.6, 449, 3.0, -3.4, 42], [453.4, 10.4, 0.4, 449, 3.0, -3.6, 40], sm(t / d))); });
// 12 Don't you dare go without me.
S(12, (t, d) => { mood('inside'); sick(t); cam(mixv([450.6, 9.6, -1.4, 449, 3.6, -4.2, 38], [450.4, 9.2, -1.8, 449, 3.6, -4.2, 36], eo(t / d))); });
// 13 Mom was at work. Grandma had already left with Mochi. And I had a spelling test.
S(13, (t, d) => { mood('day'); const x = -44 - t * 2.2; pairWalk(mom, painter, x, WEST, t, 5); cam(mixv([x + 15, 8.0, -1.2, x - 3, 3.0, -1.2, 52], [x + 17, 9.0, -1.2, x - 3, 3.0, -1.2, 52], sm(t / d))); });
S(13, (t, d) => { mood('inside'); cam(mixv([393.4, 5.6, 13.5, 389.8, 3.2, 1.8, 46], [392.8, 5.2, 12, 389.8, 3.2, 1.8, 44], sm(t / d))); }, 'Grandma');
S(13, (t, d) => { mood('inside'); A(milo, 395.6, 5.0, 0.1, FLOOR); face(milo, 'shock'); milo.aR.sh.rotation.set(-2.8, 0, 0.3); PAPER.visible = true; const h = headP(milo); cam(mixv([h.x + 1.4, h.y + 0.6, h.z + 10.5, h.x + 0.8, h.y + 0.9, h.z, 44], [h.x + 1.2, h.y + 0.6, h.z + 9.0, h.x + 0.8, h.y + 0.9, h.z, 44], eo(t / d))); }, 'And');
// 14 So I did it. I opened the door, and I stepped outside. One of me.
S(14, (t, d) => { mood('inside'); const k = ramp(t, 0.5, 0.5); A(milo, 391.5, -4.4, PI, FLOOR); milo.aR.sh.rotation.set(-1.3 * k, 0, 0.05); cam(mixv([394.9, 5.6, 4.6, 391.4, 4.6, -8, 50], [394.5, 5.3, 3.4, 391.4, 4.6, -8, 50], sm(t / d))); });
const porch = (t, f = 'flat') => { A(milo, MX, -17.4, 0, PORCH); face(milo, f); milo.neck.rotation.y = sin(t * 2.6) * 0.8; };
S(14, (t, d) => { mood('day'); porch(t); cam(mixv([MX + 2.6, 4.0, -5.8, MX, 5.0, -17.6, 46], [MX + 2.2, 4.0, -7.0, MX, 5.0, -17.6, 44], sm(t / d))); }, 'and');
S(14, (t, d) => { mood('day'); shadowHalf = 60; porch(t); cam(mixv([MX + 12, 12, 2, MX, 3.5, -16, 50], [MX + 22, 22, 16, MX, 3, -15, 50], sm(t / d))); }, 'One');
// 15 The street went quiet. Pairs stopped. Pairs stared.
const MSTEP = [-15, -1.4];
const street = (t, k) => { A(milo, MSTEP[0], MSTEP[1], EAST, ROAD); face(milo, 'flat'); const mv = (1 - k) * 1.6;
  [[t1, -6 + mv, LZ[0], WEST], [t2, -6 + mv, LZ[1], WEST], [dash, -25 - mv, LZ[0], EAST], [mail, -25 - mv, LZ[1], EAST], [k1, -12.6, -8.8, 0], [k2, -8.0, -8.8, 0]].forEach(([c, x, z, ry], i) => { A(c, x, z, ry, z < -6 ? 0.3 : ROAD); if (k < 1 && z > -6) walkP(c, t + i * 0.3, 5, 0.38 * (1 - k)); face(c, k > 0.5 ? 'shock' : 'smile');
    let a = Math.atan2(MSTEP[0] - x, MSTEP[1] - z) - ry; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; c.neck.rotation.y = k * clamp(a, -1.0, 1.0); }); };
const streetCam = (t, d) => { shadowHalf = 50; cam(mixv([10, 16, 1.0, -16, 1.0, -1.8, 50], [8, 14.5, 0.6, -16, 1.0, -1.8, 50], sm(t / d))); };
S(15, (t, d) => { mood('day'); street(t, 0); streetCam(t, d); });
S(15, (t, d) => { mood('day'); street(t, ramp(t, 0, 0.3)); streetCam(t + 3, d + 3); }, 'Pairs', 0);
S(15, (t, d) => { mood('day'); street(t, 1); cam(mixv([-24, 10.0, -1.2, -8, 3.4, -1.2, 50], [-23, 9.4, -1.2, -8, 3.4, -1.2, 50], sm(t / d))); }, 'Pairs', 1);
// 16 I walked fast. And that's when I heard it. Footsteps. Behind me. Just one set.
S(16, (t, d) => { mood('day'); const x = -10 + t * 3.8; A(milo, x, -1.4, EAST, ROAD); walkP(milo, t, 9, 0.5); face(milo, 'sad'); milo.neck.rotation.y = sin(t * 3) * 0.4; cam([x + 8.5, 4.7, 0.6, x, 4.2, -1.4, 44]); });
S(16, (t, d) => { mood('day'); A(milo, 0, -1.4, EAST, ROAD); face(milo, 'shock'); cam(mixv([7.4, 5.0, -0.4, 0, 5.0, -1.4, 38], [6.4, 5.0, -0.6, 0, 5.0, -1.4, 36], eo(t / d))); }, 'And');
const feet = (c, x, z, t, walking, f = 5.2) => { A(c, x, z, EAST, ROAD); if (walking) walkP(c, t, f, 0.42); cam([x + 4.6, 1.5, z + 4.8, x + 0.6, 0.5, z, 30]); };
S(16, (t, d) => { mood('day'); feet(pell, -22 + t * 2.3, -1.4, t, true); }, 'Footsteps');
S(16, (t, d) => { mood('day'); const x = -20 + t * 2.3; A(pell, x, -1.4, EAST, ROAD); walkP(pell, t, 5.2, 0.42); A(milo, x + 17, -1.4, EAST, ROAD); walkP(milo, t, 9, 0.5); cam([x - 4.2, 0.8, -0.2, x + 14, 2.8, -1.4, 38]); }, 'Behind');
S(16, (t, d) => { mood('day'); const x = -17 + t * 2.3; A(pell, x, -1.4, EAST, ROAD); walkP(pell, t, 5.2, 0.42); cam([x + 6.2, 1.4, 1.6, x + 0.8, 0.5, -1.4, 30]); }, 'Just');
// 17 I stopped. They stopped. I walked. They walked.
S(17, (t, d) => { mood('day'); feet(milo, 2 + Math.min(t, 0.2) * 3.8, -1.4, t, t < 0.2, 9); });
S(17, (t, d) => { mood('day'); feet(pell, -15 + Math.min(t, 0.2) * 2.3, -1.4, t, t < 0.2); }, 'They', 0);
S(17, (t, d) => { mood('day'); feet(milo, 2.8 + t * 3.8, -1.4, t, true, 9); }, 'I', 1);
S(17, (t, d) => { mood('day'); feet(pell, -14.5 + t * 2.3, -1.4, t, true); }, 'They', 1);
// 18 I looked back. Nobody. Just a hat, behind a hedge.
const HDG = [-17, -8.0];
S(18, (t, d) => { mood('day'); const k = ramp(t, 0, 0.22); A(milo, -3, -1.4, lerp(EAST, WEST - 0.25, k), ROAD); face(milo, 'shock'); cam([-10.2, 5.0, -0.2, -3, 5.0, -1.4, 36]); });
S(18, (t, d) => { mood('day'); cam(mixv([-3, 5.0, -1.4, -24, 3.2, -3.4, 50], [-3.6, 5.0, -1.6, -24, 3.2, -4.4, 46], sm(t / d))); }, 'Nobody');
S(39, (t, d) => { mood('day'); const k = pulse(t, 0.1, d * 0.8); put(PHAT, HDG[0] + 0.3, 3.0 + smooth(k * 1.6) * 0.8, HDG[1] - 1.95, 0.3); cam(mixv([-14.2, 4.9, 4.5, HDG[0] + 0.2, 3.5, HDG[1] - 1.0, 36], [-14.6, 4.8, 2.5, HDG[0] + 0.2, 3.7, HDG[1] - 1.0, 34], sm(t / d))); });
// 19 At the crosswalk, I pushed the button. Nothing. It needs two, remember? Then the light turned green.
S(19, (t, d) => { mood('day'); const k = ramp(t, 0.9, 0.25); press(milo, 0, k); face(milo, 'flat'); cam(mixv([0.6, 4.9, -2.0, -3.4, 4.0, -8.3, 46], [0.0, 4.7, -2.8, -3.4, 4.0, -8.3, 44], sm(t / d))); });
const sigCam = (t, d) => cam(mixv([5.4, 5.6, -5.5, 6.8, 8.3, 7.1, 30], [5.6, 5.8, -3.5, 6.8, 8.3, 7.1, 30], eo(t / d)));
S(19, (t, d) => { mood('day'); press(milo, 0, 1); sigCam(t, d); }, 'Nothing');
S(19, (t, d) => { mood('day'); press(milo, 0, 1); face(milo, 'sad'); milo.neck.rotation.y = 0.7; milo.aR.sh.rotation.set(0, 0, 1.35 + sin(t * 9) * 0.08); cam(mixv([1.2, 6.4, 9.0, 0.6, 4.4, -7.4, 56], [1.0, 6.0, 7.8, 0.6, 4.4, -7.4, 56], sm(t / d))); }, 'It');
S(19, (t, d) => { mood('day'); press(milo, 0, 1); const k = ramp(t, 0.1, 0.3); press(pell, 1, k, 'aR'); cam(mixv([4.7, 8.0, -6.0, 4.0, 3.9, -7.75, 32], [4.6, 7.6, -6.1, 4.0, 3.9, -7.75, 30], eo(t / d))); }, 'Then');
S(19, (t, d) => { mood('day'); press(milo, 0, 1); signal(true); sigCam(t, d); }, 'turned');
// 20 I didn't say thank you. I ran.
S(20, (t, d) => { mood('day'); press(milo, 0, 0); signal(true); face(milo, 'shock'); milo.neck.rotation.y = 0.8 * ramp(t, 0.1, 0.3); cu(milo, t, d, { dist: 7.0, yaw: 0.35 }); });
const dashOff = (t, x0, f = 'shock') => { const x = x0 + t * 8.5; A(milo, x, -1.4, EAST, ROAD); run(milo, t, 13); milo.aL.el.rotation.x = -0.3; LUNCHH.visible = true; face(milo, f); return x; };
S(20, (t, d) => { mood('day'); signal(true); const x = dashOff(t, -4); cam([x + 7.5, 4.6, 8.5, x + 1.6, 3.6, -1.4, 50]); }, 'I', 1);
// 21 Past the bakery. Past the bank. And I tripped. My lunchbox went one way. I went the other.
S(21, (t, d) => { mood('day'); const x = dashOff(t, 2); cam([x + 6.5, 4.4, 9.5, x + 1.2, 4.0, -1.4, 50]); });
S(21, (t, d) => { mood('day'); const x = dashOff(t, 13); cam([x + 6.5, 4.4, 9.5, x + 1.2, 4.0, -1.4, 50]); }, 'Past', 1);
const TXX = 36;                                                  // where Milo lands
S(21, (t, d) => { mood('day'); const k = clamp(t / d), x = TXX - 6 + k * 3.6; Fl(milo, x, 3.5 - k * 0.5, -1.4, 0.5 + k * 0.7, EAST, 0); armsUpP(milo, 1, 0); milo.lR.sh.rotation.x = 0.4; milo.lL.sh.rotation.x = -0.3; face(milo, 'shock'); put(LUNCH, x + 2.6 + k * 3.0, 3.4 + sin(k * PI) * 1.2 - k * 1.0, -1.9 - k * 0.8, k * 5).rotation.z = k * 4; cam([x + 5.5, 3.2, 9.0, x + 1.5, 3.0, -1.4, 50]); }, 'And');
const LREST = [TXX + 7.5, -4.2];
S(21, (t, d) => { mood('day'); const k = eo(t / (d * 0.8)), lx = lerp(TXX + 2.5, LREST[0], k); put(LUNCH, lx, 0.14, lerp(-2.8, LREST[1], k), (1 - k) * 9 + 0.4); cam([lx + 3.2, 2.0, 2.4, lx, 0.6, LREST[1] + 0.6, 40]); }, 'My');
const SITRY = 0.45;
const down = (f = 'flat') => { sitGround(milo, TXX - 1, -1.4, SITRY, ROAD); face(milo, f); put(LUNCH, LREST[0], 0.14, LREST[1], 0.4); };
S(21, (t, d) => { mood('day'); down(t < 0.6 ? 'wince' : 'flat'); milo.neck.rotation.z = sin(t * 5) * 0.08 * (t < 1 ? 1 : 0); cam(mixv([TXX + 3.4, 3.4, 6.8, TXX - 0.6, 2.2, -1.2, 46], [TXX + 3.0, 3.2, 6.0, TXX - 0.6, 2.2, -1.2, 44], sm(t / d))); }, 'I', 1);
// 22 The footsteps got closer. And closer. And a shadow fell right over me.
const PEND = [TXX - 1 - 2.9, -1.4 + 3.5];                        // where Mister Pell stops: his shadow lands on Milo
S(22, (t, d) => { mood('day'); const x = PEND[0] - 14 + t * 2.3; A(pell, x, PEND[1], EAST, ROAD); walkP(pell, t, 5.2, 0.42); cam([x + 4.6, 1.5, PEND[1] + 4.8, x + 0.6, 0.5, PEND[1], 30]); });
S(22, (t, d) => { mood('day'); const x = PEND[0] - 9 + t * 2.3; A(pell, x, PEND[1], EAST, ROAD); walkP(pell, t, 5.2, 0.42); cam([x + 3.4, 1.3, PEND[1] + 4.2, x + 0.5, 0.5, PEND[1], 30]); }, 'And', 0);
S(22, (t, d) => { mood('day'); down('shock'); milo.neck.rotation.x = -0.3 * ramp(t, 0.7, 0.5); LUNCH.visible = false; const k = lerp(1.75, 1.03, sm(t / (d * 0.75))); A(pell, TXX - 1 - 2.9 * k, -1.4 + 3.5 * k, 2.45, ROAD); if (t < d * 0.75) walkP(pell, t, 4.5, 0.35); cam([TXX - 1 + 0.02, 13.5, -1.4 + 1.5, TXX - 1, 1.0, -1.4 + 1.2, 26]); }, 'And', 1);
// 23 You dropped this.
const pellStands = (f = 'flat', give = 1, ry = 2.45) => { A(pell, PEND[0], PEND[1], ry, ROAD); face(pell, f); if (give) { LUNCHP.visible = true; pell.aR.sh.rotation.set(-0.95 * give, 0, 0.05); pell.aR.el.rotation.set(0, 0, 0); } };
S(23, (t, d) => { mood('day'); down('shock'); LUNCH.visible = false; pellStands('flat', ramp(t, 0, 0.4)); cam(mixv([TXX - 1.9, 2.3, 0.0, PEND[0] + 0.3, 4.9, PEND[1], 48], [TXX - 2.1, 2.3, 0.3, PEND[0] + 0.3, 5.0, PEND[1], 46], sm(t / d))); milo.root.visible = false; cast = cast.filter(c => c !== milo); });
// 24 It was Mister Pell. From number three. The one with Go Away on his door.
S(24, (t, d) => { mood('day'); down('shock'); LUNCH.visible = false; milo.neck.rotation.set(-0.3, 0.5, 0); pellStands('flat', 1); cam(mixv([TXX + 7.5, 4.6, 6.4, TXX - 2.6, 2.9, 0.2, 48], [TXX + 6.8, 4.3, 5.8, TXX - 2.6, 2.9, 0.2, 48], sm(t / d))); });
S(24, (t, d) => { mood('day'); cam(mixv([-74 + 3.5, 5.6, 0.5, -74, 5.4, -20, 50], [-74 + 2.5, 5.6, -3.0, -74, 5.4, -20, 48], sm(t / d))); }, 'From');
S(24, (t, d) => { mood('day'); cam(mixv([-74 + 1.2, 6.0, -10.0, -74, 6.1, -19.8, 32], [-74 + 0.8, 6.0, -11.6, -74, 6.1, -19.8, 30], eo(t / d))); }, 'The');
// 25 Mister Pell doesn't have a partner. Not since Missus Pell.
const onPorch = (t) => { sitHigh(pell, -75.3, -17.55, 0, PCHSEAT); face(pell, 'sad'); pell.neck.rotation.set(0.12, 0.25, 0); };
S(25, (t, d) => { mood('dusk'); onPorch(t); cam(mixv([-74 + 0.8, 4.6, -6.5, -74, 4.5, -18, 50], [-74 + 0.6, 4.6, -8.0, -74, 4.5, -18, 50], sm(t / d))); });
S(25, (t, d) => { mood('dusk'); onPorch(t); cam(mixv([-72.7 + 2.4, 4.6, -10.5, -72.7, 3.5, -17.9, 36], [-72.7 + 1.6, 4.4, -12.0, -72.7, 3.5, -17.9, 34], eo(t / d))); }, 'Not');
// 26 Eleven years.
const MUP = [TXX - 1, -1.4, 0.3];                              // Milo back on his feet, facing Mister Pell
const talk2 = (mf = 'flat', pf = 'flat') => { A(milo, MUP[0], MUP[1], MUP[2], ROAD); face(milo, mf); milo.neck.rotation.y = -0.3; LUNCHH.visible = true; pellStands(pf, 0, 1.75); pell.neck.rotation.y = 0.15; };
S(26, (t, d) => { mood('day'); talk2('flat', 'sad'); cu(pell, t, d, { dist: 6.8, yaw: -0.55, fov: 38 }); });
// 27 So I asked him. Why were you following me?
const twoCam = (t, d) => cam(mixv([TXX + 7.9, 5.2, 9.0, TXX - 2.45, 4.0, 0.35, 56], [TXX + 7.4, 5.0, 8.5, TXX - 2.45, 4.0, 0.35, 56], sm(t / d)));
S(27, (t, d) => { mood('day'); talk2('flat'); milo.neck.rotation.x = -0.2; twoCam(t, d); });
S(27, (t, d) => { mood('day'); talk2('sad'); milo.neck.rotation.x = -0.2; cu(milo, t, d, { dist: 6.6, yaw: 0.05 }); }, 'Why');
// 28 Somebody's partner gets sick every week, kid. Did you think they walked alone?
S(28, (t, d) => { mood('day'); talk2('flat'); cu(pell, t, d, { dist: 6.8, yaw: -0.55, fov: 38 }); });
S(28, (t, d) => { mood('day'); talk2('shock'); milo.neck.rotation.x = -0.2; twoCam(t, d); }, 'Did');
// 29 Every odd in town, for eleven years. He'd walked behind all of them. Forty steps back. So the rule never broke. Not once.
const follow = (c, x0, t, sp = 2.2, back = 15) => { const x = x0 + t * sp; A(c, x, -3.0, EAST, ROAD); walkP(c, t, 5.2, 0.4); face(c, 'smile'); A(pell, x - back, 1.6, EAST, ROAD); walkP(pell, t + 0.4, 5.2, 0.4); face(pell, 'flat'); return x; };
S(29, (t, d) => { mood('day'); const x = follow(k2, -40, t); cam([x + 7.5, 4.5, 1.4, x - 3, 3.5, -0.6, 46]); });
S(29, (t, d) => { mood('rain'); const x = follow(t1, 10, t); face(t1, 'sad'); cam([x + 7.5, 4.5, 1.4, x - 3, 3.5, -0.6, 46]); }, "He'd");
S(29, (t, d) => { mood('night'); const x = follow(mom, -66, t); cam([x + 7.5, 4.5, 1.4, x - 3, 3.5, -0.6, 46]); }, 'Forty');
S(29, (t, d) => { mood('dusk'); shadowHalf = 50; const x = follow(k1, 44, t); cam(mixv([x - 27, 8.5, 3.4, x - 2, 2.0, -1.4, 44], [x - 28, 9.5, 3.6, x - 2, 2.0, -1.4, 44], sm(t / d))); }, 'So');
S(29, (t, d) => { mood('rain'); const x = 20 + t * 2.2; A(pell, x, 1.6, EAST, ROAD); walkP(pell, t, 5.2, 0.4); face(pell, 'flat'); cam([x + 6.6, 5.0, 3.6, x + 0.3, 5.0, 1.6, 38]); }, 'Not');
// 30 I asked why he didn't just walk next to people.
S(30, (t, d) => { mood('day'); talk2('smile'); milo.neck.rotation.x = -0.2; milo.aR.sh.rotation.set(0, 0, 0.5); twoCam(t, d); });
// 31 Nobody asked.
S(31, (t, d) => { mood('day'); talk2('smile', 'sad'); pell.neck.rotation.x = 0.1; cu(pell, t, d, { dist: 6.4, yaw: -0.55, fov: 36, push: 1.0 }); });
// 32 So I asked.
S(32, (t, d) => { mood('day'); talk2(t > 0.35 ? 'happy' : 'smile', 'sad'); milo.neck.rotation.x = -0.2; cu(milo, t, d, { dist: 6.4, yaw: 0.05, push: 1.0 }); });
// 33 He was terrible at it. Too fast. Then too slow. He stepped on my shoe twice.
const together = (t, x, dp = 0, dm = 0, pf = 5.2, mf = 5.6) => { A(pell, x + dp, LZ[0], EAST, ROAD); walkP(pell, t, pf, 0.42); face(pell, 'flat'); A(milo, x + dm, LZ[1], EAST, ROAD); walkP(milo, t + 0.3, mf, 0.42); LUNCHH.visible = true; face(milo, 'smile'); };
const togCam = (x) => cam([x + 11.5, 5.2, 4.2, x - 1.5, 3.5, -1.2, 52]);
S(33, (t, d) => { mood('day'); const x = 42 + t * 2.2; together(t, x); pell.aR.sh.rotation.x = 0; pell.aL.sh.rotation.x = 0; milo.neck.rotation.y = -0.5; togCam(x); });
S(33, (t, d) => { mood('day'); const x = 48 + t * 2.2; together(t, x, 3.2 + t * 4.5, 0, 11, 5.6); run(milo, t, 11); milo.aL.el.rotation.x = -0.3; face(milo, 'shock'); togCam(x + 2 + t * 2.2); }, 'Too', 0);
S(33, (t, d) => { mood('day'); const x = 56; together(t, x, -3.4 + t * 0.5, 0, 1.6, 0); pell.lR.sh.rotation.x *= 0.5; pell.lL.sh.rotation.x *= 0.5; resetPose(milo); A(milo, x, LZ[1], EAST + 2.0, ROAD); LUNCHH.visible = true; face(milo, 'flat'); milo.lR.sh.rotation.x = -0.25 * Math.max(0, sin(t * 9)); togCam(x - 1.5); }, 'Then');
S(33, (t, d) => { mood('day'); const x = 62; A(pell, x, LZ[0], EAST + 0.5, ROAD); face(pell, 'shock'); spread(pell, 0.8); A(milo, x + 0.3, LZ[1], EAST - 0.9, ROAD); LUNCHH.visible = true; face(milo, 'wince'); milo.lR.sh.rotation.x = -0.9; milo.lR.el.rotation.x = 0.7; milo.air = Math.abs(sin(t * 8)) * 0.45; togCam(x - 1); }, 'He', 1);
// 34 But we got there. Then he turned around to go home. And I thought, who walks behind him?
S(34, (t, d) => { mood('day'); A(milo, 81.6, -12.5, 0.6, 0.2); LUNCHH.visible = true; face(milo, 'happy'); A(pell, 86.6, -12.5, -0.6, 0.2); face(pell, 'flat'); cam(mixv([84.6, 5.2, 0.5, 84, 4.4, -14, 56], [84.5, 5.0, -1.0, 84, 4.4, -14, 56], sm(t / d))); });
S(34, (t, d) => { mood('day'); shadowHalf = 44; const x = 72 - t * 2.0; A(pell, x, -1.4, WEST, ROAD); walkP(pell, t, 4.6, 0.36); cam(mixv([84, 6.5, -0.6, x - 8, 2.5, -1.4, 40], [84, 7.5, -0.4, x - 8, 2.5, -1.4, 38], sm(t / d))); }, 'Then');
S(34, (t, d) => { mood('day'); A(milo, 80, -1.4, WEST, ROAD); LUNCHH.visible = true; face(milo, t > d * 0.5 ? 'sad' : 'flat'); cu(milo, t, d, { dist: 6.8, yaw: 0.3, push: 1.0 }); }, 'And');
// 35 So I walked him back. Forty steps behind. Then twenty. Then none.
S(35, (t, d) => { mood('day'); const x = 78 - t * 8.5; A(milo, x, 1.6, WEST, ROAD); run(milo, t, 13); milo.aL.el.rotation.x = -0.3; LUNCHH.visible = true; face(milo, 'happy'); cam([x - 7.5, 4.6, 9.5, x - 1.6, 3.6, 1.6, 50]); });
const back = (t, gap, x0, mf = 'smile', pf = 'flat') => { const x = x0 - t * 2.2; A(pell, x, -2.6, WEST, ROAD); walkP(pell, t, 5.0, 0.4); face(pell, pf); A(milo, x + gap, 1.9, WEST, ROAD); walkP(milo, t + 0.3, 5.6, 0.42); LUNCHH.visible = true; face(milo, mf); cam([x - 9.5, 5.0, 2.6, x + 2.5, 3.7, -0.6, 46]); return x; };
S(35, (t, d) => { mood('day'); back(t, 16, 40); }, 'Forty');
S(35, (t, d) => { mood('day'); back(t, 7.5, 20); }, 'Then', 0);
S(35, (t, d) => { mood('dusk'); const k = ramp(t, 0.5, 0.5); const x = back(t, 0, -30, 'happy', k > 0.5 ? 'happy' : 'flat'); pell.neck.rotation.y = 0.45 * k; milo.neck.rotation.y = -0.45; cam(mixv([x - 14.5, 5.0, 0.2, x, 3.1, -0.35, 56], [x - 13.5, 4.8, 0.0, x, 3.1, -0.35, 56], sm(t / d))); }, 'Then', 1);
// 36 I missed the spelling test. I got detention.
const desk = (c, i) => { sitLow(c, DESKX[i], 0.0, 0, STOOL, 0, 0.2, 0.2); c.aR.sh.rotation.set(-1.25, 0, 0.03); c.aL.sh.rotation.set(-1.25, 0, -0.03); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.3; return c; };
const roomCam = (t, d) => cam(mixv([300.8, 5.6, 17.5, 300, 4.6, -1, 58], [300.6, 5.2, 16, 300, 4.6, -1, 58], sm(t / d)));
S(36, (t, d) => { mood('inside'); desk(milo, 0); face(milo, 'flat'); roomCam(t, d); });
S(36, (t, d) => { mood('inside'); desk(milo, 0); face(milo, 'flat'); cam(mixv([300.4, 8.6, 6.0, 300, 9.0, -6.5, 50], [300.3, 8.8, 4.0, 300, 9.2, -6.5, 48], eo(t / d))); }, 'I', 1);
// 37 But here's the thing about detention. You can't do that alone either.
S(37, (t, d) => { mood('inside'); desk(milo, 0); face(milo, t > 0.8 ? 'smile' : 'flat'); milo.neck.rotation.y = 0.5 * ramp(t, 0.8, 0.4); cu(milo, t, d, { dist: 7.2, yaw: 0.15, ty: -0.3 }); });
const both = (t, mf = 'happy', pf = 'happy') => { desk(milo, 0); face(milo, mf); milo.neck.rotation.y = 0.45; desk(pell, 1); face(pell, pf); pell.neck.rotation.y = -0.3; SAND.forEach((s, i) => put(s, DESKX[i], 1.92, DESKZ + 0.95, i ? -0.3 : 0.3)); };
S(37, (t, d) => { mood('inside'); both(t, 'happy', 'flat'); SAND.forEach(s => s.visible = false); roomCam(t + 2, d + 2); }, 'You');
// 38 I brought sandwiches.
S(38, (t, d) => { mood('inside'); both(t); cam(mixv([300.6, 4.6, 15.5, 300, 3.5, 0.6, 58], [300.4, 4.3, 13.8, 300, 3.4, 0.6, 56], sm(t / d))); });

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
const MILO_TALKS = new Set([]), TALKF = { 12: 'sadtalk', 26: 'sadtalk', 31: 'sadtalk', 38: 'softtalk' };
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
// thumbnail still (node thumb/shot.js): Milo on his own in the road, two pairs staring from behind
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); }); propsReset(); capEl.style.display = 'none'; mood('day'); shadowHalf = 40;
  A(milo, -13, -1.4, EAST + 0.12, ROAD); face(milo, 'shock'); milo.neck.rotation.y = -0.25; milo.aR.sh.rotation.set(0, 0, 0.3); milo.aL.sh.rotation.set(0, 0, -0.3);
  [[dash, -22.5, -4.4], [mail, -22.5, 1.9], [k1, -30, -4.4], [k2, -30, 1.9]].forEach(([c, x, z]) => { A(c, x, z, EAST, ROAD); face(c, 'shock'); c.neck.rotation.y = z < 0 ? -0.2 : 0.2; }); zara.neck.rotation.y = 0;
  cast.forEach(c => ground(c)); cam([-2.6, 6.4, -1.0, -14, 4.3, -1.4, 50]); renderer.render(scene, camera); return 'ok'; };
window.renderAt(0);
window.__ready = true;
