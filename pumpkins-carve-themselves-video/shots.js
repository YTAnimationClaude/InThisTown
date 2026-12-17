// ====================== THE PUMPKINS CARVE THEIR OWN FACES: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
// word time inside the current shot: tw(line, word, nth) - shot start
let SH0 = 0; const tw = (i, w, n = 0) => WT(i, w, n) - SH0;

// ---------- the town: three porches (the mailman's, Grandma's, ours) ----------
const PORCH = 1.2, PZ = -17.6, PY = PORCH + 0.98;
const HX = { mail: -74, gran: -50, ours: -24 };
const PTX = { mail: HX.mail + 2.4, gran: HX.gran + 2.4, ours: HX.ours + 3.3 };
function porches(kinds, glow) { const xs = [PTX.mail, PTX.gran, PTX.ours]; PT.forEach((p, i) => { put(p.g, xs[i], PY, PZ); p.set(kinds[i], null, glow); }); }
function townNight() { md('night'); porches(['stache', 'granny', 'plain'], 2.4); }
function townMorning(ours = 'mochi') { md('morning'); porches(['stache', 'granny', ours], 0); }
const streetGlow = (g) => PUMPKINS.forEach(p => { if (p.g.userData.town) p.set(p === PUMPKINS.find(q => q.g.userData.town) ? 'classic' : 'stache', null, g); });

// ---------- Milo's living room at night, the pumpkin on the shelf outside the window ----------
function room(mood = 'nightin') { md(mood); POUFS.forEach(p => p.visible = true); BAGS.visible = true; streetGlow(mood === 'nightin' ? 2.2 : 0); }
function pw(kind = 'plain', ks = null, glow = 2.3, fade = 0) { PW.g.visible = true; PW.set(kind, ks, glow, fade); const n = (FACES[kind] || []).length, amt = n ? (ks ? ks.reduce((a, b) => a + smooth(b), 0) / n : 1) * (1 - fade) : 0;
  PLIGHT.position.set(WXC, 4.4, -9.2); PLIGHT.intensity = glow * amt * 9; }
const SKIRT = zara.body.children.find(m => { if (!m.geometry) return false; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; return Math.abs(bb.max.x - bb.min.x - 2.06) < 0.01 && Math.abs(bb.max.y - bb.min.y - 0.4) < 0.01; });
const sitAt = (c, x, f = 'smile') => { A(c, x, MZ, PI, 0); sitP(c, 1.5); face(c, f); if (c === zara) SKIRT.scale.z = 0.7; ground(c); return c; };
function kids(mf = 'smile', zf = 'smile') { sitAt(milo, MX, mf); sitAt(zara, ZX, zf); }
function granKnits(t) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.9 + sin(t * 10) * 0.1; gran.aL.el.rotation.x = -0.9 - sin(t * 10) * 0.1; face(gran, 'smile'); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
// cameras in the room
const behind = (t, d, a = [WXC + 0.4, 7.2, 5.2, WXC, 4.6, -10.4, 44], b = [WXC + 0.3, 7.0, 4.0, WXC, 4.6, -10.4, 44]) => push(a, b, t, d);           // behind the kids, out of the window
const pumpCU = (t, d, z0 = 0.6, z1 = -0.6, fov = 26) => push([WXC + 0.15, 5.0, z0, WXC, 4.35, -10.4, fov], [WXC + 0.1, 4.95, z1, WXC, 4.35, -10.4, fov], t, d);   // between their heads
const pumpECU = (t, d, z0 = -5.2, z1 = -5.9, ty = 4.3, fov = 34) => push([WXC + 0.1, 4.5, z0, WXC, ty, -10.4, fov], [WXC + 0.08, 4.5, z1, WXC, ty, -10.4, fov], t, d);
function kidCU(c, t, d, side = 1, o = {}) { const h = headP(c), s = Math.sign(h.x - WXC), z0 = o.z ?? -12.8; push([h.x + s * 1.0, h.y + 0.45, z0, h.x, h.y + 0.15, h.z, o.fov ?? 32], [h.x + s * 0.9, h.y + 0.42, z0 + 0.7, h.x, h.y + 0.15, h.z, o.fov ?? 32], t, d); }
const outWin = (t, d, a = [WXC + 1.2, 5.6, -19, WXC, 4.9, -8, 40], b = [WXC + 1.0, 5.5, -17.6, WXC, 4.9, -8, 40]) => push(a, b, t, d);   // from the street, back at the window
const sideWin = (t, d, a = [WXC + 6.8, 5.2, -13.6, WXC + 0.6, 4.6, -9.6, 40], b = [WXC + 6.2, 5.1, -13.1, WXC + 0.6, 4.6, -9.6, 40]) => push(a, b, t, d);
const clockCU = (t, d, h, m = 0) => { clock(h, m); push([WXC + 0.2, 10.2, -2.4, WXC, 12.3, -7.85, 30], [WXC + 0.15, 10.4, -3.2, WXC, 12.3, -7.85, 30], t, d); };
const shiver = (t, t0, d = 0.9) => { const k = (t - t0) / d; if (k > 0 && k < 1) { PW.g.rotation.z = sin(k * 60) * 0.05 * (1 - k); PW.g.rotation.x = sin(k * 47) * 0.03 * (1 - k); } };
// a face carved feature by feature: ts = times (in the shot) at which each group starts, dur = how long each takes
const carveK = (t, ts, dur = 0.45) => ts.map(t0 => clamp((t - t0) / dur));

// 0 In this town, the pumpkins carve their own faces on Halloween night.
S(0, (t, d) => { townNight(); push([-60, 9.5, 14, -56, 3.2, -18, 46], [-58, 8.6, 9, -56, 3.2, -18, 46], t, d); });
S(0, (t, d) => { townNight(); PT[0].set('stache', carveK(t, [0.1, 0.5, 0.9], 0.45), 2.4); PLIGHT.position.set(PTX.mail, PY, PZ + 2.6); PLIGHT.intensity = 1.6 * clamp(t / 0.6); push([PTX.mail - 0.6, 3.2, PZ + 7.4, PTX.mail, PY, PZ, 30], [PTX.mail - 0.5, 3.0, PZ + 6.6, PTX.mail, PY, PZ, 30], t, d, eo); }, 'faces');
// 1 Nobody owns a carving knife. You put a plain pumpkin on the porch, you go to bed, and in the morning, it's done.
const oursAt = () => { put(PT[2].g, PTX.ours, PY, PZ); };
S(1, (t, d) => { md('duskt'); oursAt(); PT[2].set('plain'); A(milo, HX.ours - 2.6, -18.0, 0.35, PORCH); face(milo, 'smile'); A(mochi, HX.ours + 0.4, -17.7, 0.2, PORCH); face(mochi, 'smile'); push([HX.ours + 0.2, 5.8, -1.2, HX.ours + 0.2, 3.8, -17, 48], [HX.ours + 0.1, 5.6, -2.6, HX.ours + 0.2, 3.8, -17, 48], t, d); });
S(1, (t, d) => { md('duskt'); oursAt(); PT[2].set('plain'); A(mochi, HX.ours + 0.2, -17.7, 0.6, PORCH); face(mochi, 'happy'); mochi.aL.sh.rotation.set(0, 0, -2.5 + sin(t * 9) * 0.25); mochi.aL.el.rotation.set(0, 0, 0);
  push([PTX.ours - 1.7, 4.4, PZ + 11, PTX.ours - 1.7, 3.6, PZ, 46], [PTX.ours - 1.6, 4.3, PZ + 10, PTX.ours - 1.7, 3.6, PZ, 46], t, d); }, 'plain');
S(1, (t, d) => { md('night'); oursAt(); PT[2].set('plain'); const k = ramp(t, 0.12, 0.2); WIN.emissiveIntensity = lerp(1.6, 0.06, k); WIN.color.lerp(new THREE.Color('#1e2536'), k); WIN.emissive.lerp(new THREE.Color('#1e2536'), k); LAMP.emissiveIntensity = lerp(2.2, 0.1, ramp(t, 0.4, 0.2)); push([HX.ours + 2, 7.5, 8, HX.ours, 5.4, -20, 46], [HX.ours + 1.8, 7.3, 6.5, HX.ours, 5.4, -20, 46], t, d); }, 'bed');
S(1, (t, d) => { townMorning('granny'); push([PTX.gran - 0.4, 3.0, PZ + 5.8, PTX.gran, PY, PZ, 30], [PTX.gran - 0.3, 2.9, PZ + 5.0, PTX.gran, PY, PZ, 30], t, d, eo); }, 'morning');
// 2 And it always carves somebody who lives in the house.
S(2, (t, d) => { townMorning(); push([-50, 15, 12, -48, 2, -18, 50], [-46, 14, 11, -44, 2, -18, 50], t, d); });
// 3 The mailman's pumpkin has his mustache. Grandma's has her glasses.
S(3, (t, d) => { townMorning(); A(mail, HX.mail - 0.6, -17.3, 0.25, PORCH); face(mail, 'smile'); mail.aR.sh.rotation.set(-0.3, 0, 1.0); mail.aR.el.rotation.set(-0.6, 0, 0); push([HX.mail + 0.9, 4.6, -5.2, HX.mail + 0.9, 3.6, -17.4, 46], [HX.mail + 0.9, 4.4, -6.4, HX.mail + 0.9, 3.6, -17.4, 46], t, d); });
S(3, (t, d) => { townMorning(); A(mail, HX.mail - 0.6, -17.3, 0.25, PORCH); face(mail, 'smile'); push([PTX.mail - 0.2, 3.0, PZ + 5.2, PTX.mail, PY + 0.1, PZ, 30], [PTX.mail - 0.15, 2.9, PZ + 4.6, PTX.mail, PY + 0.1, PZ, 30], t, d, eo); }, 'mustache');
S(3, (t, d) => { townMorning(); A(gran, HX.gran - 0.6, -17.3, 0.2, PORCH); face(gran, 'smile'); gran.neck.rotation.y = 0.25; push([HX.gran + 0.9, 4.6, -5.2, HX.gran + 0.9, 3.6, -17.4, 46], [HX.gran + 0.9, 4.4, -6.4, HX.gran + 0.9, 3.6, -17.4, 46], t, d); }, "Grandma's");
// 4 Last year, ours was Mochi. Mostly teeth.
S(4, (t, d) => { townMorning(); A(mochi, HX.ours + 0.4, -17.2, 0.25, PORCH); face(mochi, 'happy'); push([HX.ours + 1.9, 4.6, -5.4, HX.ours + 1.9, 3.7, -17.4, 46], [HX.ours + 1.9, 4.5, -6.6, HX.ours + 1.9, 3.7, -17.4, 46], t, d); });
S(4, (t, d) => { townMorning(); A(mochi, HX.ours + 0.4, -17.2, 0.25, PORCH); face(mochi, 'happy'); push([PTX.ours, 2.6, PZ + 3.8, PTX.ours, PY - 0.2, PZ, 34], [PTX.ours, 2.5, PZ + 3.3, PTX.ours, PY - 0.2, PZ, 34], t, d, eo); }, 'Mostly');
// 5 It got my good side!
S(5, (t, d) => { townMorning(); A(mochi, HX.ours + 0.4, -17.2, 0.25, PORCH); face(mochi, 'happy'); mochi.neck.rotation.y = -0.45 * ramp(t, 0.2, 0.3); mochi.aR.sh.rotation.set(0, 0, 0.5); cu(mochi, t, d, { dist: 6.6, yaw: 0.35, ty: 0.1, push: 0.4 }); });
// 6 But nobody has ever seen a pumpkin carve. Grown-ups say it's rude to watch.
const momCurtain = (t, k) => { A(mom, WXC + 4.4, -4.8, PI - 0.3, 0); face(mom, 'flat'); mom.aR.sh.rotation.set(-1.45, 0, 0.15); mom.aR.el.rotation.set(-0.1, 0, 0); curtains(k); };
S(6, (t, d) => { md('night'); porches(['plain', 'plain', 'plain'], 0); WIN.emissiveIntensity = 0.06; WIN.color.set('#1e2536'); WIN.emissive.set('#1e2536'); LAMP.emissiveIntensity = 0.1; push([-36, 12, 10, -50, 3, -18, 46], [-38, 11, 8, -50, 3, -18, 46], t, d); });
S(6, (t, d) => { room(); POUFS.forEach(p => p.visible = false); BAGS.visible = false; momCurtain(t, sm((t - 0.2) / 1.1)); push([WXC + 0.6, 6.8, 8.5, WXC + 3.6, 5.2, -7.5, 50], [WXC + 0.8, 6.7, 7.5, WXC + 3.6, 5.2, -7.5, 50], t, d); }, 'Grown-ups');
// 7 Not even Grandma knows how it works, and she's seen seventy Halloweens.
S(7, (t, d) => { md('nightin'); granKnits(t); cu(gran, t, d, { dist: 7.6, yaw: 0.3, push: 0.5 }); });
S(7, (t, d) => { md('nightin'); granKnits(t); face(gran, 'smile'); gran.neck.rotation.y = -0.3; push([393.6, 5.6, 12.2, 390.2, 4.0, 2.2, 46], [393.2, 5.4, 11.0, 390.2, 4.0, 2.2, 46], t, d); }, 'seventy');
// 8 Bed, Milo. Pumpkins need their privacy.
S(8, (t, d) => { md('nightin'); curtains(1); A(mom, 396.5, 0.5, 0.2, 0); face(mom, 'smile'); mom.aR.sh.rotation.set(-2.55, 0, 0.35); mom.aR.el.rotation.set(-0.1, 0, 0); cu(mom, t, d, { dist: 8.2, yaw: 0.2, ty: 0.3, push: 0.4 }); });
// 9 So this Halloween, Zara slept over, and we made a plan.
S(9, (t, d) => { room(); pw('plain', null, 0); kids('happy', 'happy'); push([WXC - 1, 9.5, 12, WXC, 2.6, -5, 48], [WXC - 0.8, 9.0, 10.5, WXC, 2.6, -5, 48], t, d); });
S(9, (t, d) => { room(); pw('plain', null, 0); kids('smile', 'happy'); zara.neck.rotation.y = -0.2; milo.neck.rotation.y = 0.2; push([WXC + 0.3, 8.2, -15.8, WXC, 4.2, MZ, 40], [WXC + 0.25, 8.1, -15.0, WXC, 4.2, MZ, 40], t, d); }, 'plan');
// 10 We stay in the living room. We take turns. And nobody blinks.
S(10, (t, d) => { room(); pw('plain', null, 0); kids('smile', 'flat'); zara.neck.rotation.y = -0.15; kidCU(zara, t, d, -1); });
S(10, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); kidCU(zara, t, d, 1, { sx: 2.6, fov: 36 }); }, 'nobody');
// 11 We put our pumpkin on the windowsill, outside, facing in. Plain. Round. Waiting.
S(11, (t, d) => { room(); pw('plain', null, 0); kids('smile', 'smile'); outWin(t, d, [WXC + 1.4, 8.0, -17.5, WXC, 4.4, -6, 40], [WXC + 1.2, 7.8, -16.4, WXC, 4.4, -6, 40]); });
S(11, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); pumpCU(t, d); }, 'Plain');
// 12 At ten o'clock, nothing.
S(12, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); clockCU(t, d, 10, 0); });
S(12, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); behind(t, d); }, 'nothing');
// 13 At eleven, Zara fell asleep with her eyes open. I didn't know you could do that.
const zaraSleeps = (t) => { zara.body.rotation.x = 0.08; zara.neck.rotation.x = 0.28; zara.neck.rotation.z = 0.12; face(zara, 'stare'); snore(zara, t); };
S(13, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); clockCU(t, d, 11, 0); });
S(13, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); zaraSleeps(t); kidCU(zara, t, d, -1, { sx: 2.8 }); }, 'Zara');
S(13, (t, d) => { room(); pw('plain', null, 0); kids('shock', 'flat'); zaraSleeps(t); milo.neck.rotation.y = -0.55; kidCU(milo, t, d, -1, { sx: 2.4 }); }, 'I');
// 14 So I watched alone. Just me, the pumpkin, and Zara's snoring.
S(14, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); zaraSleeps(t); kidCU(milo, t, d, -1, { sx: 2.2, fov: 36 }); });
S(14, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); zaraSleeps(t); pumpCU(t, d, 1.2, 0.2); }, 'pumpkin');
S(14, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); zaraSleeps(t); behind(t, d, [WXC - 3.2, 6.4, 3.4, WXC - 1.2, 4.2, -8, 44], [WXC - 3.0, 6.3, 2.6, WXC - 1.2, 4.2, -8, 44]); }, "Zara's");
// 15 And at midnight, the pumpkin shivered.
S(15, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); zaraSleeps(t); clockCU(t, d, 12, 0); });
S(15, (t, d) => { room(); pw('plain', null, 0); kids('flat', 'flat'); zaraSleeps(t); shiver(t, tw(15, 'shivered') - 0.05); pumpCU(t, d, 0.2, -0.3); }, 'pumpkin');
// 16 A little curl of orange peeled away from the front. All by itself.
S(16, (t, d) => { room(); kids('shock', 'shock'); const t0 = tw(16, 'peeled'); pw('mochi', [ramp(t, t0, 0.8) * 0.12, 0], 0.9);
  const k = clamp((t - t0) / 1.1); PEEL.visible = true; PEEL.position.set(WXC - 0.55, 4.75 - 1.2 * k * k + 0.3 * sin(k * PI), -9.25 + 0.45 * k); PEEL.rotation.set(k * 5, 0.4, k * 3); pumpECU(t, d, -3.6, -4.2, 4.3, 40); });
S(16, (t, d) => { room(); kids('shock', 'shock'); pw('mochi', [0.14, 0], 0.9); outWin(t, d, [WXC + 0.9, 5.1, -16.4, WXC, 4.8, -8, 34], [WXC + 0.8, 5.05, -15.6, WXC, 4.8, -8, 34]); }, 'All');
// 17 Two round eyes. A grin so wide it ran out of pumpkin.
S(17, (t, d) => { room(); kids('shock', 'shock'); pw('mochi', [0.14 + clamp((t - 0.1) / 0.9) * 0.86, 0]); pumpCU(t, d, 0.4, -0.6); });
S(17, (t, d) => { room(); kids('shock', 'shock'); pw('mochi', [1, clamp((t - 0.05) / 1.6)]); pumpECU(t, d, -4.6, -5.0, 4.0, 40); }, 'grin');
// 18 That's Mochi!
S(18, (t, d) => { room(); pw('mochi'); kids('shock', 'happy'); zara.aR.sh.rotation.set(-1.5, 0, 0.12); zara.aR.el.rotation.set(-0.1, 0, 0); zara.air = Math.abs(sin(t * 10)) * 0.12; kidCU(zara, t, d, -1, { sx: 3.2 }); });
// 19 Then the face smoothed itself over, like a pond, and started again.
S(19, (t, d) => { room(); kids('shock', 'shock'); const f = sm((t - tw(19, 'smoothed')) / (tw(19, 'pond') - tw(19, 'smoothed') + 0.3)); pw('mochi', null, 2.3, f); pumpCU(t, d, 0.8, -0.2); });
// 20 Kind eyes. A little worried line between them. Mom.
S(20, (t, d) => { room(); kids('shock', 'shock'); pw('mom', carveK(t, [0.05, tw(20, 'worried'), tw(20, 'Mom') - 0.25], 0.5)); pumpECU(t, d, -4.2, -4.8, 4.35, 40); });
S(20, (t, d) => { room(); kids('happy', 'happy'); pw('mom'); behind(t, d); }, 'Mom');
// 21 Then a crooked smile, and a nose that was a bit too big. Me.
S(21, (t, d) => { room(); kids('smile', 'smile'); const f = clamp((t - 0.05) / 0.4); const c0 = tw(21, 'crooked'); pw(t < 0.45 ? 'mom' : 'milo', t < 0.45 ? null : carveK(t, [c0, c0 + 0.6, tw(21, 'nose')], 0.5), 2.3, t < 0.45 ? f : 0); pumpCU(t, d, 0.2, -0.8); });
S(21, (t, d) => { room(); pw('milo'); kids('flat', 'smile'); kidCU(milo, t, d, -1, { sx: 2.6 }); }, 'Me');
// 22 Your nose isn't that big.
S(22, (t, d) => { room(); pw('milo'); kids('flat', 'smile'); zara.neck.rotation.y = -0.22; kidCU(zara, t, d, -1, { sx: 2.8 }); });
// 23 It was trying us on. One face at a time, like hats.
const tryOn = (t) => { const a = tw(23, 'One'), b = tw(23, 'face'), c = tw(23, 'like'); return t < a ? 'milo' : t < b ? 'mochi' : t < c ? 'mom' : 'milo'; };
S(23, (t, d) => { room(); kids('happy', 'happy'); pw(tryOn(t)); behind(t, d); });
S(23, (t, d) => { room(); kids('happy', 'happy'); pw(tryOn(t)); pumpECU(t, d, -4.0, -4.6, 4.35, 40); }, 'One');
// 24 I figured it was done.
S(24, (t, d) => { room(); clock(2, 40); kids('blink', 'flat'); milo.neck.rotation.x = 0.3; zaraSleeps(t); pw('milo'); behind(t, d, [WXC + 0.4, 9.2, 7.5, WXC, 6.6, -8, 48], [WXC + 0.3, 9.0, 6.4, WXC, 6.6, -8, 48]); });
// 25 Then, at three in the morning, it carved one more.
S(25, (t, d) => { room(); kids('blink', 'flat'); zaraSleeps(t); pw('milo'); clockCU(t, d, 3, 0); });
S(25, (t, d) => { room(); kids('shock', 'flat'); zaraSleeps(t); const f = clamp(t / 0.35); pw(t < 0.4 ? 'milo' : 'theo', t < 0.4 ? null : carveK(t, [tw(25, 'one') - 0.1, 99, 99, 99], 0.5), 2.3, t < 0.4 ? f : 0); pumpCU(t, d, 0.4, -0.4); }, 'carved');
// 26 Freckles, made of tiny holes. One eyebrow up. A grin with one tooth missing.
const theoK = (t) => carveK(t, [-9, tw(26, 'Freckles') + 0.05, tw(26, 'eyebrow'), tw(26, 'grin')], 0.5);
S(26, (t, d) => { room(); kids('shock', 'shock'); pw('theo', theoK(t)); pumpECU(t, d, -4.4, -4.9, 4.4, 40); });
S(26, (t, d) => { room(); kids('shock', 'shock'); pw('theo', theoK(t)); pumpECU(t, d, -3.2, -3.8, 4.0, 38); }, 'grin');
// 27 It wasn't Mochi. It wasn't Mom. It wasn't anybody in our house.
S(27, (t, d) => { room(); pw('theo'); kids('shock', 'shock'); kidCU(zara, t, d, -1, { sx: 2.6 }); });
S(27, (t, d) => { room(); pw('theo'); kids('shock', 'shock'); kidCU(milo, t, d, -1, { sx: 2.6 }); }, 'It', 1);
S(27, (t, d) => { room(); pw('theo'); kids('shock', 'shock'); behind(t, d, [WXC + 0.4, 7.8, 7.5, WXC, 4.8, -10.4, 40], [WXC + 0.3, 7.4, 5.5, WXC, 4.8, -10.4, 40]); }, 'anybody');
// 28 Milo. Who else lives at your house?
S(28, (t, d) => { room(); pw('theo'); kids('shock', 'shock'); zara.neck.rotation.y = -0.2; kidCU(zara, t, d, -1, { sx: 2.4, fov: 36 }); });
// 29 Nobody. I checked. Twice. Under every bed.
S(29, (t, d) => { room(); pw('theo'); kids('flat', 'shock'); milo.neck.rotation.y = sin(t * 7) * 0.3 * (1 - ramp(t, 0.7, 0.3)); kidCU(milo, t, d, -1, { sx: 2.4, fov: 36 }); });
S(29, (t, d) => { room(); pw('theo'); kids('flat', 'shock'); behind(t, d, [WXC + 5.5, 6.6, 3.8, WXC - 0.5, 3.8, -7, 46], [WXC + 5.2, 6.4, 3.0, WXC - 0.5, 3.8, -7, 46]); }, 'Under');
// 30 In the morning, Mom came downstairs, stopped, and looked at the pumpkin for a long time.
const asleep = (t) => { kids('blink', 'flat'); milo.neck.rotation.x = 0.35; milo.neck.rotation.z = -0.1; zaraSleeps(t); };
const MOMX = WXC + 7.2, MOMZ = -3.6, MOMRY = Math.atan2(WXC - (WXC + 7.2), -10.4 + 3.6);
const momWalks = (t, t1) => { const k = sm(t / t1); A(mom, lerp(414.5, MOMX, k), lerp(-2.5, MOMZ, k), lerp(-PI / 2 - 0.4, MOMRY, sm(t / t1 - 0.2)), 0); if (k < 1) walkP(mom, t, 5, 0.32); face(mom, 'smile'); };
S(30, (t, d) => { room('morningin'); asleep(t); pw('theo', null, 0); momWalks(t, tw(30, 'stopped') + 0.1); push([WXC + 0.5, 7.6, 12, WXC + 4.5, 4.0, -5, 52], [WXC + 0.7, 7.4, 11, WXC + 4.5, 4.0, -5, 52], t, d); });
S(30, (t, d) => { room('morningin'); asleep(t); pw('theo', null, 0); A(mom, MOMX, MOMZ, MOMRY, 0); face(mom, 'flat'); push([WXC + 11.2, 8.4, 4.5, WXC + 2, 4.6, -8, 44], [WXC + 10.9, 8.2, 3.8, WXC + 2, 4.6, -8, 44], t, d); }, 'looked');
S(30, (t, d) => { room('morningin'); asleep(t); pw('theo', null, 0); A(mom, MOMX, MOMZ, MOMRY, 0); face(mom, 'flat'); mom.neck.rotation.x = 0.12; cu(mom, t, d, { yaw: 0.8, dist: 8, push: 0.4, fov: 36 }); }, 'long');
// 31 Huh. Well. They're never wrong.
S(31, (t, d) => { room('morningin'); asleep(t); pw('theo', null, 0); A(mom, MOMX, MOMZ, MOMRY, 0); face(mom, t > tw(31, 'Well') ? 'smile' : 'flat'); mom.neck.rotation.z = 0.08 * ramp(t, tw(31, 'Well'), 0.4); mom.neck.rotation.y = 0.35 * ramp(t, tw(31, 'Well'), 0.4); cu(mom, t, d, { yaw: 0.9, dist: 7.4, push: 0.3, fov: 34 }); });
// 32 Then a moving van rumbled up the street and stopped across the road, at the house that had been empty my whole life.
const VX = WXC - 6.3, VZ = -31;                                                // where the van stops (its back end)
const vanIn = (t, t1) => { const k = eo(clamp(t / t1)); const x = lerp(VX - 70, VX, k); van(x, VZ, 0, -x * 1.0); return x; };
S(32, (t, d) => { room('morningin'); asleep(t); pw('theo', null, 0); vanIn(t, tw(32, 'stopped') + 0.3); push([WXC - 2.8, 6.8, 2.5, WXC + 2.5, 4.4, -40, 40], [WXC - 2.6, 6.7, 1.8, WXC + 2.5, 4.4, -40, 40], t, d); });
S(32, (t, d) => { md('morning'); van(VX, VZ); push([WXC - 22, 6, -21, WXC + 2, 6.5, -46, 46], [WXC - 20, 6.2, -22, WXC + 2, 6.5, -46, 46], t, d); }, 'across');
S(32, (t, d) => { md('morning'); van(VX, VZ); push([WXC + 17, 14, -22, WXC + 1, 6, -52, 50], [WXC + 16, 13.4, -23.5, WXC + 1, 6, -52, 50], t, d); }, 'empty');
// 33 The back rolled up. Boxes. A lamp. A bike.
const vanBack = (t, open = 1) => { van(VX, VZ, open); };
S(33, (t, d) => { md('morning'); vanBack(t, sm((t - 0.05) / 0.6)); push([VX - 14, 5.4, VZ + 6.5, VX + 3, 4.2, VZ, 44], [VX - 13, 5.3, VZ + 6, VX + 3, 4.2, VZ, 44], t, d); });
S(33, (t, d) => { md('morning'); vanBack(t); const k = sm(t / d); push([VX - 5.5, 5.4, VZ - 0.6, VX + 3.6, 3.0, VZ - 1.4, 40], [VX - 5.5, 5.3, VZ + 0.3, VX + 3.8, 3.2, VZ + 0.6, 40], t, d); }, 'Boxes');
S(33, (t, d) => { md('morning'); vanBack(t); push([VX - 3.6, 4.6, VZ - 1.6, VX + 4.6, 2.4, VZ + 1.2, 44], [VX - 3.0, 4.5, VZ - 1.4, VX + 4.6, 2.4, VZ + 1.2, 44], t, d); }, 'bike');
// 34 And a boy hopped out. Freckles. One eyebrow up. A grin with one tooth missing.
const ROADY = -0.14, TX0 = VX + 0.6, TX1 = VX - 2.4;
function theoHop(t, t0 = 0.15, dur = 0.7) { const k = clamp((t - t0) / dur), x = lerp(TX0, TX1, sm(k)), y = lerp(1.56, ROADY, sm(k)); A(theo, x, VZ + 0.2, -PI / 2, k < 1 ? y : ROADY); theo.air = k > 0 && k < 1 ? sin(k * PI) * 1.1 : 0;
  if (k > 0 && k < 1) { armsUpP(theo, 0.5 * sin(k * PI)); theo.lR.sh.rotation.x = theo.lL.sh.rotation.x = -0.4 * sin(k * PI); theo.lR.el.rotation.x = theo.lL.el.rotation.x = 0.7 * sin(k * PI); } face(theo, 'theo'); theo.root.visible = t >= t0 - 0.05; }
S(34, (t, d) => { md('morning'); vanBack(t); theoHop(t, 0.1); push([VX - 10.5, 4.6, VZ + 7.8, VX - 0.6, 3.8, VZ, 44], [VX - 10, 4.5, VZ + 7.2, VX - 0.6, 3.8, VZ, 44], t, d); });
const theoStands = (ry = -PI / 2) => { A(theo, TX1, VZ + 0.2, ry, ROADY); face(theo, 'theo'); };
S(34, (t, d) => { md('morning'); vanBack(t); theoStands(-PI / 2 - 0.3); cu(theo, t, d, { dist: 7.2, yaw: 0.1, push: 0.6 }); }, 'Freckles');
S(34, (t, d) => { md('morning'); vanBack(t); theoStands(-PI / 2 - 0.3); face(theo, 'theogrin'); cu(theo, t, d, { dist: 5.6, yaw: 0.05, push: 0.5, fov: 34 }); }, 'grin');
// 35 He looked at our window. Then he looked at me. And he waved.
S(35, (t, d) => { md('morning'); vanBack(t); const k = ramp(t, 0.2, 0.6); theoStands(lerp(-PI / 2 - 0.3, 0.15, k)); push([TX1 + 2.4, 5.2, VZ + 8.8, TX1, 4.6, VZ, 40], [TX1 + 2.2, 5.1, VZ + 8.0, TX1, 4.6, VZ, 40], t, d); });
const miloAtWin = (f = 'shock') => { A(milo, WXC + 1.7, -6.2, PI, 0); face(milo, f); A(zara, WXC - 3.0, -6.2, PI, 0); face(zara, 'shock'); };
S(35, (t, d) => { room('morningin'); pw('theo', null, 0); miloAtWin('shock'); POUFS.forEach(p => p.visible = false); push([WXC + 3.6, 5.6, -19.5, WXC + 0.6, 5.0, -8, 40], [WXC + 3.3, 5.5, -18.4, WXC + 0.6, 5.0, -8, 40], t, d); }, 'Then');
S(35, (t, d) => { md('morning'); vanBack(t); theoStands(0.15); const k = ramp(t, 0.1, 0.3); theo.aR.sh.rotation.set(-0.2 * k, 0, 2.6 * k + sin(t * 9) * 0.25 * k); theo.aR.el.rotation.set(0, 0, 0); cu(theo, t, d, { dist: 9.6, yaw: 0.2, push: 0.5, ty: 0.4, tx: 1.1, up: -0.5, fov: 46 }); }, 'waved');
// 36 His name was Theo. By lunchtime, he was on our porch steps, and Mochi was teaching him her grin.
S(36, (t, d) => { md('morning'); vanBack(t); theoStands(0.15); cu(theo, t, d, { dist: 6.4, yaw: 0.25, push: 0.5 }); });
const porchEnd = (mf = 'happy', tf = 'theo') => { md('morning'); oursAt(); PT[2].set('theo', null, 0); put(PT[2].g, PTX.ours + 1.1, PY, PZ); A(theo, HX.ours + 1.5, -17.4, -0.9, PORCH); face(theo, tf); A(mochi, HX.ours - 1.9, -17.4, 0.9, PORCH); face(mochi, mf); };
S(36, (t, d) => { porchEnd('smile'); push([HX.ours - 0.2, 7.0, -1.5, HX.ours - 0.2, 3.6, -17.4, 50], [HX.ours - 0.2, 6.7, -3.0, HX.ours - 0.2, 3.6, -17.4, 50], t, d); }, 'By');
S(36, (t, d) => { porchEnd('happy'); push([HX.ours - 0.2, 5.2, -6.6, HX.ours - 0.2, 4.6, -17.4, 44], [HX.ours - 0.2, 5.1, -7.6, HX.ours - 0.2, 4.6, -17.4, 44], t, d); }, 'Mochi');
// 37 More teeth, Theo. More teeth!
S(37, (t, d) => { porchEnd('happy', 'theo'); cu(mochi, t, d, { dist: 6.6, yaw: -0.85, push: 0.4 }); });
S(37, (t, d) => { porchEnd('happy', 'theogrin'); theo.air = pulse(t, 0.1, 0.4) * 0.25; push([HX.ours - 0.2, 5.0, -8.4, HX.ours - 0.2, 4.6, -17.4, 40], [HX.ours - 0.2, 4.9, -9.6, HX.ours - 0.2, 4.6, -17.4, 40], t, d); }, 'More', 1);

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
const SPK = { zara: () => zara, mochi: () => mochi, mom: () => mom, milo: () => milo }, MILO_TALKS = new Set([]), MOUTH = { zara: 'talk', mom: 'talk', mochi: 'happy', milo: 'talk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// the town (x < 230) and the window set (x > 250) never show up on each other's horizon
let FARSET = null, NEARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; NEARSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ...DYNP, PLIGHT]); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o) || o === sun.target) return; b.setFromObject(o); if (b.isEmpty()) return; if (b.min.x > 250) FARSET.push(o); else if (b.max.x < 235) NEARSET.push(o); }); }
  const hide = camera.position.x < 230 ? FARSET : NEARSET; for (const o of hide) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  SKIRT.scale.z = 1; ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR; SH0 = sh.t;
  sh.fn(t - sh.t, end - sh.t);
  speak(t); farCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(false, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.__dbg = (t, code) => { animate(t); const r = code ? eval(code) : ''; renderer.render(scene, camera); return String(r); };
window.renderAt(0);
window.__ready = true;
