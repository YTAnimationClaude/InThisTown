// ====================== THE DOOR NOBODY OPENS: shots cut on the narration's word timings ======================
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
const sunFrom = (dx, dy, dz) => sun.position.set(sun.target.position.x + dx, dy, sun.target.position.z + dz);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
function md(name, flash = 0) { mood(name, flash); }
// ---------- the house: cameras in house coordinates (room A = house coordinates), or in room B's own coordinates ----------
const hc = (v) => [v[0] + OX, v[1], v[2], v[3] + OX, v[4], v[5], v[6]];
const bc = (v) => { const [a, b] = toW(RB, v[0], v[2]), [c2, d] = toW(RB, v[3], v[5]); return [a, v[1], b, c2, v[4], d, v[6]]; };
const indoorSun = () => sunFrom(3, 70, 6);
const hcam = (v) => { cam(hc(v)); indoorSun(); };
const hpush = (a, b, t, d, f = sm) => hcam(mixv(a, b, f(t / d)));
const bpush = (a, b, t, d, f = sm) => { cam(bc(mixv(a, b, f(t / d)))); indoorSun(); };
const hcu = (c, t, d, o = {}) => { cu(c, t, d, o); indoorSun(); };
function sit(c, R, seat, f = 'smile') { const [x, z, ry] = SEATS[seat]; const [wx, wz] = toW(R, x, z); A(c, wx, wz, ry + R.ry, 0.04); sitP(c, 1.5); face(c, f); if (c.body.userData.tail) c.body.userData.tail.visible = false; return c; }
function eat(c, t, ph = 0) { const s = sin(t * 2.3 + ph); c.aR.sh.rotation.set(-1.42 - 0.06 * s, 0, -0.1); c.aR.el.rotation.set(-0.6 + 0.08 * s, 0, 0); c.neck.rotation.x = 0.26 + 0.05 * s; }
// Mom, Grandma and Mochi at a table; Mochi sways to her spaghetti song
function family(R, t, o = {}) { sit(mom, R, 'mom', o.mf || 'smile'); sit(gran, R, 'gran'); sit(mochi, R, 'mochi', o.kf || 'happy');
  if (o.eat !== false) { eat(mom, t, 0); eat(gran, t, 1.7); eat(mochi, t, 3.1); } mochi.neck.rotation.z = sin(t * 4.2) * 0.12;
  if (o.milo) { sit(milo, R, 'milo', o.milof || 'smile'); if (o.miloEat !== false) eat(milo, t, 2.4); } }
// standing up from / sitting down at the table: k = 0 seated .. 1 standing, chair pulled back with him
function miloRise(k, f = 'flat') { const [x, z] = SEATS.milo, kk = sm(k); RA.chairs.milo.position.z = z + 2.3 * sm(Math.min(1, k * 2)); A(milo, OX + x, z + 0.9 * kk, PI, 0.04 * (1 - kk)); face(milo, f);
  for (const l of [milo.lR, milo.lL]) { l.sh.rotation.x = -1.5 * (1 - kk); l.el.rotation.x = 1.5 * (1 - kk); } milo.body.rotation.x = 0.25 * sin(kk * PI); }
const DOORX = OX - 33.15;                                        // the hallway face of the plain door
const openDoor = (a) => { PDOOR.rotation.y = -a; };
const keyTurn = (k) => { PKEY.visible = true; PKEY.rotation.x = -PI / 2 * k; };
// Milo in the hallway, facing the plain door
function atDoor(x, z = 4.1, f = 'flat') { A(milo, x, z, -PI / 2, 0); face(milo, f); return milo; }
const walkHall = (t, x0, x1, d, z = 4.3, f = 'flat') => { const k = Math.min(1, t / d); A(milo, lerp(x0, x1, k), z, -PI / 2, 0); if (k < 1) walkP(milo, t, 5, 0.32); face(milo, f); };
const drawerOut = (k) => { RA.drawer.position.x = 10.62 - 1.8 * sm(k); };
const kids = (zf = 'smile', df = 'smile', mf = 'smile') => { A(zara, -65.0, -8.4, 0.35, 0.3); face(zara, zf); A(milo, -61.5, -7.8, 0, 0.3); face(milo, mf); A(dash, -58.0, -8.4, -0.35, 0.3); face(dash, df); };
const street = () => { md('day'); shadowHalf = 40; };

// 0 In this town, every house has one door that nobody opens.
S(0, (t, d) => { street(); push([-44, 11, 18, -46, 5, -24, 54], [-44, 10, 14, -46, 5, -24, 54], t, d); });
S(0, (t, d) => { street(); push([-88, 6.0, -8.0, -62, 4.6, -20, 48], [-85, 6.0, -8.5, -59, 4.6, -20, 48], t, d); }, 'door');
S(0, (t, d) => { hm('home'); hpush([-15.2, 5.4, 4.2, -33.3, 4.2, 4, 38], [-17.2, 5.2, 4.1, -33.3, 4.2, 4, 38], t, d); }, 'nobody');
// 1 Not the front door. Just one plain door, somewhere inside, that always stays shut.
S(1, (t, d) => { street(); push([-23.6, 4.8, -10.5, -24, 4.6, -20, 40], [-23.7, 4.7, -12, -24, 4.6, -20, 40], t, d); });
S(1, (t, d) => { hm('home'); atDoor(OX - 25.5, 2.9, 'smile'); hpush([-14.6, 7.4, 5.6, -33.3, 4.0, 4, 44], [-15.6, 7.2, 5.5, -33.3, 4.0, 4, 44], t, d); }, 'Just');
S(1, (t, d) => { hm('home'); hpush([-21.5, 4.6, 4.3, -33.3, 4.6, 4, 44], [-22.5, 4.6, 4.2, -33.3, 4.6, 4, 44], t, d); }, 'always');
// 2 Ours was at the end of the hallway, past the coat hooks. No sign. No number. No window.
S(2, (t, d) => { hm('home'); hpush([-14.8, 7.2, 1.6, -33, 3.8, 5.2, 50], [-15.6, 7.0, 1.8, -33, 3.8, 5.2, 50], t, d); });
S(2, (t, d) => { hm('home'); hpush([-14.6, 5.4, 1.4, -20, 5.4, 7.2, 50], [-15.6, 5.4, 1.4, -21, 5.4, 7.2, 50], t, d); }, 'past');
S(2, (t, d) => { hm('home'); hpush([-22.0, 5.4, 3.6, -33.3, 4.6, 4.1, 46], [-23.0, 5.4, 3.7, -33.3, 4.6, 4.1, 46], t, d); }, 'No', 0);
S(2, (t, d) => { hm('home'); hpush([-24.2, 5.0, 5.4, -33.3, 4.4, 3.8, 46], [-24.8, 5.0, 5.3, -33.3, 4.4, 3.8, 46], t, d); }, 'No', 1);
S(2, (t, d) => { hm('home'); hpush([-24.5, 2.4, 4.0, -33.3, 4.6, 4, 46], [-25.3, 2.4, 4.0, -33.3, 4.6, 4, 46], t, d); }, 'No', 2);
// 3 Mom dusted it every Saturday. Grandma hung her coat on its handle. And nobody ever talked about it.
S(3, (t, d) => { hm('home'); A(mom, DOORX + 3.9, 4.4, -PI / 2, 0); face(mom, 'smile'); DUSTER.visible = true; const s = sin(t * 7); mom.aR.sh.rotation.set(-2.05 + 0.22 * s, 0, -0.05); mom.aR.el.rotation.set(-0.3, 0, 0); mom.neck.rotation.x = -0.15;
  hpush([-20.0, 8.6, 1.4, -31.0, 4.0, 4.6, 50], [-20.6, 8.5, 1.5, -31.0, 4.0, 4.6, 50], t, d); });
S(3, (t, d) => { hm('home'); GCOAT.visible = true; const x = DOORX + 3.0 + 4.5 * sm(Math.max(0, t - 0.3) / (d - 0.3)); A(gran, x, 3.4, PI / 2, 0); if (t > 0.3) walkP(gran, t, 4, 0.28); face(gran, 'smile');
  hpush([-19.4, 7.6, 5.6, -31.6, 3.6, 4.4, 50], [-19.2, 7.6, 5.6, -31.6, 3.6, 4.4, 50], t, d); }, 'Grandma');
S(3, (t, d) => { hm('home'); family(RA, t, { milo: true }); hpush([9.6, 6.6, -4.9, -14, 3.8, 4.2, 50], [9.3, 6.5, -4.7, -14, 3.8, 4.2, 50], t, d); }, 'nobody');
// 4 Zara's family had one in the kitchen.
S(4, (t, d) => { street(); kids(); zara.aL.sh.rotation.set(-0.9, 0, -0.2); push([-61.5, 5.0, 4.5, -61.5, 3.6, -8.4, 58], [-61.5, 4.9, 3.6, -61.5, 3.6, -8.4, 58], t, d); });
// 5 We painted over ours. You can't even see the edges anymore.
S(5, (t, d) => { street(); kids('happy'); zara.aL.sh.rotation.set(-1.1 + 0.15 * sin(t * 5), 0, -0.25); zara.aL.el.rotation.x = -0.5; cu(zara, t, d, { dist: 7.4, yaw: -0.1 }); });
// 6 Dash's was under the stairs.
S(6, (t, d) => { street(); kids('smile', 'smile'); cu(dash, t, d, { dist: 7.4, yaw: 0.1 }); });
// 7 Ours has a doormat. It's on the other side.
S(7, (t, d) => { street(); kids('smile', 'smile'); dash.neck.rotation.z = 0.12; cu(dash, t, d, { dist: 6.8, yaw: 0.1 }); });
S(7, (t, d) => { street(); kids('shock', 'smile', 'shock'); push([-62.6, 5.0, 2.4, -62.6, 4.2, -8.2, 46], [-62.6, 4.9, 1.8, -62.6, 4.2, -8.2, 46], t, d); }, 'other');
// 8 I asked Grandma once what was behind ours.
const askGran = (f = 'smile') => { sit(gran, RA, 'gran', 'smile'); A(milo, OX - 4.6, 1.7, 3.0, 0); face(milo, f); };
S(8, (t, d) => { hm('home'); askGran(); hpush([2.8, 5.8, 7.4, -4.3, 3.8, -0.2, 50], [2.5, 5.7, 6.9, -4.3, 3.8, -0.2, 50], t, d); });
// 9 The rest of the house, dear.
S(9, (t, d) => { hm('home'); askGran(); gran.neck.rotation.y = -0.35; hcu(gran, t, d, { dist: 7, yaw: -0.55, push: 0.4 }); });
// 10 She always said that. She never said whose house.
S(10, (t, d) => { hm('home'); askGran(); gran.neck.rotation.y = -0.35; hcu(gran, t, d, { dist: 6.4, yaw: -0.55, push: 0.4 }); });
S(10, (t, d) => { hm('home'); askGran('flat'); milo.neck.rotation.y = -0.5; hpush([-1.5, 5.6, 5.0, -33.3, 4.2, 4, 40], [-2.2, 5.6, 4.8, -33.3, 4.2, 4, 40], t, d); }, 'never');
// 11 But I had counted. From the street, our house had four windows across the front.
S(11, (t, d) => { hm('home'); A(milo, OX + 2, 5.5, PI, 0); face(milo, 'flat'); milo.neck.rotation.x = -0.1; hcu(milo, t, d, { dist: 7.2, yaw: 0.25, push: 0.5 }); });
const counts = (t) => { A(milo, -24, -8.0, PI, 0.3); face(milo, 'flat'); milo.aR.sh.rotation.set(-2.1, 0, 0.35 + 0.25 * sin(t * 1.6)); milo.neck.rotation.x = -0.2; };
S(11, (t, d) => { street(); counts(t); push([-24, 5.0, 22, -24, 6.4, -20, 66], [-24, 5.0, 20.5, -24, 6.4, -20, 66], t, d); }, 'From');
// 12 From the inside, I could only ever find three.
S(12, (t, d) => { hm('home'); A(milo, OX + 0.5, 6.4, PI, 0); face(milo, 'flat'); milo.aR.sh.rotation.set(-2.0, 0, 0.5 - 0.35 * sm(t / d)); hpush([1, 6.6, 17.5, 0, 5.6, -10, 62], [1, 6.6, 16.5, 0, 5.6, -10, 62], t, d); });
// 13 Somewhere in our house, there was a window that nobody ever looked out of.
S(13, (t, d) => { hm('home'); atDoor(OX - 27.0, 3.1, 'flat'); hpush([-14.8, 3.2, 5.4, -33.3, 5.8, 4.2, 46], [-16.4, 3.3, 5.3, -33.3, 5.8, 4.2, 46], t, d); });
// 14 So I went looking for the key. It wasn't on Mom's key ring. It wasn't in Grandma's sewing tin.
S(14, (t, d) => { hm('home'); walkHall(t, OX - 15, OX - 21, d * 1.1, 4.4, 'flat'); milo.neck.rotation.y = sin(t * 2.2) * 0.4; hcam([-28.5, 5.6, 2.2, -18, 4.0, 4, 46]); });
S(14, (t, d) => { hm('home'); A(milo, OX - 22.4, 4.4, -0.45, 0); face(milo, 'flat'); milo.neck.rotation.x = -0.1; hpush([-26.8, 5.4, 2.8, -23.9, 4.4, 7.0, 44], [-26.4, 5.3, 3.2, -23.9, 4.4, 7.0, 44], t, d); }, 'key', 1);
S(14, (t, d) => { hm('home'); A(milo, OX + 9.3, -2.3, PI / 2, 0); face(milo, 'sad'); milo.neck.rotation.x = 0.45; hpush([10.2, 7.4, -0.2, 11.6, 3.8, -2.25, 44], [10.6, 7.0, -0.6, 11.6, 3.8, -2.25, 44], t, d); }, 'sewing');
// 15 It was in the junk drawer, taped under the pizza menu, with a little tag in Mom's handwriting.
S(15, (t, d) => { hm('home'); drawerOut(ramp(t, 0.15, 0.7)); A(milo, OX + 7.7, -4, PI / 2, 0); face(milo, 'flat'); const k = ramp(t, 0.0, 0.4); milo.aR.sh.rotation.set(-1.34 * k, 0, 0); milo.aL.sh.rotation.set(-1.34 * k, 0, 0);
  hpush([7.6, 6.2, 3.6, 9.6, 2.8, -4.4, 48], [7.8, 6.0, 3.2, 9.6, 2.8, -4.4, 48], t, d); });
const drawerTop = (t, d, lift, a = [7.9, 6.6, -4.0, 9.85, 2.2, -4.0, 40], b = [8.3, 6.0, -4.0, 9.85, 2.2, -4.0, 40]) => { drawerOut(1); RA.menu.rotation.z = lift; hpush(a, b, t, d); };
S(15, (t, d) => { hm('home'); drawerTop(t, d, 2.2 * ramp(t, 0.3, 0.6)); }, 'taped');
S(15, (t, d) => { hm('home'); drawerTop(t, d, 2.2, [8.7, 4.8, -4.3, 9.75, 2.2, -4.3, 36], [8.9, 4.4, -4.3, 9.75, 2.2, -4.3, 36]); }, 'tag');
// 16 It said, do not.
S(16, (t, d) => { hm('home'); drawerTop(t, d, 2.2, [8.95, 6.0, -4.55, 9.57, 2.2, -4.55, 30], [9.05, 5.5, -4.55, 9.57, 2.2, -4.55, 30]); });
// 17 Thursday was spaghetti night. On spaghetti night, everybody is at the table, and nobody gets up.
const dinnerWide = (t, d) => hpush([11.5, 10.4, 10.8, 0.8, 2.4, -2.4, 54], [11.0, 10.0, 10.2, 0.8, 2.4, -2.4, 54], t, d);
S(17, (t, d) => { hm('dinner'); family(RA, t, { milo: true }); dinnerWide(t, d); });
S(17, (t, d) => { hm('dinner'); family(RA, t, { milo: true }); hcu(mochi, t, d, { dist: 7.4, yaw: -0.35, ty: -0.3, push: 0.4 }); }, 'On');
S(17, (t, d) => { hm('dinner'); family(RA, t, { milo: true }); hpush([-9.5, 9.2, 8.8, 1.6, 2.6, -2.4, 52], [-9.0, 8.9, 8.2, 1.6, 2.6, -2.4, 52], t, d); }, 'everybody');
S(17, (t, d) => { hm('dinner'); family(RA, t, { milo: true, miloEat: false }); milo.neck.rotation.x = 0.05; hcu(milo, t, d, { dist: 7.4, yaw: 0.5, ty: -0.2, push: 0.3 }); }, 'nobody');
// 18 Halfway through, I said I needed the bathroom.
S(18, (t, d) => { hm('dinner'); family(RA, t); miloRise(ramp(t, 0.4, 0.9)); hpush([-5.4, 6.8, 9.6, 1.6, 3.4, 0.6, 50], [-5.0, 6.6, 9.0, 1.6, 3.4, 0.6, 50], t, d); });
// 19 Wash your hands, Milo. With soap.
S(19, (t, d) => { hm('dinner'); family(RA, t, { eat: false }); miloRise(1); mom.neck.rotation.y = -0.45; hcu(mom, t, d, { dist: 7, yaw: -0.35, push: 0.4 }); });
// 20 The hallway was dark. Behind me, I could hear forks, and Mochi humming her spaghetti song.
S(20, (t, d) => { hm('halldark'); walkHall(t, OX - 15.5, OX - 24, d * 1.4); hcam([-31.4, 5.4, 3.0, -19, 4.4, 4.2, 44]); });
S(20, (t, d) => { hm('halldark'); walkHall(t, OX - 21, OX - 28, d * 1.3); hpush([-15.0, 8.6, 5.4, -33, 3.6, 4, 46], [-15.4, 8.5, 5.4, -33, 3.6, 4, 46], t, d); }, 'Behind');
S(20, (t, d) => { hm('dinner'); family(RA, t); RA.chairs.milo.position.z = SEATS.milo[1] + 2.3; hcu(mochi, t, d, { dist: 8, yaw: 0.25, ty: -0.4, push: 0.6 }); }, 'Mochi');
// 21 I put the key in the lock. It turned easily, like it had been waiting.
const reachKey = (k) => { atDoor(DOORX + 2.75, 4.2, 'flat'); milo.aR.sh.rotation.set(-1.45 * k, 0, -0.08 * k); milo.aR.el.rotation.x = -0.1 * k; };
S(21, (t, d) => { hm('halldark'); reachKey(ramp(t, 0.1, 0.5)); keyTurn(0); PKEY.visible = t > 0.45; hpush([-26.6, 7.6, 6.6, -33.0, 3.4, 5.0, 46], [-26.9, 7.5, 6.6, -33.0, 3.4, 5.0, 46], t, d); });
S(21, (t, d) => { hm('halldark'); reachKey(1); keyTurn(ramp(t, 0.15, 0.5)); hpush([-31.6, 4.2, 2.6, -33.05, 3.45, 5.6, 30], [-31.7, 4.1, 2.8, -33.05, 3.45, 5.6, 30], t, d); }, 'turned');
// 22 I opened the door. Just a crack.
const crack = (k) => { openDoor(0.5 * k); BSPILL.intensity = 30 * k; };
S(22, (t, d) => { hm('halldark'); keyTurn(1); atDoor(DOORX + 2.75, 4.2, 'flat'); const k = ramp(t, 0.3, 0.9); milo.aR.sh.rotation.set(-1.4 * (1 - 0.4 * k), 0, -0.08); crack(k); hpush([-23.6, 8.8, 6.6, -33.8, 3.4, 4.6, 48], [-24.0, 8.7, 6.6, -33.8, 3.4, 4.6, 48], t, d); });
S(22, (t, d) => { hm('halldark'); keyTurn(1); crack(1); atDoor(DOORX + 2.75, 4.2, 'shock'); hpush([-29.0, 7.4, 1.4, -34.4, 3.6, 5.6, 44], [-29.4, 7.2, 1.5, -34.4, 3.6, 5.6, 44], t, d); }, 'Just');
// 23 Warm light spilled out, and the smell of spaghetti.
const peek = (f = 'shock') => { A(milo, DOORX + 1.6, 5.0, -PI / 2 - 0.15, 0); face(milo, f); };
S(23, (t, d) => { hm('halldark'); keyTurn(1); crack(1); family(RB, t); peek('shock'); const h = headP(milo); cam([h.x - 5.6, h.y + 0.15, h.z + 1.35 - 0.3 * sm(t / d), h.x, h.y - 0.1, h.z, 38]); indoorSun(); });
// 24 Behind it was a dining room. Our dining room.
const throughGap = (t, d, a = [-33.9, 5.0, 5.75, -52, 3.4, 9.6, 46], b = [-34.4, 4.9, 5.85, -52, 3.4, 9.6, 46]) => hpush(a, b, t, d);
S(24, (t, d) => { hm('dinner'); keyTurn(1); crack(1); family(RB, t); throughGap(t, d); });
S(24, (t, d) => { hm('dinner'); crack(1); family(RB, t); bpush([-9.5, 7.6, 6.2, 4.0, 3.0, -3.0, 50], [-9.0, 7.4, 5.6, 4.0, 3.0, -3.0, 50], t, d); }, 'Our');
// 25 Same rug. Same clock. Same lamp that Grandma won't let anyone touch.
S(25, (t, d) => { hm('dinner'); crack(1); family(RB, t); bpush([-3.0, 3.0, 6.8, -5.6, 0, 3.0, 46], [-3.3, 2.8, 6.4, -5.6, 0, 3.0, 46], t, d); });
S(25, (t, d) => { hm('dinner'); crack(1); family(RB, t); bpush([8.4, 8.4, -0.6, 12.9, 8.4, -4, 36], [8.9, 8.4, -1.0, 12.9, 8.4, -4, 36], t, d); }, 'Same', 1);
S(25, (t, d) => { hm('dinner'); crack(1); family(RB, t); bpush([5.4, 6.2, -2.6, 10.6, 6.4, -7.6, 42], [5.9, 6.2, -3.2, 10.6, 6.4, -7.6, 42], t, d); }, 'Same', 2);
// 26 And at the table, eating spaghetti, was my family.
S(26, (t, d) => { hm('dinner'); crack(1); family(RB, t); throughGap(t, d, [-33.8, 5.2, 5.7, -48, 3.2, 10.6, 50], [-34.2, 5.1, 5.8, -48, 3.2, 10.6, 50]); });
S(26, (t, d) => { hm('dinner'); crack(1); family(RB, t); bpush([-8.2, 9.4, 8.6, 1.4, 2.6, -2.2, 52], [-7.6, 9.0, 8.0, 1.4, 2.6, -2.2, 52], t, d); }, 'family');
// 27 Mom. Grandma. Mochi, humming. Same clothes. Same plates.
S(27, (t, d) => { hm('dinner'); crack(1); family(RB, t); hcu(mom, t, d, { dist: 7, yaw: 0.1, ty: -0.2, push: 0.3 }); });
S(27, (t, d) => { hm('dinner'); crack(1); family(RB, t); hcu(gran, t, d, { dist: 7, yaw: -0.2, ty: -0.2, push: 0.3 }); }, 'Grandma');
S(27, (t, d) => { hm('dinner'); crack(1); family(RB, t); hcu(mochi, t, d, { dist: 7, yaw: 0.2, ty: -0.2, push: 0.3 }); }, 'Mochi');
S(27, (t, d) => { hm('dinner'); crack(1); family(RB, t); bpush([10.4, 8.6, 6.4, 1.0, 2.6, -2.2, 50], [9.8, 8.4, 5.8, 1.0, 2.6, -2.2, 50], t, d); }, 'Same', 0);
S(27, (t, d) => { hm('dinner'); crack(1); family(RB, t); bpush([4.4, 5.6, 1.4, 2.6, 2.4, -1.5, 42], [4.1, 5.3, 1.0, 2.6, 2.4, -1.5, 42], t, d); }, 'Same', 1);
// 28 And one empty chair, with a plate going cold in front of it.
S(28, (t, d) => { hm('dinner'); crack(1); family(RB, t); bpush([1.2, 6.4, 9.6, 1.0, 2.2, 1.0, 44], [1.1, 6.0, 8.6, 1.0, 2.2, 1.0, 44], t, d); });
S(28, (t, d) => { hm('dinner'); crack(1); family(RB, t); bpush([3.4, 4.6, 2.4, 1.0, 2.5, -0.05, 40], [3.0, 4.4, 2.0, 1.0, 2.5, -0.05, 40], t, d); }, 'plate');
// 29 My chair. My plate.
S(29, (t, d) => { hm('dinner'); crack(1); family(RB, t, { eat: false }); bpush([1.0, 7.2, 6.4, 1.0, 2.0, 1.4, 40], [1.0, 6.8, 5.6, 1.0, 2.0, 1.4, 40], t, d); });
S(29, (t, d) => { hm('dinner'); crack(1); family(RB, t, { eat: false }); bpush([1.0, 5.4, 2.6, 1.0, 2.5, -0.05, 36], [1.0, 5.1, 2.2, 1.0, 2.5, -0.05, 36], t, d); }, 'plate');
// 30 Mom?
S(30, (t, d) => { hm('dinner'); keyTurn(1); crack(1); family(RB, t, { eat: false }); peek('flat'); const h = headP(milo); cam([h.x - 5.4, h.y + 0.1, h.z + 1.25, h.x, h.y - 0.05, h.z, 34]); indoorSun(); });
// 31 She looked up. She wasn't surprised at all. She smiled.
S(31, (t, d) => { hm('dinner'); crack(1); family(RB, t, { eat: false }); const k = ramp(t, 0.15, 0.6); mom.neck.rotation.x = 0.3 * (1 - k); mom.aR.sh.rotation.set(-0.1, 0, 0.1); face(mom, 'flat'); hcu(mom, t, d, { dist: 7, yaw: 0, ty: -0.1, push: 0.6 }); });
S(31, (t, d) => { hm('dinner'); crack(1); family(RB, t, { eat: false }); face(mom, 'happy'); hcu(mom, t, d, { dist: 6.2, yaw: 0, ty: -0.05, push: 0.4 }); }, 'smiled');
// 32 There you are. You're late, sweetheart.
S(32, (t, d) => { hm('dinner'); crack(1); family(RB, t, { eat: false }); face(mom, 'happy'); mom.neck.rotation.z = 0.08; hcu(mom, t, d, { dist: 5.8, yaw: 0, ty: -0.05, push: 0.6 }); });
// 33 I shut the door. I locked it. I put the key back under the menu, and I taped it twice.
S(33, (t, d) => { hm('halldark'); keyTurn(1); const k = 1 - ramp(t, 0.05, 0.3); crack(k); atDoor(DOORX + 2.75, 4.2, 'shock'); milo.aR.sh.rotation.set(-1.4 * (1 - k * 0.4), 0, -0.08); hcam([-23.6, 8.8, 6.6, -33.8, 3.4, 4.6, 48]); });
S(33, (t, d) => { hm('halldark'); reachKey(1); keyTurn(1 - ramp(t, 0.1, 0.35)); hcam([-31.7, 4.1, 2.8, -33.05, 3.45, 5.6, 30]); }, 'locked');
S(33, (t, d, wt) => { hm('dinner'); RA.tape[1].visible = t > wt('twice') - 0.1; drawerTop(t, d, 2.2 * (1 - ramp(t, wt('twice') + 0.35, 0.5)), [8.4, 5.0, -4.0, 9.85, 2.2, -4.0, 38], [8.6, 4.8, -4.0, 9.85, 2.2, -4.0, 38]); }, 'put');
// 34 Then I went back to my own table, and I sat down, and I ate.
S(34, (t, d) => { hm('dinner'); family(RA, t); RA.chairs.milo.position.z = SEATS.milo[1] + 2.3; const k = Math.min(1, t / d); A(milo, OX - 12 + 11.9 * k, 4.0 - 0.85 * k, PI / 2 + 0.3, 0); walkP(milo, t, 5, 0.32 * Math.min(1, (1 - k) * 5)); face(milo, 'flat'); hpush([9.8, 7.0, 9.4, -4, 3.6, 2.2, 50], [9.4, 7.0, 9.0, -4, 3.6, 2.2, 50], t, d); });
S(34, (t, d) => { hm('dinner'); family(RA, t); miloRise(1 - ramp(t, 0.05, 0.7)); hpush([7.2, 6.4, 9.6, 1.0, 3.2, 1.2, 48], [7.0, 6.2, 9.0, 1.0, 3.2, 1.2, 48], t, d); }, 'sat');
S(34, (t, d) => { hm('dinner'); family(RA, t, { milo: true, milof: 'flat' }); hcu(milo, t, d, { dist: 7.4, yaw: -0.5, ty: -0.3, push: 0.3 }); }, 'ate');
// 35 Milo? Who were you talking to?
S(35, (t, d) => { hm('dinner'); family(RA, t, { milo: true, milof: 'flat', eat: false }); mochi.neck.rotation.z = 0.15; face(mochi, 'smile'); hcu(mochi, t, d, { dist: 7, yaw: -0.2, ty: -0.2, push: 0.4 }); });
// 36 Nobody.
S(36, (t, d) => { hm('dinner'); family(RA, t, { milo: true, milof: 'flat', miloEat: false }); milo.neck.rotation.x = 0.1; hcu(milo, t, d, { dist: 7.2, yaw: 0.5, ty: -0.15, push: 0.3 }); });
// 37 Grandma didn't look up from her plate.
const granCu = (t, d, o = {}) => hcu(gran, t, d, { dist: 6.6, yaw: -0.45, ty: -0.25, push: 0.3, ...o });
S(37, (t, d) => { hm('dinner'); family(RA, t, { milo: true, milof: 'flat' }); granCu(t, d); });
// 38 Did you lock it, dear?
S(38, (t, d) => { hm('dinner'); family(RA, t, { milo: true, milof: 'flat' }); gran.aR.sh.rotation.set(-1.42, 0, -0.1); gran.aR.el.rotation.set(-0.6, 0, 0); gran.neck.rotation.x = 0.3; granCu(t, d, { dist: 6.2 }); });
// 39 I nodded.
S(39, (t, d) => { hm('dinner'); family(RA, t, { milo: true, milof: 'flat', miloEat: false }); milo.neck.rotation.x = 0.1 + 0.3 * pulse(t, 0.05, 0.5); hcu(milo, t, d, { dist: 7.2, yaw: 0.5, ty: -0.15, push: 0.2 }); });
// 40 Good boy. Now eat up. It's getting cold.
S(40, (t, d) => { hm('dinner'); family(RA, t, { milo: true, milof: 'flat' }); gran.aR.sh.rotation.set(-0.2, 0, 0.1); gran.neck.rotation.set(0.05, -0.25, 0); face(gran, 'smile'); granCu(t, d, { dist: 6.4, yaw: -0.3 }); });
S(40, (t, d) => { hm('halldark'); HALL_SPILL.intensity = 22; UNDER.visible = true; hpush([-16.5, 3.6, 4.2, -33.3, 3.4, 4, 42], [-21.0, 3.0, 4.1, -33.3, 3.2, 4, 42], t, d); }, "It's");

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
const SPK = { dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom }, MILO_TALKS = new Set([30, 36]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the old living room, the hallways, Milo's house) must never show up on the horizon of the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function hreset() { openDoor(0); PKEY.visible = false; PKEY.rotation.x = 0; GCOAT.visible = false; UNDER.visible = false; BSPILL.intensity = 0; DUSTER.visible = false;
  RA.drawer.position.x = 10.62; RA.menu.rotation.z = 0; RA.tape[0].visible = true; RA.tape[1].visible = false; RB.keyIn.visible = false; RB.tape.forEach(x => x.visible = false);
  const [, mz] = SEATS.milo; RA.chairs.milo.position.z = mz; }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset(); skyWall(false); hreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  RA.front.visible = !(camera.position.z > 12.0 && camera.position.x > OX - 14);
  speak(t); farCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(false, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
