// ---------- places ----------
const THX = 31, TIER = [0.7, 1.4, 2.1], PLAZA = 0.12;                        // town hall steps: tier tops (tier 0 z -23..-16.2, tier 1 ..-17.9, tier 2 ..-19.6)
const CUSH = { x: THX, z: -20.75, y: 2.1 };                                  // the mayor's cushion on the top step
const MAYOR_Z = -21.6;                                                       // Biscuit's hip when he sits on it
const PELLX = -74;                                                           // Mister Pell's house (porch top 1.2, z -20..-16)
const PORCHY = 1.2, PCP = [-76.0, -17.6], PSIT = [-73.0, -16.4];             // the cushion; where Pell sits on the porch edge, feet on the top step
const LRX = 389.6;                                                           // Milo's living room: the sofa (seat top 1.9, faces +z)
const KIDZ = -8.2;                                                           // where the kids stand in Pell's yard
// ---------- the dogs ----------
const mayor = (o = {}) => { put(MCUSH, CUSH.x, CUSH.y, CUSH.z, 0, 0.86); BISCUIT.official(o.official ?? true, o.hat ?? o.official ?? true); return dogAt(BISCUIT, CUSH.x, MAYOR_Z, o.ry ?? 0, { mode: 'sit', gy: CUSH.y + 0.39, wag: o.wag ?? 0.35, head: o.head, tilt: o.tilt, t: o.t }); };
const MON = { x: THX, z: -14.4 };                                            // on Mondays the cushion sits at the foot of the steps
const monday = (o = {}) => { put(MCUSH, MON.x, PLAZA, MON.z, 0, 0.86); BISCUIT.official(true, false); return dogAt(BISCUIT, MON.x, MON.z - 0.85, 0, { mode: 'sit', gy: PLAZA + 0.39, wag: o.wag ?? 0.35, head: o.head, tilt: o.tilt, t: o.t }); };
const yardDog = (o = {}) => dogAt(BISCUIT, o.x ?? 801.4, o.z ?? -3, -PI / 2, { mode: 'lie', gy: 0.3, wag: o.wag ?? 0.12, wagF: 6, chin: o.chin ?? 0.25, head: o.head, t: o.t });
const porchDog = (o = {}) => { put(PCUSH, PCP[0], PORCHY, PCP[1], 0, 0.8); return dogAt(BISCUIT, PCP[0] - 0.9, PCP[1], PI / 2, { mode: 'lie', sc: 0.85, gy: PORCHY + 0.4, wag: o.wag ?? 0.3, chin: o.chin ?? 0.15, head: o.head, t: o.t }); };
const pellPorch = (f = 'smile') => { put(SEATP, PSIT[0], PORCHY, -16.75); A(pell, PSIT[0], PSIT[1], 0, 0.92); sitP(pell, 1.5); face(pell, f); pell.aR.sh.rotation.set(-0.5, 0, 0.02); pell.aR.el.rotation.x = -0.5; return pell; };
// Mochi with Noodle on a leash (side > 0: at her right, in her right hand)
function walkies(t, x, z, ry, o = {}) { const sd = V3(Math.cos(ry), 0, -Math.sin(ry)), fw = V3(Math.sin(ry), 0, Math.cos(ry)), side = o.side ?? 2.1, sg = Math.sign(side), arm = sg > 0 ? mochi.aR : mochi.aL; const p = V3(x, 0, z).addScaledVector(sd, side).addScaledVector(fw, o.ahead ?? 0.8);
  dogAt(NOODLE, p.x, p.z, ry + (o.turn ?? 0), { mode: o.still ? 'sit' : 'walk', t, f: 11, wag: 1, gy: o.gy ?? PLAZA, head: o.head });
  after(() => { const n = dogNeck(NOODLE); const h = V3(x, 0, z).addScaledVector(sd, 1.75 * sg).addScaledVector(fw, 0.55); h.y = mochi.root.position.y + (o.hy ?? 2.3); reach(mochi, arm, h); leash(0, handW(arm, -0.95), n, 0.6); }); }
// ---------- people ----------
const sofa = (c, x, f = 'smile') => { A(c, x, 2.45, 0, 1.42); sitP(c, 1.5); face(c, f); return c; };
const zaraBy = (f) => { stand(zara, 395.3, 3.0, -0.6, f, 0); };
const pellCrate = (f = 'smile') => { A(pell, YX - 4.4, -2.6, PI / 2 - 0.12, 0.0); sitP(pell, 1.5); face(pell, f); return pell; };
const yardSun = () => sunFrom(26, 44, 22);
function brushes(t, k = 1) { BRUSH.visible = true; const u = (sin(t * 2.2) + 1) / 2; after(() => reach(pell, pell.aR, dogBack(BISCUIT, lerp(0.15, 0.75, u)).add(V3(0, 0.42 + 0.1 * (1 - k), -0.35)), [0, -0.85, 0], [1.0, -0.2, -0.3])); pell.aL.sh.rotation.set(-0.45, 0, -0.15); pell.aL.el.rotation.x = -0.5; }
const kidsOut = (mf = 'flat') => { const z = FZ + 1.35; stand(milo, KNOT.x, z, PI, mf, PLAZA); milo.body.rotation.x = 0.08; stand(zara, KNOT.x + 4.5, z + 0.9, PI - 0.3, mf, PLAZA); stand(mochi, KNOT.x + 8.8, z + 0.8, PI - 0.2, mf, PLAZA); };
const MOCHI_IN = [798.4, KIDZ];
const kidsIn = (f = ['smile', 'smile', 'smile']) => { stand(milo, 801.6, KIDZ - 0.6, ryTo(801.6, KIDZ - 0.6, 796, -2.6), f[0], 0); stand(zara, 804.6, KIDZ + 0.4, ryTo(804.6, KIDZ + 0.4, 797, -2.6), f[1], 0); stand(mochi, MOCHI_IN[0], MOCHI_IN[1], ryTo(MOCHI_IN[0], MOCHI_IN[1], 796, -2.6), f[2], 0); };
const noodleIn = (t, o = {}) => dogAt(NOODLE, 796.8, KIDZ + 1.2, 0.9, { mode: 'sit', t, wag: o.wag ?? 1, head: o.head });
// the crowd at the ceremony: front row on the plaza, back row on the sidewalk
const crowd = (o = {}) => { const C = [[gran, THX - 4.6, -11.9], [k1, THX, -12.0], [k2, THX + 4.6, -11.9], [mom, THX + 9.2, -11.9], [zara, THX - 9.2, -11.9], [milo, THX + 13.6, -10.2], [mail, THX - 6.9, -7.6], [painter, THX - 2.3, -7.8], [t2, THX + 2.3, -7.8]];
  C.forEach(([c, x, z]) => { stand(c, x, z, PI + (THX - x) * -0.03, o.f ?? 'smile', z > -10.7 ? WALK : PLAZA); }); return C; };
function clap(c, t, ph = 0) { const k = Math.max(0, sin(t * 16 + ph)); for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-1.3, 0, -s * (0.1 - 0.06 * k)); l.el.rotation.set(0, -s * (0.7 + 0.15 * k), 0); } }
const pat = (c, d, t) => after(() => { d.hd.updateWorldMatrix(true, false); const top = d.hd.localToWorld(V3(0, 1.0, 0.3)); top.y += 0.5 + 0.08 * Math.abs(sin(t * 7)); const arm = wpos(c.aR.sh).distanceTo(top) < wpos(c.aL.sh).distanceTo(top) ? c.aR : c.aL; reach(c, arm, top, [0, -0.85, 0], [0.8, -0.6, 0]); });
const scratch = (c, arm0, d, t) => after(() => { const ePt = dogHead(d, 0.2, 0.9), arm = arm0 || (wpos(c.aR.sh).distanceTo(ePt) < wpos(c.aL.sh).distanceTo(ePt) ? c.aR : c.aL); const hp = handW(arm); const e0 = dogEar(d, 1), e1 = dogEar(d, -1); const e = e0.distanceTo(hp) < e1.distanceTo(hp) ? e0 : e1; const hc = dogHead(d, 0.25, 0.4), out = V3(e.x - hc.x, 0, e.z - hc.z).normalize(); e.addScaledVector(out, 0.85 * (d.g.scale.x)); e.y += 0.5 * d.g.scale.x + 0.06 * sin(t * 14); reach(c, arm, e, [0, -0.85, 0], [0.8, -0.4, 0.2]); });
function photoCam(yr, ox, oy, dist, fov = 40, t = 0, d = 1, push = 0) { const g = photoAt(yr).g; g.updateWorldMatrix(true, false); const P = g.localToWorld(V3(ox, oy, 0.27)), N = g.localToWorld(V3(ox, oy + 0.05, 0.27 + dist - push * eo(t / d))); cam([N.x, N.y, N.z, P.x, P.y, P.z, fov]); }
const hallKids = (z, f = ['smile', 'smile', 'smile'], ry = PI) => { stand(milo, HX - 0.2, z, ry, f[0], 0); stand(zara, HX + 2.6, z - 3.6, ry, f[1], 0); stand(mochi, HX - 2.8, z + 3.6, ry, f[2], 0); };
function hallWalk(t, z0, v = -2.2, f = ['smile', 'smile', 'smile']) { const z = z0 + v * t, ry = v < 0 ? PI : 0; hallKids(z, f, ry); [milo, zara, mochi].forEach((c, i) => walkP(c, t + i * 0.4, 5, 0.38)); walkies(t, mochi.root.position.x, mochi.root.position.z, ry, { gy: 0, side: v < 0 ? 2.0 : -2.0 }); return z; }
const hallStill = (z, f, ry, t = 0, mry = ry, side = -3.0) => { hallKids(z, f, ry); mochi.root.rotation.y = mry; walkies(t, mochi.root.position.x, mochi.root.position.z, mry, { gy: 0, still: true, side, ahead: -0.4, hy: 3.6 }); };
// the ceremony in front of the town hall
const LECTP = [THX, -15.2], NBX = THX - 8.6;
function ceremony(o = {}) { put(LECT, LECTP[0], PLAZA, LECTP[1]); put(NINEB, NBX, PLAZA, -15.6, 0.3); mayor({ official: false, wag: 0.5 }); if (o.crowd !== false) crowd({ f: o.f });
  if (o.pell !== false) stand(pell, THX + 4.4, -15.4, -0.25, o.pf ?? 'smile', PLAZA); }
// the speech: Pell (in front of the lectern) holds the roll, Noodle (on the ground) eats it from the bottom up
const SPP = [THX + 3.0, -13.0, 0.55];
function speech(t, k, bite = 0, o = {}) { stand(pell, SPP[0], SPP[1], SPP[2], o.pf ?? 'smile', PLAZA); SCROLL.visible = true; NOODLE.official(true);
  const ry = SPP[2], fw = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); const P = V3(SPP[0], 4.05, SPP[1]).addScaledVector(fw, 1.5).addScaledVector(sd, -1.0);
  const L0 = Math.max(0.02, k - bite), bot = P.y - 0.15 - L0, jump = o.jump ?? 0; const D = P.clone().addScaledVector(fw, 2.3);
  dogAt(NOODLE, D.x, D.z, ry + PI, { mode: 'stand', t, wag: 1, gy: PLAZA + jump, jaw: o.jaw ?? 0, head: [-0.5, 0] });
  after(() => { reach(pell, pell.aL, P, [0, -0.85, 0], [0.8, -0.5, 0]); SCROLL.position.copy(handW(pell.aL)); SCROLL.rotation.set(0, ry, 0); scrollK(k, bite); }); return { P, fw, sd }; }
const speechCam = (t, d, o, side = 4, y = 3.8) => { const a = o.P.clone().addScaledVector(o.sd, side * 0.6).addScaledVector(o.fw, 6.4); push([a.x, y, a.z, o.P.x, 2.6, o.P.z, 44], [a.x + o.sd.x * 0.6, y, a.z + o.sd.z * 0.6, o.P.x, 2.6, o.P.z, 42], t, d); };

// ====================== the shots ======================
// 0 In this town, the mayor is a dog. And he's forty-two years old.
S(0, (t, d) => { md('day'); mayor({ t }); walker(mom, 14, 2.2, t, -8.8); walker(k1, 50, -2.4, t, -9.6); push([THX + 0.6, 6.2, 26, THX, 6.4, -21, 46], [THX + 0.4, 6.0, 14, THX, 5.2, -21, 44], t, d); });
S(0, (t, d) => { md('day'); mayor({ t, tilt: 0.12 * sin(t * 1.5) }); push([THX + 1.6, 4.4, -9.6, THX, 4.6, -20.6, 34], [THX + 1.4, 4.5, -10.6, THX, 4.7, -20.6, 32], t, d); }, 'dog');
S(0, (t, d) => { md('day'); mayor({ t, tilt: -0.18 * ramp(t, d - 0.9, 0.4) }); push([THX + 0.6, 5.5, -12.2, THX, 5.3, -20.0, 28], [THX + 0.5, 5.5, -12.9, THX, 5.3, -20.0, 26], t, d); }, 'forty');
// 1 His name is Mayor Biscuit. He signs every law with his paw. And every Monday, he sits on the town hall steps, so everybody can scratch his ears.
S(1, (t, d) => { md('day'); mayor({ t }); put(BOWL, THX + 2.7, TIER[2], -22.2); cam([THX + 4.6, 3.2, -11.8, THX + 0.6, 4.4, -21, 40]); });
S(1, (t, d) => { md('day'); put(DESK, THX + 9, PLAZA, -12, 0); DESK.scale.set(1, 0.62, 1); const press = pulse(t, 0.25, 1.1); PAWSTAMP.visible = t > 0.8; LAWD.visible = !PAWSTAMP.visible;
  dogAt(BISCUIT, THX + 9.2, -14.6, 0, { mode: 'sit', gy: PLAZA, t, wag: 0.4 }); BISCUIT.official(true); BISCUIT.legs[1].rotation.x = 0.78 - 1.05 * press;
  cam([THX + 10.6, 4.6, -8.6, THX + 9.0, 1.6, -12.6, 38]); }, 'signs');
S(1, (t, d) => { md('day'); monday({ t, wag: 0.8 }); stand(gran, MON.x + 2.3, MON.z + 2.1, -PI / 2 - 0.2, 'smile', PLAZA); scratch(gran, gran.aL, BISCUIT, t); stand(t2, MON.x + 6.2, MON.z + 2.6, -0.9, 'smile', PLAZA); stand(k2, MON.x + 9.4, MON.z + 4.2, -0.9, 'happy', WALK); stand(painter, MON.x + 12.6, MON.z + 4.4, -1.0, 'smile', WALK);
  push([THX + 8, 11, 1.2, THX + 1.5, 3.0, -14.2, 46], [THX + 7.6, 10.6, 0.4, THX + 1.5, 3.0, -14.2, 46], t, d); }, 'Monday');
S(1, (t, d) => { md('day'); monday({ t, wag: 1, head: [0.15, 0.3], tilt: 0.25 }); stand(gran, MON.x + 2.3, MON.z + 2.1, -PI / 2 - 0.2, 'happy', PLAZA); scratch(gran, gran.aL, BISCUIT, t); push([THX - 3.6, 4.2, -7.4, THX + 0.8, 3.2, -13.6, 38], [THX - 3.4, 4.2, -8.0, THX + 0.8, 3.2, -13.6, 36], t, d); }, 'scratch');
// 2 Morning, Mister Mayor.
S(2, (t, d) => { md('day'); monday({ t, wag: 0.9, head: [0, -0.35] }); stand(mail, MON.x - 2.3, MON.z + 2.1, PI / 2 + 0.2, 'smile', PLAZA); scratch(mail, mail.aR, BISCUIT, t); push([THX + 3.6, 4.4, -7.2, THX - 0.8, 3.4, -13.6, 40], [THX + 3.4, 4.4, -7.8, THX - 0.8, 3.4, -13.6, 38], t, d); });
// 3 Nobody in town thinks this is strange. But I looked it up.
S(3, (t, d) => { md('day'); monday({ t, wag: 0.7 }); stand(mom, MON.x + 2.3, MON.z + 2.1, -PI / 2 - 0.2, 'happy', PLAZA); scratch(mom, mom.aL, BISCUIT, t); stand(painter, MON.x - 3.2, MON.z + 2.6, 0.7, 'smile', PLAZA); stand(k1, MON.x + 6.0, MON.z + 3.0, -0.8, 'happy', WALK); stand(mail, MON.x - 6.8, MON.z + 4.2, 0.8, 'smile', WALK);
  push([THX - 6, 9.0, 1.0, THX + 0.5, 3.0, -14.2, 50], [THX - 5.5, 8.7, 0.0, THX + 0.5, 3.0, -14.2, 50], t, d); });
const livingRoom = () => { put(CTABLE, 390.2, 0, 5.4); put(BOOK, 389.9, 1.5, 5.4); };
S(3, (t, d) => { md('inday'); livingRoom(); sofa(milo, LRX, 'flat'); milo.neck.rotation.x = 0.3; push([390.4, 6.4, 15, 389.4, 3.4, 3, 40], [390.2, 6.2, 13.6, 389.4, 3.4, 3, 40], t, d); }, 'But');
// 4 Dogs live about twelve years. Fifteen, if they're lucky.
S(4, (t, d) => { md('inday'); livingRoom(); sofa(milo, LRX, 'flat'); milo.neck.rotation.x = 0.3; push([389.9, 5.6, 6.2, 389.9, 1.6, 5.3, 40], [389.9, 5.0, 6.0, 389.9, 1.6, 5.3, 40], t, d); });
S(4, (t, d) => { md('inday'); livingRoom(); sofa(milo, LRX, 'flat'); cu(milo, t, d, { dist: 7.6, yaw: 0.1, push: 0.4 }); }, 'Fifteen');
// 5 So he's a very lucky dog.
S(5, (t, d) => { md('inday'); livingRoom(); sofa(milo, LRX, 'flat'); zaraBy('happy'); milo.neck.rotation.y = 0.45; push([392.4, 5.8, 16.4, 392.4, 4.0, 2.4, 58], [392.4, 5.7, 15.4, 392.4, 4.0, 2.4, 58], t, d); });
// 6 No. He's an impossible dog.
S(6, (t, d) => { md('inday'); livingRoom(); sofa(milo, LRX, 'flat'); zaraBy('smile'); milo.neck.rotation.y = 0.35; cu(milo, t, d, { dist: 8.8, yaw: -0.25, ty: -0.3, push: 0.5 }); });
// 7 My little sister Mochi has a puppy called Noodle. He's two months old, and he has already eaten a shoe, a sock and my homework.
const rug = (t, f = 'happy') => { stand(mochi, 397.2, 2.4, -PI / 2 + 0.3, f, 0); };
S(7, (t, d) => { md('inday'); rug(t); dogAt(NOODLE, 393.8, 2.6, PI / 2 - 0.3, { mode: 'stand', t, wag: 1, head: [0, 0.2 * sin(t * 3)] }); push([395.4, 5.4, 15.2, 395.4, 3.0, 2.4, 50], [395.4, 5.2, 14.2, 395.4, 3.0, 2.4, 50], t, d); });
S(7, (t, d) => { md('inday'); rug(t); dogAt(NOODLE, 393.8, 2.6, 0.5, { mode: 'sit', t, wag: 1, tilt: 0.3 * ramp(t, 0.2, 0.4) }); push([395.4, 2.8, 10.2, 394.2, 1.7, 3.2, 30], [395.3, 2.8, 9.6, 394.2, 1.7, 3.2, 28], t, d); }, 'Noodle');
const chewing = (t, o) => { const j = (sin(t * 9) + 1) / 2; dogAt(NOODLE, 393.8, 2.6, 0.5, { mode: 'sit', t, wag: 1, jaw: 0.35 + 0.3 * j, head: [0.3, 0.15 * sin(t * 5)] }); after(() => { NOODLE.jaw.updateWorldMatrix(true, false); const p = NOODLE.jaw.localToWorld(V3(0, 0.1, 0.42)); o.visible = true; o.position.copy(p); o.rotation.set(0, NOODLE.g.rotation.y + 0.9, 0); if (o === HOMEWORK) { o.rotation.set(0.3, NOODLE.g.rotation.y - PI / 2, 0); o.position.y += 0.2; } }); };
const chewCam = (t, d, dx = 0) => push([395.6 + dx, 2.9, 10.4, 394.3, 1.5, 3.4, 30], [395.5 + dx, 2.8, 9.8, 394.3, 1.5, 3.4, 30], t, d);
S(7, (t, d) => { md('inday'); rug(t, 'shock'); chewing(t, SHOE); chewCam(t, d); }, 'shoe');
S(7, (t, d) => { md('inday'); rug(t, 'shock'); chewing(t, SOCK); chewCam(t, d, -1.6); }, 'sock');
S(7, (t, d) => { md('inday'); rug(t, 'shock'); chewing(t, HOMEWORK); chewCam(t, d, 0.6); }, 'homework');
// 8 He was hungry.
S(8, (t, d) => { md('inday'); rug(t, 'happy'); chewing(t, HOMEWORK); mochi.neck.rotation.x = 0.15; cu(mochi, t, d, { dist: 10.4, yaw: 0.6, ty: -1.4, up: -0.5, push: 0.5, fov: 42 }); });
// 9 So on Saturday, we went to the town hall. Every photo of the mayor ever taken hangs there, in one long hallway.
S(9, (t, d) => { md('day'); put(MCUSH, CUSH.x, CUSH.y, CUSH.z, 0, 0.86); const z = -6.8 - t * 2.2; for (const [c, dx, ph] of [[milo, 0, 0], [zara, 4.6, 0.5]]) { A(c, THX + dx, z, PI, z < -11.2 ? PLAZA : WALK); walkP(c, t + ph, 5, 0.4); face(c, 'smile'); }
  A(mochi, THX - 4.3, z + 0.6, PI, z + 0.6 < -11.2 ? PLAZA : WALK); walkP(mochi, t + 0.9, 5, 0.4); face(mochi, 'smile'); walkies(t, THX - 4.3, z + 0.6, PI, { gy: z + 0.6 < -11.2 ? PLAZA : WALK, side: 2.0 });
  push([THX + 1, 7.4, 12, THX, 5, -20, 46], [THX + 1, 7.2, 9.6, THX, 5, -20, 46], t, d); });
S(9, (t, d) => { md('inday'); hallWalk(t, -9); push([HX, 6.8, 3.2, HX, 6.2, -30, 52], [HX, 6.8, 2.6, HX, 6.2, -30, 52], t, d); }, 'Every');
S(9, (t, d) => { md('inday'); hallWalk(t + 2.4, -9); push([HX + 3.6, 2.4, -42, HX - 1, 6.6, -6, 50], [HX + 3.4, 2.6, -40.6, HX - 1, 6.6, -6, 50], t, d); }, 'long');
// 10 Forty-two photos. Same brown fur. Same floppy ears. Same black spot on one ear.
S(10, (t, d) => { md('inday'); hallWalk(t + 5, -9, -1.6); push([HX - 2.2, 7.4, -14, HX - 6, 6.6, -26, 40], [HX - 2.4, 7.4, -20, HX - 6, 6.6, -32, 40], t, d); });
S(10, (t, d) => { md('inday'); photoCam(2010, 0, -0.1, 6.6, 40, t, d, 1.0); }, 'brown');
S(10, (t, d) => { md('inday'); photoCam(1995, 0, 0.3, 5.4, 40, t, d, 0.8); }, 'floppy');
S(10, (t, d) => { md('inday'); photoCam(2023, 0, 0.3, 5.6, 40, t, d, 0.6); }, 'spot');
// 11 Wait. Which ear?
S(11, (t, d) => { md('inday'); hallStill(-31, ['flat', 'shock', 'flat'], PI / 2 - 0.1); zara.root.rotation.y = 0.3; cu(zara, t, d, { dist: 7.6, yaw: 0, push: 0.5 }); });
// 12 We walked back down the hallway. Left ear. Left ear. Right ear. Right ear. Left again.
S(12, (t, d) => { md('inday'); hallWalk(t, -44, 2.2, ['flat', 'flat', 'flat']); push([HX + 0.4, 6.4, -24, HX, 5.6, -44, 50], [HX + 0.4, 6.4, -22.4, HX, 5.6, -44, 50], t, d); });
S(12, (t, d) => { md('inday'); photoCam(2024, 0, 0.3, 5.6, 40, t, d, 0.3); }, 'Left', 0);
S(12, (t, d) => { md('inday'); photoCam(2022, 0, 0.3, 5.6, 40, t, d, 0.3); }, 'Left', 1);
S(12, (t, d) => { md('inday'); photoCam(2019, 0, 0.3, 5.6, 40, t, d, 0.3); }, 'Right', 0);
S(12, (t, d) => { md('inday'); photoCam(2018, 0, 0.3, 5.6, 40, t, d, 0.3); }, 'Right', 1);
S(12, (t, d) => { md('inday'); photoCam(2015, 0, 0.3, 5.6, 40, t, d, 0.3); }, 'Left', 2);
// 13 Every few years, the spot jumped to the other ear.
S(13, (t, d) => { md('inday'); hallStill(-19, ['shock', 'flat', 'shock'], PI / 2 + 0.2); milo.neck.rotation.y = sin(t * 2.4) * 0.35; push([HX + 5.0, 8.4, -11.4, HX - 0.5, 4.6, -19.5, 52], [HX + 4.9, 8.3, -12.0, HX - 0.5, 4.6, -19.5, 52], t, d); });
// 14 Maybe it was itchy.
S(14, (t, d) => { md('inday'); hallStill(-19, ['flat', 'flat', 'happy'], PI / 2 + 0.2, t, -0.4, 2.8); NOODLE.g.position.y -= 0.0; cu(mochi, t, d, { dist: 9.6, yaw: 0.55, ty: -1.0, up: -0.3, push: 0.5, fov: 42 }); });
// 15 Then Zara noticed something else. In the corner of every single photo, there was the same straw hat.
S(15, (t, d) => { md('inday'); hallStill(-24, ['flat', 'shock', 'flat'], PI / 2 + 0.1); zara.root.position.set(HX + 3.0, 0, -24.4); zara.root.rotation.y = PI / 2 - 0.2; pointP(zara, -1.6 * ramp(t, 0.2, 0.5) - 0.1); push([HX - 1.2, 10.6, -15.8, HX + 4.2, 5.4, -25.4, 46], [HX - 1.0, 10.4, -16.4, HX + 4.2, 5.4, -25.4, 46], t, d); });
S(15, (t, d) => { md('inday'); photoCam(2001, 0.5, -0.5, 6.0, 38, t, d, 0.6); }, 'corner');
S(15, (t, d) => { md('inday'); photoCam(1991, 0.5, -0.5, 6.0, 38, t, d, 0.6); }, 'same');
// 16 Only one person in town wears a straw hat.
S(16, (t, d) => { md('day'); stand(pell, PELLX + 1.5, -9.6, 0.25, 'smile'); const k = pulse(t, 0.4, 1.4); reach(pell, pell.aR, V3(PELLX + 2.85, 7.0 - 0.3 * (1 - k), -9.1), [0, -0.85, 0], [0.9, -0.1, 0]); cu(pell, t, d, { dist: 9.4, yaw: 0.35, ty: 0.5, up: 0.3, push: 0.6 }); });
// 17 Mister Pell.
S(17, (t, d) => { md('inday'); hallStill(-24, ['shock', 'flat', 'shock'], PI / 2 + 0.1); zara.root.rotation.y = -0.5; milo.root.rotation.y = 0.5; push([HX + 0.4, 6.4, -11.6, HX + 0.4, 5.0, -24, 54], [HX + 0.4, 6.3, -12.6, HX + 0.4, 5.0, -24, 54], t, d); });
// 18 Mister Pell's back yard has a very tall fence. So we looked through a knothole.
S(18, (t, d) => { md('day'); yardDog({ t }); pellCrate('smile'); brushes(t); const x = KNOT.x + 9 - Math.min(t, 3) * 2; for (const [c, dx, dz] of [[milo, 0, 2.5], [zara, 2.8, 2.5], [mochi, 5.6, 2.5]]) { A(c, x + dx, FZ + dz, -PI / 2, PLAZA); walkP(c, t + dx, 5, t < 3 ? 0.4 : 0); face(c, 'flat'); }
  push([KNOT.x + 3, 2.0, FZ + 17, KNOT.x + 3, 6.4, FZ, 56], [KNOT.x + 3, 2.2, FZ + 15.6, KNOT.x + 3, 6.6, FZ, 56], t, d); });
S(18, (t, d) => { md('day'); yardDog({ t }); pellCrate('smile'); brushes(t); kidsOut('flat'); push([KNOT.x - 11.4, 5.9, FZ + 5.8, KNOT.x + 0.4, 4.9, FZ + 0.8, 44], [KNOT.x - 10.8, 5.8, FZ + 5.5, KNOT.x + 0.4, 4.9, FZ + 0.8, 42], t, d); }, 'knothole');
// 19 He was brushing Mayor Biscuit. Slowly. The mayor's nose was grey, and his tail barely wagged.
const peek = () => { HOLE.style.display = 'block'; };
S(19, (t, d) => { md('day'); yardDog({ t }); pellCrate('smile'); brushes(t); peek(); push([KNOT.x, KNOT.y, FZ - 0.3, 797.0, 2.9, -2.8, 48], [KNOT.x, KNOT.y, FZ - 0.3, 797.0, 2.9, -2.8, 44], t, d); });
S(19, (t, d) => { md('day'); yardSun(); yardDog({ t }); pellCrate('smile'); brushes(t * 0.7); push([796.2, 6.6, 5.2, 799.4, 2.4, -3, 46], [796.4, 6.4, 4.6, 799.4, 2.4, -3, 46], t, d); yardSun(); }, 'Slowly');
S(19, (t, d) => { md('day'); yardDog({ t, head: [0.05, -0.15] }); pellCrate('smile'); brushes(t * 0.7); push([795.6, 1.9, -6.4, 798.1, 1.5, -3, 36], [795.8, 1.9, -6.1, 798.1, 1.5, -3, 34], t, d); sunFrom(-20, 40, -30); }, 'nose');
S(19, (t, d) => { md('day'); yardDog({ t, wag: 0.15 }); pellCrate('smile'); brushes(t * 0.7); push([804.4, 2.4, 1.6, 802.2, 1.0, -3, 34], [804.2, 2.3, 1.2, 802.2, 1.0, -3, 34], t, d); yardSun(); }, 'tail');
// 20 And on the wall of the shed hung nine little collars. Each with a number. One to nine.
S(20, (t, d) => { md('day'); yardDog({ t }); pellCrate('smile'); brushes(t); peek(); push([KNOT.x, KNOT.y, FZ - 0.3, 812, 5, -5, 40], [KNOT.x, KNOT.y, FZ - 0.3, 814.6, 6, -7.4, 22], t, d); });
S(20, (t, d) => { md('day'); push([808.6, 6.0, -3.6, 814.6, 5.9, -7.2, 38], [809.0, 6.0, -4.2, 814.6, 5.9, -7.2, 38], t, d); sunFrom(-30, 40, 8); }, 'number');
S(20, (t, d) => { md('day'); const z = lerp(-10.4, -4.4, sm(t / d)); cam([809.2, 5.9, z + 0.8, 814.6, 5.8, z, 34]); sunFrom(-30, 40, 8); }, 'One');
// 21 You can stop breathing on my fence. Come in.
S(21, (t, d) => { md('day'); yardDog({ t }); pellCrate('flat'); brushes(t * 0.6); cu(pell, t, d, { dist: 9.4, yaw: -0.55, ty: 0.3, up: 0.3, push: 0.4 }); yardSun(); });
S(21, (t, d) => { md('day'); yardDog({ t }); pellCrate('flat'); kidsOut('shock'); const k = ramp(t, 0.15, 0.3); const k2 = ramp(t, 0.35, 0.35); for (const c of [milo, zara, mochi]) { c.root.position.z += 1.3 * k; c.root.rotation.y = lerp(c.root.rotation.y, 0.25, k2); } milo.air = 0.4 * pulse(t, 0.15, 0.3); gate(sm(Math.min(1, Math.max(0, (t - 0.5) / 1.0))));
  push([KNOT.x + 3.4, 5.4, FZ + 14, KNOT.x + 2.6, 4.4, FZ + 1.6, 48], [KNOT.x + 3.3, 5.4, FZ + 13.4, KNOT.x + 2.6, 4.4, FZ + 1.6, 48], t, d); }, 'Come');
// 22 So we did. And he told us everything.
S(22, (t, d) => { md('day'); yardDog({ t }); pellCrate('smile'); gate(1); const z = FZ + 3 - t * 2.4; for (const [c, dz, ph] of [[milo, 0, 0], [zara, 2.8, 0.4], [mochi, 5.6, 0.8]]) { A(c, YX + 4.5, z + dz, PI, z + dz < FZ - 0.5 ? 0 : PLAZA); walkP(c, t + ph, 5, 0.4); face(c, 'flat'); }
  push([YX + 6, 7.6, -11, YX + 4.5, 3.6, 4, 50], [YX + 6, 7.4, -10.4, YX + 4.5, 3.6, 4, 50], t, d); });
S(22, (t, d) => { md('day'); yardDog({ t }); pellCrate('smile'); kidsIn(['smile', 'smile', 'smile']); noodleIn(t); push([799.6, 8.4, 4.9, 798.0, 3, -5.0, 62], [799.6, 8.0, 4.4, 798.0, 3, -5.0, 62], t, d); yardSun(); }, 'And');
// 23 The first Biscuit was my dog. The town loved him so much, I couldn't bear to tell them he was getting old.
const holdOld = () => { OLDPHOTO.visible = true; after(() => { reach(pell, pell.aR, headP(pell).add(V3(1.9, -1.5, -1.25)), [0, -0.85, 0], [0.8, -0.6, -0.2]); OLDPHOTO.lookAt(camera.position); }); };
S(23, (t, d) => { md('day'); yardDog({ t }); pellCrate('smile'); holdOld(); cu(pell, t, d, { dist: 9.4, yaw: -0.5, ty: -0.3, up: 0.3, push: 0.4 }); yardSun(); });
S(23, (t, d) => { md('day'); yardDog({ t }); pellCrate('smile'); holdOld(); yardSun(); after(() => { const p = OLDPHOTO.getWorldPosition(V3(0, 0, 0)); cam([p.x + 2.2, p.y + 0.4, p.z + 1.2, p.x, p.y, p.z, 34]); OLDPHOTO.lookAt(camera.position); }); }, 'town');
S(23, (t, d) => { md('day'); yardDog({ t }); pellCrate('sad'); cu(pell, t, d, { dist: 8.6, yaw: -0.6, ty: 0.3, up: 0.3, push: 0.4 }); yardSun(); }, 'bear');
// 24 So I found another one. And another. Nobody ever had to say goodbye.
S(24, (t, d) => { md('day'); push([809.4, 6.4, -1.6, 814.6, 5.8, -7.4, 38], [810.4, 6.2, -3.2, 814.6, 5.8, -7.4, 32], t, d); sunFrom(-30, 40, 8); });
S(24, (t, d) => { md('day'); yardDog({ t }); pellCrate('sad'); kidsIn(['sad', 'sad', 'sad']); noodleIn(t, { wag: 0.2 }); push([801.6, 7.4, 4.8, 799.4, 3.4, -5, 48], [801.4, 7.2, 4.2, 799.4, 3.4, -5, 48], t, d); yardSun(); }, 'Nobody');
// 25 Mayor Biscuit the Ninth put his chin on Mister Pell's shoe, and sighed.
S(25, (t, d) => { md('day'); pellCrate('smile'); const k = sm(Math.min(1, t / 1.6)); yardDog({ t, x: lerp(801.4, 800.5, k), z: lerp(-3, -2.2, k), chin: lerp(0.25, 0.9, k), wag: 0.1 }); const sigh = pulse(t, d - 1.2, 0.9); BISCUIT.hip.position.y += 0.08 * sigh;
  push([801.2, 7.6, 3.4, 797.4, 1.0, -2.4, 40], [800.9, 7.2, 2.9, 797.4, 1.0, -2.4, 38], t, d); yardSun(); });
// 26 He's tired. And I'm all out of brown dogs with floppy ears.
S(26, (t, d) => { md('day'); yardDog({ t, x: 800.6, chin: 0.75 }); pellCrate('sad'); pell.neck.rotation.x = 0.25; cu(pell, t, d, { dist: 8.8, yaw: -0.55, ty: 0.2, up: 0.3, push: 0.4 }); yardSun(); });
S(26, (t, d) => { md('day'); yardDog({ t, x: 800.6, chin: 0.75 }); pellCrate('flat'); kidsIn(['sad', 'sad', 'flat']); noodleIn(t, { wag: 0.6 }); push([800.6, 7.0, 4.8, 799.6, 3.4, -5, 50], [800.6, 6.8, 4.2, 799.6, 3.4, -5, 50], t, d); yardSun(); }, 'And');
// 27 Mochi looked at Noodle. Then she held him up, very high.
S(27, (t, d) => { md('day'); yardDog({ t, x: 800.6, chin: 0.75 }); pellCrate('flat'); kidsIn(['flat', 'flat', 'flat']); mochi.root.rotation.y = -0.93; mochi.neck.rotation.x = 0.45; noodleIn(t, { head: [-0.4, 0] }); cu(mochi, t, d, { dist: 10, yaw: -0.6, ty: -1.4, up: -0.2, push: 0.5, fov: 42 }); yardSun(); });
function liftUp(k, t) { const ry = ryTo(MOCHI_IN[0], MOCHI_IN[1], 796, -2.6); mochi.root.rotation.y = ry; const u = sm(k);
  for (const [l, s] of [[mochi.aR, 1], [mochi.aL, -1]]) { l.sh.rotation.set(lerp(-1.2, -2.9, u), 0, s * lerp(0.05, 0.3, u)); l.el.rotation.set(-0.1, 0, 0); } mochi.neck.rotation.x = -0.35 * u;
  after(() => { const a = handW(mochi.aR, -0.8), b = handW(mochi.aL, -0.8), c = a.clone().add(b).multiplyScalar(0.5);
    dogAt(NOODLE, c.x, c.z, Math.atan2(a.x - b.x, a.z - b.z), { mode: 'lie', t, wag: 1, gy: c.y + 0.16, chin: 0, head: [-0.1, 0.5] });
    const ctr = dogBack(NOODLE, 0.5); NOODLE.g.position.x += c.x - ctr.x; NOODLE.g.position.z += c.z - ctr.z; }); }
S(27, (t, d) => { md('day'); yardDog({ t, x: 800.6, chin: 0.75 }); pellCrate('flat'); kidsIn(['flat', 'flat', 'happy']); liftUp(sm(Math.min(1, t / 0.8)), t); push([799.9, 2.8, -0.2, 798.4, 6.0, -8.2, 50], [799.8, 2.8, -0.8, 798.4, 6.0, -8.2, 50], t, d); yardSun(); }, 'held');
// 28 He's not brown. But he's very good with paperwork.
S(28, (t, d) => { md('day'); yardDog({ t, x: 800.6, chin: 0.75 }); pellCrate('flat'); kidsIn(['smile', 'smile', 'happy']); liftUp(1, t); push([800.6, 5.0, -0.4, 798.6, 5.6, -8.2, 50], [800.5, 5.0, -1.0, 798.6, 5.6, -8.2, 50], t, d); yardSun(); });
S(28, (t, d) => { md('day'); yardDog({ t, x: 800.6, chin: 0.75, head: [-0.2, -0.3] }); pellCrate(t > 0.4 ? 'happy' : 'flat'); cu(pell, t, d, { dist: 8.8, yaw: -0.5, ty: 0.2, up: 0.3, push: 0.4 }); yardSun(); }, 'paperwork');
// 29 On Monday, the whole town came to the town hall steps, and Mister Pell told them the truth. All nine Biscuits.
S(29, (t, d) => { md('day'); ceremony(); push([THX + 16, 16, 8, THX, 3, -15, 46], [THX + 15, 15, 6.6, THX, 3, -15, 46], t, d); });
S(29, (t, d) => { md('day'); ceremony({ pf: 'flat' }); pell.aL.sh.rotation.set(-1.2, 0, -0.2 - 0.15 * sin(t * 3)); pell.aL.el.rotation.x = -0.4; cu(pell, t, d, { dist: 7.4, yaw: -1.0, ty: -0.3, up: 0.3, push: 0.5 }); }, 'truth');
S(29, (t, d) => { md('day'); ceremony({ crowd: false }); push([NBX + 2.2, 5.6, -6.6, NBX, 5.2, -15.6, 46], [NBX + 2.0, 5.5, -7.4, NBX, 5.2, -15.6, 44], t, d); }, 'All');
// 30 Nobody was angry. Grandma cried a little. Then everybody clapped.
S(30, (t, d) => { md('day'); ceremony({ f: 'flat', pell: false }); push([THX - 1.6, 6.4, -19.4, THX, 4.6, -8, 48], [THX - 1.4, 6.4, -18.8, THX, 4.6, -8, 48], t, d); });
S(30, (t, d) => { md('day'); ceremony({ f: 'flat' }); face(gran, 'sad'); cu(gran, t, d, { dist: 7.4, yaw: 0, push: 0.4 }); }, 'Grandma');
S(30, (t, d) => { md('day'); ceremony({ f: 'happy' }); [gran, mom, mail, painter, t2, k1, k2, zara, milo].forEach((c, i) => clap(c, t, i * 0.7)); push([THX - 3.4, 10.4, -21.4, THX - 1, 4.2, -9.6, 50], [THX - 3.2, 10.0, -20.8, THX - 1, 4.2, -9.6, 50], t, d); }, 'clapped');
// 31 Mister Pell unrolled the new mayor's very first speech. Noodle ate it.
S(31, (t, d) => { md('day'); ceremony({ crowd: false, pell: false }); const o = speech(t, 2.7 * sm(Math.min(1, t / 1.4))); speechCam(t, d, o, 5, 4.4); });
S(31, (t, d) => { md('day'); ceremony({ crowd: false, pell: false }); const chomp = (sin(t * 16) + 1) / 2, eaten = Math.min(2.6, Math.max(0, t - 0.15) * 2.6); const o = speech(t, 2.7, eaten, { pf: 'shock', jaw: 0.3 + 0.6 * chomp, jump: Math.min(0.9, eaten * 0.4) }); speechCam(t, d, o, 4, 3.8); }, 'Noodle');
// 32 Good. It was too long anyway.
S(32, (t, d) => { md('day'); ceremony({ crowd: false, pell: false }); speech(t, 2.7, 2.6, { pf: 'smile', jaw: 0.4 * ((sin(t * 12) + 1) / 2) }); cu(pell, t, d, { dist: 8.8, yaw: 0.2, ty: -0.4, push: 0.5 }); });
// 33 Mayor Biscuit the Ninth lives on a cushion on Mister Pell's porch now. He gets more ear scratches than ever.
S(33, (t, d) => { md('day'); porchDog({ t }); pellPorch('smile'); scratch(pell, pell.aL, BISCUIT, t); push([PELLX - 1, 6.6, 3, PELLX - 1.8, 3.0, -17, 44], [PELLX - 1, 6.2, 0.4, PELLX - 1.8, 3.0, -17, 44], t, d); });
S(33, (t, d) => { md('day'); porchDog({ t, wag: 1 }); pellPorch('happy'); scratch(pell, pell.aL, BISCUIT, t); stand(milo, PELLX - 1.0, -12.6, PI, 'happy', 0.12); stand(zara, PELLX - 1.0, -9.2, PI, 'happy', WALK); stand(mochi, PELLX - 1.0, -4.9, PI, 'happy', 0.12); stand(mail, PELLX - 5.2, -8.0, PI - 0.3, 'happy', WALK);
  push([PELLX + 7, 8.6, -4.0, PELLX - 1.6, 2.6, -15.4, 46], [PELLX + 6.6, 8.4, -4.8, PELLX - 1.6, 2.6, -15.4, 46], t, d); }, 'more');
// 34 Forty-two years. Not one bad law.
S(34, (t, d) => { md('day'); porchDog({ t, wag: 0.6 }); pellPorch('smile'); pell.neck.rotation.y = -0.35; scratch(pell, pell.aL, BISCUIT, t);
  cu(pell, t, d, { dist: 9.6, yaw: -0.45, ty: -0.6, up: 0.2, push: 0.4 }); });
// 35 Mayor Noodle signed his first law that afternoon, with one muddy paw. It says: more walks.
S(35, (t, d) => { md('day'); put(DESK, THX + 9, PLAZA, -12, 0); DESK.scale.set(1, 0.62, 1); LAWD.visible = false; LAW1.visible = t > 1.0; LAW1A.visible = !LAW1.visible; NOODLE.official(true); dogAt(NOODLE, THX + 9.1, -13.5, 0, { mode: 'sit', t, wag: 1, gy: PLAZA });
  const press = pulse(t, 0.45, 1.1); NOODLE.legs[1].rotation.x = 0.78 - 1.1 * press; cam([THX + 8.9, 6.4, -9.4, THX + 8.8, 0.9, -12.4, 40]); }, 'muddy');
S(35, (t, d) => { md('day'); put(DESK, THX + 9, PLAZA, -12, 0); DESK.scale.set(1, 0.62, 1); LAWD.visible = false; LAW1.visible = true; push([THX + 8.7, 3.8, -11.4, THX + 8.7, 0.9, -12, 40], [THX + 8.7, 3.3, -11.6, THX + 8.7, 0.9, -12, 40], t, d); }, 'says');
S(35, (t, d) => { md('day'); porchDog({ t, head: [-0.1, 0.5 * ramp(t, 1.2, 1)] }); pellPorch('happy'); pell.aL.sh.rotation.set(-0.5, 0, -0.05); pell.aL.el.rotation.x = -0.5;
  const x = walker(mochi, PELLX + 4, -2.0, t, -7.6, 'happy'); NOODLE.official(true); walkies(t, x, -7.6, -PI / 2, { gy: WALK, side: 0.001, ahead: 1.9 }); walker(milo, PELLX + 7.4, -2.0, t, -7.7, 'happy'); walker(zara, PELLX + 10.4, -2.0, t, -7.5, 'happy');
  push([PELLX + 4, 8.4, 15, PELLX + 2, 3.6, -12, 48], [PELLX + 3, 8.6, 14, PELLX + 2, 3.6, -12, 48], t, d); }, 'walks');
