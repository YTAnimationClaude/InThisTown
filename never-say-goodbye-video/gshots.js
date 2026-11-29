// ====================== NEVER SAY GOODBYE: the shots ======================
HUG.x = 408.6; HUG.z = 12.6;
const MILOW = [399.6, 7.6, -0.9];                           // where Milo stands when he waves at the mess (x, z, ry)
const MOCHIIN = [HUG.x + 1.8, HUG.z, -PI / 2 - 0.2];              // Mochi, just in from the hall
function granKnits(t, f = 'smile') { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.9 + sin(t * 10) * 0.1; gran.aL.el.rotation.x = -0.9 - sin(t * 10) * 0.1; face(gran, f); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
const HWC = () => wpos(HOMEW[0]).add(wpos(HOMEW[1])).multiplyScalar(0.5);
// 0 In this town, whatever you say goodbye to disappears for good.
S(0, (t, d) => { town(); shadowHalf = 70; push([-6, 26, 34, -34, 3, -20, 50], [-10, 21, 28, -34, 3, -20, 50], t, d); });
S(0, (t, d) => { town(); standC(milo, -24, -11.7, 0.15, 'flat', 0.16); milo.neck.rotation.y = sin(t * 1.6) * 0.3; cu(milo, t, d, { dist: 7.6, yaw: 0.2, push: 0.6 }); }, 'disappears');
// 1 So nobody here says it. Not at the door. Not on the phone. Not ever.
S(1, (t, d) => { town(); shadowHalf = 50; push([-20.5, 7.2, 4.0, -24, 5.4, -19.6, 46], [-21.2, 7.0, 1.6, -24, 5.4, -19.6, 46], t, d); });
S(1, (t, d) => { town(); push([-22.6, 5.0, -8.6, -24, 5.4, -19.6, 46], [-22.9, 5.0, -9.8, -24, 5.4, -19.6, 46], t, d); }, 'door');
S(1, (t, d) => { town(); standC(milo, -24, -11.7, 0.15, 'flat', 0.16); milo.neck.rotation.y = sin(t * 9) * 0.32 * (1 - ramp(t, d - 0.4, 0.3)); cu(milo, t, d, { dist: 6.8, yaw: 0.2, push: 0.5 }); }, 'ever');
// 2 We say see you later instead. Every single time.
const momPorch = (f = 'happy') => { standC(mom, -24.4, -18.0, 0.2, f); mom.root.position.y += 0; mom.o.baseY = PORCH; ground(mom); return mom; };
const leaving = (t, k0 = 0) => { const z = lerp(-9.8, -7.6, Math.min(1, (t + k0) / 3)); standC(milo, -22.4, z, 0.2, 'happy', 0.30); walkP(milo, t + k0, 6, 0.4); milo.neck.rotation.y = -0.9; wave(milo, t, 1); };
S(2, (t, d) => { town(); momPorch(); wave(mom, t, 1, 9); leaving(t); push([-28.6, 5.0, 1.0, -22.6, 4.6, -13.0, 52], [-28.0, 5.0, 0.0, -22.6, 4.6, -13.0, 52], t, d); });
S(2, (t, d) => { town(); momPorch(); wave(mom, t, 1, 9); leaving(t, 1.2); push([-17.0, 4.6, 0.4, -22.8, 4.8, -13.6, 46], [-17.4, 4.6, -0.6, -22.8, 4.8, -13.6, 46], t, d); }, 'Every');
// 3 See you later, sweetie!
S(3, (t, d) => { town(); momPorch('happy'); wave(mom, t, 1, 9); cu(mom, t, d, { dist: 7.6, yaw: 0.25, push: 0.5, ty: 0.3 }); });
// 103 Even the mailman never says it. He just waves, and walks backwards down the path.
const mailBack = (t, z0 = -13.1) => { const z = Math.min(-7.4, z0 + t * 1.3); A(mail, -50.1, z, PI + 0.1, z > -11.6 ? 0.30 : 0.16); face(mail, 'smile'); walkP(mail, t, 5, -0.3); wave(mail, t, 1, 8); mail.body.rotation.x = -0.05; ground(mail); return z; };
S(103, (t, d) => { town(); shadowHalf = 50; const z = mailBack(t); push([-48.4, 5.8, -18.9, -50.2, 3.8, z + 2.5, 50], [-48.6, 5.8, -18.7, -50.2, 3.8, z + 2.5, 50], t, d); });
S(103, (t, d) => { town(); const z = mailBack(t + 2.2); push([-47.4, 4.9, z - 6.6, -50.4, 4.6, z, 42], [-47.6, 4.9, z - 6.0, -50.4, 4.6, z, 42], t, d); }, 'walks');
// 4 Grandma says her uncle once waved at a train and said goodbye to it.
S(4, (t, d) => { aft(); room(); granKnits(t); push([393.6, 5.6, 13.6, 390.2, 4.2, 2.2, 44], [393.1, 5.4, 12.4, 390.2, 4.2, 2.2, 44], t, d); });
S(4, (t, d) => { aft(); room(); push([396.4, 7.5, -2.4, 396.2, 7.4, -7.6, 40], [396.3, 7.45, -2.9, 396.2, 7.4, -7.6, 40], t, d); }, 'train');
// 5 It was a lovely train, dear. Nobody's seen it since. The station still waits for it every morning.
S(5, (t, d) => { aft(); room(); granKnits(t); cu(gran, t, d, { dist: 7.6, yaw: 0.3, push: 0.5 }); });
S(5, (t, d) => { aft(); room(); push([396.5, 7.5, -3.6, 396.2, 7.4, -7.6, 40], [396.4, 7.45, -3.0, 396.2, 7.4, -7.6, 40], t, d); }, 'station');
// 6 I thought that was just one of Grandma's stories. Until Tuesday.
S(6, (t, d) => { aft(); room(); standC(milo, 397.6, 8.4, -0.35, 'smile'); milo.neck.rotation.y = 0.2; cu(milo, t, d, { dist: 7.2, push: 0.5 }); });
S(6, (t, d) => { aft(); room(); standC(milo, 397.6, 8.4, -0.35, 'flat'); cu(milo, t, d, { dist: 6.2, push: 1.0 }); }, 'Until');
// 7 Zara and I were doing homework at our table. Forty math problems.
const hwWide = (t, d) => push([401.9, 7.4, 13.4, 401.9, 3.4, -0.6, 50], [401.9, 7.2, 12.6, 401.9, 3.4, -0.6, 50], t, d);
S(7, (t, d) => { homework('flat', 'flat'); hwWide(t, d); });
S(7, (t, d) => { homework('flat', 'flat'); const p = HWC(); push([p.x + 0.2, 8.6, p.z + 3.2, p.x, TTOP, p.z - 0.2, 46], [p.x + 0.2, 8.0, p.z + 2.8, p.x, TTOP, p.z - 0.2, 46], t, d); }, 'Forty');
// 8 I wish this would just go away.
S(8, (t, d) => { homework('flat', 'sad'); zara.neck.rotation.x = 0.18; cu(zara, t, d, { dist: 7.2, yaw: -0.25, push: 0.5 }); });
// 9 So, as a joke, I waved at it.
S(9, (t, d) => { homework('happy', 'flat', { free: 1 }); wave(milo, t, ramp(t, 0.2, 0.35), 11, 'L'); 
  push([396.0, 5.8, 9.6, 401.4, 4.2, -0.6, 46], [396.4, 5.7, 8.8, 401.4, 4.2, -0.6, 46], t, d); });
// 10 Goodbye, homework.
S(10, (t, d) => { homework('happy', 'flat', { free: 1 }); wave(milo, t + 1, 1, 11, 'L');  cu(milo, t, d, { dist: 7.4, yaw: 0.2, push: 0.4, ty: 0.4 }); });
// 11 Pop. It was gone. Not under the table. Not in my bag. Gone.
S(11, (t, d) => { homework('shock', 'shock'); const p = HWC(); for (const h of HOMEW) popFx(HOMEW.indexOf(h), wpos(h).add(new THREE.Vector3(0, 0.45, 0)), _T - PT.hw, 1.2); push([p.x + 0.2, 8.8, p.z + 4.4, p.x, TTOP + 0.3, p.z - 0.3, 50], [p.x + 0.2, 8.4, p.z + 4.0, p.x, TTOP + 0.3, p.z - 0.3, 50], t, d); });
S(11, (t, d) => { homework('shock', 'shock'); push([401.6, 1.0, 9.4, 401.8, 0.5, 0, 52], [401.6, 0.9, 8.6, 401.8, 0.5, 0, 52], t, d); }, 'under');
S(11, (t, d) => { homework('shock', 'shock'); push([392.8, 3.6, 2.2, 395.7, 1.2, -1.1, 42], [393.1, 3.5, 1.8, 395.7, 1.2, -1.1, 42], t, d); }, 'bag');
S(11, (t, d) => { homework('shock', 'shock', { free: 1 }); lookTo(milo, SEATS.mochi[0], SEATS.mochi[1], 0.7);  push([401.8, 6.0, 11.4, 401.8, 3.8, -0.4, 46], [401.8, 5.8, 10.6, 401.8, 3.8, -0.4, 46], t, d); }, 'Gone');
// 12 Milo. Do that again.
S(12, (t, d) => { homework('shock', 'happy', { free: 1 });  cu(zara, t, d, { dist: 7.0, yaw: -0.3, push: 0.6 }); });
// 13 So we did. Mom had left us a plate of broccoli.
S(13, (t, d) => { homework('happy', 'happy', { free: 1 }); lookTo(milo, SEATS.mochi[0], SEATS.mochi[1], 0.6);  hwWide(t, d); });
const brocCam = (t, d) => { const p = wpos(BROC); p.y = TTOP; push([p.x + 0.2, 5.2, p.z + 3.6, p.x, TTOP + 0.3, p.z, 36], [p.x + 0.2, 4.9, p.z + 3.0, p.x, TTOP + 0.3, p.z, 36], t, d); };
S(13, (t, d) => { homework('happy', 'happy'); brocCam(t, d); }, 'Mom');
// 14 Goodbye, broccoli!
S(14, (t, d) => { homework('smile', 'happy', { free: 1 }); const p = wpos(BROC); pointAt(zara, p.x, TTOP + 1.6, p.z, 1, 'L'); cu(zara, t, d, { dist: 7.6, yaw: -0.15, push: 0.4, ty: -0.2 }); });
S(14, (t, d) => { homework('shock', 'shock'); const p = wpos(BROC); popFx(0, new THREE.Vector3(p.x, TTOP + 0.45, p.z), _T - PT.broc, 0.75); brocCam(t + 1, d + 1); }, 'broccoli');
// 15 Then, across the street, Mister Pell started his leaf blower. The loudest thing in town. Every day at four.
const yard = (t) => { aft(); room(); pellYard(t, !gone('blow'), gone('blow') ? 'shock' : 'flat'); yardLeaves(t); };
S(15, (t, d) => { homework('flat', 'flat'); yard(t); zara.neck.rotation.y = 0.5 * ramp(t, 0.6, 0.4); hwWide(t, d); });
S(15, (t, d) => { yard(t); push([404, 6.0, -9.6, 403.4, 2.4, -44, 30], [404, 5.8, -11.6, 403.4, 2.4, -44, 26], t, d); }, 'across');
S(15, (t, d) => { yard(t); push([408.8, 4.6, -31.2, 402.2, 2.6, -41.8, 44], [408.2, 4.4, -32.4, 402.2, 2.6, -41.8, 44], t, d); }, 'loudest');
S(15, (t, d) => { homework('shock', 'shock', { free: 1 }); yard(t); lookTo(milo, 404, -40, 0.8); milo.body.rotation.z = sin(t * 33) * 0.01; hwWide(t, d); }, 'Every');
// 16 We ran to the window.
const WINX = { milo: 406.3, zara: 401.7 };
S(16, (t, d) => { aft(); room(); hwTable(); BAG.visible = true; yard(t); const k = sm(Math.min(1, t / (d * 0.8)));
  for (const [c, x0] of [[milo, 404.0], [zara, 399.7]]) { const x1 = WINX[c.o.name]; A(c, lerp(x0 + (c === milo ? 0.4 : -0.4), x1, k), lerp(-3.1, WZ + 0.5, k), PI, 0); face(c, 'happy'); if (k < 0.99) { if (c === zara) { walkP(zara, t, 11, 0.55); zara.aR.el.rotation.x = zara.aL.el.rotation.x = -1.2; } else runP(c, t); } ground(c); }
  push([403.8, 6.8, 9.4, 404.0, 4.4, -6.0, 50], [403.8, 6.6, 8.4, 404.0, 4.4, -6.0, 50], t, d); });
// 17 Goodbye, leaf blower!
const kidsWin = (fm = 'happy', fz = 'happy') => { atWin(milo, WINX.milo, fm, WZ + 0.5); atWin(zara, WINX.zara, fz, WZ + 0.5); };
const outWinCam = (t, d, a = [404.0, 5.4, -27.0, 404.0, 5.0, -6, 44], b = [404.0, 5.4, -25.6, 404.0, 5.0, -6, 44]) => { push(a, b, t, d); sunFrom(14, 46, -44); };
S(17, (t, d) => { yard(t); kidsWin('smile', 'happy'); pointAt(zara, PLX, 12, PLZ, 1); outWinCam(t, d); });
S(17, (t, d) => { yard(t); kidsWin(); pointAt(zara, PLX, 12, PLZ); const b = wpos(BLOW.parent); if (gone('blow')) { const p = walker.root.position; popFx(0, new THREE.Vector3(p.x + 0.6, 2.2, p.z + 1.6), _T - PT.blow, 1.8); }
  push([404.6, 7.6, 1.5, 403.2, 2.6, -42, 30], [404.6, 7.4, 0.5, 403.2, 2.6, -42, 28], t, d); }, 'blower');
// 18 Huh. Well. That's nice and quiet.
S(18, (t, d) => { yard(t); pellYard(t, false, t > d * 0.55 ? 'smile' : 'flat'); walker.aR.sh.rotation.set(-0.55, 0, 0.05); walker.neck.rotation.x = 0.35 * (1 - ramp(t, d * 0.5, 0.5)); cu(walker, t, d, { dist: 7.6, yaw: 0.6, push: 0.5, ty: -0.2 }); });
// 118 He looked at his empty hands for a long time. Then he went inside and made a cup of tea.
S(118, (t, d) => { yard(t); pellYard(t, false, 'flat'); for (const l of [walker.aR, walker.aL]) { l.sh.rotation.set(-1.05, 0, 0); l.el.rotation.set(-0.55, 0, 0); } walker.neck.rotation.x = 0.42;
  push([409.0, 4.6, -39.4, 401.4, 3.4, -41.6, 42], [408.4, 4.5, -39.6, 401.4, 3.4, -41.6, 42], t, d); });
S(118, (t, d) => { yard(t); const k = Math.min(1, t / 2.6); A(walker, lerp(PLX, PH.x - 0.4, k), lerp(PLZ, PH.z + 4.0, k), lerp(PI / 2, PI, Math.min(1, t / 0.6)), LAWNY); pellC('smile'); if (k < 1) walkP(walker, t, 4.4, 0.34); ground(walker);
  push([404, 6.0, -10.6, 403.4, 3, -44, 30], [404, 5.9, -11.4, 403.4, 3, -44, 30], t, d); }, 'inside');
// 119 After that, we said goodbye to everything.
S(119, (t, d) => { aft(); room(); hwTable(); kidsWin('happy', 'happy'); for (const [c, s] of [[milo, 1], [zara, -1]]) c.root.rotation.y = PI + s * 0.6 * ramp(t, 0.1, 0.4); lookTo(milo, zara.root.position.x, zara.root.position.z, 0.5); outWinCam(t, d); });
// 120 Goodbye, muddy footprints!
S(120, (t, d) => { aft(); room(); hwTable(); PRINTS.visible = !gone('prints'); standC(milo, 405.0, -4.4, -1.9, 'happy'); standC(zara, 401.0, -3.9, -PI / 2, 'happy'); pointAt(zara, 395.6, 0, -5.6, ramp(t, 0, 0.3), 'L');
  popFx(0, new THREE.Vector3(395.6, 0.6, -5.8), _T - PT.prints, 2.2); push([402.4, 10.6, 3.0, 395.6, 0.3, -5.6, 50], [402.2, 10.2, 2.4, 395.6, 0.3, -5.6, 50], t, d); });
// 121 Goodbye, buzzy fly!
S(121, (t, d) => { aft(); room(); hwTable(); standC(milo, 403.4, -3.6, 0.3, 'happy'); const h = headP(milo); if (!gone('fly')) flyAt(h.x + 1.5, h.y + 0.5, h.z + 1.6, _T); else popFx(1, new THREE.Vector3(h.x + 1.5, h.y + 0.5, h.z + 1.6), _T - PT.fly, 0.9);
  lookTo(milo, h.x + 1.2, h.z + 2.0, 0.6); milo.neck.rotation.x = -0.15; cu(milo, t, d, { dist: 7.0, yaw: 0.35, push: 0.4, ty: 0.3 }); });
// 122 Goodbye, ticking clock!
S(122, (t, d) => { aft(); room(); hwTable(); standC(zara, 403.0, 1.0 - 4.6, PI - 0.15, 'happy'); pointAt(zara, 404, 12.4, -7.85, ramp(t, 0, 0.3)); popFx(0, new THREE.Vector3(404, 12.4, -7.2), _T - PT.clock, 2.0);
  push([400.8, 3.6, 9.6, 404, 8.6, -7.85, 56], [401.0, 3.5, 8.8, 404, 8.6, -7.85, 56], t, d); });
// 19 We were unstoppable. We were heroes. And then I got greedy.
S(19, (t, d) => { aft(); room(); hwTable(); standC(milo, 400.8, -3.8, 0.25, 'happy'); standC(zara, 407.2, -3.6, -0.25, 'happy'); for (const c of [milo, zara]) { armsUpP(c, ramp(t, 0.1, 0.3), 0.15 * sin(t * 6)); c.air = Math.abs(sin(t * 7)) * 0.35; }
  push([404, 6.4, 11.4, 404, 4.6, -4.2, 52], [404, 6.2, 10.4, 404, 4.6, -4.2, 52], t, d); });
S(19, (t, d) => { aft(); room(); standC(milo, 399.0, 7.8, -0.7, 'happy'); milo.neck.rotation.y = -0.3; cu(milo, t, d, { dist: 6.8, yaw: 0.3, push: 0.6, up: -0.6, ty: 0.2 }); }, 'greedy');
// 20 The living room floor was covered in blocks. So I waved at the whole thing.
const castleOn = () => { CASTLE.visible = MESS.visible = !gone('mess'); };
const floorWide = (t, d) => push([404.4, 12.8, 2.2, 395.2, 0.4, 11.4, 52], [404.0, 12.2, 2.8, 395.2, 0.4, 11.4, 52], t, d);
S(20, (t, d) => { aft(); room(); castleOn(); floorWide(t, d); });
S(20, (t, d) => { aft(); room(); castleOn(); standC(milo, MILOW[0], MILOW[1], MILOW[2], 'happy'); wave(milo, t, ramp(t, 0.15, 0.35)); push([392.2, 5.4, 16.8, 398.4, 3.2, 8.4, 50], [392.6, 5.3, 16.0, 398.4, 3.2, 8.4, 50], t, d); }, 'waved');
// 21 Goodbye, mess.
S(21, (t, d) => { aft(); room(); castleOn(); standC(milo, MILOW[0], MILOW[1], MILOW[2], 'happy'); wave(milo, t + 1); cu(milo, t, d, { dist: 7.2, yaw: 0.45, push: 0.4, ty: 0.4 }); });
// 22 The mess was gone. So was the castle Mochi had been building all week.
after(21, 0.0, (t, d) => { aft(); room(); castleOn(); standC(milo, MILOW[0], MILOW[1], MILOW[2], 'shock'); const k = _T - PT.mess; popFx(0, new THREE.Vector3(CAX, 1.6, CAZ), k, 3.2); popFx(1, new THREE.Vector3(CAX + 2.2, 0.8, CAZ + 3.0), k - 0.06, 2.4); floorWide(t + 2, d + 2); });
S(22, (t, d) => { aft(); room(); standC(milo, MILOW[0], MILOW[1], MILOW[2], 'shock'); milo.neck.rotation.x = 0.3; cu(milo, t, d, { dist: 6.6, yaw: 0.2, push: 0.6 }); }, 'castle');
// 23 My castle!
const mochiIn = (f, k = 1) => { const [x, z, ry] = MOCHIIN; standC(mochi, lerp(415.6, x, k), lerp(14.0, z, k), ry, f); if (k < 0.99) walkP(mochi, _T, 7, 0.4); return mochi; };
S(23, (t, d) => { aft(); room(); mochiIn('shock', ramp(t, 0, 0.35)); spread(mochi, 0.4 + 0.2 * ramp(t, 0.1, 0.3)); cu(mochi, t, d, { dist: 7.0, yaw: 0.25, push: 0.5 }); });
// 24 My little sister looked at the empty floor. Then she looked at me. And she took a really big breath.
const sizeUp = (f) => { mochiIn(f); };
S(24, (t, d) => { aft(); room(); standC(milo, MILOW[0], MILOW[1], MILOW[2], 'shock'); mochiIn('sad'); mochi.neck.rotation.x = 0.35; push([414.4, 7.4, 15.6, 397.0, 0.8, 10.6, 50], [414.0, 7.2, 15.0, 397.0, 0.8, 10.6, 50], t, d); });
S(24, (t, d) => { aft(); room(); mochiIn('catmad'); lookTo(mochi, MILOW[0], MILOW[1], ramp(t, 0, 0.3)); cu(mochi, t, d, { dist: 6.2, yaw: 0.0, push: 0.4 }); }, 'me');
S(24, (t, d) => { aft(); room(); mochiIn('catpuff'); lookTo(mochi, MILOW[0], MILOW[1]); const k = ramp(t, 0.05, 0.8); mochi.body.scale.set(1 + 0.12 * k, 1 + 0.06 * k, 1 + 0.12 * k); mochi.neck.rotation.x = -0.18 * k; mochi.body.rotation.x = -0.08 * k; cu(mochi, t, d, { dist: 7.0, yaw: 0.1, push: 0.8 }); }, 'breath');
// 124 And Mochi always means what she says.
S(124, (t, d) => { aft(); room(); standC(milo, MILOW[0], MILOW[1], MILOW[2], 'shock'); lookTo(milo, MOCHIIN[0], MOCHIIN[1], 0.8); milo.body.rotation.z = sin(t * 30) * 0.008; cu(milo, t, d, { dist: 6.4, yaw: 0.55, push: 0.5 }); });
// 25 Good...
const puffed = () => { mochi.body.scale.set(1.12, 1.06, 1.12); };
S(25, (t, d) => { aft(); room(); mochiIn('catmad'); puffed(); lookTo(mochi, MILOW[0], MILOW[1]); mochi.neck.rotation.x = -0.1; cu(mochi, t, d, { dist: 6.0, yaw: 0.1, push: 1.4 }); });
// 26 I knew exactly what came next. So I did the only thing I could think of.
S(26, (t, d) => { aft(); room(); mochiIn('catmad'); puffed(); lookTo(mochi, MILOW[0], MILOW[1]); standC(milo, MILOW[0], MILOW[1], MILOW[2] + 1.6, 'shock'); lookTo(milo, MOCHIIN[0], MOCHIIN[1], 0.4); cu(milo, t, d, { dist: 6.0, yaw: 0.0, push: 0.6 }); });
S(26, (t, d) => { aft(); room(); mochiIn('catmad'); puffed(); const k = sm(Math.min(1, t / (d * 0.95))); standC(milo, lerp(MILOW[0] + 1.2, HUG.x - 0.6, k), lerp(MILOW[1] + 0.6, HUG.z, k), PI / 2 - 0.3 * (1 - k), 'shock'); if (k < 0.98) runP(milo, t);
  lookTo(mochi, milo.root.position.x, milo.root.position.z); push([403.4, 6.6, 26.0, 405.6, 3.0, 10.4, 52], [404.0, 6.4, 25.2, 406.6, 3.0, 11.0, 52], t, d); }, 'only');
// 27 See you later, Mochi! See you later!
S(27, (t, d) => { aft(); room(); hug(ramp(t, 0, 0.3), 'shock', 'shock'); mochi.body.scale.set(1.12 - 0.12 * ramp(t, 0.1, 0.4), 1.06 - 0.06 * ramp(t, 0.1, 0.4), 1.12 - 0.12 * ramp(t, 0.1, 0.4)); push([HUG.x - 2.6, 5.2, HUG.z + 9.4, HUG.x + 1.0, 4.2, HUG.z, 44], [HUG.x - 2.3, 5.1, HUG.z + 8.6, HUG.x + 1.0, 4.2, HUG.z, 44], t, d); });
// 28 I hugged her as hard as I could, and I kept saying it, so she couldn't get a word in.
S(28, (t, d) => { aft(); room(); hug(1, 'smile', 'shock'); const a = -0.3 + t * 0.05; push([HUG.x + 0.9 + sin(a) * 9, 6.2, HUG.z + cos(a) * 9, HUG.x + 0.9, 3.6, HUG.z, 44], [HUG.x + 0.9 + sin(a) * 8.4, 6.0, HUG.z + cos(a) * 8.4, HUG.x + 0.9, 3.6, HUG.z, 44], t, d); });
// 29 See you later. Dummy.
S(29, (t, d) => { aft(); room(); hug(1, 'smile', t > 0.35 ? 'happy' : 'cat', ramp(t, 0.25, 0.5)); const h = headP(mochi); push([h.x - 2.4, h.y + 0.7, h.z + 7.0, h.x, h.y - 0.1, h.z, 36], [h.x - 2.2, h.y + 0.6, h.z + 6.4, h.x, h.y - 0.1, h.z, 36], t, d); });
// 30 In our house, that's how you say sorry.
S(30, (t, d) => { aft(); room(); hug(1, 'happy', 'happy', 1); push([HUG.x - 3.0, 6.0, HUG.z + 11.0, HUG.x + 1.0, 4.0, HUG.z, 46], [HUG.x - 3.4, 6.8, HUG.z + 12.0, HUG.x + 1.0, 4.0, HUG.z, 46], t, d); });
// 31 We built a new castle that night, with Zara and Grandma. A bigger one. With a moat and a flag.
const buildNight = (fm = 'happy') => { ev(); room(); CASTLE2.visible = MOAT.visible = true; MOATRIM.forEach(m => m.visible = true); CASTLE2.userData.flag.rotation.y = sin(_T * 2) * 0.25;
  floorSit(milo, 389.4, 11.2, PI / 2, fm); floorSit(mochi, 400.8, 10.8, -PI / 2, 'happy'); floorSit(zara, 393.4, 16.8, PI - 0.2, 'happy'); floorSit(gran, 399.2, 16.0, PI + 0.6, 'smile'); };
S(31, (t, d) => { buildNight(); push([395, 25.0, -2.6, 395, 0.6, 12.2, 58], [395, 23.6, -1.6, 395, 0.6, 12.2, 58], t, d); });
S(31, (t, d) => { buildNight(); push([389.2, 2.6, 4.4, 395.4, 3.4, 11.4, 44], [389.8, 2.5, 4.8, 395.4, 3.6, 11.4, 44], t, d); }, 'bigger');
S(31, (t, d) => { buildNight(); const f = wpos(CASTLE2.userData.flag); push([CAX + 3.4, 4.6, CAZ - 7.6, CAX + 0.6, 0.6, CAZ - 2.4, 44], [CAX + 3.0, 6.4, CAZ - 7.2, f.x, f.y - 0.8, f.z, 44], t, d); }, 'moat');
// 32 Mochi forgave me. She did not forgive Dash. He ate her whole birthday cake in June.
const dinner = (o = {}) => { ev(); room(); PIET.visible = !!o.pie; seatC(milo, SEATS.mochi, o.milo || 'smile'); seatC(mochi, SEATS.gran, o.mochi || 'catmad'); seatC(dash, [SEATS.empty[0] - 0.12, SEATS.empty[1], SEATS.empty[2]], o.dash || 'smile'); seatC(mom, SEATS.mom, 'smile'); if (o.gran !== false) seatC(gran, SEATS.milo, 'smile'); lookTo(mochi, SEATS.empty[0], SEATS.empty[1], 0.8); };
S(32, (t, d) => { buildNight(); cu(mochi, t, d, { dist: 6.6, yaw: -0.6, push: 0.4 }); });
S(32, (t, d) => { dinner(); cu(dash, t, d, { dist: 7.2, yaw: -0.3, push: 0.5 }); }, 'Dash');
S(32, (t, d) => { dinner(); cu(mochi, t, d, { dist: 6.6, yaw: 0.55, push: 0.6 }); }, 'cake');
// 33 So the next night, when Grandma brought out a cherry pie, Mochi leaned across the table.
const camTable = (t, d) => push([415.5, 12.5, 16.5, 403.5, 2.6, 1.6, 50], [414.8, 11.8, 15.6, 403.5, 2.6, 1.6, 50], t, d);
S(33, (t, d) => { dinner({ gran: false }); const k = Math.min(1, t / (d * 0.9)); standC(gran, lerp(414.6, 410.6, k), lerp(13.6, 7.2, k), PI - 0.6, 'happy'); if (k < 1) walkP(gran, t, 4.2, 0.3); gran.aR.sh.rotation.set(-1.0, 0, 0.12); gran.aR.el.rotation.set(-0.35, 0, 0); PIEW.visible = true; holdLevel(PIEW, gran.aR);
  lookTo(dash, gran.root.position.x, gran.root.position.z, 0.7); push([400.6, 9.0, -3.8, 411.4, 3.6, 8.4, 50], [401.2, 8.6, -3.4, 411.4, 3.6, 8.4, 50], t, d); });
S(33, (t, d) => { dinner({ pie: 1 }); const k = ramp(t, 0.1, 0.6); mochi.body.rotation.x = 0.22 * k; mochi.body.rotation.z = -0.12 * k; push([404.6, 7.0, 12.6, 409.6, 3.2, 1.2, 44], [405.2, 6.8, 11.8, 409.6, 3.2, 1.2, 44], t, d); }, 'leaned');
// 34 Goodbye, Dash's appetite.
S(34, (t, d) => { dinner({ pie: 1 }); face(mochi, 'catmad'); mochi.body.rotation.x = 0.22; mochi.body.rotation.z = -0.12; cu(mochi, t, d, { dist: 6.0, yaw: 0.55, push: 0.8, ty: -0.1 }); });
after(34, 0.0, (t, d) => { dinner({ pie: 1, mochi: 'cat', dash: 'shock' }); mochi.body.rotation.x = 0.22; mochi.body.rotation.z = -0.12; const p = wpos(dash.body); popFx(0, new THREE.Vector3(p.x - 1.2, p.y + 0.6, p.z), _T - PT.app, 0.9);
  push([406.4, 6.2, 9.8, 411.6, 3.4, 3.0, 44], [406.8, 6.0, 9.2, 411.6, 3.4, 3.0, 44], t, d); });
// 35 Why don't I want this? What's happening to me?
S(35, (t, d) => { dinner({ pie: 1, mochi: 'cat', dash: 'shock' }); dash.neck.rotation.x = 0.3; lookTo(dash, TBX + 3.85, TZ + 0.85, 0.5); const p = wpos(PIET); push([p.x - 3.0, 5.6, p.z + 5.6, p.x + 2.6, 3.4, p.z - 1.2, 44], [p.x - 2.6, 5.4, p.z + 5.0, p.x + 2.6, 3.4, p.z - 1.2, 44], t, d); });
S(35, (t, d) => { dinner({ pie: 1, mochi: 'cat', dash: 'shock' }); dash.neck.rotation.y = sin(t * 2.6) * 0.3; dash.neck.rotation.x = 0.2; const p = wpos(PIET), h = headP(dash); push([p.x - 2.2, 4.2, p.z + 3.2, (p.x + h.x) / 2, (TTOP + h.y) / 2 + 0.3, (p.z + h.z) / 2, 40], [p.x - 1.8, 4.0, p.z + 2.6, (p.x + h.x) / 2, (TTOP + h.y) / 2 + 0.3, (p.z + h.z) / 2, 38], t, d); }, "What's");
