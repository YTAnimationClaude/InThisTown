// ---------- staging ----------
const WALK = 0.3, ROAD = 0.12, PATHY = 0.16, PORCH = 1.2, STEPY = 0.8, SPATH = 0.2;
const WEST = -PI / 2, EAST = PI / 2, NORTH = PI, SOUTH = 0;
const BV = 1.45, BF = 4.4, BA = 0.26;                       // walking backwards: speed, step rate, stride
const day = () => { mood('day'); shadowHalf = 34; };
// a kid walking backwards towards the school (east), facing home (west); x = where they are at t = 0
function bw(c, x0, z, t, o = {}) { const v = o.v ?? BV; A(c, x0 + v * t, z, o.ry ?? WEST, o.y ?? WALK); if (v !== 0) walkP(c, -(t + (o.ph ?? 0)), o.f ?? BF, o.amp ?? BA); c.neck.rotation.x = o.down ?? 0.3; face(c, o.face ?? 'flat'); return c; }
// close-up that follows a walking character without riding the step bounce
function cw(c, t, d, o = {}) { const p = c.root.position, ry = c.root.rotation.y + (o.yaw ?? 0.2), D = (o.dist ?? 7.5) - eo(Math.min(1, t / d)) * (o.push ?? 0.5), y = c.o.baseY + (o.h ?? 5.0) * c.root.scale.y;
  cam([p.x + sin(ry) * D, y + (o.up ?? 0.1), p.z + cos(ry) * D, p.x + (o.tx ?? 0), y + (o.ty ?? 0), p.z + (o.tz ?? 0), o.fov ?? 36]); }
// waving: the arm up and out to the side, the forearm rocking
function wave(c, t, side = 'R', k = 1, ph = 0) { const l = side === 'R' ? c.aR : c.aL, s = side === 'R' ? 1 : -1; l.sh.rotation.set(-0.3 * k, 0, s * lerp(0.09, 2.5, k)); l.el.rotation.set(0, 0, s * (0.32 + 0.26 * sin(t * 9 + ph)) * k); }
// Milo's left hand beside Mochi's right: both arms hang a little forward
function holdHands2(big = milo, small = mochi) { big.aR.sh.rotation.set(-0.24, 0, 0.01); big.aR.el.rotation.set(-0.08, 0, 0); small.aL.sh.rotation.set(-0.24, 0, -0.01); small.aL.el.rotation.set(-0.08, 0, 0); }
function holdHands(big = milo, small = mochi) { big.aL.sh.rotation.set(-0.24, 0, -0.01); big.aL.el.rotation.set(-0.08, 0, 0); small.aR.sh.rotation.set(-0.24, 0, 0.01); small.aR.el.rotation.set(-0.08, 0, 0); }
const HG = 4.0;                                             // how far apart the two walk when they hold hands
// Milo and Mochi hand in hand, walking backwards down the road (Mochi on his left, the house side)
function pair(x0, t, o = {}) { const z = o.z ?? 1.4; bw(milo, x0, z, t, { face: o.mf ?? 'smile', down: o.md ?? 0.05, v: o.v }); bw(mochi, x0, z - HG, t, { face: o.cf ?? 'smile', down: o.cd ?? 0.0, v: o.v }); holdHands(); return milo.root.position.x; }
// the other kids walking backwards; T = time offset so a shot can continue the last
const CROWD = [[zara, 4, -9.3], [dash, -3, -9.3], [k1, 10, 2.2], [k2, -6, -2.6], [k3, 15, -2.8], [k4, -12, 2.4]];
function crowd(T, skip = [], dx = 0) { CROWD.forEach(([c, x, z], i) => { if (skip.includes(c)) return; bw(c, x + dx, z, T, { ph: i * 0.7, down: 0.28 }); }); }
// grown-ups on their doorsteps (porch boards at y 1.2; the south houses face north)
const DOORS = { momgown: [-26.2, -17.4, 0.2], granpj: [-21.6, -18.2, 0.1], zmom: [-50, -17.4, 0.25], pellpj: [-72.4, -17.4, 0.25], painter: [-62, 17.4, PI - 0.35], ddad: [-22, 17.4, PI - 0.3], t2: [66, 17.4, PI + 0.4], baker: [11, -18.2, 0.3] };
const PEOPLE = { momgown: () => momgown, granpj: () => granpj, zmom: () => zmom, pellpj: () => pellpj, painter: () => painter, ddad: () => ddad, t2: () => t2, baker: () => baker };
function door(name, t, o = {}) { const c = PEOPLE[name](), [x, z, ry] = DOORS[name]; A(c, x, z, o.ry ?? ry, name === 'baker' ? 0 : PORCH); face(c, o.face ?? 'smile'); if (o.wave !== false) wave(c, t, o.side ?? 'R', o.k ?? 1, x * 0.3); return c; }
function doorsteps(t, skip = []) { for (const n of Object.keys(DOORS)) if (!skip.includes(n)) door(n, t); }
// ---------- the school gate and steps ----------
const GX = GATE.x, GZ = GATE.z, TOPZ = -19.3;

// 0 In this town, every kid walks to school backwards.
S(0, (t, d) => { day(); crowd(t + 2); bw(milo, -1, -2.4, t + 2, { face: 'flat' }); push([-24, 11, 13, 2, 2.5, -5, 48], [-22, 10.5, 12, 2, 2.5, -5, 48], t, d); });
S(0, (t, d) => { day(); crowd(t + 4); bw(milo, -1, -2.4, t + 4, { face: 'flat' }); still([-17, 4.2, -2.6, 6, 3.0, -4.2, 40]); }, 'backwards');
// 1 Out the front door, one step back, then another, all the way down our street to the school gate.
S(1, (t, d) => { day(); A(milo, -24, lerp(-13.6, -12.6, t / d), NORTH, PATHY); walkP(milo, -t, BF, BA); face(milo, 'flat'); milo.neck.rotation.x = 0.25; push([-20.4, 6.0, -19.0, -24, 3.8, -13.0, 52], [-20.6, 5.9, -18.7, -24, 3.8, -12.8, 52], t, d); });
S(1, (t, d) => { day(); A(milo, -24, Math.min(-12.15, -12.6 + 0.5 * t), NORTH, PATHY); walkP(milo, -t, BF, BA); face(milo, 'flat'); milo.neck.rotation.x = 0.3; const z = milo.root.position.z; cam([-19.8, 2.4, z + 3.4, -24, 1.0, z, 46]); }, 'one');
S(1, (t, d) => { day(); crowd(t + 9); bw(milo, -6, 1.4, t + 1, { face: 'flat', down: 0.3 }); push([-30, 24, 6, 40, 0, -6, 46], [-28, 22, 6, 42, 0, -6, 46], t, d); }, 'all');
// 2 You learn when you're five. Mom taught me on our front path, holding both my hands.
const YG = 3.35;     // mother and son, root to root
const young = (t) => { milo.root.scale.set(0.74, 0.74, 0.74); const x = -25.4 + 0.6 * t; A(milo, x, -9.0, WEST, WALK); walkP(milo, -t, 3.6, 0.2); face(milo, 'flat'); milo.neck.rotation.x = 0.28;
  A(mom, x - YG, -9.0, EAST, WALK); walkP(mom, t, 3.6, 0.14); face(mom, 'happy'); mom.neck.rotation.x = 0.25; mom.body.rotation.x = 0.1;
  for (const [l, s] of [[mom.aR, 1], [mom.aL, -1]]) { l.sh.rotation.set(-1.0, 0, -s * 0.1); l.el.rotation.set(-0.2, 0, 0); } for (const [l, s] of [[milo.aR, 1], [milo.aL, -1]]) { l.sh.rotation.set(-1.25, 0, -s * 0.06); l.el.rotation.set(-0.12, 0, 0); } return x; };
S(2, (t, d) => { mood('dawn'); shadowHalf = 30; const x = young(t); push([x - 1.7, 4.4, 6.4, x - 1.7, 3.2, -9, 40], [x - 1.7, 4.3, 5.6, x - 1.7, 3.2, -9, 40], t, d); });
S(2, (t, d) => { mood('dawn'); shadowHalf = 30; const x = young(t + 2.6); cam([x - 1.6, 6.0, 0.5, x - 1.6, 3.0, -9, 34]); }, 'holding');
// 3 Little steps, sweetheart. Eyes on the house.
S(3, (t, d) => { mood('dawn'); shadowHalf = 30; young(4.4); cu(mom, t, d, { dist: 8.2, yaw: 0.45, ty: -0.6, push: 0.4 }); });
S(3, (t, d) => { mood('dawn'); shadowHalf = 30; young(4.4); milo.neck.rotation.x = lerp(0.28, -0.14, ramp(t, 0.1, 0.5)); milo.neck.rotation.y = -0.75 * ramp(t, 0.1, 0.5); face(milo, 'happy'); const h = headP(milo); cam([h.x + 0.8, h.y + 0.8, h.z - 7.0, h.x - 0.8, h.y - 0.4, h.z, 36]); }, 'Eyes');
// 4 Nobody keeps their eyes on the house. You watch your feet, or the lamp posts get you.
S(4, (t, d) => { day(); crowd(t + 14, [], 0); push([2.0, 3.8, -11.4, 14, 2.4, -5.5, 44], [2.4, 3.7, -11.0, 14, 2.4, -5.5, 44], t, d); });
S(4, (t, d) => { day(); crowd(t + 16); const z = zara.root.position; cam([z.x - 6.5, 2.8, z.z + 3.8, z.x + 0.2, 1.1, z.z, 44]); }, 'feet');
S(4, (t, d) => { day(); bw(k1, 13.6, -9.3, t, { face: 'flat', down: 0.32 }); bw(k3, 9.0, -9.3, t, { ph: 0.8 }); cam([8.6, 4.4, 1.6, 15.2, 3.4, -8.6, 42]); }, 'lamp');
// 5 They got Dash every Monday.
const bump = (t, tb, x1 = 17.18) => { const x0 = x1 - BV * tb; if (t < tb) return { x: x0 + BV * t, k: 0 }; const u = t - tb; return { x: x1 - 0.32 * eo(Math.min(1, u / 0.3)), k: u }; };
function dashBump(t, tb, lx = 18, o = {}) { const b = bump(t, tb, lx - 1.5); A(dash, b.x, -7.55, WEST, WALK); if (!b.k) { walkP(dash, -t, BF, BA); dash.neck.rotation.x = 0.3; face(dash, 'smile'); if (o.wave) wave(dash, t, 'L', 1); }
  else { const j = pulse(b.k, 0, 0.35); dash.body.rotation.x = 0.22 * j; dash.neck.rotation.x = 0.2 * j + 0.05; face(dash, 'shock'); for (const [l, s] of [[dash.aR, 1], [dash.aL, -1]]) l.sh.rotation.set(-0.4 * j, 0, s * (0.09 + 0.6 * j)); } return b; }
S(5, (t, d) => { day(); dashBump(t, 0.75); bw(k4, 11.6, -9.6, t, { ph: 1.1 }); push([11.6, 4.4, -1.0, 16.2, 3.4, -7.6, 42], [11.9, 4.4, -1.4, 16.2, 3.4, -7.6, 42], t, d); });
// 6 It moved! I'm telling you, that lamp post moves on Mondays.
S(6, (t, d) => { day(); A(dash, 16.4, -7.9, EAST - 0.3, WALK); face(dash, 'shock'); pointP(dash, -1.25); dash.aR.sh.rotation.z = 0.1; dash.neck.rotation.y = 0.2; cu(dash, t, d, { dist: 8, yaw: -0.9, ty: -0.2, push: 0.5 }); });
// 7 Zara counted her steps. Four hundred and twelve, from her door to the gate.
S(7, (t, d) => { day(); bw(zara, 26, -9.3, t, { down: 0.34, face: 'flat' }); bw(k2, 31, -9.3, t, { ph: 0.5 }); cw(zara, t, d, { dist: 9, yaw: 0.35, h: 4.2, ty: -0.4 }); });
S(7, (t, d) => { day(); bw(zara, 26, -9.3, t + 1.4, { down: 0.34 }); const p = zara.root.position; cam([p.x - 6.0, 2.8, p.z + 3.4, p.x + 0.3, 1.1, p.z, 46]); }, 'Four');
// 8 Four hundred and thirteen, if the mailman's out.
const MAILP = [36, -10.5];
S(8, (t, d) => { day(); bw(zara, 30.2, -9.3, t, { down: 0.12, face: 'smile' }); A(mail, MAILP[0], MAILP[1], SOUTH - 0.6, WALK); face(mail, 'smile'); cw(zara, t, d, { dist: 8.6, yaw: 0.22, h: 4.6, ty: -0.3, tx: 0.8 }); });
// 9 The mailman was always out.
S(9, (t, d) => { day(); A(mail, MAILP[0], MAILP[1], SOUTH - 0.6, WALK); face(mail, 'smile'); wave(mail, t, 'L', 0.8); bw(zara, 33.4, -3.4, t, { down: 0.3, y: ROAD }); push([28.8, 4.2, -0.6, 35.6, 3.8, -9.6, 40], [29.4, 4.2, -1.2, 35.6, 3.8, -9.6, 40], t, d); });
// 10 Morning, kids! Mind the letters! Mind the... oh, never mind.
const mailUp = (t, k) => { A(mail, MAILP[0], MAILP[1], SOUTH - 0.6, WALK); face(mail, 'smile'); LETTERS.visible = true; mail.aR.sh.rotation.set(-2.75 * k, 0, 0.12 + 0.1 * k); mail.aR.el.rotation.set(-0.12 * k, 0, 0); mail.neck.rotation.x = -0.15 * k; };
S(10, (t, d, w) => { day(); const k = 1 - ramp(t, w('never') - 0.1, 0.5); mailUp(t, 0.15 + 0.85 * k); if (t > w('never')) face(mail, 'sad'); bw(zara, 34.4, -3.4, t, { down: 0.3, y: ROAD }); bw(k1, 28.0, 0.6, t, { ph: 0.4, y: ROAD }); bw(k2, 31.6, 3.0, t, { ph: 0.9, y: ROAD }); bw(dash, 22.6, -9.3, t, { ph: 0.2 });
  push([44, 5.0, -4.0, 35.6, 4.2, -9.4, 50], [43.6, 5.0, -4.4, 35.6, 4.2, -9.4, 50], t, d); });
// 11 By ten, I was sick of it. Five years of only seeing where I'd been, and never where I was going.
S(11, (t, d) => { day(); bw(milo, 2, 1.4, t, { face: 'flat', down: 0.25 }); bw(k3, 7, -2.8, t, { ph: 0.6 }); cw(milo, t, d, { dist: 8.2, yaw: 0.25, h: 4.6, ty: -0.2, push: 0.6 }); });
S(11, (t, d) => { day(); bw(milo, 5.4, 1.4, t + 2.4, { face: 'flat', down: 0.25 }); const p = milo.root.position; cam([p.x - 5.4, 4.5, p.z + 1.2, p.x + 50, 6.0, -13, 46]); }, 'never');
// 12 So I made a plan. One morning, halfway down the street, I would turn around. Just once. Just to see.
S(12, (t, d) => { mood('dusk'); shadowHalf = 30; A(milo, -24.4, -16.8, SOUTH + 0.5, PORCH); face(milo, 'flat'); milo.neck.rotation.y = 0.15; cu(milo, t, d, { dist: 8.2, yaw: 0.3, ty: -0.4, push: 0.6 }); });
S(12, (t, d) => { mood('dusk'); shadowHalf = 70; push([-30, 30, 22, 30, 0, -8, 50], [-26, 30, 20, 34, 0, -8, 50], t, d); }, 'halfway');
S(12, (t, d) => { mood('dusk'); shadowHalf = 30; A(milo, -24.4, -16.8, SOUTH + 0.5, PORCH); face(milo, 'happy'); milo.neck.rotation.y = 0.15 + 0.25 * sin(t * 2.2); cu(milo, t, d, { dist: 6.8, yaw: 0.35, ty: -0.2, push: 0.4 }); }, 'Just');
// 13 The morning I picked was Mochi's first day of school.
const MOCHI_DOOR = [-25.3, -17.6];
const onPorch = (mf = 'flat', cf = 'shock') => { A(mochi, MOCHI_DOOR[0], MOCHI_DOOR[1], SOUTH, PORCH); face(mochi, cf); A(milo, MOCHI_DOOR[0] + HG, MOCHI_DOOR[1], SOUTH, PORCH); face(milo, mf); milo.aL.sh.rotation.z = -0.01; mochi.aR.sh.rotation.z = 0.01; };
S(13, (t, d) => { day(); onPorch('smile', 'smile'); push([-13.0, 9.0, 3.4, -23.0, 4.0, -17.4, 46], [-13.8, 8.8, 2.6, -23.0, 4.0, -17.4, 46], t, d); });
// 14 She stood on our doorstep in her brand new red shoes, and she would not move.
S(14, (t, d) => { day(); A(mochi, MOCHI_DOOR[0], MOCHI_DOOR[1], SOUTH, PORCH); face(mochi, 'smile'); push([-23.6, 5.0, -6.6, -25.3, 4.4, -17.6, 44], [-23.8, 4.9, -7.6, -25.3, 4.4, -17.6, 44], t, d); });
S(14, (t, d) => { day(); A(mochi, MOCHI_DOOR[0], MOCHI_DOOR[1], SOUTH, PORCH); face(mochi, 'smile'); cam([-23.2, 2.8, -13.4, -25.3, 1.5, -17.4, 44]); }, 'red');
S(14, (t, d) => { day(); A(mochi, MOCHI_DOOR[0], MOCHI_DOOR[1], SOUTH, PORCH); face(mochi, 'shock'); for (const [l, s] of [[mochi.aR, 1], [mochi.aL, -1]]) l.sh.rotation.set(-0.15, 0, s * 0.03); mochi.body.rotation.z = sin(t * 30) * 0.012; cu(mochi, t, d, { dist: 7.2, yaw: 0.2, ty: -0.2, push: 0.5 }); }, 'would');
// 15 What if I fall? What if there's a hole? I can't see where I'm going!
S(15, (t, d) => { day(); A(mochi, MOCHI_DOOR[0], MOCHI_DOOR[1], SOUTH, PORCH); face(mochi, 'shock'); for (const [l, s] of [[mochi.aR, 1], [mochi.aL, -1]]) { l.sh.rotation.set(-0.35 + 0.08 * sin(t * 14 + s), 0, s * 0.25); l.el.rotation.set(-0.5, 0, 0); } mochi.neck.rotation.x = -0.1; cu(mochi, t, d, { dist: 7.4, yaw: 0.15, ty: -0.3, push: 0.4 }); });
S(15, (t, d) => { day(); A(mochi, MOCHI_DOOR[0], MOCHI_DOOR[1], SOUTH, PORCH); face(mochi, 'shock'); mochi.neck.rotation.x = 0.36 * ramp(t, 0.05, 0.3); for (const [l, s] of [[mochi.aR, 1], [mochi.aL, -1]]) l.sh.rotation.set(-0.2, 0, s * 0.35); cam([-19.6, 5.0, -13.8, -25.3, 3.6, -17.6, 46]); }, 'hole');
// 16 I knew exactly how she felt. So I took her hand.
S(16, (t, d) => { day(); onPorch('smile', 'shock'); milo.neck.rotation.y = -0.35; push([-23.3, 5.4, -6.4, -23.3, 4.0, -17.6, 50], [-23.3, 5.3, -7.2, -23.3, 4.0, -17.6, 50], t, d); });
S(16, (t, d) => { day(); onPorch('smile', 'smile'); const k = ramp(t, 0.05, 0.45); milo.aL.sh.rotation.set(-0.24 * k, 0, -0.01); mochi.aR.sh.rotation.set(-0.24 * k, 0, 0.01); milo.aL.el.rotation.x = -0.08 * k; mochi.aR.el.rotation.x = -0.08 * k; cam([-23.3, 4.2, -10.8, -23.3, 3.0, -17.6, 40]); }, 'took');
// 17 Don't look at your feet. Look at the house. I'll watch out for the lamp posts.
S(17, (t, d) => { day(); onPorch('smile', 'smile'); holdHands(); milo.neck.rotation.y = -0.35; cu(milo, t, d, { dist: 7.4, yaw: -0.3, ty: -0.2, push: 0.4 }); });
S(17, (t, d) => { day(); onPorch('smile', 'happy'); const k = sm(Math.min(1, t / 0.6)); milo.root.rotation.y = lerp(SOUTH, PI, k); mochi.root.rotation.y = lerp(SOUTH, PI, k); milo.root.position.z += 0.45 * sin(PI * k); for (const l of [milo.aR, milo.aL, mochi.aR, mochi.aL]) l.sh.rotation.z = 0; if (k >= 1) holdHands2(); mochi.neck.rotation.x = -0.18 * k; push([-23.3, 6.0, -6.8, -23.3, 4.6, -18.4, 50], [-23.3, 5.9, -7.6, -23.3, 4.6, -18.4, 50], t, d); }, 'house');
// 18 And since I'd promised, I had to look up too.
S(18, (t, d) => { day(); pair(-14, t, { mf: 'flat', md: lerp(0.3, -0.06, ramp(t, d * 0.45, 0.6)), cf: 'happy' }); cw(milo, t, d, { dist: 11, yaw: -0.35, h: 4.0, ty: -0.5, tz: -1.8, fov: 46, push: 0.4 }); });
// 19 That's when I saw them.
S(19, (t, d) => { day(); pair(-14, t + 2.4, { mf: t > 0.35 ? 'shock' : 'flat', md: -0.06, cf: 'happy' }); cw(milo, t, d, { dist: 6.6, yaw: 0.25, h: 4.7, push: 0.7 }); });
// 20 Mom was out on our doorstep in her dressing gown. Grandma was in her nightcap. Both of them waving.
S(20, (t, d) => { day(); door('momgown', t); door('granpj', t); push([-12, 5.2, 0.4, -26.2, 4.1, -17.4, 22], [-12.6, 5.2, 0.0, -26.2, 4.1, -17.4, 20], t, d); });
S(20, (t, d) => { day(); door('momgown', t); door('granpj', t); cu(granpj, t, d, { dist: 9.0, yaw: -0.5, ty: -0.2, push: 0.4 }); }, 'Grandma');
S(20, (t, d) => { day(); door('momgown', t); door('granpj', t); push([-23.5, 5.0, -4.4, -23.9, 4.0, -17.4, 44], [-23.6, 4.9, -5.4, -23.9, 4.0, -17.4, 44], t, d); }, 'Both');
// 21 Next door, Zara's mom, in her pyjamas. Across the street, Dash's dad, in his bathrobe. The baker, in his apron.
S(21, (t, d) => { day(); door('zmom', t); push([-45, 5.0, -7.0, -50, 4.1, -17.4, 34], [-45.4, 5.0, -7.6, -50, 4.1, -17.4, 32], t, d); });
S(21, (t, d) => { day(); door('ddad', t); push([-17.6, 5.0, 7.4, -22, 4.1, 17.4, 34], [-17.9, 5.0, 8.0, -22, 4.1, 17.4, 32], t, d); }, 'Across');
S(21, (t, d) => { day(); door('baker', t); push([14.6, 4.0, -9.4, 11, 3.2, -18.2, 36], [14.4, 4.0, -10.2, 11, 3.2, -18.2, 34], t, d); }, 'baker');
// 22 Every doorstep on the street. Every grown-up, watching one small face get smaller and smaller, all the way to the gate.
S(22, (t, d) => { day(); shadowHalf = 70; doorsteps(t); crowd(t + 24, [dash, zara], -16); pair(-2, t, { mf: 'happy', cf: 'happy' }); const cx = lerp(-12, -52, sm(t / d)); cam([cx, 5.6, 3.0, cx - 7, 4.0, -17.4, 42]); });
S(22, (t, d) => { day(); shadowHalf = 50; door('momgown', t, { side: 'L' }); door('granpj', t); pair(14, t, { mf: 'smile', cf: 'happy' }); const f = lerp(26, 18, sm(t / d)); cam([-26.0, 6.1, -16.6, 16, 2.8, -0.6, f]); }, 'watching');
// 23 They'd been out there every morning for five years. And I'd been watching my feet.
S(23, (t, d, w) => { day(); pair(4, t, { mf: t > w('watching') ? 'happy' : 'smile', md: -0.04, cf: 'happy' }); cw(milo, t, d, { dist: 7.2, yaw: 0.2, h: 4.7, push: 0.6 }); });
// 24 Milo. Everybody's waving at us.
S(24, (t, d) => { day(); pair(9.4, t, { mf: 'happy', cf: 'happy' }); mochi.neck.rotation.y = 0.35; cw(mochi, t, d, { dist: 7.0, yaw: -0.2, h: 4.7, push: 0.4 }); });
// 25 So we waved back. The whole way.
S(25, (t, d) => { day(); shadowHalf = 40; pair(12, t, { mf: 'happy', cf: 'happy' }); const k = ramp(t, 0.05, 0.4); wave(milo, t, 'R', k); wave(mochi, t, 'L', k, 1.3); doorsteps(t, ['momgown', 'granpj', 'pellpj']); cw(milo, t, d, { dist: 18, yaw: -0.25, h: 4.6, ty: 0.6, tz: -2, fov: 50, push: 0.8 }); });
// 26 Dash walked into the lamp post. He waved at that too.
S(26, (t, d) => { day(); dashBump(t, 0.95, 42, { wave: true }); push([35.6, 4.4, -1.0, 40.2, 3.4, -7.6, 42], [35.9, 4.4, -1.4, 40.2, 3.4, -7.6, 42], t, d); });
S(26, (t, d) => { day(); A(dash, 40.6, -7.9, EAST - 0.45, WALK); face(dash, 'smile'); wave(dash, t, 'R', ramp(t, 0.05, 0.3)); dash.neck.rotation.y = 0.15; cu(dash, t, d, { dist: 8.4, yaw: -0.9, ty: -0.3, push: 0.4 }); }, 'waved');
// 27 At the gate, everybody turns around. That's the other half of the rule.
// a kid reaching the gate along the sidewalk (backwards), turning to face the school, walking in
function gateIn(c, t, t0, o = {}) { const xa = GX - 2.2 + (o.dx ?? 0), za = -9.0, tw = t - t0;
  if (tw < 0) { A(c, xa + BV * tw, za, WEST, WALK); walkP(c, -t, BF, BA); c.neck.rotation.x = 0.25; face(c, 'flat'); return; }
  const tr = Math.min(1, tw / 0.55), fw = Math.max(0, tw - 0.55), s = 1.9 * fw, z = za - s;
  A(c, xa + (GX - xa) * Math.min(1, s / 1.4), z, s > 0 ? -PI : lerp(WEST, -PI, sm(tr)), z < -10.8 ? SPATH : WALK); if (s > 0) walkP(c, fw, 4.8, 0.32); face(c, o.face ?? 'happy'); }
S(27, (t, d) => { day(); shadowHalf = 34; gateIn(zara, t, 0.2); gateIn(k1, t, 3.0, { dx: -0.5 }); bw(k2, GX - 12, -9.0, t, { ph: 0.4 }); push([GX - 9.5, 7.0, 0.4, GX, 3.0, -12, 48], [GX - 9.0, 6.8, 0.0, GX, 3.0, -12, 48], t, d); });
S(27, (t, d) => { day(); gateIn(k2, t, 0.5, { face: 'happy' }); push([GX - 3.6, 4.4, -17.8, GX - 2.2, 3.0, -9.0, 44], [GX - 3.6, 4.4, -17.2, GX - 2.2, 3.0, -9.0, 44], t, d); }, 'other');
// 28 Mochi let go of my hand and ran up the path. She didn't look scared at all.
const MG = [GX + 1.4, -9.0];
S(28, (t, d) => { day(); const tg = 0.45, r = Math.max(0, t - tg); A(milo, MG[0], MG[1], SOUTH, WALK); face(milo, 'happy');
  const run = Math.max(0, r - 0.4), z = MG[1] - 2.8 * run, x0 = MG[0] - HG - 0.7 * ramp(r, 0, 0.3); A(mochi, lerp(x0, GX - 1.2, sm(Math.min(1, Math.max(0, -9.4 - z) / 1.6))), z, t < tg ? SOUTH : lerp(SOUTH, -PI, sm(Math.min(1, r / 0.4))), z < -10.8 ? SPATH : WALK);
  if (t < tg) holdHands(); else milo.aL.sh.rotation.set(-0.24 * (1 - ramp(r, 0, 0.3)), 0, -0.01 - 0.08 * ramp(r, 0.25, 0.3)); if (run > 0) runP(mochi, run, 11); face(mochi, 'happy');
  push([GX - 1.0, 5.2, -19.0, GX - 1.2, 2.8, -9, 50], [GX - 1.0, 5.0, -18.4, GX - 1.2, 2.8, -9, 50], t, d); });
S(28, (t, d) => { day(); const z = Math.max(-15.9, -12.8 - 2.6 * t); A(mochi, GX - 1.2, z, -PI, SPATH); runP(mochi, t + 1, 11); face(mochi, 'happy'); cam([GX + 5.5, 4.8, -18.6, GX - 1.2, 3.0, z, 50]); }, "didn't");
// 29 Five years I'd waited to turn around. And at the gate, I took one more step backwards. Just one.
S(29, (t, d) => { day(); A(milo, MG[0], MG[1], SOUTH, WALK); face(milo, 'smile'); cu(milo, t, d, { dist: 9.5, yaw: 0.1, ty: -0.8, push: 0.8 }); });
S(29, (t, d, w) => { day(); const ts = w('step') - 0.2, k = sm(Math.min(1, Math.max(0, (t - ts) / 0.7))); A(milo, MG[0], MG[1] - 1.3 * k, SOUTH, WALK); if (k > 0 && k < 1) walkP(milo, -(t - ts) * 1.6, BF, 0.3); face(milo, 'happy'); push([MG[0] + 0.3, 3.6, 0.8, MG[0], 4.8, -11, 48], [MG[0] + 0.3, 3.7, 0.2, MG[0], 4.8, -11, 48], t, d); }, 'And');
S(29, (t, d) => { day(); A(milo, MG[0], MG[1] - 1.3, SOUTH, WALK); face(milo, 'happy'); milo.neck.rotation.z = 0.06; cu(milo, t, d, { dist: 6.6, yaw: 0.05, ty: 0, push: 0.5 }); }, 'Just');
// 30 Way down at the end of the street, on the very last doorstep, stood Mister Pell, in his slippers.
S(30, (t, d) => { day(); shadowHalf = 40; door('pellpj', t, { face: 'happy', side: 'L' }); door('zmom', t); door('momgown', t); door('granpj', t); push([-72.4, 6.5, 6, -72.4, 4.2, -17.4, 36], [-72.4, 6.5, 6, -72.4, 4.2, -17.4, 14], t, d, eo); });
S(30, (t, d) => { day(); door('pellpj', t, { face: 'happy', side: 'L' }); cam([-69.2, 3.0, -12.6, -72.4, 1.6, -17.2, 44]); }, 'slippers');
// 31 Mister Pell doesn't have any kids. He waved at every single one of us anyway, until the last kid was through the gate.
S(31, (t, d) => { day(); door('pellpj', t, { face: 'smile', side: 'L' }); cu(pellpj, t, d, { dist: 8.6, yaw: 0.35, ty: -0.4, push: 0.5 }); });
S(31, (t, d) => { day(); gateIn(k4, t, 0.3, { face: 'smile' }); push([GX - 1.5, 4.6, -18.6, GX - 2.0, 3.0, -9.0, 44], [GX - 1.5, 4.6, -18.0, GX - 2.0, 3.0, -9.0, 44], t, d); }, 'until');
S(31, (t, d) => { day(); const k = 1 - ramp(t, 0.35, 0.8); door('pellpj', t, { face: 'smile', side: 'L', k: Math.max(0.001, k) }); if (k < 0.01) resetArm(pellpj.aL, -1); cu(pellpj, t, d, { dist: 7.6, yaw: 0.35, ty: -0.2, push: 0.3 }); }, 'gate');
function resetArm(l, s = 1) { l.sh.rotation.set(0, 0, s * 0.09); l.el.rotation.set(0, 0, 0); }
// 32 Then he ran inside for his shoes. He's our teacher. He was eleven minutes late.
S(32, (t, d) => { day(); const r = ramp(t, 0.05, 0.3), u = Math.max(0, t - 0.3); A(pellpj, -73.1, -17.4 - Math.min(0.4, 1.4 * u), lerp(0.25, PI, r), PORCH); face(pellpj, 'shock'); if (u > 0) walkP(pellpj, u, 13, 0.55); H_PELL.door.rotation.y = 1.4 * ramp(t, 0.1, 0.45); PELL_HALL.visible = true;
  push([-79.6, 5.6, -8.6, -73.6, 4.0, -18.6, 46], [-79.4, 5.6, -9.2, -73.6, 4.0, -18.6, 46], t, d); });
S(32, (t, d) => { day(); SLIP.forEach(s => s.visible = false); const x = 40 + 6.5 * t; A(pellpj, x, -2.0, EAST, ROAD); runP(pellpj, t, 12); face(pellpj, 'shock'); cam([x + 10, 4.2, 5.6, x, 3.6, -2.0, 40]); }, 'teacher');
S(32, (t, d) => { day(); setSchoolClock(9, 11); push([GX, 16.9, -11.5, GX, 16.9, -20.7, 26], [GX, 16.9, -12.5, GX, 16.9, -20.7, 26], t, d); }, 'eleven');
// 33 Good morning, everyone. Nobody say a word.
const LINEUP = [[mochi, GX - 2.25, -15.5], [milo, GX + 2.25, -15.4], [zara, GX - 2.25, -12.9], [dash, GX + 2.25, -12.8]];
function lineup(f = 'smile') { LINEUP.forEach(([c, x, z]) => { A(c, x, z, NORTH, SPATH); face(c, f); c.aR.sh.rotation.z = 0.02; c.aL.sh.rotation.z = -0.02; }); }
function pellTop(t) { SLIP.forEach(s => s.visible = false); A(pellpj, GX, TOPZ, SOUTH, STEPY); face(pellpj, 'flat'); pellpj.body.rotation.x = 0.08 + 0.05 * sin(t * 7); pellpj.neck.rotation.x = 0.05; return pellpj; }
S(33, (t, d) => { day(); setSchoolClock(9, 11); pellTop(t); lineup(); cu(pellpj, t, d, { dist: 9.0, yaw: 0.15, ty: -0.6, push: 0.4 }); });
S(33, (t, d) => { day(); setSchoolClock(9, 12); pellTop(t); if (_T > LN[33].end + 0.25) face(pellpj, 'smile'); lineup('smile'); push([GX + 0.2, 5.6, -10.2, GX, 4.9, -19.3, 46], [GX + 0.2, 5.6, -10.9, GX, 4.9, -19.3, 46], t, d); }, 'Nobody');
