// ====================== NOBODY EATS AFTER SUNDOWN: shots cut on the narration's word timings ======================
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
const E = PI / 2, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const md = (n = 'sky', f = 0) => mood(n, f);
const SX = GAP.x0 - 0.9, MZ = -5.4, WX = GAP.x0 - 1.4, HZ = DROP.z + 1.5, HX = [GAP.x0 - 2.2, GAP.x0 - 4.8, GAP.x0 - 7.4, GAP.x0 - 10.0];
const on = (c, x, z, ry = 0, f = 'smile', y = DY) => { A(c, x, z, ry, y); face(c, f); return c; };
const look = (c, down = 0.4, side = 0) => { c.neck.rotation.x = down; c.neck.rotation.y = side; return c; };
let POST = null;
// Captain Bun dangles by the ears from Mochi's left hand, always hanging straight down and facing `yaw`
function bunHang(yaw = 0) { HOLD.visible = true; POST = ((p) => () => { if (p) p(); mochi.root.updateMatrixWorld(true); const q = new THREE.Quaternion(); mochi.aL.el.getWorldQuaternion(q); HOLD.quaternion.copy(q.invert()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)); })(POST); }
const carry = (yaw = 0) => { mochi.aL.sh.rotation.set(-0.9, 0, -0.1); mochi.aL.el.rotation.set(-0.5, 0, 0); bunHang(yaw); };
const _bb = new THREE.Box3();
// (x, y, z) is where his feet are when he is upright; he turns about his middle, and is lifted if any part would dip below the grass (lie = settle him on it)
function bunAt(x, y, z, rx = 0, rz = 0, ry = 0, lie = false) { BUN.visible = true; BUN.rotation.set(rx, ry, rz); const c = V3(0, 1.2, 0).applyEuler(BUN.rotation); BUN.position.set(x - c.x, y + 1.2 - c.y, z - c.z); BUN.updateMatrixWorld(true); _bb.setFromObject(BUN); if (lie || _bb.min.y < 0.03) BUN.position.y += 0.03 - _bb.min.y; }
const bunRest = () => bunAt(BUNP.x, 0, BUNP.z);
// Grandma in her rocking chair, feet dangling, knitting
function granSits(t, knit = true, f = 'smile') { Fl(gran, GCH.x, DY + 2.9, GCH.z - 0.6, 0, 0, 0); sitP(gran, 1.5); face(gran, f); GKNIT.visible = knit; NEEDLES.forEach(n => n.visible = knit);
  if (knit) { const k = sin(t * 9) * 0.1; gran.aR.sh.rotation.set(-0.8 + k, 0, -0.1); gran.aR.el.rotation.x = -0.75; gran.aL.sh.rotation.set(-0.8 - k, 0, 0.1); gran.aL.el.rotation.x = -0.75; }
  gran.lR.el.rotation.x = 1.5 - 0.16 * (0.5 + 0.5 * sin(t * 2.2)); gran.lL.el.rotation.x = 1.5 - 0.16 * (0.5 + 0.5 * sin(t * 2.2 + 2)); return gran; }
// everyday life in the background of wide shots
function town(t, o = {}) { if (!o.noGran) granSits(t); if (!o.noMom) on(mom, GX - 9.0, -4.6, 0.2); on(t2, FAR[0][0] + 1, FAR[0][1] + 3.8, 0.3, 'smile', FAR[0][2]); on(k2, FAR[3][0] - 1, FAR[3][1] + 3.8, -0.3, 'smile', FAR[3][2]); if (!o.noPell) on(t1, GX + 12.9, -10.6, 0); }
const edgeSit = (c, x, t = 0, ph = 0, f = 'smile') => { Fl(c, x, DY + 1.06, -1.42, 0, 0, 0); sitP(c, 1.5); c.lR.el.rotation.x = 1.5 - 0.4 * (0.5 + 0.5 * sin(t * 2.6 + ph)); c.lL.el.rotation.x = 1.5 - 0.4 * (0.5 + 0.5 * sin(t * 2.6 + ph + 2.2)); face(c, f); return c; };
function zip(u, f = 'smile') { const p = zipAt(u); Fl(mail, p.x - 0.68, p.y - ZIPDY, p.z, 0, E, 0); armsUpP(mail, 1); MZIP.visible = true; mail.lR.sh.rotation.x = -0.55; mail.lL.sh.rotation.x = -0.3; mail.lR.el.rotation.x = 0.7; mail.lL.el.rotation.x = 0.5; face(mail, f); return p; }
const tall = (t, d, x = DROP.x - 0.5, k = 1) => push([x + 2, 10.5, 37, x, 11.3, -6, 48], [x + 2, 10.5, 34.5, x, 11.3, -6, 48], t * k, d);
// the hauling team on the bridge: Dash holds the rope, Zara holds Dash, Milo holds Zara, the mailman holds everyone
function team(t, o = {}) { const lean = o.lean ?? 0.1, f = o.f || 'smile', n = o.n ?? 4, sh = o.shift || 0, cs = [dash, zara, milo, mail].slice(0, n); cs.forEach((c, i) => { on(c, HX[i] - sh * (1 + i * 0.25), HZ, E, f); c.body.rotation.x = -lean * (i ? 0.6 : 1); if (i) reachP(c, 0.93); });
  const k = o.pull ? sin(t * 5.5) : 0; dash.aR.sh.rotation.set(-1.45 + 0.22 * k, 0, 0); dash.aR.el.rotation.x = -0.25; dash.aL.sh.rotation.set(-1.45 - 0.22 * k, 0, 0); dash.aL.el.rotation.x = -0.25; if (o.look) cs.forEach(c => look(c, o.look)); }
const fistTop = (c) => wp(c.aR.el, 0, -0.85, 0.74);                    // a rope lies over the top of the fist
const overFist = (c, fz = -7.3) => { const a = fistTop(c); return [a, V3(a.x - 0.25, a.y, a.z - 0.82), V3(a.x - 1.1, DY + 0.16, fz)]; };   // over the fist, out past the arm, down to the planks
const dashHand = () => fistTop(dash);
function haulRope(bottom, cfg = ROPE6, thin = 0) { ropeLine([bottom, ...wheelPts(), ...overFist(dash), V3(BR.x0 + 1.2, DY + 0.16, -7.3)], cfg, thin); }
// Mochi on the end of the rope: the knot on her back stays under the pulley
function hang(yk, yaw = 0, pitch = 0, f = 'smile') { const k = V3(0, 0.12, -0.8).applyEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')); Fl(mochi, DROP.x - k.x, yk - k.y, DROP.z - k.z, pitch, yaw, 0); BELT.visible = true; face(mochi, f); return V3(DROP.x, yk, DROP.z); }
const YG = 5.02;                                                // knot height at which her hand closes on Captain Bun's ears
function flying(yk, yaw, pitch, t, reach = 0) { const k = hang(yk, yaw, pitch); mochi.lR.sh.rotation.x = 0.15 + sin(t * 2) * 0.1; mochi.lL.sh.rotation.x = 0.25 - sin(t * 2) * 0.1; mochi.lR.el.rotation.x = 0.5; mochi.lL.el.rotation.x = 0.7;
  mochi.aR.sh.rotation.set(-pitch * 0.5, 0, 0.75 + sin(t * 3) * 0.08); mochi.aL.sh.rotation.set(-pitch * reach, 0, -0.75 * (1 - reach)); mochi.aL.el.rotation.x = -0.05; mochi.neck.rotation.x = -0.35 * pitch / 1.35; return k; }
const M0 = { x: DROP.x + 0.06, z: DROP.z }, LD = [GX - 5.5, 2.4], LM = [GX - 0.5, 2.4], LZ = [GX + 4.5, 2.4], S0 = { x: DROP.x - 1.756, z: DROP.z - 1.13 }, G0 = { x: DROP.x - 3.2, z: DROP.z - 1.13 };   // S0: body position that puts the raised right fist just behind the rope; G0: where Grandma stands clear of it
const gnd = (c, x, z, ry = 0, f = 'smile') => on(c, x, z, ry, f, 0);
const barefoot = (who, wig = 0) => { bare(who, 0, true, wig); bare(who, 1, true, wig); };
function mochiGround(t, f = 'smile', wig = 0) { gnd(mochi, M0.x, M0.z, 0, f); barefoot('mochi', wig); BELT.visible = true; MSHOES[0].visible = MSHOES[1].visible = true; MSHOES[0].position.set(M0.x - 2.6, 0, M0.z + 1.5); MSHOES[0].rotation.set(0, 0.7, 0); MSHOES[1].position.set(M0.x + 3.3, 0.5, M0.z + 0.3); MSHOES[1].rotation.set(0, -0.5, PI / 2);
  mochi.aL.sh.rotation.set(-0.95, 0, -0.4); mochi.aL.el.rotation.x = -0.3; bunHang(0); ropeLine([V3(M0.x, 2.6, M0.z - 0.8), V3(M0.x - 0.5, 0.1, M0.z - 1.6), V3(M0.x - 4, 0.1, M0.z - 2.6), V3(M0.x - 1, 0.1, M0.z - 4.2), V3(M0.x - 5.5, 0.1, M0.z - 5)], ROPE6.slice(0, 4)); return mochi; }
// sliding down the scarf: one hand on it, facing us
const scarfRope = (y0 = 0.1) => ropeLine([V3(DROP.x, y0, DROP.z), ...wheelPts(), V3(GAP.x0 - 0.5, DY + 3.2, BR.z - BR.w / 2 + 0.66)], ONLYSCARF);
function slide(c, yc, f = 'smile', t = 0) { Fl(c, S0.x, yc, S0.z, 0, 0, 0); c.aR.sh.rotation.set(-2.85, 0, 0.14); c.aR.el.rotation.x = -0.2; c.aL.sh.rotation.set(0, 0, -0.8 - sin(t * 7) * 0.12); c.lR.sh.rotation.x = -0.6; c.lL.sh.rotation.x = -0.35; c.lR.el.rotation.x = 0.75; c.lL.el.rotation.x = 0.6; face(c, f); return c; }
const pants = (c) => { c.aL.sh.rotation.set(0.3, 0, -0.04); c.aL.el.rotation.x = -0.6; c.aR.sh.rotation.set(0.3, 0, 0.04); c.aR.el.rotation.x = -0.6; };
const groundCrowd = (t, o = {}) => { gnd(dash, LD[0], LD[1], 0.25, 'happy'); gnd(zara, LZ[0], LZ[1], -0.2, 'happy'); if (!o.noMilo) gnd(milo, LM[0], LM[1], 0, 'happy'); if (!o.noMochi) { gnd(mochi, GX + 9.8, 2.2, -0.3); barefoot('mochi'); BELT.visible = false; carry(0.3); } };

// ---------- 0: the rule ----------
S(0, (t, d) => { md(); town(t); on(dash, HX[2], -5.6, E); walkP(dash, t, 6, 0.4); on(zara, HX[0] - 0.6, -5.4, -E); push([GX + 3, 2.6, 40, GX + 3, 12.5, -6, 58], [GX + 3, 7, 43, GX + 3, 14.5, -6, 58], t, d); });
S(0, (t, d) => { md(); granSits(t); edgeSit(milo, GX - 12.2, t, 0); look(milo, 0.45); edgeSit(mochi, GX - 7.6, t, 1.3); look(mochi, 0.35); carry(0); push([GX - 9.2, DY - 3.4, 7.8, GX - 9.9, DY + 2.3, -1.2, 52], [GX - 9.4, DY - 2.8, 7.2, GX - 9.9, DY + 2.3, -1.2, 52], t, d); }, 'Not');
// ---------- 1: everybody lives up high ----------
S(1, (t, d) => { md(); town(t); on(milo, HX[1], -5.6, E); walkP(milo, t, 6, 0.4); on(zara, GX - 14.2, -3.4, 0.4, 'happy'); push([GX - 28, DY + 15, 30, GX + 2, DY + 1, -9, 50], [GX - 25, DY + 13.5, 28, GX + 2, DY + 1, -9, 50], t, d); });
S(1, (t, d) => { md(); on(zara, GX - 16, -10.2, 0.25, 'happy', DY + 7.5); armsUpP(zara, 1, sin(t * 7) * 0.2); on(dash, GX - 9.2, -3.6, 0.5); look(dash, -0.4, 0.3); push([GX - 12.5, DY + 3.2, 5.5, GX - 15.6, DY + 9.3, -10.2, 52], [GX - 12.9, DY + 3.6, 5, GX - 15.6, DY + 9.5, -10.2, 52], t, d); }, 'rooftops');
S(1, (t, d) => { md(); const x = GX - 3.5 + t * 2.4; on(dash, x, -5.7, E, 'smile'); walkP(dash, t, 7, 0.45); dash.aR.sh.rotation.z = 1.0 + sin(t * 4) * 0.15; dash.aL.sh.rotation.z = -1.0 + sin(t * 4) * 0.15; cam([x + 1.2, DY + 3.6, 8.5, x + 0.8, DY + 2.6, -5.7, 52]); }, 'rope');
S(1, (t, d) => { md(); STILTS.forEach(s => s.visible = true); const x = GX - 2 + t * 2.6; on(k1, x, 9.5, E, 'happy', 14); walkP(k1, t, 5, 0.42); push([GX + 2, 1.6, 30, GX + 1.5, 10.5, 4, 56], [GX + 2.6, 1.6, 28.5, GX + 2, 11, 4, 56], t, d); }, 'stilts');
// ---------- 2-3: the mailman ----------
S(2, (t, d) => { md(); town(t); const p = zip(0.2 + 0.22 * t / d); edgeSit(milo, GX - 13.6, t, 0); look(milo, -0.5, 0.2); cam([p.x + 4, DY + 6.5, 30, p.x + 1.5, p.y - 3, 4.4, 46]); });
S(3, (t, d) => { md(); const p = zip(0.45 + 0.1 * t / d, 'happy'); mail.neck.rotation.y = -0.7; cam([p.x + 7.5, p.y - 3.3, 12.5, p.x + 0.6, p.y - 2.9, 4.4, 42]); });
// ---------- 4: climbing; the ladder ----------
S(4, (t, d) => { md(); const sw = (c, x, ph) => { Fl(c, x, DY - 0.34 - 3.3, BR.z + BR.w / 2 - 0.1 - 0.68, 0, 0, 0); armsUpP(c, 1); c.aR.sh.rotation.x += sin(t * 5 + ph) * 0.07; c.lR.sh.rotation.x = sin(t * 5 + ph) * 0.3; c.lL.sh.rotation.x = -sin(t * 5 + ph) * 0.3; c.lR.el.rotation.x = c.lL.el.rotation.x = 0.4; look(c, -0.3); return c; };
  face(sw(dash, GX - 2.6 + t * 0.8, 0), 'happy'); face(sw(k2, GX + 2.4 + t * 0.8, 2), 'happy'); on(zara, GX - 3 + t * 1.6, -5.7, E); walkP(zara, t, 6, 0.4); push([GX + 0.5, DY - 4.5, 13, GX + 0.5, DY - 1.2, -4.5, 54], [GX + 1, DY - 4.2, 12, GX + 1, DY - 1.2, -4.5, 54], t, d); });
S(4, (t, d, wt) => { md(); granSits(t); const k = sm((t - wt('It') + 0.2) / 1.0); cam([GX + 13.4, lerp(DY + 2, 9.5, k), 21, GX + 13, lerp(DY + 1.2, 7.2, k), -1, 50]); }, "Grandma's");
// ---------- 5: what is wrong with the ground? ----------
S(5, (t, d) => { md(); push([GX - 3, 0.9, 13, GX + 3, 2.4, -7, 52], [GX - 1.5, 0.9, 10, GX + 3.4, 2.6, -7, 52], t, d); });
S(5, (t, d) => { md(); on(dash, HX[1], -5.4, 0.3, 'shock'); const w = sin(t * 12) * 0.12; dash.aR.sh.rotation.set(-1.9 + w, 0, 0.5); dash.aL.sh.rotation.set(-1.9 - w, 0, -0.5); dash.aR.el.rotation.x = dash.aL.el.rotation.x = -0.5; cu(dash, t, d, { dist: 8.6, yaw: 0.1, fov: 40, ty: -0.5 }); }, 'Dash');
S(5, (t, d) => { md(); on(zara, HX[1], -5.4, -0.25, 'sad'); const k = sm(t / 0.9); zara.body.rotation.z = sin(t * 6) * 0.05; zara.aR.sh.rotation.set(-0.3, 0, 0.9 - 0.5 * k); zara.aL.sh.rotation.set(-0.3, 0, -0.9 + 0.5 * k); cu(zara, t, d, { dist: 8.6, yaw: 0.1, fov: 40, ty: -0.5 }); }, 'Zara');
S(5, (t, d) => { md(); on(mom, GX - 9.0, -4.6, 0.15, 'smile'); pointP(mom, -1.35); mom.aR.sh.rotation.z = 0.5; look(mom, 0, 0.35); cu(mom, t, d, { dist: 8.6, yaw: -0.1, fov: 40, ty: -0.5 }); }, 'Mom');
// ---------- 6: Grandma ----------
S(6, (t, d) => { md(); granSits(t, true, 'shock'); push([GCH.x + 2.6, DY + 3.9, 5.4, GCH.x, DY + 2.5, -4.6, 44], [GCH.x + 2.2, DY + 3.7, 4.2, GCH.x, DY + 2.5, -4.6, 44], t, d); });
S(6, (t, d) => { md(); granSits(t, true, 'shock'); look(gran, 0.25, 0); cu(gran, t, d, { dist: 6.6, yaw: 0.3, fov: 34, push: 0.6 }); }, 'And');
// ---------- 7: Saturday ----------
S(7, (t, d) => { md(); on(milo, GX - 0.5, -4.6, 0, 'flat'); look(milo, 0.55); on(dash, GX - 2.8, -6.8, 0, 'shock'); look(dash, 0.45); on(zara, GX + 1.8, -6.8, 0, 'sad'); look(zara, 0.45); push([GX - 0.5, DY - 7, 6.5, GX - 0.5, DY + 3.6, -5.4, 52], [GX - 0.5, DY - 6, 7.5, GX - 0.5, DY + 3.6, -5.4, 52], t, d); });
S(7, (t, d) => { md(); granSits(t); const x = lerp(GX - 4.5, SX, sm(t / (d + 0.3))); on(mochi, x, MZ, E); walkP(mochi, t, 7, 0.45); carry(0); cam([x + 6.2, DY + 3.7, 4.2, x + 0.9, DY + 2.7, MZ, 50]); }, 'Then');
S(7, (t, d, wt) => { md(); on(mochi, SX, MZ, E); const ts = wt('sneezed') + 0.12, a = ramp(t, ts - 0.75, 0.6), b = ramp(t, ts, 0.12); mochi.neck.rotation.x = -0.5 * a + 0.95 * b; mochi.body.rotation.x = -0.12 * a + 0.3 * b;
  if (t < ts) carry(0); else { mochi.aL.sh.rotation.set(-1.3, 0, -0.1); const k = (t - ts) / 0.5; bunAt(lerp(SX + 1.9, BUNP.x, eo(k)), DY + 1.5 + 2.4 * k - 6.5 * k * k, lerp(MZ + 1.5, BUNP.z, eo(k)), k * 5, k * 2); BUN.visible = k < 1.4; }
  push([SX + 7.2, DY + 4.7, 2.4, SX + 1.9, DY + 2.7, -5.2, 46], [SX + 6.8, DY + 4.5, 1.8, SX + 1.9, DY + 2.7, -5.2, 46], t, d); }, 'And');
// ---------- 8: Captain Bun falls ----------
S(8, (t, d) => { md(); on(mochi, SX, MZ, E, 'sad'); reachP(mochi, 0.75); mochi.body.rotation.x = 0.22; look(mochi, 0.5); bunAt(BUNP.x, DY - 2 - t * 9, BUNP.z, t * 6, t * 2.5); push([BUNP.x - 1.2, DY + 10.5, -3.2, BUNP.x - 0.6, 0, -5.4, 44], [BUNP.x - 1.2, DY + 9.5, -3.2, BUNP.x - 0.6, 0, -5.4, 44], t, d); });
S(8, (t, d) => { md(); granSits(t, true, 'shock'); const y = 17.5 - t * 3.6; bunAt(BUNP.x, y, BUNP.z, t * 6 + 2, t * 2.5); cam([BUNP.x + 5.5, y + 0.8, 7.5, BUNP.x, y + 0.9, BUNP.z, 48]); }, 'Past', 0);
S(8, (t, d) => { md(); const y = 12.5 - t * 4.2; bunAt(BUNP.x, y, BUNP.z, t * 6 + 4, t * 2.5); cam([BUNP.x + 2.2, 0.8, 3.2, BUNP.x - 0.3, y - 1.5, BUNP.z, 62]); }, 'Past', 1);
S(8, (t, d) => { md(); granSits(t, true, 'shock'); on(mochi, SX, MZ, E, 'sad'); look(mochi, 0.6); bunAt(BUNP.x, lerp(13, 3.4, t / d), BUNP.z, t * 6, t * 2.5); tall(t, d); }, 'All');
S(8, (t, d, wt) => { md(); on(mochi, SX, MZ, E, 'sad'); look(mochi, 0.7); const k = t / 0.22, b = k < 1 ? 5.2 * (1 - k) : Math.abs(sin((t - 0.22) * 9)) * 0.7 * Math.exp(-(t - 0.22) * 5); bunAt(BUNP.x, b, BUNP.z, k < 1 ? (1 - k) * 2 : 0);
  const u = sm((t - wt('forty') + 0.1) / 0.9); cam([BUNP.x + 3.2, 1.25, 4.2, lerp(BUNP.x, SX + 1.2, u), lerp(1.5, DY + 1.5, u), lerp(BUNP.z, MZ, u), lerp(42, 56, u)]); }, 'He');
// ---------- 9-12: Mochi decides ----------
S(9, (t, d) => { md(); bunRest(); on(mochi, SX, MZ, E, 'sad'); look(mochi, 0.75); push([DROP.x + 1.6, DY - 7.5, -3.8, SX + 0.5, DY + 4.3, MZ, 40], [DROP.x + 1.4, DY - 5.6, -4, SX + 0.5, DY + 4.3, MZ, 40], t, d); });
const duo = (t, fm = 'smile', fo = 'smile') => { on(mochi, WX, -5.6, -E, fo); on(milo, WX - 4.7, -5.6, E, fm); };
S(10, (t, d) => { md(); duo(t); cu(mochi, t, d, { dist: 7, yaw: 0.85, fov: 38 }); });
S(11, (t, d) => { md(); duo(t, 'shock'); milo.aR.sh.rotation.set(-0.7, 0, 0.1); milo.aL.sh.rotation.set(-0.7, 0, -0.1); milo.aR.el.rotation.x = milo.aL.el.rotation.x = -0.5; cu(milo, t, d, { dist: 7, yaw: -0.85, fov: 38 }); });
S(12, (t, d) => { md(); on(mochi, WX - 0.7, -5.6, 0.15); mochi.aR.sh.rotation.set(-0.15, 0, 0.95); look(mochi, 0, -0.1); on(milo, WX - 5.4, -5.5, 0.5, 'flat'); cu(mochi, t, d, { dist: 8.2, yaw: 0.2, fov: 40, ty: -0.7, tx: 0.5 }); });
// ---------- 13: a plan ----------
S(13, (t, d) => { md(); on(milo, WX - 4.7, -5.6, 0.2, 'flat'); const k = pulse(t, 0.35, 0.7); milo.aR.sh.rotation.z = 0.1 + 0.45 * k; milo.aL.sh.rotation.z = -0.1 - 0.45 * k; milo.neck.rotation.z = 0.12 * k; cu(milo, t, d, { dist: 7.2, yaw: 0.1, fov: 38 }); });
S(13, (t, d) => { md(); const C = [GX - 8.8, -5.0], R = 2.75; on(milo, C[0], C[1] + R, PI); on(zara, C[0] - R, C[1], E); on(dash, C[0] + R, C[1], -E); on(mochi, C[0], C[1] - R, 0); [milo, zara, dash, mochi].forEach((c, i) => { c.body.rotation.x = 0.2; look(c, 0.45 + 0.12 * pulse(t, 0.3 + i * 0.3, 0.3)); });
  push([C[0], DY + 18, C[1] + 1.2, C[0], DY, C[1], 44], [C[0], DY + 15.5, C[1] + 1.0, C[0], DY, C[1], 44], t, d); }, 'So');
// ---------- 14: fishing rod, jump rope, shoelaces ----------
function fishing(t, len, f = 'smile', th = 1) { RTH = th; on(dash, WX, HZ, E, f); dash.aR.sh.rotation.set(-0.5, 0, 0); dash.aR.el.rotation.x = -0.2; FROD.visible = true; look(dash, 0.35); const tip = wp(FROD, 0, -4.3, 0), b = tip.clone(); b.y -= len; b.x += sin(t * 1.6) * 0.15; ropeLine([b, tip], ROPE6.slice(0, 3)); hookAt(b, th > 1 ? 2.4 : 1); bunRest(); }
S(14, (t, d) => { md(); fishing(t, 0.6 + 2.4 * sm(t / 0.9)); on(mochi, WX - 4.2, HZ, E); push([WX + 6.8, DY + 5, 6.4, WX + 2, DY + 2.5, -6, 52], [WX + 6.4, DY + 4.7, 5.8, WX + 2, DY + 2.3, -6, 52], t, d); });
S(14, (t, d) => { md(); granSits(t); fishing(t, 3, 'shock', 2.4); on(mochi, WX - 4.2, HZ, E, 'sad'); tall(t, d); }, 'It');
S(14, (t, d) => { md(); on(zara, HX[1], -5.4, 0.15, 'happy'); JROPE.visible = true; zara.aR.sh.rotation.set(-1.5 - 0.3 * ramp(t, 0.1, 0.3), 0, 0.1); zara.aR.el.rotation.x = -0.3; JROPE.rotation.x = -(zara.aR.sh.rotation.x + zara.aR.el.rotation.x); cu(zara, t, d, { dist: 9.2, yaw: 0.25, fov: 40, ty: -0.6, tx: 0.8 }); }, 'Zara');
S(14, (t, d) => { md(); on(milo, HX[1], -5.4, -0.1, 'happy'); LACES.visible = true; milo.aR.sh.rotation.set(-1.5 - 0.3 * ramp(t, 0.1, 0.3), 0, 0.1); milo.aR.el.rotation.x = -0.3; LACES.rotation.x = -(milo.aR.sh.rotation.x + milo.aR.el.rotation.x); cu(milo, t, d, { dist: 9.2, yaw: 0.2, fov: 40, ty: -0.6, tx: 0.8 }); }, 'I');
S(14, (t, d) => { md(); granSits(t); fishing(t, 7.5, 'shock', 2.4); on(mochi, WX - 4.2, HZ, E, 'sad'); tall(t, d); }, 'Still');
// ---------- 15-17: the whole town chips in ----------
S(15, (t, d) => { md(); town(t, { noMom: true }); const w = sin(t * 8) * 0.2; for (const [c, x, z] of [[milo, GX - 2.6, -4.6], [mochi, GX + 2.4, -4.6], [zara, GX - 4.9, -6.8], [dash, GX + 0.1, -6.8]]) { on(c, x, z, 0, 'happy'); armsUpP(c, 1, w); } push([GX - 1.2, DY + 8.5, 15, GX - 1.2, DY + 3, -6, 58], [GX - 1.2, DY + 7.5, 13.5, GX - 1.2, DY + 3.2, -6, 58], t, d); });
const giveCam = (t, d) => push([GX - 7.8, DY + 3.9, 6.4, GX - 7.8, DY + 3.3, -5.6, 58], [GX - 7.8, DY + 3.8, 5.8, GX - 7.8, DY + 3.3, -5.6, 58], t, d);
const give = (giver, taker, f, prop) => { on(giver, GX - 5.5, -5.6, -E + 0.35, f); giver.aR.sh.rotation.set(-1.3, 0, 0); giver.aR.el.rotation.x = -0.1; prop.visible = true; prop.rotation.x = 1.4; on(taker, GX - 10.1, -5.6, E - 0.35, 'happy'); taker.aL.sh.rotation.set(-0.7, 0, 0); };
S(15, (t, d) => { md(); ZIP.visible = false; give(mail, milo, 'happy', COIL); giveCam(t, d); }, 'The', 1);
S(15, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; give(t1, zara, 'sad', SUSPH); t1.aL.sh.rotation.set(0.3, 0, -0.04); t1.aL.el.rotation.x = -0.6; giveCam(t, d); }, 'Mister');
S(16, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; on(t1, GX - 5.5, -5.6, -E + 0.35, 'sad'); pants(t1); cu(t1, t, d, { dist: 7.4, yaw: 0.6, fov: 38, ty: -0.5 }); });
S(17, (t, d) => { md(); ZIP.visible = false; granSits(t); push([GCH.x + 3.4, DY + 4.4, 4.8, GCH.x, DY + 2.7, -4.4, 46], [GCH.x + 3, DY + 4.2, 4, GCH.x, DY + 2.7, -4.4, 46], t, d); });
S(17, (t, d) => { md(); ZIP.visible = false; granSits(t); const k = sm(t / d); cam([GCH.x - 3, 10, 35, GCH.x - 3.5, lerp(15, 8, k), -1, 50]); }, 'It');
// ---------- 18: the rope ----------
const LAY = (x) => V3(x, DY + 0.14, -4.7), layRope = () => ropeLine([LAY(WX + 0.2), LAY(GX - 18)]);
{ const pts = [['Fishing', 1.5], ['Jump', 4.5], ['Shoelaces', 6.75], ['Zip', 11.15], ['Suspenders', 16.3], ['Scarf', 19.6]];
  S(18, (t, d, wt) => { md(); ZIP.visible = false; SUSP.visible = false; layRope(); hookAt(V3(WX + 0.5, DY + 0.2, -4.7)); HOOK.rotation.set(E, 0, 0); const ts = pts.map(([w], i) => i ? wt(w) : 0); let sc = pts[5][1] + 2 * sm((t - ts[5]) / (d - ts[5]));
    for (let i = 0; i < 5; i++) if (t < ts[i + 1]) { const D = ts[i + 1] - ts[i]; sc = lerp(pts[i][1], pts[i + 1][1], sm((t - ts[i] - 0.5 * D) / (0.5 * D))); break; } const x = WX + 0.2 - sc; cam([x + 0.02, DY + 6.8, -4.7, x, DY, -4.7, 42]); }); }
const swing = (yb, t, a = 1) => V3(DROP.x + (BUNP.x - DROP.x) * sin(t * 1.9) * a, yb, DROP.z + (BUNP.z - DROP.z) * sin(t * 1.9) * a);
S(18, (t, d, wt) => { md(); ZIP.visible = false; SUSP.visible = false; HOOK.rotation.set(0, 0, 0); granSits(t); bunRest(); team(t, { n: 1, pull: true }); on(zara, HX[1] - 0.7, HZ, E); on(milo, HX[2] - 1.4, HZ, E); on(mochi, HX[3] - 2.1, HZ, E); [zara, milo, mochi].forEach(c => look(c, 0.3));
  const st = [0, 'Down', 'Down', 'Down'].map((w, i) => i ? wt(w, i - 1) : 0.15), ys = [DY - 2, 14.5, 9.5, 4.0]; let y = ys[0]; st.forEach((s, i) => { if (i) y = lerp(y, ys[i], eo((t - s) / 0.45)); else y = lerp(DY + 2, ys[0], eo((t - s) / 0.6)); });
  const b = swing(y, t, 0.3); haulRope(b); hookAt(b); cam([DROP.x + 6.5, lerp(y + 2.5, y + 1.5, 0.5), 9, DROP.x - 0.4, y + 1.2, -6.4, 50]); }, 'We');
S(18, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; bunRest(); team(t, { n: 1, lean: 0 }); const b = swing(4.0, t + 0.8, 1); haulRope(b); hookAt(b); push([BUNP.x + 3.4, 3.4, 1.4, BUNP.x - 0.5, 3.1, -5.6, 36], [BUNP.x + 3.1, 3.3, 1.0, BUNP.x - 0.5, 3.1, -5.6, 36], t, d); }, 'One');
// ---------- 19-20: somebody small ----------
const trio = (t, f = 'flat', dn = 0.5) => { on(milo, GX - 0.5, -4.6, 0, f); on(dash, GX - 2.8, -6.8, 0, f); on(zara, GX + 1.8, -6.8, 0, f); [milo, dash, zara].forEach(c => look(c, dn)); };
S(19, (t, d) => { md(); ZIP.visible = false; trio(t, 'sad'); push([GX - 0.5, DY - 6, 7.5, GX - 0.5, DY + 3.7, -5.4, 52], [GX - 0.5, DY - 5, 8, GX - 0.5, DY + 3.7, -5.4, 52], t, d); });
S(19, (t, d) => { md(); ZIP.visible = false; trio(t, 'smile', 0.3); const k = sm(t / 0.5); [milo, dash, zara].forEach(c => { c.neck.rotation.y = (c === zara ? -0.3 : -0.55) * k; c.neck.rotation.x = 0.3 + (c === zara ? 0.05 : 0.15) * k; }); push([GX - 3.6, DY + 2.3, 4.6, GX - 0.4, DY + 4.2, -5.6, 58], [GX - 3.9, DY + 2.3, 4.2, GX - 0.4, DY + 4.2, -5.6, 58], t, d); }, 'Somebody', 1);
S(20, (t, d) => { md(); ZIP.visible = false; on(mochi, GX - 4.6, -5.4, 0.1); mochi.aR.sh.rotation.set(-2.85, 0, 0.15); mochi.air = pulse(t, 0.05, 0.3) * 0.35; cu(mochi, t, d, { dist: 8, yaw: 0.2, fov: 40, ty: -0.2 }); });
// ---------- 21: tying on, and the team ----------
S(21, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; on(mochi, WX, HZ, E); BELT.visible = true; mochi.aR.sh.rotation.z = 0.3; mochi.aL.sh.rotation.z = -0.3; on(zara, WX - 3.0, HZ, E, 'happy'); reachP(zara, 0.75, sin(t * 10) * 0.04); look(zara, 0.25);
  const k = wp(mochi.body, 0, 0.62, -0.84); ropeLine([k, ...overFist(zara), V3(BR.x0 + 1.2, DY + 0.16, -7.3)]); push([WX + 2.8, DY + 4.2, 4.2, WX - 1.4, DY + 2.9, -5.4, 50], [WX + 2.2, DY + 4, 3.6, WX - 1.4, DY + 2.9, -5.4, 50], t, d); });
const dangle = (t, yk = DY + 0.9, f = 'smile') => { const k = hang(yk, sin(t * 1.3) * 0.12, 0, f); mochi.lR.sh.rotation.x = sin(t * 3) * 0.15; mochi.lL.sh.rotation.x = -sin(t * 3) * 0.15; return k; };
S(21, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; team(t, { n: 1 }); haulRope(dangle(t)); push([DROP.x + 4.6, DY + 4.8, 3, DROP.x - 1.8, DY + 2.6, -6, 52], [DROP.x + 4.2, DY + 4.6, 2.4, DROP.x - 1.8, DY + 2.6, -6, 52], t, d); }, 'Dash', 0);
const lineCam = (k) => cam(mixv([HX[1] + 5.2, DY + 4.9, 2.2, HX[1] + 0.6, DY + 3.3, HZ, 56], [HX[3] + 4.4, DY + 5.3, 4.4, HX[3] + 0.8, DY + 3.2, HZ, 60], k));
S(21, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; team(t, { n: 2 }); haulRope(dangle(t)); lineCam(0.05 * sm(t / d)); }, 'Zara', 0);
S(21, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; team(t, { n: 3 }); haulRope(dangle(t)); lineCam(0.5 + 0.05 * sm(t / d)); }, 'I');
S(21, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; team(t, { n: 4 }); haulRope(dangle(t)); lineCam(0.92 + 0.08 * sm(t / d)); }, 'And');
// ---------- 22: down she goes ----------
S(22, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; team(t, { pull: true }); haulRope(dangle(t, DY + 0.9 - t * 0.7)); push([HX[0] - 0.8, DY + 4, 5.4, HX[0] - 0.6, DY + 3.3, HZ, 52], [HX[0] - 1.2, DY + 4, 5, HX[0] - 1, DY + 3.3, HZ, 52], t, d); });
S(22, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; team(t, { pull: true }); const k = dangle(t, DY - 1 - t * 2.6); look(mochi, -0.45); haulRope(k); bunRest(); push([GAP.x1 + 1.4, DY + 6.2, -1.2, DROP.x - 0.6, DY - 1.5, -6.2, 54], [GAP.x1 + 1.2, DY + 5.6, -1.6, DROP.x - 0.6, DY - 2.5, -6.2, 54], t, d); }, 'Mochi');
S(22, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; granSits(t, true, 'shock'); team(t, { pull: true }); const u = t / d, yk = lerp(DY - 4.5, 11.5, u), k = flying(yk, E * sm(u * 1.2), 0.9 * sm(u * 1.2), t); haulRope(k); bunRest(); cam([DROP.x + 3, yk + 1, 19, DROP.x, yk + 1.8, -6.4, 44]); }, 'Past', 0);
S(22, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; team(t, { pull: true }); const u = t / d, yk = lerp(11.5, 7.6, u), k = flying(yk, E, lerp(0.9, 1.35, sm(u)), t); haulRope(k); bunRest(); cam([DROP.x + 3.2, 0.9, 2.6, DROP.x + 0.4, yk - 1.6, -6.2, 60]); }, 'Past', 1);
S(22, (t, d, wt) => { md(); ZIP.visible = false; SUSP.visible = false; const tg = wt('grabbed') + 0.1, u = sm(t / (tg - 0.15)), yk = lerp(7.6, YG, u) + (t > tg ? 0.5 * sm((t - tg) / 0.5) : 0), k = flying(yk, E, 1.35, t, sm(t / (tg * 0.6))); team(t, { pull: t < tg }); haulRope(k);
  if (t < tg) bunRest(); else bunHang(0); push([DROP.x + 2.4, 3.6, 5.6, DROP.x + 0.9, 3.7, -6, 48], [DROP.x + 2.2, 3.4, 4.6, DROP.x + 0.9, 3.6, -6, 48], t, d); }, 'She', 0);
// ---------- 23: snap ----------
S(23, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; team(t, { lean: 0.16, f: 'shock' }); const k = flying(YG + 0.5, E, 1.35, t, 1); bunHang(0); haulRope(k, ROPE6, sm(t / d) + sin(t * 40) * 0.06); push([GAP.x1 + 3.6, DY + 2.4, -6.3, HX[0], DY + 2.5, -5.9, 44], [GAP.x1 + 3.0, DY + 2.4, -6.3, HX[0], DY + 2.5, -5.9, 42], t, d); });
S(23, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; const k = eo(t / 0.3); team(t, { lean: 0.16 + 0.12 * k, f: 'shock', shift: 0.55 * k }); [dash, zara, milo, mail].forEach((c, i) => { if (i) armsUpP(c, k * 0.8, sin(t * 16 + i) * 0.1); }); const h = dashHand(), e = h.clone(); e.x += 1.6; e.y += 1.2 * sin(t * 9) * Math.exp(-t * 2) - 0.6 * k; ropeLine([e, ...overFist(dash), V3(BR.x0 + 1.2, DY + 0.16, -7.3)], ONLYSCARF);
  push([WX + 4.8, DY + 5.6, 2.6, HX[1] + 0.6, DY + 3.3, HZ, 58], [WX + 5.2, DY + 5.8, 3, HX[1] + 0.6, DY + 3.3, HZ, 58], t, d); }, 'snapped');
// ---------- 24: on the ground ----------
S(24, (t, d, wt) => { md(); ZIP.visible = false; const td = 0.12, k = Math.min(1, Math.max(0, (t - td) / 0.5)), tl = td + 0.5;
  if (t < tl) { const kn = flying(lerp(YG + 0.5, 2.62, k * k), lerp(E, 0, sm(k)), lerp(1.35, 0, sm(k)), t, 1 - k); mochi.aL.sh.rotation.x = lerp(mochi.aL.sh.rotation.x, -0.95, sm(k)); mochi.aL.sh.rotation.z = lerp(mochi.aL.sh.rotation.z, -0.4, sm(k)); mochi.aL.el.rotation.x = lerp(-0.05, -0.3, sm(k)); bunHang(0); const top = V3(DROP.x, kn.y + 12.5 - 9 * k, DROP.z); ropeLine([kn, top], ROPE6.slice(0, 4)); }
  else { mochiGround(t, 'shock'); const q = t - tl, sq = pulse(q, 0, 0.35); mochi.lR.sh.rotation.x = mochi.lL.sh.rotation.x = -0.5 * sq; mochi.lR.el.rotation.x = mochi.lL.el.rotation.x = 1.0 * sq; const a = Math.min(1, q / 0.55), arc = sin(a * PI) * 2.6; MSHOES[0].position.set(lerp(M0.x - 0.5, M0.x - 2.6, a), arc, lerp(M0.z, M0.z + 1.5, a)); MSHOES[1].position.set(lerp(M0.x + 0.5, M0.x + 3.3, a), arc + 0.5 * a, lerp(M0.z, M0.z + 0.3, a)); MSHOES[0].rotation.x = MSHOES[1].rotation.x = (1 - a) * 5; }
  push([M0.x + 2.4, 2.4, 8, M0.x + 0.4, 2.9, -6.4, 50], [M0.x + 2.2, 2.2, 7.2, M0.x + 0.4, 2.7, -6.4, 50], t, d); });
S(24, (t, d) => { md(); ZIP.visible = false; mochiGround(t, 'shock'); watchers(t); tall(t, d); }, 'And');
S(24, (t, d) => { md(); ZIP.visible = false; mochiGround(t, 'shock'); push([M0.x + 1.4, 3.4, -1.6, M0.x, 0.3, -6.3, 34], [M0.x + 1.2, 3, -2.0, M0.x, 0.3, -6.3, 34], t, d); }, 'On');
S(24, (t, d) => { md(); ZIP.visible = false; mochiGround(t, 'shock'); push([M0.x + 0.6, 0.75, -3.0, M0.x, 0.45, -6.3, 36], [M0.x + 0.5, 0.7, -3.4, M0.x, 0.45, -6.3, 36], t, d); }, 'With');
// ---------- 25: the whole town holds its breath ----------
function watchers(t, f = 'shock') { [[dash, GX - 5.5], [milo, GX - 0.9], [zara, GX + 3.7]].forEach(([c, x]) => look(on(c, x, -4.6, 0, f), 0.6)); look(on(mom, GAP.x1 + 0.78, -5.2, -E, f), 0.55); granSits(t, false, f); look(gran, 0.4, 0.5);
  look(on(t1, GX + 12.6, -2.0, 0, f), 0.6); pants(t1); SUSP.visible = false; look(on(t2, GX - 8.4, -1.75, 0, f), 0.6); look(on(k1, GX - 13, -1.75, 0, f), 0.6); look(on(mail, GX - 17.6, -1.75, 0, f), 0.6); }
S(25, (t, d) => { md(); ZIP.visible = false; mochiGround(t, 'shock'); watchers(t); push([GX - 0.9, DY + 3.6, 25, GX - 0.9, DY + 2.8, -4.6, 46], [GX - 0.9, DY + 3.5, 22.5, GX - 0.9, DY + 2.9, -4.6, 46], t, d); });
// ---------- 26-27: it tickles ----------
S(26, (t, d) => { md(); ZIP.visible = false; mochiGround(t, 'shock'); look(mochi, 0.6 * sm(t / 0.4)); push([M0.x + 1.6, 3.5, 3.6, M0.x, 2.7, -6.6, 46], [M0.x + 1.4, 3.3, 3, M0.x, 2.6, -6.6, 46], t, d); });
S(26, (t, d) => { md(); ZIP.visible = false; mochiGround(t, 'shock', t + 0.3); push([M0.x + 0.9, 1.9, -2.6, M0.x, 0.3, -6.25, 30], [M0.x + 0.8, 1.7, -2.9, M0.x, 0.3, -6.25, 30], t, d); }, 'She');
S(27, (t, d) => { md(); ZIP.visible = false; mochiGround(t, 'happy', t); mochi.air = Math.abs(sin(t * 9)) * 0.45; look(mochi, -0.5); mochi.aR.sh.rotation.set(-2.85, 0, 0.2); push([M0.x + 1.4, 8.2, 0.4, M0.x, 4.3, -6.6, 40], [M0.x + 1.2, 7.6, -0.2, M0.x, 4.3, -6.6, 40], t, d); });
// ---------- 28: we jumped ----------
S(28, (t, d) => { md(); ZIP.visible = false; watchers(t); push([GX - 0.9, DY - 2, 18, GX - 0.9, DY + 3.4, -4.6, 56], [GX - 0.9, DY - 1.6, 17, GX - 0.9, DY + 3.4, -4.6, 56], t, d); });
const looks = (t, a, b, n = 0) => { watchers(t); dash.neck.rotation.y = 0.8 * a; dash.neck.rotation.x = 0.6 - 0.5 * a; if (a > 0.5) face(dash, 'smile'); milo.neck.rotation.y = 0.8 * b; milo.neck.rotation.x = 0.6 - 0.5 * b; if (b > 0.5) face(milo, 'smile'); zara.neck.rotation.x = 0.6 - 0.5 * n; if (n > 0.5) face(zara, 'happy'); };
S(28, (t, d, wt) => { md(); ZIP.visible = false; looks(t, sm((t - wt('Dash') - 0.05) / 0.3), 0); push([GX - 3.2, DY + 2.5, 9.6, GX - 3.2, DY + 4, -4.6, 58], [GX - 3.2, DY + 2.7, 9, GX - 3.2, DY + 4, -4.6, 58], t, d); }, 'Then');
S(28, (t, d, wt) => { md(); ZIP.visible = false; looks(t, 1, sm((t - 0.1) / 0.3), sm((t - wt('Zara') - 0.1) / 0.3)); zara.neck.rotation.x += 0.25 * pulse(t, wt('Zara') + 0.3, 0.3); push([GX + 1.4, DY + 2.5, 9.6, GX + 1.4, DY + 4, -4.6, 58], [GX + 1.4, DY + 2.7, 9, GX + 1.4, DY + 4, -4.6, 58], t, d); }, 'I');
S(28, (t, d) => { md(); ZIP.visible = false; mochiGround(t, 'happy'); look(mochi, -0.4); granSits(t, false, 'shock'); const T = d + 0.05, g = 2 * (DY + 7 * T) / (T * T); [[dash, LD, 0], [milo, LM, 0.04], [zara, LZ, 0.08]].forEach(([c, L, dl]) => { const q = Math.max(0, t - dl), y = DY + 7 * q - 0.5 * g * q * q, k = Math.min(1, q / T); Fl(c, L[0], Math.max(2.6, y + 2.64), lerp(-4.6, L[1], eo(Math.min(1, k * 1.8))), 0.15, 0, 0); armsUpP(c, 1, sin(t * 14) * 0.15); c.lR.sh.rotation.x = -0.7; c.lL.sh.rotation.x = -0.4; c.lR.el.rotation.x = 1.0; c.lL.el.rotation.x = 0.8; face(c, 'happy'); });
  push([GX + 1.5, 10.5, 38, GX - 0.5, 11.3, -3, 48], [GX + 1.5, 9.5, 36, GX - 0.5, 10.3, -3, 48], t, d); }, 'And');
// ---------- 29: just grass ----------
S(29, (t, d) => { md(); ZIP.visible = false; groundCrowd(t, { noMochi: true }); face(dash, 'shock'); const sq = pulse(t, 0, 0.35); dash.lR.sh.rotation.x = dash.lL.sh.rotation.x = -0.5 * sq; dash.lR.el.rotation.x = dash.lL.el.rotation.x = 1.0 * sq; look(dash, 0.5 * sm((t - 0.3) / 0.3)); dash.rootY = 0; cu(dash, t, d, { dist: 11.5, yaw: -0.1, fov: 44, ty: -1.3, up: -0.4 }); });
S(29, (t, d) => { md(); ZIP.visible = false; groundCrowd(t, { noMochi: true }); zara.air = Math.abs(sin(t * 8)) * 0.8; armsUpP(zara, 0.6, 0); look(zara, 0.3); cu(zara, t, d, { dist: 11.5, yaw: 0.1, fov: 44, ty: -1.3, up: -0.4 }); }, 'It', 1);
S(29, (t, d) => { md(); ZIP.visible = false; groundCrowd(t); granSits(t, false, 'shock'); push([GX + 2.5, 8.5, 19.5, GX + 1.6, 2, 1.6, 54], [GX + 2.2, 7.5, 18, GX + 1.6, 2, 1.6, 54], t, d); }, 'It', 2);
S(29, (t, d) => { md(); ZIP.visible = false; const fl = sin(t * 3.2) * 0.35; Fl(milo, GX, 0.52, 4.4, -E, 0, 0); face(milo, 'happy'); milo.aR.sh.rotation.z = 1.0 + fl; milo.aL.sh.rotation.z = -1.0 - fl; milo.lR.sh.rotation.z = 0.2 + fl * 0.4; milo.lL.sh.rotation.z = -0.2 - fl * 0.4;
  Fl(mochi, GX, 0.52, -3.2, -E, PI, 0); face(mochi, 'happy'); barefoot('mochi', t); mochi.aR.sh.rotation.z = 1.0 - fl; mochi.aL.sh.rotation.z = -1.0 + fl; mochi.lR.sh.rotation.z = 0.2; mochi.lL.sh.rotation.z = -0.2; bunAt(GX + 2.7, 0, -5.3, -E, 0, PI, true);
  push([GX, 22, 1.2, GX, 0, 0.5, 46], [GX, 19.5, 1.2, GX, 0, 0.5, 46], t, d); }, 'Soft');
// ---------- 30-32: everybody comes down ----------
const queue = (t, n) => { [mail, mom, t1, gran].slice(n).forEach((c, i) => { on(c, HX[0] - i * 3.05, HZ, E, 'happy'); look(c, 0.35); if (c === t1) { pants(t1); } }); SUSP.visible = false; };
const slideShot = (c, n, f, fix) => (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; scarfRope(); queue(t, n + 1); const yc = Math.max(2.5, 12 - t * 13); if (yc > 2.5) slide(c, yc, f, t); else { gnd(c, S0.x, S0.z, 0, f); const sq = pulse(t - 9.5 / 13, 0, 0.3); c.lR.sh.rotation.x = c.lL.sh.rotation.x = -0.45 * sq; c.lR.el.rotation.x = c.lL.el.rotation.x = 0.9 * sq; } if (fix) fix(c, yc > 2.5);
  cam([S0.x + 3.2, Math.max(3.4, yc + 0.9), 7.6, S0.x + 0.6, Math.max(2.9, yc + 0.4), S0.z, 50]); };
S(30, (t, d) => { md(); ZIP.visible = false; SUSP.visible = false; scarfRope(); queue(t, 0); groundCrowd(t); [dash, zara, milo].forEach(c => { armsUpP(c, 1, sin(t * 8) * 0.2); look(c, -0.4); }); slide(k1, Math.max(4, 16.5 - t * 6), 'happy', t); tall(t, d, DROP.x - 2.5); });
S(30, slideShot(mail, 0, 'happy'), 'The', 2);
S(30, slideShot(mom, 1, 'happy'), 'Mom');
S(30, slideShot(t1, 2, 'shock', (c, air) => { c.aL.sh.rotation.set(0.3, 0, -0.04); c.aL.el.rotation.x = -0.6; if (!air) pants(c); }), 'Mister');
S(31, (t, d) => { md(); ZIP.visible = false; scarfRope(); const yc = Math.max(2.5, 9.7 - t * 6.6); if (yc > 2.5) slide(gran, yc, 'smile', t * 0.4); else gnd(gran, S0.x, S0.z, 0); cam([S0.x + 3.4, Math.max(3.4, yc + 0.9), 8, S0.x + 0.6, Math.max(2.9, yc + 0.4), S0.z, 50]); });
const granBare = (t, f = 'smile', wig = 0) => { gnd(gran, G0.x, G0.z, 0.15, f); barefoot('gran', wig); GSHOE.visible = true; gran.aR.sh.rotation.set(-0.7, 0, 0.35); gran.aR.el.rotation.x = -0.5; scarfRope(); };
S(31, (t, d) => { md(); ZIP.visible = false; granBare(t); look(gran, 0.45 * sm(t / 0.5)); push([G0.x + 2, 3.2, 3.2, G0.x + 0.3, 2.4, G0.z, 48], [G0.x + 1.8, 3, 2.6, G0.x + 0.3, 2.3, G0.z, 48], t, d); }, 'She');
S(32, (t, d) => { md(); ZIP.visible = false; granBare(t, 'shock'); cu(gran, t, d, { dist: 6.8, yaw: 0.15, fov: 36, push: 0.5 }); });
S(32, (t, d) => { md(); ZIP.visible = false; granBare(t, 'smile', t + 0.2); look(gran, 0.2); push([G0.x + 1.5, 0.55, -1.2, G0.x + 0.2, 2.35, G0.z, 62], [G0.x + 1.4, 0.5, -1.6, G0.x + 0.2, 2.35, G0.z, 62], t, d); }, 'And');
// ---------- 33: the next morning ----------
const SH = { x: GX + 19.2, z: 2.8 };
function morning(t, pop = 0) { md('morn'); ZIP.visible = false; OLDSHOE.visible = true; OLDSHOE.position.set(SH.x, 0, SH.z); OLDSHOE.rotation.set(0, -0.5, 0); BIRD.visible = pop > 0; BIRD.position.y = 0.42 * pop - 0.05; BIRD.rotation.y = pop ? sin(t * 2.5) * 0.7 : 0; scarfRope();
  gnd(milo, GX + 18.2, -0.2, 0.1); look(milo, 0.5); gnd(mochi, GX + 23.6, 0.2, -0.2); barefoot('mochi'); look(mochi, 0.5); mochi.aL.sh.rotation.set(-0.95, 0, -0.4); mochi.aL.el.rotation.x = -0.3; bunHang(0); }
S(33, (t, d) => { morning(t); push([SH.x + 2.6, 3.8, 14, SH.x + 1.9, 1.9, 0, 46], [SH.x + 2.2, 3, 12, SH.x + 1.6, 1.6, 0.6, 46], t, d); });
S(33, (t, d) => { morning(t, eo((t - 0.15) / 0.3)); push([SH.x + 0.9, 1.3, 6.4, SH.x, 0.75, SH.z, 30], [SH.x + 0.8, 1.2, 5.8, SH.x, 0.75, SH.z, 30], t, d); }, 'A');
S(33, (t, d) => { morning(t, 1); gnd(gran, GX + 15.9, 3.0, E - 0.7, 'smile'); barefoot('gran', t); gran.aL.sh.rotation.set(-2.5, 0, -0.55 + sin(t * 6) * 0.2); const k = sm(t / d); cam(mixv([SH.x - 1.6, 2.8, 15.5, SH.x - 2.2, 2.3, 0.8, 50], [SH.x - 2.5, 8.5, 32, SH.x - 3.5, 9.5, -3, 50], sm((t - 1.1) / (d - 1.1)))); }, 'She');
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
// whoever is speaking nods on each word and opens their mouth
const SPK = { mailman: () => mail, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1 }, MILO_TALKS = new Set([11]), MOUTH = { gran: 'shock', milo: 'talk', pell: 'talk', mailman: 'stachetalk', mochi: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= (l.spk === 'mochi' ? 0.2 : 0.09) * k; if (l.spk === 'mochi') c.neck.rotation.z += 0.12 * k; const mf = MOUTH[l.spk]; if (mf && open) { if (c.faces[mf]) setFace(c, mf); else face(c, mf); } }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28; POST = null;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; coins.visible = false; padlock.visible = false; pellEyes.visible = false;
  greset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t);
  cast.forEach(c => { if (!c.floating) ground(c); });
  if (POST) POST();
  drawRopes(); setRain(false, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
