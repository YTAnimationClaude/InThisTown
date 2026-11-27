// ====================== THE CLASS PHOTO SHOWS TOMORROW: shots cut on the narration's word timings ======================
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
const SW = 0.3, YRD = 0.12;
const handUp = (c, k = 1, a = -2.6, side = 1.1) => { c.aR.sh.rotation.set(a * k * k, 0, 0.18 * k + side * sin(k * PI)); c.aR.el.rotation.set(-0.15 * k, 0, 0); };
const stand = (c, x, z, ry = 0, f = 'smile', y = 0) => { A(c, x, z, ry, y); face(c, f); return c; };
// ---------- the photo on the board: canvas px -> world, camera on a point of the photo ----------
const PX = (px) => BX + PW / 2 - px * PW / 1200, PY = (py) => BY - 0.35 + PH / 2 - py * PH / 800, PZ = BZ - 0.37;
const onPhoto = (px, py, D, fov, t, d, k = 0.25, dx = 0) => { const x = PX(px), y = PY(py); push([x + dx, y, PZ - D, x + dx, y, PZ, fov], [x, y, PZ - D * (1 - k), x, y, PZ, fov], t, d); };
const FACE = { PELL: [254, 281], ZARA: [494, 284], DASH: [734, 284], MILO: [974, 284], MOCHI: [374, 361], PIP: [614, 361], JUNE: [854, 361] };
const boardWide = (t, d, f0 = 62, f1 = 58) => push([719, 7.2, -6.4, 719, 6.9, 8.5, f0], [719, 7.1, -5.4, 719, 6.9, 8.5, f1], t, d);
// ---------- the class in front of the lockers, posing ----------
const BACKZ = -6.0, FRONTZ = -3.6;
const POSE = { t1: [711.7, BACKZ], zara: [716.3, BACKZ], dash: [720.9, BACKZ], milo: [725.5, BACKZ], mochi: [714.0, FRONTZ], k1: [718.6, FRONTZ], k2: [723.2, FRONTZ] };
const WHO = { t1: () => t1, zara: () => zara, dash: () => dash, milo: () => milo, mochi: () => mochi, k1: () => k1, k2: () => k2 };
function posing(f = 'smile', skip = [], at = POSE) { for (const k in at) { if (skip.includes(k)) continue; const [x, z] = at[k]; stand(WHO[k](), x, z, 0, typeof f === 'string' ? f : (f[k] || f.all || 'smile')); } }
// the Friday photo: Dash is behind the camera, so the rest squeeze over one place
const POSE2 = { t1: [712.6, BACKZ], zara: [717.2, BACKZ], milo: [721.8, BACKZ], mochi: [714.9, FRONTZ], k1: [719.5, FRONTZ], k2: [724.1, FRONTZ] };
const groupWide = (t, d, o = {}) => push([736.0, 12.6, 7.4, 718.4, 3.4, o.tz ?? -3.4, o.fov ?? 50], [735.0, 12.2, 6.8, 718.4, 3.4, o.tz ?? -3.4, o.fov ?? 50], t, d);
// the photographer behind his tripod
const photographer = (lean = 0) => { TRIPOD.visible = true; TRIPOD.position.set(718.6, 0, 4.4); TRIPOD.rotation.set(0, PI, 0); const c = stand(painter, 718.6, 7.7, PI, 'smile'); c.body.rotation.x = 0.22 * lean; c.neck.rotation.x = 0.1 * lean;
  c.aR.sh.rotation.set(-1.05, 0, 0.32); c.aR.el.rotation.set(-0.6, 0, 0); return c; };
// ---------- the crowd at the board (they face +z, the photo) ----------
const CROWD = { milo: [716.2, -0.6], zara: [720.8, -0.6], k2: [725.4, -0.6], k1: [713.9, 1.8], mochi: [718.5, 1.8], dash: [723.1, 1.8] };
function crowd(f = 'smile', skip = []) { for (const k in CROWD) { if (skip.includes(k)) continue; const [x, z] = CROWD[k], c = WHO[k](); stand(c, x, z, 0, typeof f === 'string' ? f : (f[k] || f.all || 'smile')); c.neck.rotation.x = -0.18; } }
const atBoard = (t, d) => push([719.8, 7.6, 8.1, 719.4, 4.2, -2.0, 58], [719.8, 7.4, 7.8, 719.4, 4.2, -2.0, 56], t, d);         // from the board, onto their faces
const behindCrowd = (t, d) => push([719.2, 9.6, -6.6, 719.2, 6.2, 8.5, 54], [719.2, 9.3, -5.6, 719.2, 6.2, 8.5, 54], t, d);
// ---------- the street outside school (puddles), the stairs, the yard, Milo's living room ----------
const PUDZ = (x) => -8.65 + 1.05 * cos((x - 62.6) / 7.2 * PI), PUDR = (x) => Math.atan2(1, -1.05 * PI / 7.2 * sin((x - 62.6) / 7.2 * PI));
const street = () => { mood('day'); shadowHalf = 36; };
const yard = () => { mood('day'); shadowHalf = 40; };
const home = () => { mood('inside'); shadowHalf = 30; };
const onStairs = (c, f, z) => { const [x, y] = hstair(f); A(c, x, z, -PI / 2, y); return c; };                 // walking down, towards the hallway
const KSTAIRZ = { zara: -4.3, dash: 0, milo: 4.3 };
function stairWalk(t, d, f0 = 5.4, f1 = 0) { const f = lerp(f0, f1, Math.min(1, t / d)), ph = f * PI; for (const k in KSTAIRZ) { const c = WHO[k](); onStairs(c, f, KSTAIRZ[k]); face(c, k === 'dash' ? 'smile' : 'flat');
    const u = f - Math.floor(f), bend = sin(Math.min(1, u / 0.45) * PI) * 0.25; c.lR.el.rotation.x = Math.floor(f) % 2 ? bend : 0; c.lL.el.rotation.x = Math.floor(f) % 2 ? 0 : bend;
    c.neck.rotation.x = 0.35; }
  // hands joined: Dash's two hands, Zara's left (towards +z) and Milo's right (towards -z)
  for (const [c, arms] of [[dash, [dash.aR, dash.aL]], [zara, [zara.aR]], [milo, [milo.aL]]]) for (const l of arms) { l.sh.rotation.x = -0.25; l.el.rotation.x = -0.15; l.sh.rotation.z = l === c.aR ? 0.09 : -0.09; } }
const stairCam = (t, d) => push([733.4, 8.2, 2.2, 748.0, 7.2, 0, 52], [734.4, 8.0, 1.8, 747.0, 6.4, 0, 52], t, d);
const onBench = () => { const c = sitOn(dash, BENCHP[0] - 1.3, BENCHP[1] + 0.75, 0, 1.625); face(c, 'smile'); return c; };
const lunchTray = () => { TRAY.visible = true; TRAY.position.set(BENCHP[0] + 0.7, 1.64, BENCHP[1] + 0.35); };
const mochiTaste = (t, k = 1) => { const c = stand(mochi, BENCHP[0] + 1.6, BENCHP[1] + 4.4, PI - 0.3, 'cat', YRD); c.body.rotation.x = 0.16; c.aR.sh.rotation.set(-1.3 * k, 0, 0.1 * k); c.aR.el.rotation.set(-1.15 * k, 0, 0); SPOON.visible = true; SPOON.rotation.set(-0.55 * k, 0.5, 0); return c; };
const SHOOT = [116, -24.5];
function yardBall(t) { // the big kids throw the ball about; Milo and Zara (with a tray) stand in front of Dash
  stand(BK1, 112.4, -26.2, 0.5, 'happy', YRD); stand(BK2, 119.0, -26.6, -0.5, 'happy', YRD); BK1.aR.sh.rotation.set(-2.2 - sin(t * 3) * 0.5, 0, 0.2); BK2.aL.sh.rotation.set(-1.7, 0, -0.2); BK2.aR.sh.rotation.set(-1.7, 0, 0.2);
  const w = (t * 0.55) % 2, u = w < 1 ? w : 2 - w, a = new THREE.Vector3(113.2, 6.2, -24.6), b = new THREE.Vector3(118.2, 5.6, -25.0), p = a.clone().lerp(b, u);   // thrown back and forth p.y += sin(u * PI) * 4.2; BALL.visible = true; BALL.position.copy(p); BALL.rotation.set(t * 6, t * 3, 0); }
const shieldPair = (fm = 'flat', fz = 'flat') => { stand(milo, 103.2, -14.6, PI, fm, YRD); stand(zara, 108.8, -14.6, PI, fz, YRD); stand(dash, 106.0, -12.0, PI, 'smile', YRD); spread(milo, 0.4); spread(zara, 0.4); };
const BAGP = [398.0, 1.0, 4.6];
function sleepover(sitUp = 0) { SBAG.visible = true; SBAG.position.set(BAGP[0] + 1.0, 0.04, BAGP[2]); SBAG.scale.set(1, 1.2, 1); PILLOW.visible = true; PILLOW.position.set(BAGP[0] - 2.3, 0.04, BAGP[2]); DPACK.forEach(m => m.visible = false);
  if (sitUp > 0) { const c = sitOn(dash, BAGP[0] - 0.4, BAGP[2], PI / 2, 0.45); c.lR.el.rotation.x = c.lL.el.rotation.x = 0; face(c, 'smile'); return c; }
  const c = Fl(dash, BAGP[0], BAGP[1], BAGP[2], -PI / 2, PI / 2, 0); c.neck.rotation.x = 0.5; face(c, 'smile'); c.aR.sh.rotation.z = 0.04; c.aL.sh.rotation.z = -0.04; return c; }
const granChair = (f = 'granny') => { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); face(gran, f); return gran; };
const granTorch = (c, aim) => { TORCH.visible = true; beamTo(aim); };
const dashFace = () => { dash.root.updateMatrixWorld(true); return headP(dash); };
// ---------- Mister Pell and the camera in the hallway ----------
const PELLP = [727.6, 1.4];
const pellCam = (f = 'smile', up = 0) => { const c = stand(t1, PELLP[0], PELLP[1], -PI / 2, f); holdCam(c, up); return c; };
const LINEUP = { zara: [713.0, -3.8], dash: [713.6, 1.0], milo: [712.8, 6.0], mochi: [708.8, -1.4], k1: [708.8, 3.4], k2: [704.8, 1.0] };
function lineup(f = 'smile', skip = []) { for (const k in LINEUP) { if (skip.includes(k)) continue; const [x, z] = LINEUP[k]; stand(WHO[k](), x, z, PI / 2, typeof f === 'string' ? f : (f[k] || f.all || 'smile')); } }
// the Friday shoot: Dash at the camera, the class squeezed in front of the lockers
const DASHP = [718.6, 3.0];
const dashShoots = (up = 1, f = 'smile') => { const c = stand(dash, DASHP[0], DASHP[1], PI, f); holdCam(c, up); return c; };
const overDash = (t, d) => push([721.4, 7.0, 8.2, 718.0, 4.0, -4.4, 44], [721.0, 6.8, 7.9, 718.0, 4.0, -4.4, 42], t, d);
const inFront = (t, d, tg = [718.4, 4.8, 4.6]) => push([717.2, 6.4, -2.4, ...tg, 46], [717.3, 6.3, -2.0, ...tg, 44], t, d);

// 0 In this town, the class photo always shows tomorrow.
S(0, (t, d) => { street(); A(zara, 82.6, -13.2 - t * 1.6, PI, SW); walkP(zara, t, 5, 0.4); A(dash, 86.0, -10.4 - t * 1.6, PI, t * 1.6 > 1.0 ? SW : SW); walkP(dash, t + 1, 5, 0.4); push([89.5, 4.2, 4.5, 83.6, 6.6, -21, 54], [88.6, 4.4, 2.5, 83.6, 6.8, -21, 54], t, d); });
S(0, (t, d) => { hall(); photo('base'); boardWide(t, d, 60, 52); }, 'photo');
// 1 Every morning, a man with a big camera comes to school and takes our picture in the hallway. Click.
S(1, (t, d) => { hall(); posing('smile'); photographer(0); push([737.6, 13.4, 8.2, 717.6, 3.2, 0.6, 58], [736.6, 13.0, 7.8, 717.6, 3.2, 0.6, 58], t, d); });
S(1, (t, d) => { hall(); posing('smile'); const c = photographer(0.35 * ramp(t, 0.1, 0.5)); push([724.4, 6.4, 3.4, 718.6, 4.8, 6.6, 42], [724.0, 6.3, 3.6, 718.6, 4.8, 6.6, 42], t, d); }, 'takes');
S(1, (t, d) => { hall(); posing({ all: 'smile', milo: t > 0.12 ? 'blink' : 'smile' }); photographer(1); flash(t, 0.1); push([729.4, 5.8, 1.2, 725.4, 4.7, -6.0, 36], [729.2, 5.7, 0.8, 725.4, 4.7, -6.0, 36], t, d); }, 'Click');
// 2 By lunch, the photo is up on the wall. But it's never today. It's always tomorrow.
S(2, (t, d) => { hall(); photo('base'); stand(k1, 728.4, 2.4, -0.4, 'smile'); stand(k2, 709.8, 3.2, 0.5, 'smile'); boardWide(t, d); });
S(2, (t, d) => { hall(); photo('base'); onPhoto(1110, 745, 4.4, 34, t, d, 0.35); }, 'never');
// 3 On Monday, the photo showed June with a bandage on her nose. On Tuesday, she walked into a door.
S(3, (t, d) => { hall(); photo('june'); onPhoto(...FACE.JUNE, 6.4, 34, t, d, 0.3); });
S(3, (t, d) => { hall(); const c = stand(k2, 703.0, 6.4, PI, 'sad'); JBAND.visible = true; c.neck.rotation.z = sin(t * 7) * 0.09 * ramp(t, 0.3, 0.3); c.body.rotation.z = sin(t * 7 + 1) * 0.03;
  push([703.6, 5.6, -0.4, 703.0, 4.7, 6.4, 40], [703.5, 5.5, 0.2, 703.0, 4.7, 6.4, 40], t, d); }, 'Tuesday');
// 4 Pip had a big red nose. The next morning, he had a cold.
S(4, (t, d) => { hall(); photo('pip'); onPhoto(...FACE.PIP, 6.4, 34, t, d, 0.3); });
S(4, (t, d) => { hall(); const c = stand(k1, 714.4, 1.8, 0.25, 'sad'); PNOSE.visible = true; TISSUE.visible = true; const sn = pulse(t, d - 0.9, 0.45); c.neck.rotation.x = -0.3 * ramp(t, d - 1.2, 0.3) + 0.55 * sn; c.body.rotation.x = 0.18 * sn;
  c.aR.sh.rotation.set(-1.0, 0, 0.1); c.aR.el.rotation.set(-1.2, 0, 0); cu(c, t, d, { dist: 8.0, yaw: 0.25, push: 0.5 }); }, 'next');
// 5 And Mochi had a gap in her smile. So she wiggled her tooth all day, to make it true.
S(5, (t, d) => { hall(); photo('mochi'); onPhoto(...FACE.MOCHI, 6.4, 34, t, d, 0.3); });
const wiggle = (c, t) => { c.aR.sh.rotation.set(-1.45, 0, 0.12); c.aR.el.rotation.set(-1.25 + sin(t * 22) * 0.05, 0, 0); c.neck.rotation.z = sin(t * 22) * 0.05; };
S(5, (t, d) => { hall(); const c = stand(mochi, 724.0, 0.6, -0.2, 'cat'); wiggle(c, t); cu(c, t, d, { dist: 7.4, yaw: -0.25, push: 0.5, ty: 0.1 }); }, 'So');
// 6 Got it!
S(6, (t, d) => { hall(); const c = stand(mochi, 724.0, 0.6, -0.2, 'happy'); handUp(c, ramp(t, 0, 0.18), -2.75); c.root.updateMatrixWorld(true); const h = handOf(c, 'aR', 1.55); put(TOOTH, h.x, h.y + 0.25, h.z, -0.2, 0.7); c.air = 0.35 * pulse(t, 0, 0.4); cu(c, t, d, { dist: 7.2, yaw: -0.2, tx: 0.9, ty: 1.4, up: 0.8, push: 0.3, fov: 54 }); }, undefined, 0, 0.05);
// 7 Nobody minds. It's always little things. A bandage. A sneeze. A tooth.
const three = () => { stand(k2, 713.6, -2.6, 0, 'smile'); JBAND.visible = true; stand(k1, 718.2, -2.6, 0, 'smile'); PNOSE.visible = true; stand(mochi, 722.8, -2.6, 0, 'happy'); };
S(7, (t, d) => { hall(); three(); push([732.4, 10.8, 7.8, 717.6, 3.6, -2.2, 50], [731.6, 10.4, 7.4, 717.6, 3.6, -2.2, 50], t, d); });
S(7, (t, d) => { hall(); three(); face(k2, 'happy'); cu(k2, t, d, { dist: 6.6, yaw: 0.05, push: 0.3 }); }, 'bandage');
S(7, (t, d) => { hall(); three(); const sn = pulse(t, 0.05, 0.4); k1.neck.rotation.x = 0.55 * sn - 0.2 * ramp(t, 0, 0.1) * (1 - sn); k1.body.rotation.x = 0.16 * sn; face(k1, sn > 0.2 ? 'shock' : 'smile'); cu(k1, t, d, { dist: 6.6, yaw: 0.0, push: 0.3 }); }, 'sneeze');
S(7, (t, d) => { hall(); three(); handUp(mochi, 1, -2.75); mochi.root.updateMatrixWorld(true); const h = handOf(mochi, 'aR', 1.55); put(TOOTH, h.x, h.y + 0.25, h.z, -0.3, 0.6); cu(mochi, t, d, { dist: 7.4, yaw: -0.05, tx: 1.0, ty: 1.4, up: 0.6, push: 0.3, fov: 54 }); }, 'tooth');
// 8 Then, on Thursday, the new photo went up, and everybody crowded around it.
S(8, (t, d) => { hall(); photo('nodash'); const k = ramp(t, 0, 1.4); for (const kk in CROWD) { const [x, z] = CROWD[kk], c = WHO[kk](); const zz = lerp(z - 3.2, z, k); stand(c, x, zz, 0, 'smile'); if (k < 1) walkP(c, t + x, 6, 0.22); } behindCrowd(t, d); });
S(8, (t, d) => { hall(); photo('nodash'); crowd('smile'); atBoard(t, d); }, 'crowded');
// 9 Zara was there. Mochi was there. I was there, with my eyes closed, like always.
S(9, (t, d) => { hall(); photo('nodash'); onPhoto(...FACE.ZARA, 6.0, 34, t, d, 0.2, 0.3); });
S(9, (t, d) => { hall(); photo('nodash'); onPhoto(...FACE.MOCHI, 6.0, 34, t, d, 0.2, 0.3); }, 'Mochi');
S(9, (t, d) => { hall(); photo('nodash'); onPhoto(...FACE.MILO, 6.0, 34, t, d, 0.25, 0.3); }, 'I');
// 10 But Dash wasn't. There was just a gap, right where Dash always stands.
S(10, (t, d) => { hall(); photo('nodash'); onPhoto(734, 330, 7.0, 34, t, d, 0.4); });
S(10, (t, d) => { hall(); photo('nodash'); crowd({ all: 'flat', dash: 'shock' }); dash.neck.rotation.x = -0.2; cu(dash, t, d, { dist: 6.2, yaw: -0.1, push: 0.5, ty: 0.1 }); }, 'right');
// 11 Maybe I'm just really short tomorrow.
S(11, (t, d) => { hall(); photo('nodash'); crowd({ all: 'flat', dash: 'smile' }); dash.neck.rotation.x = 0; dash.root.rotation.y = -0.5; spread(dash, 0.35 + 0.2 * ramp(t, 0.3, 0.3)); dash.aR.el.rotation.z = 0.5; dash.aL.el.rotation.z = -0.5; cu(dash, t, d, { dist: 6.6, yaw: 0.0, push: 0.4 }); });
// 12 Nobody gets shorter, Dash.
S(12, (t, d) => { hall(); photo('nodash'); crowd('flat'); zara.root.rotation.y = 0.55; zara.neck.rotation.x = 0; cu(zara, t, d, { dist: 6.2, yaw: -0.45, push: 0.4 }); });
// 13 Nobody laughed. So we made a plan. Dash would not leave our sight. Not for one second.
S(13, (t, d) => { hall(); photo('nodash'); crowd('flat'); push([711.0, 7.4, 7.8, 720.0, 4.0, -0.6, 58], [711.6, 7.2, 7.4, 720.0, 4.0, -0.6, 58], t, d); });
const HUD = [718.6, 0.6];
const huddle = (fd = 'smile') => { stand(dash, HUD[0], HUD[1], 0, fd); for (const [c, a] of [[milo, -0.6], [zara, 0.6 + PI / 2 + 0.4], [mochi, PI + 0.7]]) { const x = HUD[0] + sin(a) * 4.7, z = HUD[1] + cos(a) * 4.7; stand(c, x, z, Math.atan2(HUD[0] - x, HUD[1] - z), 'flat'); } };
S(13, (t, d) => { hall(); huddle('smile'); push([718.6, 17.0, 6.0, 718.6, 2.0, 0.6, 50], [718.6, 16.4, 5.0, 718.6, 2.0, 0.6, 48], t, d); }, 'So');
S(13, (t, d) => { hall(); huddle('shock'); cu(dash, t, d, { dist: 7.0, yaw: 0.35, push: 0.5, ty: -0.2 }); }, 'Not', 1);
// 14 We walked him around every puddle.
S(14, (t, d) => { street(); PUDDLES.visible = true; const order = [['milo', 0], ['dash', 3.4], ['zara', 6.8], ['mochi', 10.2]];
  for (const [k, lag] of order) { const x = 72.0 + t * 2.4 - lag, c = WHO[k](); stand(c, x, PUDZ(x), PUDR(x), k === 'dash' ? 'smile' : 'flat', SW); walkP(c, t + lag, 6, 0.45); }
  push([61.0, 11.6, -19.0, 68.6, 1.0, -8.6, 54], [62.0, 11.2, -18.8, 69.8, 1.0, -8.6, 54], t, d); }, undefined, 0, 0);
// 15 We held his hands on the stairs. Both hands. Every step.
S(15, (t, d) => { hall(); stairWalk(t, d + 1.3); stairCam(t, d); });
// 16 Left foot. Right foot. Careful.
S(16, (t, d) => { hall(); const T0 = WT(16, 'Left') - WT(15, 'We'); stairWalk(t + T0, d + T0 + 1.3); cu(zara, t, d, { dist: 7.4, yaw: 0.45, push: 0.4, ty: -0.3 }); });
// 17 At lunch, Mochi tasted his soup first.
S(17, (t, d) => { yard(); onBench(); lunchTray(); steam(t); mochiTaste(t, ramp(t, 0.4, 0.4)); push([126.4, 5.6, -15.2, 116.6, 2.8, -15.4, 48], [125.6, 5.4, -15.2, 116.6, 2.8, -15.4, 48], t, d); });
// 18 Too hot. Blow on it.
S(18, (t, d) => { yard(); onBench(); lunchTray(); steam(t); const c = mochiTaste(t, 1); face(c, 'shock'); c.body.rotation.x = 0.06; cu(c, t, d, { dist: 7.0, yaw: 0.35, push: 0.4, ty: -0.2 }); });
// 19 And when the big kids played ball in the yard, Zara and I stood in front of him the whole time.
S(19, (t, d) => { yard(); yardBall(t); shieldPair(); push([97.4, 13.4, -3.4, 110.0, 2.6, -19.6, 56], [98.2, 13.0, -4.0, 110.0, 2.6, -19.6, 56], t, d); });
S(19, (t, d) => { yard(); yardBall(t + 3); shieldPair('flat', 'flat'); push([100.4, 6.0, -24.6, 106.0, 4.4, -13.0, 44], [100.8, 5.9, -23.8, 106.0, 4.4, -13.0, 44], t, d); }, 'Zara');
// 20 Guys. I can't see anything.
S(20, (t, d) => { yard(); yardBall(t + 6); shieldPair('flat', 'flat'); dash.neck.rotation.z = sin(t * 2.5) * 0.12; dash.neck.rotation.x = -0.1; cu(dash, t, d, { dist: 12.4, yaw: 0.0, push: 0.6, ty: -0.4, fov: 30 }); });
// 21 That night, Dash slept over at our house, so Grandma could keep an eye on him.
S(21, (t, d) => { home(); sleepover(); const g = granChair('granny'); g.neck.rotation.y = 0.35; g.neck.rotation.x = 0.1; push([387.0, 10.4, 16.0, 392.8, 2.0, 3.2, 56], [387.4, 10.0, 15.2, 392.8, 2.0, 3.2, 56], t, d); });
// 22 Still here, dear?
const granOver = (f = 'granny') => { const g = stand(gran, 395.6, 7.9, PI - 0.25, f); g.aR.sh.rotation.set(-1.15, 0, 0.12); g.aR.el.rotation.set(-0.25, 0, 0); g.neck.rotation.x = 0.35; return g; };
S(22, (t, d) => { home(); sleepover(); granOver('granny'); TORCH.visible = true; beamTo(dashFace()); cu(gran, t, d, { dist: 10.4, yaw: -0.45, push: 0.4, ty: -1.9, fov: 42 }); });
// 23 Still here.
S(23, (t, d) => { home(); sleepover(); granOver('granny'); TORCH.visible = true; beamTo(dashFace()); const h = dashFace(); push([h.x + 3.8, h.y + 4.6, h.z - 1.2, h.x - 0.4, h.y - 0.6, h.z, 42], [h.x + 3.5, h.y + 4.3, h.z - 1.1, h.x - 0.4, h.y - 0.6, h.z, 42], t, d); });
// 24 She asked him every hour. All night long. Dash didn't sleep a wink.
S(24, (t, d) => { home(); sleepover(); const g = granChair('grannysleep'); g.aR.sh.rotation.set(-0.9, 0, -0.1); g.aR.el.rotation.set(-0.45, 0, 0); g.neck.rotation.x = 0.3; TORCH.visible = true; beamTo(dashFace()); push([395.8, 9.4, 15.8, 393.8, 2.0, 3.6, 50], [395.6, 9.0, 15.0, 393.8, 2.0, 3.6, 50], t, d); });
S(24, (t, d) => { home(); sleepover(1); const g = granChair('grannysleep'); g.aR.sh.rotation.set(-0.9, 0, -0.1); g.aR.el.rotation.set(-0.45, 0, 0); g.neck.rotation.x = 0.3; TORCH.visible = true; beamTo(dashFace()); face(dash, 'smile'); dash.neck.rotation.z = sin(t * 1.5) * 0.06;
  cu(dash, t, d, { dist: 8.0, yaw: 0.5, push: 0.5, ty: -0.4 }); }, 'Dash');
// 25 In the morning, we walked him to school like he was made of glass. Mochi even carried his backpack.
const glassWalk = (t) => { for (const [k, dx, f] of [['milo', 3.9, 'flat'], ['dash', 0, 'smile'], ['zara', -3.9, 'flat'], ['mochi', -7.8, 'happy']]) { const c = WHO[k](), x = 62 + t * 1.3 + dx; stand(c, x, -9.4, PI / 2, f, SW); walkP(c, t + dx, 4.0, 0.25); }
  milo.neck.rotation.y = 0.9; milo.aR.sh.rotation.set(-0.5, 0, 0.2); milo.aL.sh.rotation.set(-0.5, 0, -0.2); zara.aR.sh.rotation.set(-1.05, 0, 0.12); zara.aL.sh.rotation.set(-1.05, 0, -0.12); zara.aR.el.rotation.x = zara.aL.el.rotation.x = -0.3;
  DPACK.forEach(m => m.visible = false); MPACK.visible = true; mochi.body.userData.tail.visible = false; };
S(25, (t, d) => { street(); glassWalk(t); push([64.4, 6.4, 6.0, 62.0, 3.4, -8.8, 52], [66.6, 6.2, 5.6, 64.4, 3.4, -8.8, 52], t, d); });
S(25, (t, d) => { street(); const T0 = WT(25, 'Mochi') - LN[25].start; glassWalk(t + T0); const m = headP(mochi); push([m.x - 6.4, 6.0, m.z + 5.0, m.x + 1.6, 3.0, m.z, 50], [m.x - 5.8, 5.8, m.z + 4.6, m.x + 1.6, 3.0, m.z, 50], t, d); }, 'Mochi');
// 26 Mister Pell was waiting in the hallway, holding the big camera.
S(26, (t, d) => { hall(); photo('nodash'); pellCam('smile', 0); const k = ramp(t, 0, 2.0); for (const kk in LINEUP) { const [x, z] = LINEUP[kk], c = WHO[kk](); stand(c, x - 5.5 * (1 - k), z, PI / 2, 'smile'); if (k < 1) walkP(c, t + z, 6, 0.4); }
  push([699.4, 11.4, -7.2, 724.0, 3.6, 1.4, 48], [700.6, 11.0, -6.8, 724.0, 3.6, 1.4, 48], t, d); });
// 27 The photographer is sick today. Who wants to take the picture?
S(27, (t, d) => { hall(); photo('nodash'); lineup('smile'); const c = pellCam('flat', 0); cu(c, t, d, { dist: 10.0, yaw: -0.35, push: 0.5, ty: -0.6, fov: 36 }); });
// 28 Every hand went up. But Dash's hand went up first.
S(28, (t, d) => { hall(); photo('nodash'); lineup('happy'); for (const kk of ['zara', 'milo', 'mochi', 'k1', 'k2']) handUp(WHO[kk](), ramp(t, 0.1 + (kk.length % 3) * 0.08, 0.3), -2.6, 0.3); handUp(dash, 1, -2.9); pellCam('smile', 0);
  push([724.6, 6.6, -6.2, 711.6, 4.6, 1.8, 54], [724.0, 6.4, -5.8, 711.6, 4.6, 1.8, 54], t, d); });
S(28, (t, d) => { hall(); photo('nodash'); lineup('happy'); for (const kk of ['zara', 'milo', 'mochi', 'k1', 'k2']) handUp(WHO[kk](), 1, -2.6); handUp(dash, 1, -2.95); dash.air = 0.3 * Math.abs(sin(t * 7)); cu(dash, t, d, { dist: 9.4, yaw: 0.25, ty: 0.6, up: 0.4, push: 0.4 }); }, 'But');
// 29 Me! Pick me!
S(29, (t, d) => { hall(); photo('nodash'); lineup('happy'); for (const kk of ['zara', 'milo', 'mochi', 'k1', 'k2']) handUp(WHO[kk](), 1, -2.6); armsUpP(dash, 1, sin(t * 14) * 0.15); dash.air = 0.45 * Math.abs(sin(t * 7)); cu(dash, t, d, { dist: 10.0, yaw: 0.15, ty: 0.6, up: 0.4, push: 0.3 }); });
// 30 So Mister Pell gave Dash the camera, and the rest of us squeezed together and smiled.
S(30, (t, d) => { hall(); photo('nodash'); lineup('smile', ['dash']); const c = stand(t1, 721.6, 3.4, -PI / 2, 'smile'), dz = stand(dash, 716.4, 3.4, PI / 2, 'happy'); const k = ramp(t, 0.5, 0.9);
  for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(lerp(-0.95, -1.4, k), 0, s * 0.3); l.el.rotation.set(lerp(-0.75, -0.2, k), 0, 0); } for (const [l, s] of [[dz.aR, 1], [dz.aL, -1]]) { l.sh.rotation.set(-1.4 * k - 0.1, 0, s * 0.3); l.el.rotation.set(-0.2, 0, 0); }
  c.root.updateMatrixWorld(true); dz.root.updateMatrixWorld(true); const a = handOf(c, 'aR', 1.0).add(handOf(c, 'aL', 1.0)).multiplyScalar(0.5), b = handOf(dz, 'aR', 1.0).add(handOf(dz, 'aL', 1.0)).multiplyScalar(0.5);
  BIGCAM.visible = true; BIGCAM.position.copy(k < 0.999 ? a : b); BIGCAM.position.y += 0.1; BIGCAM.rotation.set(0, -PI / 2, 0); push([719.0, 7.0, -6.9, 719.0, 4.2, 3.4, 56], [719.0, 6.8, -6.5, 719.0, 4.2, 3.4, 56], t, d); });
S(30, (t, d) => { hall(); photo('nodash'); const k = ramp(t, 0, 1.2); for (const kk in POSE2) { const [x, z] = POSE2[kk], c = WHO[kk](); stand(c, lerp(718.6 + (x - 718.6) * 1.45, x, k), z + 0.6 * (1 - k), 0, k > 0.9 ? 'happy' : 'smile'); if (k < 1) walkP(c, t + z, 6, 0.3); }
  dashShoots(0, 'smile'); groupWide(t, d); }, 'rest');
// 31 Everybody say cheese!
const dashCu = (t, d) => { const h = headP(dash); push([h.x - 1.6, h.y + 0.5, h.z - 5.0, h.x, h.y - 0.3, h.z, 38], [h.x - 1.4, h.y + 0.45, h.z - 4.5, h.x, h.y - 0.3, h.z, 38], t, d); };
S(31, (t, d) => { hall(); photo('nodash'); posing('happy', ['dash'], POSE2); dashShoots(0, 'smile'); dashCu(t, d); });
// 32 Click.
S(32, (t, d) => { hall(); photo('nodash'); posing({ all: 'happy', milo: t > 0.15 ? 'blink' : 'happy' }, ['dash'], POSE2); dashShoots(1, 'smile'); flash(t, 0.12); BIGCAM.userData.flash.material.emissiveIntensity = t > 0.1 && t < 0.3 ? 3 : 0.3; overDash(t, d); });
// 33 And that's when we got it. Dash wasn't missing from the photo. He was the one taking it.
S(33, (t, d) => { hall(); photo('nodash'); posing({ all: 'shock' }, ['dash'], POSE2); for (const kk of ['zara', 'milo', 'k1']) WHO[kk]().neck.rotation.x = -0.05; dashShoots(0.3, 'smile'); groupWide(t, d, { fov: 46 }); });
S(33, (t, d) => { hall(); photo('nodash'); onPhoto(734, 330, 6.2, 34, t, d, 0.3); }, 'Dash');
S(33, (t, d) => { hall(); photo('nodash'); posing({ all: 'shock' }, ['dash'], POSE2); const c = dashShoots(0, 'smile'); c.neck.rotation.z = sin(t * 3) * 0.06; dashCu(t, d); }, 'He');
// 34 I held his hand on forty stairs.
S(34, (t, d) => { hall(); photo('nodash'); posing({ all: 'flat' }, ['dash'], POSE2); zara.root.rotation.y = 0.12; dashShoots(0, 'smile'); cu(zara, t, d, { dist: 7.2, yaw: 0.05, push: 0.4 }); });
// 35 By lunch, the new photo was up on the wall.
S(35, (t, d) => { hall(); photo('thumb'); crowd({ all: 'smile' }); stand(t1, 729.4, 6.0, -PI / 2 - 0.6, 'smile'); behindCrowd(t, d); });
// 36 Half the class was cut off. And right over Mister Pell's face, there was a giant thumb.
S(36, (t, d) => { hall(); photo('thumb'); onPhoto(700, 420, 9.2, 52, t, d, 0.25); });
S(36, (t, d) => { hall(); photo('thumb'); onPhoto(190, 210, 7.6, 40, t, d, 0.3); }, 'right');
// 37 Who took this?
S(37, (t, d) => { hall(); photo('thumb'); crowd({ all: 'flat' }); const c = stand(t1, 729.4, 6.0, -PI / 2 - 0.6, 'flat'); const h = headP(c); push([h.x - 4.8, h.y + 0.5, h.z - 3.6, h.x, h.y - 0.2, h.z, 38], [h.x - 4.4, h.y + 0.45, h.z - 3.3, h.x, h.y - 0.2, h.z, 38], t, d); });
// 38 Nobody said a word. Because that photo shows Monday. Which means, on Monday, Dash takes it again.
const innocent = () => { photo('thumb'); crowd({ all: 'flat' }); for (const k of ['zara', 'milo', 'k1', 'k2', 'mochi']) WHO[k]().root.rotation.y = PI; zara.neck.rotation.y = 0.28; milo.neck.rotation.y = -0.4; mochi.neck.rotation.x = -0.3;
  const c = WHO.dash(); c.root.rotation.y = PI; for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(0.75, 0, s * 0.12); l.el.rotation.set(0, 0, 0); } c.root.updateMatrixWorld(true); const a = handOf(c, 'aR', 0.9).add(handOf(c, 'aL', 0.9)).multiplyScalar(0.5); DPACK.forEach(m => m.visible = false); BIGCAM.visible = true; BIGCAM.position.copy(a); BIGCAM.position.z += 0.45; BIGCAM.rotation.set(0, PI, 0); stand(t1, 729.4, 6.0, -PI / 2 - 0.6, 'flat'); };
S(38, (t, d) => { hall(); innocent(); push([719.0, 6.0, -6.4, 719.4, 4.0, 3.0, 52], [719.0, 5.9, -5.8, 719.4, 4.0, 3.0, 52], t, d); });
S(38, (t, d) => { hall(); photo('thumb'); onPhoto(1110, 745, 4.4, 34, t, d, 0.35); }, 'Because');
S(38, (t, d) => { hall(); innocent(); face(dash, 'smile'); dash.neck.rotation.z = sin(t * 2.4) * 0.07; cu(dash, t, d, { dist: 7.4, yaw: 0.2, push: 0.5, ty: -0.2 }); }, 'Which');
// 39 So I found the safest spot in the whole school. Right behind Dash.
const monday = (t) => { photo('thumb'); posing({ all: 'smile' }, ['dash', 'milo'], POSE2); const c = dashShoots(1, 'smile'); const m = stand(milo, DASHP[0] + 1.8, DASHP[1] + 2.5, PI - 0.15, 'happy'); return c; };
S(39, (t, d) => { hall(); monday(t); groupWide(t, d, { fov: 52 }); });
S(39, (t, d) => { hall(); monday(t); push([718.4, 9.6, -5.0, 719.6, 4.4, 3.8, 42], [718.4, 9.4, -4.6, 719.6, 4.4, 3.8, 40], t, d); flash(t, d - 0.55); BIGCAM.userData.flash.material.emissiveIntensity = t > d - 0.6 && t < d - 0.35 ? 3 : 0.3; }, 'Right');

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
// whoever is speaking nods on each word and opens their mouth (Milo only narrates in this story)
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
  propsReset(); props2Reset(); smartReset(); rollReset(); photoReset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  farSets(); board.visible = false; speak(t); smartPost(); hallPost();
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.__probe = (code, t) => { animate(t); const r = code ? eval(code) : null; farSets(); smartPost(); hallPost(); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return r; };   // dev tool (stage.js)
window.renderAt(0);
window.__ready = true;
