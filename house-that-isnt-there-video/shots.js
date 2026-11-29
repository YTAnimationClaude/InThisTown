// ====================== NOBODY GOES OUTSIDE: shots cut on the narration's word timings ======================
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
const PORCH = 1.2, ROAD = 0.12, IRY = -0.14, WZ = -6.1;
const flick = (t, t0) => ((t > t0 && t < t0 + 0.1) || (t > t0 + 0.22 && t < t0 + 0.3)) ? 1 : 0;
function md(name, flash = 0) { mood(name, flash); if (name === 'hall') hallLights.forEach(l => l.intensity = 70); }
// the room in daylight; f = 1 while the sun is flickering
function room(f = 0) { md('inday', f ? -0.42 : 0); SUN1.visible = true; SUNM.opacity = f ? 0.12 : 1; }
function street(f = 0) { md('day', f ? -0.42 : 0); SUN1.visible = true; SUNM.opacity = f ? 0.12 : 1; }
// Grandma in her armchair, knitting, never looking up
function granKnits(t) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.9 + sin(t * 10) * 0.1; gran.aL.el.rotation.x = -0.9 - sin(t * 10) * 0.1; face(gran, 'smile'); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
const cuGran = (t, d, o = {}) => cu(gran, t, d, { dist: 7.6, yaw: 0.25, ...o });
// kids at the window
const atWin = (c, x, f = 'smile', z = WZ) => { A(c, x, z, PI, 0); face(c, f); c.aR.sh.rotation.z = 0.03; c.aL.sh.rotation.z = -0.03; return c; };
const miloSits = (f = 'smile') => { put(POUF, WXC, 0, -4.28); A(milo, WXC, -5.1, PI, 0); sitP(milo, 1.5); face(milo, f); return milo; };
const trio = (mf = 'smile', zf = 'smile', df = 'smile') => { atWin(zara, WXC - 4.3, zf); atWin(milo, WXC, mf); atWin(dash, WXC + 4.3, df); };
const inWin = (t, d, a = [WXC + 0.9, 7.4, 7, WXC + 0.3, 3.2, -22, 44], b = [WXC + 0.7, 7.2, 5.6, WXC + 0.3, 3.2, -22, 44]) => push(a, b, t, d);          // from inside, over a shoulder, out to the road
const outWin = (t, d, a = [WXC + 0.5, 4.5, -16.5, WXC, 4.2, -6, 40], b = [WXC + 0.4, 4.4, -15.4, WXC, 4.2, -6, 40]) => { push(a, b, t, d); sunFrom(14, 46, -44); };   // from the street, back at the window
// the stranger
function stranger(x, z, y, t, ry = PI / 2, carry = true) { A(walker, x, z, ry, y); if (t !== null) walkP(walker, t, 4.4, 0.34); walker.aL.sh.rotation.set(0, 0, -0.06); walker.aL.el.rotation.set(0, 0, 0); disguise(true, carry); face(walker, 'flat'); return walker; }
const passes = (t, x0, v = 2.5) => { const x = x0 + t * v; stranger(x, -28, IRY, t); return x; };
const onRoad = (t, x0, v = 2.5, z = 0) => { const x = x0 + t * v; stranger(x, z, ROAD, t); return x; };
const sneak = (x, t, z = -2.6, f = 'flat') => { A(milo, x, z, PI / 2, ROAD); walkP(milo, t, 5, 0.3); milo.body.rotation.x = 0.16; face(milo, f); };
// Mister Pell, hat off
function pell(x, z, ry, f = 'smile', hatK = 1) { A(walker, x, z, ry, ROAD); disguise(false, false); WK.hand.visible = true; face(walker, f); walker.aR.sh.rotation.set(0, 0, 0.22); return walker; }

// 0 In this town, nobody goes outside. Ever.
S(0, (t, d) => { md('day'); shadowHalf = 60; push([-92, 3.2, 0.8, 60, 5, -2, 50], [-84, 3.6, 0.8, 60, 5, -2, 50], t, d); });
S(0, (t, d) => { md('day'); push([-48.6, 6.3, -10.5, -50, 6.1, -19.8, 40], [-49, 6.2, -12.6, -50, 6.1, -19.8, 40], t, d, eo); }, 'Ever');
// 1 You see, every door stays shut. Every street is empty. It's been that way since before Grandma was born.
S(1, (t, d) => { md('day'); push([-70.5, 5.8, -6.5, -74, 6.2, -20, 46], [-71.5, 5.9, -9.5, -74, 6.2, -20, 46], t, d); });
S(1, (t, d) => { md('day'); shadowHalf = 50; push([126, 13, 4, 114, 2, -22, 52], [124, 11.5, 2, 114, 2, -22, 52], t, d); }, 'Every', 1);
S(1, (t, d) => { md('inday'); granKnits(t); push([393.4, 5.4, 12.4, 389.8, 3.7, 2.2, 44], [392.8, 5.2, 11.2, 389.8, 3.7, 2.2, 44], t, d); }, "It's");
// 2 We don't need outside. Every house has a hallway to the next one. School is down the hall. The bakery is down two.
S(2, (t, d) => { md('inday'); A(milo, 398, 3, 0, 0); face(milo, 'happy'); spread(milo, 0.5); cu(milo, t, d, { dist: 7.4, push: 0.4 }); });
const Z0 = HZ0;
const hallKids = (t) => { A(zara, HX - 2.6, Z0 - 5 - t * 2.2, PI, 0); walkP(zara, t, 5, 0.4); A(dash, HX + 2.2, Z0 - 10 - t * 2.2, PI, 0); walkP(dash, t + 0.6, 5, 0.4); A(k2, HX - 1.2, Z0 - 22 - t * 2.2, PI, 0); walkP(k2, t + 1.1, 5, 0.4); A(k1, HX + 3, Z0 - 30 - t * 2.2, PI, 0); walkP(k1, t + 0.3, 5, 0.4); };
S(2, (t, d) => { md('hall'); hallKids(t); push([HX + 0.6, 6.4, Z0 + 13, HX, 6.6, Z0 - 30, 54], [HX + 0.4, 6.4, Z0 + 11, HX, 6.6, Z0 - 30, 54], t, d); }, 'Every');
S(2, (t, d) => { md('hall'); hallKids(t + 2.2); push([HX + 0.5, 6.2, Z0, HX, 11.4, Z0 - 15, 44], [HX + 0.3, 6.6, Z0 - 2, HX, 11.8, Z0 - 15, 42], t, d, eo); }, 'School');
S(2, (t, d) => { md('hall'); A(painter, HX - 0.4, Z0 - 30 + t * 1.6, 0, 0); walkP(painter, t, 4.6, 0.36); face(painter, 'happy'); push([HX + 0.5, 5.6, Z0 - 15.5, HX, 8.6, Z0 - 33, 52], [HX + 0.3, 5.8, Z0 - 17, HX, 8.8, Z0 - 33, 50], t, d, eo); }, 'bakery');
// 3 The mailman has brought our letters for twenty years. He has never seen the front of our house.
S(3, (t, d) => { md('hall'); A(mail, HX + 3.1, Z0 - 6, PI / 2, 0); face(mail, 'smile'); mail.aL.sh.rotation.set(-1.45, 0, -0.04); mail.aL.el.rotation.set(-0.05, 0, 0); LETTER.visible = true; mail.neck.rotation.z = sin(t * 3) * 0.05; push([HX - 3.6, 5.6, Z0 + 4.6, HX + 4.6, 4.5, Z0 - 6, 50], [HX - 3, 5.4, Z0 + 3.4, HX + 4.6, 4.5, Z0 - 6, 50], t, d); });
S(3, (t, d) => { md('day'); push([-21.6, 6.2, -4.5, -24, 6.4, -20, 46], [-22.4, 6.2, -8, -24, 6.4, -20, 46], t, d); }, 'He');
// 4 Nobody remembers why. Zara says it's the weather. Dash says it's wolves.
S(4, (t, d) => { md('hall'); A(t2, HX - 3.3, Z0 - 20, 0.25, 0); A(mom, HX + 3.3, Z0 - 20, -0.25, 0); for (const c of [t2, mom]) { face(c, 'flat'); spread(c, 0.45 + 0.25 * ramp(t, 0.15, 0.4)); c.neck.rotation.z = 0.1 * (c === mom ? -1 : 1); } push([HX + 0.4, 5.4, Z0 - 5.6, HX, 4.3, Z0 - 20, 58], [HX + 0.3, 5.3, Z0 - 6.6, HX, 4.3, Z0 - 20, 58], t, d); });
S(4, (t, d) => { md('hall'); A(zara, HX - 1, Z0 - 8, 0.1, 0); face(zara, 'happy'); zara.aR.sh.rotation.set(-2.7, 0, 0.3); cu(zara, t, d, { dist: 7.6, yaw: 0.2, ty: 0.3 }); }, 'Zara');
S(4, (t, d) => { md('hall'); A(dash, HX + 1, Z0 - 8, -0.1, 0); face(dash, 'shock'); armsUpP(dash, 0.55, sin(t * 16) * 0.12); for (const l of [dash.aR, dash.aL]) l.el.rotation.x = -0.75; cu(dash, t, d, { dist: 7.6, yaw: -0.2, ty: 0.2 }); }, 'Dash');
// 5 We just don't, dear.
S(5, (t, d) => { md('inday'); granKnits(t); cuGran(t, d, { dist: 7.2, yaw: 0.35 }); });
// 6 Me? I liked to look. Every day after school, I sat at the window and watched the street.
S(6, (t, d) => { md('inday'); A(milo, 398, 3, 0, 0); face(milo, 'happy'); cu(milo, t, d, { dist: 6.8, push: 0.5 }); });
S(6, (t, d) => { room(); miloSits(); inWin(t, d); }, 'Every');
S(6, (t, d) => { room(); miloSits('smile'); milo.neck.rotation.y = sin(t * 1.1) * 0.35; outWin(t, d); }, 'watched');
// 7 Nothing ever moved. Not a bird. Not a leaf. Even the clouds stayed exactly where they were. My whole life.
S(7, (t, d) => { street(); shadowHalf = 50; still([WXC + 1, 5.2, -11, WXC + 3, 3.2, -40, 54]); });
S(7, (t, d) => { street(); still([WXC + 6.4, 5.2, -21.5, WXC + 9.4, 5.5, -13.2, 40]); sunFrom(-20, 50, -40); }, 'Not', 0);
S(7, (t, d) => { street(); still([414.5, 4.6, -35, 419.5, 9.6, -45, 38]); }, 'Not', 1);
S(7, (t, d) => { md('day'); still([-20, 6, 12, -6, 190, -260, 56]); }, 'Even');
S(7, (t, d) => { room(); miloSits(t > d * 0.5 && t < d * 0.5 + 0.14 ? 'blink' : 'flat'); outWin(t, d, [WXC + 0.3, 4.3, -13.4, WXC, 4.1, -6, 36], [WXC + 0.2, 4.2, -12.6, WXC, 4.1, -6, 36]); }, 'My');
// 8 Then one Tuesday, at four o'clock, the sun flickered. Just once.
S(8, (t, d) => { room(); miloSits(); push([WXC + 0.4, 8.2, 4.5, WXC, 12.4, -7.8, 34], [WXC + 0.3, 8.6, 2.6, WXC, 12.4, -7.8, 32], t, d, eo); });
S(8, (t, d) => { const f = flick(t, 0.15); room(f); miloSits(); push([WXC - 3.6, 3.4, 1.5, WXC + 9.6, 12.2, -44, 42], [WXC - 3.4, 3.4, 0.6, WXC + 9.6, 12.2, -44, 42], t, d); }, 'sun');
S(8, (t, d) => { room(); miloSits('shock'); outWin(t, d, [WXC + 0.3, 4.3, -13.0, WXC, 4.1, -6, 36], [WXC + 0.2, 4.2, -11.8, WXC, 4.1, -6, 36]); }, 'Just');
// 9 And somebody walked down the middle of the road.
S(9, (t, d) => { room(); miloSits('shock'); passes(t, WXC - 7.5); milo.neck.rotation.y = lerp(-0.3, 0.1, t / d); inWin(t, d); });
S(9, (t, d) => { street(); const x = passes(t + 1.2, WXC - 7.5); cam([x + 1.6, 3.4, -15.5, x + 0.6, 3.5, -28, 46]); }, 'down');
// 10 A long coat. A big hat. And on one shoulder, a ladder.
S(10, (t, d) => { street(); const x = passes(t + 4, WXC - 7.5); cam([x - 4.6, 3.4, -21.4, x, 2.9, -28, 34]); });
S(10, (t, d) => { street(); const x = passes(t + 4.8, WXC - 7.5); cam([x - 3.2, 5.9, -22.2, x + 0.1, 5.6, -28, 34]); }, 'A', 1);
S(10, (t, d) => { street(); const x = passes(t + 5.8, WXC - 7.5); cam([x - 7.5, 5.4, -25.4, x + 2.4, 4.5, -27.2, 42]); }, 'And');
// 11 He didn't look left. He didn't look right. He just walked. And then he was gone.
S(11, (t, d) => { street(); const x = passes(t + 8, WXC - 7.5); cam([x - 9, 2.2, -28.6, x + 4, 4.2, -28, 44]); });
S(11, (t, d) => { room(); miloSits('shock'); milo.neck.rotation.y = lerp(0.1, 0.6, sm(t / d)); outWin(t, d, [WXC + 0.3, 4.3, -13.0, WXC, 4.1, -6, 36], [WXC + 0.2, 4.2, -12.2, WXC, 4.1, -6, 36]); }, 'He', 2);
S(11, (t, d) => { street(); shadowHalf = 50; push([421, 4.2, -27, 480, 3.4, -28, 44], [423, 4.2, -27.4, 480, 3.4, -28, 44], t, d); }, 'And');
// 12 I told my mom.
const tellMom = (t, mf = 'shock') => { A(mom, 411.4, 0.4, -PI / 2 + 0.5, 0); face(mom, 'smile'); A(milo, 406.4, 0.4, PI / 2 - 0.5, 0); face(milo, mf); milo.aL.sh.rotation.set(-1.4, 0, -1.1); milo.air = Math.abs(sin(t * 9)) * 0.22; };
S(12, (t, d) => { room(); tellMom(t); push([409.2, 5.3, 13.4, 408.9, 4.1, 0.4, 58], [409.1, 5.2, 12.4, 408.9, 4.1, 0.4, 58], t, d); });
// 13 Milo. Close the curtains.
S(13, (t, d) => { room(); tellMom(0); face(mom, 'flat'); cu(mom, t, d, { dist: 7, yaw: 0.25 }); });
S(13, (t, d) => { const k = sm((t - 0.1) / 0.6); md('inday', -0.16 * k); SUN1.visible = true; curtains(k); push([WXC + 0.4, 6.4, 9, WXC, 6.6, -7.5, 50], [WXC + 0.3, 6.4, 8.2, WXC, 6.6, -7.5, 50], t, d); }, 'curtains');
// 14 I told Grandma.
const tellGran = (t) => { granKnits(t); A(milo, 395.4, 4.6, -1.2, 0); face(milo, 'shock'); milo.aL.sh.rotation.set(-1.4, 0, -1.0); };
S(14, (t, d) => { room(); tellGran(t); push([393.3, 5.4, 14.6, 392.3, 4.1, 3.6, 58], [393, 5.2, 13.8, 392.3, 4.1, 3.6, 58], t, d); });
// 15 We don't look, either, dear.
S(15, (t, d) => { room(); tellGran(t); cuGran(t, d, { dist: 6.8, yaw: 0.4 }); });
// 16 So I told Zara and Dash. The next day at four, all three of us were at the window.
S(16, (t, d) => { md('hall'); A(milo, HX, Z0 - 9.6, 0, 0); face(milo, 'shock'); milo.body.rotation.x = 0.1; A(zara, HX - 2.8, Z0 - 6, 2.6, 0); A(dash, HX + 2.8, Z0 - 6, -2.6, 0); face(zara, 'shock'); face(dash, 'shock'); for (const c of [zara, dash]) c.neck.rotation.x = 0.1; push([HX + 0.5, 7.6, Z0 + 4.4, HX, 4.3, Z0 - 8.4, 56], [HX + 0.4, 7.2, Z0 + 3.4, HX, 4.3, Z0 - 8.4, 56], t, d); });
S(16, (t, d) => { room(); trio(); push([WXC + 0.4, 8.4, 4, WXC, 12.4, -7.8, 32], [WXC + 0.3, 8.6, 3, WXC, 12.4, -7.8, 31], t, d, eo); }, 'The');
S(16, (t, d) => { room(); trio(); push([WXC + 0.6, 6.6, 11.5, WXC, 4.4, -8, 60], [WXC + 0.5, 6.4, 10, WXC, 4.4, -8, 60], t, d); }, 'all');
// 17 The sun flickered. And there he was.
const trioOut = (t, d) => outWin(t, d, [WXC + 0.5, 5.7, -25, WXC, 4.9, -6, 54], [WXC + 0.4, 5.6, -23.8, WXC, 4.9, -6, 54]);
S(17, (t, d) => { const f = flick(t, 0.2); room(f); trio(f ? 'shock' : 'smile', f ? 'shock' : 'smile', f ? 'shock' : 'smile'); trioOut(t, d); });
S(17, (t, d) => { street(); const x = passes(t + 1.4, WXC - 7.5); cam([x + 1.6, 3.4, -15.5, x + 0.6, 3.5, -28, 46]); }, 'And');
// 18 Wolf!
const trioSees = (t) => { trio('shock', 'flat', 'shock'); };
S(18, (t, d) => { room(); trioSees(t); dash.aR.sh.rotation.set(-1.78, 0, 0.05); dash.air = Math.abs(sin(t * 12)) * 0.2; cu(dash, t, d, { dist: 7.2, yaw: 0.1, up: 0.4 }); sunFrom(14, 46, -44); });
// 19 Wolves don't carry ladders, Dash.
S(19, (t, d) => { room(); trioSees(t); zara.neck.rotation.y = -0.22; cu(zara, t, d, { dist: 7, yaw: -0.1, up: 0.4 }); sunFrom(14, 46, -44); });
// 20 That's what makes him dangerous.
S(20, (t, d) => { room(); trioSees(t); face(dash, 'smile'); dash.neck.rotation.y = 0.3; dash.neck.rotation.z = -0.08; cu(dash, t, d, { dist: 6.6, yaw: 0.1, up: 0.4 }); sunFrom(14, 46, -44); });
// 21 Where does a man go with a ladder, in a town where nobody goes outside? I had to know.
S(21, (t, d) => { street(); const x = passes(t + 6, WXC - 7.5); cam([x - 13, 2.4, -28.8, x + 6, 4.6, -28, 40]); });
S(21, (t, d) => { md('day'); shadowHalf = 70; push([40, 34, 40, 34, 0, -8, 50], [36, 30, 36, 32, 0, -8, 50], t, d); }, 'in');
S(21, (t, d) => { room(); atWin(milo, WXC, 'flat'); milo.neck.rotation.x = -0.06; outWin(t, d, [WXC + 0.3, 5.1, -13.4, WXC, 4.8, -6, 36], [WXC + 0.2, 5, -11.6, WXC, 4.8, -6, 36]); }, 'I');
// 22 So on Thursday, I did something nobody here had ever done. I opened the front door.
S(22, (t, d) => { room(); curtains(1); const z = lerp(-1.6, -4.6, sm(t / (d - 0.3))); A(milo, 391.5, z, PI, 0); if (t < d - 0.3) walkP(milo, t, 4.6, 0.3); face(milo, 'flat'); push([396, 6.6, 4.6, 391.3, 4.4, -8, 46], [395.6, 6.4, 3.6, 391.3, 4.4, -8, 46], t, d); });
S(22, (t, d) => { const k = sm((t - 0.25) / 1.1); md('inday', 0.2 * pulse(t, 0.25, 1.4)); SUN1.visible = true; curtains(1); inDoor.rotation.y = 1.25 * k; A(milo, 391.5, -4.6, PI, 0); face(milo, 'shock'); milo.aL.sh.rotation.set(-1.35 * (1 - k), 0, -0.05); push([395.8, 6.4, 4, 391.2, 4.3, -12, 46], [395.2, 6.2, 2.6, 391.2, 4.3, -12, 46], t, d); }, 'I', 1);
// 23 The air smelled like nothing. The grass didn't bend. It was the quietest place I had ever been.
S(23, (t, d) => { md('day'); A(milo, -24, -17.4, 0, PORCH); face(milo, 'shock'); milo.neck.rotation.y = sin(t * 1.6) * 0.45; push([-21.8, 6.4, -6.6, -24, 5.6, -17.4, 44], [-22.4, 6.2, -8.6, -24, 5.6, -17.4, 44], t, d); });
S(23, (t, d) => { md('day'); A(milo, -14.6, -14.4, 0.6, 0); face(milo, 'shock'); milo.neck.rotation.x = 0.4; push([-11.6, 3.6, -12, -14.6, 0.2, -14.4, 52], [-11.9, 3.3, -12.1, -14.6, 0.2, -14.4, 52], t, d); }, 'The', 1);
S(23, (t, d) => { md('day'); shadowHalf = 70; A(milo, -14, -1, PI / 2, ROAD); face(milo, 'shock'); milo.neck.rotation.y = sin(t * 1.2) * 0.5; push([-12, 22, 30, -14, 1, -3, 50], [-11, 30, 38, -14, 1, -3, 50], t, d); }, 'It');
// 24 I followed him. Past the bakery. Past the school. All the way to the end of the road.
S(24, (t, d) => { md('day'); shadowHalf = 40; const x = onRoad(t, -24); sneak(x - 11, t, 1.6); cam([x - 17.5, 7.2, 3.6, x + 1, 3.0, -0.4, 46]); });
S(24, (t, d) => { md('day'); shadowHalf = 40; const x = onRoad(t, 5); sneak(x - 12, t); cam([x - 0.6, 4.4, 17.5, x - 1, 5.2, -10, 52]); }, 'Past', 0);
S(24, (t, d) => { md('day'); shadowHalf = 40; const x = onRoad(t, 82); sneak(x - 12, t); cam([x - 0.6, 4.4, 17.5, x - 1, 5.6, -10, 52]); }, 'Past', 1);
S(24, (t, d) => { md('day'); shadowHalf = 70; const x = onRoad(t, 150); sneak(x - 13, t, -1.9); cam([x - 22, 6.2, 1.6, SKYX, 7, 1.2, 38]); }, 'All');
const WALL0 = shots.length - 1;                                             // from this shot on, the end of the road is in the picture
// 25 And that's where the road stopped. And so did the sky.
const atWall = (t, wx = 184.3) => { stranger(wx, LZ, ROAD, null, PI / 2, true); };
const stops = (look = 0) => { A(milo, 169, -2.4, PI / 2, ROAD); face(milo, 'shock'); milo.neck.rotation.x = -look; };
S(25, (t, d) => { md('day'); shadowHalf = 50; atWall(t); stops(); push([158.5, 5.2, -2.2, SKYX, 6.5, 1.6, 44], [161, 5.2, -2.2, SKYX, 6.5, 1.6, 44], t, d); });
S(25, (t, d) => { md('day'); shadowHalf = 50; atWall(t); stops(0.45 * sm(t / d)); push([164.5, 3, 3.4, SKYX, 9, 1.6, 58], [164.5, 3, 3.4, SKYX, 34, 1.6, 58], t, d); }, 'And', 1);
// 26 It was a wall. Painted blue. I put my hand on a cloud. It was wood.
const touch = (t, k = 1, f = 'shock') => { A(milo, 187.76, 9.6, PI / 2, 0.3); face(milo, f); milo.aL.sh.rotation.set(-1.66 * k, 0, -0.04); milo.aL.el.rotation.set(-0.05, 0, 0); };
S(26, (t, d) => { md('day'); const x = lerp(183, 187.76, sm(t / (d - 0.1))); A(milo, x, 9.6, PI / 2, 0.3); if (t < d - 0.1) walkP(milo, t, 4.5, 0.3); face(milo, 'shock'); push([179, 4.8, 24, 186.4, 5, 9.6, 44], [180, 4.8, 22.5, 186.8, 5, 9.6, 44], t, d); });
S(26, (t, d) => { md('day'); shadowHalf = 40; touch(t, 0); push([169, 5, 6.6, SKYX, 6.4, 7, 50], [173.5, 5, 7.2, SKYX, 6.2, 7.6, 50], t, d); }, 'Painted');
const cloudCam = (t, d, a = 17.6, b = 17) => { push([184.3, 5.5, a, 189.7, 4.3, 10.9, 42], [184.6, 5.4, b, 189.7, 4.3, 10.9, 42], t, d); };
S(26, (t, d) => { md('day'); touch(t, ramp(t, 0.2, 0.45)); cloudCam(t, d); }, 'I');
S(26, (t, d) => { md('day'); touch(t, 1 - 0.14 * pulse(t, 0.05, 0.18) - 0.14 * pulse(t, 0.3, 0.18)); cloudCam(t, d, 16.6, 16); }, 'It', 1);
// 27 My whole life, I had been looking at a painting.
S(27, (t, d) => { md('day'); shadowHalf = 60; touch(t, 0, 'sad'); milo.neck.rotation.x = -0.35; atWall(t); push([178, 4.6, 16, SKYX, 9, 5, 52], [158, 12, 30, SKYX, 20, 2, 56], t, d); });
// 28 The man leaned his ladder against the sky. He climbed to the top. And he unscrewed the sun.
const watch = (f = 'shock', look = 0.4) => { A(milo, 177.6, -1.4, PI / 2 + 0.2, ROAD); face(milo, f); milo.neck.rotation.x = -look; };
const CLY = 4.9;                                                              // height of his feet at the top of the ladder
function climbs(t, y = CLY, up = 1) { LAD2.visible = true; Fl(walker, ladX(y) - 0.95, y + 2.5, LZ, 0, PI / 2, 0); disguise(true, false); face(walker, 'flat'); armsUpP(walker, up, 0); for (const [l, s] of [[walker.aR, 1], [walker.aL, -1]]) l.sh.rotation.z = s * 0.4 * up; walker.neck.rotation.x = -0.3 * up; walker.lR.sh.rotation.x = -0.25; walker.lR.el.rotation.x = 0.5; }
S(28, (t, d) => { md('day'); shadowHalf = 40; watch(); LAD2.visible = true; stranger(186.4, LZ, ROAD, null, PI / 2, false); walker.aR.sh.rotation.set(-1.2, 0, 0.5); walker.aL.sh.rotation.set(-1.2, 0, -0.5); push([174.5, 4.6, LZ + 10.5, 186.6, 6.2, LZ, 50], [175.5, 4.4, LZ + 9.5, 186.6, 6.6, LZ, 50], t, d); });
S(28, (t, d) => { md('day'); shadowHalf = 40; watch(); climbs(t, lerp(2.2, CLY, sm(t / (d - 0.2))), ramp(t, d - 0.6, 0.5)); push([176.5, 2.6, LZ + 8.5, 187.4, 8.6, LZ, 52], [177, 2.4, LZ + 8, 187.4, 9.6, LZ, 52], t, d); }, 'He');
S(28, (t, d) => { const k = sm((t - (d - 0.75)) / 0.5); md('day', -0.5 * k); watch(); climbs(t); BULB.rotation.y = -t * 3.2; BULB.position.y = BULBP.y - 0.5 * sm(t / d); BULBM.emissiveIntensity = 2.2 * (1 - k); SUNM.opacity = 1 - k; push([181.2, 11.4, LZ + 5.8, 187.4, 12.6, LZ, 38], [181.8, 11.6, LZ + 5.2, 187.4, 12.8, LZ, 36], t, d); }, 'And');
// 29 Everything went dark. Then, click. A new one.
const dead = () => { BULBM.emissiveIntensity = 0; BULBM.color.set('#5b6478'); SUN2.visible = false; };
S(29, (t, d) => { md('dark'); shadowHalf = 60; dead(); A(milo, 177.6, -1.4, PI / 2 + 0.5, ROAD); face(milo, 'shock'); milo.neck.rotation.y = sin(t * 2.4) * 0.3; push([185.4, 4.9, 3.4, 150, 6.4, -9, 54], [185, 4.9, 3, 150, 6.4, -9, 54], t, d); });
S(29, (t, d) => { const k = ramp(t, 0.02, 0.5); md('day', 0.9 * (1 - k)); watch('shock', 0.45); climbs(t); push([176.5, 2.6, LZ + 8.5, 187.4, 9.4, LZ, 52], [177.2, 2.5, LZ + 7.8, 187.4, 9.6, LZ, 52], t, d); }, 'click');
// 30 He climbed down, and he took off his hat. There was another hat under it. It was Mister Pell.
const PX = 183.2, MX2 = 177.2;
const meet = (f = 'shock') => { LAD2.visible = true; A(milo, MX2, LZ - 0.4, PI / 2, ROAD); face(milo, f); };
const cuPell = (t, d, o = {}) => cu(walker, t, d, { dist: 7.4, yaw: 0.45, ty: 0.25, ...o });
S(30, (t, d) => { md('day'); meet(); stranger(PX, LZ, ROAD, null, -PI / 2, false); push([174.2, 5.3, LZ - 3.6, PX, 4.8, LZ, 46], [174.8, 5.2, LZ - 3.2, PX, 4.8, LZ, 46], t, d); });
S(30, (t, d) => { md('day'); meet(); stranger(PX, LZ, ROAD, null, -PI / 2, false); const k = ramp(t, 0.05, 0.35); walker.aR.sh.rotation.set(-2.5 * k, 0, 0.5 * k); walker.aR.el.rotation.x = -0.5 * k; cuPell(t, d, { dist: 8.6, fov: 40, ty: 0.3, push: 0.3 }); }, 'took');
S(30, (t, d) => { md('day'); meet(); pell(PX, LZ, -PI / 2, 'smile'); const h = headP(walker); push([h.x - 6.2, h.y + 1.3, h.z + 2.6, h.x, h.y + 0.75, h.z, 36], [h.x - 5, h.y + 1.2, h.z + 2.1, h.x, h.y + 0.75, h.z, 36], t, d, eo); }, 'There');
S(30, (t, d) => { md('day'); meet(); pell(PX, LZ, -PI / 2, 'happy'); cuPell(t, d, { dist: 7 }); }, 'It');
// 31 Bulb was going. Somebody's got to change it.
S(31, (t, d) => { md('day'); meet(); pell(PX, LZ, -PI / 2, 'smile'); walker.aL.sh.rotation.set(-2.75, 0, -0.25); cuPell(t, d, { dist: 8.4, fov: 40, ty: 0.5 }); });
// 32 We're... inside?
S(32, (t, d) => { md('day'); meet('shock'); pell(PX, LZ, -PI / 2, 'smile'); cu(milo, t, d, { dist: 6.2, yaw: 0.5 }); sunFrom(26, 50, -20); });
// 33 Course we're inside. Whole town is. Nobody goes outside.
S(33, (t, d) => { md('day'); meet('shock'); pell(PX, LZ, -PI / 2, 'smile'); cuPell(t, d); });
S(33, (t, d) => { md('day'); shadowHalf = 40; meet('shock'); pell(PX, LZ, -PI / 2, 'happy'); walker.aL.sh.rotation.set(0, 0, -1.5 * ramp(t, 0, 0.3)); push([173, 5.4, LZ + 12, 181, 6.6, LZ - 0.4, 56], [172, 6, LZ + 13.5, 181, 7.4, LZ - 0.4, 58], t, d); }, 'Whole');
S(33, (t, d) => { md('day'); meet('shock'); pell(PX, LZ, -PI / 2, 'smile'); walker.neck.rotation.z = 0.1; cuPell(t, d, { dist: 6.6 }); }, 'Nobody');
// 34 Then he pointed. In the corner of the sky, there was a little door. It said, outside.
S(34, (t, d) => { md('day'); shadowHalf = 40; meet('shock'); pell(PX, LZ, -PI / 2, 'smile'); walker.aL.sh.rotation.set(0, 0, -1.5 * ramp(t, 0.05, 0.3)); milo.neck.rotation.y = 0.9 * ramp(t, 0.5, 0.4); push([172.6, 5.2, LZ + 8.5, 181, 4.6, LZ - 0.6, 56], [173.2, 5.2, LZ + 8, 181, 4.6, LZ - 0.6, 56], t, d); });
S(34, (t, d) => { md('day'); push([176, 5, -6.5, SKYX, 4.6, ODZ, 46], [179.5, 4.8, -9, SKYX, 4.6, ODZ, 44], t, d); }, 'In');
S(34, (t, d) => { md('day'); push([178, 7.2, ODZ + 1.2, SKYX, 7.9, ODZ, 34], [180, 7.4, ODZ + 1, SKYX, 7.95, ODZ, 34], t, d, eo); }, 'It');
// 35 Never opened it. Rules are rules.
const DPX = 180.8, DPZ = -18.8, HMX = 187.38, HMZ = -15.3;
const pellAtDoor = (f = 'flat') => { pell(DPX, DPZ, PI / 2 - 0.25, f); walker.root.position.y = 0; walker.o.baseY = 0; };
const handle = (t, k = 1, f = 'flat') => { A(milo, HMX, HMZ, PI / 2, 0); face(milo, f); milo.aL.sh.rotation.set(-1.13 * k, 0, -0.03); milo.aL.el.rotation.set(-0.05, 0, 0); };
S(35, (t, d) => { md('day'); pellAtDoor(); spread(walker, 0.4 + 0.25 * ramp(t, 0.9, 0.3)); walker.aR.sh.rotation.z = 0.3; handle(t, 0); cu(walker, t, d, { dist: 6.4, yaw: 0.5, ty: 0.25 }); sunFrom(30, 50, -10); });
// 36 I put my hand on the handle. It was cold. I had never felt cold before.
S(36, (t, d) => { md('day'); pellAtDoor(); handle(t, ramp(t, 0.25, 0.5)); push([181.6, 5.2, -8.2, 188.6, 3.7, -14.6, 44], [182.4, 5, -8.8, 188.6, 3.6, -14.6, 44], t, d); });
S(36, (t, d) => { md('day'); pellAtDoor(); handle(t, 1, 'shock'); push([186.6, 1.5, -10.4, 189.3, 2.5, -14.2, 40], [186.9, 1.4, -10.9, 189.3, 2.6, -14.2, 40], t, d); }, 'It');
S(36, (t, d) => { md('day'); pellAtDoor(); handle(t, 1, 'shock'); milo.neck.rotation.y = -1.15 * ramp(t, 0, 0.3); milo.body.rotation.z = sin(t * 38) * 0.012; const h = headP(milo); push([189.4, h.y + 0.1, h.z + 6, h.x, h.y, h.z, 38], [189.4, h.y + 0.1, h.z + 5.4, h.x, h.y, h.z, 38], t, d); sunFrom(30, 50, 26); }, 'I', 1);
// 37 And then, from the other side, somebody knocked.
const KN = [0.0, 0.42, 0.84];
const knock = (t, t0) => KN.reduce((a, k) => a + pulse(t, t0 + k, 0.16), 0);
S(37, (t, d, wt) => { md('day'); const t0 = wt('somebody') + 0.25, k = knock(t, t0), back = ramp(t, t0 + 0.05, 0.3); pellAtDoor(back > 0.1 ? 'shock' : 'flat'); ODOOR.position.x = ODX - 0.07 * k; handle(t, 1 - back, back > 0.1 ? 'shock' : 'flat'); if (back > 0) { milo.root.position.x = HMX - 2.8 * back; milo.air = 0.5 * pulse(t, t0 + 0.05, 0.3); }
  push([181.2, 7, -7.6, 189.6, 3.3, -15.4, 44], [182.2, 6.6, -8.2, 189.6, 3.3, -15.4, 44], t, d); });
// 38 Huh. That's new.
S(38, (t, d) => { md('day'); pellAtDoor('flat'); walker.root.rotation.y = PI / 2; walker.root.position.z = -17.3; A(milo, 182.6, -14.2, PI / 2, 0); face(milo, 'shock'); const k = knock(t, d - 1.15); ODOOR.position.x = ODX - 0.07 * k;
  push([189.3, 4.6, -15.75, 182, 4.4, -15.75, 64], [189.3, 4.6, -15.75, 182, 4.4, -15.75, 62], t, d); sunFrom(30, 50, 4); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([32]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room, the street outside its window, the hallway) must never show up on the horizon of the old town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  skyWall(k >= WALL0);
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull();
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
