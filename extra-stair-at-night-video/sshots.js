// ====================== THE EXTRA STEP: the shots (one block per line of the script) ======================
const N = 13, G13 = stairGeo(13), G12 = stairGeo(12);
const FRONT = [889, 3.4, 17.5, 889, 6.6, -8, 50];                    // low in the kitchen, looking up the stairs
const FRONT2 = [889, 3.0, 14.5, 889, 5.8, -8, 50];
const BOTTOM = [891.4, 3.6, 6.8, 889.3, 1.0, 0.4, 40];                   // low, close on the bottom steps
const EVE_M = [893.6, 9.4], EVE_K = [889.3, 3.4];                         // where Mom stands; the foot of the stairs
const nodK = (t, t0, d = 0.9) => sin(clamp((t - t0) / d) * PI * 2) * 0.22 * (1 - clamp((t - t0) / d));
// the girl at the stove, stirring (u = phase); her spoon stays upright in her fist
function stirring(t, f = 'smile', look = 0) { const g = standC(girl, 910.9, 10.5, PI / 2, f, 1.04); const P = wpos(POT); const a = t * 3.2;
  SPOONG.visible = true; reach(girl, girl.aR, new THREE.Vector3(P.x - 0.2 + Math.cos(a) * 0.28, P.y + 2.3, P.z + Math.sin(a) * 0.28)); upright(SPOONG, girl); girl.aL.sh.rotation.set(-0.25, 0, -0.08);
  if (look) { girl.neck.rotation.y = -0.9 * look; } return g; }
// the old table: two mugs, the checkers board, the jar
function oldTable(o = {}) { MUG.visible = MUG2.visible = true; MUG.position.set(900.35, KTOP + 0.03, 10.0); MUG2.position.set(905.3, KTOP + 0.03, 9.0); MUG.rotation.y = PI; MUG2.rotation.y = 0;
  MUG.userData.mm.forEach(m => m.visible = o.mm !== false); MUG2.userData.mm.forEach(m => m.visible = true); CHECK.visible = o.check !== false; CHECK.position.set(903.2, KTOP + 0.03, 10.6); JAR.visible = !!o.jar; JAR.position.set(905.9, KTOP + 0.03, 8.9); }
const GIRLT = [910.0, 12.8, -2.0], MFLOOR = [889.8, 3.7, 0.9];
const miloFloor = (f, t) => { standC(milo, MFLOOR[0], MFLOOR[1], MFLOOR[2], f); socks(true); return milo; };
function girlTurned(f = 'smile') { standC(girl, GIRLT[0], GIRLT[1], GIRLT[2], f); girl.aR.sh.rotation.set(-0.15, 0, 0.1); girl.aL.sh.rotation.set(-0.15, 0, -0.1); return girl; }
const oldSeats = (fm = 'smile', fg = 'smile') => { seatK(milo, 'milo', fm); socks(true); seatK(girl, 'gran', fg); };
const OLD2 = (t, d) => push([893.4, 8.4, 17.4, 902.6, 3.6, 9.0, 58], [893.8, 8.2, 16.8, 902.6, 3.6, 9.0, 58], t, d);

// 0 In this town, the stairs have one extra step at night.
S(0, (t, d) => { md('night'); shadowHalf = 60; push([-24, 7.5, 16, -24, 7, -24, 50], [-24, 7.2, 9, -24, 6.6, -24, 50], t, d); });
S(0, (t, d) => { kmood('night', _T); XGLOW.material.opacity = 0.5 + 0.3 * sin(t * 5); push(FRONT, [889.6, 4.4, 9.5, 889.3, 1.2, 0.2, 44], t, d, eo); }, 'extra');
// 1 Our stairs have twelve steps. I've counted them a thousand times. Twelve up, twelve down.
S(1, (t, d) => { kmood('day'); standC(milo, 889, 4.2, PI, 'smile'); pointP(milo, -1.9); push([889.6, 5.6, 14, 889, 6.4, -6, 52], [889.4, 5.8, 13, 889, 6.6, -6, 52], t, d); });
S(1, (t, d) => { kmood('day'); standC(milo, 889.2, 4.4, 0.15, 'happy'); pointP(milo, -2.5); milo.neck.rotation.x = 0.1 * sin(t * 6);
  cu(milo, t, d, { dist: 9, yaw: 0.1, push: 0.6, ty: -0.6, fov: 44 }); }, 'counted');
S(1, (t, d) => { kmood('day'); onStairs(milo, 12, lerp(0.5, 6.5, clamp(t / d)), PI, t, 'smile'); push([889, 4.0, 13, 889, 6.0, -8, 52], [889, 5.2, 12, 889, 7.2, -8, 52], t, d); }, 'Twelve', 1);
S(1, (t, d) => { kmood('day'); onStairs(milo, 12, lerp(9.8, 5.0, clamp(t / d)), 0, t, 'happy'); still(FRONT2); }, 'down');
// 2 But after dark, there are thirteen.
S(2, (t, d) => { const k = ramp(t, 0.35, 0.5); if (t < 0.35) kmood('day'); else kmood('night', _T); if (t >= 0.35) { const g = ramp(t, 0.55, d - 0.7); XSTEP.forEach(m => { m.position.y = m.userData.y0 - (G13.r + 0.18) * (1 - g); }); }
  still([889, 3.2, 15.5, 889, 5.6, -8, 50]); });
S(2, (t, d) => { kmood('night', _T); XGLOW.material.opacity = 0.7 + 0.2 * sin(t * 6); push([890.6, 5.4, 12.0, 889.3, 1.8, -1.0, 46], [890.4, 4.8, 10.4, 889.3, 1.4, -0.5, 44], t, d); }, 'thirteen');
// 3 Every house in town is the same. The extra one is always at the bottom, and it's a little darker than the others.
S(3, (t, d) => { md('night'); shadowHalf = 80; push([-40, 26, 28, -44, 4, -26, 52], [-36, 28, 26, -44, 4, -26, 52], t, d); });
S(3, (t, d) => { kmood('night', _T); XGLOW.material.opacity = 0.6; push([892.6, 5.8, 11.6, 889.3, 1.6, -0.5, 46], [892.2, 5.4, 10.4, 889.3, 1.4, -0.2, 44], t, d); }, 'bottom');
S(3, (t, d) => { kmood('night', _T); XGLOW.material.opacity = 0.6; push([887.6, 4.2, 8.6, 889.3, 1.2, -0.4, 42], [887.8, 3.8, 7.6, 889.3, 1.1, -0.4, 40], t, d); }, 'darker');
// 4 And nobody ever steps on it. Not ever. You just take a big step over it, like a puddle.
S(4, (t, d) => { kmood('eve'); standC(milo, 889.3, lerp(6.5, EVE_K[1], ramp(t, 0, d * 0.8)), PI, 'flat'); if (t < d * 0.8) walkP(milo, t, 6, 0.4); push([893.6, 6.2, 14.5, 889.3, 2.8, 0.5, 48], [893.2, 6.0, 13.8, 889.3, 2.8, 0.5, 48], t, d); });
S(4, (t, d) => { kmood('eve'); const k = ramp(t, 0.05, 0.75); if (k < 1) jumpOver(milo, N, k, PI, t, 'happy', 1.0); else onStairs(milo, N, 2 + (t - 0.8) * 1.6, PI, t, 'happy'); push([892.6, 4.6, 11.5, 889, 2.6, 0, 48], [892.4, 4.8, 11.0, 889, 3.0, -1, 48], t, d); }, 'big');
// 5 Big step, you two. Then bed.
const eveFamily = (fm = 'smile', fk = 'happy', fmom = 'smile') => { standC(mom, EVE_M[0], EVE_M[1], -2.59, fmom); standC(mochi, EVE_K[0], EVE_K[1], PI, fk); standC(milo, 890.8, 5.8, PI - 0.5, fm); };
S(5, (t, d) => { kmood('eve'); eveFamily(); milo.root.visible = mochi.root.visible = false; mom.aR.sh.rotation.set(-1.3, 0, 0.2); mom.aR.el.rotation.x = -0.3; lookTo(mom, EVE_K[0], EVE_K[1], 0.6); cu(mom, t, d, { dist: 8, yaw: 0.3, push: 0.6 }); });
// 6 Big step!
S(6, (t, d) => { kmood('eve'); eveFamily(); mom.root.visible = milo.root.visible = false; standC(mochi, EVE_K[0], EVE_K[1], 0.35, 'happy'); armsUpP(mochi, ramp(t, 0, 0.3)); cu(mochi, t, d, { dist: 7.2, yaw: 0.1, push: 0.5, ty: 0.2 }); });
// 106 Mochi always jumps it with both feet. It's her favorite part of the day.
S(106, (t, d) => { kmood('eve'); onStairs(milo, N, 6, 0.3, t, 'happy');
  const k = ramp(t, 0.4, 0.9); if (t < 0.4) standC(mochi, EVE_K[0], EVE_K[1], PI, 'happy'); else if (k < 1) jumpOver(mochi, N, k, PI, t, 'happy'); else onStairs(mochi, N, 2, PI, t, 'happy'); if (k > 0 && k < 1) armsUpP(mochi, 1);
  push([890.6, 5.2, 13.5, 889.3, 3.0, 0, 50], [890.4, 5.4, 12.8, 889.3, 3.4, -0.5, 50], t, d); });
S(106, (t, d) => { kmood('eve'); onStairs(mochi, N, 2, 0.25, t, 'happy'); armsUpP(mochi, 0.8 + 0.2 * sin(t * 6)); const h = headP(mochi); push([h.x + 1.2, h.y + 0.2, h.z + 7.2, h.x, h.y - 0.6, h.z, 40], [h.x + 1.0, h.y + 0.2, h.z + 6.4, h.x, h.y - 0.6, h.z, 40], t, d); }, 'favorite');
// 7 Nobody knows where it goes. Mom says it's just the house settling. Grandma never says anything. She just smiles, and steps over it like everybody else.
S(7, (t, d) => { kmood('night', _T); XGLOW.material.opacity = 0.55 + 0.35 * sin(t * 3.1); push([890.4, 4.6, 10.0, 889.3, 1.2, -0.5, 44], [890.2, 4.0, 8.4, 889.3, 1.0, 0.0, 40], t, d); });
S(7, (t, d) => { kmood('eve'); standC(mom, EVE_M[0], EVE_M[1], -2.59, 'flat'); const s = pulse(t, 0.2, 0.9); for (const [l, sg] of [[mom.aR, 1], [mom.aL, -1]]) { l.sh.rotation.set(-0.5 * s, 0, sg * (0.25 + 0.5 * s)); l.el.rotation.x = -0.7 * s; } mom.neck.rotation.z = 0.12 * s;
  cu(mom, t, d, { dist: 8.2, yaw: 0.2, push: 0.5 }); }, 'Mom');
S(7, (t, d) => { kmood('eve'); standC(gran, EVE_K[0] + 0.3, EVE_K[1] + 0.8, 0.25, 'smile'); cu(gran, t, d, { dist: 7.4, yaw: 0.25, push: 0.7 }); }, 'Grandma');
S(7, (t, d) => { kmood('eve'); const k = ramp(t, 0.1, 0.9); if (k < 1) jumpOver(gran, N, k, PI, t, 'smile', 1.15); else onStairs(gran, N, 2 + (t - 1.0) * 1.2, PI, t, 'smile'); if (k < 1) armsUpP(gran, 0);
  push([892.0, 5.6, 13.0, 889.3, 3.0, 0, 50], [891.8, 5.8, 12.4, 889.3, 3.4, -0.5, 50], t, d); }, 'smiles');
// 8 Then one night, I woke up really thirsty.
const BEDP = [952.6, 2.0];
function inBed(f = 'flat', lean = 0) { A(milo, BEDP[0], BEDP[1], PI / 2, 0); milo.floating = true; sitP(milo, 0); face(milo, f); socks(true); milo.root.position.y = 2.43 - 1.53 + 0.09; milo.body.rotation.x = -lean;
  BLK.visible = true; BLK.position.set(956.4, milo.root.position.y + 2.47 + 0.18, BEDP[1]); return milo; }
S(8, (t, d) => { kmood('bednight'); inBed('flat'); milo.neck.rotation.y = 0.25 * sin(t * 1.6); push([961.5, 6.2, 9.5, 953.2, 3.8, 1.6, 46], [960.5, 5.9, 8.4, 953.2, 3.8, 1.6, 44], t, d); });
S(8, (t, d) => { kmood('bednight'); inBed('flat'); milo.aR.sh.rotation.set(-2.2, 0, 0.5); milo.aR.el.rotation.x = -0.75; milo.neck.rotation.x = 0.15; cu(milo, t, d, { dist: 6.6, yaw: 0.2, push: 0.5 }); }, 'thirsty');
// 9 The house was dark. I went down in my socks, counting in a whisper.
S(9, (t, d) => { kmood('night', _T); onStairs(milo, N, lerp(13.4, 11.6, ramp(t, 0.2, d - 0.3)), 0, t, 'flat'); socks(true); push([889, 20.0, -23.7, 889, 5, 2, 56], [889, 19.4, -23.4, 889, 5, 2, 56], t, d); });
S(9, (t, d) => { kmood('night', _T); onStairs(milo, N, lerp(11.6, 10.3, clamp(t / d)), 0, t, 'flat'); socks(true); const p = stairAt(N, 11); push([889.8, p.y + 0.8, p.z + 6.6, 889, p.y + 0.6, p.z - 0.5, 40], [889.8, p.y + 0.6, p.z + 6.4, 889, p.y + 0.3, p.z + 0.2, 40], t, d); }, 'socks');
S(9, (t, d) => { kmood('night', _T); onStairs(milo, N, lerp(9.6, 9.0, clamp(t / d)), 0, t, 'flat'); socks(true); milo.neck.rotation.x = 0.12; cu(milo, t, d, { dist: 6.4, yaw: 0, push: 0.4, ty: -0.2 }); }, 'counting');
// 10 Ten. Eleven. Twelve.  (counting from the top, one step for each word)
shots.push({ t: LN[10].start - 0.5, i: 10, fn: (t, d, w) => { kmood('night', _T); socks(true); const a = [w('Ten'), w('Eleven'), w('Twelve')]; let f = 5;
  if (t < a[0]) f = lerp(5, 4, clamp((t - a[0] + 0.55) / 0.55)); else if (t < a[1]) f = lerp(4, 3, clamp((t - a[1] + 0.55) / 0.55)); else if (t < a[2]) f = lerp(3, 2, clamp((t - a[2] + 0.55) / 0.55)); else f = 2;
  onStairs(milo, N, f, 0, t, 'flat'); milo.neck.rotation.x = 0.15; push([889.4, 3.0, 12.5, 889, 4.4, -2, 46], [889.4, 2.8, 11.5, 889, 3.8, -1, 46], t, d); } });
// 11 I was so sleepy, I forgot to take the big step.
S(11, (t, d) => { kmood('night', _T); socks(true); onStairs(milo, N, 2, 0, t, 'flat'); const bl = (t % 1.4) < 0.5; face(milo, bl ? 'blink' : 'flat'); milo.neck.rotation.z = 0.12 * sin(t * 1.2); milo.neck.rotation.x = 0.1;
  cu(milo, t, d, { dist: 6.8, yaw: -0.1, push: 0.5, ty: -0.2 }); });
S(11, (t, d) => { kmood('night', _T); socks(true); XGLOW.material.opacity = 0.7; onStairs(milo, N, 2, 0, t, 'blink'); const k = ramp(t, 0.1, 0.5); milo.lR.sh.rotation.x = -0.55 * k; milo.lR.el.rotation.x = 0.35 * k;
  push([891.0, 3.6, 6.8, 889.3, 1.6, -0.2, 42], [890.8, 3.4, 6.2, 889.3, 1.5, -0.2, 40], t, d); }, 'forgot');
// 12 My foot came down on the thirteenth step. And it creaked. Not like the others. Like a door opening, very far away.
S(12, (t, d, w) => { kmood('night', _T); socks(true); const k = ramp(t, w('down') - 0.45, 0.65); const p = stairAt(N, 1), q = stairAt(N, 2); A(milo, STX + 0.3, lerp(q.z, p.z, smooth(clamp(k / 0.6))), 0, lerp(q.y, p.y, smooth(clamp((k - 0.6) / 0.4)))); face(milo, 'blink');
  milo.lR.sh.rotation.x = -0.45 * (1 - k * 0.7); milo.lR.el.rotation.x = 0.3 * (1 - k); XGLOW.material.opacity = 0.7 + 0.3 * k; push([891.0, 3.3, 6.2, 889.3, 1.2, 0.2, 40], [890.8, 3.1, 5.6, 889.3, 1.1, 0.3, 38], t, d); });
S(12, (t, d) => { kmood('night', _T); socks(true); onStairs(milo, N, 1, 0, t, 'shock'); XGLOW.material.opacity = 1; spread(milo, 0.3); const sh = 0.04 * sin(t * 60) * (1 - ramp(t, 0, 0.5)); const h = headP(milo);
  cam([h.x + 0.6 + sh, h.y - 0.1, h.z + 6.4, h.x, h.y - 0.3, h.z, 38]); }, 'creaked');
S(12, (t, d) => { kmood('night', _T); socks(true); onStairs(milo, N, 1, 0, t, 'shock'); XGLOW.material.opacity = 1; const g = ramp(t, 0, d); KL.fire.intensity = 60 * g; KL.fire.position.set(889, 1.0, 3.0); push(FRONT2, [889, 3.2, 12.5, 889, 4.4, -4, 48], t, d); }, 'Not');
S(12, (t, d) => { kmood('night', _T); socks(true); onStairs(milo, N, 1, 0, t, 'shock'); const g = ramp(t, 0, d); KL.fire.intensity = 50 + 120 * g; KL.fire.position.set(900, 4, 12); renderer.toneMappingExposure = 1.12 + 0.6 * g * g;
  push([889.3, 3.0, 11.0, 889.3, 3.6, -2, 48], [889.3, 3.2, 9.6, 889.3, 4.0, -2, 46], t, d); }, 'door');
// 13 Then I was standing in our kitchen. Except it wasn't our kitchen.
S(13, (t, d) => { kmood('old', _T); const fl = 1 - ramp(t, 0, 0.45); renderer.toneMappingExposure += fl * 1.2;   // what Milo sees from the foot of the stairs
  push([889.8, 5.6, 3.4, 910, 3.4, 10.5, 60], [890.2, 5.5, 3.8, 910, 3.4, 10.5, 58], t, d); });
S(13, (t, d) => { kmood('old', _T); miloFloor('shock', t); milo.neck.rotation.y = 0.45 * sin(t * 2.0); cu(milo, t, d, { dist: 7.6, yaw: 0.2, push: 0.6, ty: -0.3 }); }, 'Except');
// 14 The fridge was gone. There was a big black stove with a fire inside, an oil lamp, and wallpaper with little yellow flowers.
S(14, (t, d) => { kmood('old', _T); push([905, 6.4, 9.0, 914, 4.4, 0.2, 46], [906, 6.2, 8.4, 914, 4.4, 0.2, 44], t, d); });
S(14, (t, d) => { kmood('old', _T); push([904.5, 4.6, 13.5, 913.4, 3.2, 8.2, 48], [905.5, 4.4, 12.5, 913.4, 3.0, 8.2, 46], t, d); }, 'stove');
S(14, (t, d) => { kmood('old', _T); const L0 = OILLAMP.position; push([L0.x - 2.6, L0.y + 2.6, L0.z + 3.0, L0.x, L0.y + 1.0, L0.z, 34], [L0.x - 2.2, L0.y + 2.2, L0.z + 2.4, L0.x, L0.y + 1.0, L0.z, 32], t, d); }, 'oil');
S(14, (t, d) => { kmood('old', _T); push([906.5, 8.6, 7.6, 916, 8.3, 4.2, 40], [907.5, 8.5, 6.8, 916, 8.3, 4.2, 38], t, d); }, 'wallpaper');
// 15 And at the stove, stirring a pot, was a girl my age, in a nightgown and round glasses.
S(15, (t, d) => { kmood('old', _T); stirring(t); push([915.4, 9.0, 19.2, 911.2, 6.0, 9.8, 46], [915.1, 8.8, 18.4, 911.2, 6.0, 9.8, 44], t, d); });
S(15, (t, d) => { kmood('old', _T); stirring(t, 'smile'); push([914.8, 8.0, 17.2, 910.9, 6.6, 10.5, 40], [914.6, 8.0, 16.7, 910.9, 6.7, 10.5, 38], t, d); }, 'girl');
S(15, (t, d) => { kmood('old', _T); girlTurned('smile'); cu(girl, t, d, { dist: 10.5, ty: -0.9, up: 0.4, push: 0.8, fov: 40, yaw: 0.1 }); }, 'nightgown');
// 16 You came down the thirteenth step, didn't you?
const girlTalk = (t, d, o = {}) => { kmood('old', _T); girlTurned(o.f || 'smile'); cu(girl, t, d, { dist: 7.0, yaw: 0.15, push: 0.5 }); };
S(16, (t, d) => girlTalk(t, d));
// 17 I nodded. She didn't look scared at all.
S(17, (t, d) => { kmood('old', _T); miloFloor('flat', t); milo.neck.rotation.x = nodK(t, 0.1); cu(milo, t, d, { dist: 7.2, yaw: 0.35, push: 0.5, ty: -0.2 }); });
S(17, (t, d) => { kmood('old', _T); girlTurned('smile'); girl.neck.rotation.z = 0.12; cu(girl, t, d, { dist: 6.6, yaw: -0.1, push: 0.4 }); }, 'She');
// 18 Nobody ever comes down that one. Sit. You look thirsty.
S(18, (t, d) => girlTalk(t, d));
S(18, (t, d) => { kmood('old', _T); girlTurned('smile'); girl.aL.sh.rotation.set(-1.1, 0, -0.35); girl.aL.el.rotation.x = -0.2; seatK(milo, 'milo', 'smile'); socks(true); oldTable({ check: false, mm: false }); MUG.visible = MUG2.visible = false;
  push([891.0, 10.0, 22.0, 903.0, 3.6, 10.8, 58], [891.4, 9.6, 21.4, 903.0, 3.6, 10.8, 58], t, d); }, 'Sit');
// 19 She made cocoa in the pot, with real milk.
S(19, (t, d) => { kmood('old', _T); stirring(t, 'smile'); const P = wpos(POT); POTMILK.rotation.z = -t * 1.6; POTMILK.material.color.set('#fbf7ee').lerp(new THREE.Color('#9a5a34'), ramp(t, 0.4, d - 0.4));
  push([909.9, 5.4, 7.0, P.x, P.y + 0.7, P.z, 40], [910.3, 5.3, 7.4, P.x, P.y + 0.7, P.z, 38], t, d); });
// 20 How many marshmallows?
S(20, (t, d) => { kmood('old', _T); oldSeats('smile', 'smile'); oldTable({ mm: false, jar: true }); const J = JAR.position; reach(girl, girl.aL, new THREE.Vector3(J.x + 0.15, J.y + 2.55, J.z)); cu(girl, t, d, { dist: 7.6, yaw: 0.3, push: 0.5, up: 0.6, ty: -0.5 }); });
// 21 Two, please.
S(21, (t, d) => { kmood('old', _T); oldSeats('happy', 'smile'); oldTable({ mm: false }); milo.aR.sh.rotation.set(-1.4, 0, 0.2); milo.aR.el.rotation.x = -0.4; cu(milo, t, d, { dist: 7.2, yaw: -0.35, push: 0.5, ty: -0.2 }); });
// 22 Two! That's greedy. I like it.
S(22, (t, d) => { kmood('old', _T); oldSeats('happy', 'happy'); oldTable({ mm: false }); girl.body.rotation.z = 0.05 * sin(t * 14) * (1 - ramp(t, 0.6, 0.5)); cu(girl, t, d, { dist: 7.0, yaw: 0.25, push: 0.5, up: 0.5 }); });
S(22, (t, d) => { kmood('old', _T); oldTable(); const P = MUG.position; MUG.userData.mm.forEach((m, i) => { const t0 = 0.15 + i * 0.45, k = clamp((t - t0) / 0.35); m.visible = t > t0; m.position.y = 0.93 + 2.2 * (1 - k * k); });
  push([P.x - 2.2, P.y + 2.6, P.z + 2.2, P.x, P.y + 0.6, P.z, 32], [P.x - 1.9, P.y + 2.3, P.z + 1.9, P.x, P.y + 0.6, P.z, 30], t, d); }, 'like');
// 23 We talked for a long time. About school, and little sisters, and checkers. She asked my name, and said she'd remember it.
S(23, (t, d) => { kmood('old', _T); oldSeats('happy', 'smile'); oldTable(); girl.neck.rotation.x = 0.08 * sin(t * 3); milo.aR.sh.rotation.set(-1.9 - 0.15 * sin(t * 4), 0, 0.15); milo.aR.el.rotation.x = -0.8; OLD2(t, d); });
S(23, (t, d) => { kmood('old', _T); oldSeats('smile', 'smile'); oldTable(); const C = CHECK.position; push([C.x, C.y + 6.5, C.z + 3.2, C.x, C.y, C.z, 40], [C.x + 0.2, C.y + 6.0, C.z + 2.8, C.x, C.y, C.z, 38], t, d); }, 'checkers');
S(23, (t, d) => { kmood('old', _T); oldSeats('smile', 'smile'); oldTable(); girl.neck.rotation.x = nodK(t, 0.3, 1.0) * 0.7; cu(girl, t, d, { dist: 7.0, yaw: 0.35, push: 0.5, ty: -0.2, up: 0.5 }); }, 'name');
// 123 She laughed at all my jokes. Even the bad ones. Especially the bad ones.
S(123, (t, d) => { kmood('old', _T); oldSeats('happy', 'happy'); oldTable(); girl.body.rotation.x = -0.08 + 0.05 * sin(t * 16); for (const [l, s] of [[milo.aR, 1], [milo.aL, -1]]) { l.sh.rotation.set(-2.1 - 0.15 * sin(t * 6 + s), 0, s * 0.25); l.el.rotation.x = -0.7; } OLD2(t, d); });
S(123, (t, d) => { kmood('old', _T); oldSeats('happy', 'happy'); oldTable(); girl.body.rotation.x = -0.1 + 0.06 * sin(t * 18); girl.body.rotation.z = 0.04 * sin(t * 9); cu(girl, t, d, { dist: 6.8, yaw: 0.3, push: 0.6, ty: -0.2, up: 0.5 }); }, 'Especially');
// 24 Then the window started turning grey. She got very serious.
S(24, (t, d) => { const k = ramp(t, 0.2, d - 0.3); kmood(k > 0.5 ? 'dawn' : 'old', _T); VIEWM.map = k > 0.5 ? VIEWS.olddawn : VIEWS.oldnight; KL.moon.color.set('#d6dcea'); KL.moon.intensity = 60 * k;
  push([903.5, 7.0, 6.0, 905, 7.6, -2.4, 46], [903.8, 7.2, 5.2, 905, 7.7, -2.4, 46], t, d); });
S(24, (t, d) => { kmood('dawn', _T); oldSeats('flat', 'flat'); oldTable(); lookTo(girl, 905, -3, 0.5); cu(girl, t, d, { dist: 6.8, yaw: 0.3, push: 0.6, ty: -0.2, up: 0.5 }); }, 'serious');
// 25 Go back up before the sun comes. And step over it this time, or you'll stay here.
S(25, (t, d) => { kmood('dawn', _T); oldSeats('flat', 'flat'); oldTable(); pointP(girl, -1.45); girl.aR.sh.rotation.z = 0.0; girl.aR.sh.rotation.y = 0; lookTo(girl, 898, 10, 0.4); cu(girl, t, d, { dist: 7.4, yaw: 0.45, push: 0.5, ty: -0.2 }); });
// 26 I ran up those stairs so fast. I took the biggest step of my life.
S(26, (t, d) => { kmood('dawn', _T); oldTable(); seatK(girl, 'gran', 'flat'); socks(true); const k = ramp(t, 0.1, d - 0.2), x = lerp(896.6, 889.2, k), z = lerp(7.2, 4.4, k); standC(milo, x, z, Math.atan2(-8.4, -5) , 'shock'); runP(milo, t);
  lookTo(girl, x, z, 0.8); push([903.5, 6.6, 18.5, 893, 3.2, 4.5, 52], [903.0, 6.4, 17.5, 892, 3.2, 4.0, 52], t, d); });
S(26, (t, d) => { kmood('dawn', _T); socks(true); const k = ramp(t, 0.05, 0.9); if (k < 1) jumpOver(milo, N, k, PI, t, 'shock', 2.2); else onStairs(milo, N, 2 + (t - 0.95) * 4, PI, t, 'shock'); armsUpP(milo, k < 1 ? 0.9 : 0);
  push([889.4, 2.0, 11, 889, 3.0, 0, 50], [889.4, 2.4, 10.5, 889, 4.2, -2, 50], t, d); }, 'biggest');
// 27 And I woke up in my own bed. My socks were cold. My mouth tasted like cocoa.
S(27, (t, d) => { kmood('bedday'); const k = ramp(t, 0.15, 0.35); inBed(k > 0.5 ? 'shock' : 'blink', 0.35 * (1 - k)); BLK.position.y = milo.root.position.y + 2.47 + 0.18; cu(milo, t, d, { dist: 7.4, yaw: 0.3, push: 0.5, ty: -0.4 }); });
S(27, (t, d) => { kmood('bedday'); inBed('flat'); BLK.visible = false; const F = wpos(milo.lR.ft); milo.lR.sh.rotation.z = 0.05 + 0.04 * sin(t * 7); milo.lL.sh.rotation.z = -0.05; push([F.x + 2.6, F.y + 1.5, F.z + 2.6, F.x, F.y, F.z - 0.4, 38], [F.x + 2.3, F.y + 1.3, F.z + 2.3, F.x, F.y, F.z - 0.4, 36], t, d); }, 'socks');
S(27, (t, d) => { kmood('bedday'); inBed('happy'); milo.neck.rotation.x = -0.08; cu(milo, t, d, { dist: 6.2, yaw: 0.2, push: 0.6 }); }, 'mouth');
// 28 In the morning, I counted the stairs again. Twelve. Just twelve.
S(28, (t, d) => { kmood('day'); onStairs(milo, 12, lerp(12.6, 10.6, ramp(t, 0.2, d - 0.3)), 0, t, 'flat'); pointP(milo, -0.6); push(FRONT, [889, 3.8, 16.5, 889, 7.0, -8, 50], t, d); });
S(28, (t, d) => { kmood('day'); push([890.8, 5.4, 12.0, 889.3, 2.2, -2.0, 46], [890.6, 5.0, 10.6, 889.3, 2.0, -1.5, 44], t, d); }, 'Twelve');
S(28, (t, d) => { kmood('day'); onStairs(milo, 12, 3, 0, t, 'flat'); milo.neck.rotation.x = 0.35; cu(milo, t, d, { dist: 6.8, yaw: -0.2, push: 0.4, ty: -0.2 }); }, 'Just');
// 29 Grandma was already at the kitchen table. Before I could say good morning, she slid a mug across to me.
const MS = [904.7, KTOP + 0.03, 11.25], ME = [900.4, KTOP + 0.03, 10.0];
S(29, (t, d) => { kmood('day'); seatK(gran, 'gran', 'smile'); const k = ramp(t, 0.1, d - 0.3); standC(milo, lerp(890.5, 894.8, k), lerp(4.5, 6.9, k), 2.1, 'smile'); if (k < 1) walkP(milo, t, 6, 0.4); MUG.visible = true; MUG.position.set(...MS); MUG.rotation.y = -PI / 2; MUG.userData.mm.forEach(m => m.visible = true);
  reach(gran, gran.aR, new THREE.Vector3(MS[0] + 1.22, MS[1] + 0.7, MS[2])); push([895.0, 8.6, 22.5, 904.0, 3.4, 8.5, 56], [895.4, 8.3, 21.6, 904.0, 3.4, 8.5, 56], t, d); });
S(29, (t, d) => { kmood('day'); seatK(gran, 'gran', 'smile'); seatK(milo, 'milo', 'smile'); const kp = ramp(t, 0.05, 0.4), km = smooth(clamp((t - 0.15) / 1.4)); MUG.visible = true; MUG.userData.mm.forEach(m => m.visible = true);
  const mx = lerp(MS[0], ME[0], km), mz = lerp(MS[2], ME[2], km); MUG.position.set(mx, MS[1], mz); MUG.rotation.y = -PI / 2 - km * 0.6; reach(gran, gran.aR, new THREE.Vector3(Math.max(mx + 1.22, lerp(MS[0] + 1.22, MS[0] + 0.2, kp)), MS[1] + 0.7, MS[2]));
  push([897.4, 5.0, 12.8, 906.6, 2.9, 9.6, 44], [897.6, 4.8, 12.4, 906.6, 2.9, 9.6, 44], t, d); }, 'slid');
// 30 Two marshmallows. Like you asked.
const MUGHOME = () => { MUG.visible = true; MUG.position.set(...ME); MUG.rotation.y = -PI / 2 - 0.6; MUG.userData.mm.forEach(m => m.visible = true); };
S(30, (t, d) => { kmood('day'); seatK(gran, 'gran', 'smile'); seatK(milo, 'milo', 'flat'); MUGHOME(); cu(gran, t, d, { dist: 7.2, yaw: 0.2, push: 0.6 }); });
S(30, (t, d) => { kmood('day'); seatK(gran, 'gran', 'smile'); seatK(milo, 'milo', 'flat'); MUGHOME(); const P = MUG.position; push([P.x - 2.0, P.y + 2.4, P.z + 1.6, P.x, P.y + 0.6, P.z, 32], [P.x - 1.7, P.y + 2.1, P.z + 1.4, P.x, P.y + 0.6, P.z, 30], t, d); }, 'Like');
// 31 I had never told anybody how I like my cocoa.
S(31, (t, d) => { kmood('day'); seatK(gran, 'gran', 'smile'); seatK(milo, 'milo', 'flat'); MUGHOME(); milo.neck.rotation.y = 0.2 * sin(t * 1.5); cu(milo, t, d, { dist: 7.2, yaw: -0.3, push: 0.5 }); });
// 32 Well. Almost nobody.
S(32, (t, d) => { kmood('day'); seatK(gran, 'gran', 'smile'); seatK(milo, 'milo', 'flat'); MUGHOME(); const h = headP(gran); push([h.x - 4.6, h.y + 0.1, h.z + 1.0, h.x, h.y, h.z, 34], [h.x - 3.8, h.y + 0.1, h.z + 0.8, h.x, h.y, h.z, 30], t, d, eo); });
S(32, (t, d) => { kmood('day'); seatK(gran, 'gran', 'smile'); seatK(milo, 'milo', t < 0.35 ? 'shock' : 'happy'); MUGHOME(); cu(milo, t, d, { dist: 6.8, yaw: -0.3, push: 0.6 }); }, 'nobody');
// 33 Drink it while it's hot, dear. I've waited a long time to make you that one.
S(33, (t, d) => { kmood('day'); seatK(gran, 'gran', 'smile'); seatK(milo, 'milo', 'happy'); MUGHOME(); cu(gran, t, d, { dist: 7.0, yaw: 0.25, push: 0.5 }); });
S(33, (t, d) => { kmood('day'); seatK(gran, 'gran', 'smile'); seatK(milo, 'milo', 'happy'); const k = ramp(t, 0.2, 0.9); HMUGW.visible = true; upright(HMUGW, milo);
  const S0 = wpos(milo.aR.sh), M0 = new THREE.Vector3(ME[0] + 0.2, ME[1] + 0.75, ME[2] - 1.3), M1 = new THREE.Vector3(S0.x + 1.55, S0.y + 0.55, S0.z + 0.1); reach(milo, milo.aR, M0.lerp(M1, k)); upright(HMUGW, milo);
  const z = ramp(t, 1.6, d - 1.6); push([893.6, 8.2, 16.8, 902.6, 3.8, 9.0, 56], [892.0, 9.8, 20.4, 902.6, 3.9, 9.0, 58], t, d, (u) => sm(clamp((u * d - 1.0) / (d - 1.0)))); }, 'waited');
