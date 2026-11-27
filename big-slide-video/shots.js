// ====================== THE BIG SLIDE: shots cut on the narration's word timings ======================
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
const pell = t1;
FACEMAP.mail = (k) => k === 'stachetalk' ? k : (k === 'shock' || k === 'sad') ? 'stachesad' : 'stache';
FACEMAP.gran = (k) => k === 'sleep' ? 'grannysleep' : (k === 'shock' || k === 'sad') ? 'grannyshock' : 'granny';
function md(name, flash = 0) { mood(name, flash); }
const night = () => { md('night'); NIGHTL[0].position.set(SBX - 3, 6, 47); NIGHTL[1].position.set(SBX + 4, 7, 44); NIGHTL.forEach(l => l.intensity = 26); };
// poses
function crouch(c, k = 1, lean = 0.3) { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.0 * k; l.el.rotation.x = 1.6 * k; } c.body.rotation.x = lean * k; c.neck.rotation.x = -lean * k * 0.9; c.aR.sh.rotation.set(-0.4 * k, 0, 0.05); c.aL.sh.rotation.set(-0.4 * k, 0, -0.05); }
function sits(c, x, z, ry, y, knee = 1.5) { A(c, x, z, ry, y); sitP(c, knee); c.lR.sh.rotation.x = c.lL.sh.rotation.x = c === zara ? -1.32 : -1.42; if (c === zara) c.body.rotation.x = -0.3; return c; }
function runs(c, x, z, ry, y, t, f = 'happy', fr = 11) { A(c, x, z, ry, y); runP(c, t, fr); if (c === zara) { walkP(c, t, fr, 0.8); c.aR.el.rotation.x = c.aL.el.rotation.x = -1.3; c.body.rotation.x = 0.14; c.air = Math.abs(sin(t * fr)) * 0.35; } face(c, f); return c; }
// climbing the ladder: hands reach up in turn, knees lift in turn; (x, y, z) = body centre, facing the ladder (+z)
function climbP(c, t, f = 2.4) { const s = sin(t * f * PI); c.aR.sh.rotation.set(-2.62 - 0.22 * s, 0, 0.12); c.aL.sh.rotation.set(-2.62 + 0.22 * s, 0, -0.12); c.aR.el.rotation.set(-0.25 + 0.2 * s, 0, 0); c.aL.el.rotation.set(-0.25 - 0.2 * s, 0, 0);
  c.lR.sh.rotation.x = -0.5 - 0.35 * Math.max(0, s); c.lR.el.rotation.x = 0.6 + 0.4 * Math.max(0, s); c.lL.sh.rotation.x = -0.5 - 0.35 * Math.max(0, -s); c.lL.el.rotation.x = 0.6 + 0.4 * Math.max(0, -s); c.neck.rotation.x = -0.25; }
const CLZ = LADZ - 1.4;                                             // the climber's body centre plane
function climber(c, y, t, f = 'cool') { Fl(c, TWX, y, CLZ, 0, 0, 0); climbP(c, t); face(c, f); return c; }
// standing at the bottom of the tower, looking up
function looks(c, x, z, ry = 0, up = 0.6, f = 'smile') { A(c, x, z, ry, 0); lookUp(c, up); face(c, f); return c; }
// in the sandbox, facing the mouth of the slide
function waits(c, x, z, f = 'smile', ry = 0) { A(c, x, z, ry, SANDY); face(c, f); return c; }
const cuK = (c, t, d, o = {}) => cu(c, t, d, { dist: 7.4, ...o });
// sliding pose: sitting, legs out, arms up
function slideP(c, k = 1) { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.45; l.el.rotation.x = 0.1; } armsUpP(c, k); }
// Grandma in her lawn chair, knitting
const CHX = -3.4, CHZ = 48.6, CHRY = PI - 0.8;
function granChair(t, f = 'smile', knit = 1) { put(CHAIR, CHX, 0, CHZ, CHRY); A(gran, CHX, CHZ, CHRY, 0); sitP(gran, 1.5); gran.root.position.y -= 0; gran.aR.sh.rotation.set(-0.55, 0, 0.12); gran.aL.sh.rotation.set(-0.55, 0, -0.12);
  gran.aR.el.rotation.x = -0.75 + sin(t * 10) * 0.1 * knit; gran.aL.el.rotation.x = -0.75 - sin(t * 10) * 0.1 * knit; face(gran, f); gran.neck.rotation.x = 0.2 * knit; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
// the climb: where Dash is on the ladder in each shot
const dashUp = (y0, v, t) => y0 + v * t;
// the night crowd, flashlights pointed at the mouth
function crowd(t, f = 'flat', torches = true, at0 = null) { const P = [[mom, 5.0, 50.2, 0.1], [mail, 9.6, 50.2, -0.15], [pell, 3.0, 46.6, 0.15], [k1, 11.4, 46.6, -0.3], [t2, 4.6, 43.9, 0.15], [painter, 7.2, 46.6, -0.05], [k2, SBX + 4.0, 41.0, -0.2]];
  P.forEach(([c, x, z, ry], i) => { A(c, x, z, ry, c === k2 ? 0 : SANDY); face(c, f); if (at0) { let a = Math.atan2(at0[0] - x, at0[1] - z) - ry; a = Math.atan2(Math.sin(a), Math.cos(a)); c.neck.rotation.y = clamp(a, -0.75, 0.75) * (c === k2 ? 0.6 : 1); } if (torches) { torch(c, i); c.aR.sh.rotation.set((c === t2 || c === k2 ? -0.75 : -1.35) - 0.08 * sin(t * 1.3 + i), 0, 0.05); c.aR.el.rotation.set(-0.1, 0, 0); } }); }
// the kids in the sandbox at night
const kidsStand = (f = 'sad') => { A(milo, -1.0, 49.8, 0.3, 0); face(milo, f); A(zara, SBX + 8.2, 48.4, -0.8, 0); face(zara, f); A(mochi, -1.6, 46.2, 0.3, 0); face(mochi, f); };
const kidsNight = (f = 'sad') => { sits(milo, SBX - 4.4, 44.4, 0.5, SANDY); face(milo, f); sits(zara, SBX - 0.4, 51.0 - 0.0, PI, SANDY + 0.0); face(zara, f); };

// 0 In this town, nobody has ever gone down the big slide.
S(0, (t, d) => { md('day'); shadowHalf = 60; push([12, 3.2, -7, 3, 34, 64, 54], [11, 3.6, -3, 3, 36, 64, 54], t, d); });
S(0, (t, d) => { md('day'); shadowHalf = 40; push([12.6, 1.6, 50.4, 0.5, 40, 63, 62], [12.0, 1.8, 51.0, 0.5, 46, 63, 62], t, d, eo); }, 'slide');
// 1 It stands in the middle of the park. The ladder goes up past the treetops, and right into the clouds.
S(1, (t, d) => { md('day'); shadowHalf = 60; swing(t); push([46, 34, 12, 4, 10, 58, 50], [42, 32, 14, 4, 10, 58, 50], t, d); });
S(1, (t, d) => { md('day'); shadowHalf = 40; push([2.6, 3.0, 54.5, 0, 6, LADZ, 52], [2.4, 3.4, 54.8, 0, 26, LADZ, 52], t, d); }, 'ladder');
S(1, (t, d) => { md('day'); shadowHalf = 50; push([26, 26, 30, 0, 64, 64, 56], [25, 28, 31, 0, 68, 64, 56], t, d); }, 'clouds');
// 101 From the bottom, you can't even see the top.
S(101, (t, d) => { md('day'); shadowHalf = 30; looks(milo, -0.2, 55.4, 0, 0.75); looks(zara, -3.4, 53.2, 0.2, 0.7, 'happy'); looks(mochi, 3.0, 53.6, -0.2, 0.8, 'happy'); push([0.2, 13.2, 60.6, -0.4, 3.6, 52.6, 52], [0.2, 12.4, 60.6, -0.4, 3.6, 52.6, 50], t, d); });
// 2 Nobody knows how long it is. There's a rope across the bottom of the ladder, and a sign.
S(2, (t, d) => { md('day'); shadowHalf = 60; push([30, 46, 30, 0, 44, 64, 56], [30, 22, 30, 0, 20, 64, 56], t, d); });
S(2, (t, d) => { md('day'); shadowHalf = 24; push([2.6, 2.8, 53.6, 0, 1.9, ROPEZ, 42], [2.2, 2.6, 54.4, 0, 1.9, ROPEZ, 42], t, d); }, 'rope');
S(2, (t, d) => { md('day'); shadowHalf = 24; push([-4.4, 5.0, 46.4, -5.2, 4.9, ROPEZ, 36], [-4.6, 4.95, 47.6, -5.2, 4.9, ROPEZ, 36], t, d); }, 'sign');
// 3 No sliding. We mean it.   (the sign stays on screen)
// 4 Mister Pell climbed halfway up once, when he was a boy.
S(4, (t, d) => { md('day'); shadowHalf = 26; looks(pell, -3.4, 55.6, 0.45, 0.65, 'flat'); push([-1.7, 3.4, 60.4, -3.6, 4.8, 55.4, 46], [-1.7, 3.5, 60.0, -3.6, 4.8, 55.4, 44], t, d); });
S(4, (t, d) => { md('past'); shadowHalf = 30; climber(yp, 46, 0, 'shock'); yp.aR.sh.rotation.x = -2.6; yp.aL.sh.rotation.x = -2.6; yp.neck.rotation.set(-0.05, sin(t * 2.2) * 0.15, 0); push([-9.6, 51.5, 51.0, 0, 44.5, CLZ, 50], [-9.2, 51.8, 51.6, 0, 44.5, CLZ, 50], t, d); }, 'boy');
// 5 There was wind up there, son. Wind. Inside a slide.
S(5, (t, d) => { md('day'); shadowHalf = 24; looks(pell, 3.6, 55.2, PI - 0.3, 0, 'flat'); cuK(pell, t, d, { dist: 7.0, yaw: 0.1 }); });
S(5, (t, d) => { md('day'); shadowHalf = 24; push([SBX + 0.6, 2.7, 45.5, SBX, 2.6, SMOUTH.z, 40], [SBX + 0.4, 2.65, 47.5, SBX, 2.6, SMOUTH.z, 40], t, d, eo); }, 'Inside');
// 6 Zara thinks it comes out on the other side of the world.
S(6, (t, d) => { md('day'); shadowHalf = 24; A(zara, SBX, 50.4, 0, SANDY); zara.body.rotation.x = 0.28; zara.neck.rotation.x = 0.1; face(zara, 'smile'); push([SBX - 7.2, 4.4, 53.6, SBX, 3.2, 51.0, 44], [SBX - 6.8, 4.3, 53.4, SBX, 3.2, 51.0, 44], t, d); });
// 7 You'd land in Australia. Upside down.
S(7, (t, d) => { md('day'); shadowHalf = 24; A(zara, SBX - 0.6, 50.0, PI - 0.2, SANDY); face(zara, 'happy'); spread(zara, 0.4 + 0.3 * ramp(t, 0.2)); cuK(zara, t, d, { yaw: 0.2 }); });
S(7, (t, d) => { md('day'); shadowHalf = 24; A(zara, SBX - 0.6, 50.0, PI - 0.2, SANDY); face(zara, 'happy'); zara.neck.rotation.z = 0.2 * ramp(t, 0.05, 0.4); zara.body.rotation.z = 0.16 * ramp(t, 0.05, 0.4); cuK(zara, t, d, { yaw: 0.2, push: 0.4 }); }, 'Upside');
// 8 My little sister Mochi thinks it comes out at the beach.
S(8, (t, d) => { md('day'); shadowHalf = 24; sits(mochi, SBX + 3.0, 46.0, PI - 0.4, SANDY + 0.0); mochi.air = 0.18; face(mochi, 'happy'); mochi.aR.sh.rotation.set(-0.9, 0, 0.2); mochi.aR.el.rotation.x = -0.4 + sin(t * 8) * 0.15; cu(mochi, t, d, { dist: 11, yaw: 0.1, ty: -1.4, up: 2.6, fov: 42, push: 0.6 }); });
// 9 Next to the ice cream truck!
S(9, (t, d) => { md('day'); shadowHalf = 24; sits(mochi, SBX + 3.0, 46.0, PI - 0.4, SANDY); mochi.air = 0.18; face(mochi, 'happy'); armsUpP(mochi, ramp(t, 0.1, 0.3), sin(t * 9) * 0.15); cuK(mochi, t, d, { dist: 7.4, ty: -0.6, up: 0.4 }); });
// 10 Dash said nobody went down because everybody was a chicken. So Zara said the one thing you never, ever say to Dash.
const dashRope = (f = 'cool') => { A(dash, 0.4, 56.2, PI - 0.15, 0); face(dash, f); return dash; };
S(10, (t, d) => { md('day'); shadowHalf = 24; dashRope(); spread(dash, 0.35); cuK(dash, t, d, { dist: 7.6 }); });
S(10, (t, d) => { md('day'); shadowHalf = 24; dashRope(); const f = Math.abs(sin(t * 9)); dash.aR.sh.rotation.set(0, 0, 0.35 + 0.75 * f); dash.aL.sh.rotation.set(0, 0, -0.35 - 0.75 * f); dash.neck.rotation.x = sin(t * 9) * 0.15; dash.body.rotation.x = 0.1;
  A(zara, -4.2, 52.8, 0.8, 0); face(zara, 'flat'); push([-0.6, 4.8, 41.6, -1.2, 3.6, 54.8, 46], [-0.6, 4.7, 42.4, -1.2, 3.6, 54.8, 46], t, d); }, 'chicken');
S(10, (t, d) => { md('day'); shadowHalf = 24; A(zara, -4.2, 52.8, 0.8, 0); face(zara, 'flat'); zara.neck.rotation.x = 0.08; cuK(zara, t, d, { dist: 7.2, yaw: -0.3, push: 1.4 }); }, 'So');
S(10, (t, d) => { md('day'); shadowHalf = 24; A(milo, 2.6, 53.4, -0.6, 0); face(milo, 'shock'); milo.neck.rotation.y = sin(t * 6) * 0.25; cuK(milo, t, d, { dist: 7.0, yaw: 0.2 }); }, 'never');
// 11 Prove it. I dare you.
S(11, (t, d) => { md('day'); shadowHalf = 24; A(zara, -4.2, 52.8, 0.8, 0); face(zara, 'smile'); pointP(zara, -1.45); cuK(zara, t, d, { dist: 7.4, yaw: -0.35, push: 0.5 }); });
S(11, (t, d) => { md('day'); shadowHalf = 24; dashRope('cool'); dash.neck.rotation.x = 0.06; cuK(dash, t, d, { dist: 8.4, push: 3.2, fov: 34 }); }, 'dare');
// 12 Dash stepped over the rope, and started to climb.
S(12, (t, d) => { md('day'); shadowHalf = 24; const z = 56.6 + Math.min(1, t / 0.9) * 3.7, hop = pulse(t, 0.15, 1.1); A(dash, 0.2, z, 0, 0); face(dash, 'cool');
  if (hop > 0) { dash.air = hop * 2.9; for (const l of [dash.lR, dash.lL]) { l.sh.rotation.x = -0.9 * hop; l.el.rotation.x = 1.3 * hop; } dash.aR.sh.rotation.set(0.3 * hop, 0, 0.12); dash.aL.sh.rotation.set(0.3 * hop, 0, -0.12); } else if (t < 0.15) walkP(dash, t, 6, 0.4);
  push([-8.6, 3.4, 53.2, 0.4, 2.6, 58.4, 48], [-8.2, 3.4, 53.6, 0.4, 2.6, 58.4, 48], t, d); });
S(12, (t, d) => { md('day'); shadowHalf = 28; climber(dash, dashUp(3.3, 0.9, t), t); push([3.6, 2.6, 47.2, 0, 5.6, LADZ, 46], [3.5, 2.8, 47.8, 0, 6.8, LADZ, 46], t, d); }, 'climb');
// 13 Past the swings. Past the treetops. Past a very surprised bird. Until he was just a dot. And then, not even a dot.
S(13, (t, d) => { md('day'); shadowHalf = 40; swing(t); climber(dash, dashUp(7.5, 1.0, t), t); push([-22.5, 2.0, 41.5, -1, 9.5, LADZ, 50], [-22, 2.2, 42.2, -1, 10, LADZ, 50], t, d); });
S(13, (t, d) => { md('day'); shadowHalf = 40; climber(dash, dashUp(14.5, 1.0, t), t); push([-16.5, 13.2, 32.6, -0.4, 15.6, LADZ, 42], [-16.0, 13.6, 33.2, -0.4, 16.0, LADZ, 42], t, d); }, 'Past', 1);
S(13, (t, d) => { md('day'); shadowHalf = 26; const y = dashUp(29.2, 0.9, t); climber(dash, y, t); bird(t, 0); push([-9.6, 29.2, 56.4, -2.2, 31.4, 61.4, 42], [-9.2, 29.4, 56.8, -2.2, 31.4, 61.4, 42], t, d); }, 'Past', 2);
S(13, (t, d) => { md('day'); shadowHalf = 40; climber(dash, dashUp(39, 5.6, t), t); still([0.0, 1.5, 59.4, 0.0, 45, CLZ, 50]); }, 'dot');
// 14 See you at the bottom!
S(14, (t, d) => { md('day'); shadowHalf = 30; looks(milo, -0.2, 55.4, 0, 0.75, 'shock'); looks(zara, -3.4, 53.2, 0.2, 0.7, 'smile'); looks(mochi, 3.0, 53.6, -0.2, 0.8, 'happy'); mochi.aR.sh.rotation.set(-2.6, 0, 0.3 + sin(t * 9) * 0.25);
  push([0.2, 13.4, 60.6, -0.4, 3.6, 53.6, 56], [0.2, 12.8, 60.6, -0.4, 3.6, 53.6, 54], t, d); });
// 15 Then we heard it. Whoosh. Somewhere above the clouds, Dash was sliding.
S(15, (t, d) => { md('day'); shadowHalf = 30; const sh = (t > 0.6 ? 0.05 : 0) * sin(t * 60); TUBE.position.set(sh, 0, 0); const wk = ramp(t, WT(15, 'Whoosh') - LN[15].start, 0.25); looks(milo, -0.2, 55.4, 0, 0.75 - 0.35 * wk, 'shock'); looks(zara, -3.4, 53.2, 0.2, 0.6 - 0.3 * wk, 'shock'); looks(mochi, 3.0, 53.6, -0.2, 0.8 - 0.35 * wk, 'shock');
  for (const c of [milo, mochi]) c.neck.rotation.y = -0.45 * wk; zara.neck.rotation.y = -0.3 * wk; push([0.2, 13.2, 60.6, -0.4, 3.6, 53.6, 56], [0.2, 12.8, 60.6, -0.4, 3.6, 53.6, 54], t, d); });
S(15, (t, d) => { md('day'); shadowHalf = 60; TUBE.position.set(0.05 * sin(t * 50), 0, 0); push([26, 56, 36, 0, 64, 64, 54], [25, 58, 37, 0, 66, 64, 54], t, d); }, 'Somewhere');
// 115 The whoosh went on, and on, and on. Then it went quiet.
S(115, (t, d) => { md('day'); shadowHalf = 60; const k = Math.min(1, t / (d - 1.4)); TUBE.position.set(0.04 * sin(t * 50) * (1 - k * 0.6), 0, 0); push([22, 60, 42, 0, 60, 64, 52], [22, 12, 42, 0, 10, 64, 52], t, d - 1.2); }, 'whoosh');
S(115, (t, d) => { md('day'); shadowHalf = 30; looks(milo, -0.2, 55.4, 0, 0.4, 'flat'); looks(zara, -3.4, 53.2, 0.2, 0.35, 'flat'); looks(mochi, 3.0, 53.6, -0.2, 0.4, 'flat'); for (const c of [milo, mochi]) c.neck.rotation.y = -0.45; zara.neck.rotation.y = -0.18; still([0.0, 10.6, 60.6, -0.4, 3.8, 53.2, 40]); }, 'Then');
// 16 We ran to the end of the slide, and waited for him to shoot out.
S(16, (t, d) => { md('day'); shadowHalf = 34; const k = Math.min(1, t / (d * 0.9)); for (const [c, x0, z0, x1, z1, ph] of [[milo, -0.4, 56.2, -1.2, 49.6, 0], [zara, -4.0, 53.0, -3.8, 46.4, 0.4], [mochi, 4.3, 56.8, 3.8, 53.8, 0.8]]) {
    const x = lerp(x0, x1, k), z = lerp(z0, z1, k); runs(c, x, z, Math.atan2(x1 - x0, z1 - z0), 0, t + ph, 'happy'); }
  cam([-13, 14, 38, 1.5, 2, 51, 50]); }, 'ran');
const kidsWait = (f = 'happy') => { A(milo, SBX, 48.8, 0, SANDY); crouch(milo, 0.45, 0.2); face(milo, f); A(zara, SBX - 2.6, 47.4, 0.2, SANDY); crouch(zara, 0.35, 0.2); face(zara, f); A(mochi, SBX + 2.6, 47.6, -0.2, SANDY); crouch(mochi, 0.5, 0.25); face(mochi, f); };
S(16, (t, d) => { md('day'); shadowHalf = 26; kidsWait('happy'); push([SBX - 7.6, 4.0, 55.2, SBX - 0.4, 2.8, 48.6, 46], [SBX - 7.2, 3.9, 55.0, SBX - 0.4, 2.8, 48.6, 46], t, d); }, 'waited');
// 17 He didn't.
S(17, (t, d) => { md('day'); shadowHalf = 26; kidsWait('flat'); still([SBX, 2.9, 56.6, SBX, 3.4, 46, 62]); });
// 18 We waited all afternoon. Mochi pressed her ear to the slide.
S(18, (t, d) => { md('after'); shadowHalf = 30; sits(milo, SBX - 2.8, 42.9, PI, 0); face(milo, 'flat'); milo.aR.sh.rotation.set(-0.7, 0, 0.2); milo.aL.sh.rotation.set(-0.7, 0, -0.2); sits(zara, SBX + 2.8, 42.9, PI, 0); face(zara, 'flat'); zara.neck.rotation.z = 0.12;
  A(mochi, SBX + 0.2, 48.2, PI, SANDY); face(mochi, 'cat'); mochi.neck.rotation.z = sin(t * 1.5) * 0.15; push([SBX - 0.6, 5.4, 29.0, SBX, 2.8, 45, 46], [SBX - 0.5, 5.2, 30.0, SBX, 2.8, 45, 46], t, d); });
// Mochi listening at the mouth: crouched beside it on the lip side, her ear to the rim
const EARP = SCURVE.getPointAt(0), EAR = (() => { const L = SCURVE.getLength(); for (let s = 20; s < 60; s += 0.05) { const p = SCURVE.getPointAt(s / L); if (p.y > 7.85 && p.z > TWZ) return p; } return EARP; })();
const mochiEar = (f = 'cat') => { A(mochi, EAR.x + 0.55, EAR.z, 0, 0); mochi.neck.rotation.z = -0.6; mochi.body.rotation.z = -0.05; face(mochi, f); mochi.aL.sh.rotation.set(0, 0, -0.5); return mochi; };
S(18, (t, d) => { md('after'); shadowHalf = 24; mochiEar('cat'); push([EAR.x + 1.4, 4.2, EAR.z + 11.5, EAR.x + 0.4, 5.2, EAR.z, 46], [EAR.x + 1.3, 4.3, EAR.z + 10.6, EAR.x + 0.4, 5.2, EAR.z, 46], t, d); }, 'Mochi');
// 19 I can hear him! He's still going.
S(19, (t, d) => { md('after'); shadowHalf = 24; mochiEar(t < 0.5 ? 'cat' : 'happy'); cu(mochi, t, d, { dist: 7.4, yaw: 0.2, ty: 0.0, up: -0.4, push: 0.5 }); });
// 20 Then it got dark. And Dash still wasn't out.
S(20, (t, d) => { night(); shadowHalf = 60; push([40, 30, 16, 4, 14, 58, 50], [38, 28, 18, 4, 14, 58, 50], t, d); });
S(20, (t, d) => { night(); shadowHalf = 26; kidsWait('sad'); TUBEL.position.set(SBX, 2.6, 55.4); TUBEL.intensity = 4; push([SBX, 2.9, 56.8, SBX, 3.4, 46, 62], [SBX, 2.9, 56.4, SBX, 3.4, 46, 62], t, d); }, 'Dash');
// 21 Mom came with flashlights. Then the mailman came, and Mister Pell, and the whole street.
S(21, (t, d) => { night(); shadowHalf = 30; const z = 26 + t * 3.2; A(mom, SBX - 0.2, z, 0, 0.1); walkP(mom, t, 5, 0.4); torch(mom, 0); mom.aR.sh.rotation.set(-1.2, 0, 0.05); face(mom, 'sad'); torch(mom, 1, 'aL', false); mom.aL.sh.rotation.set(-0.3, 0, -0.1);
  cam([SBX + 6, 4.2, z + 13, SBX - 0.2, 3.6, z, 44]); });
S(21, (t, d) => { night(); shadowHalf = 30; const z = 30 + t * 3.0; A(mail, SBX + 1.2, z, 0, 0.1); walkP(mail, t, 5, 0.35); torch(mail, 2); mail.aR.sh.rotation.set(-1.25, 0, 0.05); face(mail, 'flat');
  A(pell, SBX - 2.4, z - 3.4, 0.05, 0.1); walkP(pell, t + 0.4, 5, 0.35); torch(pell, 3); pell.aR.sh.rotation.set(-1.25, 0, 0.05); face(pell, 'flat'); cam([SBX - 6.5, 4.6, z + 11, SBX, 3.6, z - 1.2, 46]); }, 'mailman');
S(21, (t, d) => { night(); shadowHalf = 34; crowd(t); kidsStand(); push([SBX - 20, 20, 32, SBX, 1.6, 48.5, 46], [SBX - 19, 19, 33, SBX, 1.6, 48.5, 46], t, d); }, 'whole');
// 121 I brought sandwiches. He'll be starving.
S(121, (t, d) => { night(); shadowHalf = 24; A(mail, SBX + 2.6, 48.6, PI - 0.2, SANDY); face(mail, 'flat'); SANDW.visible = true; mail.aL.sh.rotation.set(-1.25, 0, -0.06); mail.aL.el.rotation.set(-0.2, 0, 0); torch(mail, 2, 'aR', false); cuK(mail, t, d, { dist: 9.4, ty: -1.5, up: 0.4 }); });
// 22 Dash? Sweetheart? Can you hear us?
const momMouth = () => { A(mom, SBX - 0.3, 50.0, 0, SANDY); crouch(mom, 0.3, 0.3); torch(mom, 0); mom.aR.sh.rotation.set(-1.35, 0, 0.05); mom.aR.el.rotation.set(-0.05, 0, 0); face(mom, 'sad'); return mom; };
S(22, (t, d) => { night(); shadowHalf = 24; TUBEL.position.set(SBX, 2.6, 57); TUBEL.intensity = 8; momMouth(); push([SBX - 5.8, 4.8, 55.0, SBX - 0.3, 4.2, 50.4, 42], [SBX - 5.4, 4.7, 54.6, SBX - 0.3, 4.2, 50.4, 42], t, d); });
// 23 We shone every flashlight up the slide. It just went up, and up, and around a corner.
S(23, (t, d) => { night(); shadowHalf = 34; crowd(t, 'flat'); TUBEL.position.set(SBX, 2.6, 56.5); TUBEL.intensity = 18; push([SBX - 10, 11, 56.4, SBX + 0.6, 2.4, 47.4, 50], [SBX - 9.6, 10.6, 56.0, SBX + 0.6, 2.4, 47.4, 50], t, d); });
S(23, (t, d) => { night(); TUBEL.position.set(SBX, 2.8, 55.2); TUBEL.intensity = 30; push([SBX, 2.7, 53.4, SBX, 3.6, 62, 62], [SBX, 2.8, 56.0, SBX + 0.2, 4.0, 64, 62], t, d); }, 'It');
// 24 Only Grandma wasn't worried. She brought a lawn chair, and her knitting.
S(24, (t, d) => { night(); shadowHalf = 30; crowd(t, 'flat'); granChair(t); push([CHX - 2.0, 5.2, CHZ - 11.2, CHX + 2.4, 2.8, CHZ + 0.4, 46], [CHX - 1.8, 5.0, CHZ - 10.4, CHX + 2.4, 2.8, CHZ + 0.4, 46], t, d); });
S(24, (t, d) => { night(); shadowHalf = 24; granChair(t); cu(gran, t, d, { dist: 7.4, yaw: -0.25, ty: -1.4, up: 1.6, fov: 40, push: 0.5 }); }, 'knitting');
// 25 He'll be out by breakfast, dear.
S(25, (t, d) => { night(); shadowHalf = 24; granChair(t, 'smile', 0.4); cu(gran, t, d, { dist: 7.6, yaw: 0.2, ty: -0.4, push: 0.5 }); });
// 26 Nobody believed her. Nobody slept, either. Well, except Grandma.
S(26, (t, d) => { night(); shadowHalf = 30; crowd(t, 'flat', true, [CHX, CHZ]); granChair(t, 'smile'); push([CHX - 7.6, 5.6, CHZ - 1.6, SBX + 1, 3.6, 46.4, 46], [CHX - 7.2, 5.5, CHZ - 1.5, SBX + 1, 3.6, 46.4, 46], t, d); });
S(26, (t, d) => { night(); shadowHalf = 30; crowd(t, 'sad'); push([SBX + 12, 9.6, 56.4, SBX - 0.4, 2.4, 45.6, 46], [SBX + 11.6, 9.2, 56.0, SBX - 0.4, 2.4, 45.6, 46], t, d); }, 'slept');
S(26, (t, d) => { night(); shadowHalf = 24; granChair(t, 'sleep', 0); gran.neck.rotation.set(0.32, 0, 0.18 + sin(t * 1.4) * 0.04); cu(gran, t, d, { dist: 7.2, yaw: 0.25, ty: -0.6, push: 0.4 }); }, 'except');
// 27 Mochi fell asleep on my shoulder. Zara sat by the slide all night.
const legsOut = (c, x, z, ry) => { A(c, x, z, ry, 0); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = c === zara ? -1.3 : -1.42; l.el.rotation.x = 0.05; } c.air = 0.06; if (c === zara) c.body.rotation.x = -0.3; return c; };
const SHX = 0.4, SHZ = 36.4;
const shoulder = () => { legsOut(milo, SHX, SHZ, PI); face(milo, 'sad'); milo.aR.sh.rotation.set(-0.5, 0, 0.1); legsOut(mochi, SHX + 3.3, SHZ + 1.3, PI); face(mochi, 'sleep'); mochi.body.rotation.z = -0.3; mochi.neck.rotation.z = -0.35; };
S(27, (t, d) => { night(); shadowHalf = 24; shoulder(); mochi.body.position.y += sin(t * 2) * 0.02; push([SHX + 5.6, 3.6, SHZ - 8.6, SHX + 1.2, 2.6, SHZ + 0.4, 40], [SHX + 5.2, 3.5, SHZ - 8.0, SHX + 1.2, 2.6, SHZ + 0.4, 40], t, d); });
const ZMX = SBX - 4.4, ZMZ = 55.0;
const zaraMouth = () => { A(zara, ZMX, ZMZ, PI - 0.25, 0); for (const l of [zara.lR, zara.lL]) { l.sh.rotation.x = -1.3; l.el.rotation.x = 0.05; } zara.air = 0.06; zara.body.rotation.x = -0.3; face(zara, 'sad'); zara.aR.sh.rotation.set(-0.6, 0, 0.1); zara.aL.sh.rotation.set(-0.6, 0, -0.1); torch(zara, 6, 'aR', true); zara.neck.rotation.x = 0.15; };
S(27, (t, d) => { night(); shadowHalf = 24; zaraMouth(); TUBEL.position.set(SBX, 2.6, 55); TUBEL.intensity = 6; push([ZMX - 1.6, 4.4, ZMZ - 11, ZMX + 1.8, 2.4, ZMZ, 40], [ZMX - 1.4, 4.3, ZMZ - 10.2, ZMX + 1.8, 2.4, ZMZ, 40], t, d); }, 'Zara');
// 28 I shouldn't have said dare.
S(28, (t, d) => { night(); shadowHalf = 24; zaraMouth(); TUBEL.position.set(SBX, 2.6, 55); TUBEL.intensity = 6; cu(zara, t, d, { dist: 7.0, yaw: -0.1, ty: -0.6, up: 0.4, push: 0.6 }); });
// 29 Then, at seven in the morning, the slide started to rumble.
S(29, (t, d) => { md('dawn'); shadowHalf = 40; push([30, 14, 30, 4, 18, 62, 50], [29, 15, 31, 4, 20, 62, 50], t, d); });
const dawnCrowd = (f = 'sleep') => { shoulder(); face(milo, f === 'sleep' ? 'sad' : f); if (f !== 'sleep') { face(mochi, 'shock'); mochi.body.rotation.z = 0; mochi.neck.rotation.z = 0; } granChair(0, f === 'sleep' ? 'sleep' : 'shock', 0); zaraMouth(); face(zara, f === 'sleep' ? 'sad' : 'shock'); };
S(29, (t, d) => { md('dawn'); shadowHalf = 30; const sh = sin(t * 55) * 0.06 * ramp(t, 0.1); TUBE.position.set(sh, 0, 0); dawnCrowd(t < 0.3 ? 'sleep' : 'shock'); push([3.0, 25, 29.5, 1.2, 0, 46.6, 56], [3.0, 24, 30.5, 1.2, 0, 46.6, 56], t, d); }, 'rumble');
// 30 Something was coming. Fast.
S(30, (t, d) => { md('dawn'); TUBE.position.set(sin(t * 60) * 0.05, 0, 0); TUBEL.position.set(SBX, 2.8, 55.6); TUBEL.intensity = 14; push([SBX, 2.8, 54.6, SBX, 3.8, 64, 62], [SBX, 2.8, 56.2, SBX, 3.8, 64, 62], t, d); });
const momLooks = (f = 'shock') => { A(mom, SBX - 0.3, 49.2, 0, SANDY); crouch(mom, 0.25, 0.25); face(mom, f); return mom; };
S(30, (t, d) => { md('dawn'); shadowHalf = 24; TUBE.position.set(sin(t * 60) * 0.06, 0, 0); momLooks('shock'); waits(milo, SBX - 3.6, 47.4, 'shock', 0.3); waits(zara, SBX + 3.4, 47.8, 'shock', -0.3); push([SBX - 6.6, 4.4, 54.8, SBX - 0.6, 3.4, 48.6, 48], [SBX - 6.3, 4.3, 54.5, SBX - 0.6, 3.4, 48.6, 48], t, d); }, 'Fast');
// 31 Dash shot out of the bottom, sailed right over Mom's head, and landed in the sandbox.
const T31a = () => WT(31, 'shot'), T31c = () => WT(31, 'landed');
// Dash's flight: from the mouth, over Mom, into the sand at z = 44.6
function flight(tAbs) { const k = clamp((tAbs - T31a() + 0.1) / (T31c() + 0.15 - T31a())); const z = lerp(SMOUTH.z - 0.6, 45.6, k), y = lerp(SMOUTH.y, SANDY + 1.35, k) + Math.pow(sin(k * PI), 0.7) * 8.6; return { k, z, y }; }
function flyDash(tAbs) { const { k, z, y } = flight(tAbs); Fl(dash, SBX, y, z, -0.25 * sin(k * PI), PI, 0); slideP(dash, 0.8); face(dash, 'cool'); return k; }
S(31, (t, d) => { md('dawn'); shadowHalf = 24; momLooks('shock'); waits(milo, SBX - 3.6, 47.4, 'shock', 0.3); waits(zara, SBX + 3.4, 47.8, 'shock', -0.3); flyDash(_T); still([SBX - 12.5, 5.0, 50.6, SBX, 6.6, 51.0, 62]); }, 'shot');
S(31, (t, d) => { md('dawn'); shadowHalf = 24; A(mom, SBX - 0.3, 49.2, 0, SANDY); const duck = ramp(t, 0.1, 0.35); crouch(mom, 0.25 + 0.35 * duck, 0.1 + 0.25 * duck); mom.aR.sh.rotation.set(-2.3 * duck, 0, 0.4); mom.aL.sh.rotation.set(-2.3 * duck, 0, -0.4); mom.aR.el.rotation.x = mom.aL.el.rotation.x = -0.6 * duck; face(mom, 'shock'); flyDash(_T); still([SBX - 9.4, 2.4, 46.4, SBX, 6.4, 49.6, 60]); }, 'sailed');
S(31, (t, d) => { md('dawn'); shadowHalf = 24; const k = flyDash(_T); if (k >= 1) { A(dash, SBX, 45.6, PI, SANDY); slideP(dash, 0.5); dash.air = 0.32; face(dash, 'cool'); } spray(_T - T31c() - 0.12, SBX, 45.6); A(mom, SBX - 0.3, 49.2, PI, SANDY); face(mom, 'shock');
  push([SBX + 6.6, 4.2, 38.6, SBX, 1.8, 45.4, 44], [SBX + 6.2, 4.0, 39.2, SBX, 1.8, 45.4, 44], t, d); }, 'landed');
// 131 Mom grabbed him, and she didn't let go for a whole minute.
const hug = (t) => { const sway = sin(t * 2.2) * 0.05; A(mom, SBX - 1.0, 46.6, PI / 2 + sway, SANDY); face(mom, 'happy'); for (const l of [mom.aR, mom.aL]) { l.sh.rotation.set(-2.2, 0, 0); l.el.rotation.set(-0.1, 0, 0); } mom.neck.rotation.x = -0.4;
  Fl(dash, SBX - 1.0 + 2.1 * Math.cos(sway), SANDY + 6.4, 46.6 - 2.1 * Math.sin(sway), 0, -PI / 2 + sway, 0); face(dash, 'cool'); armsUpP(dash, 0.7); };
S(131, (t, d) => { md('dawn'); shadowHalf = 24; hug(t); waits(milo, SBX - 4.4, 44.3, 'happy', 0.6); waits(zara, SBX + 4.2, 44.4, 'happy', -0.6); push([SBX - 0.2, 5.6, 33.6, SBX - 0.1, 5.2, 46.6, 46], [SBX - 0.2, 5.5, 34.6, SBX - 0.1, 5.2, 46.6, 46], t, d); });
// 32 He looked fine. Better than fine. He looked rested. And he had crumbs all over his shirt.
const dashFine = (f = 'cool') => { A(dash, SBX, 45.0, PI, SANDY); face(dash, f); CRUMBS.visible = true; return dash; };
S(32, (t, d) => { md('dawn'); shadowHalf = 24; dashFine(); spread(dash, 0.3); cuK(dash, t, d, { dist: 7.6, yaw: 0.1 }); });
S(32, (t, d) => { md('dawn'); shadowHalf = 24; dashFine(); armsUpP(dash, 0.95 * pulse(t, 0.0, Math.min(1.6, d))); dash.body.rotation.x = -0.08 * pulse(t, 0.0, Math.min(1.6, d)); cuK(dash, t, d, { dist: 8.6, yaw: -0.1, ty: -0.4 }); }, 'rested');
S(32, (t, d) => { md('dawn'); shadowHalf = 24; dashFine(); spread(dash, 0.2); const h = wpos(dash.body); push([h.x - 0.2, h.y + 1.6, h.z - 4.4, h.x, h.y + 1.3, h.z, 40], [h.x - 0.2, h.y + 1.5, h.z - 3.6, h.x, h.y + 1.25, h.z, 40], t, d); }, 'crumbs');
// 33 Dash! Where were you? What's down there?
S(33, (t, d) => { md('dawn'); shadowHalf = 24; A(zara, SBX + 2.6, 41.2, -0.6, 0); face(zara, 'shock'); spread(zara, 0.55); cuK(zara, t, d, { dist: 7.2, yaw: -0.15 }); });
// 34 There's a snack bar halfway down.
S(34, (t, d) => { md('dawn'); shadowHalf = 24; dashFine(); dash.aR.sh.rotation.set(-0.4, 0, 0.35); dash.aR.el.rotation.set(-0.5 + sin(t * 10) * 0.15, 0, 0); cuK(dash, t, d, { dist: 7.2, yaw: 0.25, push: 0.5 }); });
S(34, (t, d) => { md('dawn'); shadowHalf = 34; dashFine(); A(dash, SBX, 45.6, PI, SANDY); A(mom, SBX - 2.4, 48.2, PI + 0.5, SANDY); A(milo, SBX - 4.6, 44.4, PI - 0.6, SANDY); A(zara, SBX + 4.6, 44.4, PI + 0.7, SANDY); A(mochi, SBX + 2.8, 48.4, PI - 0.4, SANDY);
  for (const [c, dl] of [[dash, 0.5], [mom, 0.15], [milo, 0.3], [zara, 0.1], [mochi, 0.4]]) { const k = ramp(t, dl, 0.55); c.root.rotation.y = lerp(c.root.rotation.y, 0, k); c.o.ry = c.root.rotation.y; lookUp(c, 0.75 * k); face(c, c === dash ? 'cool' : k > 0.5 ? 'shock' : 'smile'); }
  push([SBX + 0.4, 14.6, 57.4, SBX, 1.8, 45.6, 50], [SBX + 0.4, 15.2, 57.6, SBX, 1.8, 45.6, 48], t, d); }, 'halfway');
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => pell, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk', mochi: 'happy' };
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
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false; sreset();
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
