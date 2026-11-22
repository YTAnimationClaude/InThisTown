// ====================== NOBODY STANDS: shots cut on the narration's word timings ======================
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
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + Math.cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });
const inHand = (c, o, dd = 1.5, arm = 'aR') => { c[arm].el.updateWorldMatrix(true, false); o.visible = true; o.position.copy(c[arm].el.localToWorld(new THREE.Vector3(0, -dd, 0))); return o; };
const SW = -8.9, SWY = 0.3, RDY = 0.12, PADY = 0.2;
const lookAtY = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
// ---------- poses ----------
function SitG(c, x, z, ry = 0, gy = PADY) { c.root.visible = true; c.floating = true; cast.push(c); idleP(c, _T); c.body.position.y = 2; c.root.rotation.set(0, ry, 0); c.root.position.set(x, gy + 0.5 - 2, z); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -PI / 2; l.el.rotation.x = 0; } if (c.body.userData.tail) c.body.userData.tail.visible = false; if (c === zara) ZSKIRT.scale.z = 0.78; return c; }
const hold = (c, k = 1, lift = -2.05) => { for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(lift * k, 0, s * 0.2 * k); l.el.rotation.set(-0.75 * k, 0, 0); } };       // both hands up at the front of the bag
const liftBag = (c, k) => { armsUpP(c, Math.min(1, k * 2)); const b = BAGS[c.o.name]; b.m.position.y = BY + 1.62 * k; if (k > 0.45) b.extras.forEach(e => e.visible = true); };
const flutter = (c, t, a = 0.06, ph = 0) => { const b = BAGS[c.o.name].m; b.rotation.z = sin(t * 13 + ph) * a; b.rotation.x = sin(t * 9 + ph) * a * 0.6; };
const eyeP = (c, s = 1) => { c.neck.updateWorldMatrix(true, false); return c.neck.localToWorld(new THREE.Vector3(s * 0.223, 0.80, 0.72)); };
const bagP = (c) => { const b = BAGS[c.o.name].m; b.updateWorldMatrix(true, false); return b.localToWorld(new THREE.Vector3(0, 0, 1)); };
const frontCam = (c, t, d, o = {}) => { const p = o.p || bagP(c), ry = c.root.rotation.y + (o.yaw ?? 0.2), D = (o.dist ?? 8) - eo(t / d) * (o.push ?? 0.7); cam([p.x + sin(ry) * D, p.y + (o.up ?? 0.2), p.z + Math.cos(ry) * D, p.x, p.y + (o.ty ?? 0), p.z, o.fov ?? 36]); };
const stroll = (c, x, z, ry, t, y = SWY, f = 5) => { A(c, x, z, ry, y); walkP(c, t, f, 0.35); return c; };

// 0 In this town, everyone wears a paper bag.
S(0, (t, d) => { mood('day'); shadowHalf = 36; stroll(mom, -2.4, -3.4 + t * 1.5, 0, t, RDY); stroll(mochi, 2.4, -4.6 + t * 1.5, 0, t + 0.4, RDY); stroll(mail, 12 - t * 1.4, SW, -PI / 2, t + 0.2); cam(mixv([0.6, 4.8, 15.5, 0, 3.6, -3.5, 50], [0.5, 4.6, 14.4, 0, 3.6, -3.5, 50], sm(t / d))); });
// 1 On your head. From the day you're born. Nobody here has ever seen a face. Not even their own.
S(1, (t, d) => { mood('day'); A(mochi, -27, SW, 0.15); mochi.neck.rotation.z = sin(t * 3) * 0.1; spread(mochi, 0.5 + sin(t * 6) * 0.1); frontCam(mochi, t, d, { dist: 8.6, fov: 38, ty: -0.3 }); });
const three = (t) => { A(dash, 111.6, -20, 0.25, RDY); A(milo, 116, -19, 0, RDY); A(zara, 120.4, -20, -0.25, RDY); };
S(1, (t, d) => { mood('day'); three(t); for (const c of [dash, milo, zara]) c.neck.rotation.y = sin(t * 2 + c.root.position.x) * 0.25; cam(mixv([116.2, 5.2, 5.5, 116, 3.9, -19.6, 56], [116.1, 5.1, 4.2, 116, 3.9, -19.6, 56], sm(t / d))); }, 'Nobody');
S(1, (t, d) => { mood('day'); three(t); milo.neck.rotation.z = 0.14 * ramp(t, 0.2, 0.4); milo.aR.sh.rotation.set(-2.05 * ramp(t, 0.1, 0.4), 0, 0.1); milo.aR.el.rotation.x = -0.75 * ramp(t, 0.1, 0.4); frontCam(milo, t, d, { dist: 8, yaw: 0.25 }); }, 'Not');
// 2 You can see through the paper, a little. Everything looks sort of brown. I thought that's just what colour the world was.
const pov = (t) => { brown.style.display = 'block'; renderer.domElement.style.filter = 'sepia(0.8) saturate(1.3) brightness(1.08)'; A(zara, 21.4, SW, 0.1, SWY); A(dash, 25.8, SW, -0.15, SWY); for (const c of [zara, dash]) { c.aR.sh.rotation.set(0, 0, 2.3); c.aR.el.rotation.z = 0.35 + sin(t * 8 + c.root.position.x) * 0.3; } };
S(2, (t, d) => { mood('day'); pov(t); cam(mixv([23.9, 4.3, 5.6, 23.6, 4, -9, 54], [23.8, 4.3, 4.6, 23.6, 4, -9, 54], sm(t / d))); });
S(2, (t, d) => { mood('day'); pov(t); const k = sm((t - 0.5) / 1.6); cam([23.8, 4.3, 4.6, 23.6, lerp(4, 22, k), -9 - k * 4, 54]); }, 'I');
// 3 And since nobody can see your face, you draw one on. That's the fun part.
const DRAW = [-27, SW];
const drawing = (t, done) => { A(milo, DRAW[0], DRAW[1], 0.1); bagV(milo, done ? 0 : 1); milo.aR.sh.rotation.set(-2.05, 0, 0.1); milo.aR.el.rotation.set(-0.75 + (done ? 0 : sin(t * 11) * 0.05), 0, done ? 0 : sin(t * 7) * 0.08); MARK.milo.visible = true; };
S(3, (t, d) => { mood('day'); drawing(t, false); frontCam(milo, t, d, { dist: 8.4, yaw: 0.15, ty: -0.2 }); });
S(3, (t, d) => { mood('day'); drawing(t, t > 0.45); frontCam(milo, t, d, { dist: 6.6, yaw: 0.15, push: 0.5 }); }, 'you', 0);
S(3, (t, d) => { mood('day'); drawing(t, true); milo.aR.sh.rotation.set(-2.6, 0, 0.3); milo.aR.el.rotation.set(-0.1, 0, 0); milo.air = Math.abs(sin(t * 8)) * 0.25; frontCam(milo, t, d, { dist: 9.5, yaw: 0.1, fov: 40, ty: -0.6 }); }, "That's");
// 4 Dash drew sunglasses. Mochi drew whiskers. Mister Pell drew a frown, in permanent marker.
S(4, (t, d) => { mood('day'); A(dash, 116, -19, 0.1, RDY); dash.neck.rotation.z = -0.1; frontCam(dash, t, d, { dist: 7.6 }); });
S(4, (t, d) => { mood('day'); A(mochi, -27, SW, 0.1); mochi.air = Math.abs(sin(t * 9)) * 0.25; frontCam(mochi, t, d, { dist: 7.6, yaw: -0.2 }); }, 'Mochi');
const PP = [-74, -16.7], PG = [-74, -12.7];
const pell = (t) => { A(t1, PG[0], PG[1], 0, 0.17); t1.aR.sh.rotation.z = 0.12; };
S(4, (t, d) => { mood('day'); pell(t); frontCam(t1, t, d, { dist: 8.2, yaw: 0.2, up: -0.6 }); }, 'Mister');
// 5 It's accurate.
S(5, (t, d) => { mood('day'); pell(t); frontCam(t1, t, d, { dist: 6.8, yaw: -0.15, up: -0.4, push: 0.3 }); });
// 6 Mom draws a new one every morning. Mostly the one that means, don't talk to me yet.
const MP = [-24, -17.9];
const mum = (t) => { A(mom, MP[0], MP[1], 0, PORCH); fill(MP[0] + 2, 4.6, MP[1] + 6.5, 26); MUG.visible = true; mom.aL.sh.rotation.set(-1.2, 0, -0.1); mom.aL.el.rotation.x = -0.3; };
S(6, (t, d) => { mood('dawn'); mum(t); cam(mixv([-21.8, 4.8, -7, -24, 4.7, -18.2, 46], [-22.2, 4.8, -8, -24, 4.7, -18.2, 46], sm(t / d))); });
S(6, (t, d) => { mood('dawn'); mum(t); mom.aL.sh.rotation.x = -1.2 - 0.25 * pulse(t, 0.9, 1.0); frontCam(mom, t, d, { dist: 7.2, yaw: 0.25, up: -0.3 }); }, 'Mostly');
// 7 And my best friend Zara has the best one in school. The biggest smile you ever saw. She never changes it.
const YZ = [116, -19];
const star = (t) => { A(zara, YZ[0], YZ[1], 0, RDY); };
S(7, (t, d) => { mood('day'); star(t); zara.aR.sh.rotation.set(0, 0, 2.3); zara.aR.el.rotation.z = 0.35 + sin(t * 9) * 0.3; A(k1, 111.6, -15.4, 2.2, RDY); A(k2, 120.6, -15.2, -2.2, RDY); cam(mixv([116.6, 5, -4, 116, 3.8, -19, 50], [116.4, 4.8, -5.4, 116, 3.8, -19, 50], sm(t / d))); });
S(7, (t, d) => { mood('day'); star(t); frontCam(zara, t, d, { dist: 6.4, yaw: 0.12, push: 1.0, fov: 34 }); }, 'The');
S(7, (t, d) => { mood('day'); star(t); zara.neck.rotation.z = 0.12; spread(zara, 0.5); frontCam(zara, t, d, { dist: 9.4, yaw: -0.2, fov: 40, ty: -0.7 }); }, 'She');
// 8 Why would I?
S(8, (t, d) => { mood('day'); star(t); zara.neck.rotation.z = -0.12; frontCam(zara, t, d, { dist: 7, yaw: 0.2 }); });
// 9 Then this morning, on the way to school, the wind picked up. Zara's bag caught on the fence. And it tore.
const WZ = -8.9, SNAG = 74.25;
const walk2 = (t, x, w = 0) => { stroll(zara, x, WZ, PI / 2, t); stroll(milo, x - 4.4, WZ, PI / 2, t + 0.5); if (w) { wind(x, 5, -8, t, w); flutter(zara, t, 0.07 * w); flutter(milo, t, 0.07 * w, 2); } };
S(9, (t, d) => { mood('day'); const x = 58 + t * 2.4; walk2(t, x); cam([x + 7.5, 4.4, 2.4, x - 1.6, 3.8, -9, 50]); });
S(9, (t, d) => { mood('day'); const x = 64.5 + t * 2.4; walk2(t, x, ramp(t, 0, 0.5)); cam([x + 7.5, 4.6, 2.4, x - 1.6, 3.9, -9, 52]); }, 'the', 1);
const snag = (t, k) => { A(zara, SNAG - 1.0, WZ, PI / 2); A(milo, SNAG - 5.6, WZ, PI / 2); wind(SNAG, 5, -8, t, 1); flutter(milo, t, 0.07, 2); const b = BAGS.zara.m; b.rotation.z = -0.3 * k + sin(t * 20) * 0.02; b.position.x = 0.3 * k; b.position.y = BY + 0.35 * k; zara.body.rotation.z = -0.13 * k; setFace(zara, 'shock'); zara.aL.sh.rotation.z = -0.6 * k; zara.aR.sh.rotation.x = -0.8 * k; };
S(9, (t, d) => { mood('day'); snag(t, ramp(t, 0.1, 0.35)); cam(mixv([SNAG + 5.6, 5.6, -3.6, SNAG - 0.6, 5, -10.4, 44], [SNAG + 4.6, 5.6, -5, SNAG - 0.6, 5.2, -10.6, 40], sm(t / d))); }, "Zara's");
const torn = (t, f = 'cry', dx = 1.6) => { A(zara, SNAG + dx, -8.9, PI / 2 - 0.5); bagV(zara, 1); setFace(zara, f); put(SCRAP, SNAG, 5.42, IF.z + 0.12, 0.3).rotation.z = 0.3 + sin(t * 9) * 0.2; };
S(9, (t, d) => { mood('day'); torn(t, 'cry', 3.4); wind(SNAG, 5, -8, t, 1 - sm(t / d)); cam(mixv([SNAG - 1.4, 5.5, -6.4, SNAG, 5.4, IF.z, 34], [SNAG - 1.2, 5.5, -7.2, SNAG, 5.4, IF.z, 30], eo(t / d))); }, 'And');
// 10 Just a little. Right across the smile.
S(10, (t, d) => { mood('day'); torn(t); frontCam(zara, t, d, { dist: 6.6, yaw: 0.12, push: 0.6, fov: 34 }); });
// 11 And through the hole, I saw an eye. A real one. I had never seen one before.
const eyeCam = (t, d, a, b, f = 26) => { const p = eyeP(zara, 1), ry = zara.root.rotation.y + 0.1; cam([p.x + sin(ry) * lerp(a, b, eo(t / d)), p.y + 0.05, p.z + Math.cos(ry) * lerp(a, b, eo(t / d)), p.x, p.y - 0.05, p.z, f]); };
S(11, (t, d) => { mood('day'); torn(t); eyeCam(t, d, 5.4, 4.2); });
S(11, (t, d) => { mood('day'); torn(t, t % 1.4 > 1.25 ? 'sad' : 'cry'); eyeCam(t, d, 3.6, 3.0, 24); }, 'A');
// 12 It was crying. I think it had been crying for a while. Under the biggest smile in school.
S(12, (t, d) => { mood('day'); torn(t); eyeCam(t, d, 3.0, 2.6, 24); });
S(12, (t, d) => { mood('day'); torn(t); frontCam(zara, t, d, { dist: 5.2, yaw: 0.1, push: -3.2, fov: 36 }); }, 'Under');
// 13 Don't look!
S(13, (t, d) => { mood('day'); torn(t); hold(zara, ramp(t, 0, 0.2)); zara.body.rotation.x = -0.06; frontCam(zara, t, d, { dist: 8.4, yaw: 0.15, ty: -0.4, fov: 40, push: 0 }); });
// 14 She ran. I found her behind the bakery, holding the tear shut with both hands.
S(14, (t, d) => { mood('day'); shadowHalf = 34; const x = SNAG + 1.6 + t * 10; A(zara, x, -8.1, PI / 2); runP(zara, t, 13); zara.lR.sh.rotation.x *= 0.8; zara.lL.sh.rotation.x *= 0.8; ZSKIRT.scale.z = 0.78; bagV(zara, 1); hold(zara); put(SCRAP, SNAG, 5.42, IF.z + 0.12, 0.3).rotation.z = 0.4; A(milo, SNAG - 5.6, WZ, PI / 2 - 0.3); milo.aL.sh.rotation.set(-1.4, 0, -0.1); cam(mixv([SNAG - 8, 4.8, 2.5, SNAG + 2, 3.8, -8.8, 54], [SNAG - 6, 4.8, 2.5, SNAG + 5, 3.8, -8.8, 54], sm(t / d))); });
const ZS = [BB.x - 1.75, -28.6], MS = [BB.x - 1.75, -23.8], MSTAND = [BB.x - 4.2, -20.4], SIT = -PI / 2;
const hidden = (t, o = {}) => { mood('day'); SitG(zara, ZS[0], ZS[1], SIT); bagV(zara, 1); setFace(zara, o.zf || 'cry'); hold(zara, o.hold ?? 1); zara.neck.rotation.x = o.down ?? 0.22; };
const TWO = [[-17, 4.6, -17.5, -4.6, 2.9, -26.2, 58], [-16.2, 4.4, -18.1, -4.6, 2.9, -26.2, 58]], BACK = [[-15.4, 4.5, -35.8, -4.6, 2.9, -26.2, 58], [-14.8, 4.3, -35.2, -4.6, 2.9, -26.2, 58]], ONZ = [[-11.4, 3.7, -24.4, -4.9, 3.4, -28.6, 46], [-10.8, 3.7, -24.8, -4.9, 3.6, -28.6, 46]], ONM = [[-11.4, 3.7, -19.6, -4.9, 3.4, -23.8, 46], [-10.8, 3.7, -20, -4.9, 3.6, -23.8, 46]];
const alleyCam = (t, d, a = TWO[0], b = TWO[1]) => cam(mixv(a, b, sm(t / d)));
const stands = (t, o = {}) => { A(milo, MSTAND[0], MSTAND[1], 2.87, PADY); milo.neck.rotation.set(0.14, 0, 0); fill(MSTAND[0] - 2.5, 5, MSTAND[1] - 6, 22); };
S(14, (t, d) => { hidden(t); const k = Math.min(t / 2.4, 1); A(milo, MSTAND[0], -13.6 + (MSTAND[1] + 13.6) * k, PI - 0.13 * sm((t - 1.8) / 0.6), k < 1 ? 0.3 + (PADY - 0.3) * sm((k - 0.6) * 5) : PADY); if (k < 1) walkP(milo, t, 6, 0.4); alleyCam(t, d, [-9.5, 4.2, -41, -5.1, 2.8, -26, 54], [-9.3, 4.1, -40, -5.1, 2.8, -26, 54]); }, 'I');
// 15 Go away. You saw.
S(15, (t, d) => { hidden(t, { down: 0.3 }); stands(t); frontCam(zara, t, d, { dist: 7.6, yaw: -0.2, ty: -0.5, up: 0.3, fov: 38 }); });
// 16 I had tape. I had a spare bag in my backpack. Everybody does.
const offer = (t, a, b) => { hidden(t); stands(t); if (a) { milo.aR.sh.rotation.set(-2.5 * a, 0, 0.3 * a); milo.aR.el.updateWorldMatrix(true, false); const p = milo.aR.el.localToWorld(new THREE.Vector3(0, -1.62, 0)); put(TAPE, p.x, p.y, p.z, -0.6, 1); } if (b) { milo.aL.sh.rotation.set(-2.5 * b, 0, -0.3 * b); milo.aL.el.updateWorldMatrix(true, false); const p = milo.aL.el.localToWorld(new THREE.Vector3(0, -1.96, 0)); put(SPARE, p.x, p.y, p.z, 0, 1); milo.aL.el.getWorldQuaternion(SPARE.quaternion); SPARE.rotateX(PI); } };
const miloCam = (t, d, o = {}) => frontCam(milo, t, d, { dist: 13.5, yaw: 0.6, fov: 52, ty: 0.35, up: 0.5, ...o });
S(16, (t, d) => { offer(t, ramp(t, 0.1, 0.3), 0); miloCam(t, d); });
S(16, (t, d) => { offer(t, 1, ramp(t, 0.1, 0.3)); miloCam(t, d); }, 'I', 1);
S(16, (t, d) => { offer(t, 1, 1); milo.neck.rotation.z = 0.1; miloCam(t, d, { dist: 14, ty: 0.2 }); }, 'Everybody');
// 17 But I kept thinking about that eye. All by itself in there.
S(17, (t, d) => { hidden(t); stands(t); milo.neck.rotation.set(0.3, 0.2, 0); frontCam(milo, t, d, { dist: 7.2, yaw: 0.5, push: 0.9 }); });
S(17, (t, d) => { hidden(t, { hold: 0, down: 0 }); renderer.domElement.style.filter = 'brightness(0.9)'; eyeCam(t, d, 3.2, 2.7, 24); }, 'All');
// 18 So I sat down next to her. And I took mine off.
const pair = (t, o = {}) => { hidden(t, { hold: o.zhold ?? 1, down: o.zdown ?? 0.22, zf: o.zf }); SitG(milo, MS[0], MS[1], SIT); if (o.milo) o.milo(); };
S(18, (t, d) => { pair(t); milo.neck.rotation.y = -0.35; alleyCam(t, d, BACK[0], BACK[1]); });
S(18, (t, d) => { pair(t, { zdown: 0.1 }); const k = sm((t - 0.5) / 0.9); liftBag(milo, k); face(milo, 'blink'); alleyCam(t, d, ONM[0], ONM[1]); }, 'And');
// 19 It was cold. Faces are cold. Nobody tells you that. And the sky was blue. Nobody tells you that, either.
const bare = (t, f = 'shock') => { unbag(milo); face(milo, f); LOOSE.milo.visible = true; LOOSE.milo.position.set(MS[0] - 0.5, PADY + BH / 2 + 0.01, MS[1] + 2.7); LOOSE.milo.rotation.set(0, SIT - 0.4, 0); };
const pairB = (t, f, o = {}) => pair(t, { ...o, milo: () => bare(t, f) });
S(19, (t, d) => { pairB(t, 'shock'); milo.body.rotation.z = sin(t * 34) * 0.012; cu(milo, t, d, { dist: 7.4, yaw: -0.15 }); });
S(19, (t, d) => { pairB(t, t > 0.5 ? 'blink' : 'flat'); cu(milo, t, d, { dist: 6.6, yaw: 0.2 }); }, 'Faces');
S(19, (t, d) => { pairB(t, 'shock', { zdown: 0.05 }); milo.neck.rotation.x = -0.5 * ramp(t, 0.3, 0.5); alleyCam(t, d, ONM[0], ONM[1]); }, 'Nobody', 0);
S(19, (t, d) => { mood('day'); const k = sm((t - 0.3) / 1.0); brown.style.display = 'block'; brown.style.opacity = String(1 - k); renderer.domElement.style.filter = `sepia(${0.85 * (1 - k)}) saturate(${1.3 - 0.3 * k})`; cam(mixv([-5, 3.4, -23.8, -26, 30, -47, 60], [-5, 3.4, -23.8, -24, 36, -45, 56], sm(t / d))); }, 'And');
S(19, (t, d) => { pairB(t, 'happy'); milo.neck.rotation.x = -0.45; cu(milo, t, d, { dist: 7.2, yaw: 0.1, up: -0.8 }); }, 'Nobody', 1);
// 20 You have freckles.
S(20, (t, d) => { pairB(t, 'smile', { zhold: 0, zdown: 0 }); zara.neck.rotation.y = 0.45; milo.neck.rotation.y = -0.4; frontCam(zara, t, d, { dist: 7, yaw: 0.4, fov: 36 }); });
// 21 I do?
const cheek = () => { milo.aL.sh.rotation.set(-2.05, 0, -0.1); milo.aL.el.rotation.set(-0.75, 0, 0.3); };
S(21, (t, d) => { pairB(t, 'shock', { zhold: 0, zdown: 0 }); cheek(); milo.neck.rotation.y = -0.3; cu(milo, t, d, { dist: 7, yaw: -0.2 }); });
// 22 I didn't know. I had never seen me.
S(22, (t, d) => { pairB(t, t > 1.2 ? 'smile' : 'flat', { zhold: 0, zdown: 0 }); cheek(); cu(milo, t, d, { dist: 6.8, yaw: -0.2, push: 0.9 }); });
// 23 Then Zara took hers off. She wasn't smiling. Not even a little. And it was the best face I had ever seen.
S(23, (t, d) => { pairB(t, 'smile', { zhold: 0, zdown: 0 }); const k = sm((t - 0.5) / 0.9); liftBag(zara, k); setFace(zara, 'cry'); milo.neck.rotation.y = -0.4; alleyCam(t, d, ONZ[0], ONZ[1]); });
const bareZ = (zf) => { unbag(zara); setFace(zara, zf); zara.aR.sh.rotation.set(0, 0, 0.1); zara.aL.sh.rotation.set(0, 0, -0.1); zara.aR.el.rotation.set(0, 0, 0); zara.aL.el.rotation.set(0, 0, 0); LOOSE.zara.visible = true; LOOSE.zara.position.set(ZS[0] - 0.5, PADY + BH / 2 + 0.01, ZS[1] - 2.7); LOOSE.zara.rotation.set(0, SIT + 0.4, 0); };
const both = (t, mf, zf, o = {}) => { pairB(t, mf, { zhold: 0, zdown: o.zdown ?? 0 }); bareZ(zf); };
S(23, (t, d) => { both(t, 'smile', 'cry', { zdown: 0.15 }); cu(zara, t, d, { dist: 7.2, yaw: 0.2 }); }, 'She');
S(23, (t, d) => { both(t, 'smile', 'sad'); cu(zara, t, d, { dist: 7, yaw: -0.1, push: 1.3 }); }, 'And');
// 24 It was also the only face I had ever seen. But still.
S(24, (t, d) => { both(t, 'happy', 'flat'); milo.neck.rotation.y = -0.4; milo.aL.sh.rotation.set(-0.5, 0, -0.32); milo.aL.el.rotation.x = -0.7; alleyCam(t, d); });
S(24, (t, d) => { both(t, 'smile', t > 0.35 ? 'smile' : 'flat'); cu(zara, t, d, { dist: 6.8, yaw: 0.4 }); }, 'But');
// 25 My smile got tired. I didn't know how to draw anything else.
S(25, (t, d) => { both(t, 'smile', 'sad', { zdown: 0.12 }); milo.neck.rotation.y = -0.4; cu(zara, t, d, { dist: 6.8, yaw: 0.15 }); });
// 26 We sat there until the bell rang. We didn't talk much. You don't have to, when you can see.
S(26, (t, d) => { both(t, 'smile', 'smile'); milo.neck.rotation.y = -0.4 * (1 - sm((t - 1) / 1.5)); milo.neck.rotation.x = -0.3 * sm((t - 1.2) / 1.5); shadowHalf = 34; alleyCam(t, d, TWO[1], [-19.5, 8.5, -12.5, -4.6, 3.2, -26.2, 58]); });
S(26, (t, d) => { both(t, 'smile', 'smile'); milo.neck.rotation.y = -0.45; alleyCam(t, d, BACK[1], [-14.2, 4.2, -34.6, -4.6, 2.9, -26.2, 58]); }, 'You');
// 27 The next day, we cut holes in our bags. Just for the eyes. Mom nearly fainted.
const holes = (c, f = 'smile') => { bagV(c, 2); face(c, f); };
S(27, (t, d) => { mood('day'); stroll(milo, -2.4, -4 + t * 1.6, 0, t, RDY); stroll(zara, 2.4, -4 + t * 1.6, 0, t + 0.5, RDY); holes(milo, 'happy'); holes(zara, 'happy'); cam(mixv([0.5, 4.6, 12.5, 0, 4.3, -3, 48], [0.4, 4.6, 12.5, 0, 4.3, 0, 48], sm(t / d))); });
S(27, (t, d) => { mood('day'); A(milo, -27, SW, 0.1); holes(milo, t % 1.1 > 0.95 ? 'blink' : 'happy'); frontCam(milo, t, d, { dist: 6, yaw: 0.12, fov: 32, push: 0.8, p: eyeP(milo, 0) }); }, 'Just');
S(27, (t, d) => { mood('dawn'); mum(t); const k = ramp(t, 0.25, 0.3); mom.aL.sh.rotation.set(-1.2 - 1.5 * k, 0, -0.25 * k); mom.aR.sh.rotation.set(-2.6 * k, 0, 0.25 * k); mom.body.rotation.x = -0.05 * k; mom.body.rotation.z = sin(t * 26) * 0.02 * k; cam(mixv([-21.8, 4.8, -7, -24, 4.9, -18.2, 46], [-22.2, 4.8, -8, -24, 4.9, -18.2, 46], sm(t / d))); }, 'Mom');
// 28 By Friday, Dash had holes too. He put his sunglasses over them.
const dsh = (t, s) => { A(dash, 116, -19, 0.1, RDY); bagV(dash, 1); BAGS.dash.m.userData.shades.visible = s; };
S(28, (t, d) => { mood('day'); dsh(t, false); frontCam(dash, t, d, { dist: 7.4, yaw: 0.15 }); });
S(28, (t, d) => { mood('day'); dsh(t, t > 0.45); dash.aR.sh.rotation.set(-2.05 * pulse(t, 0.1, 0.8), 0, 0.1); dash.aR.el.rotation.x = -0.75 * pulse(t, 0.1, 0.8); frontCam(dash, t, d, { dist: 7, yaw: 0.15, push: 0.5 }); }, 'He');
// 29 Baby steps.
S(29, (t, d) => { mood('day'); dsh(t, true); dash.neck.rotation.z = -0.1; frontCam(dash, t, d, { dist: 6.6, yaw: -0.2, push: 0.3 }); });
// 30 Grandma cut hers on Sunday.
const gr = (t, k = 0) => { A(gran, 30, SW, 0.15); bagV(gran, 1); face(gran, 'granny'); gran.neck.rotation.x = -0.45 * k; if (k) armsUpP(gran, 0.85 * k, sin(t * 9) * 0.1); };
S(30, (t, d) => { mood('day'); gr(t, ramp(t, 0.7, 0.5) * 0.6); frontCam(gran, t, d, { dist: 9, yaw: 0.2, fov: 40, ty: -0.5 }); });
// 31 Blue! All this time, it was blue!
S(31, (t, d) => { mood('day'); gr(t, 1); cam(mixv([31.6, 2.2, -2.4, 30.1, 5.2, SW, 46], [31.4, 2.1, -3, 30.1, 5.4, SW, 46], sm(t / d))); });
// 32 Mister Pell says we've ruined everything. But last night I saw him on his porch, lifting up one corner. Just to check.
S(32, (t, d) => { mood('day'); pell(t); t1.aR.sh.rotation.set(-2.5, 0, 0.3); t1.aR.el.rotation.x = -0.4 + sin(t * 12) * 0.3; frontCam(t1, t, d, { dist: 9, yaw: 0.25, up: -0.8, fov: 40, ty: -0.3 }); });
const peek = (t, k) => { SitG(t1, PP[0], PP[1], 0.15, PORCH); for (const l of [t1.lR, t1.lL]) { l.el.rotation.x = 0.6; l.ft.rotation.x = -0.6; } BAGS.t1.hat.forEach(h => h.visible = false); const b = BAGS.t1.m; b.rotation.z = 0.36 * k; b.position.set(-0.3 * k, BY + 0.34 * k, 0); t1.aR.sh.rotation.set(-2.05 * k, 0, 0.1 * k); t1.aR.el.rotation.x = -0.75 * k; face(t1, 'shock'); t1.neck.rotation.x = -0.25 * k; };
S(32, (t, d) => { mood('night'); peek(t, sm((t - 1.0) / 0.8)); fill(-72, 4.5, -11, 30); cam(mixv([-70.6, 3, -6, -74, 3.9, -16.7, 44], [-71, 3, -7.5, -74, 4.1, -16.7, 42], sm(t / d))); }, 'But');
S(32, (t, d) => { mood('night'); peek(t, 1); fill(-72, 4.5, -11, 30); const p = bagP(t1); cam(mixv([p.x + 2.2, p.y - 2.2, p.z + 5.6, p.x + 0.3, p.y - 0.5, p.z - 0.6, 36], [p.x + 2.0, p.y - 2.2, p.z + 5, p.x + 0.3, p.y - 0.5, p.z - 0.6, 36], sm(t / d))); }, 'Just');
// 33 Zara still draws on her bag. Smiles, sometimes. But first she lifts it up, and looks in a puddle. To make sure it matches.
const ZP = [108, -16.2];
const art = (t) => { A(zara, ZP[0], ZP[1], 0.1, RDY); unbag(zara); setFace(zara, 'smile'); zara.neck.rotation.x = 0.3; zara.aL.sh.rotation.set(-1.25, 0, -0.1); zara.aR.sh.rotation.set(-1.25 + sin(t * 9) * 0.04, 0, 0.1); MARK.zara.visible = true; const m = LOOSE.zara; m.material[4] = BAGS.zara.variants[2]; m.visible = true; m.position.set(ZP[0] + 0.2, RDY + 2.85, ZP[1] + 2.3); m.rotation.set(-0.6, 0.1, 0); };
S(33, (t, d) => { mood('day'); art(t); cam(mixv([110.6, 4.6, -6.8, 108.2, 3.8, -15.2, 46], [110.2, 4.6, -7.6, 108.2, 3.8, -15.2, 46], sm(t / d))); });
S(33, (t, d) => { mood('day'); art(t); cam(mixv([108.5, 6.6, -6.8, 108.2, 2.2, -13.9, 34], [108.5, 6.4, -7.4, 108.2, 2.2, -13.9, 32], eo(t / d))); }, 'Smiles');
const pud = (t, k) => { A(zara, ZP[0], ZP[1], 0, RDY); bagV(zara, 2); setFace(zara, 'smile'); liftBag(zara, k); zara.neck.rotation.x = 0.42 * k; PUDZ.visible = true; PUDZ.position.set(ZP[0], RDY + 0.03, ZP[1] + 3.6); };
S(33, (t, d) => { mood('day'); pud(t, sm((t - 0.5) / 0.9)); cam(mixv([111.4, 3.2, -8.2, 108.2, 3.2, -14.6, 50], [111, 3.2, -8.8, 108.2, 3.2, -14.6, 50], sm(t / d))); }, 'But');
S(33, (t, d) => { mood('day'); pud(t, 1); cam(mixv([108, 9.4, -11.2, 108, 0.2, -12.9, 40], [108, 8.2, -11.4, 108, 0.2, -12.8, 40], sm(t / d))); }, 'To');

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom, pell: () => t1 }, MILO_TALKS = new Set([21]);
const MOUTH = { gran: 'grannyshock', dash: 'coolshock', mailman: 'stacheshock', zara: 'sadopen', mochi: 'happy', milo: 'shock', mom: 'happy', pell: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const b = BAGS[c.o.name]; if (b && b.m.visible && b.m.position.y < BY + 0.1) { b.m.rotation.x += 0.05 * k; b.m.scale.set(1 + 0.02 * k, 1 - 0.02 * k, 1 + 0.02 * k); } else if (open) setFace(c, MOUTH[l.spk]); }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(1); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = false; miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; mochiDoor.rotation.y = 0; mochiGlow.visible = true; OUTM.color.set('#0b1326'); padlock.visible = false; pellEyes.visible = false; tablePaper.visible = false;
  storyReset(); for (const k in BAGS) BAGS[k].m.scale.setScalar(1);
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t, t);
  speak(t);
  if (!BAGS.zara.m.visible) zara.neck.rotation.y = Math.max(-0.1, Math.min(0.1, zara.neck.rotation.y));   // her long hair would sweep through her shoulders
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t); window.SHOTI = shots.map(s => s.i);
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; }); storyReset(); mood('day'); _T = 0.4;
  A(zara, 108.2, -15.2, 0.1, RDY); bagV(zara, 1); setFace(zara, 'cry'); zara.neck.rotation.set(0, 0, -0.06);
  A(milo, 110.9, -18.6, -0.2, RDY); milo.neck.rotation.set(0, -0.1, -0.1);
  cast.forEach(c => { if (!c.floating) ground(c); }); capEl.style.display = 'none'; shadowHalf = 30; const p = bagP(zara); cam([p.x - 0.6, p.y - 0.9, p.z + 8.2, p.x + 0.5, p.y + 0.45, p.z, 40]); renderer.render(scene, camera); return 'ok'; };
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
