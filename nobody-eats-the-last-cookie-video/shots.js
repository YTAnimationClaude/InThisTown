// ====================== NOBODY EATS THE LAST COOKIE: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo(Math.min(1, Math.max(0, (t - t0) / d)));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const sunFrom = (dx, dy, dz) => sun.position.set(sun.target.position.x + dx, dy, sun.target.position.z + dz);
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(Math.min(1, t / d))));
function md(name, flash = 0) { mood(name, flash); }
FACEMAP.mail = (k) => k === 'stachetalk' ? k : (k === 'shock' || k === 'sad') ? 'stachesad' : 'stache';
FACEMAP.baker = FACEMAP.mail;
const pell = t1;

// ---------- hands: a small solver puts a fist exactly where a prop or a door is ----------
const _v3 = new THREE.Vector3(), _qa = new THREE.Quaternion();
function fistW(c, side) { const el = side === 'R' ? c.aR.el : c.aL.el; el.updateWorldMatrix(true, false); return new THREE.Vector3(0, -0.85, 0).applyMatrix4(el.matrixWorld); }
function reach(c, side, P, o = {}) { const l = side === 'R' ? c.aR : c.aL, sg = side === 'R' ? 1 : -1; c.root.updateMatrixWorld(true);
  const zr = o.zr || [-0.15, 1.4], exr = o.ex !== undefined ? [o.ex, o.ex] : [-0.8, 0];
  const ev = (v) => { l.sh.rotation.set(v[0], 0, sg * v[1]); l.el.rotation.set(v[2], 0, 0); return fistW(c, side).distanceTo(P); };
  let best = null, bd = Infinity;
  for (let sx = -3.1; sx <= 0.61; sx += 0.31) for (let sz = zr[0]; sz <= zr[1] + 1e-6; sz += (zr[1] - zr[0]) / 6) for (const ex of [exr[0], (exr[0] + exr[1]) / 2, exr[1]]) { const d = ev([sx, sz, ex]); if (d < bd) { bd = d; best = [sx, sz, ex]; } }
  let st = [0.16, (zr[1] - zr[0]) / 12, 0.2];
  for (let it = 0; it < 7; it++) { for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const v = best.slice(); v[k] += s * st[k]; v[1] = Math.min(zr[1], Math.max(zr[0], v[1])); v[2] = Math.min(exr[1], Math.max(exr[0], v[2])); const d = ev(v); if (d < bd) { bd = d; best = v; } } st = st.map(x => x * 0.55); }
  ev(best); return bd; }
// a held prop: placed relative to the fist in world terms (offset and rotation), carried by the hand so it never lags
function holdW(g, c, side, off, rot = [0, 0, 0]) { const el = side === 'R' ? c.aR.el : c.aL.el; g.visible = true; el.updateWorldMatrix(true, false); el.getWorldQuaternion(_qa); const qi = _qa.clone().invert();
  g.position.set(0, -0.85, 0).add(new THREE.Vector3(...off).applyQuaternion(qi)); g.quaternion.copy(qi).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot, 'YXZ'))); }

// ---------- places ----------
const CZ = -1.6;                                   // where customers stand at the bakery counter
const BZ = 2.25;                                   // where the baker stands behind it (1.75 from the jar: as close as an arm can reach)
const JX = BK.jarX, JZ = BK.jarZ, JT = BK.top;      // the jar
const DJX = 405.5, DJZ = -1.25;                    // Dash at the jar (his left shoulder 1.75 in front of it)
const SW = -9.25, SWY = 0.3, ROAD = 0.12, PORCH = 1.2;
const bakery = (mood = 'inday') => { md(mood); bakLight.intensity = 26; SUN1.visible = true; };
const kitchen = (mood = 'kitchen') => { md(mood); kLight.intensity = mood === 'knight' ? 40 : 16; };
const stand = (c, x, z, ry, f = 'smile') => { A(c, x, z, ry, 0); face(c, f); return c; };
const look = (c, yaw = 0, pitch = 0) => { c.neck.rotation.y = yaw; c.neck.rotation.x = pitch; };
// a point given relative to a character: forward, to his right, and a height above the floor
const rel = (c, fwd, right, y) => { const r = c.root.rotation.y, p = c.root.position; return new THREE.Vector3(p.x + Math.sin(r) * fwd + Math.cos(r) * right, y, p.z + Math.cos(r) * fwd - Math.sin(r) * right); };
// the baker behind his counter
function bakerAt(x, f = 'smile', z = BZ) { stand(baker, x, z, PI, f); return baker; }
// a queue of customers in front of the counter
function queue(f = 'smile', frozen = false) { stand(t2, 396.3, CZ, 0.1, f); stand(k2, 400.9, CZ - 0.6, 0, f); stand(mail, 413.2, -4.4, -0.5, f); if (frozen) for (const c of [t2, k2, mail]) c.body.position.y = 2; }
const jarCam = (t, d, a = [JX + 0.6, JT + 1.7, JZ - 7.4, JX, JT + 0.75, JZ, 32], b = [JX + 0.5, JT + 1.55, JZ - 6.3, JX, JT + 0.75, JZ, 32]) => push(a, b, t, d);
// Dash's three bites: 0 whole .. 3 gone
function eat(stage, chew = 0) { heldCookie(stage); }
function cookieAtMouth(t, stage, chew = false) { reach(dash, 'R', rel(dash, 1.72, 1.5, 3.95), { zr: [-0.1, 0.4] }); holdW(DCOOK, dash, 'R', [0, 0.58, 0], [0, 0, 0]); heldCookie(stage);
  face(dash, chew && (t * 5) % 1 < 0.5 ? 'shock' : 'smile'); }

// 0 In this town, nobody eats the last cookie in the bakery jar.
S(0, (t, d) => { md('day'); shadowHalf = 40; stand(t2, -4 + t * 1.3, SW, PI / 2, 'smile'); walkP(t2, t, 4.2, 0.3); t2.root.position.y = SWY; t2.o.baseY = SWY;
  push([7.5, 6.2, 16, 6, 7.2, -20, 50], [7.2, 6.4, 11.5, 6, 7.4, -20, 48], t, d); });
S(0, (t, d) => { bakery(); jarCam(t, d); }, 'cookie');
// 1 There's only ever one. A big chocolate chip cookie, all alone in a glass jar, right next to the till.
S(1, (t, d) => { bakery(); push([JX - 2.4, JT + 1.8, JZ - 6.8, JX, JT + 0.7, JZ, 30], [JX - 2.0, JT + 1.7, JZ - 5.9, JX, JT + 0.7, JZ, 30], t, d); });
S(1, (t, d) => { bakery(); push([406.3, 6.0, -12.6, 406.3, 3.2, 0.5, 40], [406.3, 5.9, -11.6, 406.3, 3.2, 0.5, 40], t, d); }, 'till');
// 2 Every morning, the baker takes yesterday's out and puts a fresh one in. And every day, nobody eats it.
S(2, (t, d) => { bakery('morning'); bakLight.intensity = 34; bakerAt(JX + 1.5, 'smile'); const k = sm(Math.min(1, t / (d * 0.8))); LID.position.set(1.6, 0, 0); JCOOKIE.visible = k >= 1;
  if (k < 1) { reach(baker, 'R', new THREE.Vector3(JX, JT + 2.2 - 0.4 * k, JZ), { zr: [-0.15, 0.8] }); holdW(BCOOK, baker, 'R', [0, -0.64, 0], [0, PI, 0]); }
  baker.neck.rotation.x = 0.3; push([JX + 0.6, 5.6, -8.6, JX + 0.8, 4.4, 1.5, 44], [JX + 0.6, 5.5, -7.8, JX + 0.8, 4.4, 1.5, 44], t, d); });
S(2, (t, d) => { bakery(); bakerAt(408.6, 'smile'); stand(t2, 408.6, CZ, 0, 'smile'); const x = 397 + t * 2.2; stand(k1, x, -4.6, PI / 2, 'happy'); walkP(k1, t, 5, 0.35); look(k1, 0, 0);
  push([400.6, 6.6, -10.4, 405.6, 3.4, -0.5, 48], [400.9, 6.5, -9.8, 405.6, 3.4, -0.5, 48], t, d); }, 'every', 1);
// 3 It's been that way for sixty years. Grandma says it was there when she was a little girl. Same jar. Same spot. Same one cookie.
S(3, (t, d) => { bakery(); push([392.6, 10.9, 5.2, 392.6, 10.95, 12.6, 32], [392.6, 10.95, 6.2, 392.6, 10.95, 12.6, 32], t, d); });
S(3, (t, d) => { bakery(); stand(gran, 407.4, -1.7, -0.15, 'smile'); look(gran, -0.35, 0.12); stand(milo, 411.0, -2.4, -0.5, 'smile'); look(milo, 0.2, -0.05);
  push([406.0, 6.2, 7.6, 409.2, 4.3, -2.0, 44], [406.2, 6.1, 7.0, 409.2, 4.3, -2.0, 44], t, d); }, 'Grandma');
S(3, (t, d) => { bakery(); jarCam(t, d, [JX + 0.2, JT + 1.3, JZ - 5.6, JX, JT + 0.75, JZ, 28], [JX + 0.15, JT + 1.2, JZ - 4.6, JX, JT + 0.75, JZ, 28]); }, 'Same');
// 4 Some cookies are already spoken for, dear.
S(4, (t, d) => { bakery(); stand(gran, 407.4, -1.7, -0.15, 'smile'); look(gran, 0.15, 0.08); stand(milo, 411.0, -2.4, -0.5, 'smile'); cu(gran, t, d, { dist: 7.0, yaw: 0.05, push: 0.4 }); });
// 5 Spoken for by who? Nobody would say. The mailman walks the long way around the counter. Mister Pell won't even look at it.
S(5, (t, d) => { bakery(); stand(gran, 407.4, -1.7, -0.15, 'smile'); stand(milo, 411.0, -2.4, -0.5, 'flat'); look(milo, -0.25 + 0.5 * sm(t / d), 0); cu(milo, t, d, { dist: 7.2, yaw: -0.25, push: 0.4 }); });
// the mailman's long way round: from the door, along the window, to the far end of the counter, never near the jar
const MAILPATH = [[391.5, -4.6], [396, -5.3], [404, -5.3], [410.5, -5.0], [413.2, -2.9]];
function mailWalk(u) { u = Math.min(1, Math.max(0, u)) * (MAILPATH.length - 1); const i = Math.min(MAILPATH.length - 2, Math.floor(u)), f = u - i, a = MAILPATH[i], b = MAILPATH[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[0] - a[0], b[1] - a[1])]; }
S(5, (t, d) => { bakery(); const [x, z, ry] = mailWalk(t / (d + 0.4)); stand(mail, x, z, ry, 'smile'); walkP(mail, t, 4.4, 0.32); look(mail, 0.5, 0); stand(t2, 396.3, CZ, 0.1); stand(k2, 401.6, CZ - 0.6, 0);
  push([413.6, 12.2, 10.0, 401.8, 2.0, -4.6, 58], [413.2, 12.0, 9.6, 401.8, 2.0, -4.6, 58], t, d); }, 'mailman');
S(5, (t, d) => { bakery(); stand(pell, 408.4, CZ - 0.8, 0, 'flat'); look(pell, 0.85 * ramp(t, 0.1, 0.5), -0.08); bakerAt(411.6); push([407.2, 5.6, 6.6, 408.4, 4.6, -2.4, 38], [407.4, 5.5, 6.0, 408.4, 4.6, -2.4, 38], t, d); }, 'Mister');
// 6 Buy a muffin, son. Don't ask about the jar.
function pellMuffin(t) { stand(pell, 409.0, -2.9, -1.2, 'smile'); look(pell, 0.0, 0.15); reach(pell, 'L', rel(pell, 1.72, -1.5, 3.75), { zr: [-0.15, 0.8] }); holdW(PMUF, pell, 'L', [0, 0.42, 0], [0, 0, 0]);
  stand(milo, 403.8, CZ - 2.6, 1.15, 'flat'); look(milo, 0, -0.05); }
S(6, (t, d) => { bakery(); pellMuffin(t); push([400.6, 5.4, 1.2, 407.9, 4.4, -3.3, 40], [401.2, 5.35, 0.9, 407.9, 4.4, -3.3, 40], t, d); });
// 106 And the baker? The baker just smiles, and polishes the jar.
S(106, (t, d) => { bakery(); bakerAt(JX + 2.7, 'smile', BZ); const a = t * 5.5; reach(baker, 'R', new THREE.Vector3(JX + 1.43, JT + 0.85 + 0.12 * Math.sin(a), JZ + 0.18 * Math.cos(a)), { zr: [-0.1, 0.9] }); holdW(BCLOTH, baker, 'R', [-0.36, 0.0, 0], [0, 0, 0]); baker.neck.rotation.x = 0.3; look(baker, -0.35, 0.3);
  push([JX - 0.4, JT + 2.8, JZ - 7.4, JX + 1.4, JT + 1.5, JZ + 1.0, 40], [JX - 0.2, JT + 2.7, JZ - 6.6, JX + 1.4, JT + 1.5, JZ + 1.0, 40], t, d); });
// 7 Then there's Dash. Dash has never been able to resist anything. Wet paint. Big red buttons. Signs that say do not touch.
S(7, (t, d) => { md('day'); stand(dash, 2.2, SW, 0.4, 'smile'); dash.root.position.y = SWY; dash.o.baseY = SWY; look(dash, 0, 0); cu(dash, t, d, { dist: 8.2, yaw: 0.1, push: 0.6, ty: -0.2 }); }, 'Then');
function benchTouch(t) { Fl(dash, 25.3, 2.62, -8.85, 0, 0, 0); sitP(dash, 1.5); face(dash, 'smile'); dash.aR.sh.rotation.set(-0.15, 0, 0.12); dash.aL.sh.rotation.set(-0.15, 0, -0.12); look(dash, 0.25, 0); }
S(7, (t, d) => { md('day'); benchTouch(t); push([28.6, 4.4, -1.8, 26.0, 3.2, -9.6, 42], [28.4, 4.35, -2.4, 26.0, 3.2, -9.6, 42], t, d); }, 'Wet');
function pressButton(t, k = 1) { stand(dash, 20.0, -7.86, PI, 'smile'); dash.o.baseY = SWY; const pr = Math.min(1, (pulse(t, 0.25, 0.3) + pulse(t, 0.7, 0.3)) * 1.6); reach(dash, 'L', new THREE.Vector3(21.5, 4.25, -9.33 - 0.38 * pr), { zr: [-0.15, 0.7] }); BUTTON.userData.btn.position.z = 0.75 - 0.1 * pr; }
S(7, (t, d) => { md('day'); pressButton(t); push([26.8, 5.4, -3.2, 21.0, 3.9, -10.0, 42], [26.4, 5.3, -3.6, 21.0, 3.9, -10.0, 42], t, d); }, 'Big');
S(7, (t, d) => { md('day'); pressButton(t + 0.4); push([23.4, 3.2, -5.6, 21.5, 3.7, -10.4, 34], [23.2, 3.2, -6.0, 21.5, 3.7, -10.4, 34], t, d); }, 'Signs');
// 107 A sign that says don't touch is basically an invitation.
S(107, (t, d) => { md('day'); stand(dash, 20.0, -7.9, -0.35, 'smile'); dash.o.baseY = SWY; dash.aR.sh.rotation.set(-2.2, 0, 0.15); dash.aR.el.rotation.set(-0.6, 0, 0); cu(dash, t, d, { dist: 7.6, yaw: 0.2, push: 0.5, ty: -0.1 }); });
// 8 So when Zara said he'd never dare, it was already over.
const trioAtJar = (mf = 'smile', zf = 'happy', df = 'smile') => { stand(milo, 400.4, -3.0, 0.25, mf); stand(zara, 403.0, -5.3, 0.0, zf); stand(dash, 405.6, -3.0, -0.25, df); };
S(8, (t, d) => { bakery(); trioAtJar(); look(zara, 0.2, 0); look(dash, -0.2, 0.1); push([410.6, 10.4, 9.6, 403, 3.4, -3.8, 56], [410.2, 10.2, 9.2, 403, 3.4, -3.8, 56], t, d); });
// 9 You would never dare.
S(9, (t, d) => { bakery(); stand(zara, 403.0, -5.3, 0.45, 'happy'); cu(zara, t, d, { dist: 7.2, yaw: 0.1, push: 0.4 }); });
// 10 Watch me.
S(10, (t, d) => { bakery(); stand(dash, 405.6, -3.0, -0.45, 'smile'); cu(dash, t, d, { dist: 7.0, yaw: -0.15, push: 1.2, ty: 0.1 }); });
// 11 Saturday morning, the bakery was busy. Zara watched the door. I watched the baker.
S(11, (t, d) => { bakery(); queue(); bakerAt(409.6, 'smile'); stand(zara, 395.4, -5.2, -2.45, 'flat'); stand(milo, 411.4, -2.0, -0.35, 'flat'); stand(dash, DJX, DJZ - 0.4, 0, 'smile');
  push([390.6, 12.4, 9.6, 405, 1.6, -3.8, 58], [391.0, 12.2, 9.2, 405, 1.6, -3.8, 58], t, d); });
S(11, (t, d) => { bakery(); stand(zara, 395.4, -5.2, -1.9, 'flat'); look(zara, 0.2 * sin(t * 2), 0); push([399.4, 5.6, 0.6, 393.0, 4.6, -6.8, 44], [399.1, 5.55, 0.2, 393.0, 4.6, -6.8, 44], t, d); }, 'Zara');
S(11, (t, d) => { bakery(); bakerAt(409.6, 'smile'); baker.neck.rotation.x = 0.3; stand(milo, 411.4, -2.0, -0.35, 'flat'); cu(milo, t, d, { dist: 7.0, yaw: 0.35, push: 0.4 }); }, 'I');
// 12 And Dash watched the cookie.
S(12, (t, d) => { bakery(); stand(dash, DJX - 0.4, DJZ - 0.3, -0.25, 'smile'); look(dash, 0.1, 0.3); push([JX + 0.5, JT + 2.0, JZ + 5.6, DJX - 0.6, JT + 1.6, DJZ, 36], [JX + 0.5, JT + 1.95, JZ + 5.0, DJX - 0.6, JT + 1.6, DJZ, 36], t, d); });
// 13 The baker went into the back to get the bread. Dash lifted the lid.
S(13, (t, d) => { bakery(); const z = BZ + 0.4 + t * 3.0; stand(baker, JX, Math.min(z, 18), 0, 'smile'); walkP(baker, t, 4.4, 0.32); queue(); stand(dash, DJX, DJZ, 0, 'smile');
  push([399.6, 7.6, -6.4, 404, 4.2, 12, 46], [399.8, 7.5, -6.0, 404, 4.2, 12, 46], t, d); });
function lidLift(t, d) { stand(dash, DJX, DJZ, 0, 'smile'); look(dash, -0.1, 0.32); const k = sm(Math.min(1, Math.max(0, (t - 0.25) / (d - 0.4)))), knob = JT + LIDY + 0.54;
  reach(dash, 'L', new THREE.Vector3(JX, knob + 0.12 + 0.75 * k, JZ), { zr: [-0.6, 0.6], ex: 0 }); LID.visible = false; holdW(DLID, dash, 'L', [0, -0.17 - 0.54 + 0.05, 0], [0, 0, 0]); }
S(13, (t, d) => { bakery(); lidLift(t, d); push([397.0, 6.6, -3.8, 404.2, 4.5, 0.2, 40], [397.3, 6.55, -3.6, 404.2, 4.6, 0.2, 40], t, d); }, 'Dash');
// 14 And he ate it. In three bites. He didn't even chew properly.
const lidDown = () => { LID.visible = true; LID.position.set(1.55, 0, -0.1); };
S(14, (t, d, wt) => { bakery(); lidDown(); stand(dash, DJX, DJZ, 0, 'smile'); JCOOKIE.visible = false; const st = (t > wt('ate') + 0.1) + (t > wt('three') + 0.05) + (t > wt('bites') + 0.05);
  cookieAtMouth(t, st, true); look(dash, -0.1, 0.0); const p = wpos(DCOOK); push([p.x - 0.45, p.y + 0.35, p.z + 2.4, p.x, p.y + 0.05, p.z, 30], [p.x - 0.35, p.y + 0.3, p.z + 2.0, p.x, p.y + 0.05, p.z, 30], t, d); });
S(14, (t, d) => { bakery(); lidDown(); JCOOKIE.visible = false; stand(dash, DJX, DJZ, 0, (t * 4) % 1 < 0.5 ? 'shock' : 'smile'); dash.neck.rotation.x = 0.06 * sin(t * 25); cu(dash, t, d, { dist: 6.2, yaw: 0.0, push: 0.3 }); }, 'He', 1);
// 15 Nobody moved. The mailman stopped chewing. The whole bakery went quiet.
const frozenShop = () => { queue('shock', true); stand(dash, DJX, DJZ, 0, 'smile'); stand(milo, 411.4, -2.0, -0.55, 'shock'); stand(zara, 397.8, -5.4, -0.6, 'shock'); lidDown(); JCOOKIE.visible = false; for (const c of [t2, k2, mail, milo, zara]) look(c, 0, 0); };
S(15, (t, d) => { bakery(); frozenShop(); look(t2, 0.55, 0); look(k2, 0.45, 0); look(milo, -0.3, 0); push([404.2, 8.2, 7.8, 404, 3.2, -3.0, 56], [404.2, 8.0, 7.3, 404, 3.2, -3.0, 56], t, d); });
S(15, (t, d) => { bakery(); frozenShop(); stand(mail, 413.2, -4.4, -0.3, 'shock'); reach(mail, 'R', rel(mail, 1.72, 1.5, 3.7), { zr: [-0.15, 0.6] }); holdW(MDONUT, mail, 'R', [0, 0.62, 0], [0, -0.3, 0]); cu(mail, t, d, { dist: 8.6, yaw: 0.3, push: 0.3, tx: 0.5, ty: -0.3 }); }, 'mailman');
S(15, (t, d) => { bakery(); frozenShop(); push([414.6, 12.8, 9.6, 402, 1.0, -3.0, 58], [414.4, 12.6, 9.2, 402, 1.0, -3.0, 58], t, d); }, 'whole');
// 16 Then the baker came back. He looked at the empty jar. He looked at Dash.
function trayCarry(x, z) { TRAY.visible = true; TRAY.position.set(x, 3.6, z - 2.15); TRAY.rotation.set(0, 0, 0); reach(baker, 'R', new THREE.Vector3(x - 1.36, 3.62, z - 1.7), { zr: [-0.5, 0.5] }); reach(baker, 'L', new THREE.Vector3(x + 1.36, 3.62, z - 1.7), { zr: [-0.5, 0.5] }); }
S(16, (t, d) => { bakery(); const z = Math.max(BZ + 0.3, 15 - t * 3.2); stand(baker, JX, z, PI, 'smile'); walkP(baker, t, 4.4, 0.25); trayCarry(JX, z); stand(dash, DJX, DJZ, 0, 'smile');
  frozenShop(); push([402.6, 5.4, -5.0, 404, 4.6, 10, 46], [402.7, 5.3, -4.6, 404, 4.6, 10, 46], t, d); });
S(16, (t, d) => { bakery(); lidDown(); JCOOKIE.visible = false; jarCam(t, d, [JX + 0.75, JT + 1.8, JZ - 7.2, JX + 0.75, JT + 0.6, JZ, 32], [JX + 0.75, JT + 1.7, JZ - 6.2, JX + 0.75, JT + 0.6, JZ, 32]); }, 'looked', 0);
S(16, (t, d) => { bakery(); lidDown(); JCOOKIE.visible = false; bakerAt(JX + 0.2, 'smile'); look(baker, -0.25, 0.08); cu(baker, t, d, { dist: 9.2, yaw: 0.4, push: 0.3, ty: 0.2, fov: 38 }); }, 'looked', 1);
// 17 And very, very quietly, he turned the sign on the door to closed.
S(17, (t, d, wt) => { bakery(); frozenShop(); const k = (t - wt('turned')) / 0.6; doorSign(k); stand(baker, 393.6, -5.6, PI, 'smile'); const bk = ramp(t, wt('turned') - 0.15, 0.25); reach(baker, 'R', new THREE.Vector3(391.6, 4.0 - 0.3 * bk, -7.25 + 1.0 * bk), { zr: [-0.15, 0.6] }); baker.neck.rotation.x = -0.1;
  push([388.2, 5.3, -0.6, 391.4, 4.8, -7.6, 36], [388.4, 5.25, -1.2, 391.4, 4.8, -7.6, 36], t, d); });
// 18 And then, nothing happened.
const trioOut = (x, f = 'flat') => { for (const [c, dx, ry] of [[zara, -4.6, 0.0], [dash, 0, 0.0], [milo, 4.6, 0.0]]) { stand(c, x + dx, SW, ry, f); c.o.baseY = SWY; } };
S(18, (t, d) => { md('day'); OUT_OPEN.visible = false; OUT_CLOSED.visible = true; trioOut(9.5); look(milo, -0.3 * sin(t * 1.5), 0); look(zara, 0.3 * sin(t * 1.2), -0.2); push([9.6, 5.0, 9.5, 9.6, 5.0, -16, 52], [9.6, 5.0, 8.3, 9.6, 5.0, -16, 52], t, d); });
// 19 No thunder. No ghost. The sky stayed blue. We walked Dash all the way home, just in case.
S(19, (t, d) => { md('day'); OUT_OPEN.visible = false; OUT_CLOSED.visible = true; trioOut(9.5, 'flat'); for (const c of [milo, zara, dash]) look(c, 0, -0.5); still([9.8, 1.6, -3.8, 9.0, 26, -40, 58]); });
const homeX = (t) => -2 - t * 2.4;
function walkHome(t) { const x = homeX(t); for (const [c, dx, ph] of [[dash, 0, 0], [zara, 3.4, 0.4], [milo, 6.8, 0.9]]) { stand(c, x + dx, SW, -PI / 2, c === dash ? 'smile' : 'flat'); c.o.baseY = SWY; walkP(c, t + ph, 5, 0.4); } return x; }
S(19, (t, d) => { md('day'); const x = walkHome(t); cam([x + 3.4, 6.4, 9.6, x + 3.2, 3.6, SW, 54]); }, 'We');
// 20 See? It's just a cookie.
S(20, (t, d) => { md('day'); const x = walkHome(t + 2.5); dash.aL.sh.rotation.set(-1.0, 0, -0.25); dash.aL.el.rotation.set(-0.5, 0, 0); const h = headP(dash); cam([h.x - 6.2, h.y + 0.2, h.z + 2.2, h.x, h.y - 0.1, h.z, 38]); });
// 120 Then why are you walking so fast?
S(120, (t, d) => { md('day'); const x = walkHome(t + 4.0); const h = headP(zara); cam([h.x - 4.4, h.y + 0.3, h.z + 5.4, h.x, h.y - 0.1, h.z, 38]); });
S(120, (t, d) => { md('day'); const x = homeX(t + 5); for (const [c, dx] of [[zara, 3.4], [milo, 6.8]]) { stand(c, x + dx, SW, -PI / 2, 'shock'); c.o.baseY = SWY; walkP(c, t * 1.6 + dx, 8, 0.55); }
  stand(dash, x - 7 - t * 3.5, SW, -PI / 2, 'smile'); dash.o.baseY = SWY; walkP(dash, t * 2, 9, 0.6); push([x - 18, 5.4, SW + 3.0, x - 4, 3.8, SW, 44], [x - 18.5, 5.4, SW + 3.0, x - 5, 3.8, SW, 44], t, d); }, 'walking');
// 21 That night, Dash called me three times. Just to tell me nothing was happening.
S(21, (t, d) => { md('night'); shadowHalf = 40; push([-43.5, 5.0, 4.0, -50, 7.2, -20, 46], [-44.5, 5.2, 1.6, -50, 7.4, -20, 46], t, d); });
function phoneCall(t) { stand(dash, 709.7, 146.6, -PI / 2, 'shock'); look(dash, 0.1 * sin(t * 2), 0.05); reach(dash, 'R', new THREE.Vector3(708.0, 4.35, 148.1), { zr: [-0.15, 0.9] }); holdW(DRECV, dash, 'R', [0, 0.15, 0], [0, 0, 0]); look(dash, 0.45, 0.05);
  }
S(21, (t, d) => { kitchen('knight'); phoneCall(t); push([703.2, 5.8, 142.6, 709.0, 4.6, 147.2, 42], [703.6, 5.7, 142.9, 709.0, 4.6, 147.2, 42], t, d); }, 'Just');
// 22 The next morning, I knocked on Dash's door to walk him to school. Nobody answered. The door wasn't locked.
const DX = -50, DOORZ = -19.73;
const pathY0 = (z) => z > -10.7 ? 0.3 : z > -14.4 ? 0.16 : z > -15.25 ? 0.5 : z > -16.0 ? 0.9 : PORCH, pathY = (z) => Math.max(pathY0(z - 1.35), pathY0(z), pathY0(z + 1.35));
S(22, (t, d) => { md('morning'); shadowHalf = 36; const z = Math.max(-17.5, -11.0 - t * 2.4); stand(milo, DX, z, PI, 'smile'); milo.o.baseY = pathY(z); if (z > -17.5) walkP(milo, t, 5, 0.35); push([-40.5, 11.6, -3.6, -50, 3.0, -15, 46], [-40.9, 11.4, -4.2, -50, 3.0, -15, 46], t, d); });
const KN = [0.0, 0.36, 0.72];
const knockK = (t, t0) => KN.reduce((a, k) => a + pulse(t, t0 + k, 0.2), 0);
S(22, (t, d, wt) => { md('morning'); const k = knockK(t, 0.12); stand(milo, -48.9, -17.55, PI, 'flat'); milo.o.baseY = PORCH; reach(milo, 'R', new THREE.Vector3(DX - 0.4, 3.6, DOORZ + 0.52 + 0.3 * (1 - Math.min(1, k * 1.2))), { zr: [-0.3, 0.6] });
  push([-55.6, 5.4, -13.4, -50.0, 4.0, -18.8, 38], [-55.3, 5.35, -13.9, -50.0, 4.0, -18.8, 38], t, d); }, 'knocked');
S(22, (t, d) => { md('morning'); stand(milo, DX + 0.8, -17.55, PI, 'flat'); milo.o.baseY = PORCH; look(milo, 0.2, -0.05); push([-55.6, 5.2, -11.6, -49.8, 4.6, -19.4, 36], [-55.4, 5.15, -12.1, -49.8, 4.6, -19.4, 36], t, d); }, 'Nobody');
S(22, (t, d) => { md('morning'); stand(milo, -50.15, -17.15, PI, 'shock'); milo.o.baseY = PORCH; reach(milo, 'L', new THREE.Vector3(-48.65, 4.4, -18.88), { zr: [-0.15, 0.6] }); push([-44.6, 5.6, -10.2, -49.2, 4.2, -19.0, 34], [-44.8, 5.55, -10.7, -49.2, 4.2, -19.0, 34], t, d); }, 'door', 1);
// 23 Dash was sitting at the kitchen table, very still, staring at his toast.
const DSZ = 146.4;
function dashSits(f = 'smile', down = 0.42) { Fl(dash, KX, 2.905, DSZ, 0, 0, 0); sitP(dash, 1.5); face(dash, f); look(dash, 0, down); dash.aR.sh.rotation.set(-0.25, 0, 0.04); dash.aL.sh.rotation.set(-0.25, 0, -0.04); }
S(23, (t, d) => { kitchen(); dashSits(); push([693.6, 7.2, 158.6, KX + 0.5, 3.8, 146.5, 50], [694.4, 7.0, 157.2, KX + 0.5, 3.8, 146.5, 50], t, d); });
S(23, (t, d) => { kitchen(); dashSits('smile'); const h = headP(dash); push([KX + 0.8, h.y + 0.1, DSZ + 6.4, KX, h.y - 0.35, DSZ, 34], [KX + 0.7, h.y + 0.1, DSZ + 5.6, KX, h.y - 0.35, DSZ, 34], t, d); }, 'staring');
// 24 It had one bite taken out of it.
S(24, (t, d) => { kitchen(); dashSits(); push([KX + 0.5, KTOP + 4.4, KZ + 2.8, KX, KTOP + 0.1, KZ - 1.32, 30], [KX + 0.45, KTOP + 4.0, KZ + 2.2, KX, KTOP + 0.1, KZ - 1.32, 30], t, d); });
// 25 So did his apple. So did every cookie in the cookie tin. Every sandwich in his lunchbox. The cake on the counter.
S(25, (t, d) => { kitchen(); dashSits(); push([KX - 3.3, KTOP + 2.6, KZ + 2.6, KX - 2.0, KTOP + 0.45, KZ - 1.0, 30], [KX - 3.2, KTOP + 2.5, KZ + 2.1, KX - 2.0, KTOP + 0.45, KZ - 1.0, 30], t, d); });
S(25, (t, d) => { kitchen(); dashSits(); push([KX - 2.5, KTOP + 5.2, KZ + 3.4, KX - 2.5, KTOP + 0.2, KZ + 0.7, 34], [KX - 2.5, KTOP + 4.8, KZ + 3.0, KX - 2.5, KTOP + 0.2, KZ + 0.7, 34], t, d); }, 'every', 0);
S(25, (t, d) => { kitchen(); dashSits(); push([KX + 2.45, KTOP + 7.2, KZ + 3.2, KX + 2.45, KTOP + 0.2, KZ + 1.0, 34], [KX + 2.45, KTOP + 6.8, KZ + 3.0, KX + 2.45, KTOP + 0.2, KZ + 1.0, 34], t, d); }, 'every', 1);
S(25, (t, d) => { kitchen(); dashSits(); push([696.9, KTOP + 3.4, KB + 8.0, 696.6, KTOP + 1.0, KB + 1.4, 32], [696.8, KTOP + 3.2, KB + 7.2, 696.6, KTOP + 1.0, KB + 1.4, 32], t, d); }, 'cake');
// 26 One bite. Out of everything. Even the butter.
S(26, (t, d) => { kitchen(); dashSits(); const x = lerp(710.5, 698, sm(t / d)); cam([x, KTOP + 2.8, KB + 7.8, x - 0.5, KTOP + 0.6, KB + 1.3, 40]); });
S(26, (t, d) => { kitchen(); dashSits(); push([694.2, KTOP + 2.8, KB + 6.4, 693.6, KTOP + 0.3, KB + 1.5, 30], [694.1, KTOP + 2.6, KB + 5.8, 693.6, KTOP + 0.3, KB + 1.5, 30], t, d); }, 'butter');
// 27 Small, neat bites. Like somebody with very good manners had been very, very busy.
S(27, (t, d) => { kitchen(); dashSits(); push([KX + 1.0, KTOP + 2.4, KZ + 1.6, KX + 0.2, KTOP + 0.1, KZ - 1.1, 26], [KX + 0.9, KTOP + 2.2, KZ + 1.2, KX + 0.2, KTOP + 0.1, KZ - 1.1, 26], t, d); });
S(27, (t, d) => { kitchen(); dashSits(); const a = -0.35 + 0.4 * sm(t / d); cam([KX + Math.sin(a) * 4.2, KTOP + 9.5, KZ + 0.4 + Math.cos(a) * 4.2, KX, KTOP, KZ + 0.1, 52]); }, 'Like');
// 28 And in the middle of the table, written in crumbs, there was a note.  29 Now we're even.
S(28, (t, d) => { kitchen(); dashSits(); push([KX + 0.2, KTOP + 6.4, KZ + 6.4, KX, KTOP, KZ + 0.3, 46], [KX + 0.2, KTOP + 5.6, KZ + 5.0, KX, KTOP, KZ + 0.5, 44], t, d); });
S(28, (t, d) => { kitchen(); dashSits(); push([KX, KTOP + 7.0, KZ + 3.2, KX, KTOP, KZ + 0.7, 30], [KX, KTOP + 6.5, KZ + 2.9, KX, KTOP, KZ + 0.7, 30], t, d); }, 'crumbs');
// 30 I looked at Dash. Dash looked at his toast.
S(30, (t, d) => { kitchen(); dashSits(); stand(milo, KX + 1.2, 156.4, PI, 'shock'); look(milo, 0, 0.1); cu(milo, t, d, { dist: 6.8, yaw: 0.12, push: 0.4 }); });
S(30, (t, d) => { kitchen(); dashSits('smile', 0.45); const h = headP(dash); push([KX - 0.6, h.y + 0.3, DSZ + 5.8, KX, h.y - 0.4, DSZ, 34], [KX - 0.5, h.y + 0.25, DSZ + 5.2, KX, h.y - 0.4, DSZ, 34], t, d); }, 'Dash', 1);
// 31 Fair.
S(31, (t, d) => { kitchen(); dashSits('smile', 0.45 - 0.2 * ramp(t, 0.0, 0.35)); stand(milo, KX + 1.2, 156.4, PI, 'shock'); const h = headP(dash); push([KX - 0.2, h.y + 0.2, DSZ + 5.0, KX, h.y - 0.3, DSZ, 34], [KX - 0.2, h.y + 0.2, DSZ + 4.6, KX, h.y - 0.3, DSZ, 34], t, d); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => pell, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk', mochi: 'happy' };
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
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false; creset();
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  skyWall(false);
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
