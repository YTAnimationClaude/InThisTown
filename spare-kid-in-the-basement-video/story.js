// ======================================================================================================
// ---------- places and helpers for this story ----------
const SL = [KX - 6.8, 1.6], SR = [KX + 6.8, 1.6];                       // left chair (Milo's), right chair (Mochi's)
const DL = V3(KX - 3.7, TBY + 0.08 + 0.62, 1.6), DR = V3(KX + 3.7, TBY + 0.1, 1.6);
const stairZ = (i) => 8.5 - i * 3.0, stairTop = (i) => (i + 1) * 1.5;
const stairYat = (z) => { const i = Math.floor((10.0 - z) / 3.0); return i < 0 ? 0 : (Math.min(i, 5) + 1) * 1.5; };
const SX = BX + 15.2;
// a fork that goes from the pancakes to the mouth and back (u = phase of one forkful)
function eatFork(c, u, dish, o = {}) { u = ((u % 1) + 1) % 1; const ry = c.root.rotation.y, fw = V3(sin(ry), 0, cos(ry)), sd = V3(cos(ry), 0, -sin(ry));
  const up = u < 0.2 ? 0 : u < 0.45 ? sm((u - 0.2) / 0.25) : u < 0.62 ? 1 : u < 0.85 ? 1 - sm((u - 0.62) / 0.23) : 0, stir = u < 0.2 ? sin(u / 0.2 * PI) : 0;
  c.neck.rotation.x = 0.1 * up - 0.05 * pulse(u, 0.6, 0.3); const f0 = Object.values(c.faces).find(x => x.visible); const M0 = wpos(f0).add(V3(sin(ry) * 0.3, -0.24, cos(ry) * 0.3)).addScaledVector(sd, o.sm ?? 0.55);
  const D = dish.clone().add(V3(0, -0.04 * stir, 0)).addScaledVector(sd, o.sx ?? 0.95), B = D.clone().lerp(M0, up); B.y += 0.35 * sin(up * PI);
  const dv = (a) => V3(0, 0, 0).addScaledVector(sd, a[0]).add(V3(0, a[1], 0)).addScaledVector(fw, a[2]).normalize(); const dir = dv(o.dd || [0.2, 1.0, -0.55]).lerp(dv(o.dm || [0.5,-0.45,0.75]), up).normalize(); const F = B.clone().addScaledVector(dir, FKN);
  FORK.visible = true; reach(c, c.aR, F, [0, -0.85, 0], o.pole || [1.5,-0.5,0.0]); FORK.position.set(0, -0.85, 0); FORK.lookAt(B); FORK.translateZ(Math.max(-0.35, Math.min(0.2, wpos(FORK).distanceTo(B) - FKN)));
  FORKB.visible = u > 0.12 && u < 0.5; face(c, u > 0.36 && u < 0.5 ? 'talk' : (o.f || 'smile')); }
// the spare at the breakfast table, eating
const spareEats = (t, f = 'smile', ph = 0) => { seatAt(spare, SL[0], SL[1], PI / 2, 2.45, f); spare.aL.sh.rotation.set(-0.1, 0, -0.12); spare.aL.el.rotation.set(-0.5, 0, 0); eatFork(spare, t / 2.4 + ph, DL, { f }); };
const spareStill = (f = 'smile') => { seatAt(spare, SL[0], SL[1], PI / 2, 2.45, f); for (const l of [spare.aR, spare.aL]) { l.sh.rotation.set(-0.1, 0, 0.12 * (l === spare.aR ? 1 : -1)); l.el.rotation.set(-0.5, 0, 0); } };
const MOMP = [KX - 4.6, -3.4];
const momStands = (f = 'smile') => { A(mom, MOMP[0], MOMP[1], 0, 0); face(mom, f); };
const momJug = (t) => { momStands('smile'); const P = V3(KX - 3.2, TBY + 2.4, -0.6); JUG.visible = true; reach(mom, mom.aR, P.clone().add(V3(0.7, 0, 0)), undefined, [0.6, -0.5, 0.2]); JUG.position.copy(P).add(V3(0, 0, 0)); JUG.rotation.set(0.5, 0, 0.1); };
const milo2 = (x, z, ry, f = 'smile') => { A(milo, x, z, ry, 0); face(milo, f); return milo; };
// Mochi in her chair
const mochiSits = (f = 'happy') => { seatAt(mochi, SR[0], SR[1], -PI / 2, 2.45, f); mochi.body.userData.tail.visible = false; for (const l of [mochi.aR, mochi.aL]) { l.sh.rotation.set(-0.1, 0, l === mochi.aR ? 0.12 : -0.12); l.el.rotation.set(-0.5, 0, 0); } };
const cellarStool = (c, st, f = 'smile', top = 2.6) => { seatAt(c, st[0], st[1], 0, top, f); for (const l of [c.aR, c.aL]) { l.sh.rotation.set(-0.55, 0, l === c.aR ? 0.12 : -0.12); l.el.rotation.set(-0.7, 0, 0); } c.neck.rotation.x = 0.05; if (c === spareZ) { const sk = c.body.children[c.body.children.length - 1]; sk.scale.set(0.9, 0.5, 0.9); sk.position.y = 0.2; } };
const SP1 = [BX - 6, -3.6], SP2 = [BX, -3.6], SP3 = [BX + 6, -3.6];
const spareDown = (f = 'smile') => { cellarStool(spare, SP1, f); };
const woodsPine = (x, z) => { };
const WZ = -30;                                                           // the deep woods: pines behind the old mill
const tapT = 0;
// ======================================================================================================
// 0 In this town, every house keeps a spare kid in the basement.
S(0, (t, d) => { md('day'); shadowHalf = 60; push([-18, 13, -4, 3, 3.4, 9, 48], [-13, 10.5, -1, 3, 3.4, 9, 48], t, d); A(milo, 3.2, 8.4, PI, SW); face(milo, 'smile'); A(k1, -16, -3.0, PI / 2, 0.12); walkP(k1, t, 4.6, 0.34); A(t2, 30 - t * 1.5, 3.0, -PI / 2, 0.12); walkP(t2, t, 4.6, 0.34); });
S(0, (t, d) => { md('day'); A(milo, 3.2, 8.4, PI, SW); face(milo, 'smile'); cu(milo, t, d, { dist: 8.4, yaw: 0.1, push: 0.7, ty: -0.2 }); }, 'every');
S(0, (t, d) => { cellar(); spareDown('smile'); push([BX - 3, 5.6, 12, BX - 5.2, 3.8, -3.6, 44], [BX - 4.2, 5.2, 10.2, BX - 5.6, 3.8, -3.6, 40], t, d); }, 'basement');
// 1 Ours is a boy who looks exactly like me. He sits on a stool by the jam shelf, smiles, and never says a word.
S(1, (t, d) => { cellar(); spareDown('smile'); milo2(BX - 1.6, -1.2, -PI / 2 + 0.5, 'smile'); push([BX + 3, 6, 11.5, BX - 3.6, 3.8, -2.4, 46], [BX + 2.4, 5.6, 10.6, BX - 3.8, 3.8, -2.4, 46], t, d); });
S(1, (t, d) => { cellar(); spareDown('smile'); cu(spare, t, d, { dist: 8.2, yaw: 0.0, push: 0.8, ty: -0.4, fov: 34 }); }, 'sits');
S(1, (t, d) => { cellar(); spareDown('smile'); push([BX - 14, 6.5, 6.5, BX - 6.5, 6.4, -7, 52], [BX - 12, 6.6, 6.0, BX - 6.5, 6.4, -7, 50], t, d); }, 'jam');
S(1, (t, d) => { cellar(); spareDown(t % 3 > 2.8 ? 'blink' : 'smile'); cu(spare, t, d, { dist: 6.0, yaw: 0.05, push: 0.4, ty: -0.2, fov: 30 }); }, 'never');
// 2 I found him when I was seven, looking for strawberry jam.
const onStep = (c, i, f = 'smile', fw = 0) => { A(c, SX, stairZ(i) + fw, 0, stairTop(i)); face(c, f); return c; };
const stepAt = (t, d, i0, i1) => Math.round(lerp(i0, i1, Math.min(1, t / d)));
const milosSteps = (t, d) => { const i = stepAt(t, d, 4, 1); onStep(milo, i, 'smile'); walkP(milo, t, 6, 0.1); };
S(2, (t, d) => { cellar(); spareDown('smile'); milosSteps(t, d); push([BX + 3, 7.0, 15, BX + 11, 5.6, 0, 50], [BX + 3.4, 6.2, 13, BX + 11, 4.2, 1, 50], t, d); });
S(2, (t, d) => { cellar(); spareDown('smile'); const k = ramp(t, 0.2, 0.5); milo2(BX + 3, -3.6, PI, 'happy'); milo.aR.sh.rotation.set(-1.0 * k, 0, 0.15); milo.aR.el.rotation.set(-0.2, 0, 0); milo.neck.rotation.x = -0.3 * k; push([BX + 6.5, 5.4, 4, BX + 3, 4.0, -5.4, 46], [BX + 6, 5.4, 3.4, BX + 3, 4.0, -5.4, 46], t, d); }, 'strawberry');
// 3 Don't mind him, sweetheart. He's for emergencies.
const momStair = (i = 3) => { A(mom, SX, stairZ(i), -PI / 2, stairTop(i)); face(mom, 'smile'); };
S(3, (t, d) => { cellar(); spareDown('smile'); momStair(); milo2(BX + 9.6, 3.0, -PI / 2, 'flat'); cu(mom, t, d, { dist: 9.5, yaw: 0.0, push: 0.6, ty: -0.2, fov: 38 }); });
S(3, (t, d) => { cellar(); spareDown('smile'); momStair(); milo2(BX + 9.6, 3.0, -PI / 2, 'flat'); push([BX + 3.0, 5.5, 8.5, BX + 9, 4.2, 1.6, 52], [BX + 4.4, 5.6, 8.0, BX + 9.4, 4.2, 1.8, 52], t, d); }, 'emergencies');
// 4 I asked what kind of emergency. Mom just handed me the jam.
const JARP = new THREE.Group(); JARP.add(at(cyl(0.6, 1.3, M('#c0243a', { roughness: 0.3 }), 0, 0, 0, JARP, 16)), at(cyl(0.63, 0.2, '#d7dbe6', 0, 0.75, 0, JARP, 16))); noHit(JARP); JARP.visible = false; scene.add(JARP);
S(4, (t, d) => { cellar(); spareDown('smile'); A(mom, BX + 9.4, 2.2, -PI / 2, 0); face(mom, 'smile'); milo2(BX + 5.4, 2.2, PI / 2, 'flat'); const hm = handW(mom, mom.aR); reach(mom, mom.aR, V3(BX + 7.2, 3.6, 3.6), undefined, [0.3, -0.8, 0.2]); JARP.visible = true; JARP.position.set(BX + 7.4, 3.8, 3.6); milo.aR.sh.rotation.set(-1.0, 0, 0.1); push([BX + 7.5, 5.4, 11, BX + 7.4, 3.8, 2.2, 42], [BX + 7.5, 5.0, 9.6, BX + 7.4, 3.8, 2.2, 38], t, d); });
// 5 Every house has one. Zara's has a spare Zara. Mister Pell has a spare Mister Pell, and he's much nicer.
S(5, (t, d) => { cellar(); STOOL_Z.visible = true; STOOL_Z.position.x = BX + 6 - 6.0; cellarStool(spareZ, [BX + 0, -3.6], 'happy'); push([BX + 3, 5.8, 11, BX, 3.8, -3.6, 46], [BX + 2, 5.6, 9.8, BX, 3.8, -3.6, 44], t, d); }, 'Zara\'s');
S(5, (t, d) => { md('day'); A(t1, 8, SSZ, PI, SW); face(t1, 'flat'); cu(t1, t, d, { dist: 8.2, yaw: 0.1, push: 0.6, ty: -0.2, fov: 36 }); }, 'Pell');
S(5, (t, d) => { md('day'); A(t1, 8, SSZ, PI, SW); face(t1, 'happy'); t1.neck.rotation.z = sin(t * 2) * 0.1; cu(t1, t, d, { dist: 6.4, yaw: -0.15, push: 0.4, ty: -0.2, fov: 32 }); }, 'nicer');
// 6 Mom only has one big rule. Never go into the woods behind our house.
S(6, (t, d) => { kitchen(); momStands('flat'); const k = ramp(t, 0.15, 0.4); mom.aR.sh.rotation.set(-1.0 * k, 0, 1.2 * k); mom.aR.el.rotation.set(-0.15, 0, 0); cu(mom, t, d, { dist: 10, yaw: 0.0, push: 0.7, ty: -0.5, fov: 40 }); });
const LX = WX + 6;
S(6, (t, d) => { md('woods'); shadowHalf = 70; push([LX, 4.6, 34, LX, 7.5, -60, 52], [LX, 4.4, 30, LX, 8.0, -60, 48], t, d); }, 'woods');
// 7 So of course, on Saturday, when Zara dared me, I went.
S(7, (t, d) => { md('woods'); shadowHalf = 40; A(zara, LX + 2.2, 16, -0.5, 0.4); face(zara, 'happy'); const k = ramp(t, 0.2, 0.4); zara.aR.sh.rotation.set(-1.4 * k, 0, 0.35); zara.aR.el.rotation.set(-0.1, 0, 0); A(milo, LX - 2.2, 16, 0.5, 0.4); face(milo, 'flat'); push([LX - 0.6, 5.2, 26, LX, 4.4, 16, 42], [LX - 0.4, 5.0, 25, LX, 4.4, 16, 42], t, d); }, 'Saturday');
S(7, (t, d) => { md('woods'); shadowHalf = 50; const z = 8 - t * 4.2; A(milo, LX, z, PI, 0.4); walkP(milo, t, 7, 0.55); face(milo, 'flat'); cam([LX + 3.0, 4.6, z + 9.5, LX, 3.6, z - 6, 46]); }, 'went');
// 8 The woods were tall and dark and quiet. I walked and walked, and found nothing at all.
const inWoods = (dusk = 0) => { md(dusk ? 'woodsdusk' : 'woods'); shadowHalf = 50; };
S(8, (t, d) => { inWoods(); const z = -22 - t * 3.2; A(milo, LX, z, PI, 0.4); walkP(milo, t, 6.5, 0.5); face(milo, 'flat'); cam([LX - 2.0, 12, z + 18, LX, 5.5, z - 16, 56]); });
S(8, (t, d) => { inWoods(); const z = -50 - t * 3.2; A(milo, LX, z, PI, 0.4); walkP(milo, t, 6.5, 0.5); face(milo, 'flat'); cam([LX + 3.0, 3.2, z + 7.2, LX, 4.2, z - 3, 54]); }, 'walked');
// 9 Not a path. Not a bird. Just trees, going on forever, and something behind me that stopped whenever I stopped.
const MZ9 = -84;
S(9, (t, d) => { inWoods(); const z = MZ9 - t * 2.0; A(milo, LX, z, PI, 0.4); walkP(milo, t, 6, 0.4); face(milo, 'sad'); cam([LX - 2.4, 4.6, z + 8.8, LX, 4.0, z - 4, 50]); }, 'Not');
S(9, (t, d) => { inWoods(); A(milo, LX, MZ9, 0, 0.4); face(milo, 'shock'); A(spare, LX, MZ9 + 11, PI, 0.4); face(spare, 'smile'); cam([LX + 1.6, 6.4, MZ9 - 10, LX, 4.4, MZ9 + 8, 36]); }, 'behind');
S(9, (t, d) => { inWoods(); A(milo, LX, MZ9, 0, 0.4); face(milo, 'shock'); A(spare, LX, MZ9 + 6, PI, 0.4); face(spare, 'smile'); cam([LX - 1.4, 6.4, MZ9 - 9.5, LX, 4.4, MZ9 + 6, 34]); }, 'stopped');
// 10 It was dark by the time I got home. I crept straight into bed.
S(10, (t, d) => { inWoods(1); const z = -4 + t * 2.4; A(milo, LX, z, 0, 0.4); walkP(milo, t, 3.8, 0.3); face(milo, 'flat'); cam([LX - 3.0, 4.4, z + 13, LX, 4.0, z, 44]); });
S(10, (t, d) => { darkRoom(); inBed('blink'); const h = headP(milo); push([h.x + 1.6, h.y + 3.8, h.z + 4.6, h.x, h.y, h.z, 36], [h.x + 1.4, h.y + 3.5, h.z + 4.1, h.x, h.y, h.z, 36], t, d); }, 'bed');
// 11 In the morning, I smelled pancakes. I ran downstairs, and stopped.
const MILOK = [KX - 12.8, 6.0];
S(11, (t, d) => { kitchen(); milo2(MILOK[0], MILOK[1], PI / 2 - 0.35, 'happy'); milo.neck.rotation.x = -0.3 * sg(t, 0.1, 0.5); cu(milo, t, d, { dist: 7.0, yaw: 0.35, push: 0.5, ty: -0.2, fov: 38 }); });
S(11, (t, d) => { kitchen(); milo2(MILOK[0], MILOK[1], PI / 2 - 0.35, 'shock'); spareStill('smile'); momStands('smile'); push([KX - 15, 6.4, 12.2, KX + 1, 4.2, 0.4, 48], [KX - 14.4, 6.2, 11.4, KX + 1, 4.2, 0.4, 48], t, d); }, 'stopped');
// 12 Somebody was sitting in my chair, eating my pancakes. Somebody with my face, my hoodie, and my exact haircut.
S(12, (t, d) => { kitchen(); milo2(MILOK[0], MILOK[1], PI / 2 - 0.35, 'shock'); spareEats(t, 'smile'); momStands('smile'); push([KX - 16, 6.8, 11, KX - 3, 4.4, 1.6, 46], [KX - 15, 6.6, 10.2, KX - 3, 4.4, 1.6, 46], t, d); });
S(12, (t, d) => { kitchen(); spareEats(t, 'smile'); cu(spare, t, d, { dist: 6.8, yaw: 0.0, push: 0.5, ty: -0.2, fov: 32 }); }, 'face');
S(12, (t, d) => { kitchen(); spareEats(t + 1, 'smile'); push([KX - 2.4, 7.0, 6.4, KX - 6.8, 4.9, 1.6, 40], [KX - 3.2, 6.8, 6.0, KX - 6.8, 4.9, 1.6, 38], t, d); }, 'haircut');
// 13 The spare had come up from the basement. And Mom was pouring him juice like it was nothing.
S(13, (t, d) => { kitchen(); KDOOR.rotation.y = 1.45; milo2(MILOK[0], MILOK[1], PI / 2 - 0.35, 'shock'); spareEats(t, 'smile'); push([KX - 2, 7.5, 12.5, KX - 5.6, 4.6, -3.8, 50], [KX - 3.0, 7.2, 11.0, KX - 6.0, 4.6, -3.8, 50], t, d); });
S(13, (t, d) => { kitchen(); KDOOR.rotation.y = 1.45; spareEats(t, 'smile'); momJug(t); push([KX - 0.5, 6.8, 6.4, KX - 3.2, 5.6, -1.0, 40], [KX - 1.2, 6.6, 6.0, KX - 3.2, 5.6, -1.0, 38], t, d); }, 'pouring');
// 14 That's my chair!
S(14, (t, d) => { kitchen(); spareEats(t, 'smile'); momStands('smile'); milo2(MILOK[0] + 1, MILOK[1] - 1.5, PI / 2 - 0.2, 'shock'); const k = ramp(t, 0.1, 0.25); milo.aR.sh.rotation.set(-1.6 * k, 0, 0.2); milo.aR.el.rotation.set(-0.1, 0, 0); push([KX - 15.5, 6.4, 8.5, KX - 8, 4.6, 3.6, 46], [KX - 14.5, 6.2, 8.0, KX - 8, 4.6, 3.6, 46], t, d); });
// 15 No. It's mine.
S(15, (t, d) => { kitchen(); spareStill('flat'); spare.neck.rotation.y = -0.15; cu(spare, t, d, { dist: 6.0, yaw: 0.25, push: 0.5, ty: -0.2, fov: 32 }); });
// 16 Oh dear. Which one of you is mine?
S(16, (t, d) => { kitchen(); momStands('sad'); mom.neck.rotation.y = sin(t * 2.2) * 0.35; cu(mom, t, d, { dist: 7.4, yaw: -1.0, up: 0.8, push: 0.5, ty: -0.3, fov: 34 }); });
S(16, (t, d) => { kitchen(); momStands('sad'); mom.neck.rotation.y = sin(t * 2.2) * 0.35; spareStill('smile'); milo2(MILOK[0] + 1.6, MILOK[1] - 1.6, PI / 2 - 0.2, 'sad'); push([KX - 4, 8.0, 16, KX - 4, 4.6, 0, 52], [KX - 4, 7.6, 15, KX - 4, 4.6, 0, 50], t, d); }, 'one');
// 17 I am Milo! My birthday is in March! My hamster is Biscuit!
S(17, (t, d) => { kitchen(); milo2(MILOK[0] + 1.6, MILOK[1] - 1.4, PI / 2 - 0.15, 'talk'); spare.root.visible = false; spareStill('smile'); armsUpP(milo, 0.5 + 0.2 * sin(t * 9), 0); cu(milo, t, d, { dist: 6.8, yaw: 0.2, push: 0.5, ty: -0.2, fov: 36 }); });
// 18 March. Biscuit. My best friend is Dash.
S(18, (t, d) => { kitchen(); spareStill('smile'); spare.neck.rotation.y = 0.1 * sin(t * 1.5); cu(spare, t, d, { dist: 6.4, yaw: 0.1, push: 0.5, ty: -0.2, fov: 32 }); });
// 19 He knew everything. Every answer, every secret, every embarrassing thing I had ever done.
S(19, (t, d) => { kitchen(); milo2(MILOK[0] + 1.6, MILOK[1] - 1.4, PI / 2 - 0.15, 'shock'); cu(milo, t, d, { dist: 6.0, yaw: 0.2, push: 0.5, ty: -0.2, fov: 34 }); });
S(19, (t, d) => { kitchen(); spareStill('smile'); milo2(KX - 10.0, 4.4, PI / 2 + 0.2, 'shock'); push([KX - 9.5, 7.4, 14, KX - 7.8, 4.6, 3.0, 40], [KX - 9.0, 7.2, 13.2, KX - 7.8, 4.6, 3.0, 40], t, d); }, 'embarrassing');
// 20 Well. I honestly can't tell.
S(20, (t, d) => { kitchen(); momStands('sad'); const k = ramp(t, 0.1, 0.3); for (const [l, s] of [[mom.aR, 1], [mom.aL, -1]]) { l.sh.rotation.set(-0.5 * k, 0, s * (0.2 + 0.9 * k)); l.el.rotation.set(-0.6 * k, 0, 0); } cu(mom, t, d, { dist: 8.0, yaw: -1.15, up: 0.4, push: 0.6, ty: -0.3, fov: 40 }); });
// 22 Milo? Can I have your crust?
const MKX = KX + 1.6, MKZ = 7.6;
const crustHand = () => { milo2(MKX, MKZ, PI / 2, 'flat'); const H = V3(MKX + 2.7, 3.7, MKZ - 1.2); reach(milo, milo.aR, H, undefined, [1.2, -0.5, 0.0]); holdAt(CRUST_M, handW(milo, milo.aR), V3(1, 0, 0), V3(0, 1, 0), 1.5, 0.35); };
const mochiAsk = (f = 'happy') => { A(mochi, MKX + 4.6, MKZ, -PI / 2, 0); face(mochi, f); mochi.body.userData.tail.visible = false; };
S(22, (t, d) => { kitchen(); mochiSits('happy'); spareStill('smile'); cu(mochi, t, d, { dist: 6.4, yaw: -0.2, push: 0.4, ty: -0.2, fov: 32 }); });
S(22, (t, d) => { kitchen(); spareStill('smile'); crustHand(); mochiAsk('happy'); push([KX + 3.2, 7.6, 28, KX + 3.2, 4.6, MKZ, 38], [KX + 3.2, 7.2, 26, KX + 3.2, 4.6, MKZ, 36], t, d); }, 'crust');
// 23 I held it out before she even finished asking. I've handed Mochi my toast crust every day since she was two.
S(23, (t, d) => { kitchen(); spareStill('smile'); crustHand(); mochiAsk('happy'); mochi.aR.sh.rotation.set(-1.3, 0, 0.1); push([KX + 3.2, 7.2, 25, KX + 3.2, 4.8, MKZ, 34], [KX + 3.2, 7.0, 23, KX + 3.2, 4.8, MKZ, 30], t, d); });
S(23, (t, d) => { kitchen(); spareStill('smile'); crustHand(); mochiAsk('happy'); push([KX - 4, 7.4, 17, KX - 3, 4.4, 4.4, 50], [KX - 3.4, 7.2, 16.4, KX - 3, 4.4, 4.4, 50], t, d); }, 'since');
// 24 The spare looked at his crust. He looked at Mochi. And then he ate it himself.
const CRUSTP = V3(KX - 3.2, TBY + 0.2, 2.9);
const crustOnPlate = () => { CRUST_S.visible = true; CRUST_S.position.copy(CRUSTP); CRUST_S.rotation.set(0, PI / 2, 0); };
S(24, (t, d) => { kitchen(); crustOnPlate(); seatAt(spare, SL[0], SL[1], PI / 2, 2.45, 'flat'); spare.aL.sh.rotation.set(-0.1, 0, -0.12); spare.aL.el.rotation.set(-0.5, 0, 0); eatFork(spare, 0.3 + 0.5 * sg(t, d * 0.4, d), CRUSTP.clone().add(V3(0, 0.1, 0)), { f: 'flat', sx: 1.5, sm: 0.9 }); cu(spare, t, d, { dist: 8.2, yaw: 0.35, push: 0.5, ty: -0.2, fov: 36 }); });
S(24, (t, d) => { kitchen(); spareStill('flat'); spare.neck.rotation.y = 0.5 * sg(t, 0.2, 0.7) - 0.5 * sg(t, 0.8, 1.4); push([KX - 9.5, 6.8, 6.6, KX - 6.8, 5.2, 1.6, 40], [KX - 9.0, 6.6, 6.2, KX - 6.8, 5.2, 1.6, 38], t, d); }, 'looked');
S(24, (t, d) => { kitchen(); spareStill('smile'); spare.neck.rotation.x = 0.1 * pulse(t, 0.3, 0.5); cu(spare, t, d, { dist: 6.0, yaw: 0.3, push: 0.4, ty: -0.2, fov: 30 }); }, 'himself');
// 25 That's the real one.
S(25, (t, d) => { kitchen(); mochiSits('happy'); const k = ramp(t, 0.05, 0.2); mochi.aR.sh.rotation.set(-0.1 - 1.9 * Math.pow(k, 0.6), 0, 0.5 * k); mochi.aR.el.rotation.set(-0.5 + 0.4 * Math.pow(k, 0.6), 0, 0); mochi.neck.rotation.y = 0.3 * k; cu(mochi, t, d, { dist: 6.0, yaw: -0.3, push: 0.5, ty: -0.2, fov: 32 }); });
// 26 The spare smiled. He pushed in his chair, and walked back down the basement stairs without a word.
const WPATH = [[KX - 10.4, 1.6], [KX - 10.4, -4.6], [KX - 6.0, -6.4], [KX - 6.0, -9.6]];
const spareWalk = (k) => { const L = [0, 0, 0]; let tot = 0; for (let i = 0; i < 3; i++) { L[i] = Math.hypot(WPATH[i + 1][0] - WPATH[i][0], WPATH[i + 1][1] - WPATH[i][1]); tot += L[i]; } let m = k * tot, i = 0; while (i < 2 && m > L[i]) { m -= L[i]; i++; } const f = Math.min(1, m / L[i]);
  const x = lerp(WPATH[i][0], WPATH[i + 1][0], f), z = lerp(WPATH[i][1], WPATH[i + 1][1], f), ry = Math.atan2(WPATH[i + 1][0] - WPATH[i][0], WPATH[i + 1][1] - WPATH[i][1]); A(spare, x, z, ry, 0); walkP(spare, k * 30, 6, 0.4); face(spare, 'smile'); };
S(26, (t, d) => { kitchen(); const k = sg(t, 0.2, d); KDOOR.rotation.y = 1.45 * sg(k, 0.3, 0.55); A(mom, KX - 3.4, -2.2, 0, 0); face(mom, 'smile'); spareWalk(k * 0.95); push([KX - 13, 7.2, 12, KX - 7, 4.4, 0, 46], [KX - 12, 7.0, 11.2, KX - 8, 4.4, -1, 46], t, d); });
S(26, (t, d) => { kitchen(); KDOOR.rotation.y = 1.45; A(spare, KX - 6, -7.0 - 0.8 * sg(t, 0, d), PI, 0); walkP(spare, t, 5, 0.3); face(spare, 'smile'); push([KX - 5.4, 5.6, 4.2, KX - 6, 4.2, -7.6, 40], [KX - 5.6, 5.4, 3.4, KX - 6, 4.2, -7.6, 36], t, d); }, 'without');
// 27 Well. Emergency over. Eat your pancakes.
S(27, (t, d) => { kitchen(); momStands('smile'); cu(mom, t, d, { dist: 7.0, yaw: 0.0, push: 0.5, ty: -0.2, fov: 34 }); });
// 28 That night, I went down to the basement to look.
const stairsDown = (t, d) => { const i = stepAt(t, d, 4, 0); onStep(milo, i, 'flat'); walkP(milo, t, 5.4, 0.1); };
S(28, (t, d) => { cellar(0.6); spareDown('smile'); stairsDown(t, d); push([BX + 3, 7.4, 15, BX + 11, 5.8, 0, 50], [BX + 3.4, 6.2, 13, BX + 11, 3.8, 2, 50], t, d); });
S(28, (t, d) => { cellar(0.6); spareDown('smile'); A(milo, BX + 11.0, 6.6, -PI / 2 + 0.6, 0); face(milo, 'flat'); push([BX + 4.8, 5.4, 12.2, BX + 0.5, 3.8, -3.4, 46], [BX + 4.4, 5.2, 11.0, BX - 1.5, 3.8, -3.4, 44], t, d); }, 'look');
// 29 My spare sat on his stool by the jam, smiling. Next to him sat a second stool, with a smiling spare Mochi on it.
const twoStools = () => { spareDown('smile'); STOOL_MO.visible = true; cellarStool(spareM, SP2, 'happy'); spareM.body.userData.tail.visible = false; };
S(29, (t, d) => { cellar(); spareDown('smile'); milo2(BX + 2.4, 4.2, -PI / 2 + 0.7, 'flat'); push([BX + 5, 5.6, 11, BX - 5, 3.8, -3.2, 46], [BX + 4.2, 5.4, 10, BX - 5.6, 3.8, -3.2, 44], t, d); });
S(29, (t, d) => { cellar(); twoStools(); push([BX - 10.5, 5.6, 9.5, BX - 3, 3.8, -3.6, 46], [BX - 9.2, 5.4, 8.8, BX - 2.8, 3.8, -3.6, 46], t, d); }, 'second');
S(29, (t, d) => { cellar(); twoStools(); cu(spareM, t, d, { dist: 6.4, yaw: 0.0, push: 0.5, ty: -0.2, fov: 32 }); }, 'smiling');
// 30 And a third stool. Empty. With a little sign that said MOM.
S(30, (t, d) => { cellar(); twoStools(); STOOL_MOM.visible = true; push([BX + 1.5, 5.2, 10.5, BX + 3, 3.6, -3.6, 52], [BX + 3.4, 4.6, 9.2, BX + 6, 3.4, -3.6, 46], t, d); });
S(30, (t, d) => { cellar(); twoStools(); STOOL_MOM.visible = true; push([BX + 8.4, 3.2, 3.0, BX + 6, 2.4, -3.6, 34], [BX + 7.6, 3.0, 2.2, BX + 6, 2.2, -3.6, 30], t, d); }, 'sign');
// 31 I thought about that for a long time. Then I went back upstairs.
S(31, (t, d) => { cellar(0.8); twoStools(); STOOL_MOM.visible = true; milo2(BX + 8.6, 4.8, -PI / 2 - 0.6, 'flat'); cu(milo, t, d, { dist: 6.6, yaw: 0.0, push: 0.5, ty: -0.2, fov: 32 }); });
S(31, (t, d) => { cellar(0.8); twoStools(); STOOL_MOM.visible = true; const i = stepAt(t, d, 0, 4); onStep(milo, i, 'flat'); milo.root.rotation.y = PI; walkP(milo, t, 5.4, 0.1); push([BX + 3, 7.4, 15, BX + 11, 5.8, 0, 50], [BX + 3.4, 6.4, 13, BX + 11, 5.0, 0, 50], t, d); }, 'upstairs');
// 32 Mom was making toast, humming. She cut the crust off hers, and put it on the edge of her plate.
const PLATE_M = V3(KX, TBY + 0.1, -0.2);
S(32, (t, d) => { kitchen(); A(mom, KX + 9.8, -4.6, 0, 0); face(mom, 'smile'); mom.neck.rotation.z = sin(t * 3) * 0.08; push([KX + 3, 6.8, 7.4, KX + 10.4, 4.6, -6.0, 46], [KX + 4, 6.6, 7.0, KX + 10.4, 4.6, -6.0, 46], t, d); });
S(32, (t, d) => { kitchen(); A(mom, KX - 4.2, -2.4, 0, 0); face(mom, 'smile'); const k = sg(t, 0.1, d * 0.8); TOAST.visible = true; TOAST.position.set(KX, TBY + 0.18, -0.2); CRUST_S.visible = k > 0.5; CRUST_S.position.set(KX + 1.3, TBY + 0.14, -0.2 + 0.4); push([KX + 1.0, 7.4, 4.2, KX, TBY + 0.4, -0.2, 38], [KX + 0.6, 6.8, 3.2, KX, TBY + 0.3, -0.2, 32], t, d); }, 'crust');
// 33 She didn't offer it to anybody. She never has.
const finalTable = () => { kitchen(); seatAt(mom, KX, -4.6, 0, 2.45, 'smile'); mom.aR.sh.rotation.set(-0.8, 0, 0.1); mom.aL.sh.rotation.set(-0.8, 0, -0.1); mom.aR.el.rotation.set(-0.8, 0, 0); mom.aL.el.rotation.set(-0.8, 0, 0); mochiSits('flat'); SET_R.visible = true; TOAST.visible = true; TOAST.position.set(KX, TBY + 0.18, -0.2); CRUST_S.visible = true; CRUST_S.position.set(KX + 1.3, TBY + 0.14, 0.2);
  seatAt(milo, SL[0], SL[1], PI / 2, 2.45, 'flat'); };
S(33, (t, d) => { finalTable(); cu(mom, t, d, { dist: 7.0, yaw: 0.5, up: 1.6, push: 0.5, ty: -0.3, fov: 34 }); });
S(33, (t, d) => { finalTable(); push([KX + 1.4, 6.8, 3.6, KX + 1.2, TBY + 0.4, 0.1, 30], [KX + 1.2, 6.4, 3.0, KX + 1.2, TBY + 0.3, 0.1, 26], t, d); }, 'never');
// 34 Mochi looked at me. I looked at Mochi. And we both just kept eating.
S(34, (t, d) => { finalTable(); mochi.neck.rotation.y = 0.5 * sg(t, 0.1, 0.5); milo.neck.rotation.y = -0.4 * sg(t, 0.5, 1.0); push([KX - 1, 8.4, 15, KX, 4.8, 0.4, 52], [KX - 0.2, 7.2, 12.4, KX, 4.9, -0.6, 44], t, d); });
S(34, (t, d) => { finalTable(); cu(mom, t, d, { dist: 6.0, yaw: 0.0, push: 0.9, ty: -0.3, fov: 28 }); }, 'eating');
