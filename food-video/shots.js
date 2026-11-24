// ====================== NOBODY EATS AFTER SUNDOWN: shots cut on the narration's word timings ======================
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
const PORCH = 1.2, ROAD = 0.12;
function md(name, flash = 0) { mood(name, flash); KMOONL.intensity = name === 'kn' ? 30 : 0; }
const town = (k) => { SHUT.forEach(s => s.scale.y = lerp(0.02, 1, k)); SSH.scale.y = lerp(0.02, 1, k); };          // k = 0 open for business, 1 shuttered
const kday = (k = 0) => { md(k > 0.6 ? 'kdusk' : 'inday'); kwin(k); locked(false); PADS.forEach(p => p.visible = false); lid(0); };
const knight = () => { md('kn'); kwin(2); };
const KCAM = [699.8, 5.4, 9.2, 700.3, 4.7, -4.7, 46];
const sits = (c, side, f = 'smile') => { Fl(c, TBX + side * (CHX - 0.3), 2.88, TBZ, 0, -side * PI / 2, 0); sitP(c, 1.5); face(c, f); return c; };
const eats = (c, t, ph = 0) => { const k = 0.5 + 0.5 * sin(t * 4 + ph); c.aR.sh.rotation.set(-1.25 - 0.45 * k, 0, 0.05); c.aR.el.rotation.x = -0.25 - 0.45 * k; c.aL.sh.rotation.set(-1.35, 0, -0.05); c.aL.el.rotation.x = -0.3; };
const tableCam = (t, d) => push([TBX + 0.6, 6.6, 16.2, TBX, 6.4, TBZ, 58], [TBX + 0.4, 6.4, 15, TBX, 6.4, TBZ, 58], t, d);
const dinner = (t) => { PLATES.forEach(p => p.visible = true); };
const BX = [397.0, 401.6];
const inBed = (c, i, f = 'smile') => { BEDS[i].visible = true; BEDHIDE.forEach(m => m.visible = false); Fl(c, BX[i], 1.24, -1.45, -PI / 2, 0, 0); face(c, f); return c; };
const bedCam = (t, d, x = 399.3, h = 19, f = 40) => push([x, h, 4.8, x, 1, -0.9, f], [x, h - 1.4, 4.6, x, 1, -0.9, f], t, d);
const faceCam = (i, t, d, h = 10.5) => push([BX[i] + 0.4, h, -1.2, BX[i], 1.3, -3.6, 36], [BX[i] + 0.3, h - 0.9, -1.3, BX[i], 1.3, -3.6, 36], t, d);
const sleepover = (mf = 'blink', df = 'smile') => { md('kn'); curtains(1); inBed(milo, 0, mf); inBed(dash, 1, df); };
// at the fridge
const HX0 = FRX + 2.3 - 4.1, AX0 = FRX + 2.3 - 1.45;
const pulls = (t, k = 0, sh = 0) => { A(dash, HX0 - 1.5, -2.1, PI, 0); face(dash, k > 0.5 ? 'shock' : 'smile'); dash.aL.sh.rotation.set(-1.57, 0, 0); dash.aR.sh.rotation.set(0.5 * k, 0, 0.25); dash.aR.el.rotation.x = -0.6 * k; dash.body.rotation.z = 0; dash.root.rotation.z = 0; dash.neck.rotation.x = -0.12 * k + sin(t * 40) * 0.02 * sh; dash.lR.sh.rotation.x = -0.35 * k; dash.lR.el.rotation.x = 0.5 * k; };
const fridgeCam = (t, d, a = [703.8, 5.2, 3.6, 698.6, 4.4, -3.4, 46], b = [703.2, 5.1, 3, 698.6, 4.4, -3.4, 46]) => push(a, b, t, d);
const tube = () => wire(0, wp(zara.body, 0, 1.2, 0.72), wp(STETH, 0, 0.05, 0), 0.045);      // from the junction on her chest to the disc in her hand: always below the chin
const listens = (t, f = 'flat') => { A(zara, 701.25, -2.36, PI, 0); face(zara, f); zara.aR.sh.rotation.set(-1.57, 0, 0); STETH.visible = true; STNECK.visible = true; tube(); zara.neck.rotation.z = -0.12; };
const beat = (t) => 0.5 + 0.5 * sin(t * 13.2);                         // the party's bass
const leak = (t, k = 1) => { FRLEAK.visible = true; FRLEAK.material.color.copy(partyCol(t)); FRLEAK.material.opacity = k * (0.35 + 0.45 * beat(t)); FRLIGHT.color.copy(partyCol(t)); FRLIGHT.intensity = k * (6 + 8 * beat(t)); };
const crack = (t, k) => { FRD.rotation.y = 0.42 * k; FRGLOW.material.color.copy(partyCol(t)).lerp(new THREE.Color('#ffffff'), 0.45); FRLIGHT.color.copy(partyCol(t)); FRLIGHT.intensity = k * (40 + 22 * beat(t)); FRLEAK.visible = true; FRLEAK.material.color.copy(partyCol(t)); FRLEAK.material.opacity = 0.5 + 0.4 * k; };
const DZ = 1.7;
const trioK = (zf = 'shock', mf = 'shock', df = 'shock') => { A(zara, 695.8, 1.2, PI - 0.25, 0); A(dash, 700.5, DZ, PI, 0); A(milo, 705.2, 1.2, PI + 0.25, 0); face(zara, zf); face(milo, mf); face(dash, df); };
const trioFront = (t, d, a = [699.5, 5.2, -4.35, 700.5, 4.7, 1.4, 64], b = [699.5, 5.1, -4.35, 700.5, 4.7, 1.4, 62]) => { push(a, b, t, d); sunFrom(-10, 40, -40); };
const trioSide = (t, d, s = -1) => { push([700.5 + s * 9.5, 5.7, -5.9, 700.5 + s * 0.5, 4.6, 1.5, 68], [700.5 + s * 9.2, 5.6, -5.7, 700.5 + s * 0.5, 4.6, 1.5, 66], t, d); sunFrom(s * 30, 40, -30); };
// cover: how much of each half of the frame the fridge door and wall hide (1 = shut)
const partyCam = (t, d, a, b, cover = 0.3) => { const v = mixv(a, b, sm(t / d)); cam(v); const f = new THREE.Vector3(v[3] - v[0], v[4] - v[1], v[5] - v[2]).normalize(), gap = 1.9 * Math.tan(v[6] * PI / 360) * 0.5625 * (1 - cover); party(_T, v[0] + f.x * 1.9, v[1] + f.y * 1.9, v[2] + f.z * 1.9, gap); SLIT.forEach(m => { const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(); m.position.set(v[0] + f.x * 1.9 + r.x * m.userData.s * (1.5 + gap), v[1] + f.y * 1.9, v[2] + f.z * 1.9 + r.z * m.userData.s * (1.5 + gap)); m.lookAt(m.position.x - f.x, m.position.y - f.y, m.position.z - f.z); m.visible = cover > 0.01; }); };
// on the bakery roof
const RY0 = 12.2;
const fishing = (t, df = 'smile') => { A(dash, 5.8, -23.9, PI / 2, RY0); face(dash, df); FROD.visible = true; dash.aR.sh.rotation.set(-1.5, 0, 0); dash.aL.sh.rotation.set(-0.9, 0, -0.1); A(milo, 3.4, -28.2, PI / 2 - 0.3, RY0); A(zara, 2.6, -20.9, PI / 2 + 0.2, RY0); face(milo, 'smile'); face(zara, 'smile'); const tip = wp(FROD, 0, -5.05, 0); return tip; };
const roofCam = (t, d, a = [5, 16.4, -11, 7.6, 15.2, -25.4, 50], b = [5.6, 16, -12.2, 7.6, 15.2, -25.4, 50]) => { shadowHalf = 40; push(a, b, t, d); };
const ventTop = () => new THREE.Vector3(VENT.x, VENT.y + 1.55, VENT.z);
const lineTo = (tip, end) => { wire(1, tip, end, 0.03); FHOOK.visible = true; FHOOK.position.copy(end); };   // a loose line always ends in its hook
// Grandma's chair
function granSleeps(t, awake = false) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = gran.aL.el.rotation.x = -0.9;
  if (!awake) { gran.neck.rotation.set(0.25, 0, 0.3 + sin(t * 1.6) * 0.03); gran.body.position.y = 2 + sin(t * 1.6) * 0.04; setFace(gran, 'grannysleep'); } else { face(gran, 'smile'); gran.aR.sh.rotation.set(-2.2, 0, 0.25); gran.aR.el.rotation.x = -0.4; BUTTER.visible = true; BUTTER2.visible = false; } }
const sneakers = (t, k = 1) => { A(milo, 399.2, 6.9, -PI / 2 - 0.2, 0); A(zara, 399.2, 1.0, -PI / 2 + 0.2, 0); for (const c of [milo, zara]) face(c, 'shock'); };
const reaches = (t, f = 'smile') => { A(dash, BAGX, BAGZ - 1.75, -PI / 2, 0); face(dash, f); dash.aR.sh.rotation.set(0, 0, 0.19); dash.neck.rotation.set(0.25, -0.5, 0); };
const granCam = (t, d, a = [397.4, 9.4, 12.6, 393, 3, 3.2, 52], b = [397, 9, 11.8, 393, 3, 3.2, 52]) => push(a, b, t, d);

// 0 In this town, nobody eats after sundown. Not one bite.
S(0, (t, d) => { md('dusk'); town(0); shadowHalf = 60; push([-30, 9, 24, 8, 6, -20, 54], [-22, 8, 22, 8, 6, -20, 54], t, d); });
S(0, (t, d) => { md('dusk'); town(sm((t - 0.35) / 0.5)); const k = ramp(t, 0.45, 0.3); A(painter, 9.4, -13.6, 0.2, 0.3); face(painter, k > 0.3 ? 'shock' : 'happy'); painter.aR.sh.rotation.set(-2.0 + 1.2 * k, 0, 0.1); painter.aR.el.rotation.x = -0.75 + 0.5 * k; const p = wp(painter.aR.el, 0, -1.5, 0.1); put(DONUT, p.x, p.y, p.z, 0, 0.8); DONUT.rotation.x = 1.2;
  cu(painter, t, d, { dist: 8.4, fov: 40, yaw: 0.2, ty: -0.2, push: 0.5 }); }, 'Not');
// 1 You see, the second the sun goes down, every fridge in town locks itself. Clunk.
S(1, (t, d) => { const k = lerp(0.25, 1.25, sm(t / d)); md(k > 0.7 ? 'kdusk' : 'inday'); kwin(k); locked(false); PADS.forEach(p => p.visible = false); lid(0); push([KW.x + 0.6, 6.4, 6, KW.x, KW.y, KW.z, 40], [KW.x + 0.3, 6.8, 3.2, KW.x, KW.y, KW.z, 38], t, d); });
S(1, (t, d, wt) => { const tc = wt('Clunk'), on = t > tc; md(on ? 'kn' : 'kdusk'); kwin(on ? 2 : 1.3); PADS.forEach(p => p.visible = false); lid(0); locked(on, on ? pulse(t, tc, 0.25) * sin(t * 60) : 0); push([699.9, 6.6, 7.6, 700.4, 6.2, -4.7, 46], [700.1, 7.2, 4.6, 700.4, 7.6, -4.7, 44], t, d); }, 'every');
// 2 The cupboards lock. The bakery locks. Even the snack machine at school pulls down a tiny steel shutter. Grandma's cookie jar screws its own lid on.
S(2, (t, d) => { md('kdusk'); kwin(1.35); lid(0); PADS.forEach((p, i) => { const k = (t - 0.04 - i * 0.1) / 0.14; p.visible = k > 0; p.scale.setScalar(k > 0 && k < 1 ? 1 + 0.6 * sin(k * PI) : 1); }); push([KX - 8.2, 7.6, 7.6, KX - 8.7, 8.2, -6.4, 60], [KX - 8.4, 7.8, 6.4, KX - 8.7, 8.4, -6.4, 60], t, d); });
S(2, (t, d) => { md('dusk'); town(sm((t - 0.15) / 0.6)); SSH.scale.y = 0.02; push([7, 5, -3.5, 6.4, 5.4, -19.5, 52], [7, 5, -5.5, 6.4, 5.4, -19.5, 52], t, d); }, 'The', 1);
S(2, (t, d, wt) => { md('dusk'); town(1); SSH.scale.y = lerp(0.02, 1, sm((t - (wt('pulls') + 0.1)) / 0.7)); push([95.6, 4.6, -11.6, 94, 4.2, -19.4, 44], [95.2, 4.6, -12.8, 94, 4.2, -19.4, 44], t, d); }, 'Even');
S(2, (t, d) => { md('kdusk'); kwin(1.6); lid(sm(t / (d - 0.25)) * 1.0); push([JAR.position.x + 1.4, 5.6, -1.6, JAR.position.x + 0.5, 4.3, -6.5, 40], [JAR.position.x + 1.1, 5.4, -2.4, JAR.position.x + 0.4, 4.3, -6.5, 40], t, d); }, "Grandma's");
// 3 So everybody here eats dinner at four thirty. The mailman eats his at four, just to be safe.
S(3, (t, d) => { kday(0.25); KCLOCK.userData.set(4, 30); dinner(t); sits(mom, -1, 'smile'); sits(milo, 1, 'happy'); eats(mom, t); eats(milo, t, 2); tableCam(t, d); });
S(3, (t, d) => { kday(0.1); KCLOCK.userData.set(4, 0); dinner(t); PLATES[1].visible = false; sits(mail, -1, 'smile'); eats(mail, t * 1.6); push([TBX - 1.5, 5.6, 11, TBX - 2.6, 5.4, TBZ, 54], [TBX - 1.6, 5.5, 10, TBX - 2.6, 5.4, TBZ, 54], t, d); }, 'mailman');
// 4 I don't take chances.
S(4, (t, d) => { kday(0.1); KCLOCK.userData.set(4, 0); dinner(t); PLATES[1].visible = false; sits(mail, -1, 'smile'); eats(mail, 0.9); cu(mail, t, d, { dist: 7, yaw: -0.55, ty: -0.1 }); });
// 5 Nobody knows why. And my whole life, it was fine. Then last Tuesday, Dash slept over.
S(5, (t, d) => { md('night'); town(1); shadowHalf = 70; push([44, 26, 40, 20, 3, -14, 50], [40, 23, 36, 20, 3, -14, 50], t, d); });
S(5, (t, d) => { kday(0.25); KCLOCK.userData.set(4, 30); dinner(t); sits(mom, -1, 'smile'); sits(milo, 1, 'happy'); eats(mom, t); eats(milo, t, 2); cu(milo, t, d, { dist: 7.4, yaw: 0.55, ty: -0.2 }); }, 'And');
S(5, (t, d) => { md('kdusk'); inDoor.rotation.y = 1.25; A(dash, 391.5, -5.4, 0, 0); face(dash, 'happy'); PILLOW.visible = true; dash.aL.sh.rotation.set(-0.5, 0, -0.35); dash.aR.sh.rotation.set(0, 0, 2.2); dash.aR.el.rotation.z = 0.3 + sin(t * 9) * 0.3; push([396.6, 5.8, 6.4, 391.3, 4.4, -5.4, 46], [396.2, 5.6, 5.2, 391.3, 4.4, -5.4, 46], t, d); }, 'Then');
// 6 At nine o'clock, I heard a noise. It was his stomach.
S(6, (t, d) => { sleepover(); push([WXC + 0.4, 8.6, 4.4, WXC, 12.4, -7.8, 32], [WXC + 0.3, 8.8, 3.2, WXC, 12.4, -7.8, 31], t, d, eo); });
S(6, (t, d) => { sleepover(t > 0.35 ? 'shock' : 'blink'); const g = pulse(t, 0.1, 0.9); BEDS[1].userData.bl.position.x = sin(t * 46) * 0.07 * g; bedCam(t, d); }, 'I');
S(6, (t, d) => { sleepover('shock'); const g = 0.4 + 0.6 * Math.abs(sin(t * 3)); BEDS[1].userData.bl.position.x = sin(t * 46) * 0.08 * g; push([BX[1] + 0.5, 9.5, 5.4, BX[1], 1.6, -0.6, 40], [BX[1] + 0.4, 8.6, 5, BX[1], 1.6, -0.6, 40], t, d); }, 'It');
// 7 Milo. I'm hungry.
S(7, (t, d) => { sleepover('shock'); faceCam(1, t, d); });
// 8 You had dinner.
S(8, (t, d) => { sleepover('flat'); faceCam(0, t, d); });
// 9 That was five hours ago. Five!
S(9, (t, d, wt) => { sleepover('flat'); const k = ramp(t, wt('Five', 1) - 0.1, 0.2); dash.aR.sh.rotation.set(-1.5 * k, 0, 0.1); push([BX[1] + 0.6, 12, 0.6, BX[1] + 0.4, 1.6, -2.6, 40], [BX[1] + 0.5, 11, 0.4, BX[1] + 0.4, 1.6, -2.6, 40], t, d); });
// 10 Plan one. The fridge. Dash pulled the handle. Nothing. He pulled harder. The handle came off. The fridge did not care.
S(10, (t, d) => { knight(); push([700.2, 1.6, 4.4, 700.5, 5.6, -4.7, 50], [700.3, 1.8, 2.6, 700.5, 5.8, -4.7, 50], t, d); });
S(10, (t, d) => { knight(); pulls(t, ramp(t, 0.3, 0.4) * 0.4); fridgeCam(t, d); }, 'Dash');
S(10, (t, d) => { knight(); pulls(t, 1, 1); fridgeCam(t, d, [703, 5, 2.4, 698.6, 4.4, -3.4, 42], [702.5, 4.9, 2, 698.6, 4.4, -3.4, 42]); }, 'He');
S(10, (t, d, wt) => { knight(); const tc = wt('came') - 0.05, off = t > tc; if (!off) pulls(t, 1, 1); else { const k = eo((t - tc) / 0.5); HANDLE.visible = false; STUBS.visible = true; HANDLE2.visible = true; A(dash, HX0 - 1.5, lerp(-2.1, 1.3, k), PI, 0); face(dash, 'shock'); dash.aL.sh.rotation.set(-2.4, 0, -0.3); dash.aR.sh.rotation.set(-1.2, 0, 1.0); dash.body.rotation.x = -0.25 * (1 - k); dash.air = 0.9 * pulse(t, tc, 0.5); }
  push([703.6, 5.4, 8.4, 698.4, 4.6, -1.6, 54], [703.2, 5.2, 8, 698.2, 4.6, -1.2, 54], t, d); }, 'The', 2);
S(10, (t, d) => { knight(); HANDLE.visible = false; STUBS.visible = true; LOCKED.visible = (t * 3 % 1) < 0.6; push([700.2, 6.4, 5.4, 700.5, 6.6, -4.7, 44], [700.3, 7.2, 2.4, 700.5, 7.8, -4.7, 42], t, d); }, 'did');
// 11 Plan two. Zara came over with my mom's stethoscope.
const noHandle = () => { HANDLE.visible = false; STUBS.visible = true; };
S(11, (t, d) => { knight(); noHandle(); A(zara, 699.6, 2.4, 0.15, 0); face(zara, 'happy'); STNECK.visible = true; STETH.visible = true; zara.aR.sh.rotation.set(-1.1 + sin(t * 6) * 0.06, 0, 0.1); zara.aR.el.rotation.x = -0.7; tube(); zara.air = Math.abs(sin(t * 8)) * 0.15; cu(zara, t, d, { dist: 9.8, fov: 42, yaw: 0.2, ty: 0.1, tx: 0.7 }); });
// 12 Left four. Right nine. Left... Milo, it's a fridge. It doesn't have a combination.
S(12, (t, d) => { knight(); noHandle(); listens(t, 'flat'); zara.aL.sh.rotation.set(-1.45, 0, -0.5); zara.aL.el.rotation.z = sin(t * 5) * 0.5; fridgeCam(t, d, [696.2, 5.2, 4.4, 700.4, 4.5, -4, 46], [696.8, 5.1, 3.6, 700.4, 4.5, -4, 46]); });
S(12, (t, d) => { knight(); noHandle(); A(zara, 701.25, -2.36, 0.3, 0); face(zara, 'flat'); STNECK.visible = true; cu(zara, t, d, { dist: 6.8, yaw: -0.1 }); }, 'Milo');
// 13 Plan three. My little sister Mochi has very small hands. And the ice dispenser does not lock.
S(13, (t, d) => { knight(); noHandle(); A(mochi, 703.4, 2.6, -0.2, 0); face(mochi, 'happy'); armsUpP(mochi, 0.9, sin(t * 10) * 0.12); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; cu(mochi, t, d, { dist: 8.6, fov: 42, yaw: 0.15, ty: 0.5 }); });
S(13, (t, d) => { knight(); noHandle(); const k = sm((t - 0.3) / 0.8); A(mochi, AX0 + 1.5, lerp(-0.9, -2.5, k), PI, 0); face(mochi, 'smile'); mochi.aR.sh.rotation.set(-1.57, 0, 0); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; push([697.6, 5, 3, 701.6, 4.1, -4.2, 46], [698.1, 4.8, 2.2, 701.6, 4.1, -4.2, 46], t, d); }, 'And');
// 14 I got one!
S(14, (t, d) => { knight(); noHandle(); A(mochi, AX0 + 1.5, -1.6, 0.1, 0); face(mochi, 'happy'); ICE.visible = true; mochi.aR.sh.rotation.set(-2.8, 0, 0.3); mochi.air = Math.abs(sin(t * 9)) * 0.3; const h = headP(mochi), p = wp(ICE), m = h.clone().lerp(p, 0.5); push([m.x + 1.6, m.y + 0.3, m.z + 10.5, m.x, m.y, m.z, 40], [m.x + 1.4, m.y + 0.3, m.z + 9.5, m.x, m.y, m.z, 40], t, d); });
// 15 It was an ice cube. Dash ate it anyway.
S(15, (t, d) => { knight(); noHandle(); A(mochi, AX0 + 1.5, -1.6, 0.1, 0); face(mochi, 'happy'); ICE.visible = true; mochi.aR.sh.rotation.set(-2.8, 0, 0.3); const p = wp(ICE); push([p.x + 0.6, p.y + 0.2, p.z + 4.6, p.x, p.y, p.z, 34], [p.x + 0.4, p.y + 0.2, p.z + 3.6, p.x, p.y, p.z, 34], t, d, eo); });
const crunch = (t, eaten = false) => { A(dash, 699.6, 1.6, 0.1, 0); face(dash, 'smile'); ICE2.visible = !eaten; dash.aR.sh.rotation.set(-1.9, 0, 0.05); dash.aR.el.rotation.x = -0.6; if (eaten) dash.neck.rotation.x = sin(t * 16) * 0.07; };
S(15, (t, d) => { knight(); noHandle(); crunch(t, t > 0.45); cu(dash, t, d, { dist: 7.6, fov: 40, yaw: 0.2, ty: 0.1 }); }, 'Dash');
// 16 Needs salt.
S(16, (t, d) => { knight(); noHandle(); crunch(t, true); dash.aR.sh.rotation.set(0, 0, 0.1); dash.aR.el.rotation.x = 0; cu(dash, t, d, { dist: 6.6, yaw: 0.1 }); });
// 17 Plan four. The bakery. There's a vent on the roof. And Dash had a fishing rod.
S(17, (t, d) => { md('night'); town(1); shadowHalf = 50; push([12, 3, 2, 7, 9, -20, 56], [11, 3.4, -1, 7, 10, -20, 56], t, d); });
S(17, (t, d) => { md('night'); town(1); push([6.6, 14.6, -19.4, VENT.x, 13.4, VENT.z, 40], [7.2, 14.4, -20.6, VENT.x, 13.4, VENT.z, 40], t, d); }, "There's");
S(17, (t, d) => { md('night'); town(1); const tip = fishing(t, 'happy'); lineTo(tip, new THREE.Vector3(tip.x + 0.2 + sin(t * 2.2) * 0.25, tip.y - 2.6, tip.z)); roofCam(t, d, [2.8, 15.2, -14.2, 7.6, 16.6, -24.4, 56], [3.4, 15, -15.2, 7.6, 16.6, -24.4, 56]); }, 'And');
// 18 He hooked a jelly donut on the very first try. He reeled it all the way up.
S(18, (t, d) => { md('night'); town(1); const tip = fishing(t, 'happy'); const tw = pulse(t, 0.7, 0.5) * sin(t * 40) * 0.12; wire(1, tip, new THREE.Vector3(VENT.x + tw, VENT.y + 1.5, VENT.z), 0.025); for (const c of [milo, zara]) face(c, t > 0.8 ? 'happy' : 'smile'); roofCam(t, d); });
S(18, (t, d) => { md('night'); town(1); const tip = fishing(t, 'happy'); dash.aL.el.rotation.z = sin(t * 14) * 0.4; wire(1, tip, ventTop(), 0.025); const k = sm((t - (d - 0.5)) / 0.3); if (k > 0) { put(DONUT, VENT.x, VENT.y + 1.62, VENT.z, 0.4, 1); DONUT.scale.set(0.7 + 0.5 * k, 0.6, 0.7 + 0.5 * k); } push([VENT.x - 2.4, 15, VENT.z + 5.4, VENT.x, 13.9, VENT.z, 40], [VENT.x - 2, 14.8, VENT.z + 4.6, VENT.x, 13.9, VENT.z, 40], t, d); }, 'He', 1);
// 19 It was a jelly donut. It was not a jelly donut vent. For a second, it rained jelly.
const stuck = (t, sq = 0) => { put(DONUT, VENT.x, VENT.y + 1.66, VENT.z, 0.4, 1); DONUT.scale.set(1.2 + 0.25 * sq, 0.6 - 0.25 * sq, 1.2 + 0.25 * sq); };
S(19, (t, d) => { md('night'); town(1); const tip = fishing(t, 'shock'); dash.body.rotation.x = -0.12 + sin(t * 30) * 0.02; wire(1, tip, ventTop(), 0.025); stuck(t, 0.3 * Math.abs(sin(t * 9))); roofCam(t, d); });
S(19, (t, d) => { md('night'); town(1); const tip = fishing(t, 'shock'); wire(1, tip, ventTop(), 0.025); stuck(t, sm(t / d)); push([VENT.x - 1.6, 14.6, VENT.z + 4, VENT.x, 13.8, VENT.z, 36], [VENT.x - 1.3, 14.4, VENT.z + 3.2, VENT.x, 13.8, VENT.z, 36], t, d); }, 'It', 1);
S(19, (t, d) => { md('night'); town(1); const tip = fishing(t, 'shock'); for (const c of [milo, zara]) face(c, 'shock'); lineTo(tip, new THREE.Vector3(tip.x - 0.3 + sin(t * 4) * 0.3, tip.y - 2.2 + sin(t * 5) * 0.2, tip.z)); jelly(t + 0.02); for (const c of [dash, milo, zara]) c.neck.rotation.x = -0.4; roofCam(t, d, [4.4, 14.4, -12.5, 7.4, 16.6, -25.4, 56], [4.4, 14.4, -12.5, 7.4, 15.4, -25.4, 56]); }, 'For');
// 20 Plan five. Grandma. She keeps one butterscotch in her purse. It is older than me.
S(20, (t, d) => { md('kn'); granSleeps(t); push([393.4, 5.4, 12.4, 389.8, 3.7, 2.2, 44], [392.8, 5.2, 11.2, 389.8, 3.7, 2.2, 44], t, d); });
S(20, (t, d) => { md('kn', 0.3); granSleeps(t); push([BAGX + 1.6, 9.4, BAGZ - 5.2, BAGX - 0.2, 2, BAGZ, 40], [BAGX + 1.2, 9, BAGZ - 4.4, BAGX - 0.2, 2, BAGZ, 40], t, d); }, 'She');
S(20, (t, d) => { md('kn', 0.3); granSleeps(t); push([BAGX - 0.4, 8.2, BAGZ - 1.6, BAGX - 0.4, 1.6, BAGZ, 36], [BAGX - 0.4, 7.2, BAGZ - 1.4, BAGX - 0.4, 1.6, BAGZ, 36], t, d, eo); }, 'It');
// 21 We were so quiet. Dash had his whole arm in the purse. And then the lamp came on.
S(21, (t, d) => { md('kn'); granSleeps(t); const k = sm(t / d); A(dash, lerp(399.5, 396.6, k), 2.2, -PI / 2, 0); walkP(dash, t, 3.4, 0.22); face(dash, 'smile'); A(milo, lerp(402.4, 400.2, k), 6.2, -PI / 2 - 0.1, 0); walkP(milo, t + 0.5, 3.4, 0.22); A(zara, lerp(402.6, 400.4, k), 1.2, -PI / 2 + 0.1, 0); walkP(zara, t + 1, 3.4, 0.22); for (const c of [milo, zara]) face(c, 'shock'); push([396.6, 6.4, 15.4, 395.4, 3.6, 3, 58], [396.2, 6.2, 14.4, 395.4, 3.6, 3, 58], t, d); });
S(21, (t, d) => { md('kn'); granSleeps(t); md('kn', 0.15); sneakers(t); reaches(t); granCam(t, d); }, 'Dash');
S(21, (t, d, wt) => { const on = t > wt('lamp') + 0.25; md(on ? 'inside' : 'kn'); granSleeps(t, on); sneakers(t); reaches(t, on ? 'shock' : 'smile'); if (on) dash.neck.rotation.set(0, 0.9, 0); granCam(t, d, [397.6, 8.6, 13.6, 392.6, 3.2, 3, 54], [397.2, 8.2, 12.8, 392.6, 3.2, 3, 54]); }, 'And');
// 22 Nobody eats after sundown, dear.
S(22, (t, d) => { md('inside'); granSleeps(t, true); sneakers(t); reaches(t, 'shock'); cu(gran, t, d, { dist: 9.6, fov: 40, yaw: 0.3, ty: 0.9, up: 0.8, tx: 0.7 }); });
// 23 Even the purse went clunk.
S(23, (t, d, wt) => { md('inside'); granSleeps(t, true); sneakers(t); A(dash, 396.6, 4.0, -PI / 2, 0); face(dash, 'shock'); const k = eo((t - (wt('clunk') - 0.12)) / 0.14); BFLAP.rotation.x = 1.9 * (1 - k); push([396.4, 5.2, 10, BAGX, 2.6, BAGZ, 40], [396, 5, 9.2, BAGX, 2.6, BAGZ, 40], t, d); });
// 24 By midnight, Dash was lying on the kitchen floor, talking to the fridge.
const onFloor = (t, f = 'shock', x = 699.1, reach = true) => { Fl(dash, x, 0.57, 0.9, PI / 2, PI, 0); face(dash, f); dash.body.rotation.x = -0.55; dash.neck.rotation.x = -0.8; dash.aR.sh.rotation.set(-2.3, 0, 0.12); dash.aL.sh.rotation.set(-2.3, 0, -0.12); for (const l of [dash.lR, dash.lL]) l.ft.rotation.x = 1.45; dash.aR.el.rotation.x = -0.2 - 0.25 * Math.abs(sin(t * 3)); dash.aL.el.rotation.x = -0.3; if (!reach) { for (const l of [dash.aR, dash.aL]) { l.sh.rotation.set(0.5, 0, l === dash.aR ? 0.1 : -0.1); l.el.rotation.x = 0; } } };
S(24, (t, d) => { knight(); noHandle(); KCLOCK.userData.set(12, 0); push([TBX + 0.4, 8, 5, TBX, 12.2, -7.8, 34], [TBX + 0.3, 8.4, 3.4, TBX, 12.2, -7.8, 32], t, d, eo); });
S(24, (t, d) => { knight(); noHandle(); onFloor(t); A(zara, 705, 1.4, -0.4, 0); A(milo, 694.4, 2.4, 0.4, 0); face(zara, 'flat'); face(milo, 'flat'); push([703.6, 8.6, 9.6, 699.6, 1.2, -1.4, 52], [703, 8, 8.8, 699.6, 1.2, -1.4, 52], t, d); }, 'Dash');
// 25 Please. One pickle. I am begging you.
S(25, (t, d) => { md('kn', 0.3); kwin(2); noHandle(); onFloor(t); push([699.6, 1.5, -4.3, 699.1, 2.3, -1.4, 50], [699.5, 1.5, -4.3, 699.1, 2.3, -1.4, 46], t, d); sunFrom(-34, 30, -22); });
// 26 And that's when Zara put the stethoscope back on. She went very quiet.
S(26, (t, d) => { knight(); noHandle(); onFloor(t, 'smile', 697.4, false); listens(t, 'flat'); leak(t, 0.5); fridgeCam(t, d, [696.2, 5.4, 4.6, 700.2, 4.2, -3.6, 48], [696.8, 5.2, 3.8, 700.2, 4.2, -3.6, 48]); });
S(26, (t, d) => { knight(); noHandle(); listens(t, 'shock'); leak(t, 0.7); zara.neck.rotation.set(0, 1.2, 0); const h = headP(zara); push([h.x - 5.6, h.y + 0.2, h.z - 1.2, h.x, h.y, h.z, 38], [h.x - 4.8, h.y + 0.2, h.z - 1.1, h.x, h.y, h.z, 38], t, d); sunFrom(-30, 40, -20); }, 'She');
// 27 Guys. There's music in there.
S(27, (t, d) => { knight(); noHandle(); A(zara, 701.25, -2.36, 0.25, 0); face(zara, 'shock'); STNECK.visible = true; leak(t, 1); cu(zara, t, d, { dist: 6.8, yaw: -0.1 }); });
// 28 So Dash did the one thing nobody in this town had ever tried. He knocked.
const KN = [0, 0.3, 0.6];
S(28, (t, d) => { knight(); noHandle(); leak(t, 1); trioK('shock', 'shock', 'smile'); dash.root.position.z = lerp(DZ, -2.3, sm(t / (d - 0.2))); if (t < d - 0.2) walkP(dash, t, 4.4, 0.3); push([700.9, 6.4, 11, 700.5, 4.6, -4.7, 56], [700.8, 6.2, 9.8, 700.5, 4.6, -4.7, 56], t, d); });
S(28, (t, d) => { knight(); noHandle(); leak(t, 1); trioK('shock', 'shock', 'smile'); dash.root.position.set(700.1, 0, -2.5); const k = KN.reduce((a, x) => a + pulse(t, 0.3 + x, 0.2), 0); dash.aR.sh.rotation.set(-1.57 + 0.3 * (1 - k), 0, 0); fridgeCam(t, d, [696.8, 5.2, 5.6, 699.6, 4.4, -4.7, 46], [697.2, 5.1, 4.8, 699.6, 4.4, -4.7, 46]); }, 'He');
// 29 The door opened. Just a crack. Inside, the leftovers were having a party.
S(29, (t, d) => { knight(); noHandle(); const k = sm((t - 0.3) / 0.9); crack(t, k); trioK(); dash.root.position.set(700.5, 0, DZ); trioSide(t, d); });
S(29, (t, d) => { md('fridge'); partyCam(t, d, [PX + 0.4, 3.2, 11.6, PX - 0.1, 2.0, -1.4, 58], [PX + 0.3, 3, 10.4, PX - 0.1, 2.0, -1.4, 58], lerp(1, 0.22, sm(t / 0.6))); PICKLE.visible = false; }, 'Inside');
// 30 The eggs were dancing. The broccoli was doing the worm. The milk was the DJ. And a pickle in a tiny bow tie looked right at us.
S(30, (t, d) => { md('fridge'); partyCam(t, d, [PX - 2.2, 1.8, 4.6, PX - 3.2, 1.2, -1.9, 40], [PX - 2.4, 1.7, 4, PX - 3.2, 1.2, -1.9, 40], 0); PICKLE.visible = false; });
S(30, (t, d) => { md('fridge'); partyCam(t, d, [PX + 2.6, 1.7, 4.4, PX + 3.5, 1.0, -1, 40], [PX + 2.8, 1.6, 3.8, PX + 3.5, 1.0, -1, 40], 0); PICKLE.visible = false; }, 'The', 1);
S(30, (t, d) => { md('fridge'); partyCam(t, d, [PX + 0.4, 2.8, 4.2, PX + 0.2, 2.4, -2.6, 40], [PX + 0.3, 2.7, 3.4, PX + 0.2, 2.4, -2.6, 40], 0); PICKLE.visible = false; }, 'milk');
S(30, (t, d) => { md('fridge'); PICKLE.visible = true; PICKLE.rotation.y = lerp(-1.3, 0, sm(t / 0.8)); PICKLE.position.x = PX + lerp(2.6, 0.9, sm(t / 0.8)); partyCam(t, d, [PX + 0.8, 1.9, 8.2, PX + 0.6, 1.5, 2.2, 40], [PX + 0.9, 1.8, 7.2, PX + 0.8, 1.5, 2.2, 40], 0.22); }, 'And');
// 31 Private party.
S(31, (t, d) => { md('fridge'); PICKLE.visible = true; PICKLE.rotation.y = 0; PICKLE.position.x = PX + 0.9; partyCam(t, d, [PX + 1.1, 1.8, 6, PX + 0.9, 1.55, 2.2, 38], [PX + 1.05, 1.75, 5.4, PX + 0.9, 1.55, 2.2, 38], 0.2); });
// 32 And he shut the door. Clunk.
S(32, (t, d, wt) => { knight(); noHandle(); const tc = wt('Clunk') - 0.1, k = 1 - eo((t - (tc - 0.12)) / 0.12), shut = t > tc; if (!shut) crack(t, k); else locked(true, pulse(t, tc, 0.25) * sin(t * 60)); trioK(); dash.root.position.set(700.5, 0, DZ); push([700.9, 6.4, 11, 700.5, 4.6, -4.7, 56], [700.8, 6.2, 10.2, 700.5, 4.6, -4.7, 56], t, d); });
// 33 Nobody said anything for a very long time.
S(33, (t, d) => { knight(); noHandle(); trioK('flat', 'flat', 'smile'); dash.root.position.set(700.5, 0, DZ); for (const c of [zara, milo]) if (t % 1.7 > 1.56) face(c, 'blink'); push([691.6, 5, -5.6, 700.6, 4.7, 1.5, 62], [692.8, 4.9, -5, 700.6, 4.7, 1.5, 62], t, d); sunFrom(-30, 40, -30); });
// 34 Did that pickle have a bow tie?
S(34, (t, d) => { knight(); noHandle(); trioK('flat', 'flat', 'smile'); dash.root.position.set(700.5, 0, DZ); cu(dash, t, d, { dist: 5.2, yaw: 0.12, fov: 40 }); sunFrom(-10, 40, -40); });
// 35 Yes.
S(35, (t, d) => { knight(); noHandle(); trioK('flat', 'flat', 'smile'); dash.root.position.set(700.5, 0, DZ); cu(zara, t, d, { dist: 5, yaw: -0.05, fov: 40 }); sunFrom(-10, 40, -40); });
// 36 Dash doesn't snack at night anymore. He eats dinner at four, with the mailman.
S(36, (t, d) => { kday(0.1); noHandle(); KCLOCK.userData.set(4, 0); dinner(t); sits(mail, -1, 'smile'); sits(dash, 1, 'smile'); eats(mail, t * 1.5); eats(dash, t * 1.5, 2); tableCam(t, d); });
// 37 But last Friday, something slid out from under the fridge. A tiny envelope. It said, Dash, plus one.
const envZ = (k) => lerp(-4.9, -3.2, k);
S(37, (t, d) => { kday(0.8); noHandle(); const k = eo((t - (d - 1.1)) / 0.6); if (k > 0) put(ENV, 699.9, 0.01, envZ(k), 0.12); A(dash, 696.2, 2.2, 2.2, 0); face(dash, k > 0.3 ? 'shock' : 'smile'); dash.neck.rotation.x = 0.3 * k; push([701.6, 4, 5, 700.1, 0.9, -4.2, 46], [701.2, 3.2, 3.2, 700, 0.5, -4, 44], t, d); });
S(37, (t, d) => { kday(0.8); noHandle(); put(ENV, 699.9, 0.01, envZ(1), 0.12); push([700.2, 4.6, -1.2, 699.9, 0, -3.2, 38], [700.1, 3.8, -1.5, 699.9, 0, -3.2, 38], t, d); }, 'A');
S(37, (t, d) => { kday(0.8); noHandle(); put(ENV, 699.9, 0.01, envZ(1), 0.12); push([700, 4.4, -1.9, 699.9, 0, -3.2, 34], [699.95, 3.7, -2.1, 699.9, 0, -3.2, 34], t, d, eo); }, 'It');
// 38 We're gonna need bow ties.
S(38, (t, d) => { kday(0.8); noHandle(); A(dash, 698.6, 0.6, 0.15, 0); face(dash, 'smile'); A(milo, 703, 0.9, -0.2, 0); face(milo, 'shock'); milo.neck.rotation.y = 0.5; const b = t > d - 0.8 ? 1 : 0; if (b) leak(t, 0.8); cu(dash, t, d, { dist: 7.4, fov: 40, yaw: 0.25, ty: 0 }); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom }, MILO_TALKS = new Set([8]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk', mochi: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; if (l.spk === 'pickle') { let o = false; for (const w of l.words) if (t >= w.s && t < w.s + Math.max(0.12, w.e - w.s) * 0.55) o = true; PICKLE.userData.f[0].visible = !o; PICKLE.userData.f[1].visible = o; return; } const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) { if (c.faces[mf]) setFace(c, mf); else face(c, mf); } }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); PICKLE.userData.f[0].visible = true; PICKLE.userData.f[1].visible = false; miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  freset();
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
