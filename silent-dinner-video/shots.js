// ====================== NOBODY TALKS AT DINNER: shots cut on the narration's word timings ======================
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
const PORCH = 1.2, ROAD = 0.12, WALK = 0.3;
FACEMAP.gran = (k) => ({ shock: 'grannyshock', sad: 'grannyshock', laugh: 'grannylaugh', flat: 'grannyflat', talk: 'grannytalk', blink: 'grannysleep' }[k] || (k.startsWith('granny') ? k : 'granny'));
FACEMAP.mochi = (k) => ({ smile: 'cat', flat: 'cat', sad: 'shock', laugh: 'catlaugh', talk: 'cattalk', puff: 'catpuff' }[k] || k);
function md(name) { if (name === 'nook') { mood('din'); pellLight.intensity = 40; return; } mood(name); if (name === 'din') { dinLight.intensity = 60; dinFill.intensity = 16; } if (name === 'indusk') lampLight.intensity = 40; }
const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
// someone seated at a table seat [x, z, dx, dz] (dx, dz point away from the table)
function sitAt(c, seat, f = 'smile') { const [x, z, dx, dz] = seat; Fl(c, x, 2.88, z, 0, yawOf(dx, dz), 0); sitP(c, 1.5); face(c, f); if (c.body.userData.tail) c.body.userData.tail.visible = false; return c; }
const CH = { gran, mochi, mom, milo };
// Grandma's table; f = faces; eat = spoon phase per person (null = hands resting)
function dinner(f = {}, t = 0, eat = true) { md('din'); for (const k in SEAT) { const c = CH[k]; sitAt(c, SEAT[k], f[k] || 'smile'); if (eat) eats(c, chew(t, k)); else rest(c); } granLap(); }
const PH = { gran: 0, mochi: 1.7, mom: 3.1, milo: 4.4 };
const chew = (t, k) => 0.5 + 0.5 * sin(t * 2.6 + PH[k]);
function rest(c) { c.aR.sh.rotation.set(-1.35, 0, 0.08); c.aR.el.rotation.set(-0.35, 0, 0); c.aL.sh.rotation.set(-1.35, 0, -0.08); c.aL.el.rotation.set(-0.35, 0, 0); if (c === gran) granLap(); }
function granLap() { gran.aL.sh.rotation.set(-0.3, 0, -0.1); gran.aL.el.rotation.set(-0.5, 0, 0); }
// laughing: rocking, shoulders shaking, arms loose
function laughs(c, t, ph = 0, big = 1) { c.body.rotation.x = 0.1 * big + sin(t * 9 + ph) * 0.05 * big; c.neck.rotation.x = -0.3 * big + sin(t * 18 + ph) * 0.06; c.body.position.y = 2 + Math.abs(sin(t * 9 + ph)) * 0.08 * big; face(c, 'laugh');
  c.aR.sh.rotation.set(-1.5 - Math.abs(sin(t * 9 + ph)) * 0.3, 0, 0.3); c.aR.el.rotation.set(-0.3, 0, 0); if (c === gran) granLap(); else { c.aL.sh.rotation.set(-1.5 - Math.abs(sin(t * 9 + ph + 1)) * 0.3, 0, -0.3); c.aL.el.rotation.set(-0.3, 0, 0); } }
// camera helpers for the dining room
const DIN_WIDE = [713.6, 12.0, 15.6, 700.6, 3.2, -1.6, 56], DIN_WIDE2 = [713.0, 11.7, 15.0, 700.6, 3.4, -1.6, 56];
const dinWide = (t, d) => push(DIN_WIDE, DIN_WIDE2, t, d);
const CEIL_A = [702.6, 6.0, 3.6, CX, CEIL, CZ - 0.2, 50], CEIL_B = [703.4, 7.0, 2.6, CX, CEIL, CZ - 0.2, 46];
const cuD = (c, t, d, o = {}) => cu(c, t, d, { dist: 5.2, push: 0.4, fov: 38, ...o });
// the town at dinner time
const dusk = () => { md('dusk'); };
// Milo's family at home, at dusk (living room table)
function homeDinner(t, f = {}) { md('indusk'); curtains(0); for (const k in HSEAT) { const c = CH[k]; sitAt(c, HSEAT[k], f[k] || 'smile'); eats(c, chew(t, k)); } }
// Mister Pell alone with his soup
function pellSoup(t, f = 'flat') { md('nook'); Fl(walker, PSEAT[0], 2.88, PSEAT[1], 0, 0, 0); sitP(walker, 1.5); disguise(false, false); face(walker, f); eats(walker, 0.25 + 0.2 * sin(t * 1.6)); walker.neck.rotation.x = 0.32; }
// the mailman tiptoes along the sidewalk
function tiptoe(t, x0) { const x = x0 + t * 1.0; A(mail, x, -9.25, PI / 2, WALK); walkP(mail, t, 3.2, 0.35); mail.air = 0.18 + Math.abs(sin(t * 3.2)) * 0.12; mail.aR.sh.rotation.set(-0.5, 0, 0.06); mail.aR.el.rotation.set(-0.5, 0, 0); mail.aL.sh.rotation.set(-0.6, 0, -0.3); mail.aL.el.rotation.set(-0.4, 0, 0); LETTER.visible = true; face(mail, 'smile'); return x; }
// the dog: barking (k = 1) or quiet
function dogAt(t, bark) { DOG.visible = true; DOG.position.set(-47.6, 0.3, -14.2); DOG.rotation.y = -0.5; const b = bark ? Math.abs(sin(t * 14)) : 0; DOGJ.rotation.x = 0.55 * b; DOG.userData.head.rotation.x = bark ? -0.25 : 0.15; DOGT.rotation.y = bark ? sin(t * 12) * 0.6 : 0; }
// Mister Pell on his porch with a broom
function pellPorch(t, f = 'flat') { A(walker, -73.4, -18.1, 0.15, PORCH); disguise(false, false); face(walker, f); BROOM.visible = true; walker.aR.sh.rotation.set(-0.55 + sin(t * 3) * 0.12, 0, 0.12); walker.aR.el.rotation.set(-0.3, 0, 0); return walker; }
// Dash and Mochi in the living room (day)
function whisper(t) { md('inday'); A(mochi, 396.0, 2.2, 0.5, 0); face(mochi, 'shock'); mochi.aR.sh.rotation.z = 0.02; A(dash, 399.5, 2.8, -1.25, 0); face(dash, 'smile'); dash.body.rotation.x = 0.22; dash.neck.rotation.x = 0.15; dash.aR.sh.rotation.set(-1.0, 0, 0.35); dash.aR.el.rotation.set(-0.7, 0, 0); }

// 0 In this town, nobody says a single word at dinner.
S(0, (t, d) => { dusk(); shadowHalf = 60; push([-96, 4.2, 3.5, 40, 6, -20, 50], [-88, 4.6, 3.0, 40, 6, -20, 50], t, d); });
S(0, (t, d) => { homeDinner(t, { mochi: 'flat', mom: 'flat', milo: 'flat' }); push([414.6, 12.4, 14.2, 406.8, 3.6, 0.6, 50], [414.0, 12.0, 13.4, 406.8, 3.6, 0.6, 50], t, d); }, 'dinner');
// 1 Not please. Not thank you. Not even yum. At six o'clock, every house in town goes quiet.
S(1, (t, d) => { homeDinner(t, { milo: 'flat', mom: 'flat', mochi: 'flat' }); cuD(milo, t, d, { yaw: 0.4, dist: 5.6 }); });
S(1, (t, d) => { homeDinner(t, { milo: 'flat', mom: 'flat', mochi: 'flat' }); cuD(mom, t, d, { yaw: -0.4, dist: 5.6 }); }, 'Not', 1);
S(1, (t, d) => { homeDinner(t, { milo: 'flat', mom: 'flat', mochi: 'happy' }); cuD(mochi, t, d, { yaw: 0.2, dist: 5.4 }); }, 'Not', 2);
S(1, (t, d) => { dusk(); shadowHalf = 40; push([14.6, 8.2, 4.5, 17, 10.4, -9.6, 40], [15.0, 9.4, 2.8, 17, 10.4, -9.6, 36], t, d); }, 'At');
S(1, (t, d) => { dusk(); shadowHalf = 60; push([-6, 18, 26, -40, 4, -22, 52], [-10, 17, 24, -40, 4, -22, 52], t, d); }, 'every');
// 101 The only sound in town is spoons on plates.
S(101, (t, d) => { homeDinner(t * 1.4, { milo: 'flat', mom: 'flat', mochi: 'flat' }); push([407.4, 9.8, 6.0, 407, 3.4, 0.4, 44], [407.3, 9.2, 5.4, 407, 3.4, 0.4, 42], t, d); });
// 2 The dogs stop barking. The mailman walks on tiptoe.
S(2, (t, d) => { dusk(); shadowHalf = 30; const k = t < d * 0.45; dogAt(t, k); push([-52.4, 6.6, -4.2, -46.2, 2.0, -13.4, 40], [-52.0, 6.4, -4.8, -46.2, 2.0, -13.4, 38], t, d); });
S(2, (t, d) => { dusk(); shadowHalf = 30; const x = tiptoe(t, -27.2); push([x + 3.5, 4.4, 2.8, x - 0.4, 3.0, -9.2, 50], [x + 4.6, 4.4, 2.4, x + 0.4, 3.0, -9.2, 50], t, d); }, 'mailman');
// 3 Mister Pell lives all by himself, and he still doesn't talk to his soup.
S(3, (t, d) => { pellSoup(t); push([PX - 2.2, 7.4, 11.2, PX, 5.0, PTZ - 1.6, 48], [PX - 1.8, 7.2, 10.0, PX, 5.0, PTZ - 1.6, 48], t, d); });
S(3, (t, d) => { pellSoup(t); push([PX + 1.6, 7.6, 5.4, PX, 5.0, PTZ - 2.6, 40], [PX + 1.4, 7.4, 4.8, PX, 5.0, PTZ - 2.6, 38], t, d); }, 'still');
// 4 Nobody knows why. Zara says it's manners. Dash has a theory.
const daySt = () => { md('day'); };
S(4, (t, d) => { daySt(); shadowHalf = 40; A(milo, -28, -8.2, PI / 2, WALK); walkP(milo, t, 5, 0.3); milo.root.position.x += t * 1.4; face(milo, 'flat'); A(zara, -25.2, -8.6, PI / 2, WALK); walkP(zara, t + 0.5, 5, 0.3); zara.root.position.x += t * 1.4; A(dash, -22.6, -8.2, PI / 2, WALK); walkP(dash, t + 1, 5, 0.3); dash.root.position.x += t * 1.4;
  push([-18, 5.2, 5.5, -25, 3.6, -8.4, 54], [-17, 5.0, 4.8, -24, 3.6, -8.4, 54], t, d); });
S(4, (t, d) => { daySt(); A(zara, -24, -8.4, 0.25, WALK); face(zara, 'happy'); zara.aR.sh.rotation.set(-2.3, 0, 0.25); zara.aR.el.rotation.set(-0.2, 0, 0); zara.neck.rotation.z = 0.08; cu(zara, t, d, { dist: 7.4, yaw: 0.25, ty: 0.3 }); }, 'Zara');
S(4, (t, d) => { daySt(); A(dash, -22, -8.4, -0.25, WALK); face(dash, 'smile'); dash.neck.rotation.z = -0.1; cu(dash, t, d, { dist: 7.0, yaw: -0.2, ty: 0.2 }); }, 'Dash');
// 5 Peas have ears, Milo.
S(5, (t, d) => { daySt(); A(milo, -25.4, -8.3, PI / 2 - 0.3, WALK); face(milo, 'flat'); A(dash, -22.1, -8.0, -PI / 2 + 0.3, WALK); face(dash, 'smile'); dash.body.rotation.x = 0.12; dash.aR.sh.rotation.set(-1.55, 0, 0.1); dash.aR.el.rotation.set(-0.6, 0, 0);
  push([-23.6, 5.4, 4.6, -23.7, 4.5, -8.2, 56], [-23.6, 5.2, 3.6, -23.7, 4.5, -8.2, 54], t, d); });
// 6 I wanted the real reason. So I asked the oldest man on our street.
S(6, (t, d) => { daySt(); shadowHalf = 40; const x = -62 - t * 1.6; A(milo, x, -8.4, -PI / 2, WALK); walkP(milo, t, 5.4, 0.35); face(milo, 'flat'); pellPorch(t); push([-52, 6.6, 3.5, -68, 4.4, -12, 52], [-54, 6.4, 3.0, -70, 4.4, -12, 52], t, d); });
S(6, (t, d) => { daySt(); A(milo, -73.6, -12.2, PI + 0.1, WALK); face(milo, 'flat'); milo.neck.rotation.x = -0.15; pellPorch(t); push([-69.6, 6.0, -8.0, -73.4, 5.6, -16.6, 46], [-69.9, 5.9, -8.6, -73.4, 5.6, -16.6, 46], t, d); }, 'So');
// 7 Ask your grandma. And don't ask her at dinner.
S(7, (t, d) => { daySt(); A(milo, -73.6, -12.2, PI + 0.1, WALK); face(milo, 'flat'); pellPorch(t * 0.3, 'flat'); walker.neck.rotation.x = 0.18; cu(walker, t, d, { dist: 7.6, yaw: 0.2, ty: 0.1, up: -0.6 }); });
S(7, (t, d) => { daySt(); A(milo, -73.6, -12.2, PI + 0.1, WALK); face(milo, 'shock'); pellPorch(0, 'stern'); walker.neck.rotation.x = 0.12; cu(walker, t, d, { dist: 7.0, yaw: 0.45, ty: 0.1, up: -0.4 }); }, 'And');
// 8 That Sunday, Dash taught my little sister Mochi her very first joke.
S(8, (t, d) => { whisper(t); push([401.6, 6.4, 13.2, 397.6, 4.0, 2.4, 44], [401.1, 6.2, 12.2, 397.6, 4.0, 2.4, 44], t, d); });
S(8, (t, d) => { whisper(t); face(mochi, 'cat'); cu(mochi, t, d, { dist: 6.4, yaw: -0.6, ty: -0.2 }); }, 'Mochi');
// 9 He whispered it. She laughed for ten whole minutes. Then she looked at me, and I knew.
S(9, (t, d) => { whisper(t); face(mochi, 'shock'); push([393.2, 5.8, 8.4, 397.4, 4.8, 2.4, 40], [393.5, 5.7, 7.8, 397.4, 4.8, 2.4, 38], t, d); });
S(9, (t, d) => { md('inday'); Fl(mochi, 396.4, 1.95, 2.4, -0.5 + sin(t * 7) * 0.25, 0.4, 0); face(mochi, 'laugh'); mochi.lR.sh.rotation.x = -1.3 + sin(t * 9) * 0.25; mochi.lL.sh.rotation.x = -1.3 - sin(t * 9) * 0.25; mochi.lR.el.rotation.x = mochi.lL.el.rotation.x = 1.0; armsUpP(mochi, 0.4, sin(t * 9) * 0.2);
  A(dash, 401.0, 4.8, -0.9, 0); face(dash, 'smile'); push([399.6, 8.4, 12.4, 397.4, 2.4, 2.4, 46], [399.4, 8.2, 11.4, 397.4, 2.4, 2.4, 46], t, d); }, 'She');
S(9, (t, d) => { md('inday'); A(mochi, 396.4, 2.2, 0.15, 0); face(mochi, t < d * 0.35 ? 'cat' : 'happy'); mochi.neck.rotation.y = lerp(-0.6, 0, sm(t / (d * 0.4))); cu(mochi, t, d, { dist: 6.2, yaw: 0.05, push: 0.9 }); }, 'Then');
// 10 I have to tell somebody.
S(10, (t, d) => { md('inday'); A(mochi, 396.4, 2.2, 0.15, 0); face(mochi, 'happy'); mochi.air = Math.abs(sin(t * 10)) * 0.25; armsUpP(mochi, 0.5, 0); cu(mochi, t, d, { dist: 6.6, yaw: 0.05, ty: 0.2 }); });
// 11 And that night was Sunday dinner. At Grandma's.
const toGran = (t, z0) => { const z = z0 - t * 1.1; A(mom, 165.0, z, PI, WALK); walkP(mom, t, 5, 0.3); A(milo, 170.0, z + 0.8, PI, WALK); walkP(milo, t + 0.4, 5, 0.3); face(milo, 'flat'); A(mochi, 175.0, z + 0.4, PI, WALK); walkP(mochi, t + 0.9, 6, 0.35); mochi.air = Math.abs(sin(t * 6)) * 0.2; face(mochi, 'puff'); return z; };
S(11, (t, d) => { dusk(); shadowHalf = 40; toGran(t, -7.4); push([176.5, 6.4, 8.6, 170, 5.4, -16, 50], [176, 6.2, 7.6, 170, 5.4, -16, 50], t, d); });
S(11, (t, d) => { dusk(); shadowHalf = 30; push([171.2, 6.4, -9.6, 170, 6.0, -19.6, 40], [171.0, 6.3, -10.8, 170, 6.0, -19.6, 38], t, d, eo); }, 'At');
// 12 Grandma's dinners are the quietest in town. Peas. Gravy in a gravy boat. And Great-Grandpa, watching from his painting.
S(12, (t, d) => { dinner({ mochi: 'puff', milo: 'flat', mom: 'flat' }, t); dinWide(t, d); });
S(12, (t, d) => { dinner({}, t); push([BOWL.position.x - 0.3, 7.6, BOWL.position.z + 2.6, BOWL.position.x, 3.6, BOWL.position.z, 32], [BOWL.position.x - 0.3, 7.3, BOWL.position.z + 2.3, BOWL.position.x, 3.6, BOWL.position.z, 30], t, d); }, 'Peas');
S(12, (t, d) => { dinner({}, t); push([BOATP.x + 1.4, 6.6, BOATP.z - 3.4, BOATP.x, 3.8, BOATP.z, 34], [BOATP.x + 1.3, 6.4, BOATP.z - 3.0, BOATP.x, 3.8, BOATP.z, 32], t, d); }, 'Gravy');
S(12, (t, d) => { dinner({}, t); push([GX, 7.4, 4.0, GX, 8.3, -8.9, 40], [GX, 7.8, 2.0, GX, 8.3, -8.9, 36], t, d); }, 'And');
// 13 Mochi sat in Great-Grandpa's old chair. Her cheeks were already puffed up.
S(13, (t, d) => { dinner({ mochi: 'puff', milo: 'flat', mom: 'flat' }, t); rest(mochi); mochi.spoon.visible = false; push([702.4, 8.4, -7.0, 705.6, 5.8, -1, 48], [702.6, 8.2, -6.6, 705.6, 5.8, -1, 46], t, d); });
S(13, (t, d) => { dinner({ mochi: 'puff', milo: 'flat', mom: 'flat' }, t); rest(mochi); mochi.spoon.visible = false; tintHead(mochi, 0.25, 0); cuD(mochi, t, d, { yaw: 0.25 }); }, 'Her');
// 113 She turned red. Then purple. A tiny squeak came out of her nose.
S(113, (t, d) => { dinner({ mochi: 'puff', milo: 'flat', mom: 'flat' }, t); rest(mochi); mochi.spoon.visible = false; const k = sm(Math.min(1, t / 0.8)); tintHead(mochi, k, 0); mochi.neck.rotation.z = sin(t * 30) * 0.02 * k; cuD(mochi, t, d, { yaw: 0.2, dist: 4.8 }); });
S(113, (t, d) => { dinner({ mochi: 'puff', milo: 'flat', mom: 'flat' }, t); rest(mochi); mochi.spoon.visible = false; tintHead(mochi, 1, sm(Math.min(1, t / 0.6))); mochi.neck.rotation.z = sin(t * 34) * 0.03; cuD(mochi, t, d, { yaw: 0.2, dist: 4.4 }); }, 'purple');
S(113, (t, d) => { dinner({ mochi: 'puff', milo: 'shock', mom: 'flat' }, t); rest(mochi); mochi.spoon.visible = false; tintHead(mochi, 1, 1); mochi.body.position.y = 2 + pulse(t, 0.25, 0.3) * 0.25; cuD(mochi, t, d, { yaw: 0.2, dist: 3.9, push: 0.2 }); }, 'tiny');
// 14 I shook my head. Mom gave her the look. Mochi stuck a spoon in her mouth to keep the joke in.
S(14, (t, d) => { dinner({ mochi: 'puff', milo: 'flat', mom: 'flat' }, t); tintHead(mochi, 0.8, 0.6); milo.neck.rotation.y = sin(t * 9) * 0.35; rest(milo); cuD(milo, t, d, { yaw: -0.45 }); });
S(14, (t, d) => { dinner({ mochi: 'puff', milo: 'flat', mom: 'stern' }, t); tintHead(mochi, 0.8, 0.6); rest(mom); mom.neck.rotation.y = lerp(0, 0.55, sm(t / 0.5)); cuD(mom, t, d, { yaw: 0.35 }); }, 'Mom');
const spoonIn = (c) => { c.aR.sh.rotation.set(-1.25, 0, -0.14); c.aR.el.rotation.set(-0.8, 0, 0); c.spoon.visible = true; c.spoon.rotation.set(-2.14, 0, -1.15); };
S(14, (t, d) => { dinner({ mochi: 'puff', milo: 'flat', mom: 'stern' }, t); tintHead(mochi, 0.6, 0.4); spoonIn(mochi); push([700.6, 5.6, -0.3, 705.5, 4.9, -1, 44], [701.0, 5.5, -0.4, 705.5, 4.9, -1, 42], t, d); }, 'Mochi');
// 15 So I looked for the reason. And that's when I noticed the ceiling.
S(15, (t, d) => { dinner({ mochi: 'puff', milo: 'flat' }, t); spoonIn(mochi); tintHead(mochi, 0.5, 0.3); rest(milo); milo.neck.rotation.y = sin(t * 1.6) * 0.5; cuD(milo, t, d, { yaw: -0.4, dist: 5.4 }); });
S(15, (t, d) => { dinner({ mochi: 'puff', milo: 'shock' }, t); spoonIn(mochi); tintHead(mochi, 0.5, 0.3); rest(milo); lookUp(milo, lerp(0, 0.55, sm(t / 0.6))); milo.neck.rotation.y = -0.2; cuD(milo, t, d, { yaw: -0.35, dist: 5.0, ty: 0.3 }); }, 'noticed');
// 16 Right above Mochi's chair, there were little green dots. Old ones. And one big brown splat, shaped like a duck.
S(16, (t, d) => { dinner({ mochi: 'puff' }, t); spoonIn(mochi); tintHead(mochi, 0.5, 0.3); const k = sm(t / d); cam([lerp(698.6, 702.6, k), lerp(7.2, 6.0, k), lerp(3.6, 3.4, k), lerp(705.5, CX, k), lerp(5.6, CEIL, k), lerp(-1, CZ, k), 46]); });
S(16, (t, d) => { dinner({}, t); push([703.4, 7.4, 1.8, CX + 0.4, CEIL, CZ + 0.4, 48], [703.6, 8.0, 1.4, CX + 0.4, CEIL, CZ + 0.4, 44], t, d); }, 'little');
S(16, (t, d) => { dinner({}, t); push([701.6, 7.6, 0.4, DUCK.position.x, CEIL, DUCK.position.z, 48], [701.9, 8.2, 0.2, DUCK.position.x, CEIL, DUCK.position.z, 44], t, d); }, 'And');
// 17 I looked at Grandma. Grandma looked at her peas.
S(17, (t, d) => { dinner({ mochi: 'puff', milo: 'flat' }, t); spoonIn(mochi); rest(milo); milo.neck.rotation.y = lerp(0, -0.9, sm(t / 0.5)); cuD(milo, t, d, { yaw: -0.5, dist: 5.4 }); });
S(17, (t, d) => { dinner({ mochi: 'puff', gran: 'flat' }, t); spoonIn(mochi); rest(gran); gran.neck.rotation.x = lerp(0.1, 0.4, sm(t / 0.5)); cuD(gran, t, d, { yaw: 0.3 }); }, 'Grandma', 1);
// 18 Then Mochi took the spoon out.
S(18, (t, d) => { dinner({ mochi: t < 0.6 ? 'puff' : 'happy', milo: 'shock' }, t); tintHead(mochi, 0.3 * (1 - sm(t)), 0); const k = sm(Math.min(1, t / 0.9)); if (k < 1) { spoonIn(mochi); mochi.aR.sh.rotation.set(lerp(-1.25, -1.35, k), 0, lerp(-0.14, 0.08, k)); mochi.aR.el.rotation.x = lerp(-0.8, -0.35, k); mochi.spoon.rotation.set(lerp(-2.14, -0.6, k), 0, lerp(-1.15, 0, k)); } else eats(mochi, 0);
  cuD(mochi, t, d, { yaw: 0.55, dist: 6.0, ty: -0.4 }); });
// 19 Knock knock.
S(19, (t, d) => { dinner({ mochi: 'happy', milo: 'shock', mom: 'shock', gran: 'flat' }, 0, false); eats(mochi, 0); cuD(mochi, t, d, { yaw: 0.1, dist: 4.4, push: 0.6 }); });
// 20 Nobody moved. Mom stopped chewing. My spoon froze in the air.
S(20, (t, d) => { dinner({ mochi: 'happy', milo: 'shock', mom: 'shock', gran: 'flat' }, 0, false); for (const c of [milo, mom, gran]) eats(c, 0.55); eats(mochi, 0); push(DIN_WIDE, DIN_WIDE2, t, d, eo); });
S(20, (t, d) => { dinner({ mochi: 'happy', milo: 'shock', mom: 'shock', gran: 'flat' }, 0, false); for (const c of [milo, mom, gran]) eats(c, 0.55); eats(mochi, 0); cuD(mom, t, d, { yaw: -0.3, dist: 5.0 }); }, 'Mom');
S(20, (t, d) => { dinner({ mochi: 'happy', milo: 'shock', mom: 'shock', gran: 'flat' }, 0, false); for (const c of [milo, mom, gran]) eats(c, 0.55); eats(milo, 0.85); eats(mochi, 0); push([697.4, 7.6, -2.6, 699.6, 5.2, 2.4, 46], [697.6, 7.5, -2.3, 699.6, 5.2, 2.4, 44], t, d); }, 'My');
// 21 Then, very slowly, Grandma set down her spoon.
S(21, (t, d) => { dinner({ mochi: 'happy', milo: 'shock', mom: 'shock', gran: 'flat' }, 0, false); eats(milo, 0.85); eats(mom, 0.55); eats(mochi, 0); eats(gran, lerp(0.55, 0, sm(t / d))); push([698.8, 6.2, -3.8, 695.2, 4.2, -1, 42], [698.4, 6.0, -3.6, 695.2, 4.2, -1, 40], t, d); });
// 22 Who's there?
const frozen = () => { dinner({ mochi: 'happy', milo: 'shock', mom: 'shock', gran: 'flat' }, 0, false); eats(milo, 0.85); eats(mom, 0.55); eats(mochi, 0); rest(gran); };
S(22, (t, d) => { frozen(); cuD(gran, t, d, { yaw: 0.2, dist: 4.8 }); });
// 23 Interrupting cow.
S(23, (t, d) => { frozen(); cuD(mochi, t, d, { yaw: -0.15, dist: 4.6 }); });
// 24 Interrupting c...
S(24, (t, d) => { frozen(); cuD(gran, t, d, { yaw: 0.25, dist: 4.4, push: 0.2 }); });
// 25 Moo!
S(25, (t, d) => { frozen(); face(mochi, 'talk'); armsUpP(mochi, sm(Math.min(1, t / 0.25)), 0.4); mochi.spoon.visible = false; mochi.body.position.y = 2 + pulse(t, 0, 0.5) * 0.3; cuD(mochi, t, d, { yaw: 0.05, dist: 6.6, push: 0.9, fov: 44, ty: 0.5 }); });
// 26 Grandma snorted. Then Mom snorted. Then I laughed so hard a pea came out of my nose.
S(26, (t, d) => { frozen(); face(mochi, 'happy'); if (t > 0.15) laughs(gran, t, 0, 0.8); else face(gran, 'shock'); gran.spoon.visible = false; cuD(gran, t, d, { yaw: 0.2, dist: 4.6 }); });
S(26, (t, d) => { frozen(); laughs(gran, t, 0, 0.8); gran.spoon.visible = false; if (t > 0.1) laughs(mom, t, 1, 0.9); mom.spoon.visible = false; cuD(mom, t, d, { yaw: -0.25, dist: 4.8 }); }, 'Mom');
const nosePea = (t, t0) => { const k = (t - t0) / 1.0; if (k < 0 || k > 1.2) return; NOSEPEA.visible = true; NOSEPEA.position.set(-1.5 * k, 0.45 + 0.9 * k - 1.5 * k * k, 0.86 + 0.5 * k); };
S(26, (t, d, w) => { frozen(); for (const [c, p] of [[gran, 0], [mom, 1]]) { laughs(c, t, p); c.spoon.visible = false; } laughs(milo, t, 2); milo.spoon.visible = false; nosePea(t, w('came')); cuD(milo, t, d, { yaw: -0.25, dist: 5.0 }); }, 'Then', 1);
// 27 The table shook. The peas jumped. Grandma's elbow hit the gravy boat,
const roar = (t) => { dinner({}, 0, false); for (const [c, p] of [[gran, 0], [mom, 1], [milo, 2], [mochi, 3]]) { laughs(c, t, p, 1.1); c.spoon.visible = false; } };
const hop = (t, a = 1) => { for (const p of Object.values(GPL)) p.userData.peas.forEach((q, i) => { q.position.y = q.userData.p0.y + Math.abs(sin(t * 15 + i * 1.3)) * 0.35 * a; }); };
const shake = (v, t, a = 0.08) => cam(v.map((x, i) => i < 3 ? x + sin(t * 41 + i * 2) * a : x));
S(27, (t, d) => { roar(t); hop(t, 0.5); shake(DIN_WIDE2, t, 0.1); });
S(27, (t, d) => { roar(t); hop(t, 1); const p = GPL.mochi.position; push([p.x - 1.6, 6.6, p.z + 3.0, p.x, 3.6, p.z, 36], [p.x - 1.5, 6.4, p.z + 2.7, p.x, 3.6, p.z, 34], t, d); }, 'peas');
const elbow = (t, t0) => { const k = sm(Math.min(1, Math.max(0, (t - t0) / 0.3))); gran.aL.sh.rotation.set(-1.72, 0, lerp(-1.0, -0.2, k)); gran.aL.el.rotation.set(-0.2, 0, 0); return k; };
const tip = (t, t0) => { const k = sm(Math.min(1, Math.max(0, (t - t0) / 0.35))); BOATB.rotation.x = -0.9 * k; BOAT.position.set(BOATP.x + 0.1 * k, BOATP.y + 0.05 * k, BOATP.z + 0.1 * k); return k; };
S(27, (t, d) => { roar(t); hop(t, 1); elbow(t, 0.15); tip(t, 0.4); push([699.0, 7.8, -4.6, 695.6, 4.6, 0.0, 52], [698.8, 7.6, -4.2, 695.6, 4.6, 0.0, 50], t, d); }, 'Grandma');
// 28 and the gravy went straight up.
function flyPeas(t, dur = 1.1) { NEWDOTS.forEach((p, i) => { const k = Math.min(1, Math.max(0, (t - p.userData.del) / dur)); if (k <= 0) return; p.visible = true; const src = Object.values(GPL)[i % 4].position; const to = p.userData.to; const e = 1 - (1 - k) * (1 - k);
  p.position.set(lerp(src.x, to.x, k), lerp(src.y + 0.2, to.y, e), lerp(src.z, to.z, k)); p.scale.set(1, k >= 1 ? 0.6 : 1, 1); }); }
const blobAt = (t, t0, dur = 0.7) => { const k = (t - t0) / dur; if (k < 0 || k > 1) return k; BLOB.visible = true; const e = 1 - (1 - k) * (1 - k); BLOB.position.set(lerp(BOATP.x - 0.1, NEWSPLAT.position.x, k * k), lerp(BOATP.y + 1.0, CEIL - 0.4, e), lerp(BOATP.z, NEWSPLAT.position.z, k * k)); BLOB.scale.set(0.8, 1.5, 0.8); return k; };
S(28, (t, d) => { roar(t); tip(9, 0); blobAt(t, 0.05, d * 0.9); flyPeas(t * 0.8); cam([691.8, 2.8, 3.8, lerp(BOATP.x + 1, 703.5, sm(t / d)), lerp(5.5, 11.8, sm(t / d)), lerp(BOATP.z, CZ, sm(t / d)), 56]); });
// 29 Splat. Right on the ceiling. Right next to the old brown duck.
const splat = (t, t0 = 0) => { const k = sm(Math.min(1, Math.max(0, (t - t0) / 0.15))); NEWSPLAT.visible = true; NEWSPLAT.scale.setScalar(Math.max(0.05, k)); };
S(29, (t, d) => { roar(t); tip(9, 0); flyPeas(9); splat(t, 0.05); push(CEIL_A, CEIL_B, t, d, eo); });
S(29, (t, d) => { roar(t); tip(9, 0); flyPeas(9); splat(9); push([704.6, 9.4, 1.6, CX, CEIL, CZ - 0.3, 46], [704.8, 9.8, 1.2, CX, CEIL, CZ - 0.3, 42], t, d); }, 'Right', 1);
// 30 Our peas stuck between the old green dots. Like they'd been saving us a place.
S(30, (t, d) => { roar(t); tip(9, 0); flyPeas(9); splat(9); push([703.2, 7.6, 0.4, CX + 0.6, CEIL, CZ + 0.2, 48], [703.4, 8.2, 0.2, CX + 0.6, CEIL, CZ + 0.2, 44], t, d); });
S(30, (t, d) => { roar(t); tip(9, 0); flyPeas(9); splat(9); push([705.8, 8.4, 1.6, CX - 0.2, CEIL, CZ - 0.6, 44], [705.9, 8.9, 1.4, CX - 0.2, CEIL, CZ - 0.6, 40], t, d); }, 'Like');
// 130 Mom had gravy in her hair, and she was still laughing. I had never heard her laugh at dinner. It was the best sound in the whole town.
S(130, (t, d) => { roar(t); tip(9, 0); flyPeas(9); splat(9); MOMGRAVY.visible = true; cuD(mom, t, d, { yaw: -0.2, dist: 5.6, ty: 0.5, up: 1.4 }); });
S(130, (t, d) => { roar(t); tip(9, 0); flyPeas(9); splat(9); MOMGRAVY.visible = true; cuD(milo, t, d, { yaw: -0.45, dist: 5.2 }); }, 'I', 0);
S(130, (t, d) => { roar(t); tip(9, 0); flyPeas(9); splat(9); MOMGRAVY.visible = true; push(DIN_WIDE2, [711.5, 13.4, 14.6, 699.8, 4.6, -1.6, 50], t, d); }, 'It', 0);
// 31 And I finally got it. The dots. The duck. Great-Grandpa's chair. Somebody had told a joke at this table before.
const after = (t) => { roar(t * 0.5); for (const c of [gran, mom, mochi]) { face(c, 'happy'); c.body.rotation.x = 0.04; } tip(9, 0); flyPeas(9); splat(9); MOMGRAVY.visible = true; };
S(31, (t, d) => { after(t); face(milo, 'shock'); milo.body.rotation.x = 0; rest(milo); lookUp(milo, 0.5); cuD(milo, t, d, { yaw: -0.3, dist: 4.8, ty: 0.3 }); });
S(31, (t, d) => { after(t); push([703.2, 7.8, 1.2, CX + 0.4, CEIL, CZ + 0.4, 48], [703.4, 8.3, 1.0, CX + 0.4, CEIL, CZ + 0.4, 44], t, d); }, 'dots');
S(31, (t, d) => { after(t); push([701.8, 8.0, 0.2, DUCK.position.x, CEIL, DUCK.position.z, 48], [702.0, 8.5, 0.0, DUCK.position.x, CEIL, DUCK.position.z, 44], t, d); }, 'duck');
S(31, (t, d) => { after(t); push([698.6, 8.0, 4.4, 705.8, 6.6, -1, 42], [699.2, 7.8, 3.6, 705.8, 6.6, -1, 40], t, d); }, 'Great');
S(31, (t, d) => { after(t); push([GX - 0.4, 7.6, 3.0, GX, 8.3, -8.9, 34], [GX - 0.2, 8.0, 0.6, GX, 8.3, -8.9, 28], t, d); }, 'Somebody');
// 32 Then one pea let go of the ceiling, and landed right on Grandma's glasses.
const DROP = NEWDOTS[3];
S(32, (t, d) => { after(t); const k = Math.max(0, (t - 0.5) / 1.0); const g0 = wpos(GPEA); DROP.position.set(lerp(DROP.userData.to.x, g0.x, Math.min(1, k)), lerp(DROP.userData.to.y, g0.y, Math.min(1, k * k)), lerp(DROP.userData.to.z, g0.z, Math.min(1, k))); DROP.scale.set(1, 1, 1);
  push([702.4, 7.6, 2.2, lerp(DROP.userData.to.x, 696, sm(Math.min(1, k))), lerp(CEIL, 6.4, sm(Math.min(1, k))), lerp(DROP.userData.to.z, -1, sm(Math.min(1, k))), 50], [702.0, 7.4, 2.0, lerp(DROP.userData.to.x, 696, sm(Math.min(1, k))), lerp(CEIL, 6.4, sm(Math.min(1, k))), lerp(DROP.userData.to.z, -1, sm(Math.min(1, k))), 50], t, d); });
S(32, (t, d) => { after(t); DROP.visible = false; face(gran, 'flat'); gran.body.rotation.x = 0; gran.neck.rotation.x = 0; rest(gran); GPEA.visible = true; cuD(gran, t, d, { yaw: 0.15, dist: 4.4, push: 0.3 }); }, 'landed');
// 33 Now you know.  (deadpan, the pea still on her glasses)
S(33, (t, d) => { after(t); DROP.visible = false; face(gran, 'flat'); gran.body.rotation.x = 0; gran.neck.rotation.x = 0; rest(gran); GPEA.visible = true; cuD(gran, t, d, { yaw: -0.2, dist: 5.0, push: 0.5, ty: 0.1 }); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'talk', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'talk', mailman: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room and the street outside its window, Grandma's dining room, Mister Pell's kitchen) must never show up on the horizon of the old town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  donuts.forEach(dn => dn.visible = true);
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR);
  inDoor.rotation.y = 0;
  oreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  if (window.DBGCAM) cam(window.DBGCAM);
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
