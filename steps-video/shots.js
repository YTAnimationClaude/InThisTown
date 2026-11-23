// ====================== A MILLION STEPS: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth, off = 0) => shots.push({ t: word ? WT(i, word, nth) - 0.05 + off : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });
const PORCH = 1.2, MX = -24, ROAD = 0.13, WALK = 0.3;
const nsteps = (t, f) => Math.floor(Math.max(0, t) * f / PI + 0.5);                          // footfalls so far in a walk cycle of frequency f
// insert on a shoe counter: camera above and in front of the toe. `p` is a fixed point (not the swinging foot) when the wearer is walking
function shoeCam(c, t, d, o = {}) { const ry = c.root.rotation.y + (o.yaw ?? 0.3), p = o.p || ctrPos(c), D = (o.dist ?? 3.8) - eo(t / d) * (o.push ?? 0.4), el = o.el ?? 0.9; cam([p.x + sin(ry) * D * Math.cos(el), p.y + D * sin(el), p.z + cos(ry) * D * Math.cos(el), p.x, p.y + (o.ty ?? 0), p.z, o.fov ?? 30]); }
const toeOf = (c, y) => { const ry = c.root.rotation.y; return new THREE.Vector3(c.root.position.x + cos(ry) * 0.5 + sin(ry) * 0.8, y + 0.3, c.root.position.z - sin(ry) * 0.5 + cos(ry) * 0.8); };
const still = (c) => { c.body.position.y = 2; c.neck.rotation.z = 0; c.aR.sh.rotation.z = 0.1; c.aL.sh.rotation.z = -0.1; };         // no idle bob at all (Mister Pell has stopped)
const wave = (c, t, arm = 'aR') => { const s = arm === 'aR' ? 1 : -1; c[arm].sh.rotation.set(0, 0, s * (2.05 + sin(t * 9) * 0.12)); c[arm].el.rotation.z = s * (0.15 + sin(t * 9) * 0.25); };
// ---------- Milo's house, inside ----------
function sitIn(c, t) { Fl(c, 389.6, 2.88, 2.42, 0, 0, 0); sitP(c, 1.5); c.aR.sh.rotation.set(-0.5, 0, 0.1); c.aL.sh.rotation.set(-0.5, 0, -0.1); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.9; }
const ASK = [394.6, 4.4, -1.2];
const talk = (t, mf = 'smile', gf = 'granny') => { sitIn(gran, t); setFace(gran, gf); A(milo, ASK[0], ASK[1], ASK[2], 0); face(milo, mf); };
const twoShot = (t, d) => cam(mixv([394.3, 5.4, 15.0, 392.9, 4.1, 3.4, 58], [394.0, 5.2, 14.2, 392.9, 4.1, 3.4, 58], sm(t / d)));
const cuGran = (t, d, o = {}) => cu(gran, t, d, { dist: 7.6, yaw: 0.25, ...o });
// ---------- Mister Pell at the bus stop ----------
const PELL = [-46.4, -7.5];
const pell = (f = 'flat') => { A(t1, PELL[0], PELL[1], PI / 2, WALK); still(t1); face(t1, f); ctr(t1, 0); return t1; };

// 0 In this town, you only get a million steps.
const M0 = 912440;
const stroll = (t, x0 = 0) => { const x = x0 + t * 2.3; A(milo, x, -8.6, PI / 2, WALK); walkP(milo, t, 6, 0.42); face(milo, 'smile'); ctr(milo, M0 - nsteps(t, 6)); return x; };
S(0, (t, d) => { mood('day'); const x = stroll(t); cam([x + 12, 3.7, -4.4, x + 0.3, 2.6, -8.6, 50]); });
// 1 You see, there's a little counter on your shoe. Every step you take, it goes down by one.
S(1, (t, d) => { mood('day'); const t2_ = t + LN[1].start - LN[0].start, x = stroll(t2_); shoeCam(milo, t, d, { p: toeOf(milo, WALK), dist: 7.6, push: 1.6, yaw: 0.35, el: 0.8 }); });
S(1, (t, d) => { mood('day'); const t2_ = t + WT(1, 'Every') - LN[0].start, x = stroll(t2_); shoeCam(milo, t, d, { p: toeOf(milo, WALK), dist: 5.6, push: 0.3, yaw: 0.25, el: 0.95 }); }, 'Every');
// 2 And when it hits zero, you stop. Right where you are. For good.
const lastSteps = (t, tz, c, x1, z, ry, y, n0 = 3, f = 7.2) => { const k = Math.min(0, t - tz), n = Math.min(n0, Math.max(0, Math.ceil(-k * f / PI - 1e-6))); A(c, x1 + k * 2.4 * sin(ry), z + k * 2.4 * cos(ry), ry, y); if (k < 0) walkP(c, k, f, 0.42); else still(c); ctr(c, n); return n; };
S(2, (t, d, W) => { mood('day'); lastSteps(t, W('zero') + 0.12, t1, PELL[0], PELL[1], PI / 2, WALK); face(t1, 'smile'); shoeCam(t1, t, d, { p: toeOf(t1, WALK), dist: 5.2, push: 0.6, yaw: 0.3, el: 0.85 }); });
S(2, (t, d) => { mood('day'); pell('shock'); cam(mixv([-38.6, 5.0, 4.0, -45.1, 4.0, -8.6, 50], [-39.2, 4.8, 3.0, -45.1, 4.0, -8.6, 50], sm(t / d))); }, 'Right');
// 3 Mister Pell ran out at the bus stop. He's been waiting for the nine fifteen for six years.
S(3, (t, d) => { mood('day'); pell(); cam(mixv([-41.0, 5.6, 5.4, -45.0, 4.5, -8.6, 52], [-41.4, 5.4, 4.4, -45.0, 4.5, -8.6, 52], sm(t / d))); });
const YEARS = ['day', 'dusk', 'night', 'dawn', 'rain', 'day', 'dusk', 'night', 'dawn', 'day'];
S(3, (t, d) => { mood(YEARS[Math.min(YEARS.length - 1, Math.floor(t / d * YEARS.length))]); pell(); cam(mixv([-37.2, 4.8, -2.4, -46.0, 4.3, -7.6, 46], [-37.8, 4.7, -2.9, -46.0, 4.3, -7.6, 46], sm(t / d))); }, "He's");
// 4 Any minute now.
S(4, (t, d) => { mood('day'); pell(); cu(t1, t, d, { dist: 8.0, yaw: -0.45, up: 0.3, ty: -0.25, push: 0.5 }); });
// 5 So nobody here wastes a step. Zara counts every single one.
const STAT = [[painter, 9, -7.9, -1.1], [k2, 14.5, -9.6, -0.9], [t2, 20.5, -7.9, -1.3], [k1, 26, -9.6, -1.0], [mom, 31.5, -7.9, -1.2]];
S(5, (t, d) => { mood('day'); shadowHalf = 40; STAT.forEach(([c, x, z, ry], i) => { A(c, x, z, ry, WALK); still(c); face(c, 'smile'); c.neck.rotation.y = sin(t * 1.6 + i * 1.3) * 0.5; }); cam(mixv([-3.0, 8.8, -4.0, 15, 2.3, -8.7, 46], [-2.2, 8.4, -4.4, 15, 2.3, -8.7, 46], sm(t / d))); });
const ZN = 870000;
const zaraWalk = (t) => { const z = -6.9 - t * 2.2; A(zara, 84, z, PI, WALK); walkP(zara, t, 5.6, 0.36); face(zara, 'smile'); zara.neck.rotation.x = 0.42; ctr(zara, ZN + 22 - nsteps(t, 5.6)); return z; };
S(5, (t, d) => { mood('day'); const z = zaraWalk(t); cam([84 - 7.5, 4.3, z - 7.4, 84 - 0.4, 3.0, z - 0.6, 48]); }, 'Zara');
// 6 School is four hundred and twelve. Exactly.
const zaraDoor = (f = 'happy') => { A(zara, 84, -16.9, 0, WALK); face(zara, f); ctr(zara, ZN); };
S(6, (t, d) => { mood('day'); zaraDoor(); spread(zara, 0.4); cu(zara, t, d, { dist: 9.6, yaw: 0.2, fov: 40, ty: -0.3 }); });
S(6, (t, d) => { mood('day'); zaraDoor(); shoeCam(zara, t, d, { dist: 4.0, yaw: 0.2 }); }, 'Exactly');
// 7 The mailman never leaves the road. He just throws.
const MAILX = -53, TGT = [-56.6, 1.9, -17.9];
const throwing = (t, t0) => { A(mail, MAILX, 0, PI, ROAD); face(mail, 'stache'); const k = (t - t0) / 0.32, wind = sm((t - t0 + 0.5) / 0.4) * (1 - sm(k)); mail.aR.sh.rotation.set(-2.9 * wind - 1.3 * sm(k) * (1 - sm((t - t0 - 0.7) / 0.5)), 0, 0.15); mail.aR.el.rotation.x = -0.3 * wind;
  const L = LETTERS[0]; if (k < 0) { mail.aR.el.updateWorldMatrix(true, false); const p = mail.aR.el.localToWorld(new THREE.Vector3(0, -1.5, 0)); L.visible = true; L.position.copy(p); L.rotation.set(0, PI, 0.3); }
  else { const u = Math.min(1, (t - t0) / 0.9), a = new THREE.Vector3(MAILX - 1.4, 5.4, -1.2), b = new THREE.Vector3(...TGT); L.visible = true; L.position.lerpVectors(a, b, u); L.position.y += 4 * u * (1 - u) * 4.2; L.rotation.set(u < 1 ? t * 14 : 0.5, 0.4, u < 1 ? t * 9 : 0.3); } };
S(7, (t, d, W) => { mood('day'); shadowHalf = 40; throwing(t, W('throws') - 0.1); cam(mixv([MAILX + 1.4, 6.6, 10.6, MAILX - 2.2, 3.6, -8, 52], [MAILX + 1.0, 6.4, 9.6, MAILX - 2.2, 3.6, -8, 52], sm(t / d))); });
// 8 Close enough.
S(8, (t, d) => { mood('day'); A(mail, MAILX, 0, PI, ROAD); face(mail, 'stache'); const L = LETTERS[0]; L.visible = true; L.position.set(...TGT); L.rotation.set(0.5, 0.4, 0.3); mail.aR.sh.rotation.set(0, 0, 0.5); mail.aL.sh.rotation.set(0, 0, -0.5); cu(mail, t, d, { dist: 7.8, yaw: 0.2, ty: -0.3 }); });
// 9 My little sister Mochi makes me pull her everywhere in a wagon.
const wagonRide = (t, rider, x0, z, dir, y, f = 5, v = 2.3, n0 = 911800) => { const ry = dir > 0 ? PI / 2 : -PI / 2, x = x0 + dir * t * v; const hand = puller(milo, x, y, z, ry, t, f, 0.42); wagon(x, y, z, ry, hand); ride(rider, x, y, z, ry); ctr(milo, n0 - nsteps(t, f)); return x; };
S(9, (t, d) => { mood('day'); const x = wagonRide(t, mochi, -6, -2, 1, ROAD); face(milo, 'flat'); face(mochi, 'happy'); mochi.aR.sh.rotation.set(-0.5, 0, 0.1); mochi.aL.sh.rotation.set(-0.5, 0, -0.1); cam([x + 14.5, 5.0, 2.2, x + 2.6, 2.6, -2.7, 50]); });
// 10 Faster!
S(10, (t, d) => { mood('day'); const x = wagonRide(t + 3, mochi, -6, -2, 1, ROAD); face(milo, 'flat'); face(mochi, 'happy'); armsUpP(mochi, 1, sin(t * 16) * 0.12); cam([x + 6.2, 4.6, 3.4, x - 0.5, 3.6, -2.2, 44]); });
// 11 And Dash runs. Everywhere. He's already down to half.
const DN = 500003;
const dashRun = (t, x0, z, dir, n0 = DN) => { const x = x0 + dir * t * 9; A(dash, x, z, dir > 0 ? PI / 2 : -PI / 2, z < -6.4 ? WALK : ROAD); runP(dash, t, 12); face(dash, 'cool'); ctr(dash, n0 - nsteps(t, 12)); return x; };
S(11, (t, d) => { mood('day'); const x = dashRun(t, 96, 2.2, 1); cam([x + 7, 4.4, 12.5, x + 1.6, 3.2, 2.2, 52]); });
S(11, (t, d) => { mood('day'); const x = dashRun(t + 1.5, 40, -2.4, -1, DN - 2); cam([x - 12, 3.6, -0.6, x, 3.3, -2.4, 46]); }, 'Everywhere');
S(11, (t, d) => { mood('day'); const x = dashRun(t + 3, 40, -2.4, -1, DN - 3); shoeCam(dash, t, d, { p: toeOf(dash, ROAD), dist: 7.6, push: 0.4, yaw: 0.22, el: 0.42, ty: 0.25, fov: 32 }); }, "He's");
// 12 Worth it!
S(12, (t, d) => { mood('day'); const x = dashRun(t + 5, 40, -2.4, -1, DN - 30); armsUpP(dash, 1, sin(t * 14) * 0.1); face(dash, 'cool'); cam([x - 8.6, 4.5, 2.2, x - 0.4, 4.4, -2.4, 42]); });
// 13 Me? I had plenty. Nine hundred thousand and something. I never even looked.
const HOMEW = [MX + 2.2, -8.6];
const miloHome = (f = 'happy') => { A(milo, HOMEW[0], HOMEW[1], 0, WALK); face(milo, f); ctr(milo, 912204); };
S(13, (t, d) => { mood('day'); miloHome(); spread(milo, 0.5); cu(milo, t, d, { dist: 7.2, push: 0.3 }); });
S(13, (t, d) => { mood('day'); miloHome(); shoeCam(milo, t, d, { dist: 4.2, yaw: 0.25 }); }, 'Nine');
S(13, (t, d) => { mood('day'); miloHome(t > 0.5 ? 'blink' : 'happy'); milo.neck.rotation.set(-0.3, 0.3, 0.08); spread(milo, 0.4); wide(milo, t, d, 11, { yaw: 0.25 }); }, 'I', 1);
// 14 Then one night, Grandma left her shoes by the door. And I saw her number. Two hundred and twelve.
const SHOE = [395.7, 0.04, -6.3];
const shoesIn = () => { GSHOES.visible = true; GSHOES.position.set(...SHOE); GSHOES.rotation.y = 0.12; };
const miloSees = (t, k = 1) => { A(milo, 398.2, lerp(2.6, -1.4, k), PI, 0); face(milo, k >= 1 ? 'shock' : 'smile'); if (k < 1) walkP(milo, t, 5, 0.35); else milo.neck.rotation.x = 0.5; };
S(14, (t, d) => { mood('inside'); shoesIn(); miloSees(t, sm(t / (d - 0.3))); cam(mixv([396.6, 6.4, 11.5, 396.2, 2.4, -4, 50], [396.4, 6.0, 10, 396.2, 2.2, -4.4, 50], sm(t / d))); });
S(14, (t, d) => { mood('inside'); shoesIn(); miloSees(t); cam(mixv([394.4, 4.6, -0.2, 395.7, 0.5, -6.1, 40], [394.6, 4.0, -1.2, 395.7, 0.5, -6.1, 40], sm(t / d))); }, 'And');
S(14, (t, d) => { mood('inside'); shoesIn(); miloSees(t); const p = wpos(GCTR.grp); cam(mixv([p.x + 0.5, p.y + 3.3, p.z + 2.6, p.x, p.y, p.z, 30], [p.x + 0.35, p.y + 2.7, p.z + 2.1, p.x, p.y, p.z, 30], eo(t / d))); }, 'Two');
// 15 You can't share steps. You can't give them away. Believe me, I asked.
const NOTE = [74, -8.4];
S(15, (t, d) => { mood('day'); A(milo, NOTE[0] - 1.5, NOTE[1] - 0.2, PI - 0.25, WALK); face(milo, 'sad'); milo.neck.rotation.x = -0.35; cam(mixv([74.6, 5.0, 3.4, 73.6, 6.0, -12.4, 46], [74.4, 5.2, 1.8, 73.6, 6.2, -12.4, 46], sm(t / d))); });
S(15, (t, d) => { mood('day'); A(milo, NOTE[0] - 1.5, NOTE[1] - 0.2, 0.1, WALK); face(milo, 'flat'); spread(milo, 0.45); cu(milo, t, d, { dist: 7.4, yaw: 0.1, push: 0.5 }); }, 'Believe');
// 16 So I did the math. The kitchen and back is thirty. The mailbox is forty-four. She had about a week.
const MP = [395.6, 0.08, 1.2];
const maths = (f = 'flat') => { MATHP.visible = true; MATHP.position.set(...MP); A(milo, MP[0], -3.4, 0, 0); face(milo, f); milo.neck.rotation.x = 0.45; ctr(milo, 912198); };
S(16, (t, d) => { mood('inside'); maths(); cam(mixv([398.6, 9.4, 11, 395.6, 1.6, -0.6, 44], [398.0, 8.8, 10, 395.6, 1.6, -0.6, 44], sm(t / d))); });
S(16, (t, d) => { mood('inside'); maths(); cam(mixv([MP[0], 11.6, MP[2] + 1.6, MP[0], 0, MP[2] - 0.15, 44], [MP[0], 10.6, MP[2] + 1.4, MP[0], 0, MP[2] - 0.15, 44], eo(t / d))); }, 'The', 1);
S(16, (t, d) => { mood('inside'); maths('sad'); milo.neck.rotation.x = 0.1; cu(milo, t, d, { dist: 7.2, yaw: 0.1, push: 0.7 }); }, 'She');
// 17 And I made a plan. I would do her walking for her.
S(17, (t, d) => { mood('inside'); maths('smile'); milo.neck.rotation.x = 0; cu(milo, t, d, { dist: 6.8, yaw: -0.1, push: 0.3 }); });
S(17, (t, d) => { mood('inside'); maths('happy'); milo.neck.rotation.x = -0.1; armsUpP(milo, ramp(t, 0.1, 0.3) * 0.9, sin(t * 9) * 0.08); wide(milo, t, d, 11.5, { yaw: 0.15, up: -1.4 }); }, 'I', 1);
// 18 I brought her tea. I got the mail. I pulled her to the bakery in Mochi's wagon.
S(18, (t, d) => { mood('inside'); talk(t, 'happy'); milo.aR.sh.rotation.set(-1.25, 0, 0.05); milo.aR.el.rotation.x = -0.2; onHand(milo, CUP); gran.aR.sh.rotation.x = -1.1; twoShot(t, d); });
const MBOX = [MX + 4.4, -10.9];
S(18, (t, d) => { mood('day'); A(milo, MBOX[0] - 2.9, -8.4, 0.1, WALK); face(milo, 'happy'); milo.aR.sh.rotation.set(-2.8, 0, 0.3); milo.aR.el.updateWorldMatrix(true, false); LETTERS.slice(0, 2).forEach((L, i) => { const p = milo.aR.el.localToWorld(new THREE.Vector3(i * 0.16 - 0.08, -1.5, i * 0.12)); L.visible = true; L.position.copy(p); L.rotation.set(0, 0.1, i ? -0.25 : 0.15); });
  const h = headP(milo); cam(mixv([h.x + 2.4, h.y + 0.6, h.z + 9.6, h.x + 0.7, h.y + 0.5, h.z, 42], [h.x + 2.1, h.y + 0.6, h.z + 8.8, h.x + 0.7, h.y + 0.5, h.z, 42], eo(t / d))); }, 'I', 1);
const granRide = (t, f = 'granny') => { const x = wagonRide(t, gran, 8, -2.6, 1, ROAD, 5.6, 2.6, 911020); face(milo, 'happy'); setFace(gran, f); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); return x; };
S(18, (t, d) => { mood('day'); shadowHalf = 40; const x = granRide(t); cam([x + 13, 5.6, 8.2, x + 2.2, 3.4, -4.6, 52]); }, 'I', 2);
// 19 Faster!
S(19, (t, d) => { mood('day'); const x = granRide(t + 3.2, 'grannyjoy'); armsUpP(gran, 1, sin(t * 15) * 0.12); cam([x + 6.2, 4.7, 3.0, x - 0.5, 3.7, -2.8, 44]); });
// 20 I was burning through mine twice as fast. I didn't care.
S(20, (t, d) => { mood('day'); const x = granRide(t + 5); shoeCam(milo, t, d, { p: toeOf(milo, ROAD), dist: 5.4, push: 0.6, yaw: 0.5, el: 0.85 }); });
S(20, (t, d) => { mood('day'); const x = granRide(t + 7.5); const h = headP(milo); cam([x + 4.9 + 7, 4.4, -4.1 + 2.6, x + 4.9, 4.2, -4.1, 40]); }, 'I', 1);
// 21 And it worked. Ten days later, she still had two hundred and twelve. I thought she'd be happy.
S(21, (t, d) => { mood('inside'); talk(t, 'happy'); spread(milo, 0.5); cu(milo, t, d, { dist: 7, yaw: 0.2 }); });
S(21, (t, d) => { mood('inside'); talk(t, 'happy'); shoeCam(gran, t, d, { dist: 4.2, yaw: 0.25, el: 0.75 }); }, 'Ten', 0, 0.5);
S(21, (t, d) => { mood('inside'); talk(t, 'smile', 'grannysad'); gran.neck.rotation.x = 0.32; twoShot(t, d); }, 'I');
// 22 Milo. What do you think these are for?
S(22, (t, d, W) => { mood('inside'); talk(t, 'smile', 'grannysad'); const k = ramp(t, 0.05, 0.4); gran.neck.rotation.set(0.3 * (1 - k), 0.3 * k, 0); if (t > W('What') - 0.1) { gran.aR.sh.rotation.set(-0.9, 0, 0.05); gran.aR.el.rotation.x = -0.15; } cuGran(t, d, { dist: 7.2, yaw: 0.4, ty: -0.2 }); });
// 23 For keeping?
S(23, (t, d) => { mood('inside'); talk(t, 'smile', 'granny'); milo.neck.rotation.z = 0.12; cu(milo, t, d, { dist: 7, yaw: 0.05 }); });
// 24 They're for spending, dear. And I've been saving mine for Saturday.
S(24, (t, d) => { mood('inside'); talk(t, 'flat', 'granny'); gran.neck.rotation.y = 0.3; cuGran(t, d, { dist: 6.8, yaw: 0.4 }); });
S(24, (t, d) => { mood('inside'); talk(t, 'shock', 'grannyjoy'); gran.neck.rotation.y = 0.3; gran.aR.sh.rotation.set(-1.3, 0, 0.2); gran.aR.el.rotation.x = -0.7; twoShot(t, d); }, 'And');
// ---------- the Saturday dance ----------
const SQ = [56, -12.4];                                                                         // middle of the dance floor
const drummer = (t, on = 1) => { A(painter, 56, -18.9, 0, 0.6); face(painter, 'happy'); for (const [l, s] of [[painter.aR, 0], [painter.aL, PI]]) { l.sh.rotation.set(-0.95, 0, 0); l.el.rotation.x = -0.25 - 0.3 * on * Math.max(0, sin(t * 9 + s)); } painter.neck.rotation.z = sin(t * 4.5) * 0.08 * on; };
// everyone seated around the square, tapping one foot in time
const seated = (t, who = [milo, gran, zara, dash, mochi]) => { const k = Math.max(0, sin(t * 9)); const put = { milo: [46.5, -16.5, PI / 2], gran: [46.5, -12.0, PI / 2], zara: [65.5, -12.0, -PI / 2], dash: [65.5, -16.5, -PI / 2], mochi: [51.6, -16.8, 0], mom: [60.4, -16.8, 0] };
  for (const c of who) { const [x, z, ry] = put[c.o.name]; sitOn(c, x, z, ry); tapR(c, k); face(c, 'smile'); c.neck.rotation.z = sin(t * 4.5 + x) * 0.06; } setFace(gran, 'granny'); ctr(zara, ZN - 6400); };
function tapR(c, k) { c.lR.sh.rotation.x = -1.5 - 0.18 * k; c.lR.el.rotation.x = 1.5 + 0.18 * k; c.lR.ft.rotation.x = -0.36 * k; }
const postman = (t) => { A(mail, 52.6, -1.2, PI - 0.3, ROAD); face(mail, 'stache'); };
const dusk = (k = 1) => { mood('dusk'); lights(k, 22); shadowHalf = 44; };
const night = (k = 1) => { mood('night'); lights(k); shadowHalf = 44; };
// 25 Saturday was the town dance. Which is a funny thing to have, in a town where nobody dances. The band plays, and we all sit around the square, and tap one foot. Tapping is free.
S(25, (t, d) => { dusk(); seated(t); drummer(t); postman(t); cam(mixv([57.5, 21, 15, 56, 1.0, -12.5, 58], [57.3, 19, 13, 56, 1.2, -12.8, 58], sm(t / d))); });
S(25, (t, d) => { dusk(); seated(t); drummer(t); cam(mixv([53.0, 4.6, -2.6, 47.9, 3.0, -14.4, 44], [52.4, 4.4, -3.6, 47.9, 3.0, -14.4, 44], sm(t / d))); }, 'Which');
S(25, (t, d) => { dusk(); seated(t); drummer(t); cam(mixv([58.6, 3.8, -9.6, 56, 3.5, -17.2, 46], [58.2, 3.8, -10.4, 56, 3.5, -17.2, 46], sm(t / d))); }, 'The', 1, 0.2);
S(25, (t, d) => { dusk(); seated(t); drummer(t); cam(mixv([58.4, 4.6, -2.6, 63.5, 3.0, -14.4, 44], [59.0, 4.4, -3.6, 63.5, 3.0, -14.4, 44], sm(t / d))); }, 'sit');
S(25, (t, d) => { dusk(); seated(t); drummer(t); shoeCam(zara, t, d, { p: wpos(zara.lR.el).add(new THREE.Vector3(-0.8, -0.9, 0)), dist: 4.6, push: 0.3, yaw: 0.3, el: 0.8 }); }, 'Tapping');
// 26 But Grandma stood up. She walked right out to the middle, and she held out her hand.
const others = (t, f = 'smile') => { seated(t, [zara, dash, mochi]); drummer(t); [zara, dash, mochi].forEach(c => face(c, f)); };
const miloSits = (t, f = 'shock', look = 0) => { seated(t, [milo]); face(milo, f); tapR(milo, 0); milo.neck.rotation.y = look; };
S(26, (t, d) => { dusk(); others(t); miloSits(t, 'shock', -0.5); A(gran, 49.2, -12.0, PI / 2, SQY); setFace(gran, 'granny'); cam(mixv([57.0, 4.6, -8.2, 48.0, 3.4, -13.6, 56], [56.2, 4.4, -8.6, 48.0, 3.4, -13.6, 56], sm(t / d))); });
const GA = [54.0, -12.6];
const GN0 = 212, granOut = (t, d) => { const k = sm(t / (d - 0.2)), x = lerp(49.2, GA[0], k); A(gran, x, lerp(-12.0, GA[1], k), PI / 2, SQY); if (k < 1) walkP(gran, t, 7, 0.4); setFace(gran, 'granny'); ctr(gran, GN0 - Math.round(7 * k)); return x; };
S(26, (t, d) => { dusk(); others(t, 'shock'); miloSits(t, 'shock', -0.3); const x = granOut(t, d); cam([x + 7.5, 4.9, -4.4, x - 0.3, 3.7, -12.6, 50]); }, 'She');
const granAsks = (t) => { A(gran, GA[0], GA[1], -PI / 2 - 0.25, SQY); setFace(gran, 'granny'); gran.aR.sh.rotation.set(-1.3, 0, 0.05); gran.aR.el.rotation.x = -0.1; ctr(gran, 205); };
S(26, (t, d) => { dusk(); others(t, 'shock'); miloSits(t, 'shock'); granAsks(t); cam(mixv([46.6, 4.0, -15.6, 54.0, 3.9, -12.6, 50], [47.4, 4.0, -15.3, 54.0, 3.9, -12.6, 50], sm(t / d))); }, 'and');
// 27 Your grandfather asked me once. I told him I was saving up.
S(27, (t, d) => { dusk(); others(t, 'smile'); miloSits(t, 'smile'); granAsks(t); cu(gran, t, d, { dist: 7.8, yaw: -0.2, ty: -0.2, push: 0.9 }); });
// dancers: two people facing each other across (cx, cz), hands nearly touching, turning together
function pair(a, b, cx, cz, ang, t, y = SQY, R = 2.15) { for (const [c, s] of [[a, 0], [b, PI]]) { const an = ang + s; A(c, cx + sin(an) * R, cz + cos(an) * R, an + PI, y); c.aR.sh.rotation.set(-1.32, 0, 0); c.aL.sh.rotation.set(-1.32, 0, 0); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.12;
    const w = sin(t * 5 + s); c.lR.sh.rotation.x = w * 0.28; c.lL.sh.rotation.x = -w * 0.28; c.lR.el.rotation.x = Math.max(0, w) * 0.3; c.lL.el.rotation.x = Math.max(0, -w) * 0.3; c.neck.rotation.z = sin(t * 2.5 + s) * 0.08; c.air = Math.abs(sin(t * 5)) * 0.05; } }
const waltz = (t, t0 = 0, f = 'happy', gf = 'grannyjoy') => { pair(gran, milo, SQ[0], SQ[1], PI / 2 + (t + t0) * 0.55, t + t0); face(milo, f); setFace(gran, gf); };
const tick = (t, t0 = 0) => nsteps(t + t0, 5);
// 28 So we danced. I counted for her. One ninety. One fifty. One hundred.
S(28, (t, d) => { dusk(); others(t, 'happy'); waltz(t); ctr(gran, 198 - tick(t)); cam(mixv([57.6, 5.0, 1.8, 56, 3.5, -12.6, 46], [57.2, 4.8, 0.6, 56, 3.5, -12.6, 46], sm(t / d))); });
const countIn = (n, t0) => (t, d) => { night(); others(t, 'happy'); waltz(t, t0); ctr(gran, n - tick(t, t0) + tick(0, t0)); shoeCam(gran, t, d, { p: toeOf(gran, SQY), dist: 4.3, push: 0.2, yaw: 0, el: 1.17 }); };
S(28, countIn(190, 3), 'One', 0); S(28, countIn(150, 9), 'One', 1); S(28, countIn(100, 17), 'One', 2);
// 29 Then I stopped counting.
S(29, (t, d) => { night(); others(t, 'happy'); waltz(t, 24); const h = headP(milo), g = headP(gran), dir = h.clone().sub(g).setY(0).normalize(); cam([g.x - dir.x * 1.2 + dir.z * 2.6, h.y + 0.5, g.z - dir.z * 1.2 - dir.x * 2.6, h.x, h.y + 0.1, h.z, 40]); });
// 30 And then Zara stood up. And Dash. And Mochi. Even the mailman came off the road.
const upZ = (t, k = 1) => { A(zara, 63.2, -10.9, -PI / 2 + 0.3, SQY); face(zara, 'happy'); armsUpP(zara, k, sin(t * 10) * 0.1); zara.air = Math.abs(sin(t * 8)) * 0.3 * k; };
const upD = (t, k = 1) => { A(dash, 63.9, -16.0, -PI / 2 - 0.6, SQY); face(dash, 'cool'); armsUpP(dash, k, sin(t * 11) * 0.1); dash.air = Math.abs(sin(t * 8 + 1)) * 0.4 * k; };
const upM = (t) => { A(mochi, 49.3, -13.6, t * 3.2, SQY); face(mochi, 'happy'); spread(mochi, 1.3); mochi.air = Math.abs(sin(t * 9)) * 0.3; mochi.body.userData.tail.rotation.y = sin(t * 8) * 0.5; };
S(30, (t, d) => { night(); seated(t, [dash, mochi]); drummer(t); waltz(t, 30); upZ(t, ramp(t, 0.1, 0.3)); cam(mixv([58.6, 4.6, -4.6, 63.2, 3.9, -10.9, 48], [58.9, 4.5, -5.0, 63.2, 4.1, -10.9, 48], sm(t / d))); });
S(30, (t, d) => { night(); seated(t, [mochi]); drummer(t); waltz(t, 32); upZ(t); upD(t, ramp(t, 0.05, 0.25)); cam(mixv([60.6, 5.4, -20.9, 63.9, 4.0, -16.0, 54], [60.8, 5.2, -20.7, 63.9, 4.2, -16.0, 54], sm(t / d))); }, 'And', 1);
S(30, (t, d) => { night(); drummer(t); waltz(t, 34); upZ(t); upD(t); upM(t); cam(mixv([54.6, 4.4, -5.8, 49.3, 3.4, -13.6, 50], [54.2, 4.3, -6.3, 49.3, 3.4, -13.6, 50], sm(t / d))); }, 'And', 2);
const kerbY = (z) => z > -4.0 ? ROAD : z > -4.7 ? lerp(ROAD, 0.48, (-4.0 - z) / 0.7) : z > -7.6 ? 0.48 : z > -8.1 ? lerp(0.48, WALK, (-7.6 - z) / 0.5) : WALK;
const mailOff = (t, d) => { const k = sm(t / d), z = lerp(-0.6, -8.6, k); A(mail, 62.5, z, PI, kerbY(z)); walkP(mail, t, 5.5, 0.4); face(mail, 'stache'); ctr(mail, 430118 - nsteps(t, 5.5)); return z; };
S(30, (t, d) => { night(); const z = mailOff(t, d + 0.4); cam([62.5 - 7.4, 3.0, z - 5.6, 62.5 - 0.2, 2.4, z - 0.4, 46]); }, 'Even');
// 31 Somebody carried Mister Pell over, bus stop and all.
const pellHere = (t, f = 'flat') => { A(t1, 62.0, -9.9, PI, WALK); still(t1); face(t1, f); ctr(t1, 0); BUS.position.set(65.0, WALK, -9.5); };
const carriers = (t) => { A(zara, 58.0, -3.6, PI / 2 + 0.9, ROAD); A(dash, 65.9, -4.0, -PI / 2 - 0.7, ROAD); for (const c of [zara, dash]) { face(c, c === dash ? 'cool' : 'happy'); c.aR.sh.rotation.set(-0.7, 0, 0.5); c.aL.sh.rotation.set(-0.7, 0, -0.5); } };
S(31, (t, d) => { night(); pellHere(t); carriers(t); waltz(t, 36); drummer(t); upM(t); cam(mixv([57.2, 5.2, -17.6, 63.0, 4.4, -9.9, 54], [57.8, 5.0, -17.0, 63.0, 4.4, -9.9, 54], sm(t / d))); });
// 32 Is this the bus?
S(32, (t, d) => { night(); pellHere(t); carriers(t); waltz(t, 38); drummer(t); upM(t); cu(t1, t, d, { dist: 8.0, yaw: 0.35, up: 0.3, ty: -0.25, push: 0.5 }); });
// 33 The whole town danced until the lights went out. And nobody looked down. Not once.
const ball = (t, t0 = 40) => { const T2 = t + t0; drummer(T2); waltz(t, t0); pair(zara, dash, 49.0, -2.0, 0.4 + T2 * 0.6, T2, ROAD); face(zara, 'happy'); face(dash, 'cool'); pair(mom, mail, 63.0, -2.0, 2.2 - T2 * 0.5, T2 + 0.6, ROAD); face(mom, 'happy'); face(mail, 'stache');
  A(mochi, 56, -3.6, T2 * 2.6, ROAD); face(mochi, 'happy'); spread(mochi, 1.0); mochi.air = Math.abs(sin(T2 * 9)) * 0.3; pellHere(t, 'smile'); };
S(33, (t, d) => { night(); shadowHalf = 60; ball(t); cam(mixv([67, 21, 15, 54.0, 1.5, -7.0, 58], [65.5, 19, 13, 54.0, 1.8, -7.2, 58], sm(t / d))); });
S(33, (t, d) => { night(); ball(t, 48.3); fill(49, 7, 5, 70, '#ffd9a8'); cam(mixv([50.2, 5.0, 10.2, 49, 3.7, -2, 56], [49.6, 4.9, 9.4, 49, 3.7, -2, 56], sm(t / d))); }, 'And');
S(33, (t, d) => { const k = 1 - sm((t - 0.5) / 0.5); night(k); shadowHalf = 60; ball(t, 50); cam(mixv([56.5, 6, 12, 56, 6.5, -13, 56], [56.5, 6.4, 14, 56, 7.2, -13, 56], sm(t / d))); }, 'Not');
// 34 I pulled Grandma home in the wagon. She had three steps left. She used them to get to her chair on the porch.
S(34, (t, d) => { mood('night'); const x = wagonRide(t, gran, 2, -2.4, -1, ROAD, 4.6, 2.0, 905300); face(milo, 'smile'); setFace(gran, 'grannysleep'); gran.neck.rotation.set(0.2, 0, 0.25); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); ctr(gran, 3); fill(x - 6, 6, 6, 60); cam([x - 12.5, 5.0, 6.6, x - 2.4, 2.9, -3.2, 50]); });
const PG = [-25.2, -17.25];
S(34, (t, d) => { mood('night'); A(gran, PG[0], PG[1], PI / 2, PORCH); setFace(gran, 'granny'); gran.neck.rotation.x = 0.4; ctr(gran, 3); porchL.intensity = 45; shoeCam(gran, t, d, { dist: 4.4, yaw: -0.5, el: 0.85 }); }, 'She', 0);
S(34, (t, d, W) => { mood('night'); const n = lastSteps(t, W('chair') - 0.25, gran, PG[0] + 2.2, PG[1], PI / 2, PORCH, 3, 4.2); setFace(gran, 'granny'); porchL.intensity = 45; fill(-23, 6, -8, 30); cam(mixv([-23.2, 4.8, -5.4, -23.4, 3.7, -17.6, 46], [-23.0, 4.6, -6.6, -23.2, 3.7, -17.6, 44], sm(t / d))); }, 'She', 1);
const onPorch = (t, f = 'granny') => { sitOn(gran, PCX, PCZ, 0, PSEAT); setFace(gran, f); gran.aR.sh.rotation.set(-0.35, 0, 0.12); gran.aL.sh.rotation.set(-0.35, 0, -0.12); gran.aR.el.rotation.x = gran.aL.el.rotation.x = -0.7; ctr(gran, 0); return gran; };
S(34, (t, d) => { mood('night'); onPorch(t); porchL.intensity = 45; shoeCam(gran, t, d, { dist: 4.4, yaw: 0.3, el: 0.8 }); }, 'chair');
// 35 Best seat in town.
S(35, (t, d) => { mood('dawn'); onPorch(t); cu(gran, t, d, { dist: 8.2, yaw: 0.3, fov: 40, ty: -0.2, push: 0.9 }); });
// 36 She's still there. And it is. Because sooner or later, everybody walks past it.
S(36, (t, d) => { mood('dawn'); shadowHalf = 40; onPorch(t); cam(mixv([-25.5, 6.0, 4.5, -21.8, 4.2, -18, 46], [-25.0, 5.4, 1.5, -21.6, 4.0, -18, 46], sm(t / d))); });
const passers = (t) => { [[zara, -25.6 + t * 2.3, -8.7, 0, 1], [k2, -31.4 + t * 2.3, -9.3, 2.4, 1]].forEach(([c, x, z, ph, dir]) => { A(c, x, z, dir * PI / 2, z < -6.4 ? WALK : ROAD); walkP(c, t + ph, 5.4, 0.38); face(c, 'happy'); c.neck.rotation.y = dir * 0.25; c.body.rotation.y = dir * 0.35; wave(c, t + ph, dir > 0 ? 'aR' : 'aL'); }); };
S(36, (t, d) => { mood('dawn'); shadowHalf = 44; onPorch(t, 'grannyjoy'); wave(gran, t); passers(t); cam(mixv([-22.6, 7.4, 7.5, -22.2, 3.2, -13, 50], [-22.6, 7.0, 6.5, -22.2, 3.2, -13, 50], sm(t / d))); }, 'Because');
// 37 Dash goes the long way to school now, just to wave. Sixty extra steps, every single day. He says he's got plenty.
const DL = 94230;
const dashBy = (t, x0 = -31, n0 = DL) => { const x = x0 + t * 7.5; A(dash, x, -4.4, PI / 2, ROAD); runP(dash, t, 11); face(dash, 'cool'); dash.neck.rotation.y = 0.55; wave(dash, t, 'aR'); ctr(dash, n0 - nsteps(t, 11)); return x; };
S(37, (t, d) => { mood('dawn'); shadowHalf = 44; const x = dashBy(t, -28); cam([x + 10.5, 4.0, -1.4, x + 0.8, 3.4, -4.4, 48]); });
S(37, (t, d) => { mood('dawn'); onPorch(t, 'grannyjoy'); wave(gran, t); cu(gran, t, d, { dist: 9.2, yaw: 0.25, fov: 42, ty: 0.4, up: 0.4, push: 0.5 }); }, 'just');
S(37, (t, d) => { mood('dawn'); const x = dashBy(t, -31.5, DL - 40); shoeCam(dash, t, d, { p: toeOf(dash, ROAD), dist: 7.6, push: 0.4, yaw: 0.22, el: 0.42, ty: 0.25, fov: 32 }); }, 'Sixty');
const dashGate = (t, f = 'cool') => { A(dash, MX + 0.4, -9.6, PI + 0.25, WALK); face(dash, f); wave(dash, t); ctr(dash, DL - 110); };
S(37, (t, d) => { mood('dawn'); onPorch(t, 'grannyjoy'); wave(gran, t); dashGate(t); cu(dash, t, d, { dist: 7.4, yaw: 0.35, ty: 0.3, up: 0.3 }); }, 'He');
// 38 He doesn't.
S(38, (t, d) => { mood('dawn'); dashGate(t); shoeCam(dash, t, d, { dist: 4.2, yaw: 0.3 }); });
// 138 He goes anyway.
S(138, (t, d) => { mood('dawn'); shadowHalf = 48; onPorch(t, 'grannyjoy'); wave(gran, t); dashGate(t); A(milo, -26.6, -17.5, 0.1, PORCH); face(milo, 'happy'); wave(milo, t + 0.4, 'aR'); cam(mixv([-23.2, 7.6, 0.5, -23.2, 3.3, -14.5, 52], [-23.2, 13, 8.5, -23.2, 3.0, -14.5, 52], sm(t / d))); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([23]);
const MOUTH = { gran: 'grannyshock', dash: 'coolshock', zara: 'happy', mochi: 'shock', pell: 'shock', mom: 'happy', milo: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open && c.faces[mf]) setFace(c, mf); if (l.spk === 'mailman') c.neck.rotation.z += 0.05 * k; }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = false; miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; mochiDoor.rotation.y = 0; mochiGlow.visible = true; OUTM.color.set('#0b1326'); padlock.visible = false; pellEyes.visible = false; tablePaper.visible = false;
  propsReset(); props2Reset(); stepsReset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  farSets(); board.visible = false; speak(t);
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.__probe = (code, t) => { animate(t); const r = code ? eval(code) : null; farSets(); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return r; };   // dev tool (probe.js)
window.renderAt(0);
window.__ready = true;
