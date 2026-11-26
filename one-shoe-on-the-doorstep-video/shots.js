// ====================== ONE SHOE ON THE DOORSTEP: shots cut on the narration's word timings ======================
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
const P = 1.2, WALK = 0.3, MX = -24;                                     // porch boards, sidewalk, the middle of Milo's door
// ---------- times of day ----------
function night(lamp = 1) { md('night'); porchLight.intensity = 26 * lamp; }
function porchAt(x, k = 1) { porchLight.position.x = x + 2.4; porchLight.intensity = 26 * k; }
function midnight(lamp = 1) { md('midnight'); porchLight.intensity = 26 * lamp; LAMP.emissiveIntensity = MOODS.midnight.li * lamp; }
function dusk() { md('dusk'); porchLight.intensity = 14; }
function day() { md('day'); }
function md(name, flash = 0) { mood(name, flash); }
// ---------- the doorstep ----------
const slotCam = (i, t, d) => push([MSLOT(i) + 0.8, 3.9, -12.5, MSLOT(i), 1.6, -16.9, 27], [MSLOT(i) + 0.7, 3.7, -13.1, MSLOT(i), 1.6, -16.9, 27], t, d);
const topCam = (t, d, a = 7.0, b = 6.8, fov = 52) => push([MX - 0.6, a, -10.6, MX - 0.6, 1.2, -17.0, fov], [MX - 0.6, b, -11.2, MX - 0.6, 1.2, -17.0, fov], t, d);
const full = (c, t, d, o = {}) => cu(c, t, d, { dist: 11, fov: 44, ty: -1.6, up: -0.4, push: 0.6, ...o });
const onPorch = (c, x, z = -18.6, ry = 0, f = 'smile') => { A(c, x, z, ry, P); face(c, f); return c; };
const inDoorway = (c, x, f = 'smile') => { A(c, x, -18.45, 0, P); face(c, f); if (c.body.userData.tail) c.body.userData.tail.visible = false; return c; };
// ---------- inside ----------
const granKnits = (t) => { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.9 + sin(t * 10) * 0.1; gran.aL.el.rotation.x = -0.9 - sin(t * 10) * 0.1; face(gran, 'smile'); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); };
const cuGran = (t, d, o = {}) => cu(gran, t, d, { dist: 7.6, yaw: 0.25, ...o });
const askGran = (f = 'flat') => { A(milo, 395.4, 4.6, -1.2, 0); face(milo, f); milo.aL.sh.rotation.set(-0.5, 0, -0.3); };
// Milo on the pouf, facing the front door in the dark
const PX = 397.2, PZ = -0.6, PRY = Math.atan2(391.5 - PX, -8 - PZ);
const watchDoor = (f = 'flat') => { const fx = sin(PRY), fz = cos(PRY); put(POUF, PX - fx * 0.82, 0, PZ - fz * 0.82, PRY); A(milo, PX, PZ, PRY, 0); sitP(milo, 1.5); face(milo, f); milo.aR.sh.rotation.set(-0.45, 0, 0.12); milo.aL.sh.rotation.set(-0.45, 0, -0.12); return milo; };
const behindMilo = (t, d) => push([PX + 5.8, 8.6, PZ + 8.4, 392.5, 2.2, -7, 50], [PX + 5.4, 8.4, PZ + 7.6, 392.5, 2.2, -7, 50], t, d);
const gapCam = (t, d) => push([392.9, 1.7, -2.6, 391.5, 0.45, -7.6, 40], [392.8, 1.6, -3.2, 391.5, 0.45, -7.6, 40], t, d);
const sleepyMochi = () => { Fl(mochi, 389.6, 2.88, 2.42, 0, 0, 0); sitP(mochi, 1.5); face(mochi, 'sleep'); mochi.neck.rotation.z = 0.25; mochi.body.userData.tail.visible = false; };
function dark(t, k = 0, dx = 0) { md('nightin'); lampLight.intensity = 16; nightDoor(true, k, dx); tickAt(t + 30); }
// ---------- the street, by day ----------
const kidsWalk = (t, x0) => { const x = x0 + t * 1.6; A(zara, x + 2.6, -8.6, PI / 2, WALK); walkP(zara, t, 5, 0.35); A(milo, x, -9.3, PI / 2, WALK); walkP(milo, t + 0.4, 5, 0.35); A(dash, x - 2.6, -8.8, PI / 2, WALK); walkP(dash, t + 0.8, 5, 0.35); return x; };
const trio = (x, mf = 'smile', zf = 'smile', df = 'smile') => { A(milo, x, -9.5, 0, WALK); A(zara, x + 4.7, -8.7, -0.35, WALK); A(dash, x - 4.7, -8.7, 0.35, WALK); face(milo, mf); face(zara, zf); face(dash, df); };
const trioWide = (t, d) => push([TX0 + 6.5, 11.5, 7.5, TX0, 2.8, -8.8, 54], [TX0 + 6.0, 11.0, 6.4, TX0, 2.8, -8.8, 54], t, d);
const TX0 = 2;

// 0 In this town, everyone leaves one shoe on the doorstep at night.
S(0, (t, d) => { night(); steps('night'); push([-12, 5.8, -1.5, -48, 2.6, -18.5, 50], [-13.5, 5.6, -2.6, -48, 2.6, -18.5, 50], t, d); });
S(0, (t, d) => { night(); steps('night'); push([-22.2, 3.6, -10.6, MX, 1.6, -17, 34], [-22.6, 3.2, -11.8, MX, 1.6, -17, 34], t, d); }, 'doorstep');
// 1 Just one. Left or right, it doesn't matter. One shoe for every person who sleeps in the house.
S(1, (t, d) => { night(); steps('night'); porchAt(-74); push([-69.6, 3.6, -12.4, -74, 1.5, -17.0, 38], [-69.9, 3.5, -12.9, -74, 1.5, -17.0, 38], t, d); });
S(1, (t, d) => { night(); steps('night'); porchAt(-50); push([-47.4, 4.6, -10.8, -50, 1.6, -17.0, 40], [-47.6, 4.4, -11.4, -50, 1.6, -17.0, 40], t, d); }, 'Left');
S(1, (t, d) => { night(); steps('night'); push([MX + 1, 6, 4, MX, 4.6, -18, 44], [MX + 0.8, 5.8, 1.5, MX, 4.6, -18, 44], t, d); }, 'One', 1);
// 101 Every morning, you bring it back in. Every night, you put it out again.
S(101, (t, d) => { day(); miloDoorOpen(true); inDoorway(mom, MX - 0.3, 'happy'); HELD.mom.visible = true; mom.aR.sh.rotation.set(-0.35, 0, 0.08); push([MX + 3.2, 6.0, -8.2, MX - 0.3, 4.6, -18.4, 46], [MX + 2.8, 5.8, -9.2, MX - 0.3, 4.6, -18.4, 46], t, d); });
S(101, (t, d) => { dusk(); steps('night', false); onPorch(milo, MX + 0.6, -18.5, 0, 'happy'); milo.neck.rotation.x = 0.4; push([MX + 3.6, 6.2, -8.4, MX + 0.4, 4.0, -17.8, 46], [MX + 3.2, 6.0, -9.4, MX + 0.4, 4.0, -17.8, 46], t, d); }, 'Every', 1);
// 2 Our step has four. Mom's sneaker. Grandma's slipper. Mochi's tiny pink one. And mine.
S(2, (t, d) => { night(); steps('night'); topCam(t, d); });
S(2, (t, d) => { night(); steps('night'); slotCam(0, t, d); }, 'sneaker');
S(2, (t, d) => { night(); steps('night'); slotCam(1, t, d); }, 'slipper');
S(2, (t, d) => { night(); steps('night'); slotCam(2, t, d); }, 'pink');
S(2, (t, d) => { night(); steps('night'); slotCam(3, t, d); }, 'mine');
// 3 Mister Pell puts out one big brown boot.
S(3, (t, d) => { dusk(); steps('night'); porchAt(-74, 0.5); A(t1, -74.2, -18.4, 0, P); face(t1, 'happy'); t1.aR.sh.rotation.set(0, 0, 1.2 + sin(t * 9) * 0.25); push([-71.0, 6.2, -7.4, -74.2, 4.0, -18, 46], [-71.4, 6.0, -8.4, -74.2, 4.0, -18, 46], t, d); });
S(3, (t, d) => { dusk(); steps('night'); porchAt(-74, 0.5); A(t1, -74.2, -18.4, 0, P); face(t1, 'smile'); push([-69.8, 3.5, -12.2, -74, 1.7, -17.2, 40], [-70.1, 3.4, -12.7, -74, 1.7, -17.2, 40], t, d); }, 'boot');
// 4 The mailman puts out two. One for him, and one for his mother.
S(4, (t, d) => { dusk(); steps('night'); porchAt(-50, 0.5); A(mail, -50, -18.6, 0, P); face(mail, 'smile'); push([-47.2, 6.2, -7.8, -50, 4.0, -18, 48], [-47.5, 6.0, -8.8, -50, 4.0, -18, 48], t, d); });
S(4, (t, d) => { dusk(); steps('night'); porchAt(-50, 0.5); A(mail, -50, -18.6, 0, P); push([-47.6, 3.9, -11.8, -49.5, 1.6, -16.9, 36], [-47.8, 3.7, -12.3, -49.5, 1.6, -16.9, 36], t, d); }, 'mother');
// 5 She's ninety-four. She still checks.
S(5, (t, d) => { dusk(); steps('night'); porchAt(-50, 0.5); A(mail, -50, -18.6, 0, P); face(mail, 'smile'); mail.neck.rotation.z = sin(t * 2.5) * 0.05; cu(mail, t, d, { dist: 7.4, yaw: 0.25 }); });
// 6 Nobody could tell me why. So I asked Grandma.
S(6, (t, d) => { md('inday'); A(milo, 398, 3, 0, 0); face(milo, 'flat'); spread(milo, 0.45 + 0.2 * ramp(t, 0.3, 0.4)); cu(milo, t, d, { dist: 7.2, push: 0.4 }); });
S(6, (t, d) => { md('inday'); granKnits(t); const x = lerp(398, 395.4, sm(t / (d * 0.8))); A(milo, x, lerp(5.4, 4.6, sm(t / (d * 0.8))), -1.2, 0); if (t < d * 0.8) walkP(milo, t, 5, 0.3); face(milo, 'smile'); push([393.4, 5.4, 14.6, 392.3, 4.1, 3.6, 58], [393, 5.2, 13.8, 392.3, 4.1, 3.6, 58], t, d); }, 'asked');
// 7 So it knows who's home, dear. It counts the shoes, and it leaves the house alone.
S(7, (t, d) => { md('inday'); granKnits(t); askGran(); cuGran(t, d); });
S(7, (t, d) => { md('inday'); granKnits(t); askGran(); push([393.3, 5.4, 14.6, 392.3, 4.1, 3.6, 58], [393.1, 5.3, 14.0, 392.3, 4.1, 3.6, 58], t, d); }, 'counts');
// 8 What is it?
S(8, (t, d) => { md('inday'); granKnits(t); askGran('shock'); cu(milo, t, d, { dist: 6.6, yaw: 0.45 }); });
// 9 Nobody stays up to find out. That's the whole point.
S(9, (t, d) => { md('inday'); granKnits(t); askGran('shock'); cuGran(t, d, { dist: 7.0, yaw: 0.35 }); });
S(9, (t, d) => { md('inday'); granKnits(t); askGran('shock'); gran.neck.rotation.x = 0.05; gran.neck.rotation.y = 0.35 * ramp(t, 0, 0.4); face(gran, 'smile'); cuGran(t, d, { dist: 6.4, yaw: 0.45, push: 0.4 }); }, 'whole');
// 10 Zara said it was just an old story.
S(10, (t, d) => { day(); const x = kidsWalk(t, -1.5); face(zara, 'happy'); cam([x + 6, 4.6, 4, x - 0.4, 3.6, -8.6, 50]); });
// 11 It's like the tooth fairy. But for feet.
S(11, (t, d) => { day(); trio(TX0); face(zara, 'happy'); zara.aR.sh.rotation.set(-0.9, 0, 0.35); zara.aR.el.rotation.x = -0.4; cu(zara, t, d, { dist: 7.2, yaw: 0.1 }); });
S(11, (t, d) => { day(); trio(TX0, 'smile'); face(zara, 'happy'); zara.aL.sh.rotation.set(-1.5, 0, -0.3); trioWide(t, d); }, 'But');
// 12 Dash wasn't so sure.
S(12, (t, d) => { day(); trio(TX0); face(dash, 'flat'); cu(dash, t, d, { dist: 7.0, yaw: -0.1 }); });
// 13 My cousin forgot his shoe once. The next day, he moved to another town. He won't say why.
S(13, (t, d) => { day(); trio(TX0); face(dash, 'shock'); cu(dash, t, d, { dist: 6.8, yaw: -0.15 }); });
S(13, (t, d) => { day(); trio(TX0, 'shock', 'shock', 'shock'); trioWide(t, d); }, 'moved');
S(13, (t, d) => { day(); trio(TX0, 'flat', 'shock', 'shock'); dash.neck.rotation.x = 0.25; cu(dash, t, d, { dist: 6.4, yaw: -0.2, push: 0.3 }); }, 'won\'t');
// 14 I didn't believe any of it. So on Friday night, after everyone was asleep, I opened the front door and took my shoe back inside.
S(14, (t, d) => { day(); trio(TX0, 'flat', 'smile', 'shock'); cu(milo, t, d, { dist: 6.8, yaw: 0.1 }); });
S(14, (t, d) => { midnight(); steps('night'); push([MX + 0.4, 5.6, 5, MX, 6.2, -18, 44], [MX + 0.3, 5.4, 2, MX, 6.2, -18, 44], t, d); }, 'Friday');
S(14, (t, d) => { midnight(); steps('night'); miloDoorOpen(true, true); const z = lerp(-18.6, -18.3, sm(t / d)); A(milo, MX - 0.5, z, 0, P); face(milo, 'flat'); push([MX + 3.2, 6.2, -8.8, MX - 0.3, 4.6, -18.4, 46], [MX + 2.9, 6.0, -9.6, MX - 0.3, 4.6, -18.4, 46], t, d); }, 'opened');
S(14, (t, d) => { midnight(); steps('missing'); miloDoorOpen(true, true); const k = sm(t / d); A(milo, MSLOT(3), -18.35, lerp(0, -0.5, k), P); face(milo, 'flat'); milo.body.rotation.x = 0.42 * (1 - k); HELD.milo.visible = true; milo.aR.sh.rotation.set(-0.9 * (1 - k) - 0.25, 0, 0.1); push([MX + 5.6, 5.0, -8.8, MSLOT(3), 3.6, -17.8, 46], [MX + 5.2, 4.9, -9.6, MSLOT(3), 3.6, -17.8, 46], t, d); }, 'took');
// 15 Three shoes on the step. Four people in the house.
S(15, (t, d) => { midnight(); steps('missing'); topCam(t, d); });
S(15, (t, d) => { midnight(); steps('missing'); push([MX, 7, 9, MX, 7.4, -20, 44], [MX, 7.1, 7, MX, 7.4, -20, 44], t, d); }, 'Four');
// 16 I sat in the dark and watched the door.
S(16, (t, d) => { dark(t); watchDoor(); behindMilo(t, d); });
// 116 The house was quiet. Mochi was snoring. The clock on the wall went tick, tick, tick.
S(116, (t, d) => { dark(t); watchDoor(); sleepyMochi(); push([409, 7.6, 12, 393, 3, -3, 54], [408, 7.4, 11, 393, 3, -3, 54], t, d); });
S(116, (t, d) => { dark(t); watchDoor(); sleepyMochi(); zzz(389.4, 6.4, 3.0, t); push([391.2, 5.8, 12.2, 389.7, 4.6, 2.4, 40], [391, 5.7, 11.4, 389.7, 4.6, 2.4, 40], t, d); }, 'Mochi');
S(116, (t, d) => { dark(0); tickAt(t * 1.6); push([404.5, 11.6, -1.2, 404, 12.3, -7.8, 30], [404.4, 11.7, -1.9, 404, 12.3, -7.8, 30], t, d); }, 'clock');
// 17 At midnight, the crickets stopped. The porch light flickered.
S(17, (t, d) => { midnight(); steps('missing'); push([-8, 4.4, 11, -38, 4, -18, 50], [-9, 4.4, 9.5, -38, 4, -18, 50], t, d); });
S(17, (t, d) => { const f = (t > 0.25 && t < 0.35) || (t > 0.5 && t < 0.56) || (t > 0.8 && t < 0.95) ? 0.12 : 1; midnight(f); steps('missing'); push([-18.6, 5.0, -10.2, -21.6, 4.6, -19.0, 42], [-18.9, 5.0, -11.0, -21.6, 4.6, -19.0, 42], t, d); }, 'porch');
// 18 Then I heard footsteps. Slow ones. Coming up our path.
S(18, (t, d) => { dark(t); watchDoor('shock'); milo.neck.rotation.y = 0.3 * ramp(t, 0.2, 0.5); cu(milo, t, d, { dist: 6.6, yaw: 0.6, push: 0.4 }); });
S(18, (t, d) => { midnight(); steps('missing'); push([MX, 1.5, -3.2, MX, 2.3, -16, 44], [MX, 1.5, -4.6, MX, 2.3, -16, 44], t, d, (k) => k); }, 'Coming');
// 19 They stopped right outside our door.
S(19, (t, d) => { dark(t); watchDoor('shock'); const h = headP(milo), fx = sin(PRY), fz = cos(PRY), rx = cos(PRY), rz = -sin(PRY), D = 3.6 - 0.5 * sm(t / d); cam([h.x - fx * D - rx * 1.5, h.y + 0.9, h.z - fz * D - rz * 1.5, 391.5, 2.4, -8, 46]); });
// 20 Under the door, I could see the light from the porch. And two shadows, standing in it.
S(20, (t, d) => { dark(t); gapCam(t, d); });
S(20, (t, d) => { dark(t, ramp(t, 0.05, 0.6)); gapCam(t, d); }, 'two');
// 21 It waited a long time. Like it was counting.
S(21, (t, d) => { dark(t, 1); watchDoor('shock'); milo.body.rotation.z = sin(t * 40) * 0.008; cu(milo, t, d, { dist: 6.0, yaw: 0.0, push: 0.3, up: 0.2 }); });
S(21, (t, d) => { midnight(); steps('missing'); prints(ramp(t, 0.05, 0.8)); push([MX - 0.4, 7.0, -12.4, MX - 0.4, 1.2, -18.0, 48], [MX - 0.4, 6.9, -12.8, MX - 0.4, 1.2, -18.0, 48], t, d); }, 'counting');
// 22 Then the shadows moved away. The footsteps went back down the path, up the street, and they were gone.
S(22, (t, d) => { const k = sm(t / (d * 0.85)); dark(t, 1 - k, -1.6 * k); gapCam(t, d); });
S(22, (t, d) => { midnight(); steps('missing'); prints(1); push([MX, 2.4, -15.4, MX, 1.6, -3, 46], [MX, 2.5, -15, MX, 1.6, -3, 46], t, d); }, 'footsteps');
S(22, (t, d) => { midnight(); steps('missing'); push([-6, 13, 15, -30, 2, -6, 50], [-8, 12, 13, -30, 2, -6, 50], t, d); }, 'street');
// 23 I didn't sleep at all.
S(23, (t, d) => { md('dawnin'); watchDoor('flat'); cu(milo, t, d, { dist: 6.8, yaw: 0.5, push: 0.5 }); });
// 24 In the morning, I went out to bring the shoes in, like always. And I counted them.
S(24, (t, d) => { day(); steps('grey', false); prints(1); miloDoorOpen(true); const z = lerp(-18.75, -18.55, sm(t / (d * 0.6))); A(milo, MX + 0.3, z, 0, P); if (t < d * 0.6) walkP(milo, t, 5, 0.22); face(milo, 'flat'); push([MX + 0.9, 6.0, -9.6, MX + 0.3, 5.3, -18.6, 40], [MX + 0.8, 5.9, -10.4, MX + 0.3, 5.3, -18.6, 40], t, d); });
S(24, (t, d) => { day(); steps('grey', false); prints(1); miloDoorOpen(true); A(milo, MX + 0.3, -18.5, 0, P); face(milo, 'flat'); milo.neck.rotation.x = 0.5 * ramp(t, 0, 0.4); cu(milo, t, d, { dist: 6.2, yaw: 0.35, up: -0.6, ty: -0.2 }); }, 'counted');
// 25 Mom's sneaker. Grandma's slipper. Mochi's pink one.
S(25, (t, d) => { day(); steps('grey', false); slotCam(0, t, d); });
S(25, (t, d) => { day(); steps('grey', false); slotCam(1, t, d); }, 'slipper');
S(25, (t, d) => { day(); steps('grey', false); slotCam(2, t, d); }, 'pink');
// 26 And one more.
S(26, (t, d) => { day(); steps('grey', false); const k = sm(t / (d * 0.7)), x = lerp(MSLOT(2), MSLOT(3), k); cam([x + 0.75, 3.8, -12.8, x, 1.6, -16.9, 27]); });
// 27 An old grey shoe with a long, dirty lace. Nobody in our house had ever seen it.
S(27, (t, d) => { day(); steps('grey', false); push([MSLOT(3) + 2.6, 2.6, -13.4, MSLOT(3) + 0.3, 1.55, -16.8, 30], [MSLOT(3) + 2.4, 2.5, -13.9, MSLOT(3) + 0.3, 1.55, -16.8, 30], t, d); });
S(27, (t, d) => { day(); steps('grey', false); push([MSLOT(3) + 2.4, 3.6, -13.2, MSLOT(3) + 0.8, 1.3, -16.5, 28], [MSLOT(3) + 2.2, 3.4, -13.7, MSLOT(3) + 0.8, 1.3, -16.5, 28], t, d); }, 'lace');
S(27, (t, d) => { day(); steps('grey', false); prints(1); miloDoorOpen(true); A(milo, MX + 0.3, -18.5, 0, P); face(milo, 'shock'); milo.neck.rotation.x = 0.3; cu(milo, t, d, { dist: 6.6, yaw: 0.2, push: 0.6 }); }, 'Nobody');
// 127 Four shoes! But yours is under your bed!
const morningPorch = () => { day(); steps('grey', false); prints(1); miloDoorOpen(true); A(milo, MX + 3.4, -18.1, -0.3, P); face(milo, 'shock'); };
S(127, (t, d) => { morningPorch(); inDoorway(mochi, MX - 0.7, 'shock'); mochi.aR.sh.rotation.set(-1.2, 0, 0.1); mochi.air = Math.abs(sin(t * 10)) * 0.15; cu(mochi, t, d, { dist: 7.2, yaw: 0.3 }); });
// 28 Milo? Whose shoe is that?
S(28, (t, d) => { morningPorch(); inDoorway(mom, MX - 1.2, 'flat'); push([MX + 4.4, 6.6, -6.8, MX + 1.1, 4.4, -18.2, 54], [MX + 4.0, 6.4, -7.8, MX + 1.1, 4.4, -18.2, 54], t, d); });
S(28, (t, d) => { morningPorch(); inDoorway(mom, MX - 1.2, 'flat'); cu(mom, t, d, { dist: 7.0, yaw: 0.35 }); }, 'Whose');
// 29 I asked the whole street.
S(29, (t, d) => { day(); const x = -64 + t * 1.8; A(milo, x, -9.0, PI / 2, WALK); walkP(milo, t, 5, 0.32); HELD.greyL.visible = true; face(milo, 'flat'); cam([x + 7, 4.4, 3.5, x, 3.6, -8.6, 46]); });
// 129 Not mine, son. I'm a boot man.
const pellTalk = () => { day(); A(t1, -74, -9.8, 0.25, WALK); A(milo, -71.6, -7.4, PI + 0.6, WALK); face(milo, 'flat'); HELD.grey.visible = true; milo.aR.sh.rotation.set(-0.7, 0, 0.1); face(t1, 'smile'); };
S(129, (t, d) => { pellTalk(); t1.neck.rotation.y = sin(t * 5) * 0.2 * (1 - ramp(t, 0.8, 0.3)); cu(t1, t, d, { dist: 7.4, yaw: -0.35 }); });
// 229 It wasn't the mailman's. It wasn't Zara's, or Dash's. It wasn't anybody's.
S(229, (t, d) => { day(); A(mail, -50, -9.8, 0.3, WALK); A(milo, -48.6, -7.3, PI + 0.3, WALK); HELD.grey.visible = true; milo.aR.sh.rotation.set(-0.7, 0, 0.1); face(milo, 'flat'); face(mail, 'smile'); mail.neck.rotation.y = sin(t * 7) * 0.3; push([-58.0, 5.6, -1.6, -49.8, 4.0, -8.8, 50], [-57.4, 5.5, -2.2, -49.8, 4.0, -8.8, 50], t, d); });
S(229, (t, d) => { day(); trio(TX0, 'flat', 'smile', 'smile'); HELD.grey.visible = true; milo.aR.sh.rotation.set(-0.7, 0, 0.1); for (const c of [zara, dash]) c.neck.rotation.y = sin(t * 7 + (c === dash ? 1 : 0)) * 0.3; trioWide(t, d); }, 'Zara\'s');
S(229, (t, d) => { day(); A(milo, -36, -8.6, 0.2, WALK); HELD.grey.visible = true; face(milo, 'sad'); push([-30, 14, 8, -36, 2, -8.6, 44], [-31, 16, 10, -36, 2, -8.6, 44], t, d); }, 'anybody\'s');
// 30 So I did the only thing I could think of. I tried it on.
const TRX = MSLOT(4) - 0.5, TRZ = MZ - 0.06, TRB = -18.3;                  // Milo stands so his right foot comes down exactly where the grey shoe is
const tryOn = (k, z = TRZ) => { day(); steps('grey', false); SH.grey.position.x = MSLOT(4); SH.grey.rotation.y = 0; A(milo, TRX, z, 0, P); face(milo, 'flat'); const u = sm(k / 0.4), v = sm((k - 0.4) / 0.6); milo.lR.sh.rotation.x = -0.6 * u - 0.85 * v; milo.lR.el.rotation.x = 1.8 * u - 0.65 * v; milo.neck.rotation.x = 0.45;
  milo.aR.sh.rotation.z = 0.1 + 0.3 * k; milo.aL.sh.rotation.z = -0.1 - 0.3 * k; };
const inShoe = () => { tryOn(0); FOOT.visible = true; SH.grey.visible = false; };
S(30, (t, d) => { tryOn(0, TRB); push([TRX + 5.2, 6.6, TRZ + 9.4, TRX + 0.2, 4.4, TRB + 0.6, 48], [TRX + 4.8, 6.4, TRZ + 8.6, TRX + 0.2, 4.4, TRB + 0.6, 48], t, d); });
S(30, (t, d) => { tryOn(1, TRB); push([TRX + 5.2, 3.4, TRZ + 5.8, TRX + 0.3, 2.3, TRZ - 0.6, 40], [TRX + 4.8, 3.3, TRZ + 5.3, TRX + 0.3, 2.3, TRZ - 0.6, 40], t, d); }, 'tried');
// 31 It fit perfectly. Exactly my size.
S(31, (t, d) => { inShoe(); push([TRX + 3.4, 3.0, TRZ + 6.2, TRX + 0.1, 1.7, TRZ + 0.1, 34], [TRX + 3.1, 2.9, TRZ + 5.6, TRX + 0.1, 1.7, TRZ + 0.1, 34], t, d); });
// 32 And it was still warm.
S(32, (t, d) => { inShoe(); face(milo, 'shock'); milo.neck.rotation.x = 0.1; cu(milo, t, d, { dist: 6.6, yaw: 0.1, push: 1.0 }); });
// 33 Oh, dear. It thinks it lives here now.
S(33, (t, d) => { inShoe(); face(milo, 'shock'); miloDoorOpen(true); inDoorway(gran, MX - 1.2, 'shock'); cu(gran, t, d, { dist: 7.4, yaw: 0.25 }); });
S(33, (t, d) => { inShoe(); face(milo, 'shock'); milo.neck.rotation.y = -0.6; milo.neck.rotation.x = 0.1; miloDoorOpen(true); inDoorway(gran, MX - 1.2, 'smile'); push([MX + 5.0, 6.6, -7.4, MX + 0.4, 4.4, -18.0, 50], [MX + 4.6, 6.4, -8.4, MX + 0.4, 4.4, -18.0, 50], t, d); }, 'lives');
// 34 That night, I put my shoe out first. Right next to the grey one.
S(34, (t, d) => { night(); porchLight.position.z = -13.5; steps('grey', false); onPorch(milo, MSLOT(4), -18.3, 0, 'flat'); HELD.milo.visible = t < d * 0.6; if (t >= d * 0.6) { SH.milo2.visible = true; placeShoe(SH.milo2, MSLOT(4), MZ, 0); } milo.aR.sh.rotation.set(-0.35 - 0.5 * pulse(t, d * 0.35, d * 0.5), 0, 0.1); milo.body.rotation.x = 0.3 * pulse(t, d * 0.35, d * 0.5); push([MX + 6.2, 6.0, -8.2, MSLOT(4) - 0.6, 3.8, -17.6, 48], [MX + 5.8, 5.9, -9.0, MSLOT(4) - 0.6, 3.8, -17.6, 48], t, d); });
S(34, (t, d) => { night(); steps('five', false); push([MX + 1.2, 9.6, -12.0, MX + 1.2, 1.2, -17.2, 42], [MX + 1.2, 15, 1, MX + 1.2, 2.4, -17.2, 46], t, d); }, 'Right');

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([8]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room, the street outside its window, the old hallway) must never show up on the horizon of the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset(); skyWall(false); sreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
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
