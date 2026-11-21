// ====================== LOST AND FOUND: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const waddle = (c, t, f = 8) => walkP(c, t, f * 0.8, 0.45);
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const PORCH = 1.2, MX = -24, HX = -37, HZ = -2;                 // Milo's house; the "host" spot on the road
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
function sitIn(c, t, asleep, sleepFace, awakeFace) { Fl(c, 389.6, 2.88, 2.42, 0, 0, 0); sitP(c, 1.5); c.aR.sh.rotation.set(-0.5, 0, 0.1); c.aL.sh.rotation.set(-0.5, 0, -0.1); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.9;
  if (asleep) { c.neck.rotation.set(0.25, 0, 0.3 + sin(t * 1.6) * 0.03); c.body.position.y = 2 + sin(t * 1.6) * 0.04; setFace(c, sleepFace); } else face(c, awakeFace); }
const sitChair = (t, awake) => sitIn(gran, t, !awake, 'grannysleep', 'granny');
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const DAWN = new THREE.Color('#f7b7c8'), NIGHTC = new THREE.Color('#0b1326');
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
// close-up that keeps the face and something held (obj) in frame
function cuo(c, obj, t, d, o = {}) { const h = headP(c), p = wpos(obj), m = h.clone().lerp(p, o.mix ?? 0.5), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 9.5) - eo(t / d) * (o.push ?? 0.8); cam([m.x + sin(ry) * D, m.y + (o.up ?? 0.1), m.z + cos(ry) * D, m.x, m.y, m.z, o.fov ?? 40]); }
const inHand = (c, o, dd = 1.5, arm = 'aR') => { c[arm].el.updateWorldMatrix(true, false); o.visible = true; o.position.copy(c[arm].el.localToWorld(new THREE.Vector3(0, -dd, 0))); return o; };
const FRONT = -10.4, BF = LFLOOR;                                   // where you stand to look into the box; box floor height
function sitBox(c, x = LFX, z = LFZ - 0.9, ry = 0) { Fl(c, x, BF + 1.16, z, 0, ry, 0); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.5; l.el.rotation.x = 0.1; } return c; }
const topDown = (x, z, t, d, h = 5.4, f = 38) => cam(mixv([x + 0.6, h, z + 2.9, x, BF + 0.3, z, f], [x + 0.4, h - 0.7, z + 2.5, x, BF + 0.3, z, f], eo(t / d)));
const boxWide = (t, d, a = [TH + 4, 7, 8, TH, 5, -16, 54], b = [TH + 2.4, 5.8, 2, TH, 4.6, -16, 54]) => { shadowHalf = 40; cam(mixv(a, b, sm(t / d))); };
const Q = (list, f = 'smile') => list.forEach(([c, z], i) => { A(c, LFX, z, PI); face(c, f); c.neck.rotation.z = sin(_T * 1.3 + i) * 0.06; });
const pop = (t) => 1 + pulse(t, 0, 0.3) * 0.25;
const MD = [392.2, -6.2], ASK = [394.6, 4.4, -1.2];
function sitIn2(t, awake = true) { sitChair(t, awake); }
const talk = (t, mf = 'smile') => { sitChair(t, true); A(milo, ASK[0], ASK[1], ASK[2], 0); face(milo, mf); };
const twoShot = (t, d) => cam(mixv([392.9, 5.4, 14.2, 391.9, 4.1, 3.4, 58], [392.6, 5.2, 13.4, 391.9, 4.1, 3.4, 58], sm(t / d)));
const cuGran = (t, d, o = {}) => cu(gran, t, d, { dist: 7.6, yaw: 0.25, ...o });
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });

// 0 In this town, nothing stays lost.
S(0, (t, d) => { mood('dawn'); boxWide(t, d); });
// 1 You see, whatever you lose, it shows up by morning, in the box outside town hall. Keys. Socks. Teeth.
const stuff = () => { put(KEYS, LFX - 1.5, BF + 0.06, LFZ + 0.7, 0.4, 1.5).rotation.x = -PI / 2; put(SOCK, LFX + 0.1, BF + 0.18, LFZ - 0.2, 0.3, 1.25).rotation.x = -PI / 2; put(TOOTH, LFX + 1.7, BF + 0.2, LFZ + 1.0, 0.2, 1.25).rotation.x = -PI / 2; };
S(1, (t, d) => { mood('dawn'); stuff(); cam(mixv([LFX + 2.4, 3.6, -3.4, LFX, 1.5, LFZ + 2.5, 44], [LFX + 1.2, 2.8, -5.6, LFX, 1.4, LFZ + 2.5, 40], sm(t / d))); });
S(1, (t, d) => { mood('dawn'); stuff(); KEYS.scale.setScalar(1.5 * pop(t)); topDown(LFX - 1.5, LFZ + 0.4, t, d, 6.6, 36); }, 'Keys');
S(1, (t, d) => { mood('dawn'); stuff(); SOCK.scale.setScalar(1.25 * pop(t)); topDown(LFX + 0.2, LFZ - 0.5, t, d, 8.2, 38); }, 'Socks');
S(1, (t, d) => { mood('dawn'); stuff(); TOOTH.scale.setScalar(1.25 * pop(t)); topDown(LFX + 1.7, LFZ + 0.8, t, d, 6.4, 34); }, 'Teeth');
// 2 There's only one rule. Finders keepers.
S(2, (t, d) => { mood('dawn'); A(k1, LFX - 0.4, -9.2, 0.1); armsUpP(k1, 1, sin(t * 9) * 0.12); face(k1, 'happy'); const h = headP(k1); put(SOCK, h.x - 0.2, h.y + 2.6, h.z + 0.1, 0, 1.1); cam(mixv([LFX + 0.6, 4.8, 0.6, LFX - 0.3, 5.9, -9.2, 46], [LFX + 0.4, 5, -0.4, LFX - 0.3, 6.1, -9.2, 46], eo(t / d))); });
S(2, (t, d) => { mood('dawn'); cam(mixv([LFX + 1.2, 2.2, -4.4, LFX, 1.2, LFZ + 2.56, 36], [LFX + 0.8, 1.9, -6, LFX, 1.1, LFZ + 2.56, 34], eo(t / d))); }, 'Finders');
// 3 And it's not just things. Mister Pell lost his temper in March. It's still in there. In a jar. Nobody wants it.
const PELL = [-74, -12.8];
S(3, (t, d) => { mood('day'); A(t1, PELL[0], PELL[1], 0, 0.3); armsUpP(t1, 0.9, sin(t * 22) * 0.2); face(t1, 'shock'); t1.body.rotation.z = sin(t * 22) * 0.04; wide(t1, t, d, 11); });
S(3, (t, d) => { mood('day'); A(t1, PELL[0], PELL[1], 0, 0.3); face(t1, 'happy'); t1.aR.sh.rotation.set(0, 0, 2.2); t1.aR.el.rotation.z = 0.4 + sin(t * 8) * 0.35; t1.neck.rotation.z = 0.08; cu(t1, t, d, { dist: 9, fov: 42, ty: 0.3 }); }, 'Mister');
const jar = (t, x = LFX, z = LFZ - 0.6) => { const j = put(JAR_T, x, BF, z, 0, 1.25); j.rotation.z = sin(t * 34) * 0.06; j.userData.in.position.set(sin(t * 41) * 0.14, 0.98 + Math.abs(sin(t * 29)) * 0.16, cos(t * 37) * 0.08); j.userData.in.rotation.z = sin(t * 23) * 0.3; return j; };
S(3, (t, d) => { mood('day'); jar(t, LFX, LFZ - 1.5); cam(mixv([LFX + 0.6, 2.3, LFZ + 2.2, LFX, 1.55, LFZ - 1.5, 62], [LFX + 0.4, 2.1, LFZ + 1.9, LFX, 1.55, LFZ - 1.5, 60], eo(t / d))); }, "It's", 1);
S(3, (t, d) => { mood('day'); jar(t, LFX - 1.7, LFZ + 1.3); const k = ramp(t, 0.35, 0.3); for (const [c, dx] of [[mom, -1.0], [painter, 3.4]]) { A(c, LFX + dx, FRONT + k * 0.9, PI); face(c, 'shock'); c.neck.rotation.x = 0.35 * (1 - k); c.body.rotation.x = -0.12 * k; } cam(mixv([LFX + 1.2, 3.0, LFZ - 2.0, LFX + 1.2, 5.5, FRONT, 68], [LFX + 1.2, 3.0, LFZ - 1.8, LFX + 1.2, 5.6, FRONT, 68], sm(t / d))); }, 'Nobody');
// 4 Dash lost a race to Zara. She keeps it on her shelf.
S(4, (t, d) => { mood('day'); const x = 106 + t * 6; A(zara, x + 2.6, -18, PI / 2); runP(zara, t, 12); zara.body.rotation.x = 0.06; for (const l of [zara.lR, zara.lL]) l.sh.rotation.x *= 0.8; face(zara, 'happy'); A(dash, x - 2.4, -23, PI / 2); runP(dash, t + 0.4, 11); face(dash, 'shock'); cam([x + 6, 5, -9.6, x + 0.4, 3.6, -20.5, 54]); });
const prize = (t, f = 'happy') => { A(zara, 111.5, -20, 0.4); face(zara, f); zara.aL.sh.rotation.set(-2.8, 0, -0.35); JAR_R.visible = true; A(dash, 116.4, -22.4, -0.3); face(dash, 'flat'); };
S(4, (t, d) => { mood('day'); prize(t); cuo(zara, JAR_R, t, d, { dist: 13, yaw: -0.2, mix: 0.5, fov: 44 }); }, 'She');
// 5 It's mine now.
S(5, (t, d) => { mood('day'); prize(t); cuo(zara, JAR_R, t, d, { dist: 11.5, yaw: -0.05, mix: 0.5 }); });
// 6 The mailman lost his way once. We found him in the box at sunrise.
S(6, (t, d) => { mood('dusk'); A(mail, 20, -1, sin(t * 2.4) * 1.1); face(mail, 'stachesad'); mail.neck.rotation.y = sin(t * 2.4 + 0.6) * 0.5; spread(mail, 0.5); wide(mail, t, d, 11); });
const mailBox = (t) => { sitBox(mail); face(mail, 'stachesad'); A(k1, LFX - 4.4, LFZ + 0.4, PI / 2); A(k2, LFX + 4.4, LFZ + 0.4, -PI / 2); for (const c of [k1, k2]) { face(c, 'shock'); c.neck.rotation.x = 0.25; } };
S(6, (t, d) => { mood('dawn'); mailBox(t); cam(mixv([LFX + 1.2, 7.4, -5.4, LFX, 2.6, LFZ - 0.4, 50], [LFX + 0.8, 6.6, -6.6, LFX, 2.8, LFZ - 0.4, 48], sm(t / d))); }, 'We');
// 7 Don't ask.
S(7, (t, d) => { mood('dawn'); mailBox(t); cu(mail, t, d, { dist: 7.4, up: 1.6, yaw: 0.1 }); });
// 8 And my little sister Mochi loses a tooth a week.
const teeth = (t, k = 0) => { A(mochi, 8, HZ, 0.1); face(mochi, 'happy'); mochi.aL.sh.rotation.set(-2.8, 0, -0.35); JAR_M.visible = true; if (k) mochi.aR.sh.rotation.set(-2.8 * k, 0, 0.35 * k); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; };
S(8, (t, d) => { mood('day'); teeth(t); cuo(mochi, JAR_M, t, d, { dist: 13.5, yaw: 0.2, mix: 0.5, fov: 44, push: 1.6 }); });
// 9 Forty-one!
S(9, (t, d) => { mood('day'); teeth(t, ramp(t, 0.05, 0.25)); mochi.air = Math.abs(sin(t * 9)) * 0.35; cuo(mochi, JAR_M, t, d, { dist: 11.5, yaw: -0.1, mix: 0.5 }); });
// 10 So every morning, before school, the whole town lines up at the box.
const LINE1 = [[t2, FRONT], [mom, -7.6], [painter, -4.4], [k2, -1.6], [t1, 1.2]];
S(10, (t, d) => { mood('dawn'); shadowHalf = 44; Q(LINE1); t2.neck.rotation.x = 0.35; cam(mixv([TH + 15, 10.5, 10, TH + 0.4, 3.2, -6, 52], [TH + 13, 9, 8, TH + 0.4, 3.4, -6.5, 52], sm(t / d))); });
// 11 Me? I never lost anything. I'm careful.
const YM = [116, -26.5];
S(11, (t, d) => { mood('day'); A(milo, YM[0], YM[1], 0); face(milo, 'happy'); cu(milo, t, d, { dist: 7.2, push: 0 }); });
S(11, (t, d) => { mood('day'); A(milo, YM[0], YM[1], 0); spread(milo, 0.4); face(milo, 'happy'); wide(milo, t, d, 11); }, 'I');
S(11, (t, d) => { mood('day'); A(milo, YM[0], YM[1], 0); spread(milo, 0.4); face(milo, t > 0.3 ? 'blink' : 'happy'); milo.neck.rotation.z = 0.1; cu(milo, t, d, { dist: 6.8, push: 0.4 }); }, "I'm");
// 12 Then last spring, Grandma lost her keys. Easy. I brought them home.
S(12, (t, d) => { mood('inside'); A(gran, 394.2, -2.4, 0.1, 0); face(gran, 'shock'); spread(gran, 0.7 + sin(t * 7) * 0.2); gran.neck.rotation.y = sin(t * 3.2) * 0.5; wide(gran, t, d, 11, { yaw: 0.2 }); });
S(12, (t, d) => { mood('dawn'); A(milo, LFX + 0.3, -9.2, 0.08); milo.aR.sh.rotation.set(-2.8, 0, 0.3); face(milo, 'happy'); inHand(milo, KEYS, 2.75).scale.setScalar(1.2); cuo(milo, KEYS, t, d, { dist: 11 }); }, 'Easy');
S(12, (t, d) => { mood('inside'); talk(t, 'happy'); milo.aR.sh.rotation.set(-2.8, 0, 0.3); inHand(milo, KEYS, 2.75).scale.setScalar(1.2); gran.aR.sh.rotation.x = -1.2; twoShot(t, d); }, 'I');
// 13 Then she lost her knitting. Then her slippers. Then the word for spoon.
S(13, (t, d) => { mood('dawn'); put(YARN, LFX - 0.3, BF, LFZ + 0.2, 0.5, 1.3 * pop(t)); topDown(LFX - 0.3, LFZ + 0.2, t, d, 7.2, 36); });
S(13, (t, d) => { mood('dawn'); put(SLIP, LFX + 0.4, BF, LFZ + 0.3, -0.5, 1.3 * pop(t)); topDown(LFX + 0.4, LFZ + 0.3, t, d, 7.2, 36); }, 'Then', 1);
S(13, (t, d) => { mood('inside'); talk(t, 'smile'); face(gran, 'shock'); gran.neck.rotation.set(-0.12, sin(t * 2.5) * 0.25, 0); cuGran(t, d, { dist: 8 }); }, 'Then', 2);
// 14 The... soup shovel.
S(14, (t, d) => { mood('inside'); talk(t, 'flat'); gran.aR.sh.rotation.x = -1.3; gran.aR.el.rotation.x = -0.4; cuGran(t, d, { dist: 6.8, yaw: 0.4 }); });
// 15 The next morning, there was something new in the box. A marble. Glowing. With a tiny label.
const MB = [LFX + 0.2, BF + 0.4, LFZ + 0.2];
const firstM = (t, tilt = 0) => { const m = put(BIGM[0], MB[0], MB[1], MB[2], 0, 0.62 * (1 + sin(t * 5) * 0.05)); m.rotation.x = 0; m.userData.flat(true); return m; };
S(15, (t, d) => { mood('dawn'); firstM(t); A(milo, LFX + 0.2, lerp(-7.6, -9.2, sm(t / (d - 0.2))), PI); if (t < d - 0.2) walkP(milo, t, 6, 0.4); cam(mixv([LFX + 3.4, 5.6, 1.5, LFX, 3.4, -13, 50], [LFX + 2.8, 5.4, 0, LFX, 3.2, -13, 50], sm(t / d))); });
S(15, (t, d) => { mood('dawn'); firstM(t); topDown(MB[0], MB[2], t, d, 6, 38); }, 'A');
S(15, (t, d) => { mood('dawn'); firstM(t); topDown(MB[0], MB[2], t, d, 4.4, 32); }, 'Glowing');
S(15, (t, d) => { mood('dawn'); const m = firstM(t); const p = wpos(m.userData.tag); cam(mixv([p.x, p.y + 6.6, p.z + 2.6, p.x, p.y, p.z, 36], [p.x, p.y + 5.8, p.z + 2.3, p.x, p.y, p.z, 36], eo(t / d))); }, 'With');
// 16 I held it up to the light, and I could see inside. A cake. Five candles. And Grandma, singing.
const lift = (f = 'shock') => { A(milo, LFX + 0.3, -9.2, 0.08); holdM(milo, 1, 0.3); face(milo, f); milo.neck.rotation.set(-0.3, 0, -0.2); };
S(16, (t, d) => { mood('dawn'); lift(); const p = wpos(HM.milo), k = sm((t - d * 0.45) / (d * 0.55)); const h = headP(milo), m = h.clone().lerp(p, 0.5); cam(mixv([m.x + 1.2, m.y + 0.1, m.z + 9, m.x, m.y, m.z, 40], [p.x + 0.2, p.y, p.z + 2.4, p.x, p.y, p.z, 30], k)); });
const memory = (t) => { vig.style.display = 'block'; put(BCAKE, 396.0, 0, -1.6); FLAMES.forEach((f, i) => f.scale.set(1, 1.6 + sin(t * 17 + i) * 0.3, 1)); milo.root.scale.setScalar(0.72); A(milo, 393.2, -1.0, 1.0, 0); face(milo, 'happy'); armsUpP(milo, 0.8, sin(t * 8) * 0.15);
  A(gran, 399.0, -1.0, -0.95, 0); armsUpP(gran, 0.7, sin(t * 5) * 0.25); gran.body.rotation.z = sin(t * 5) * 0.06; setFace(gran, sin(t * 10) > 0 ? 'grannyshock' : 'granny'); };
S(16, (t, d) => { mood('inside'); memory(t); cam(mixv([396.1, 5.2, 13, 396.1, 3.3, -1.5, 58], [396.1, 5, 12, 396.1, 3.3, -1.5, 58], sm(t / d))); }, 'A', 0);
S(16, (t, d) => { mood('inside'); memory(t); cam(mixv([396.5, 4.9, 3.4, 396.0, 3.5, -1.6, 36], [396.4, 4.7, 2.4, 396.0, 3.5, -1.6, 34], eo(t / d))); }, 'Five');
S(16, (t, d) => { mood('inside'); memory(t); cu(gran, t, d, { dist: 8.6, yaw: 0.5, fov: 42 }); }, 'And', 1);
// 17 It was a memory. Hers.
S(17, (t, d) => { mood('dawn'); lift('shock'); cuo(milo, HM.milo, t, d, { dist: 9, mix: 0.45 }); });
S(17, (t, d) => { mood('dawn'); lift('happy'); cu(milo, t, d, { dist: 6.6, ty: 0.2 }); }, 'Hers');
// 18 I ran all the way home, and I put it in her hand. And she remembered.
S(18, (t, d) => { mood('dawn'); const x = 34 - t * 9; A(milo, x, -1.2, -PI / 2); runP(milo, t, 12); HM.milo.visible = true; face(milo, 'happy'); cam([x - 3.5, 4.4, 11.5, x - 1.2, 3.4, -1.2, 52]); });
S(18, (t, d) => { mood('inside'); talk(t, 'happy'); HM.milo.visible = true; milo.aR.sh.rotation.set(-1.45, 0, 0); gran.aR.sh.rotation.x = -1.2; face(gran, 'granny'); twoShot(t, d); }, 'and');
const remembers = (t, k = 1) => { talk(t, 'happy'); HM.gran.visible = true; gran.aR.sh.rotation.set(-1.5, 0, 0.1); gran.aR.el.rotation.x = -0.5; gran.neck.rotation.x = 0.2 * (1 - k); };
S(18, (t, d) => { mood('inside'); const k = ramp(t, 0.5, 0.4); remembers(t, k); face(gran, k > 0.5 ? 'granny' : 'shock'); vig.style.display = 'block'; vig.style.opacity = String(pulse(t, 0.35, 1.2)); cuGran(t, d, { dist: 9, ty: -0.5, tx: 0.6 }); }, 'And');
// 19 You cried when the candles went out.
S(19, (t, d) => { mood('inside'); remembers(t); cuGran(t, d, { dist: 8.4, yaw: 0.35, ty: -0.3, tx: 0.5 }); });
// 20 I did not.
S(20, (t, d) => { mood('inside'); remembers(t); face(milo, 'flat'); cu(milo, t, d, { dist: 7.2, yaw: 0 }); });
// 21 After that, I got up early. Every day. Before anybody else could get to the box. Finders keepers, remember?
const sneakOut = (t) => { A(milo, MX, -13 + Math.min(t, 2.6) * 1.5, 0, 0.3); if (t < 2.6) walkP(milo, t, 5, 0.35); face(milo, 'smile'); };
S(21, (t, d) => { mood('night'); sneakOut(t); cam(mixv([MX + 8, 4.6, -1, MX, 4.6, -13, 50], [MX + 7, 4.6, 0.5, MX, 4.6, -12.5, 50], sm(t / d))); });
S(21, (t, d) => { mood('dawn'); const x = 22 + t * 8; A(milo, x, -1.2, PI / 2); runP(milo, t, 12); face(milo, 'happy'); cam([x + 4, 4.4, 11.5, x + 1.2, 3.4, -1.2, 52]); }, 'Before');
S(21, (t, d) => { mood('dawn'); A(milo, LFX + 0.3, -9.2, 0.08); face(milo, t > d * 0.55 ? 'blink' : 'happy'); spread(milo, 0.4); cu(milo, t, d, { dist: 7.4, ty: -0.2 }); }, 'Finders');
// 22 Some days there was one marble. Some days there were ten. Her wedding. Her first bike. The recipe for the good soup.
const SPOTS = [[0.2, 0.2], [-1.3, 0.8], [1.2, -0.7], [-0.6, -1.1], [1.6, 1.0], [-1.7, -0.3], [0.5, 1.2], [-0.2, -0.3], [1.0, 0.3], [-1.0, 0.1]];
const marbles = (n, t) => { for (let i = 0; i < n; i++) fm(i, LFX + SPOTS[i][0], BF + 0.31, LFZ + SPOTS[i][1], 1 + sin(t * 5 + i) * 0.05); };
S(22, (t, d) => { mood('dawn'); marbles(1, t); topDown(LFX + 0.2, LFZ + 0.2, t, d, 5.4, 38); });
S(22, (t, d) => { mood('dawn'); marbles(10, t); topDown(LFX, LFZ, t, d, 7.6, 44); }, 'Some', 1);
const showBig = (m) => (t, d) => { mood('dawn'); put(m, LFX - 1.6, 5.2 + sin(t * 3) * 0.08, -7.5, sin(t * 1.5) * 0.1, 0.7 * pop(t)); cam(mixv([LFX + 0.1, 5.1, 2.4, LFX - 0.25, 4.95, -7.5, 36], [LFX, 5.1, 1.6, LFX - 0.25, 4.95, -7.5, 36], eo(t / d))); };
S(22, showBig(BIG3[0]), 'Her', 0); S(22, showBig(BIG3[1]), 'Her', 1); S(22, showBig(BIG3[2]), 'The');
// 23 Zara and Dash started helping.
const trio = (t, up = 0) => { A(zara, LFX - 4.4, -7.3, 0); A(milo, LFX, -8.4, 0); A(dash, LFX + 4.4, -8.7, 0); for (const c of [zara, milo, dash]) { face(c, 'happy'); if (up) holdM(c, up, 0.1); } };
const trioCam = (t, d) => cam(mixv([LFX + 0.4, 5.6, 9.6, LFX, 4.8, -8.4, 58], [LFX + 0.3, 5.5, 8.6, LFX, 4.9, -8.4, 58], sm(t / d)));
S(23, (t, d) => { mood('dawn'); trio(t); trioCam(t, d); });
// 24 Got three!
S(24, (t, d) => { mood('dawn'); trio(t); holdM(dash, 1, 0.1); const p = wpos(HM.dash); fm(0, p.x + 0.7, p.y + 0.5, p.z, 0.9); fm(1, p.x - 0.6, p.y + 0.7, p.z, 0.9); cuo(dash, HM.dash, t, d, { dist: 9.6, yaw: 0.25 }); });
// 25 I found her dog!
S(25, (t, d) => { mood('dawn'); trio(t); holdM(zara, 1, 0.1); zara.air = Math.abs(sin(t * 9)) * 0.3; cuo(zara, HM.zara, t, d, { dist: 9.6, yaw: -0.25 }); });
// 26 We never missed one. Not once.
S(26, (t, d) => { mood('dawn'); trio(t, 1); trioCam(t, d); });
S(26, (t, d) => { mood('dawn'); trio(t, 1); cuo(milo, HM.milo, t, d, { dist: 8.6 }); }, 'Not');
// 27 Until the morning it rained. I got there late. And the box was empty. Except for one marble, right at the bottom.
S(27, (t, d) => { mood('rain'); boxWide(t, d, [TH + 6, 9, 12, TH, 5, -16, 56], [TH + 4.5, 7.6, 7, TH, 4.6, -16, 56]); });
S(27, (t, d) => { mood('rain'); const z = lerp(4, -9.2, sm(t / (d - 0.15))); A(milo, LFX + 0.3, z, PI); if (t < d - 0.15) runP(milo, t, 12); face(milo, 'shock'); cam(mixv([LFX + 12, 5.6, 4, LFX + 0.5, 3.6, -3, 54], [LFX + 10, 5.2, -1, LFX + 0.5, 3.6, -8, 52], sm(t / d))); }, 'I');
const LASTM = [LFX - 1.6, BF + 0.62, LFZ - 1.2];
const lastM = (t) => { const m = put(BIGM[1], LASTM[0], BF + 0.4, LASTM[2], 0.4, 0.62 * (1 + sin(t * 4) * 0.04)); m.userData.tag.visible = false; m.userData.str.visible = false; return m; };
S(27, (t, d) => { mood('rain'); topDown(LFX + 0.4, LFZ + 0.3, t, d, 7, 40); }, 'And');
S(27, (t, d) => { mood('rain'); lastM(t); cam(mixv([LFX + 0.6, 7.2, LFZ + 3.2, LFX - 0.6, BF + 0.4, LFZ - 0.4, 42], [LASTM[0] + 0.6, 4.8, LASTM[2] + 2.8, LASTM[0], BF + 0.5, LASTM[2], 34], sm(t / d))); }, 'Except');
// 28 I picked it up, and I read the label. It said, Milo.
const holds = (f = 'shock') => { A(milo, LFX + 0.3, -9.2, 0.08); milo.aR.sh.rotation.set(-2.8, 0, 0.3); face(milo, f); milo.neck.rotation.set(-0.25, 0, -0.2); milo.aR.el.updateWorldMatrix(true, false); const p = milo.aR.el.localToWorld(new THREE.Vector3(0, -1.46, 0)); return put(BIGM[1], p.x, p.y, p.z, 0, 0.5); };
S(28, (t, d) => { mood('rain'); const m = holds(); cuo(milo, m, t, d, { dist: 9.4, mix: 0.45 }); });
const tagCam = (t, d, a = 5.2, b = 4.4) => { const m = holds(); const p = wpos(m.userData.tag); cam(mixv([p.x + 0.1, p.y + 0.2, p.z + a, p.x - 0.25, p.y + 0.1, p.z, 30], [p.x, p.y + 0.2, p.z + b, p.x - 0.25, p.y + 0.1, p.z, 30], eo(t / d))); };
S(28, (t, d) => { mood('rain'); tagCam(t, d); }, 'It');
// 29 Not a birthday. Not a day. Just me. All of me.
S(29, (t, d) => { mood('rain'); tagCam(t, d, 4.4, 3.8); });
S(29, (t, d) => { mood('rain'); holds('sad'); cu(milo, t, d, { dist: 6.8 }); }, 'Just');
S(29, (t, d) => { mood('rain'); holds('sad'); shadowHalf = 40; cam(mixv([LFX + 2, 8, 2, LFX, 3.4, -11, 54], [LFX + 3.4, 11, 7, LFX, 3.4, -11, 54], sm(t / d))); }, 'All');
// 30 I ran home. Grandma was in her chair. She looked up at me, and she smiled. The way you smile at the mailman.
S(30, (t, d) => { mood('rain'); const x = 34 - t * 9; A(milo, x, -1.2, -PI / 2); runP(milo, t, 12); HM.milo.visible = true; face(milo, 'sad'); cam([x - 3.5, 4.4, 11.5, x - 1.2, 3.4, -1.2, 52]); });
const stranger = (t, mf = 'sad') => { sitChair(t, true); A(milo, ASK[0], ASK[1], ASK[2], 0); face(milo, mf); HM.milo.visible = true; };
S(30, (t, d) => { mood('inside'); sitChair(t, true); gran.aR.el.rotation.x = -0.9 + sin(t * 10) * 0.1; gran.aL.el.rotation.x = -0.9 - sin(t * 10) * 0.1; cam(mixv([393.6, 5.2, 13, 389.8, 3.6, 2.2, 44], [393, 5, 11.6, 389.8, 3.6, 2.2, 44], sm(t / d))); }, 'Grandma');
S(30, (t, d) => { mood('inside'); stranger(t); gran.neck.rotation.y = 0.3 * ramp(t, 0.1, 0.4); cuGran(t, d, { dist: 7.6 }); }, 'She');
S(30, (t, d) => { mood('inside'); stranger(t); cu(milo, t, d, { dist: 7.2, yaw: 0 }); }, 'The');
// 31 Hello, dear. Are you lost?
S(31, (t, d) => { mood('inside'); stranger(t); gran.neck.rotation.set(0, 0.3, 0.12); cuGran(t, d, { dist: 6.8, yaw: 0.4 }); });
// 32 I held out the marble. She wouldn't take it.
const offerM = (t) => { stranger(t); milo.aR.sh.rotation.set(-1.45, 0, 0); };
S(32, (t, d) => { mood('inside'); offerM(t); twoShot(t, d); });
S(32, (t, d) => { mood('inside'); offerM(t); gran.aR.sh.rotation.set(-1.1, 0, 0.5); gran.aL.sh.rotation.set(-1.1, 0, -0.5); gran.aR.el.rotation.x = gran.aL.el.rotation.x = -0.7; gran.neck.rotation.y = sin(t * 7) * 0.2; twoShot(t, d); }, 'She');
// 33 Oh, I couldn't. That's not mine.
S(33, (t, d) => { mood('inside'); offerM(t); gran.aR.sh.rotation.set(-1.1, 0, 0.5); gran.aL.sh.rotation.set(-1.1, 0, -0.5); gran.aR.el.rotation.x = gran.aL.el.rotation.x = -0.7; gran.neck.rotation.y = sin(t * 6) * 0.18; cuGran(t, d, { dist: 7.4, ty: -0.3 }); });
// 34 So I did the only thing I could think of.
S(34, (t, d) => { mood('inside'); stranger(t, 'flat'); cu(milo, t, d, { dist: 7, yaw: 0, push: 1.2 }); });
S(34, (t, d) => { mood('dusk'); const z = lerp(-7.4, -9.2, sm(t / d)); A(milo, LFX + 0.3, z, PI); walkP(milo, t, 5, 0.3); HM.milo.visible = true; cam(mixv([LFX + 3.4, 5.4, 4, LFX, 3.6, -13, 50], [LFX + 2.8, 5.2, 2, LFX, 3.4, -13, 50], sm(t / d))); }, 'only');
// 35 The next morning, the whole town lined up at the box, like always. Grandma was third in line.
const LINE2 = [[t2, FRONT], [mom, -7.6], [gran, -4.4], [painter, -1.6], [k2, 1.2]];
const inBox = (f = 'smile', look = 0) => { sitBox(milo); face(milo, f); milo.neck.rotation.x = -look; HM.milo.visible = true; milo.aR.sh.rotation.set(-1.25, 0, 0.1); milo.aR.el.rotation.x = -0.55; };
S(35, (t, d) => { mood('dawn'); shadowHalf = 44; Q(LINE2); t2.neck.rotation.x = 0.35; cam(mixv([TH - 12, 9, 7, TH - 0.4, 3.2, -7, 52], [TH - 10, 7.6, 5, TH - 0.4, 3.4, -8, 52], sm(t / d))); });
S(35, (t, d) => { mood('dawn'); Q(LINE2); cu(gran, t, d, { dist: 7.6, yaw: 0.95, fov: 40 }); }, 'Grandma');
// 36 She looked inside. And there I was. Sitting at the bottom, holding a marble.
const granLooks = (t, lean = 0.35) => { A(gran, LFX, FRONT, PI); face(gran, 'granny'); gran.neck.rotation.x = lean; gran.body.rotation.x = lean * 0.4; };
const ots = (t, d, a = 56) => cam(mixv([LFX + 1.5, 4.3, LFZ - 2.05, LFX - 0.2, 5.0, FRONT, a], [LFX + 1.4, 4.4, LFZ - 2.0, LFX - 0.2, 5.1, FRONT, a - 4], sm(t / d)));
S(36, (t, d) => { mood('dawn'); granLooks(t, 0.35 * ramp(t, 0.2, 0.5)); inBox('smile', 0.5); ots(t, d); });
S(36, (t, d) => { mood('dawn'); granLooks(t); inBox('smile', 0.55); cam(mixv([LFX + 3.4, 7.6, -8, LFX, 2.9, LFZ - 0.7, 46], [LFX + 3, 7.2, -8.6, LFX, 3, LFZ - 0.7, 44], sm(t / d))); }, 'And');
S(36, (t, d) => { mood('dawn'); granLooks(t); inBox('smile', 0.55); cam(mixv([LFX + 3.6, 6.8, LFZ + 4.6, LFX, 3.1, LFZ - 0.9, 40], [LFX + 3.2, 6.4, LFZ + 4.2, LFX, 3.1, LFZ - 0.9, 38], eo(t / d))); }, 'Sitting');
// 37 She looked at me for a long time. Then she reached in, and she took my hand.
S(37, (t, d) => { mood('dawn'); granLooks(t); inBox('smile', 0.5); ots(t, d, 44); });
S(37, (t, d) => { mood('dawn'); const k = ramp(t, 0.2, 0.6); granLooks(t, 0.45); gran.aR.sh.rotation.set(-0.9 * k, 0, 0.05); gran.aL.sh.rotation.set(-0.9 * k, 0, -0.05); inBox('happy', 0.5); milo.aL.sh.rotation.set(-2.3 * k, 0, -0.1); cam(mixv([LFX + 6, 7, -5.6, LFX, 3, -12.6, 50], [LFX + 5.4, 6.6, -6.2, LFX, 3, -12.6, 48], sm(t / d))); }, 'Then');
// 38 Finders keepers.
S(38, (t, d) => { mood('dawn'); granLooks(t, 0.3); gran.aR.sh.rotation.set(-0.9, 0, 0.05); gran.aL.sh.rotation.set(-0.9, 0, -0.05); inBox('happy', 0.5); ots(t, d, 40); });
// 39 She remembered on the walk home. All of it.
const walkHome = (t, f = 'granny') => { const x = 40 - t * 2.6; A(gran, x, -0.2, -PI / 2); walkP(gran, t, 4.5, 0.3); face(gran, f); A(milo, x + 0.6, -4.7, -PI / 2); walkP(milo, t + 0.5, 4.5, 0.3); face(milo, 'happy'); milo.neck.rotation.y = 0.5; gran.neck.rotation.y = 0.3; return x; };
S(39, (t, d) => { mood('day'); const x = walkHome(t); cam([x - 8, 4.8, 7.5, x - 0.2, 4, -1.8, 50]); });
S(39, (t, d) => { mood('day'); const x = walkHome(t); const h = headP(gran); for (let i = 0; i < 6; i++) { const a = t * 1.6 + i * TAU / 6; fm(i, h.x + cos(a) * 1.9, h.y + 1.5 + sin(a * 2) * 0.25, h.z + sin(a) * 1.9, 0.55 * ramp(t, i * 0.08, 0.3)); } vig.style.display = 'block'; vig.style.opacity = String(0.7 * pulse(t, 0, d)); cam([x - 6, 5, 6.4, x - 0.4, 5, -0.6, 44]); }, 'All');
// 40 You cried when the candles went out.
const stroll = (gf = 'granny', mf = 'happy') => { A(gran, 12, -0.2, -PI / 2 + 0.5); face(gran, gf); A(milo, 13.4, -4.9, -PI / 2 + 0.5); face(milo, mf); milo.neck.rotation.y = 0.45; gran.neck.rotation.y = 0.25; };
S(40, (t, d) => { mood('day'); stroll(); cu(gran, t, d, { dist: 7.4, yaw: 0.3 }); });
// 41 I did not.
S(41, (t, d) => { mood('day'); stroll(); milo.neck.rotation.y = 0.1; cu(milo, t, d, { dist: 7.4, yaw: 0.05 }); });
// 42 Now I get up early every morning. Not to beat anybody to the box. Just to sit in it. In case she needs to find me again.
S(42, (t, d) => { mood('dawn'); sneakOut(t); cam(mixv([MX + 8, 4.6, -1, MX, 4.6, -13, 50], [MX + 7, 4.6, 0.5, MX, 4.6, -12.5, 50], sm(t / d))); });
S(42, (t, d) => { mood('dawn'); const x = 30 + t * 2.6; A(milo, x, -1.2, PI / 2); walkP(milo, t, 4.5, 0.35); face(milo, 'smile'); cam([x + 5, 4.6, 9.5, x + 1, 3.8, -1.2, 50]); }, 'Not');
S(42, (t, d) => { mood('dawn'); inBox('happy', 0.1); HM.milo.visible = false; milo.aR.sh.rotation.set(-0.4, 0, 0.1); cam(mixv([LFX + 0.9, 5.6, -7.6, LFX, 3.2, LFZ - 0.8, 42], [LFX + 0.7, 5.2, -8.6, LFX, 3.2, LFZ - 0.8, 40], sm(t / d))); }, 'Just');
S(42, (t, d) => { mood('dawn'); inBox('happy', 0.1); HM.milo.visible = false; milo.aR.sh.rotation.set(-0.4, 0, 0.1); A(gran, LFX, lerp(1, -7, sm(t / d)), PI); walkP(gran, t, 4, 0.3); boxWide(t, d, [TH + 1.6, 5, 3, TH, 4, -15, 50], [TH + 5, 8.5, 12, TH, 4.4, -15, 52]); }, 'In');
// 43 Milo. You're sitting on my tooth.
S(43, (t, d) => { mood('dawn'); inBox('shock', 0.2); HM.milo.visible = false; milo.aR.sh.rotation.set(-0.4, 0, 0.1); milo.neck.rotation.y = -0.9 * ramp(t, 0.5, 0.3); A(mochi, LFX - 4.5, LFZ - 0.4, PI / 2); face(mochi, 'cat'); spread(mochi, 0.3); cam(mixv([LFX - 0.4, 6.8, -5.4, LFX - 2.2, 3.2, LFZ - 0.6, 56], [LFX - 0.6, 6.4, -6.2, LFX - 2.2, 3.3, LFZ - 0.6, 54], sm(t / d))); });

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
// whoever is speaking nods on each word; characters with an open-mouth face also open their mouth
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo }, MILO_TALKS = new Set([20, 41]), MOUTH = { gran: 'shock', dash: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk] || (l.spk === 'milo' && l.id === 41 ? 'happy' : null); if (mf && open) face(c, mf); }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = false; miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; mochiDoor.rotation.y = 0; mochiGlow.visible = true; OUTM.color.set('#0b1326'); padlock.visible = false; pellEyes.visible = false; tablePaper.visible = false;
  propsReset(); props2Reset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t);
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
