// ====================== ONE HALL PASS: shots cut on the narration's word timings ======================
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
// ====================== ONE HALL PASS: this story's shots ======================
const PZ = BZ - 0.37;
const CLS_KIDS = ['dash', 'zara', 'milo', 'k1', 'k2'];   // Mochi is in her own class
const cls = (i = 0) => { mood('day'); shadowHalf = 30; fill(620, 9, 2, i); };
function klass(f = 'flat', skip = []) { for (const k of CLS_KIDS) { if (skip.includes(k)) continue; const c = seat(k); face(c, typeof f === 'string' ? f : (f[k] || f.all || 'flat')); } }
const kcu = (k, t, d, o = {}) => { const c = KID[k](), col = SEATS[k][0] < 620 ? 1 : -1, row = SEATS[k][1]; cu(c, t, d, { yaw: row < -1 ? col * 0.5 : col * 0.18, dist: row < -8 ? 9 : 7.5, ...o }); };
const handUpS = (c, k = 1, a = -2.6) => { c.aR.sh.rotation.set(a * k * k, 0, 0.18 * k + 1.1 * sin(k * PI)); c.aR.el.rotation.set(-0.15 * k, 0, 0); };
const PFRONT = [620, 6.0], PDESK = [607.5, 8.25], PSIT = [607.5, 8.45];
const pellFront = (f = 'smile', x = PFRONT[0], z = PFRONT[1], ry = PI) => { A(t1, x, z, ry, 0); face(t1, f); return t1; };
const pellSits = (f = 'smile') => { TCHAIR.visible = true; TCHAIR.position.set(PSIT[0], 0, PSIT[1] + 0.85); const c = sitOn(t1, PSIT[0], PSIT[1], PI, 1.5); face(c, f); return c; };
const frontCam = (t, d, o = {}) => push([632.4, 9.8, 8.8, 619.6, 2.6, -6.2, o.fov ?? 54], [631.8, 9.5, 8.6, 619.6, 2.6, -6.2, o.fov ?? 54], t, d);
const overKids = (t, d, tg = [620, 5.0, 6.0]) => push([622.6, 8.4, -14.0, ...tg, 46], [622.4, 8.1, -12.8, ...tg, 46], t, d);
// arms held out in front, palms up: "my hands were empty"
const emptyHands = (c, k = 1) => { for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-1.15 * k, 0, s * (0.1 - 0.04 * k)); l.el.rotation.set(-0.55 * k, 0, 0); } };
const armFwd = (c, arm = 'aR', k = 1, z = 0.12) => { const l = c[arm]; l.sh.rotation.set(-1.2 * k, 0, (arm === 'aR' ? 1 : -1) * z); l.el.rotation.set(-0.5 * k, 0, 0); };
// ---------- the hallway ----------
const HD = (k = 0, i = 34) => { hall(i); hallDim(Math.min(k, 0.78)); };
const WALKZ = -2.6;                                                                 // Milo's line along the hallway (towards +x)
const hallWalk = (c, x, t, f = 'flat', z = WALKZ, ry = PI / 2) => { stand(c, x, z, ry, f); walkP(c, t, 6, 0.42); return c; };
const sideCam = (x, t, d, o = {}) => push([x - 1.2, o.y ?? 5.4, 7.6, x + 0.4, 3.9, -6.0, o.fov ?? 52], [x - 0.2, o.y ?? 5.4, 7.6, x + 1.4, 3.9, -6.0, o.fov ?? 52], t, d);
const POSTER = [719.0, 6.5, PZ];
const posterCam = (t, d, o = {}) => push([o.x ?? 719.2, o.y ?? 6.4, PZ - (o.D ?? 8.2), 719.0, o.y ?? 6.4, PZ, o.fov ?? 40], [o.x ?? 719.2, o.y ?? 6.4, PZ - (o.D ?? 8.2) * 0.86, 719.0, o.y ?? 6.4, PZ, o.fov ?? 40], t, d);
const dateCam = (t, d) => push([719.1, 4.9, PZ - 8.6, 719.0, 4.7, PZ, 34], [719.05, 4.85, PZ - 7.4, 719.0, 4.7, PZ, 34], t, d);
const boy = (f = 'sad', h = 0) => boyAt(f, h);
// Pell and Milo, hand in hand, Pell's pass held up high
function holdHands(p, m) { p.aL.sh.rotation.set(-0.15, 0, -0.5); p.aL.el.rotation.set(-0.2, 0, 0); p.root.updateMatrixWorld(true); m.root.updateMatrixWorld(true); const hp = handOf(p, 'aL', 1.12);
  const dir = m.root.position.clone().sub(p.root.position).setY(0).normalize(); reach(m, m.aR, hp.clone().addScaledVector(dir, 0.9).add(new THREE.Vector3(0, -0.1, 0)), [0, -0.85, 0], [0.8, -0.6, -0.1]); }
function handInHand(x, t, up = 1, walk = true) { const p = stand(t1, x, -2.75, PI / 2, 'smile'), m = stand(milo, x - 0.2, 2.5, PI / 2, 'flat'); if (walk) { walkP(p, t, 5, 0.3); walkP(m, t + 0.4, 5, 0.3); }
  handUpS(p, up, -2.7); holdHands(p, m); holdPass(p, P_PELL, 'aR', 0, 0.05); return p; }

// 0 In this town, you only get one hall pass. For all of school.
S(0, (t, d) => { cls(); chalk(['ONE PASS', ['EACH', '#ffe27a', 1]]); klass({ all: 'flat', dash: 'smile' }); const p = pellFront('smile'); handUpS(p, 1, -2.75); holdPass(p, P_BLANK, 'aR', 0, 0.05); const P = P_BLANK.position; push([621.4, 7.4, -4.6, 620.2, 6.6, 6.0, 46], [621.2, 7.2, -2.6, 620.2, 6.8, 6.0, 46], t, d); });
S(0, (t, d) => { HD(0.12); push([699.4, 6.4, 3.2, 760, 5.0, -1.0, 50], [701.4, 6.2, 2.8, 760, 5.0, -1.0, 50], t, d); }, 'school');
// 1 On your very first day, Mister Pell gives every kid one paper pass, with your name on it.
const handOut = (t, kk = 1) => { cls(); chalk([['FIRST DAY!', '#ffe27a', 1]]); klass({ all: 'happy', dash: 'smile' }); const p = pellFront('smile', 620.4, -2.9, 2.2); armFwd(p, 'aR', kk, 0.05); holdPass(p, P_MILO, 'aR', 0, 0.3); handUpS(milo, 0.45 * kk, -1.6); return p; };
S(1, (t, d) => { cls(); chalk([['FIRST DAY!', '#ffe27a', 1]]); klass({ all: 'happy', dash: 'smile' }); const p = pellFront('smile', 619.8, -8.4 + 2.4 * ramp(t, 0, 1.6), 0.25); walkP(p, t, 5, 0.3 * (1 - ramp(t, 1.4, 0.3))); p.aL.sh.rotation.set(p.aL.sh.rotation.x, 0, 0.02); armFwd(p, 'aR', 0.6, 0.05); holdPass(p, P_STACK[0], 'aR', 0, 0.2); frontCam(t, d); });
S(1, (t, d) => { handOut(t, ramp(t, 0, 0.5)); push([628.6, 6.0, 0.6, 622.2, 4.4, -4.6, 44], [628.0, 5.8, 0.2, 622.2, 4.4, -4.6, 44], t, d); }, 'paper');
S(1, (t, d) => { handOut(t, 1); const P = P_MILO.position; push([P.x + 2.4, P.y + 0.6, P.z + 1.4, P.x, P.y, P.z, 34], [P.x + 2.0, P.y + 0.5, P.z + 1.15, P.x, P.y, P.z, 34], t, d); }, 'name');
// 2 Spend it wisely. It's the only one you'll ever get.
S(2, (t, d) => { cls(); chalk([['FIRST DAY!', '#ffe27a', 1]]); klass({ all: 'happy', dash: 'smile' }); const p = pellFront('flat', 620.4, -2.9, 2.2); armFwd(p, 'aR', 0.35, 0.05); cu(p, t, d, { dist: 8.6, yaw: -0.35, push: 0.5, ty: -0.4 }); });
// 3 One trip out of class. Bathroom, nurse, anything. Then it's gone.
S(3, (t, d) => { HD(0); const x = 704.5 + t * 2.0, c = hallWalk(k1, x, t, 'smile', 1.6); armFwd(c, 'aR', 1, 0.05); c.aR.sh.rotation.x = -1.6; holdPass(c, P_STACK[3], 'aR', 0, 0.1); push([x + 7.4, 6.0, 5.4, x + 0.6, 4.8, 1.6, 50], [x + 7.0, 5.8, 5.0, x + 0.6, 4.8, 1.6, 50], t, d); });
S(3, (t, d) => { cls(); chalk(['GOOD MORNING']); layPass(P_PIPU, 608.6, 2.725, 5.4, PI + 0.2); const P = P_PIPU.position; push([P.x - 0.2, P.y + 3.4, P.z - 2.2, P.x, P.y, P.z, 36], [P.x - 0.15, P.y + 2.9, P.z - 1.9, P.x, P.y, P.z, 36], t, d); }, 'gone');
// 4 I spent mine in first grade. Nosebleed. All over my spelling test.
const nosebleed = (withMilo = true) => { cls(); chalk(['SPELLING', ['TEST', '#ffe27a', 1]]); klass({ all: 'flat', milo: 'sad' }, withMilo ? [] : ['milo']);
  SPELL.visible = true; SPELL.position.set(SEATS.milo[0] - 0.4, DESKY + 0.016, SEATS.milo[1] + 1.75); SPELL.rotation.y = PI + 0.12; if (!withMilo) return null;
  const c = milo; MTISSUE.visible = true; c.neck.rotation.x = -0.25; c.aR.sh.rotation.set(-1.95, 0, -0.28); c.aR.el.rotation.set(-0.78, 0, 0); return c; };
S(4, (t, d) => { nosebleed(); kcu('milo', t, d, { dist: 8.4, yaw: -0.7, ty: -0.3, push: 0.6 }); });
S(4, (t, d) => { nosebleed(false); const P = SPELL.position; push([P.x + 0.3, P.y + 3.6, P.z - 1.0, P.x, P.y, P.z, 40], [P.x + 0.25, P.y + 3.1, P.z - 0.85, P.x, P.y, P.z, 40], t, d); }, 'spelling');
// 5 Dash still has his. He keeps it in a plastic sleeve, in a lunchbox, in his backpack.
const dashSleeve = (k = 1, f = 'smile') => { const c = seat('dash'); face(c, f); armFwd(c, 'aR', k, 0.08); c.aR.sh.rotation.x = -1.35 * k; holdPass(c, P_DASH, 'aR', 0, 0.1); SLEEVE.visible = true; SLEEVE.position.copy(P_DASH.position); SLEEVE.quaternion.copy(P_DASH.quaternion); return c; };
S(5, (t, d) => { cls(); klass({ all: 'flat', dash: 'smile' }, ['dash']); dashSleeve(1); dash.neck.rotation.z = sin(t * 2.5) * 0.05; kcu('dash', t, d, { dist: 9.4, yaw: -0.35, ty: -1.0, push: 0.5, fov: 40 }); });
S(5, (t, d) => { cls(); klass({ all: 'flat', dash: 'smile' }, ['dash']); const c = dashSleeve(1); const P = P_DASH.position; push([P.x - 0.6, P.y + 0.3, P.z + 3.0, P.x, P.y, P.z, 34], [P.x - 0.5, P.y + 0.25, P.z + 2.4, P.x, P.y, P.z, 34], t, d); }, 'sleeve');
const lunchbox = (open = 1) => { LBOX.visible = true; LBOX.position.set(SEATS.dash[0] + 0.9, DESKY, SEATS.dash[1] + 1.95); LBOX.userData.lid.rotation.x = -1.9 * open; };
S(5, (t, d) => { cls(); klass({ all: 'flat', dash: 'smile' }, ['dash']); const c = seat('dash'); face(c, 'smile'); lunchbox(1 - ramp(t, 0.5, 0.4)); layPass(P_DASH, LBOX.position.x, DESKY + 0.2, LBOX.position.z, PI); P_DASH.visible = t < 0.6; SLEEVE.visible = t < 0.6; SLEEVE.position.copy(P_DASH.position); SLEEVE.quaternion.copy(P_DASH.quaternion);
  const L0 = LBOX.position; push([L0.x + 1.0, L0.y + 4.6, L0.z + 3.4, L0.x, L0.y + 0.4, L0.z, 40], [L0.x + 0.9, L0.y + 4.2, L0.z + 3.0, L0.x, L0.y + 0.4, L0.z, 40], t, d); }, 'lunchbox');
S(5, (t, d) => { cls(); klass({ all: 'flat', dash: 'smile' }, ['dash']); const c = seat('dash'); face(c, 'smile'); c.neck.rotation.y = -0.4; LBOX.visible = false;
  const h = headP(c); push([h.x + 6.4, h.y + 1.0, h.z - 3.6, h.x, h.y - 1.6, h.z - 0.5, 42], [h.x + 5.8, h.y + 0.9, h.z - 3.2, h.x, h.y - 1.6, h.z - 0.5, 42], t, d); }, 'backpack');
// 6 I'm saving it for something huge.
S(6, (t, d) => { cls(); klass({ all: 'flat' }, ['dash']); const c = dashSleeve(1); face(c, 'smile'); c.neck.rotation.z = sin(t * 3) * 0.05; kcu('dash', t, d, { dist: 9.0, yaw: -0.3, ty: -0.8, push: 0.4, fov: 40 }); });
// 7 Once, I asked Mister Pell what happens to a kid who leaves without a pass.
const atDesk = (fp = 'smile', fm = 'flat') => { cls(); chalk(['GOOD MORNING']); const p = A(t1, PDESK[0], PDESK[1], PI, 0); face(p, fp); const m = stand(milo, 609.6, 2.4, -0.35, fm); return [p, m]; };
S(7, (t, d) => { const [p, m] = atDesk('smile', 'flat'); m.neck.rotation.x = -0.15; push([619.4, 6.6, 4.4, 608.4, 4.8, 5.4, 44], [618.6, 6.4, 4.6, 608.4, 4.8, 5.4, 44], t, d); });
// 8 He stopped smiling. The grown-ups always do, when you ask that.
S(8, (t, d) => { const [p] = atDesk(t > 0.25 ? 'flat' : 'smile', 'flat'); p.neck.rotation.x = 0.12; cu(p, t, d, { dist: 9.6, yaw: 0.3, push: 0.6, ty: -0.4, fov: 34 }); });

// 9 Nobody leaves without a pass, Milo. Nobody.
S(9, (t, d) => { const [p] = atDesk('flat', 'flat'); p.neck.rotation.x = 0.15; cu(p, t, d, { dist: 8.4, yaw: 0.2, push: 1.0, ty: -0.3, fov: 34 }); });
// 10 Zara says a boy tried it once. A long time ago.
S(10, (t, d) => { cls(); chalk(['GOOD MORNING']); klass({ all: 'flat' }); zara.neck.rotation.y = 0.3; milo.neck.rotation.y = -0.45; const h = headP(zara); push([627.6, 6.6, -8.6, h.x, h.y - 0.6, h.z, 40], [627.0, 6.4, -8.2, h.x, h.y - 0.6, h.z, 40], t, d); });
// 11 His coat is still in the lost and found. Nobody ever came back for it.
S(11, (t, d) => { cls(); chalk(['GOOD MORNING']); klass({ all: 'flat' }); zara.neck.rotation.y = 0.3; kcu('zara', t, d, { dist: 7.6, yaw: 0.6, push: 0.4 }); });
S(11, (t, d) => { HD(0.3); push([711.0, 5.6, 0.4, 709.0, 5.2, 8.6, 46], [710.6, 5.4, 1.4, 709.0, 5.2, 8.6, 46], t, d); }, 'lost');
// 12 Then, last Tuesday, in the middle of math, I heard somebody crying in the hallway.
S(12, (t, d) => { cls(); chalk(['7 x 8 = ?']); klass({ all: 'flat' }); const p = pellFront('flat', 613.6, 7.4, PI + 0.25); pointP(p, -1.1); push([626.4, 8.2, -13.0, 615.6, 6.2, 8.0, 44], [626.0, 8.0, -12.0, 615.6, 6.2, 8.0, 44], t, d); });
S(12, (t, d) => { cls(); chalk(['7 x 8 = ?']); klass({ all: 'flat', milo: 'shock' }); milo.neck.rotation.y = -0.7 * ramp(t, 0.2, 0.4); kcu('milo', t, d, { dist: 7.6, yaw: -0.7, push: 0.5 }); }, 'crying');
// 13 I knew that cry. It was Mochi.
S(13, (t, d) => { cls(); chalk(['7 x 8 = ?']); klass({ all: 'flat' }); push([614.0, 6.4, -9.0, 606.0, 4.8, -20.0, 44], [613.0, 6.0, -11.0, 606.0, 4.8, -20.0, 44], t, d); });
S(13, (t, d) => { HD(0.15); push([700.2, 5.2, -1.0, 740, 4.2, 2.0, 46], [702.4, 5.1, -0.8, 740, 4.2, 2.0, 46], t, d); }, 'Mochi');
// 14 Milo? Milo, where are you?  (nobody is there)
S(14, (t, d) => { HD(0.2); push([735.8, 6.2, 5.2, 700, 4.0, -2.0, 50], [733.4, 6.0, 4.6, 700, 4.0, -2.0, 50], t, d); });
// 15 I put my hand up. Then I remembered. My hands were empty.
S(15, (t, d) => { cls(); chalk(['7 x 8 = ?']); klass({ all: 'flat', milo: 'sad' }); handUpS(milo, ramp(t, 0, 0.6) * (1 - ramp(t, 1.5, 0.4)) ** 2, -2.6); kcu('milo', t, d, { dist: 9.4, yaw: -0.7, push: 0.4, ty: 0.4 }); });
S(15, (t, d) => { cls(); chalk(['7 x 8 = ?']); klass({ all: 'flat', milo: 'sad' }); emptyHands(milo, 1); milo.neck.rotation.x = 0.4 * ramp(t, 0, 0.5); kcu('milo', t, d, { dist: 7.0, yaw: -0.75, push: 0.3, ty: -1.6, up: 1.2, fov: 44 }); }, 'hands');
// 16 So I stood up. And I walked out the door.
S(16, (t, d) => { cls(); chalk(['7 x 8 = ?']); klass({ all: 'flat' }, ['milo']); const c = stand(milo, 621.9, -5.7, -0.6, 'flat'); c.root.position.y = 0.3 - 0.9 * (1 - ramp(t, 0, 0.5)); kcu('milo', t, d, { dist: 9.4, yaw: -0.3, push: 0.4, ty: 0.2 }); });
S(16, (t, d) => { cls(); chalk(['7 x 8 = ?']); klass({ all: 'shock' }, ['milo']); for (const k of ['dash', 'zara', 'k1', 'k2']) KID[k]().neck.rotation.y = (SEATS[k][0] < 620 ? -0.38 : 0.38) * (k === 'zara' ? 0.6 : 1);
  const u = Math.min(1, t / 2.2), x = lerp(621.9, 620.4, Math.min(1, u * 3)), z = -5.5 - 6.0 * u; const c = stand(milo, x, z, PI, 'flat'); walkP(c, t, 5, 0.35); push([620.2, 9.6, 8.2, 620.0, 3.0, -12.0, 50], [620.2, 9.2, 7.6, 620.0, 3.0, -12.0, 50], t, d); }, 'walked');
// 17 Milo, don't!
S(17, (t, d) => { cls(); chalk(['7 x 8 = ?']); klass({ all: 'shock' }, ['milo']); const p = pellFront('shock', 613.6, 7.0, PI + 0.2); armFwd(p, 'aR', 1, 0.05); p.aR.el.rotation.x = -0.15; cu(p, t, d, { dist: 9.8, yaw: -0.2, push: 0.6, ty: -0.6 }); });
// 18 The door clicked shut behind me. The crying stopped. The hallway was empty.
S(18, (t, d) => { HD(0.1); const c = stand(milo, 737.0, 5.6, PI, 'flat'); c.neck.rotation.y = sin(t * 1.2) * 0.25; push([737.4, 5.4, -1.8, 737.0, 4.6, 6.4, 44], [737.3, 5.3, -1.2, 737.0, 4.6, 6.4, 44], t, d); });
S(18, (t, d) => { HD(0.15); stand(milo, 737.0, 4.4, -PI / 2 - 0.3, 'flat'); push([742.4, 11.6, -6.6, 714.0, 2.0, 2.0, 52], [741.6, 11.2, -6.2, 714.0, 2.0, 2.0, 52], t, d); }, 'hallway');
// 19 I walked past the trophy case. Past the water fountain. Past the bake sale poster.   (lap 1)
const lap = (t, x0, k, f = 'flat', v = 2.2) => { HD(k); const x = x0 + t * v; hallWalk(milo, x, t, f); return x; };
S(19, (t, d) => { const x = lap(t, 700.2, 0.05); sideCam(x, t, d); });
S(19, (t, d) => { const x = lap(t, 711.6, 0.1); sideCam(x, t, d); }, 'water');
S(19, (t, d) => { poster('new'); const x = lap(t, 716.4, 0.12); push([x - 4.6, 5.6, -6.6, x + 2.6, 5.4, PZ, 50], [x - 4.0, 5.6, -6.4, x + 3.0, 5.4, PZ, 50], t, d); }, 'bake');
// 20 And then I walked past the trophy case again.   (lap 2)
S(20, (t, d) => { const x = lap(t, 700.6, 0.25, 'shock'); milo.neck.rotation.y = 0.5; sideCam(x, t, d); });
// 21 Same fountain. Same poster. But the poster was yellow now. And the date said nineteen ninety-four.
S(21, (t, d) => { const x = lap(t, 712.0, 0.3, 'shock', 1.8); milo.neck.rotation.y = 0.55; sideCam(x, t, d); });
S(21, (t, d) => { HD(0.35); poster('y1994'); posterCam(t, d); }, 'poster');
S(21, (t, d) => { HD(0.35); poster('y1994'); dateCam(t, d); }, 'date');
// 22 I ran. Next lap, it said nineteen seventy-nine. The lights got dimmer every time.
S(22, (t, d) => { HD(0.5); const x = 700 + t * 7.0, c = stand(milo, x, -0.4, PI / 2, 'shock'); runP(c, t); push([x + 9.0, 4.8, 3.2, x, 3.6, -0.4, 46], [x + 10.4, 4.8, 3.0, x, 3.6, -0.4, 46], t, d); });
S(22, (t, d) => { HD(0.6); poster('y1979'); dateCam(t, d); }, 'Next');
S(22, (t, d) => { HD(0.75); stand(milo, 728.0, -0.6, PI / 2 + 0.3, 'sad'); push([744.0, 7.4, 4.6, 700, 9.4, -1.0, 46], [744.0, 7.0, 4.6, 700, 10.4, -1.0, 46], t, d); }, 'lights');
// 23 Then I saw him. A boy, sitting against the lockers. Old sneakers. Old sweater. About my age.
const BOYLOOK = Math.atan2(731.4 - 726.6, -6.45 + 0.4);
S(23, (t, d) => { HD(0.8); boy('sad'); const c = stand(milo, 726.6, -0.4, BOYLOOK, 'shock'); push([739.6, 6.4, 4.6, 730.4, 2.6, -5.6, 48], [738.8, 6.2, 4.0, 730.4, 2.6, -5.6, 48], t, d); });
S(23, (t, d) => { HD(0.8); boy('sad'); stand(milo, 726.6, -0.4, BOYLOOK, 'shock'); push([731.6, 4.4, 1.6, 731.4, 2.6, -6.4, 44], [731.6, 4.2, 0.8, 731.4, 2.6, -6.4, 44], t, d); }, 'boy');
S(23, (t, d) => { HD(0.8); boy('sad'); push([733.6, 2.6, -0.4, 731.4, 0.9, -5.4, 40], [733.4, 2.4, -0.9, 731.4, 0.9, -5.4, 40], t, d); }, 'sneakers');
S(23, (t, d) => { HD(0.8); boy('sad'); const h = headP(oldboy); push([h.x + 0.6, h.y - 0.4, h.z + 5.4, h.x, h.y - 0.9, h.z, 40], [h.x + 0.5, h.y - 0.4, h.z + 4.8, h.x, h.y - 0.9, h.z, 40], t, d); }, 'sweater');
// 24 He didn't say a word. He just held up his empty hands. Like me.
S(24, (t, d, w) => { HD(0.8); boy('sad', ramp(t, w('held') - 0.1, 0.6)); const h = headP(oldboy); push([h.x + 0.6, h.y + 0.4, h.z + 10.4, h.x, h.y - 0.9, h.z + 0.8, 54], [h.x + 0.5, h.y + 0.3, h.z + 9.8, h.x, h.y - 0.9, h.z + 0.8, 54], t, d); });
S(24, (t, d) => { HD(0.8); boy('sad', 1); const c = stand(milo, 726.6, -0.4, BOYLOOK, 'sad'); emptyHands(c, ramp(t, 0, 0.4)); c.neck.rotation.x = 0.35; cu(c, t, d, { dist: 7.6, yaw: 0.3, push: 0.4, ty: -1.9, up: 1.6, fov: 42 }); }, 'Like');
// 25 Then I heard footsteps behind me. Slow, grown-up footsteps.
const pellComes = (t, x0 = 703.0, v = 1.6) => { const x = x0 + t * v, p = stand(t1, x, -0.6, PI / 2, 'flat'); walkP(p, t, 3.2, 0.3); return p; };
S(25, (t, d) => { HD(0.9); boy('sad', 1); const c = stand(milo, 726.6, -0.4, -PI / 2 + 0.4 * (1 - ramp(t, 0.3, 0.6)), 'shock'); pellComes(t, 700.0); push([732.2, 6.0, 2.6, 712.0, 4.4, -0.6, 44], [731.6, 5.9, 2.2, 712.0, 4.4, -0.6, 44], t, d); });
S(25, (t, d) => { HD(0.9); const p = pellComes(t + 3, 700.0); const x = p.root.position.x; push([x + 5.4, 1.2, 4.8, x - 0.4, 1.2, -0.6, 44], [x + 5.0, 1.2, 4.4, x - 0.4, 1.2, -0.6, 44], t, d); }, 'Slow');
// 26 It was Mister Pell. Holding a hall pass, soft and yellow, folded about a hundred times.
const pellPass = (f = 'smile', x = 722.4) => { const p = stand(t1, x, -0.6, PI / 2, f); armFwd(p, 'aR', 1, 0.05); holdPass(p, P_PELL, 'aR', -0.45, 0.12, 1.12, 0.42); return p; };
S(26, (t, d) => { HD(0.85); boy('sad', 1); stand(milo, 726.6, -0.4, -PI / 2, 'shock'); const p = pellPass('flat'); cu(p, t, d, { dist: 10.4, yaw: -0.9, push: 0.6, ty: -0.8 }); });
const passCu = (t, d, dy = 0, D = 4.2) => { const P = P_PELL.position, ry = t1.root.rotation.y - 0.7; push([P.x + sin(ry) * D, P.y + dy + 0.05, P.z + cos(ry) * D, P.x, P.y + dy + 0.1, P.z, 34], [P.x + sin(ry) * D * 0.82, P.y + dy + 0.05, P.z + cos(ry) * D * 0.82, P.x, P.y + dy + 0.1, P.z, 34], t, d); };
S(26, (t, d) => { HD(0.85); pellPass('smile'); passCu(t, d); }, 'soft');
// 27 The name on it was his. The year was nineteen seventy-nine.
S(27, (t, d) => { HD(0.85); pellPass('smile'); passCu(t, d, 0.03, 3.6); });
S(27, (t, d) => { HD(0.85); pellPass('smile'); passCu(t, d, -0.15, 3.0); }, 'year');
// 28 I never used it. I was saving it for something important.
S(28, (t, d) => { HD(0.8); boy('sad', 1); stand(milo, 726.6, -0.4, -PI / 2, 'flat'); const p = pellPass('smile'); p.neck.rotation.x = 0.15; cu(p, t, d, { dist: 8.4, yaw: -0.95, push: 0.5, ty: -0.5 }); });
// 29 He held it up high, he took my hand, and the very next door was our classroom.
S(29, (t, d) => { HD(0.8 * (1 - ramp(t, 0.4, 1.2))); boy('sad', 1); const p = stand(t1, 722.4, -0.6, PI / 2, 'smile'); handUpS(p, ramp(t, 0, 0.5), -2.7); holdPass(p, P_PELL, 'aR', -1.0, 0.05); stand(milo, 726.6, -0.4, -PI / 2, 'shock');
  const h = headP(p); push([h.x + 4.2, h.y - 1.2, h.z + 7.4, h.x + 0.2, h.y + 1.0, h.z, 50], [h.x + 3.8, h.y - 1.2, h.z + 6.8, h.x + 0.2, h.y + 1.2, h.z, 50], t, d); });
S(29, (t, d) => { HD(0.3 * (1 - ramp(t, 0, 1.0))); const x = 728.6 + t * 1.6; handInHand(x, t); push([x + 11.0, 5.6, -0.4, x, 4.6, -0.6, 50], [x + 10.4, 5.5, -0.4, x, 4.6, -0.6, 50], t, d); }, 'took');
S(29, (t, d) => { HD(0); const m = stand(milo, 734.4, 5.0, 0, 'flat'); const p = stand(t1, 739.65, 5.0, 0, 'smile'); handUpS(p, 1, -2.7); holdHands(p, m); holdPass(p, P_PELL, 'aR', 0, 0.05); push([737.0, 7.0, -4.4, 737.0, 5.4, 8.6, 48], [737.0, 6.8, -3.6, 737.0, 5.4, 8.6, 48], t, d); }, 'next');
// 30 And Mochi? She was in her own class the whole time. She never left her seat. She never cried.
const mochiClass = () => { cls(); chalk(['A B C', ['1 2 3', '#ffe27a', 1]]); for (const k of ['mochi', 'k1', 'k2']) { const c = seat(k); face(c, k === 'mochi' ? 'happy' : 'smile'); } };
S(30, (t, d) => { mochiClass(); push([628.4, 9.4, -13.0, 617.0, 5.6, 6.0, 46], [627.8, 9.0, -12.0, 617.0, 5.6, 6.0, 46], t, d); });
S(30, (t, d) => { mochiClass(); mochi.neck.rotation.z = sin(t * 2) * 0.06; kcu('mochi', t, d, { dist: 7.6, yaw: 0.2, push: 0.6 }); }, 'never');
// 31 Mister Pell sat back down at his desk, like nothing had happened.
S(31, (t, d) => { cls(); chalk(['7 x 8 = 56']); klass({ all: 'flat' }); pellSits('smile'); push([624.0, 8.6, -12.8, 608.6, 4.2, 7.0, 44], [623.0, 8.2, -11.6, 608.6, 4.2, 7.0, 44], t, d); });
// 32 Page forty-two, everybody.
const pellBook = (f = 'smile') => { const c = pellSits(f); MATHBK.visible = true; MATHBK.position.set(PSIT[0], 2.725, 5.9); MATHBK.rotation.y = PI; c.neck.rotation.x = 0.1; return c; };
S(32, (t, d) => { cls(); chalk(['7 x 8 = 56']); klass({ all: 'flat' }); const c = pellBook('happy'); cu(c, t, d, { dist: 8.6, yaw: 0.3, push: 0.5, ty: -0.8 }); });
// 33 But that was his only pass. He saved it for forty-seven years. Now he can never leave the classroom during school. Not even for lunch.
S(33, (t, d) => { cls(); pellBook('smile'); layPass(P_USED, 609.3, 2.725, 5.2, PI - 0.15); const P = P_USED.position; push([P.x - 0.3, P.y + 2.7, P.z - 1.9, P.x, P.y, P.z, 38], [P.x - 0.25, P.y + 2.3, P.z - 1.6, P.x, P.y, P.z, 38], t, d); });
S(33, (t, d) => { cls(); chalk(['READ PAGE 42']); klass({ all: 'flat' }); pellBook('smile'); layPass(P_USED, 609.3, 2.725, 5.2, PI - 0.15); push([607.4, 8.8, -18.4, 607.6, 4.2, 8.0, 40], [607.4, 8.4, -17.0, 607.6, 4.2, 8.0, 38], t, d); }, 'Now');
S(33, (t, d) => { cls(); chalk(['READ PAGE 42']); klass({ all: 'flat' }); const c = pellBook('flat'); c.neck.rotation.y = -0.45; layPass(P_USED, 609.3, 2.725, 5.2, PI - 0.15); cu(c, t, d, { dist: 9.0, yaw: -0.35, push: 0.5, ty: -0.6 }); }, 'lunch');
// 34 So every day, I bring him half my sandwich.
S(34, (t, d) => { cls(); chalk(['READ PAGE 42']); const c = pellBook(t > 0.9 ? 'happy' : 'smile'); const m = stand(milo, 610.9, 2.9, -0.3, 'smile'); SANDW.visible = true; SANDW.position.set(608.7, 2.725, 4.95); SANDW.rotation.y = 0.4;
  m.root.updateMatrixWorld(true); const tgt = new THREE.Vector3(608.64, 3.6, 4.1).lerp(new THREE.Vector3(608.6, 4.0, 3.7), 1 - ramp(t, 0, 0.7)); reach(m, m.aL, tgt, [0, -0.85, 0], [0.8, -0.6, -0.1]);
  push([601.8, 6.2, -0.6, 609.0, 4.4, 4.6, 46], [602.4, 6.0, -0.2, 609.0, 4.4, 4.6, 46], t, d); });
S(34, (t, d) => { cls(); chalk(['READ PAGE 42']); pellBook('happy'); SANDW.visible = true; SANDW.position.set(608.7, 2.725, 4.95); SANDW.rotation.y = 0.4; push([610.2, 6.2, 1.2, 608.4, 3.0, 5.2, 40], [610.0, 5.8, 1.6, 608.4, 3.0, 5.2, 40], t, d); }, 'sandwich');
// 35 And Dash still keeps his pass in the plastic sleeve. But yesterday, I caught him staring at the hallway door. Listening.
S(35, (t, d) => { cls(); chalk(['READ PAGE 42']); klass({ all: 'flat' }, ['dash']); const c = dashSleeve(1, 'smile'); kcu('dash', t, d, { dist: 9.4, yaw: -0.35, ty: -1.0, push: 0.5, fov: 40 }); });
const DOORLOOK = Math.atan2(606 - 621.4, -20 + 1.2);
const dashStares = () => { cls(); chalk(['READ PAGE 42']); klass({ all: 'flat' }, ['dash']); const c = stand(dash, 621.4, -1.2, DOORLOOK, 'flat'); armFwd(c, 'aR', 0.55, 0.08); holdPass(c, P_DASH, 'aR', 0, 0.3); SLEEVE.visible = true; SLEEVE.position.copy(P_DASH.position); SLEEVE.quaternion.copy(P_DASH.quaternion); return c; };
S(35, (t, d) => { const c = dashStares(); cu(c, t, d, { dist: 9.0, yaw: 0.75, push: 0.6, ty: -0.7 }); }, 'yesterday');
S(35, (t, d) => { dashStares(); push([625.2, 8.2, 1.4, 606.0, 3.4, -20.0, 40], [623.2, 7.8, -1.8, 606.0, 3.4, -20.0, 40], t, d); }, 'Listening');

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
  propsReset(); props2Reset(); smartReset(); rollReset(); photoReset(); hallReset();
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
