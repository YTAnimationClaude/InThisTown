// ====================== ONE LIE: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const waddle = (c, t, f = 8) => walkP(c, t, f * 0.8, 0.45);
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const PORCH = 1.2, MX = -24, HX = -37, HZ = -2;                 // Milo's house; the "host" spot on the road
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
function sitIn(c, t, asleep, sleepFace, awakeFace) { Fl(c, 389.6, 2.88, 2.42, 0, 0, 0); sitP(c, 1.5); c.aR.sh.rotation.set(-0.5, 0, 0.1); c.aL.sh.rotation.set(-0.5, 0, -0.1); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.9;
  if (asleep) { c.neck.rotation.set(0.25, 0, 0.3 + sin(t * 1.6) * 0.03); c.body.position.y = 2 + sin(t * 1.6) * 0.04; setFace(c, sleepFace); } else face(c, awakeFace); }
const sitChair = (t, awake) => sitIn(gran, t, !awake, 'grannysleep', 'granny');
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const DAWN = new THREE.Color('#f7b7c8'), NIGHTC = new THREE.Color('#0b1326');
const ROW = [[t1, -42.4, 1.5], [mom, -39.8, -3.2], [painter, -34.2, -3.2], [t2, -31.6, 1.5]];
function row(t, k = 1, faceK = 'smile') { ROW.forEach(([c, x, z], i) => { A(c, x, HZ + z, (HX - x) * 0.03); show(c, ramp(t, 0.1 + i * 0.08, 0.3) * k, c === t1); face(c, c === t1 ? 'flat' : faceK); }); }
// close-up on a character's face from the front; cut() also keeps the raised ticket in frame
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
function cut(c, t, d, o = {}) { const h = headP(c), p = wpos(TK[c.o.name]), m = h.clone().lerp(p, o.mix ?? 0.5), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 9.5) - eo(t / d) * (o.push ?? 0.8); cam([m.x + sin(ry) * D, m.y + (o.up ?? 0.1), m.z + cos(ry) * D, m.x, m.y, m.z, o.fov ?? 40]); }

// 0 In this town, you only get one lie. One. For your whole life.
S(0, (t, d) => { mood('day'); A(milo, HX, HZ, 0); show(milo, 1); face(milo, 'happy'); cam(mixv([HX, 5.2, 14, HX, 5.4, HZ, 40], [HX - 0.3, 5.8, 8, HX + 0.9, 6.0, HZ, 40], sm(t / d))); });
S(0, (t, d) => { mood('day'); const p = 1 + pulse(t, 0, 0.3) * 0.25; ft(0, HX, 9, HZ, 0, sin(t * 2.5) * 0.25, 0.08, 2.2 * p); cam(mixv([HX + 0.6, 7.6, 6.8, HX, 8.1, HZ, 40], [HX + 0.3, 7.8, 5.8, HX, 8.1, HZ, 40], eo(t / d))); }, 'One', 1);
S(0, (t, d) => { mood('day'); shadowHalf = 40; A(milo, HX, HZ + 4, 0); show(milo, 1); face(milo, 'happy'); row(t); cam(mixv([HX + 15, 10, 15, HX, 4.4, HZ - 2, 50], [HX + 13, 8.6, 14, HX, 4.6, HZ - 2, 50], sm(t / d))); }, 'For');
// 1 You see, when you're born, they give you a ticket. Tell a lie, and the mailman punches it. After that, you're done.
S(1, (t, d) => { mood('day'); A(mom, -22.4, HZ, -PI / 2); offer(mom, ramp(t, 0.2, 0.4)); face(mom, 'happy'); A(k2, -27.8, HZ, PI / 2); armsUpP(k2, ramp(t, 0.5, 0.4) * 0.9, sin(t * 10) * 0.12); face(k2, 'happy'); cam(mixv([-25.1, 4.8, 12.5, -25.1, 4.2, HZ, 58], [-25.1, 4.6, 11, -25.1, 4.2, HZ, 58], eo(t / d))); });
const PX = -20;
S(1, (t, d, w) => { mood('day'); const c = w('punches'); A(t2, PX + 2.9, HZ, -PI / 2); offer(t2, 1, t > c + 0.12); face(t2, t > c ? 'sad' : 'shock'); A(mail, PX - 2.9, HZ, PI / 2); punchP(1, pulse(t, c - 0.05, 0.3)); face(mail, 'stache'); cam(mixv([PX, 4.8, 10, PX, 4.2, HZ + 1, 56], [PX, 4.4, 6.6, PX, 4.0, HZ + 1.5, 42], sm(t / (c + 0.1)))); }, 'Tell');
S(1, (t, d) => { mood('day'); A(t2, PX + 2.9, HZ, 0.1); show(t2, 1, true); face(t2, 'sad'); t2.neck.rotation.x = 0.15; cut(t2, t, d); }, 'After');
// 2 Ticket, please.
S(2, (t, d) => { mood('day'); A(mail, PX - 2.9, HZ, 0.25); punchP(1, Math.abs(sin(t * 16)), -2.1); face(mail, 'stache'); cu(mail, t, d, { dist: 9.5, tx: -0.7, ty: 0.5, fov: 40 }); });
// 3 So everybody here is very careful with theirs. Kids keep them in their lunchboxes. Grown-ups keep them in the bank.
S(3, (t, d) => { mood('day'); A(painter, 27, -12.8, 0.2); show(painter, 1, false, 0.5); painter.neck.rotation.set(-0.3, -0.5, 0); face(painter, 'shock'); cut(painter, t, d, { dist: 10.5, yaw: 0.1 }); });
S(3, (t, d) => { mood('day'); LUNCH.visible = true; LUNCH.position.set(116, 0.12, -20); A(k1, 112.8, -20.8, 0.5); A(k2, 119.2, -20.8, -0.5); for (const c of [k1, k2]) { c.neck.rotation.x = 0.4; face(c, 'happy'); } cam(mixv([116, 6.6, -9.6, 116, 2.9, -20, 54], [116, 6, -10.4, 116, 2.7, -20, 52], sm(t / d))); }, 'Kids');
S(3, (t, d) => { mood('day'); A(t2, 16.4, -13.6, PI); show(t2, 1, true); A(mom, 22.2, -13.2, PI - 0.2); show(mom, 1); cam(mixv([20.6, 5.4, -1.6, 18.8, 4.8, -20.6, 54], [20.4, 5.4, -3, 18.8, 4.8, -20.6, 54], sm(t / d))); }, 'Grown-ups');
// 4 Mister Pell used his when he was six. He said he didn't eat the cake.
const cakeScene = (f) => { CAKE.visible = true; CAKE.position.set(107.7, 0.12, -18); A(k1, 111.8, -18.4, -0.15); face(k1, f); };
S(4, (t, d) => { mood('day'); cakeScene('flat'); k1.neck.rotation.y = -0.5 * pulse(t, 0.3, 1.2); cam(mixv([110.4, 4.8, -9.6, 110, 3.4, -18, 60], [110.3, 4.6, -10.2, 110, 3.4, -18, 58], sm(t / d))); });
S(4, (t, d) => { mood('day'); cakeScene('happy'); const k = ramp(t, d - 1.0, 0.3); show(k1, k, true); if (k > 0.3) cut(k1, t, d, { dist: 9, yaw: 0.25 }); else cu(k1, t, d, { dist: 8, yaw: 0.25 }); }, 'He', 1);
// 5 He has told the truth for sixty years. About your haircut. About your cooking. About your baby.
S(5, (t, d) => { mood('day'); A(t1, 4, HZ, 0); hipsP(t1); face(t1, 'flat'); cu(t1, t, d, { dist: 9.5, push: 2, fov: 40 }); });
const truth = (v, f) => (t, d) => { mood('day'); A(t1, 3, HZ, PI / 2); pointP(t1); face(t1, 'flat'); A(v, 8.6, HZ, -PI / 2); face(v, t > 0.25 ? f : 'smile'); v.neck.rotation.x = t > 0.25 ? 0.2 : 0; cam(mixv([5.8, 4.9, 12, 5.8, 4.5, HZ, 58], [5.8, 4.9, 11, 5.8, 4.5, HZ, 58], eo(t / d))); };
S(5, truth(t2, 'sad'), 'About', 0); S(5, truth(painter, 'shock'), 'About', 1); S(5, truth(mom, 'sad'), 'About', 2);
// 6 Nobody invites him to parties.
S(6, (t, d) => { mood('dusk'); A(t1, -74, -12.8, 0, 0.3); face(t1, 'sad'); t1.neck.rotation.x = 0.3; cam(mixv([-71.5, 4.8, -2, -74, 4.6, -12.8, 44], [-72, 4.8, -4, -74, 4.6, -12.8, 44], sm(t / d))); });
// 7 The mailman used his on a dog.
const DOGP = [-55.4, -14.2], MDOG = [-51.4, -12.4, -1.95];
S(7, (t, d) => { mood('day'); DOG.position.set(DOGP[0], 0, DOGP[1]); DOG.rotation.y = 0.35; A(mail, MDOG[0], MDOG[1], MDOG[2]); face(mail, 'stache'); cam(mixv([-51.6, 7.6, -3.6, -52.8, 2.6, -14, 56], [-51.9, 7, -4.4, -52.8, 2.6, -14, 54], sm(t / d))); });
// 8 Nice doggy.
S(8, (t, d) => { mood('day'); DOG.position.set(DOGP[0] + sin(t * 40) * 0.05, 0, DOGP[1]); DOG.rotation.y = 0.35; A(mail, MDOG[0], MDOG[1], MDOG[2]); pointP(mail, -1.1); mail.aR.sh.rotation.x = -1.1 + sin(t * 8) * 0.12; face(mail, 'stache'); cam(mixv([-55.6, 6.6, -4.6, -53.4, 2.8, -14, 52], [-55.4, 6.2, -5.4, -53.4, 2.8, -14, 50], eo(t / d))); });
// 9 It was not a nice doggy.
S(9, (t, d) => { mood('day'); const x = -52 + t * 8; A(mail, x, -0.6, PI / 2); runP(mail, t, 13); armsUpP(mail, 1, sin(t * 20) * 0.15); face(mail, 'stachesad'); dogRun(x - 4.4, -0.8, PI / 2, t); cam([x - 1.0, 4.4, 13, x - 1.9, 3.3, -0.8, 54]); });
// 10 So in this town, you never ask a question unless you want the answer.
const YK = [[zara, 111.5, -20, 0.5], [dash, 120.5, -20, -0.5], [milo, 116, -26.5, 0]];
function yard(t) { YK.forEach(([c, x, z, ry]) => { A(c, x, z, ry); face(c, 'smile'); }); dashHat.visible = true; prop.rotation.y = t * 9; }
S(10, (t, d) => { mood('day'); shadowHalf = 40; yard(t); cam(mixv([110, 12, 2, 116, 2, -21, 54], [112, 9, -2, 116, 3, -21, 54], sm(t / d))); });
// 11 Do you like my hat?
S(11, (t, d) => { mood('day'); yard(t); dash.neck.rotation.z = sin(t * 5) * 0.08; cu(dash, t, d, { dist: 9.5, ty: 1.0, up: 0.6, fov: 42, yaw: 0.3 }); });
// 12 No.
S(12, (t, d) => { mood('day'); yard(t); hipsP(zara); face(zara, 'flat'); cu(zara, t, d, { dist: 7.5, yaw: -0.2 }); });
// 13 Dash still has his ticket. He's saving it for something big.
S(13, (t, d) => { mood('day'); yard(t); show(dash, 1); cut(dash, t, d, { dist: 11, yaw: 0.3, push: 2.2, mix: 0.55, fov: 44 }); });
// 14 The dog ate my homework. It's gonna be legendary.
S(14, (t, d, w) => { mood('day'); yard(t); show(dash, 1); const k = ramp(t, w('legendary') - 0.1, 0.3); dash.aL.sh.rotation.set(-2.8 * k, 0, -0.3 * k); dash.neck.rotation.x = -0.25 * k; cu(dash, t, d, { dist: 10.5, yaw: 0.05, ty: 0.9, up: -1.2 - k, fov: 46 }); });
// 15 Zara says she'll never use hers.
S(15, (t, d) => { mood('day'); yard(t); show(zara, 1, false, 0.5); face(zara, 'flat'); cut(zara, t, d, { dist: 10, yaw: -0.25 }); });
// 16 I don't need it.
S(16, (t, d) => { mood('day'); yard(t); hipsP(zara); face(zara, 'happy'); zara.neck.rotation.z = 0.1; cu(zara, t, d, { dist: 7, yaw: -0.1 }); });
// 17 Which is exactly what a liar would say.
S(17, (t, d) => { mood('day'); A(milo, 116, -26.5, 0); face(milo, 'flat'); milo.neck.rotation.y = -0.5 * (1 - ramp(t, 0.5, 0.3)); cu(milo, t, d, { dist: 7.4 }); });
// 18 Me? I kept mine in my shoe. For emergencies.
S(18, (t, d) => { mood('day'); A(milo, 116, -26.5, 0); face(milo, 'happy'); cu(milo, t, d, { dist: 6.8, push: 0 }); });
S(18, (t, d) => { mood('day'); A(milo, 116, -26.5, 0); ft(0, 117.42, 0.62 + ramp(t, 0.5, 0.5) * 0.6, -26.3, 0, 0, -0.12, 0.8); cam(mixv([118.8, 2, -21, 116.9, 1.2, -26.3, 44], [118.6, 1.9, -21.8, 116.9, 1.3, -26.3, 44], eo(t / d))); }, 'I');
S(18, (t, d) => { mood('day'); A(milo, 116, -26.5, 0); face(milo, t > 0.35 ? 'blink' : 'happy'); milo.neck.rotation.z = 0.1; cu(milo, t, d, { dist: 6.4, push: 0.4 }); }, 'For');
// 19 My mom works nights at the hospital. So after dark, it's just me, my little sister Mochi, and Grandma.
S(19, (t, d) => { mood('dusk'); A(mom, MX, -13.2 + t * 1.9, 0, 0.3); walkP(mom, t, 6, 0.5); mom.aR.sh.rotation.set(0, 0, 2.2); mom.aR.el.rotation.z = 0.4 + sin(t * 9) * 0.4; face(mom, 'happy'); A(milo, MX - 2.6, -17.4, 0.1, PORCH); milo.aL.sh.rotation.z = -2.3; milo.aL.el.rotation.z = -0.4 - sin(t * 9) * 0.4; face(milo, 'happy');
  A(mochi, MX + 2.6, -17.4, -0.1, PORCH); armsUpP(mochi, 1, sin(t * 10) * 0.2); face(mochi, 'happy'); cam(mixv([MX + 8, 4.6, -1, MX, 4.8, -14, 50], [MX + 7, 4.6, 0.5, MX, 4.6, -13, 50], sm(t / d))); });
S(19, (t, d) => { mood('inside'); sitChair(t, true); gran.aR.el.rotation.x = -0.9 + sin(t * 12) * 0.1; A(milo, 395.8, 3.4, 0.2, 0); face(milo, 'smile'); A(mochi, 398.4, -1.4, -0.2, 0); face(mochi, 'cat'); mochi.body.userData.tail.rotation.y = sin(t * 5) * 0.5; cam(mixv([397, 6.4, 17, 395, 4.4, 0, 50], [396.5, 6, 15, 395, 4.4, 0, 50], sm(t / d))); }, 'So');
// 20 Then last winter, Grandma got sick. Really sick. Mom took her to the hospital in the middle of the night.
S(20, (t, d) => { mood('inside'); sitChair(t, false); A(milo, 394.0, 3.6, -1.3, 0); face(milo, 'sad'); A(mochi, 397.0, 4.8, -1.4, 0); face(mochi, 'sad'); cam(mixv([393.6, 5.6, 14.5, 392.6, 3.8, 3, 56], [393.2, 5.2, 13, 392.4, 3.8, 3, 54], sm(t / d))); });
S(20, (t, d) => { mood('night'); A(gran, MX, -13.2 + Math.min(t, 2.4) * 0.7, 0, 0.3); if (t < 2.4) walkP(gran, t, 3, 0.25); gran.body.rotation.x = 0.25; face(gran, 'granny'); A(mom, MX + 2.8, -8.1, PI - 0.6, 0.3); mom.aR.sh.rotation.x = -1.0; face(mom, 'sad');
  A(milo, MX - 2.6, -17.4, 0.1, PORCH); face(milo, 'sad'); A(mochi, MX + 2.6, -17.4, -0.1, PORCH); face(mochi, 'sad'); cam(mixv([MX - 6.5, 4.8, -2.5, MX + 0.6, 4.2, -12.5, 56], [MX - 6, 4.6, -3.5, MX + 0.6, 4.2, -12.5, 54], sm(t / d))); }, 'Mom');
// 21 Mochi stood at the front door until morning.
const MD = [392.2, -6.2], MM = [396.8, -4.6], MRY = -1.86, CRY = 1.28;
S(21, (t, d) => { mood('inside'); inDoor.rotation.y = -1.55; OUTM.color.copy(NIGHTC).lerp(DAWN, sm(t / d)); A(mochi, MD[0], MD[1], PI, 0); A(milo, MM[0], MM[1], MRY, 0); face(milo, 'sad'); cam(mixv([395.4, 7.4, 8, 392.4, 3.6, -8, 46], [394.8, 7, 6, 392.3, 3.6, -8, 46], sm(t / d))); });
// 22 Milo? Is Grandma going to be okay?
const doorPair = (mf, lf) => { inDoor.rotation.y = -1.55; OUTM.color.copy(DAWN); A(mochi, MD[0], MD[1], CRY, 0); face(mochi, mf); A(milo, MM[0], MM[1], MRY, 0); face(milo, lf); };
const cuMochi = (t, d) => cu(mochi, t, d, { dist: 6.6, yaw: -0.35, push: 0.5 }), cuMilo = (t, d, o = {}) => cu(milo, t, d, { dist: 6.6, yaw: 0.35, push: 0.5, ...o });
S(22, (t, d) => { mood('inside'); doorPair('sad', 'sad'); cuMochi(t, d); });
// 23 I didn't know. Nobody knew. And in this town, you don't say it unless you're sure.
S(23, (t, d) => { mood('inside'); doorPair('sad', 'sad'); cuMilo(t, d); });
S(23, (t, d) => { mood('inside'); OUTM.color.copy(DAWN); cam(mixv([394, 5.2, 13, 389.8, 3, 2, 44], [393.4, 5, 11.6, 389.8, 3, 2, 44], sm(t / d))); }, 'Nobody');
S(23, (t, d) => { mood('inside'); doorPair('sad', 'flat'); cuMilo(t, d, { dist: 6.2, push: 0.9 }); }, 'And');
// 24 I looked at her. And I took off my shoe.
S(24, (t, d) => { mood('inside'); doorPair('sad', 'sad'); cam(mixv([394.2, 5.6, 9.4, 394.2, 4.5, -5.4, 58], [394.2, 5.4, 8.4, 394.2, 4.5, -5.4, 58], sm(t / d))); });
S(24, (t, d) => { mood('inside'); doorPair('sad', 'sad'); ft(0, 396.4, 0.6 + ramp(t, 0.35, 0.7) * 0.5, -3.26, 0, MRY, 0, 0.8); cam(mixv([392.4, 2.2, -2.2, 396.3, 1.4, -3.7, 46], [392.9, 2.2, -2.4, 396.3, 1.5, -3.7, 44], sm(t / d))); }, 'And');
// 25 Yes. I promise.
S(25, (t, d) => { mood('inside'); doorPair('sad', 'smile'); milo.neck.rotation.x = pulse(t, 0.05, 0.4) * 0.2; cuMilo(t, d); });
S(25, (t, d) => { mood('inside'); doorPair('happy', 'smile'); cuMochi(t, d); }, 'I');
// 26 The mailman was at the door before I finished the sentence.
const PM = [397.7, -5], PL = [391.9, -5], MW = [399.4, -1.2];
const watch = (f = 'shock') => { A(mochi, MW[0], MW[1], -2.0, 0); face(mochi, f); };
S(26, (t, d) => { mood('inside'); inDoor.rotation.y = -1.55; OUTM.color.copy(DAWN); const k = sm(t / (d - 0.3)); A(mail, 391.6 + 0.3 * sm((k - 0.75) / 0.25), lerp(-13.5, PL[1], k), 0, 0); if (k < 1) { waddle(mail, t, 9, 0.2); mail.aR.sh.rotation.x = mail.aL.sh.rotation.x = 0; mail.body.rotation.z = 0; } face(mail, 'stache'); A(milo, PM[0], PM[1], -PI / 2, 0); face(milo, 'shock'); watch();
  cam(mixv([398.6, 5.2, 7.4, 393.4, 4.6, -6, 50], [397.8, 5.2, 6.4, 393.4, 4.6, -6, 50], sm(t / d))); });
// 27 Ticket, please.
const punchScene = (t, mk, sq, tk, holed, mf = 'shock') => { inDoor.rotation.y = -1.55; OUTM.color.copy(DAWN); A(mail, PL[0], PL[1], PI / 2, 0); punchP(mk, sq); face(mail, 'stache'); A(milo, PM[0], PM[1], -PI / 2, 0); if (tk) offer(milo, tk, holed); face(milo, mf); watch(); };
S(27, (t, d) => { mood('inside'); punchScene(t, ramp(t, 0.05, 0.3), Math.abs(sin(t * 14)) * 0.6, 0, false); cam(mixv([397.4, 5.2, 0.4, 391.8, 4.5, -4.4, 44], [397, 5.2, 0, 391.8, 4.5, -4.4, 44], eo(t / d))); });
// 28 Click. One little hole. That was it. My one lie. Gone.
S(28, (t, d) => { mood('inside'); punchScene(t, 1, pulse(t, 0.02, 0.3), 1, t > 0.17, 'sad'); cam(mixv([394.8, 4.4, 4, 394.8, 3.9, -3.5, 36], [394.8, 4.3, 2.8, 394.8, 3.9, -3.5, 34], eo(t / d))); });
S(28, (t, d) => { mood('inside'); punchScene(t, 0, 0, 1, true, 'sad'); const p = wpos(TK.milo); cam(mixv([p.x + 0.6, p.y + 0.6, p.z + 6.4, p.x + 0.3, p.y, p.z, 30], [p.x + 0.5, p.y + 0.5, p.z + 5.4, p.x + 0.3, p.y, p.z, 30], eo(t / d))); }, 'One');
S(28, (t, d) => { mood('inside'); punchScene(t, 0, 0, 0, true, 'sad'); show(milo, 1, true, 0.45); milo.neck.rotation.set(-0.15, 0, -0.12); cut(milo, t, d, { dist: 8, yaw: 0.5 }); }, 'That');
S(28, (t, d) => { mood('inside'); inDoor.rotation.y = -1.55; OUTM.color.copy(DAWN); A(mail, 391.5, -9 - t * 3.2, PI, 0); waddle(mail, t, 8, 0.2); A(milo, PM[0], PM[1], -PI / 2, 0); face(milo, 'sad'); milo.neck.rotation.x = 0.3; watch('sad'); cam(mixv([397.4, 5.2, 6.4, 393.6, 4.4, -6, 48], [397.4, 5.2, 6, 393.9, 4.4, -6, 48], sm(t / d))); }, 'Gone');
// 29 Mochi fell asleep in two minutes. I didn't sleep at all.
S(29, (t, d) => { mood('inside'); sitIn(mochi, t, true, 'sleep', 'cat'); mochi.body.userData.tail.visible = false; cam(mixv([393, 5, 12, 389.6, 3.7, 2.2, 40], [392.4, 4.8, 10.8, 389.6, 3.7, 2.2, 40], sm(t / d))); });
S(29, (t, d) => { mood('inside'); inDoor.rotation.y = -1.55; OUTM.color.copy(DAWN); A(milo, 392.2, -6.4, PI, 0); cam(mixv([395.2, 7.4, 6, 392.2, 3.8, -8, 44], [394.8, 7, 4.4, 392.2, 3.8, -8, 44], sm(t / d))); }, 'I');
// 30 But three days later, Grandma came home.
S(30, (t, d) => { mood('day'); A(gran, MX, -7.4 - t * 1.2, PI, 0.3); walkP(gran, t, 4.5, 0.3); face(gran, 'granny'); A(mom, MX + 4.3, -7.3 - t * 0.5, PI, 0.3); walkP(mom, t + 1, 4.5, 0.3); face(mom, 'happy'); cam(mixv([MX - 3.2, 5.4, -16.6, MX + 0.4, 4.4, -8, 50], [MX - 3, 5.2, -16.2, MX + 0.3, 4.4, -8, 48], sm(t / d))); });
// 31 I'm fine. Never felt better.
S(31, (t, d) => { mood('day'); A(gran, MX, -12.6, PI, 0.3); gran.aL.sh.rotation.set(0, 0, -2.1); gran.aL.el.rotation.z = -0.4 + sin(t * 9) * 0.3; face(gran, 'granny'); cu(gran, t, d, { dist: 6.6, yaw: 0.12, push: 0.5, tx: 0.4 }); });
// 32 She could barely make it up the porch steps.
S(32, (t, d) => { mood('day'); A(gran, MX, -13.5, PI, 0.3); gran.body.rotation.x = 0.3 + sin(t * 3) * 0.04; gran.lR.sh.rotation.x = -0.5 - sin(t * 3) * 0.1; gran.lR.el.rotation.x = 0.9; face(gran, 'grannyshock'); A(mom, MX, -9.6, PI, 0.3); mom.aL.sh.rotation.x = -1.1; mom.aR.sh.rotation.x = -1.1; face(mom, 'sad');
  cam(mixv([MX + 9.6, 4.8, -12.9, MX, 3.8, -13.2, 50], [MX + 9, 4.6, -12.9, MX, 3.8, -13.2, 50], sm(t / d))); });
// 33 That night, I hung up her coat, and something fell out of the pocket.
const RACK = [390.3, -4.6, -2.1], TKF = [388.7, -4.4];
S(33, (t, d) => { mood('inside'); A(milo, RACK[0], RACK[1], RACK[2], 0); milo.aR.sh.rotation.x = -1.9; milo.aL.sh.rotation.x = -1.9; cam(mixv([394.4, 5.6, 2.6, 388.8, 4.8, -6, 52], [393.8, 5.4, 1.8, 388.8, 4.8, -6, 52], sm(t / d))); });
S(33, (t, d) => { mood('inside'); A(milo, RACK[0], RACK[1], RACK[2], 0); milo.neck.rotation.x = 0.35 * ramp(t, 0.6, 0.4); const k = Math.min(1, (t / 0.75) ** 2); { const rx = lerp(0.4, -PI / 2, k); ft(0, TKF[0], Math.max(lerp(4.4, 0.14, k), 0.14 + Math.abs(Math.cos(rx)) * 0.7), TKF[1], rx, lerp(1.5, 0.5, k), 0, 1); } cam(mixv([392.4, 2.4, 1.2, 389, 1.6, -4.6, 44], [392, 2, 0.4, 389, 0.8, -4.6, 44], sm(t / 0.9))); }, 'and');
// 34 Her ticket. Eighty years old. Not one hole.
S(34, (t, d) => { mood('inside'); ft(0, TKF[0], 0.14, TKF[1], -PI / 2, 0, 0.5, 1); cam(mixv([388.9, 4.2, -2.6, 388.7, 0, -4.4, 40], [388.8, 3.4, -3, 388.7, 0, -4.4, 40], eo(t / d))); });
const HOLD = [393.4, -2.6];
const holdIt = (f) => { A(milo, HOLD[0], HOLD[1], 0.15, 0); show(milo, 1, false, 0.45); face(milo, f); };
S(34, (t, d) => { mood('inside'); holdIt('shock'); milo.neck.rotation.set(-0.2, 0, -0.15); cut(milo, t, d, { dist: 9 }); }, 'Eighty');
S(34, (t, d) => { mood('inside'); holdIt('shock'); const p = wpos(TK.milo); cam(mixv([p.x + 0.5, p.y + 0.1, p.z + 5.6, p.x, p.y, p.z, 30], [p.x + 0.4, p.y + 0.1, p.z + 4.6, p.x, p.y, p.z, 30], eo(t / d))); }, 'Not');
// 35 Which was impossible. Because Grandma says things. All the time.
S(35, (t, d) => { mood('inside'); holdIt('flat'); cu(milo, t, d, { dist: 7 }); });
S(35, (t, d) => { mood('inside'); sitChair(t, true); gran.aR.el.rotation.x = -0.9 + sin(t * 12) * 0.1; gran.aL.el.rotation.x = -0.9 - sin(t * 12) * 0.1; cam(mixv([392.8, 4.8, 10, 389.6, 3.9, 2.2, 40], [392.2, 4.7, 8.8, 389.6, 3.9, 2.2, 40], sm(t / d))); }, 'Because');
// 36 I already ate. You have the last one.
S(36, (t, d) => { mood('day'); A(gran, 5.4, HZ, PI / 2); gran.aL.sh.rotation.set(-1.45, 0, 0); granDonut.visible = true; face(gran, 'granny'); A(milo, 10.8, HZ, -PI / 2); face(milo, 'happy'); A(mochi, 13.4, HZ - 0.8, -PI / 2 + 0.3); face(mochi, 'happy'); cam(mixv([8.8, 4.8, 13, 8.8, 4.2, HZ, 58], [8.8, 4.6, 12, 8.8, 4.2, HZ, 58], eo(t / d))); });
// 37 I'm not tired.
S(37, (t, d, w) => { mood('inside'); sitChair(t, t < w('tired') + 0.32); cam(mixv([391.9, 4.7, 10, 389.6, 4, 2.3, 36], [391.7, 4.7, 9.4, 389.6, 4, 2.3, 36], eo(t / d))); });
// 38 I never liked that vase anyway.
S(38, (t, d) => { mood('inside'); VASE.visible = true; VASE.position.set(398.6, 0, 4.2); A(mochi, 400.9, 4.6, -1.5, 0); face(mochi, 'shock'); armsUpP(mochi, 0.6); A(gran, 396.2, 4.4, 1.2, 0); gran.aR.sh.rotation.set(0, 0, 1.2); gran.aR.el.rotation.z = 0.5 + sin(t * 8) * 0.25; face(gran, 'granny');
  cam(mixv([398.5, 6, 18, 398.5, 3.2, 4.2, 56], [398.5, 5.6, 17, 398.5, 3.2, 4.2, 56], sm(t / d))); });
// 39 That's three before lunch. So I asked her.
S(39, (t, d) => { mood('inside'); A(milo, 394.4, 3.4, 0.1, 0); face(milo, 'flat'); cu(milo, t, d, { dist: 7 }); });
const ASK = [394.6, 4.4, -1.2];
const talk = (t, mf = 'smile', tick = 0) => { sitChair(t, true); A(milo, ASK[0], ASK[1], ASK[2], 0); face(milo, mf); if (tick) show(milo, tick, false, 0.4); };
const twoShot = (t, d) => cam(mixv([392.9, 5.4, 14.2, 391.9, 4.1, 3.4, 58], [392.6, 5.2, 13.4, 391.9, 4.1, 3.4, 58], sm(t / d)));
const cuGran = (t, d, o = {}) => cu(gran, t, d, { dist: 7.6, yaw: 0.25, ...o });
S(39, (t, d) => { mood('inside'); talk(t, 'flat'); twoShot(t, d); }, 'So');
// 40 Grandma? Why isn't your ticket punched?
S(40, (t, d) => { mood('inside'); const k = ramp(t, 0.25, 0.3); talk(t, 'shock', k); if (k > 0.3) cut(milo, t, d, { dist: 8.6, yaw: 0 }); else cu(milo, t, d, { dist: 7.6, yaw: 0 }); });
// 41 She looked at me for a long time. Then she laughed.
S(41, (t, d, w) => { mood('inside'); talk(t, 'shock', 1); const k = t > w('Then') ? 1 : 0, q = Math.abs(sin(t * 13)); cuGran(t, d, { push: 1.4 }); gran.body.position.y = 2 + k * q * 0.13; gran.neck.rotation.x = -0.12 * k - k * q * 0.08; gran.aR.sh.rotation.x = gran.aL.sh.rotation.x = -0.5 - k * q * 0.25; if (k) setFace(gran, q > 0.5 ? 'grannyshock' : 'granny'); });
// 42 Milo. Who do you think printed the tickets?
S(42, (t, d) => { mood('inside'); talk(t, 'shock', 1); gran.neck.rotation.set(0.12, 0.25, 0.08); cuGran(t, d, { dist: 6.8, yaw: 0.4 }); });
// 43 Eighty years ago, everybody in this town lied. About fish. About fences. About who ate the cake.
S(43, (t, d) => { mood('dawn'); shadowHalf = 40; [[t2, HX - 2.5, HZ, 0.55, 0, -1], [mom, HX + 2.5, HZ, -0.55, 1.6, 1], [t1, HX, HZ - 3, 0, 3.1, 0]].forEach(([c, x, z, ry, ph, side]) => { A(c, x, z, ry); face(c, 'happy'); const wv = 1.1 + sin(t * 6 + ph) * 0.35; c.aR.sh.rotation.set(0, 0, side > 0 ? wv : side < 0 ? 0.15 : 0.5 + sin(t * 5) * 0.15); c.aL.sh.rotation.set(0, 0, side < 0 ? -wv : side > 0 ? -0.15 : -0.5 - sin(t * 5) * 0.15); c.neck.rotation.z = sin(t * 3 + ph) * 0.08; }); cam(mixv([HX, 5.6, 12.5, HX, 4.5, HZ - 1, 56], [HX, 5.3, 11, HX, 4.5, HZ - 1, 56], sm(t / d))); });
S(43, (t, d) => { mood('dawn'); A(t2, 4, HZ, 0); spread(t2, 1.3 + sin(t * 6) * 0.12); face(t2, 'happy'); cam(mixv([4.5, 4.8, 9.6, 4, 4.5, HZ, 46], [4.3, 4.8, 8.6, 4, 4.5, HZ, 46], eo(t / d))); }, 'About', 0);
S(43, (t, d) => { mood('dawn'); A(painter, 2.6, HZ, PI / 2); pointP(painter); face(painter, 'flat'); A(t1, 9.0, HZ, -PI / 2); pointP(t1); face(t1, 'flat'); cam(mixv([5.8, 4.9, 12.6, 5.8, 4.5, HZ, 58], [5.8, 4.8, 11.6, 5.8, 4.5, HZ, 58], eo(t / d))); }, 'About', 1);
S(43, (t, d) => { mood('dawn'); cakeScene('happy'); k1.neck.rotation.z = sin(t * 6) * 0.08; cam(mixv([110.6, 4.8, -9.6, 110.1, 3.5, -18, 60], [110.5, 4.7, -10.2, 110.1, 3.5, -18, 58], eo(t / d))); }, 'About', 2);
// 44 So one night, a little girl printed a ticket for every person in town, and told them all the same thing.
S(44, (t, d) => { mood('dawn'); PRESS.visible = true; PRESS.position.set(32.6, 0.3, -12.9); A(k2, 32.6, -15.6, 0, 0.3); show(k2, 1, false, 0.5); k2.aR.sh.rotation.z = 0.5 + sin(t * 6) * 0.08; face(k2, 'happy'); cam(mixv([36.4, 5.6, -1, 33.6, 3.9, -13.6, 52], [35.8, 5.4, -2.4, 33.6, 4.1, -13.6, 52], sm(t / d))); });
S(44, (t, d) => { mood('dawn'); shadowHalf = 40; row(t, 1, 'shock'); A(k2, HX, HZ + 4.2, PI); face(k2, 'happy'); cam(mixv([HX + 14, 7, 12, HX, 4.4, HZ - 2, 50], [HX + 12, 6.4, 12, HX, 4.4, HZ - 2, 50], sm(t / d))); }, 'for');
S(44, (t, d) => { mood('dawn'); A(k2, HX, HZ, 0); k2.aL.sh.rotation.set(-2.7, 0, -0.25); face(k2, 'happy'); cu(k2, t, d, { dist: 8.4, ty: 0.3, fov: 40 }); }, 'and');
// 45 You only get one.
S(45, (t, d) => { mood('inside'); talk(t, 'shock'); show(gran, 1, false, 0.5); cut(gran, t, d, { dist: 9, yaw: 0.25 }); });
// 46 That was the lie. The only one that ever mattered.
S(46, (t, d) => { mood('inside'); talk(t, 'shock'); show(gran, 1, false, 0.5); cu(milo, t, d, { dist: 7.4, yaw: 0 }); });
S(46, (t, d) => { mood('inside'); talk(t, 'shock'); show(gran, 1, false, 0.5); const p = wpos(TK.gran); cam(mixv([p.x + 1.2, p.y + 0.2, p.z + 6, p.x, p.y, p.z, 30], [p.x + 0.9, p.y + 0.2, p.z + 4.8, p.x, p.y, p.z, 30], eo(t / d))); }, 'only');
// 47 For eighty years, a whole town told the truth, because nobody was brave enough to try a second one.
S(47, (t, d) => { mood('day'); shadowHalf = 50; row(t, 1); A(k1, -38.4, HZ + 5.2, 0.2); A(k2, -34.6, HZ + 4.4, -0.3); cam(mixv([-62, 13, 22, -37, 3, -5, 50], [-55, 10, 20, -37, 3.4, -5, 50], sm(t / d))); });
S(47, (t, d) => { mood('day'); A(t1, -42.4, HZ + 1.5, 0.15); show(t1, 1, true, 0.45); face(t1, 'sad'); t1.neck.rotation.set(-0.15, 0, -0.15); cut(t1, t, d, { dist: 9.4 }); }, 'because');
// 48 What about the mailman?
S(48, (t, d) => { mood('inside'); talk(t, 'smile'); milo.neck.rotation.z = 0.12; cu(milo, t, d, { dist: 7.2, yaw: 0 }); });
// 49 He just likes the hole punch.
S(49, (t, d) => { mood('inside'); talk(t, 'smile'); cuGran(t, d); });
S(49, (t, d) => { mood('day'); A(mail, -12, -1, 0.3); punchP(1, Math.abs(sin(t * 13)), -2.2); mail.neck.rotation.z = sin(t * 6.5) * 0.08; mail.air = Math.abs(sin(t * 6.5)) * 0.25; face(mail, 'stache'); cu(mail, t, d, { dist: 10, tx: -0.8, ty: 0.6, fov: 42, yaw: -0.1 }); }, 'likes');
// 50 She made me promise I would never tell a single soul. And I said, I promise.
S(50, (t, d) => { mood('inside'); talk(t, 'smile'); pointP(gran, -2.2); gran.neck.rotation.x = 0.12; twoShot(t, d); });
S(50, (t, d) => { mood('inside'); talk(t, 'smile'); milo.aL.sh.rotation.set(-2.8, 0, -0.3); cu(milo, t, d, { dist: 8.4, yaw: 0, ty: 0.3, tz: 0.6, fov: 40 }); }, 'And');
// 51 Which is why I'm telling you.
S(51, (t, d) => { mood('day'); A(milo, HX, HZ, 0); face(milo, t > d * 0.55 ? 'blink' : 'happy'); milo.neck.rotation.z = 0.08; cam(mixv([HX + 0.3, 5.3, 4.6, HX, 5.25, HZ, 36], [HX + 0.2, 5.3, 3.6, HX, 5.25, HZ, 36], eo(t / d))); });
// 52 Ticket, please.
const sneak = (t, k) => { A(mail, HX - 4.6 + k * 1.5, HZ - 1.7, 0.3); punchP(1, Math.abs(sin(t * 14)), -2.1); face(mail, 'stache'); };
S(52, (t, d) => { mood('day'); A(milo, HX, HZ, 0); face(milo, 'shock'); milo.neck.rotation.y = -0.6 * ramp(t, 0.15, 0.25); sneak(t, ramp(t, 0, 0.3)); cam(mixv([HX - 0.8, 5.4, 8.6, HX - 2, 5.5, HZ - 0.6, 44], [HX - 1, 5.4, 7.8, HX - 2, 5.5, HZ - 0.6, 44], eo(t / d))); });
// 53 He really does like that hole punch.
S(53, (t, d) => { mood('day'); A(milo, HX, HZ, 0); face(milo, 'flat'); sneak(t, 1); cam(mixv([HX - 0.2, 5.2, 5.2, HX - 0.9, 5.1, HZ - 0.4, 40], [HX - 0.2, 5.2, 4.6, HX - 0.8, 5.1, HZ - 0.4, 40], eo(t / d))); });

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
// whoever is speaking nods on each word; characters with an open-mouth face also open their mouth
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo }, MILO_TALKS = new Set([25, 40, 48, 51, 53]), MOUTH = { gran: 'shock', dash: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk] || (l.spk === 'milo' && (l.id === 25 || l.id === 48) ? 'happy' : null); if (mf && open) face(c, mf); }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = false; miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; mochiDoor.rotation.y = 0; mochiGlow.visible = true; OUTM.color.set('#0b1326'); padlock.visible = false; pellEyes.visible = false; tablePaper.visible = false;
  propsReset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t);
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
