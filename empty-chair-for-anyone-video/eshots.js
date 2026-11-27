
const PE = () => wpos(PLACE.empty);                       // the empty chair's plate
// 0 In this town, every dinner table has one empty chair. Nobody sits in it.
const camEnd = (t, d) => push([421.5, 10.4, 8.6, 403.6, 1.8, 1.2, 50], [420.8, 9.8, 8.2, 403.8, 1.8, 1.2, 50], t, d);
S(0, (t, d) => { ev(); family(); avoid(0.4); camEnd(t, d); });
S(0, (t, d) => { ev(); family(); avoid(1); push([406.8, 6.6, 12.6, EX - 0.6, 2.4, EZ, 42], [407.4, 6.2, 11.4, EX - 0.6, 2.4, EZ, 40], t, d, eo); }, 'Nobody');
// 1 Every night, Mom sets one plate too many. Mashed potatoes. Peas. A glass of milk. Then we all just... try not to look at it.
S(1, (t, d) => { ev(); family({ skip: ['mom'] }); standC(mom, 412.4, 7.0, -2.35, 'smile'); const k = ramp(t, 0.3, 1.2); mom.aR.sh.rotation.set(-1.25 + 0.25 * k, 0, 0.12); mom.aR.el.rotation.set(-0.35, 0, 0); HPLATE.visible = true; holdLevel(HPW, mom.aR); PLACE.empty.visible = false; avoid(0.3);
  push([404.6, 7.8, 3.4, 412.0, 3.8, 5.4, 44], [405.4, 7.6, 3.6, 412.0, 3.8, 5.4, 44], t, d); });
S(1, (t, d) => { ev(); family(); const p = PE(), g = wpos(PLACE.empty.userData.glass); push([p.x - 2.0, 6.2, p.z + 2.6, p.x, TTOP, p.z, 30], [g.x - 2.0, 6.0, g.z + 2.6, g.x, TTOP + 0.3, g.z, 30], t, d); }, 'Mashed');
S(1, (t, d) => { ev(); family({ f: { mom: 'flat', milo: 'flat', mochi: 'flat', gran: 'flat' } }); avoid(1); for (const c of [mom, milo, mochi, gran]) c.neck.rotation.x = 0.18; camEnd(t, d); }, 'Then');
// 2 Every house in town does it. Zara's house. Dash's house. Every single one.
S(2, (t, d) => { md('dusk'); shadowHalf = 60; push([-60, 6.4, 1.5, -50, 6.4, -26, 48], [-44, 6.4, 1.5, -34, 6.4, -26, 48], t, d); });
const nookCam = (N, t, d) => { N.light.intensity = 70; push([N.x + 9.4, 9.6, 11.6, N.x - 0.8, 2.6, 0.6, 50], [N.x + 8.8, 9.0, 10.8, N.x - 0.8, 2.6, 0.6, 50], t, d); };
S(2, (t, d) => { ev(); const s = NOOKZ.seats; seatC(zara, [s.a[0] + 0.3, s.a[1], s.a[2]], 'happy'); for (const l of [zara.lR, zara.lL]) { l.sh.rotation.x = -1.2; l.el.rotation.x = 1.2; } zara.body.rotation.x = -0.2; ground(zara); seatC(t2, s.b, 'smile'); lookTo(zara, s.b[0], s.b[1], 0.3); lookTo(t2, s.a[0], s.a[1], 0.6); nookCam(NOOKZ, t, d); }, "Zara's");
S(2, (t, d) => { ev(); const s = NOOKD.seats; seatC(dash, [s.a[0] + 0.25, s.a[1], s.a[2]], 'smile'); seatC(painter, s.b, 'happy'); lookTo(painter, s.a[0], s.a[1], 0.6); nookCam(NOOKD, t, d); }, "Dash's");
S(2, (t, d) => { md('dusk'); shadowHalf = 80; push([-30, 30, 26, -40, 4, -30, 52], [-30, 34, 24, -40, 4, -30, 52], t, d); }, 'Every', 1);
// 3 And nobody in the family is allowed to sit there. Not Mom. Not Grandma. Not me.
S(3, (t, d) => { ev(); family(); avoid(0.6); push([415.6, 6.8, 5.8, 396, 3.2, 2.0, 50], [415.0, 6.5, 5.4, 396, 3.2, 2.0, 50], t, d); });
S(3, (t, d) => { ev(); family({ f: { mom: 'flat' } }); mom.neck.rotation.y = sin(t * 9) * 0.25 * (1 - ramp(t, 0.6, 0.4)); cu(mom, t, d, { dist: 7, yaw: 0.3, push: 0.4 }); }, 'Mom');
S(3, (t, d) => { ev(); family(); gran.neck.rotation.y = sin(t * 8) * 0.22 * (1 - ramp(t, 0.6, 0.4)); cu(gran, t, d, { dist: 7.4, yaw: -0.15, push: 0.4 }); }, 'Grandma');
S(3, (t, d) => { ev(); family({ f: { milo: 'flat' } }); milo.neck.rotation.y = sin(t * 9) * 0.25 * (1 - ramp(t, 0.5, 0.4)); cu(milo, t, d, { dist: 7.2, yaw: -0.2, push: 0.4 }); }, 'me');
// 4 My little sister Mochi tried once.
S(4, (t, d) => { ev(); family({ skip: ['mochi'] }); const k = ramp(t, 0, d * 0.8); standC(mochi, 413.2, lerp(10.2, 6.0, k), PI - 0.35 * k, 'happy'); if (k < 0.99) walkP(mochi, t, 6, 0.4); mochi.aR.sh.rotation.set(-1.1 * ramp(t, d * 0.55, 0.4), 0, 0.1);
  lookTo(mom, mochi.root.position.x, mochi.root.position.z, 0.6); push([405.6, 6.0, 10.4, 413.6, 3.2, 4.8, 44], [406.2, 5.8, 9.8, 413.6, 3.2, 4.8, 44], t, d); });
// 5 Mochi. Not that one.
const mochiTries = (f) => { standC(mochi, 413.2, 6.0, PI - 0.35, f); mochi.aR.sh.rotation.set(-1.1, 0, 0.1); };
S(5, (t, d) => { ev(); family({ skip: ['mochi'], f: { mom: 'flat' } }); mochiTries('happy'); lookTo(mom, 413.2, 6.0, 0.8); cu(mom, t, d, { dist: 7.2, yaw: -0.15, push: 0.5, tz: 0.5 }); });
// 6 But it's empty!
S(6, (t, d) => { ev(); family({ skip: ['mochi'], f: { mom: 'flat' } }); standC(mochi, 413.2, 6.0, PI - 0.35, 'shock'); spread(mochi, 0.35 + 0.15 * ramp(t, 0.05, 0.25)); mochi.neck.rotation.y = 0.25; cu(mochi, t, d, { dist: 7.2, yaw: 0.35, push: 0.4 }); });
// 7 It's not empty. It's waiting.
S(7, (t, d) => { ev(); family({ skip: ['mochi'], f: { mom: 'flat' } }); mochiTries('shock'); lookTo(mom, 413.2, 6.0, 0.8); cu(mom, t, d, { dist: 6.8, yaw: -0.15, push: 1.2, tz: 0.5 }); });
S(7, (t, d) => { ev(); TBL.userData.candle.scale.setScalar(0.7 + sin(t * 19) * 0.05); family({ skip: ['mochi'] }); avoid(1); push([405.8, 3.9, 4.8, 412.0, 2.6, 3.0, 40], [406.6, 3.8, 4.5, 412.0, 2.6, 3.0, 38], t, d, eo); }, 'waiting');
// 8 Waiting for what? Nobody would say. So I figured it out myself.
S(8, (t, d) => { ev(); family({ f: { milo: 'flat' } }); milo.neck.rotation.y = sin(t * 2.2) * 0.45; cu(milo, t, d, { dist: 7.4, yaw: -0.1, push: 0.5 }); });
S(8, (t, d) => { ev(); family({ f: { milo: 'happy' } }); milo.aR.sh.rotation.set(-2.5, 0, 0.25); milo.aR.el.rotation.x = -0.3; cu(milo, t, d, { dist: 6.6, yaw: -0.15, push: 0.6, up: 0.6 }); }, 'figured');
// 9 A chair nobody sits in. A plate nobody eats. And the plate stays out all night, in case they come late.
S(9, (t, d) => { ev(); push([EX + 0.3, 4.2, 10.6, EX - 0.2, 2.0, EZ, 40], [EX + 0.1, 4.4, 10.0, EX - 0.2, 2.0, EZ, 40], t, d); });
S(9, (t, d) => { ev(); const p = PE(); push([p.x - 2.2, 5.8, p.z + 2.4, p.x, TTOP + 0.2, p.z, 32], [p.x - 1.7, 5.4, p.z + 1.9, p.x, TTOP + 0.2, p.z, 32], t, d); }, 'plate');
S(9, (t, d) => { night(); push([404.0, 5.6, 11.5, 408.6, 2.6, 3.0, 44], [404.6, 5.2, 10.4, 408.6, 2.6, 3.0, 42], t, d); }, 'stays');
// 10 It was for a ghost. Obviously.
const kidsCam = (t, d) => push([402, 6.2, 15.0, 402, 3.9, -0.1, 46], [402, 6.0, 14.0, 402, 3.9, -0.1, 46], t, d);
S(10, (t, d) => { ev(); family({ f: { milo: 'happy', mochi: 'smile' } }); lookTo(milo, SEATS.mochi[0], SEATS.mochi[1], 0.7); lookTo(mochi, SEATS.milo[0], SEATS.milo[1], 0.7); milo.body.rotation.z = -0.06; kidsCam(t, d); });
// 11 A hungry ghost?
S(11, (t, d) => { ev(); family({ f: { mochi: 'shock' } }); lookTo(mochi, SEATS.milo[0], SEATS.milo[1], 0.6); cu(mochi, t, d, { dist: 7, yaw: -0.25, push: 0.5 }); });
// 12 The hungriest.
S(12, (t, d) => { ev(); family({ f: { milo: 'flat', mochi: 'shock' } }); lookTo(milo, SEATS.mochi[0], SEATS.mochi[1], 0.7); cu(milo, t, d, { dist: 6.4, yaw: 0.3, push: 0.8 }); });
// 13 So on Friday, Mochi and I stayed up to catch it. We hid behind the couch with a blanket and a bag of crackers.
const HIDE = { milo: [392.6, -2.4], mochi: [388.4, -2.4] };
function hiding(fm = 'smile', fk = 'smile') { night(); for (const [c, f] of [[milo, fm], [mochi, fk]]) { const [x, z] = HIDE[c.o.name]; standC(c, x, z, 0.3, f); c.aR.sh.rotation.set(-0.2, 0, 0.06); c.aL.sh.rotation.set(-0.2, 0, -0.06); }
  BLANKET.visible = true; BLANKET.position.set(390.5, 6.48, -2.4); CRACK.visible = true; mochi.aL.sh.rotation.set(-1.9, 0, -0.12); mochi.aL.el.rotation.x = -0.5; mochi.body.userData.tail.visible = false; }
S(13, (t, d) => { night(); push([414.5, 14, 22, 404, 2.4, 2, 50], [414, 12.6, 20.5, 404, 2.4, 2, 50], t, d); });
S(13, (t, d) => { hiding('smile', 'happy'); push([397.2, 6.0, 9.0, 390, 4.8, -2.0, 42], [396.6, 5.8, 8.0, 390, 4.8, -2.0, 42], t, d); }, 'hid');
// 14 We waited. And waited. Mochi ate all the crackers.
S(14, (t, d) => { hiding('flat', 'smile'); milo.neck.rotation.x = 0.1 * ramp(t, 0, d); push([395.6, 5.6, 7.0, 390, 4.9, -2.2, 40], [395.4, 5.5, 6.5, 390, 4.9, -2.2, 40], t, d); });
S(14, (t, d) => { hiding('flat', 'happy'); mochi.aL.sh.rotation.set(-1.35 + sin(t * 7) * 0.1, 0, -0.12); mochi.aL.el.rotation.x = -0.78; cu(mochi, t, d, { dist: 8.2, yaw: 0.2, push: 0.4, ty: -0.1, tx: -1.1 }); }, 'Mochi');
// 15 At midnight, the floor creaked. Something was coming down the hall.
S(15, (t, d) => { hiding('shock', 'shock'); push([394.2, 5.6, 5.4, 390, 4.8, -2.2, 44], [394.0, 5.5, 4.8, 390, 4.8, -2.2, 44], t, d); });
S(15, (t, d) => { night(); const k = ramp(t, d * 0.35, d * 0.65); standC(gran, 414.6 - 1.2 * k, 14, -PI / 2, 'flat'); walkP(gran, t, 4, 0.3); ROBE.visible = true; push([398, 5.6, 9, 415.4, 5.2, 14, 40], [399, 5.5, 9.4, 415.4, 5.2, 14, 40], t, d); }, 'Something');
// 16 Ghost!
S(16, (t, d) => { hiding('shock', 'shock'); mochi.body.rotation.z = sin(t * 40) * 0.02; cu(mochi, t, d, { dist: 5.6, yaw: 0.35, push: 0.6, ty: 0.2 }); });
// 17 It was Grandma, in her robe. She looked at the chair. Then out the window. Then right at us.
const GW = [413.2, 9.6];
S(17, (t, d) => { night(); const k = ramp(t, 0, d); standC(gran, lerp(413.2, GW[0], k), lerp(12.8, GW[1], k), -2.6, 'smile'); if (k < 0.99) walkP(gran, t, 4, 0.3); ROBE.visible = true; push([406.4, 5.6, 5.6, 414.4, 4.6, 11.4, 42], [406.8, 5.5, 6.0, 414.4, 4.6, 11.4, 42], t, d); });
S(17, (t, d) => { night(); standC(gran, GW[0], GW[1], -2.6, 'smile'); ROBE.visible = true; lookTo(gran, EX, EZ, ramp(t, 0, 0.5)); gran.neck.rotation.x = 0.15; push([418.6, 7.4, 16.2, 411.8, 2.8, 3.0, 44], [418.4, 7.2, 15.4, 411.8, 2.8, 3.0, 44], t, d); }, 'chair');
S(17, (t, d) => { night(); standC(gran, GW[0], GW[1], -2.6, 'smile'); ROBE.visible = true; lookTo(gran, 404, -8, ramp(t, 0, 0.4)); push([418.2, 7.0, 17.0, 405.5, 5.2, -8, 44], [418.0, 7.0, 16.2, 405.5, 5.2, -8, 44], t, d); }, 'window');
S(17, (t, d) => { night(); standC(gran, GW[0], GW[1], -2.6, 'smile'); ROBE.visible = true; lookTo(gran, 390, -1.7, ramp(t, 0, 0.35)); const h = headP(gran); const a = Math.atan2(390 - h.x, -1.7 - h.z); push([h.x + sin(a) * 6.2, h.y + 0.1, h.z + cos(a) * 6.2, h.x, h.y, h.z, 36], [h.x + sin(a) * 5.4, h.y + 0.1, h.z + cos(a) * 5.4, h.x, h.y, h.z, 36], t, d, eo); }, 'right');
// 18 Nobody tonight. That's a good night.
function floorSit(c, x, z, ry, f) { A(c, x, z, ry, 0.12); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.5; l.el.rotation.x = 0.6; } face(c, f); c.aR.sh.rotation.set(-0.3, 0, 0.1); c.aL.sh.rotation.set(-0.3, 0, -0.1); ground(c); }
function sofa(fg = 'smile', fm = 'smile', fk = 'smile', lamp = 1) { night(); lampLight.intensity = 32 * lamp; ROBE.visible = true;
  Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); face(gran, fg); gran.aR.sh.rotation.set(-0.15, 0, 0.12); gran.aL.sh.rotation.set(-0.15, 0, -0.12);
  floorSit(milo, 393.8, 6.4, -2.5, fm); floorSit(mochi, 389.4, 8.5, PI, fk); lookTo(milo, 389.6, 2.42, 0.8); }
S(18, (t, d) => { sofa(); push([393.6, 7.8, 18.5, 390.0, 3.8, 3.0, 44], [393.4, 7.5, 17.2, 390.0, 3.8, 3.0, 44], t, d); });
// 19 Grandma, who is it for?
const miloSofa = (t, d) => cu(milo, t, d, { dist: 6.2, yaw: 0.6, push: 0.4 });
S(19, (t, d) => { sofa('smile', 'smile'); miloSofa(t, d); });
// 20 For anybody who is alone tonight, dear. Anybody in town can walk into any house, sit in that chair, and eat. No knocking. No questions.
S(20, (t, d) => { sofa(); gran.neck.rotation.y = 0.25; cu(gran, t, d, { dist: 7.6, yaw: 0.3, push: 0.6 }); });
S(20, (t, d) => { sofa(); push([386.6, 8.5, 19, 390.6, 3.4, 3.4, 46], [387.6, 8.2, 17.8, 390.6, 3.4, 3.4, 46], t, d); }, 'Anybody', 1);
S(20, (t, d) => { sofa(); gran.neck.rotation.y = 0.15; cu(gran, t, d, { dist: 7.0, yaw: 0.35, push: 0.6 }); }, 'No');
// 21 Has anybody ever come?
S(21, (t, d) => { sofa('smile', 'flat'); miloSofa(t, d); });
// 22 Once. The winter your grandpa died. I didn't want to cook for one. So I sat in a lot of chairs.
S(22, (t, d) => { sofa('sad'); gran.neck.rotation.x = 0.15; cu(gran, t, d, { dist: 7.0, yaw: 0.25, push: 0.5 }); });
S(22, (t, d) => { night(); moonLight.intensity = 70; push([396.2, 7.4, -1.8, 396.2, 7.4, -7.6, 40], [396.2, 7.4, -2.3, 396.2, 7.4, -7.6, 40], t, d); }, 'winter');
S(22, (t, d) => { sofa('sad'); gran.neck.rotation.x = 0.1; push([391.2, 5.6, 12.5, 389.6, 4.6, 2.42, 38], [391.0, 5.5, 11.6, 389.6, 4.6, 2.42, 38], t, d); }, 'I');
S(22, (t, d) => { sofa('smile', 'sad', 'sad'); cu(gran, t, d, { dist: 6.8, yaw: 0.2, push: 0.6 }); }, 'So');
// 23 I looked out the window. Across the street, one porch light was still on.
const porchOn = () => { porchLight.intensity = 60; PGLOW.visible = true; PLAMPM.emissiveIntensity = 2.0; };
// Pell on his stoop: the open can held upright in front of his belly, spoonfuls from the can to his mouth (eat > 0), or the spoon resting in the beans (eat = 0)
const EATCFG = { canGrip: [0.7, -0.85, 0.1], can: [1.3, -0.8, 1.9], canPole: [1, 0.2, -0.3], pole: [1, -0.2, -0.4], tablePole: [1, -0.2, -0.6], porchDish: [0.95, 0.29, 0.05], porchMouth: [0.72, -0.51, 0.43], tableDish: [0.85, 0.5, 0.15], tableMouth: [0.85, -0.3, 0.45], drink: [0.45, 0.65, -0.3], drinkPole: [1, -0.3, -0.5], drinkRest: 0.2, tableCam: { yaw: -0.3, dist: 6.8, push: 0.4, ty: -0.3 } };   // tuned with check.js: no part of Pell's arms touches his body, his head or the table
function canFront(c, open = true) { CANH.visible = true; CANH.userData.lid.visible = !open; CANH.userData.beans.visible = open;
  const ry = c.root.rotation.y, fw = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), sd = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
  const [cx, cy, cz] = EATCFG.can; const K = wpos(c.aL.sh).addScaledVector(sd, cx).addScaledVector(fw, cz); K.y += cy;
  CANH.position.set(...EATCFG.canGrip); reach(c, c.aL, K, EATCFG.canGrip, EATCFG.canPole); upright(CANH, c); return wpos(CANH).add(new THREE.Vector3(0, 0.3, 0)); }
function pellPorch(t, f = 'flat', eat = 1) { porchOn(); A(walker, PH.x, PH.z + 2.3, 0, PSIT); sitP(walker, 1.5); pellC(f); walker.neck.rotation.x = 0; ground(walker);
  const top = canFront(walker); eatAt(walker, eat > 0 ? t / 2.2 + 0.3 : 0.06, top, { f, nod: 0.12, dirDish: EATCFG.porchDish, dirMouth: EATCFG.porchMouth, pole: EATCFG.pole }); if (!eat) SPB.visible = false; return walker; }
S(23, (t, d) => { night(); pellPorch(t); standC(milo, 404, -5.8, PI, 'smile'); push([404.6, 7.6, 3.6, 404, 4.6, -20, 44], [404.5, 7.4, 2.4, 404, 4.6, -20, 44], t, d); });
S(23, (t, d) => { night(); pellPorch(t); standC(milo, 404, -5.8, PI); push([404, 6.0, -9.5, 404, 3.0, -44, 30], [404, 5.8, -11.5, 404, 3.0, -44, 26], t, d); }, 'Across');
// 24 Mister Pell. Every night, he eats on his porch. Beans. Out of the can. All by himself.
S(24, (t, d) => { night(); pellPorch(t); push([406.6, 3.6, -31.5, 404, 2.6, -43.6, 40], [406.0, 3.6, -33.0, 404, 2.6, -43.6, 40], t, d); });
S(24, (t, d) => { night(); pellPorch(t, 'flat'); const h = wpos(CANH); push([h.x - 2.2, h.y + 1.8, h.z + 6.6, h.x + 1.2, h.y + 1.2, h.z, 34], [h.x - 2.0, h.y + 1.7, h.z + 6.0, h.x + 1.2, h.y + 1.2, h.z, 34], t, d); }, 'Beans');
S(24, (t, d) => { night(); pellPorch(t, 'sad', 0.3); push([396, 15, -18, 404, 2.0, -44, 46], [396.5, 17, -17, 404, 2.0, -44, 46], t, d); }, 'All');
// 25 Every house in town has a chair for him. He has never come. Not once.
const winGroup = (fg = 'smile') => { moonLight.position.set(404, 7.5, -13); moonLight.intensity = 60; standC(gran, 401.6, -5.9, PI, fg); ROBE.visible = true; standC(milo, 406.6, -5.9, PI, 'sad'); };
S(25, (t, d) => { night(); roomLight.intensity = 45; winGroup(); pellPorch(t, 'flat', 0.4); push([404.1, 5.0, -17.6, 404.1, 4.8, -6, 56], [404.1, 4.9, -16.8, 404.1, 4.8, -6, 56], t, d); sunFrom(14, 46, -44); });
S(25, (t, d) => { night(); pellPorch(t, 'sad', 0); walker.neck.rotation.x = -0.25 * ramp(t, 0.2, 0.5); const h = headP(walker); push([h.x + 1.4, h.y + 0.4, h.z + 6.2, h.x, h.y, h.z, 34], [h.x + 1.2, h.y + 0.4, h.z + 5.6, h.x, h.y, h.z, 34], t, d); }, 'He');
S(25, (t, d) => { night(); roomLight.intensity = 45; winGroup('sad'); const h = headP(gran); push([h.x + 1.5, h.y + 0.6, h.z - 6.8, h.x, h.y, h.z, 36], [h.x + 1.3, h.y + 0.6, h.z - 6.0, h.x, h.y, h.z, 36], t, d); }, 'Not');
// 26 Then on Sunday came the biggest storm in years. The rain came sideways. And every light on Mister Pell's side of the street went out.
const bolt = (t, t0) => ((t > t0 && t < t0 + 0.08) || (t > t0 + 0.18 && t < t0 + 0.26)) ? 1 : 0;
S(26, (t, d) => { md('storm', bolt(t, 0.5) * 0.7); rain2(t); porchOn(); push([392, 7, -12.5, 404, 6, -46, 50], [393, 6.6, -14, 404, 6, -46, 50], t, d); });
S(26, (t, d) => { md('storm'); rain2(t); porchOn(); push([398.6, 8.8, -24, 418, 7, -16, 44], [399.4, 8.6, -24.5, 418, 7, -16, 44], t, d); }, 'rain');
S(26, (t, d, wt) => { const off = t > wt('out') + 0.05; md(off ? 'storm2' : 'storm', bolt(t, 0.2) * 0.5); rain2(t); if (!off) porchOn(); push([404, 5.2, -20, 404, 5.8, -50, 54], [404, 5.0, -22, 404, 5.8, -50, 52], t, d); }, 'every');
// 27 We were halfway through dinner when somebody knocked.
S(27, (t, d) => { stormIn(t, bolt(t, d * 0.6) * 0.5); family(); camTable(t, d); });
S(27, (t, d, wt) => { stormIn(t); inDoor.rotation.y = -0.012 * knockK(t, wt('knocked') + 0.05); family({ f: { mom: 'shock', milo: 'shock', mochi: 'shock', gran: 'smile' } }); allLook(391.5, -8, ramp(t, 0.15, 0.25)); push([410.6, 7.2, 14.5, 400, 4.0, 0.4, 50], [410.2, 7.0, 13.8, 400, 4.0, 0.4, 50], t, d); }, 'knocked');
// 28 Nobody knocks. That's the whole point. Grandma just smiled.
S(28, (t, d) => { stormIn(t); family({ f: { mom: 'shock', milo: 'shock', mochi: 'shock' } }); allLook(391.5, -8); lookTo(milo, SEATS.mochi[0], SEATS.mochi[1], 0.8); cu(milo, t, d, { dist: 7.2, yaw: 0.25, push: 0.4 }); });
S(28, (t, d) => { stormIn(t); family({ f: { mom: 'shock', milo: 'shock', mochi: 'shock', gran: 'smile' } }); allLook(391.5, -8); gran.neck.rotation.y = -0.6 * (1 - ramp(t, 0.1, 0.5)); cu(gran, t, d, { dist: 7.0, yaw: 0, push: 0.6 }); }, 'Grandma');
// 29 Mom opened the door. Mister Pell stood there, dripping, holding a can of beans.
const DOORP = [391.5, -10.6];
function pellDoor(t, f = 'flat') { standC(walker, DOORP[0], DOORP[1], 0, f); pellC(f); CANH.visible = true; CANH.userData.lid.visible = true; CANH.userData.beans.visible = false; walker.aL.sh.rotation.set(-0.75, 0, -0.18); walker.aL.el.rotation.set(-0.7, 0, 0);
  walker.aR.sh.rotation.set(0, 0, 0.1); DRIPS.forEach((dr, i) => { const k = (t * 1.4 + i / 6) % 1; dr.visible = true; dr.position.set(DOORP[0] + [0.6, 1.0, -0.4, 0.2, 0.9, -0.2][i], 6.0 - k * 5.2, DOORP[1] + [1.35, 1.3, -1.25, -1.3, -1.35, 1.4][i]); }); }
function momDoor(k = 1, f = 'shock') { standC(mom, 395.6, -4.8, PI - 0.3, f); mom.aR.sh.rotation.set(-0.95 * k, 0, 0.05); mom.aR.el.rotation.set(-0.3 * k, 0, 0); inDoor.rotation.y = -1.45 * k; }
S(29, (t, d) => { stormIn(t, bolt(t, d * 0.7) * 0.6); family({ skip: ['mom'] }); allLook(391.5, -8); momDoor(ramp(t, 0.2, 0.7)); pellDoor(t); push([399.5, 7.2, 8.5, 391.5, 4.6, -10, 46], [399, 7.0, 7.6, 391.5, 4.6, -10, 46], t, d); });
S(29, (t, d) => { stormIn(t, bolt(t, 0.25) * 0.6); momDoor(); pellDoor(t); const h = headP(walker); push([h.x + 0.8, h.y + 0.2, h.z + 7.4, h.x, h.y - 0.6, h.z, 38], [h.x + 0.7, h.y + 0.2, h.z + 6.6, h.x, h.y - 0.6, h.z, 38], t, d); }, 'dripping');
// 30 Power's out. Can opener's electric.
S(30, (t, d) => { stormIn(t); momDoor(); pellDoor(t, 'flat'); walker.aL.sh.rotation.x = -0.75 - 0.35 * ramp(t, d * 0.45, 0.3); const h = headP(walker); push([h.x - 0.6, h.y + 0.1, h.z + 6.6, h.x, h.y - 0.3, h.z, 36], [h.x - 0.5, h.y + 0.1, h.z + 6.0, h.x, h.y - 0.3, h.z, 36], t, d); });
// 31 Nobody said a word. No questions. That is the rule.
S(31, (t, d) => { stormIn(t); family({ skip: ['mom'], f: { milo: 'flat', mochi: 'flat', gran: 'smile' } }); allLook(392.2, -7); momDoor(1, 'flat'); pellDoor(t); push([404.5, 7.2, 14.5, 399.0, 4.2, -3.5, 50], [404.2, 7.0, 13.8, 399.0, 4.2, -3.5, 50], t, d); });
S(31, (t, d) => { stormIn(t); momDoor(1, 'smile'); mom.root.rotation.y = PI / 2 + 0.6 * (1 - ramp(t, 0, 0.5)); mom.aL.sh.rotation.set(-1.4, 0, -0.1); mom.aL.el.rotation.set(-0.05, 0, 0); mom.aR.sh.rotation.set(-0.1, 0, 0.05); mom.aR.el.rotation.set(0, 0, 0); pellDoor(t); push([400.0, 6.6, 6.8, 393.4, 4.4, -7, 46], [399.6, 6.5, 6.2, 393.4, 4.4, -7, 46], t, d); }, 'No');
// 32 He walked to the empty chair. He sat down very slowly, like it might bite. And we all kept eating, like this happened every night.
S(32, (t, d) => { stormIn(t); family({ f: { milo: 'flat', mochi: 'flat', gran: 'smile' } }); const k = t / d; standC(walker, lerp(397.5, 409.8, k), -4.0, PI / 2, "flat"); walkP(walker, t, 5, 0.35); pellC('flat'); CANH.visible = true; CANH.userData.lid.visible = true; CANH.userData.beans.visible = false; walker.aL.sh.rotation.set(-0.75, 0, -0.18); walker.aL.el.rotation.set(-0.7, 0, 0);
  for (const c of [milo, mochi, gran, mom]) lookTo(c, walker.root.position.x, walker.root.position.z, 0.8); push([405, 7.6, 17.0, 407, 4.6, -1.5, 48], [406, 7.4, 16.4, 408, 4.6, -1.5, 48], t, d); });
S(32, (t, d) => { stormIn(t); family({ f: { mom: 'smile', milo: 'flat', mochi: 'shock', gran: 'smile' } }); allLook(EX, EZ, 0.8); const k = smooth(Math.min(1, t / (d * 0.85)));
  A(walker, EX - 1.15 + 1.15 * sin(1.5 * k) / sin(1.5), EZ, -PI / 2, 0); pellC('flat'); for (const l of [walker.lR, walker.lL]) { l.sh.rotation.x = -1.5 * k; l.el.rotation.x = 1.5 * k; } walker.body.rotation.x = 0.25 * pulse(k, 0, 1); walker.aR.sh.rotation.set(-0.12, 0, 0.05); walker.aL.sh.rotation.set(-0.12, 0, -0.05); ground(walker);
  push([EX - 4.6, 5.6, 11.0, EX, 3.4, EZ, 40], [EX - 4.0, 5.4, 10.2, EX, 3.2, EZ, 40], t, d); }, 'sat');
S(32, (t, d) => { stormIn(t); family({ f: { mom: 'smile', milo: 'smile', mochi: 'smile', gran: 'smile' } }); pellSeat('flat'); avoid(0.5); camEnd(t, d); }, 'kept');
// 33 Mochi stared at him. I kicked her under the table.
S(33, (t, d) => { stormIn(t); family({ f: { mochi: 'shock' } }); pellSeat('flat'); lookTo(mochi, EX, EZ, 1); cu(mochi, t, d, { dist: 6.8, yaw: 0.35, push: 0.6 }); });
S(33, (t, d, wt) => { stormIn(t); const k0 = wt('kicked') + 0.12; family({ f: { mochi: 'shock', milo: 'flat' } }); pellSeat('flat'); mochi.air = 0.25 * pulse(t, k0, 0.3); lookTo(mochi, EX, EZ, 1 - ramp(t, k0 + 0.1, 0.3)); lookTo(milo, SEATS.mochi[0], SEATS.mochi[1], 0.6); kidsCam(t, d); }, 'kicked');
// 34 He ate everything. The potatoes. The peas. He even drank the milk.
function pellEats(t, P = 1.7) { pellSeat('flat'); walker.root.position.x -= 0.8; walker.body.rotation.x = 0.2; const U = PLACE.empty.userData, n = Math.floor(t / P + 0.3);
  const dish = n % 2 ? wpos(U.peas).add(new THREE.Vector3(0, 0.12, 0)) : wpos(U.pot).add(new THREE.Vector3(0, 0.2, 0)); return eatAt(walker, t / P + 0.3, dish, { dirDish: EATCFG.tableDish, dirMouth: EATCFG.tableMouth, pole: EATCFG.tablePole, nod: 0.1, food: n % 2 ? ['#5cbf3a', '#66c944'] : ['#fff0c2', '#fff6d8'] }); }
const pellCam = (t, d, o = {}) => cu(walker, t, d, { dist: 7.4, yaw: 0.6, push: 0.5, ...o });
S(34, (t, d) => { stormIn(t); family(); avoid(0.4); pellEats(t); pellCam(t, d, EATCFG.tableCam); });
S(34, (t, d) => { stormIn(t); family(); pellSeat('flat'); PLACE.empty.userData.pot.visible = false; const p = PE(); push([p.x - 1.8, 5.6, p.z + 2.0, p.x, TTOP, p.z, 30], [p.x - 1.5, 5.4, p.z + 1.7, p.x, TTOP, p.z, 30], t, d); }, 'potatoes');
S(34, (t, d) => { stormIn(t); family(); pellSeat('flat'); PLACE.empty.userData.pot.visible = false; PLACE.empty.userData.peas.visible = false; const p = PE(); push([p.x - 1.5, 5.4, p.z + 1.7, p.x, TTOP, p.z, 30], [p.x - 1.3, 5.2, p.z + 1.4, p.x, TTOP, p.z, 30], t, d); }, 'peas');
S(34, (t, d) => { stormIn(t); family(); avoid(0.3); pellSeat('flat'); const P = PLACE.empty.userData; P.pot.visible = P.peas.visible = false; milkLevel(P.milk, 0.03);
  const k = ramp(t, 0.05, 0.35) * (1 - ramp(t, d - 0.3, 0.25)); walker.neck.rotation.x = -0.15 * k; const ry = walker.root.rotation.y, fw = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), sd = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
  // the glass is gripped round its middle by his right fist; its rim comes up to his mouth and tips towards him (review fix 2026-11-27: held props are gripped, never balanced on a fist)
  const [dF, dS, dY] = EATCFG.drink; const Fd = mouthAt(walker).addScaledVector(fw, dF).addScaledVector(sd, dS); Fd.y += dY; const Fr = wpos(walker.aR.sh).addScaledVector(fw, 1.3).addScaledVector(sd, EATCFG.drinkRest); Fr.y -= 1.0;
  reach(walker, walker.aR, Fr.lerp(Fd, k), [0, -0.86, 0], EATCFG.drinkPole); upright(HGW, walker); HGW.rotateX(-0.35 * k); HGW.rotateZ(0.3 * k); HGLASS.position.set(0, -0.35, 0);
  if (k > 0.05) { HGLASS.visible = true; P.glass.visible = false; } milkLevel(HGLASS.userData.milk, Math.max(0.03, 1 - (t - 0.35) / Math.max(0.2, d - 0.75)));
  pellCam(t, d, { yaw: 0.75, dist: 7.0, ty: -0.2 }); }, 'drank');
// 35 Then he cleared his throat.
const ate = () => { const P = PLACE.empty.userData; P.pot.visible = P.peas.visible = false; milkLevel(P.milk, 0.03); };
S(35, (t, d) => { stormIn(t); family(); pellSeat('flat'); ate(); walker.neck.rotation.x = -0.1 * pulse(t, 0.4, 0.5); walker.body.rotation.x = -0.05 * pulse(t, 0.4, 0.5); allLook(EX, EZ, ramp(t, 0.5, 0.4)); push([398.0, 7.4, 12.6, 409.0, 3.6, 1.6, 46], [398.6, 7.2, 12.0, 409.0, 3.6, 1.6, 46], t, d); });
// 36 Pass the salt.
S(36, (t, d) => { stormIn(t); family(); pellSeat('flat'); ate(); allLook(EX, EZ); pellCam(t, d, { dist: 7.0, push: 0.5 }); });
after(36, 0.15, (t, d) => { stormIn(t); family({ f: { mom: 'shock', milo: 'shock', mochi: 'shock', gran: 'smile' } }); pellSeat('flat'); ate(); allLook(EX, EZ); push([392.6, 8.8, 10.0, 406, 2.8, 2.0, 50], [393.2, 8.5, 9.4, 406, 2.8, 2.0, 50], t, d); });
// 37 Please.
S(37, (t, d) => { stormIn(t); family(); pellSeat('flat'); ate(); walker.neck.rotation.x = 0.15; pellCam(t, d, { dist: 6.2, push: 0.5 }); });
after(37, 0.1, (t, d) => { stormIn(t); family({ f: { mom: 'happy', milo: 'happy', mochi: 'happy', gran: 'smile' } }); pellSeat(t > 0.9 ? 'smile' : 'flat'); ate(); allLook(EX, EZ, 0.8); const k = ramp(t, 0.15, 0.7); SALT.position.set(lerp(-3.6, 3.5, k), 0, lerp(1.3, 1.0, k));
  push([392.6, 8.8, 10.0, 406.5, 2.8, 2.2, 48], [393.4, 8.4, 9.2, 406.5, 2.8, 2.2, 48], t, d); });
