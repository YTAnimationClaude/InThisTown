// ====================== TELL THE BEES EVERYTHING: shots cut on the narration's word timings ======================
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
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
function md(name, flash = 0) { mood(name, flash); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// a character talking to a hive (not the line's speaker): mouth and a small nod on a syllable beat
function chatter(c, t, f = 'talk', rate = 7) { const s = sin(t * rate * PI); if (s > 0.15) face(c, f); c.neck.rotation.x += -0.06 * Math.max(0, s); }
const fidget = (c, t, a = 0.25, ph = 0) => { c.aR.sh.rotation.set(-0.35 + sin(t * 2.2 + ph) * a * 0.4, 0, 0.18); c.aL.sh.rotation.set(-0.35 - sin(t * 2.2 + ph) * a * 0.4, 0, -0.18); };

// ---------- the town at dusk: every house has a hive left of its porch steps ----------
const HZ = -13.7, YD = 0, WALK = 0.3;
const HXS = { pell: -78.9, dash: -54.9, milo: -28.9, mail: 165.1 };
// stand beside hive `n`, on its street-right side, turned to it and a little to the street
function teller(c, n, f = 'smile', dx = 2.9, dz = 1.55, ry = -PI / 2 + 0.8) { A(c, HXS[n] + dx, HZ + dz, ry, YD); face(c, f); return c; }
const tellCam = (n, t, d, o = {}) => push([HXS[n] + (o.cx ?? 5.6), o.cy ?? 5.6, o.cz ?? -3.8, HXS[n] + (o.lx ?? 1.3), o.ly ?? 3.6, HZ + 0.2, o.fov ?? 44], [HXS[n] + (o.cx ?? 5.6) - 0.5, (o.cy ?? 5.6) - 0.1, (o.cz ?? -3.8) - 1.3, HXS[n] + (o.lx ?? 1.3), o.ly ?? 3.6, HZ + 0.2, o.fov ?? 44], t, d);
const allHives = (t, k = 1) => { for (const n of ['pell', 'dash', 'milo']) hiveBees(HIVES[n], 7, t + n.length, k); };
// the evening crowd: everybody out at their hive
function evening(t, o = {}) { md('dusk'); shadowHalf = 70; allHives(t);
  teller(t1, 'pell'); chatter(t1, t, 'talk', 5); t1.aR.sh.rotation.set(-0.9, 0, 0.3);
  teller(dash, 'dash'); chatter(dash, t + 0.4, 'smile', 6); teller(t2, 'pell', 'smile', -3.0, 1.2, PI / 2 - 0.8); chatter(t2, t + 1.1, 'talk', 5);
  if (o.milo !== false) { teller(milo, 'milo', 'happy'); chatter(milo, t + 0.7, 'happy', 6); }
  if (o.gran) { A(gran, HXS.milo - 2.6, HZ + 1.1, PI / 2 - 0.5, YD); face(gran, 'granny'); } }
// Mister Pell holds up a tomato in his palm
const TOM = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), M('#e8342a', { roughness: 0.3 })); TOM.scale.y = 0.85; scene.add(TOM); { const st = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.12, 5), M('#2f8f3f')); st.position.y = 0.33; TOM.add(st); }
function holdOut(c, arm, up = -1.3) { const sg = Math.sign(arm.sh.position.x); arm.sh.rotation.set(up, 0, sg * 0.22); arm.el.rotation.set(-0.25, 0, 0); }
function tomato(c, k = 1) { const arm = armOn(c, 1); holdOut(c, arm); TOM.visible = true; TOM.position.copy(fistAt(arm)).add(V(0, 0.66, 0)); }

// ---------- Milo's living room (x 386..416; back wall with the window and the front door at z = -8) ----------
const MLX = 407.6, MLZ = -1.6;                       // where Milo plays catch, facing +x towards the console table
const handTop = (c, arm) => fistAt(arm).add(V(0, 0.55, 0));
function catchP(c, k) { for (const s of [-1, 1]) { const a = armOn(c, s); a.sh.rotation.set(-1.1 - 0.9 * k, 0, s * 0.12); a.el.rotation.set(-0.3, 0, 0); } }
function playCatch(t) { A(milo, MLX, MLZ, PI / 2, 0); face(milo, 'happy'); const per = 1.15, u = (t % per) / per, k = 0.5 - 0.5 * cos(u * TAU);
  catchP(milo, 0.3 + 0.7 * (1 - Math.min(1, Math.abs(u - 0.5) * 3))); milo.neck.rotation.x = -0.5 * sin(u * PI); BALL.visible = true;
  const h = headP(milo).addScaledVector(V(1, 0, 0), 1.25); h.y -= 0.6; BALL.position.copy(h).add(V(0, 4.4 * sin(u * PI), 0)); }
const roomDay = () => { md('inday'); SUN1.visible = true; };
const roomNight = () => { md('inside'); lampLight.intensity = 16; };
// Grandma on the sofa
const granSits = (f = 'granny') => { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.55, 0, 0.12); gran.aL.sh.rotation.set(-0.55, 0, -0.12); gran.aR.el.rotation.x = -0.6; gran.aL.el.rotation.x = -0.6; face(gran, f); };
const CUPAT = V(393.72, 3.47, 2.7), POTAT = V(394.42, 3.47, 3.52);
function teaOnTable() { CUP.visible = true; CUP.position.copy(CUPAT); CUP.rotation.set(0, -0.4, 0); TEAPOT.visible = true; TEAPOT.position.copy(POTAT).add(V(0, 0.62, -0.85).multiplyScalar(TPS).applyAxisAngle(V(0, 1, 0), -2.4)); TEAPOT.rotation.set(0, -2.4, 0); }
// she pours with the arm on her +x side: the teapot (spout to +x) tilts by `tilt`; its spout tip stays over the cup
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
function pour(tilt) { CUP.visible = true; CUP.position.copy(CUPAT); CUP.rotation.set(0, -0.4, 0); const arm = armOn(gran, 1);
  _e.set(0, PI / 2, 0, 'YXZ'); const R = new THREE.Quaternion().setFromEuler(_e).multiply(_q.setFromAxisAngle(V(1, 0, 0), tilt));
  const tip = CUPAT.clone().add(V(0, 0.44 + 0.42, 0)), F = tip.clone().sub(SPOUT.clone().applyQuaternion(R));
  reach(gran, arm, F); arm.el.add(TEAPOT); TEAPOT.visible = true; TEAPOT.position.set(0, -0.85, 0); arm.el.updateWorldMatrix(true, false); arm.el.getWorldQuaternion(_rq); TEAPOT.quaternion.copy(_rq.invert().multiply(R));
  const sp = SPOUT.clone().applyMatrix4((TEAPOT.updateWorldMatrix(true, false), TEAPOT.matrixWorld)); if (tilt > 0.45) streamFrom(sp, CUPAT.clone().add(V(0, 0.38, 0))); }

// ---------- the walk to school, by day ----------
const SWZ = -8.4;                                     // the north sidewalk
const cloud = (c, t, n = 40, o = {}) => swarm(headP(c).add(V(0, 2.05, 0)), n, t, { r: 1.65, h: 1.0, keep: headP(c), kr: 1.45, ...o });
function walker2(c, x, t, ry = PI / 2, z = SWZ, f = 'flat') { A(c, x, z, ry, WALK); walkP(c, t, 5, 0.32); face(c, f); return c; }

// ============================== the shots ==============================
// 0 In this town, you have to tell the bees everything.
S(0, (t, d) => { evening(t); push([-30, 15, 16, -56, 2.5, -16, 50], [-34, 13, 12, -56, 2.5, -16, 50], t, d); });
S(0, (t, d) => { evening(t); const m = hiveMouth(HIVES.milo, 0); push([m.x + 1.0, m.y + 3.4, m.z + 4.0, m.x, m.y + 0.5, m.z + 0.4, 32], [m.x + 0.8, m.y + 3.1, m.z + 3.4, m.x, m.y + 0.5, m.z + 0.4, 32], t, d, eo); }, 'bees');
// 1 Every house has a beehive in the front yard. Ours is yellow, with a little red roof.
S(1, (t, d) => { evening(t, { milo: false }); const x = lerp(-47, -53, sm(t / d)); cam([x, 5.2, -4.2, x - 3.4, 2.4, -13.7, 46]); });
S(1, (t, d) => { evening(t); face(milo, 'happy'); push([HXS.milo + 3.2, 5.0, -5.2, HXS.milo + 0.9, 3.1, HZ, 44], [HXS.milo + 2.8, 4.9, -6.2, HXS.milo + 0.9, 3.1, HZ, 44], t, d); }, 'Ours');
// 2 And every evening, the whole town walks outside and tells the bees about their day. Out loud.
S(2, (t, d) => { md('dusk'); shadowHalf = 70; allHives(t); const k = sm(t / d), y = 0.17;
  for (const [c, n, ph] of [[t1, 'pell', 0], [dash, 'dash', 0.5]]) { A(c, HXS[n] + lerp(5.8, 2.9, k), HZ + 1.5, lerp(-PI / 2 - 0.3, -PI / 2 + 0.8, k), y); if (k < 0.97) walkP(c, t + ph, 5, 0.3); face(c, 'smile'); }
  push([-45.5, 6.4, -0.5, -51.5, 2.8, -13, 46], [-46.2, 6.3, -1.5, -51.5, 2.8, -13, 46], t, d); });
S(2, (t, d) => { evening(t, { gran: true }); push([-44, 13, 6, -58, 2.4, -14, 46], [-42, 12, 4, -56, 2.4, -14, 46], t, d); }, 'tells');
S(2, (t, d) => { evening(t); spread(t2, 0.3 + 0.1 * sin(t * 6)); chatter(t2, t, 'happy', 9); cu(t2, t, d, { dist: 7.4, yaw: 0.55, ty: 0.1 }); }, 'Out');
// 3 Mister Pell tells them about his tomatoes.
S(3, (t, d) => { evening(t); tomato(t1); chatter(t1, t, 'talk', 4); tellCam('pell', t, d); });
// 4 Three new ones today. Very round.
S(4, (t, d) => { evening(t); tomato(t1); face(t1, 'happy'); cu(t1, t, d, { dist: 7.2, yaw: 0.75, ty: -0.35 }); });
// 5 The mailman tells them about the mail.
const mailTells = (t) => { md('dusk'); shadowHalf = 50; hiveBees(HIVES.mail, 8, t); teller(mail, 'mail', 'smile'); holdOut(mail, mail.aR, -1.35); LETTER.visible = true; };
S(5, (t, d) => { mailTells(t); chatter(mail, t, 'stache', 5); tellCam('mail', t, d); });
// 6 Two letters, one parcel, and a very rude dog.
S(6, (t, d) => { mailTells(t); cu(mail, t, d, { dist: 7.4, yaw: 0.8, ty: -0.3 }); });
// 7 Mochi tells them about her socks.
const mochiTells = (t, lift = 0) => { md('dusk'); shadowHalf = 50; hiveBees(HIVES.milo, 8, t); teller(mochi, 'milo', 'happy', 2.9, 1.3); const l = mochi.lR; l.sh.rotation.x = -0.35 * lift; l.el.rotation.x = 0.3 * lift; mochi.neck.rotation.x = 0.35 * lift; };
S(7, (t, d) => { mochiTells(t, ramp(t, d * 0.45, 0.4)); chatter(mochi, t, 'happy', 6); tellCam('milo', t, d, { cx: 4.8, cy: 4.6, ly: 2.6 }); });
// 8 Both blue. Again.
S(8, (t, d) => { mochiTells(t, 1); cu(mochi, t, d, { dist: 7, yaw: 0.8, ty: -0.6, up: 0.6 }); });
// 9 Nobody remembers why we do it. Grandma says the bees like to know. And you never, ever want to upset the bees.
S(9, (t, d) => { evening(t); push([-14, 10, 1, -30, 2.5, -13, 50], [-14.6, 9.6, 0.2, -30, 2.5, -13, 50], t, d); });
S(9, (t, d) => { evening(t, { gran: true, milo: false }); const arm = armOn(gran, 1); reach(gran, arm, V(HXS.milo - 0.5, 4.65, HZ + 0.3)); cu(gran, t, d, { dist: 8, yaw: -0.65, ty: -0.5 }); }, 'Grandma');
S(9, (t, d) => { evening(t); const m = hiveMouth(HIVES.milo, 0); push([m.x + 0.4, m.y + 3.6, m.z + 4.6, m.x, m.y + 0.4, m.z + 0.3, 30], [m.x + 0.3, m.y + 3.0, m.z + 3.4, m.x, m.y + 0.4, m.z + 0.3, 30], t, d); }, 'never');
// 10 I had told them everything since I was two. Every scraped knee. Every pea I ever hid in a plant pot.
S(10, (t, d) => { evening(t); chatter(milo, t, 'happy', 6); cu(milo, t, d, { dist: 7.6, yaw: 0.7, ty: -0.4 }); });
S(10, (t, d) => { evening(t); teller(milo, 'milo', 'happy', 2.9, 0.8); milo.lR.sh.rotation.x = -0.6; milo.lR.el.rotation.x = 0.5; milo.aR.sh.rotation.set(-0.9, 0, 0.3); chatter(milo, t, 'sad', 6); tellCam('milo', t, d, { cx: 4.4, cy: 4.4, ly: 2.8, fov: 42 }); }, 'scraped');
S(10, (t, d) => { evening(t); milo.body.rotation.x = 0.18; milo.neck.rotation.x = 0.1; chatter(milo, t, 'happy', 8); cu(milo, t, d, { dist: 7.2, yaw: 0.6, ty: -0.3 }); }, 'pea');
// 11 Then, on Thursday, I was throwing my ball in the living room. Which is not allowed.
S(11, (t, d) => { roomDay(); vaseAt(0); playCatch(t); push([406.4, 5.2, 12, 410.4, 3.6, -4, 46], [406.8, 5.0, 10.8, 410.6, 3.6, -4, 46], t, d); });
S(11, (t, d) => { roomDay(); vaseAt(0); playCatch(t + 2); push([411.4, 4.6, -1.0, VPOS.x, 4.0, VPOS.z, 36], [411.9, 4.4, -1.9, VPOS.x, 4.0, VPOS.z, 34], t, d); }, 'Which');
// 12 And I broke Mom's favorite vase.
const THROW = 0.55;
function ballTo(t, t0) { const u = clamp((t - t0) / THROW), a = headP(milo).add(V(1.2, 0.2, 0)), b = VPOS.clone().add(V(-0.3, 1.0, 0.1)); BALL.visible = true; BALL.position.copy(a.lerp(b, u)).add(V(0, 2.6 * sin(u * PI), 0));
  if (u >= 1) { const v = clamp((t - t0 - THROW) / 0.6); BALL.position.set(b.x - 1.2 * v, b.y + 1.1 * sin(v * PI) - (v > 0.5 ? (v - 0.5) * 5 : 0), b.z + 2.8 * v); if (BALL.position.y < 0.46) BALL.position.y = 0.46; } return u; }
S(12, (t, d) => { roomDay(); A(milo, MLX, MLZ, PI / 2, 0); face(milo, t > 0.75 ? 'shock' : 'happy'); catchP(milo, 1 - ramp(t, 0.15, 0.3) * 0.6); const u = ballTo(t, 0.15);
  vaseAt(u >= 1 ? clamp((t - 0.15 - THROW) / 0.9) * 0.45 : 0); push([405.6, 5.8, 10.4, 410.6, 3.8, -4.2, 48], [405.9, 5.8, 9.8, 410.6, 3.8, -4.2, 48], t, d); });
S(12, (t, d) => { roomDay(); const u = clamp(0.45 + t / 0.75 * 0.55); if (u < 1) vaseAt(u); else shardsAt(clamp((t - 0.75 * 0.55 / 0.55 * 1) / 0.35)); if (u >= 1) shardsAt(clamp((t - 0.75) / 0.3));
  A(milo, MLX, MLZ, PI / 2, 0); face(milo, 'shock');
  push([410.4, 1.8, 0.4, 413.6, 1.5, -5.2, 46], [410.6, 1.7, 0.0, 413.6, 1.4, -5.2, 46], t, d); }, 'favorite');
// 13 It was blue, with little yellow flowers. Grandma's grandma brought it here. Now it was in eleven pieces.
S(13, (t, d) => { roomDay(); shardsAt(1); A(milo, 410.8, -2.0, PI / 2 + 0.5, 0); face(milo, 'sad'); milo.neck.rotation.x = 0.45; push([414.6, 3.4, -0.6, SHC.x - 0.2, 0.2, SHC.z, 40], [414.4, 3.0, -1.2, SHC.x - 0.2, 0.2, SHC.z, 38], t, d); });
S(13, (t, d) => { roomDay(); shardsAt(1); push([SHC.x + 0.05, 8.4, SHC.z + 2.4, SHC.x, 0, SHC.z, 40], [SHC.x + 0.05, 7.4, SHC.z + 2.0, SHC.x, 0, SHC.z, 40], t, d); }, 'Now');
// 14 I put the pieces in a shoebox. I put the shoebox under the sofa. And I didn't tell anyone.
S(14, (t, d) => { roomDay(); shoebox(410.2, -3.2, ramp(t, d * 0.65, 0.4)); push([410.25, 4.6, -1.9, 410.2, 0.3, -3.2, 38], [410.25, 4.2, -2.0, 410.2, 0.3, -3.2, 36], t, d); });
S(14, (t, d) => { roomDay(); const k = ramp(t, 0.35, 0.25), z = lerp(5.3, 1.35, eo(clamp((t - 0.45) / 0.9))); shoebox(389.6, z, 1); A(milo, 389.9, 7.7, PI, 0); face(milo, 'flat');
  milo.lR.sh.rotation.x = -0.75 * pulse(t, 0.25, 0.5); milo.lR.el.rotation.x = 0.15; milo.neck.rotation.x = 0.4; push([396, 2.2, 5.4, 390, 0.9, 3.6, 46], [395.6, 2.0, 5.0, 390, 0.9, 3.6, 46], t, d); }, 'put', 1);
S(14, (t, d) => { roomDay(); A(milo, 391.4, 7.6, 0.2, 0); face(milo, 'flat'); milo.neck.rotation.y = 0.35 * sin(t * 2.2); cu(milo, t, d, { dist: 6.6, yaw: 0.25, push: 0.5 }); }, 'And');
// 15 That evening, I walked out to our hive, like always.
S(15, (t, d) => { md('dusk'); shadowHalf = 50; hiveBees(HIVES.milo, 9, t); const k = sm(t / d); A(milo, lerp(-21.8, -26.0, k), lerp(-13.1, -12.4, k), lerp(-PI / 2 - 0.2, -PI / 2 + 0.8, k), 0.17); if (k < 0.95) walkP(milo, t, 5, 0.3); face(milo, 'flat');
  push([-17.5, 5.8, -3.4, -26, 3.2, -14, 46], [-18.2, 5.6, -4.6, -26, 3.2, -14, 46], t, d); });
// 16 Hi, bees. Today was fine. Nothing happened. Bye.
S(16, (t, d) => { md('dusk'); shadowHalf = 40; hiveBees(HIVES.milo, 9, t); teller(milo, 'milo', 'flat'); const arm = armOn(milo, 1); arm.sh.rotation.set(-0.3, 0, 1.9 * ramp(t, d - 0.8, 0.2)); arm.el.rotation.set(0, 0, 0); milo.neck.rotation.y = -0.15 * sin(t * 3); cu(milo, t, d, { dist: 7, yaw: 0.75, ty: -0.25 }); });
// 17 The buzzing stopped. Every bee in the hive went quiet at once.
let frozeT = 0;
S(17, (t, d, wt) => { md('dusk'); const t0 = wt('stopped') + 0.2; teller(milo, 'milo', 'flat'); if (t < t0) hiveBees(HIVES.milo, 9, t); else { const k = clamp((t - t0 - 0.6) / 0.8); hiveBees(HIVES.milo, 9, t0, 1 - k); for (let i = 0; i < beeUsed; i++) bees[i].userData.w.forEach(w => w.rotation.z = 0.12); }
  const m = hiveMouth(HIVES.milo, 0); push([m.x + 1.4, m.y + 3.4, m.z + 4.0, m.x, m.y + 0.5, m.z + 0.6, 34], [m.x + 1.2, m.y + 3.2, m.z + 3.6, m.x, m.y + 0.5, m.z + 0.6, 34], t, d); });
S(17, (t, d) => { md('dusk'); teller(milo, 'milo', 'shock'); milo.neck.rotation.x = 0.25; cu(milo, t, d, { dist: 6.4, yaw: 0.6, ty: -0.2, push: 0.6 }); }, 'Every');
// 18 The next morning, a bee was sitting on my window. Then three. Then thirty.
const SILL = V(WXC, 3.47, -7.9);
const SILLP = Array.from({ length: 30 }, (_, i) => { const r = rng(i * 7 + 1); return [i === 0 ? 0 : i < 3 ? (i === 1 ? -0.8 : 0.9) : (r() - 0.5) * 9.6, (r() - 0.5) * 0.9, r() * TAU]; });
function sillBees(n, t) { for (let i = 0; i < n; i++) { const [dx, dz, yaw] = SILLP[i]; bee(V(SILL.x + dx, SILL.y + 0.1, SILL.z + dz), yaw, t + i, (i % 4 === 0) ? 1 : 0); } }
const atWin = (f) => { A(milo, WXC + 1.6, -4.9, PI - 0.25, 0); face(milo, f); };
S(18, (t, d) => { roomDay(); sillBees(1, t); atWin('flat'); push([WXC - 0.2, 5.6, -3.4, WXC, 3.5, -8, 34], [WXC - 0.2, 5.2, -4.2, WXC, 3.5, -8, 32], t, d); });
S(18, (t, d) => { roomDay(); sillBees(3, t); atWin('shock'); push([WXC - 1.4, 5.8, -1.6, WXC + 0.2, 3.6, -8, 40], [WXC - 1.4, 5.6, -2.2, WXC + 0.2, 3.6, -8, 40], t, d); }, 'three');
S(18, (t, d) => { roomDay(); sillBees(30, t); atWin('shock'); milo.air = 0.2 * pulse(t, 0.05, 0.3); push([WXC + 0.4, 6.4, 6.5, WXC, 4.4, -8, 54], [WXC + 0.4, 6.4, 5.5, WXC, 4.4, -8, 54], t, d); }, 'thirty');
// 19 When I walked to school, they came with me. A little buzzing cloud, right over my head.
S(19, (t, d) => { md('day'); shadowHalf = 40; const x = 53 + t * 2.0; walker2(milo, x, t, PI / 2, -8.1); cloud(milo, t); cam([x + 7.5, 5.6, 4.5, x - 0.5, 5.6, SWZ, 50]); });
S(19, (t, d) => { md('day'); const x = 53 + (t + 3.9) * 2.0; walker2(milo, x, t + 3.9, PI / 2, -8.1); milo.neck.rotation.x = -0.35; cloud(milo, t); const h = headP(milo); cam([h.x + 4.6, h.y + 0.4, h.z + 5.4, h.x, h.y + 1.3, h.z, 44]); }, 'little');
// 20 Milo. There are bees on your head.   21 That's not bees. That's a swarm. You're being haunted by honey.
const SCX = 84;
const atSchool = (t) => { md('day'); shadowHalf = 40; A(milo, SCX, SWZ, 0.15, WALK); face(milo, 'flat'); cloud(milo, t); A(zara, SCX - 3.3, SWZ - 2.6, 0.75, WALK); A(dash, SCX + 3.4, SWZ - 2.5, -0.75, WALK); face(zara, 'shock'); face(dash, 'shock'); zara.neck.rotation.x = -0.2; };
S(20, (t, d) => { atSchool(t); zara.aR.sh.rotation.set(-1.4, 0, 0.3); cu(zara, t, d, { dist: 8.2, yaw: -0.45, ty: 0.6, up: 0.4 }); });
S(21, (t, d) => { atSchool(t); dash.neck.rotation.x = -0.25; cu(dash, t, d, { dist: 8.4, yaw: 0.4, ty: 0.7, up: 0.3 }); });
S(21, (t, d) => { atSchool(t); face(dash, 'smile'); spread(dash, 0.6); push([SCX + 0.4, 6.6, 9.5, SCX, 5.2, SWZ - 1.5, 54], [SCX + 0.4, 6.6, 8.6, SCX, 5.2, SWZ - 1.5, 54], t, d); }, 'haunted');
// 22 And everywhere I went, there was Grandma.   23 At the corner. At the bakery window. On the bench outside school.   24 Just looking at me. Over her glasses.
const CORNER = V(-12.2, WALK, -9.0), BAKW = V(2.6, WALK, -17.4), BENCH = V(76, 0, -9.4);
S(22, (t, d) => { md('day'); shadowHalf = 50; const x = -24 + t * 2.4; walker2(milo, x, t, PI / 2, -7.6); cloud(milo, t, 34); A(gran, CORNER.x, CORNER.z, -0.4, WALK); face(gran, 'over'); push([-27.5, 6.2, 3.2, -14.5, 4, -9, 46], [-26.5, 6.1, 2.6, -14.5, 4, -9, 46], t, d); });
S(23, (t, d) => { md('day'); A(gran, CORNER.x, CORNER.z, -0.9, WALK); face(gran, 'over'); gran.neck.rotation.y = lerp(0.3, -0.3, sm(t / d)); cu(gran, t, d, { dist: 7.4, yaw: 0.2, push: 0.4 }); });
S(23, (t, d) => { md('day'); shadowHalf = 40; A(gran, BAKW.x, BAKW.z, 0.5, WALK); face(gran, 'over'); const x = -2.5 + t * 2.4; walker2(milo, x, t, PI / 2, SWZ + 0.6); cloud(milo, t, 30); push([-4.6, 5.2, 3.6, 3.0, 4.0, -15, 40], [-4.2, 5.2, 2.8, 3.0, 4.0, -15, 40], t, d); }, 'bakery');
S(23, (t, d) => { md('day'); shadowHalf = 40; Fl(gran, BENCH.x, 2.38 + 0.98, BENCH.z + 0.25, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.45, 0, 0.12); gran.aL.sh.rotation.set(-0.45, 0, -0.12); face(gran, 'over'); gran.neck.rotation.y = 0.35;
  const x = 82 - t * 2.4; walker2(milo, x, t, -PI / 2, -7.6); cloud(milo, t, 30); push([70.5, 4.8, 3.6, 76.5, 3.4, -8.4, 46], [71, 4.8, 3, 76.5, 3.4, -8.4, 46], t, d); }, 'bench');
S(24, (t, d) => { md('day'); Fl(gran, BENCH.x, 3.36, BENCH.z + 0.25, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.45, 0, 0.12); gran.aL.sh.rotation.set(-0.45, 0, -0.12); face(gran, 'over'); gran.neck.rotation.y = 0.3; cu(gran, t, d, { dist: 6.8, yaw: 0.35, push: 0.5 }); });
S(24, (t, d) => { md('day'); Fl(gran, BENCH.x, 3.36, BENCH.z + 0.25, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.45, 0, 0.12); gran.aL.sh.rotation.set(-0.45, 0, -0.12); face(gran, 'over'); gran.neck.rotation.y = 0.3; gran.neck.rotation.x = 0.12; cu(gran, t, d, { dist: 4.6, yaw: 0.3, push: 0.5, fov: 34 }); }, 'Over');
// 25 By dinner, I couldn't take it anymore. Grandma was on the sofa, pouring tea.
S(25, (t, d) => { roomNight(); const k = sm(t / d); A(milo, lerp(405, 398.6, k), lerp(-3, 4.2, k), -0.73, 0); walkP(milo, t, 5, 0.3); face(milo, 'flat'); cloud(milo, t, 30); teaOnTable(); granSits(); push([407, 6.6, 13.5, 399.5, 4, 0.5, 50], [406.4, 6.6, 12.6, 399.5, 4, 0.5, 50], t, d); });
S(25, (t, d) => { roomNight(); granSits('granny'); pour(0.2 + 0.55 * ramp(t, 0.25, 0.5)); gran.neck.rotation.y = -0.3; push([396.6, 6.0, 11.8, 391.5, 4.0, 2.6, 50], [396.2, 5.9, 11.0, 391.5, 4.0, 2.6, 50], t, d); }, 'Grandma');
// 26 Sit down, dear. The bees say you broke the vase.
const miloStands = (f = 'flat', t = 0) => { A(milo, 393.2, 6.2, -2.39, 0); face(milo, f); cloud(milo, t, 30); };
S(26, (t, d) => { roomNight(); granSits('over'); teaOnTable(); miloStands('flat', t); push([387.5, 8, 14.5, 391.8, 3.8, 4.0, 56], [387.7, 7.8, 13.6, 391.8, 3.8, 4.0, 56], t, d); });
S(26, (t, d) => { roomNight(); granSits('over'); teaOnTable(); miloStands('flat', t); cu(gran, t, d, { dist: 6.8, yaw: 0.35 }); }, 'bees');
// 27 What? I didn't tell them!
S(27, (t, d) => { roomNight(); granSits('over'); teaOnTable(); miloStands('shock', t); spread(milo, 0.5 + 0.3 * ramp(t, 0.1, 0.2)); cu(milo, t, d, { dist: 5.2, yaw: -0.9, ty: 0.4, up: 0.3 }); });
// 28 Exactly.
S(28, (t, d) => { roomNight(); granSits('granny'); teaOnTable(); miloStands('shock', t); cu(gran, t, d, { dist: 5.6, yaw: 0.3, push: 0.4 }); });
// 29 Every evening for eight years, you told them everything. Last night, you told them nothing. Bees notice that, dear. So do grandmas.
S(29, (t, d) => { roomNight(); granSits('granny'); teaOnTable(); miloStands('sad', t); push([387.6, 7.6, 14, 391.8, 3.8, 4.0, 54], [387.8, 7.5, 13.2, 391.8, 3.8, 4.0, 54], t, d); });
S(29, (t, d) => { roomNight(); granSits('granny'); teaOnTable(); miloStands('sad', t); cu(milo, t, d, { dist: 5.4, yaw: -0.9, ty: 0.4, up: 0.3 }); }, 'Last');
S(29, (t, d) => { roomNight(); granSits('over'); teaOnTable(); miloStands('sad', t); cu(gran, t, d, { dist: 6.4, yaw: 0.3, push: 0.6 }); }, 'notice');
// 30 That's how Grandma knows everything in this town. She doesn't ask. She just walks past the hives, and listens for who's quiet.
S(30, (t, d) => { evening(t, { milo: false }); const x = lerp(-35.4, -44, sm(t / d)); A(gran, x, -7.6, -PI / 2, WALK); walkP(gran, t, 4.4, 0.28); face(gran, 'granny'); gran.neck.rotation.y = -0.3; cam([x - 6, 5.2, -2.6, x + 1, 3.6, -9.5, 48]); });
S(30, (t, d) => { evening(t, { milo: false }); const x = -48 - t * 1.6; A(gran, x, -7.6, -PI / 2, WALK); walkP(gran, t, 4.4, 0.28); face(gran, 'granny'); gran.neck.rotation.y = -0.3; cam([x - 7, 5.2, -2.4, x + 0.5, 3.6, -10.5, 46]); }, 'walks');
S(30, (t, d) => { evening(t, { milo: false }); A(gran, -55.0, SWZ, -0.9, WALK); face(gran, 'over'); gran.neck.rotation.z = 0.22 * ramp(t, 0.1, 0.5); cu(gran, t, d, { dist: 7.2, yaw: 0.5, push: 0.5 }); }, 'listens');
// 31 So that night, I told Mom about the vase. And then I told the bees. All of it. The ball. The pieces. The shoebox.
S(31, (t, d) => { roomNight(); shoebox(397.8, 3.5, 0); A(milo, 395.9, 6.1, 1.25, 0); face(milo, 'sad'); cloud(milo, t, 30); A(mom, 399.7, 5.6, -1.0, 0); face(mom, 'shock'); mom.neck.rotation.x = 0.3; push([397.8, 7.0, 16, 397.8, 3.6, 4.8, 50], [397.8, 6.9, 15, 397.8, 3.6, 4.8, 50], t, d); });
S(31, (t, d) => { md('dusk'); shadowHalf = 40; hiveBees(HIVES.milo, 9, t, 0.2); teller(milo, 'milo', 'talk'); chatter(milo, t, 'sad', 7); cloud(milo, t, 30); tellCam('milo', t, d, { cx: 6.4, cy: 6.8, cz: -2.4, ly: 4.4, fov: 46 }); }, 'then');
S(31, (t, d) => { md('dusk'); hiveBees(HIVES.milo, 9, t, 0.2); teller(milo, 'milo', 'talk'); chatter(milo, t, 'talk', 7); cloud(milo, t, 30); cu(milo, t, d, { dist: 7.6, yaw: 0.75, ty: 0.3 }); }, 'ball');
// 32 The cloud flew home. The hive started buzzing again. Mom glued the vase. You can only see the cracks if you look.
S(32, (t, d) => { md('dusk'); shadowHalf = 40; teller(milo, 'milo', 'happy'); milo.neck.rotation.y = -0.4; const C = headP(milo).add(V(0, 2.05, 0)); flyTo(C, hiveMouth(HIVES.milo, 0.1), 30, t / d * 1.05, t, 1.8); tellCam('milo', t, d, { cx: 6.2, cy: 6.4, cz: -3.2, ly: 4, fov: 48 }); });
S(32, (t, d) => { md('dusk'); hiveBees(HIVES.milo, 12, t); const m = hiveMouth(HIVES.milo, 0); push([m.x - 1.2, m.y + 3.4, m.z + 4.4, m.x, m.y + 0.6, m.z + 0.8, 34], [m.x - 1.0, m.y + 3.2, m.z + 3.8, m.x, m.y + 0.6, m.z + 0.8, 34], t, d); }, 'hive');
S(32, (t, d) => { roomDay(); vaseAt(0, true); A(mom, 410.6, -4.0, 0.55, 0); face(mom, 'happy'); reach(mom, armOn(mom, 1), VPOS.clone().add(V(-1.15, 1.5, 0.7))); push([408.2, 5.6, 6, 412.4, 4.2, -5.4, 44], [408.6, 5.4, 5, 412.4, 4.2, -5.4, 44], t, d); }, 'glued');
S(32, (t, d) => { roomDay(); vaseAt(0, true); push([VPOS.x - 0.2, 4.2, -2.2, VPOS.x, 4.0, VPOS.z, 30], [VPOS.x - 0.15, 4.1, -3.9, VPOS.x, 4.0, VPOS.z, 30], t, d); }, 'cracks');
// 33 Now, every evening, I stand by the hives a little longer than everybody else.
S(33, (t, d) => { md('dusk'); shadowHalf = 60; allHives(t); teller(milo, 'milo', 'smile'); milo.neck.rotation.y = 0.3;
  for (const [c, x0, ph] of [[t2, -35.6, 0.4]]) { A(c, x0 - t * 0.9, -7.5, -PI / 2, WALK); walkP(c, t + ph, 4.6, 0.3); face(c, 'smile'); }
  push([-40, 7.2, 3.4, -27.5, 3, -11.5, 50], [-39.4, 7.1, 2.6, -27.5, 3, -11.5, 50], t, d); });
// 34 Tonight, Dash told his bees that nothing happened.
const MSX = HXS.dash + 6.0, MSZ = -8.5, miloSide = (f = 'flat') => { A(milo, MSX, MSZ, -2.2, WALK); face(milo, f); };
S(34, (t, d) => { md('dusk'); shadowHalf = 40; const k = clamp((t - d * 0.55) / 0.8); hiveBees(HIVES.dash, 9, t, 1 - k); teller(dash, 'dash', 'smile'); chatter(dash, t, 'smile', 6); miloSide('flat');
  push([HXS.dash + 0.4, 6, 0.6, HXS.dash + 4, 3.4, -11, 50], [HXS.dash + 0.8, 5.9, -0.4, HXS.dash + 4, 3.4, -11, 50], t, d); });
// 35 Dash. What did you break?
S(35, (t, d) => { md('dusk'); teller(dash, 'dash', 'smile', 2.4, 1.2); dash.root.rotation.y = 0.75; miloSide('flat'); cu(milo, t, d, { dist: 6.8, yaw: 0.45, push: 0.5 }); });
// 36 How do you know?
const dashCaught = (t) => { teller(dash, 'dash', 'shock', 2.4, 1.2); dash.root.rotation.y = 0.75; };
S(36, (t, d) => { md('dusk'); dashCaught(t); dash.air = 0.3 * pulse(t, 0.0, 0.35); miloSide('flat'); cu(dash, t, d, { dist: 6.8, yaw: -0.35 }); });
// 37 I pushed my glasses up. I don't have glasses. I pushed them up anyway.
// the knuckles come up in front of his nose, as if pushing glasses up; they stop short of his face
function glasses(k) { const arm = armOn(milo, 1), sg = Math.sign(arm.sh.position.x); milo.body.updateWorldMatrix(true, false);
  const R0 = fistAt(arm), P1 = milo.body.localToWorld(V(sg * 1.5, 2.0, 1.8)), F = milo.body.localToWorld(V(sg * 0.95, 2.82, 1.42)); if (k > 0) reach(milo, arm, k < 0.55 ? R0.lerp(P1, sm(k / 0.55)) : P1.lerp(F, sm((k - 0.55) / 0.45)), [0, -0.85, 0], [0.8, -0.6, -0.1]); }
const lift = (t, a, b) => (t < a ? 0 : t < b ? sm((t - a) / 0.35) : 1 - sm((t - b) / 0.35));
S(37, (t, d) => { md('dusk'); dashCaught(t); miloSide('flat'); glasses(lift(t, 0.1, 1.1)); cu(milo, t, d, { dist: 5.8, yaw: 0.4, push: 0.3, fov: 40 }); });
S(37, (t, d) => { md('dusk'); hiveBees(HIVES.dash, 9, t, 0.1); dashCaught(t); face(dash, 'sad'); miloSide('flat'); cu(dash, t, d, { dist: 7, yaw: -0.35, push: 0.4 }); }, 'have');
S(37, (t, d) => { md('dusk'); dashCaught(t); miloSide('smile'); glasses(lift(t, 0.15, 1.3)); cu(milo, t, d, { dist: 6.0, yaw: 0.45, push: 0.6, fov: 40 }); }, 'anyway');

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([16, 27, 35]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'shock', mochi: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room and the street outside its window) never show on the horizon of the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), BEES, BALL, STREAM, TEAPOT, CUP, TOM]); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false; TOM.visible = false;
  oreset(); breset(); SUN1.visible = false;
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  skyWall(false);
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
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
