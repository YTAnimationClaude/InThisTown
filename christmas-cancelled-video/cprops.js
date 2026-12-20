// ====================== CHRISTMAS WAS CANCELLED: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
const noHit = (m) => { m.traverse(o => { o.userData.noCollide = true; }); return m; };
const V3w = (x, y, z) => new THREE.Vector3(x, y, z);
const GOLD = M('#d9a441', { metalness: 0.75, roughness: 0.3 }), IRON = M('#3a3d46', { metalness: 0.6, roughness: 0.45 });

// ---------- Milo's living room: door frames that cover the wall edges, the window, curtains, a calendar ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
const WX0 = 398.5, WX1 = 409.5, WY0 = 3.3, WY1 = 9.3, WXC = 404;
for (const x of [WX0, WX1]) box(0.6, WY1 - WY0 + 0.6, 1.3, WHITE, x, (WY0 + WY1) / 2, -8.35); box(WX1 - WX0 + 1.4, 0.5, 1.7, WHITE, WXC, WY0 - 0.05, -8.3); box(WX1 - WX0 + 1.0, 0.6, 1.3, WHITE, WXC, WY1 + 0.1, -8.35);
{ const CL = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }; const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.2, CL, (xa + xb) / 2, (ya + yb) / 2, -8.74);
  seg(394.4, WX0, -0.2, 23.4); seg(WX0, WX1, -0.2, WY0); seg(WX0, WX1, WY1, 23.4); seg(WX1, 420, -0.2, 23.4); seg(380, 388.6, -0.2, 23.4); seg(388.6, 394.4, 10.2, 23.4);
  const rf = box(44, 0.5, 6.6, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 400, 24.6, -11.9); rf.rotation.x = -0.45;
  box(WX1 - WX0 + 0.4, 0.6, 0.8, DARKWOOD, WXC, WY0 - 0.9, -9.2); box(WX1 - WX0 + 0.3, 0.3, 0.7, SNOWM, WXC, WY0 - 0.45, -9.2); }
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
// the wall calendar on the east wall: December, the 25th circled and written over with SCHOOL
const CAL = new THREE.Group(); CAL.position.set(415.86, 6.6, 3.2); CAL.rotation.y = -PI / 2; scene.add(CAL);
{ box(2.7, 3.5, 0.12, '#fffdf2', 0, 0, 0, CAL); const t = canvasTex(540, 700, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 540, 700); g.fillStyle = '#c81e1e'; g.fillRect(0, 0, 540, 120); g.fillStyle = '#ffffff'; g.font = '900 78px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DECEMBER', 270, 64);
    g.strokeStyle = '#c9c2b2'; g.lineWidth = 3; for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(20 + i * 71.4, 140); g.lineTo(20 + i * 71.4, 680); g.stroke(); } for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(20, 140 + j * 108); g.lineTo(520, 140 + j * 108); g.stroke(); }
    g.fillStyle = '#5b6478'; g.font = '900 34px Cap, sans-serif'; for (let d = 1; d <= 31; d++) { const k = d + 1, cx = 20 + (k % 7) * 71.4 + 22, cy = 140 + Math.floor(k / 7) * 108 + 26; if (d !== 25) g.fillText(String(d), cx, cy); }
    const k = 26, cx = 20 + (k % 7) * 71.4 + 35.7, cy = 140 + Math.floor(k / 7) * 108 + 54; g.fillStyle = '#1b1b22'; g.font = '900 46px Cap, sans-serif'; g.fillText('25', cx, cy - 18);
    g.strokeStyle = '#c81e1e'; g.lineWidth = 7; g.beginPath(); g.ellipse(cx, cy - 6, 46, 50, 0, 0, 7); g.stroke(); g.fillStyle = '#2a74f0'; g.font = '900 30px Cap, sans-serif'; g.save(); g.translate(cx + 70, cy + 52); g.rotate(-0.12); g.fillText('SCHOOL', 0, 0); g.restore(); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.24), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); p.position.z = 0.07; CAL.add(p); cyl(0.07, 0.3, '#8a8f9e', 0, 1.85, 0.02, CAL, 8).rotation.z = PI / 2; }
// knitting for Grandma: needles and a growing scarf
const KNIT = new THREE.Group(); gran.body.add(KNIT); { const Y = { fab: 'knit', c: '#ff6f91' }; KNIT.add(at(rbox(1.0, 0.1, 1.3, Y, 0.04), 0, 0.57, 0.98), at(rbox(1.0, 1.15, 0.1, Y, 0.04), 0, 0.04, 1.66));
  const n1 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), -0.5, -0.9, 0.2, 0.3, 0, 0.6), n2 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), 0.5, -0.9, 0.2, 0.3, 0, -0.6); gran.aR.el.add(n1); gran.aL.el.add(n2); KNIT.userData.n = [n1, n2]; }
// ---------- the snowy street outside the living-room window ----------
scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.visible = false; });
{ const X = 391.5; box(200, 0.3, 90, SNOWM, 400, -0.4, -62); box(40, 0.3, 8.3, SNOWM, 418.5, -0.4, -12.85); box(8, 0.3, 8.3, SNOWM, 380.5, -0.4, -12.85);
  box(200, 0.3, 4.6, { fab: 'concrete', c: '#dfe6ee', bump: 0.6 }, 400, -0.1, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.2, -28);
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(200, 0.3, 4.2, { fab: 'concrete', c: '#dfe6ee', bump: 0.6 }, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 26, -20.4); lamp(X - 12, -20.4);
  for (const [hx, wall, roof, door] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a'], [X + 12.5, '#9fc5e8', '#4a5568', '#f4f1e8'], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; const sn = box(11.8, 0.34, 14.2, SNOWM, s * 5 + s * Math.sin(0.6) * 0.4, 12.9 + Math.cos(0.6) * 0.4, 0, g); sn.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; gb.castShadow = gb.receiveShadow = true; g.add(gb); }
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 1.2, 3.1, 6.35, g, 0.12);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }

// ---------- story moods (winter) ----------
const SNOWSKY = skyTex([[0, '#7f93b3'], [0.6, '#b9c6d8'], [1, '#e6ecf3']]);
MOODS.snow = { ...MOODS.day, sky: SNOWSKY, fog: '#dbe3ec', far: 340, hs: '#eef2fa', hg: '#9aa6b8', hi: 2.0, sc: '#fff6ea', si: 1.7, win: '#3a4560', wi: 0.05, li: 0, ex: 1.04 }; CLOUDCOL.snow = ['#e8edf4', 0.9];
MOODS.snowdusk = { ...MOODS.dusk, sky: skyTex([[0, '#252b58'], [0.55, '#6e6a9c'], [0.9, '#d9a7a0'], [1, '#f0c6a8']]), fog: '#8e88a8', far: 330, hs: '#aab4dc', hg: '#4a5068', hi: 1.45, sc: '#ffc8a0', si: 1.3, win: '#2e3650', wi: 0.05, li: 0, ex: 1.05 }; CLOUDCOL.snowdusk = ['#c9b8d0', 0.85];
MOODS.snownight = { ...MOODS.night, fog: '#1a2850', far: 320, hs: '#7f9be6', hg: '#2a3658', hi: 1.15, sc: '#b4c8ff', si: 1.45, win: '#ffcf70', wi: 1.3, li: 2.0, ex: 1.08 }; CLOUDCOL.snownight = ['#3a4f80', 0.5];
MOODS.xmorn = { ...MOODS.day, sky: skyTex([[0, '#3f78d0'], [0.55, '#a9cdf2'], [1, '#fff1dc']]), fog: '#e8eef6', far: 420, hs: '#fff4ea', hg: '#a8b4c8', hi: 2.1, sc: '#fff0d8', si: 3.0, win: '#9fc8e8', wi: 0.15, li: 0, ex: 1.02 }; CLOUDCOL.xmorn = ['#ffffff', 1];
MOODS.inday = { ...MOODS.snow, hs: '#ffeed8', hg: '#8a7a66', hi: 2.2, sc: '#fff4e2', si: 2.0, win: '#cfe0f0', wi: 0.2, ex: 1.05 }; CLOUDCOL.inday = CLOUDCOL.snow;
MOODS.cellar = { ...MOODS.snownight, hs: '#c8b8a0', hg: '#2a2420', hi: 0.32, sc: '#9db8ff', si: 0.2, ex: 1.12 }; CLOUDCOL.cellar = CLOUDCOL.snownight;
MOODS.barnin = { ...MOODS.snow, hs: '#dfe6f4', hg: '#4a3c30', hi: 0.95, si: 1.4, ex: 1.08 }; CLOUDCOL.barnin = CLOUDCOL.snow;
MOODS.old = { ...MOODS.dusk, sky: skyTex([[0, '#3a2c28'], [0.55, '#8a6a52'], [1, '#d8b08a']]), fog: '#a8866a', far: 300, hs: '#e8cfa8', hg: '#4a3a2a', hi: 1.3, sc: '#ffcf98', si: 1.5, win: '#ffcf70', wi: 1.0, li: 1.2, ex: 1.02 }; CLOUDCOL.old = ['#c8a888', 0.8];
MOODS.oldnight = { ...MOODS.snownight, sky: skyTex([[0, '#120c0a'], [0.6, '#2c2018'], [1, '#4a3628']], 200), fog: '#2a2018', hs: '#b89a7a', hg: '#2a2018', hi: 0.9, sc: '#e8c8a0', si: 1.0, ex: 1.06 }; CLOUDCOL.oldnight = ['#3a2c24', 0.5];
const NFILL = new THREE.PointLight('#c4d2ff', 0, 70, 1.0); scene.add(NFILL);

// ---------- falling snow: flakes kept in world space and tiled around the camera ----------
const SNOWN = 1400, FLAKES = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.035, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.92, fog: false }), SNOWN); FLAKES.frustumCulled = false; scene.add(noHit(FLAKES));
const flakeSeed = Array.from({ length: SNOWN }, (_, i) => { const r = rng(i * 17 + 3); return [r(), r(), r(), 0.7 + r() * 0.6, r() * 6]; });
function setSnow(on, t, sp = 1, clip = null) { FLAKES.visible = on; if (!on) return; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), f = new THREE.Vector3(); camera.getWorldDirection(f); const C = camera.position.clone().addScaledVector(f, 13), S0 = 26, wrap = (v, c) => c + ((((v - c) % S0) + S0 * 1.5) % S0) - S0 / 2;
  flakeSeed.forEach(([a, b, c, v, ph], i) => { const x = a * S0 + sin(t * 0.7 * sp + ph) * 0.5 + t * 0.4 * sp, y = b * S0 - t * 1.6 * v * sp, z = c * S0 + cos(t * 0.6 + ph) * 0.4; const p = V3w(wrap(x, C.x), wrap(y, C.y), wrap(z, C.z));
    const dc = p.distanceTo(camera.position), s = dc < 2.5 || (clip && !clip(p)) ? 0 : 1; m.compose(p, q, new THREE.Vector3(s, s, s)); FLAKES.setMatrixAt(i, m); }); FLAKES.instanceMatrix.needsUpdate = true; }

// ====================== THE TOWN HALL (where number 15 stood; front steps face the street) ======================
const TH = { x: 24, z: -30, stepTop: 2.1 };
const TOWNHALL = new THREE.Group(); TOWNHALL.position.set(TH.x, 0, TH.z); scene.add(TOWNHALL);
{ const g = TOWNHALL, STONE = { fab: 'concrete', c: '#efe7d6', bump: 0.8 }, TRIM = { fab: 'concrete', c: '#fbf7ee', bump: 0.6 }, w = 21, h = 13, d = 14;
  box(w, h, d, STONE, 0, h / 2, 0, g); box(w + 1, 1.0, d + 1, TRIM, 0, h + 0.5, 0, g); box(w + 0.8, 0.4, d + 0.8, SNOWM, 0, h + 1.2, 0, g);
  for (let i = 0; i < 3; i++) box(16 - i * 0.01, 0.7, 6.8 - i * 1.7, { fab: 'concrete', c: i % 2 ? '#d9d2c2' : '#e3dccc', bump: 0.8 }, 0, 0.35 + i * 0.7, 7 + 3.4 - i * 0.85 + 0.01 * i, g);
  for (const s of [-1, -0.36, 0.36, 1]) { cyl(0.62, 9.2, fabricMat(TRIM, 1, 3), s * 6.6, 2.1 + 4.6, 9.3, g, 20); box(1.6, 0.4, 1.6, TRIM, s * 6.6, 2.3, 9.3, g); box(1.6, 0.4, 1.6, TRIM, s * 6.6, 11.1, 9.3, g); }
  box(16, 1.6, 4.0, TRIM, 0, 12.1, 9.0, g);
  { const sh = new THREE.Shape(); sh.moveTo(-8.4, 0); sh.lineTo(8.4, 0); sh.lineTo(0, 3.4); sh.closePath(); const pd = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: false }), fabricMat(TRIM, 4, 2)); pd.position.set(0, 12.9, 6.9); pd.castShadow = pd.receiveShadow = true; g.add(pd);
    for (const s of [-1, 1]) { const sn = box(9.3, 0.3, 4.4, SNOWM, s * 4.2 + s * 0.12, 12.9 + 1.7 + 0.24, 9.0, g); sn.rotation.z = -s * Math.atan2(3.4, 8.4); } }
  const nm = label('TOWN HALL', 11, 1.25, { bg: '#fbf7ee', fg: '#2b3f73' }); nm.position.set(0, 12.1, 11.03); g.add(nm);
  box(5.4, 7.6, 0.4, '#fbf7ee', 0, 2.1 + 3.8, 7.05, g); box(4.6, 7.0, 0.3, { fab: 'planks', c: '#4a2e1a', bump: 1.2 }, 0, 2.1 + 3.5, 7.15, g); box(0.1, 6.8, 0.1, '#2b1d0e', 0, 2.1 + 3.5, 7.33, g);
  for (const s of [-1, 1]) rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), s * 0.45, 5.4, 7.4, g, 0.12);
  for (const wx of [-8.9, 8.9]) for (const wy of [4.4, 9.2]) { box(3.0, 3.6, 0.3, '#fbf7ee', wx, wy, 7.05, g); box(2.4, 3.0, 0.2, WIN, wx, wy, 7.2, g); box(0.14, 3.0, 0.24, '#fbf7ee', wx, wy, 7.25, g); }
  box(26, 0.12, 12.2, { fab: 'concrete', c: '#e2e6ec', bump: 0.8 }, 0, 0.06, 13.5, g);
  for (const s of [-1, 1]) { box(2.4, 1.2, 2.4, '#b9bcc6', s * 10.6, 0.6, 12.6, g); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 1), M('#e3ecf1', { flatShading: true })); b.position.set(s * 10.6, 1.9, 12.6); b.castShadow = true; g.add(b); }
  // where the town's tree once stood: a stone ring round a sawn-off stump, full of snow
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.35, 10, 32), M('#b9bcc6', { roughness: 0.9 })); ring.rotation.x = PI / 2; ring.position.set(0, 0.42, 16.0); g.add(ring); cyl(1.5, 0.3, SNOWM.c, 0, 0.27, 16.0, g, 32);
    cyl(0.75, 1.1, M('#6e4a2c', { roughness: 0.95 }), 0, 0.85, 16.0, g, 14); cyl(0.68, 0.06, M('#c9a878', { roughness: 0.9 }), 0, 1.43, 16.0, g, 14); }
  // the cellar hatch on the east side: two slanted doors over steps going down
  const hatch = new THREE.Group(); hatch.position.set(w / 2 + 1.7, 0, 1.5); g.add(hatch); box(3.4, 1.1, 4.4, { fab: 'concrete', c: '#9a9da8' }, 0, 0.55, 0, hatch);
  for (const s of [-1, 1]) { const dg = new THREE.Group(); dg.position.set(s * 1.55, 1.15, 0); hatch.add(dg); dg.userData.s = s; box(1.5, 0.16, 4.2, { fab: 'planks', c: '#3f5d4a', bump: 1.4 }, -s * 0.75, 0, 0, dg); hatch.userData[s > 0 ? 'R' : 'L'] = dg; }
  TOWNHALL.userData.hatch = hatch; }
const TH_STEP = V3w(TH.x, TH.stepTop, TH.z + 9.9);      // the top step, in front of the doors (between the middle columns)
const hatchOpen = (k) => { const h = TOWNHALL.userData.hatch; h.userData.R.rotation.z = -1.9 * k; h.userData.L.rotation.z = 0; };

// ====================== THE TOWN HALL BASEMENT (x 628..652, z -9..9, floor y 0, ceiling y 10) ======================
const BMX = 640, STONEW = { fab: 'brick', c: '#6e6a66', bump: 2.2 }, OLDW = { fab: 'planks', c: '#6e5c4a', bump: 2.0 }, CARD = { fab: 'concrete', c: '#b48a5a', bump: 1.2 }, CARD2 = { fab: 'concrete', c: '#a07a4e', bump: 1.2 };
{ box(24, 0.4, 18, { fab: 'concrete', c: '#5e5a56', bump: 1.6 }, BMX, -0.2, 0);
  box(24.6, 10.4, 0.6, STONEW, BMX, 5, -9.3); box(24.6, 10.4, 0.6, STONEW, BMX, 5, 9.3); box(0.6, 10.4, 18, STONEW, 627.7, 5, 0); box(0.6, 10.4, 18, STONEW, 652.3, 5, 0);
  // ceiling, open over the stairs (x 628..631.6, z -2..9)
  box(19.75, 0.4, 18, OLDW, 642.125, 10.2, 0); box(4.25, 0.4, 7, OLDW, 630.125, 10.2, -5.5);
  for (let x = 636; x < 652; x += 4) box(0.6, 0.7, 18, DARKWOOD, x, 9.65, 0);
  // the shaft above the stairs up to the hall, so nothing outside shows through the opening
  box(0.6, 5.2, 11.6, STONEW, 627.7, 12.7, 3.5); box(0.5, 5.2, 11.6, OLDW, 632.5, 12.7, 3.5); box(5.4, 5.2, 0.6, STONEW, 630.2, 12.7, 9.3); box(5.4, 5.2, 0.4, OLDW, 630.2, 12.7, -2.25); box(5.6, 0.4, 12.2, OLDW, 630.2, 15.3, 3.5);
  // the stairs down from the hall: along the west wall, rising toward +z
  for (let i = 0; i < 13; i++) box(3.2, 0.22, 0.95, OLDW, 629.9, 0.75 * (i + 1) - 0.11, -3.4 + i * 0.85);
  { const st = box(0.3, 0.5, 13.4, DARKWOOD, 631.6, 5.0, 1.7); st.rotation.x = -Math.atan2(0.75, 0.85); }
  // shelves along the back wall, full of boxes nobody opens
  const LBL = ['1976', 'DECEMBER', 'DO NOT OPEN', 'LIGHTS', '1976', 'TOWN FAIR', 'DECEMBER', 'DO NOT OPEN', '1976'];
  let li = 0; const r = rng(77);
  for (const sx of [636, 643, 650]) { for (const dx of [-3.0, 3.0]) box(0.3, 8.2, 2.2, OLDW, sx + dx, 4.1, -7.9); for (const y of [0.4, 2.9, 5.4, 7.9]) box(6.3, 0.2, 2.2, OLDW, sx, y, -7.9);
    for (const y of [0.5, 3.0, 5.5]) { let x = sx - 2.6; while (x < sx + 2.0) { const bw = 1.3 + r() * 0.6, bh = 1.0 + r() * 0.9; box(bw, bh, 1.7, r() > 0.5 ? CARD : CARD2, x + bw / 2, y + bh / 2, -7.85);
        if (r() > 0.35 && bw > 1.45) { const l = label(LBL[li++ % LBL.length], bw * 0.82, 0.42, { bg: '#efe6cf', fg: '#3a2a1a' }); l.position.set(x + bw / 2, y + bh * 0.55, -6.98); scene.add(l); } x += bw + 0.12; } } }
  // a tall thing under a dust sheet in the corner, and an old filing cabinet
  { const sheet = new THREE.Mesh(new THREE.ConeGeometry(2.2, 7.6, 9), M('#cfc8bb', { roughness: 1, flatShading: true })); sheet.position.set(648.6, 3.8, 3.6); sheet.castShadow = true; scene.add(sheet);
    box(2.0, 4.6, 1.8, M('#6b7a6e', { metalness: 0.3, roughness: 0.6 }), 650.6, 2.3, -3.2); for (const y of [1.2, 2.4, 3.6]) box(1.0, 0.16, 0.1, '#c9cbd2', 650.6 - 0.2, y, -2.25); box(0.12, 4.0, 1.4, M('#5a6a5e', { metalness: 0.3, roughness: 0.6 }), 649.55, 2.3, -3.2); }
  // dust on the floor near the walls
  for (let i = 0; i < 6; i++) box(1.2 + r() * 1.6, 0.04, 0.8 + r(), { fab: 'concrete', c: '#8a847c', bump: 0.4 }, 632 + r() * 18, 0.02, -6 + r() * 2).castShadow = false; }
// the hanging bulb, and the light coming down the stairs from the hall
const BULB = new THREE.Group(); BULB.position.set(641.5, 9.9, 0.5); scene.add(BULB); cyl(0.03, 1.6, '#1b1b22', 0, -0.8, 0, BULB, 6); cyl(0.13, 0.35, '#3a3d46', 0, -1.7, 0, BULB, 10);
const BULBM = M('#fff1c8', { emissive: '#ffd890', emissiveIntensity: 0.4 }); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), BULBM); b.position.y = -2.05; b.scale.y = 1.25; BULB.add(b); }
const CEL_L = new THREE.PointLight('#ffcf8a', 0, 26, 1.5); CEL_L.position.set(641.5, 7.6, 0.5); scene.add(CEL_L);
const STAIR_L = new THREE.PointLight('#a9bcff', 0, 16, 1.4); STAIR_L.position.set(629.8, 9.0, 6.0); scene.add(STAIR_L);
// the box Zara finds: open, its flaps folded out, a sleigh bell and half a newspaper inside
const FOUND = new THREE.Group(); FOUND.position.set(643.2, 0, -2.6); scene.add(FOUND);
{ const g = FOUND, W2 = 2.0, D2 = 1.6, H2 = 1.2, CW = { fab: 'concrete', c: '#9a7448', bump: 1.4 };
  box(W2, 0.1, D2, CW, 0, 0.05, 0, g); for (const s of [-1, 1]) { box(0.1, H2, D2, CW, s * (W2 / 2 - 0.05), H2 / 2, 0, g); box(W2, H2, 0.1, CW, 0, H2 / 2, s * (D2 / 2 - 0.05), g); }
  for (const s of [-1, 1]) { const f = box(0.08, 0.9, D2 - 0.04, CW, s * (W2 / 2 + 0.3), H2 + 0.25, 0, g); f.rotation.z = s * 0.95; const f2 = box(W2 - 0.04, 0.7, 0.08, CW, 0, H2 + 0.2, s * (D2 / 2 + 0.24), g); f2.rotation.x = -s * 0.95; }
  box(W2 - 0.2, 0.5, D2 - 0.2, { fab: 'knit', c: '#cfc6b0' }, 0, 0.36, 0, g);             // old wrapping paper and tissue, packed in
  const dust = label('1976', 1.2, 0.45, { bg: '#d9cfb6', fg: '#4a3520' }); dust.position.set(0, 0.7, D2 / 2 + 0.01); g.add(dust); }
// a sleigh bell on a short leather strap; held by the strap's top end (the group origin)
const SBELL = new THREE.Group(); scene.add(SBELL); SBELL.userData.noCollide = true;
{ const strap = rb(0.22, 0.95, 0.08, { fab: 'fleece', c: '#7a3a22' }, 0, -0.42, 0, SBELL, 0.03); const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20), GOLD); b.position.y = -1.18; b.castShadow = true; SBELL.add(b);
  const slit = box(0.62, 0.07, 0.86, '#2b1d0e', 0, -1.38, 0, SBELL); slit.castShadow = false; for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.075, 12), new THREE.MeshBasicMaterial({ color: '#2b1d0e' })); h.position.set(s * 0.31, -1.4, 0.3); h.rotation.set(-0.5, s * 0.6, 0); SBELL.add(h); }
  const lp = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 8, 16), GOLD); lp.position.y = -0.8; SBELL.add(lp); }
const SBELL_LOW = -1.6;   // the bell's bottom, below the strap's top
// half a newspaper, the headline torn away
const PAPERT = canvasTex(768, 1024, (g) => { g.clearRect(0, 0, 768, 1024); g.fillStyle = '#ede2c4'; g.beginPath(); g.moveTo(0, 1024); g.lineTo(0, 150); const r = rng(9); for (let x = 0; x <= 768; x += 24) g.lineTo(x, 118 + r() * 46 + (x > 300 && x < 520 ? 18 : 0)); g.lineTo(768, 1024); g.closePath(); g.fill();
  g.save(); g.clip(); g.fillStyle = '#1b1b22'; g.font = '900 150px Cap, serif'; g.textAlign = 'center'; g.fillText('WE ARE', 384, 176);   // only the feet of the torn headline's letters are left
  g.fillStyle = '#ede2c4'; g.fillRect(0, 210, 768, 40); g.fillStyle = '#3a3428'; g.fillRect(36, 232, 696, 5); g.font = '700 34px Cap, serif'; g.fillText('THE TOWN GAZETTE  ·  DECEMBER 25, 1976', 384, 278); g.fillRect(36, 298, 696, 4);
  g.font = '900 60px Cap, serif'; g.fillStyle = '#15151c'; ['CHILDREN SEEN', 'LEAVING THE OLD', 'BARN ON HOLLOW HILL'].forEach((l, i) => g.fillText(l, 384, 372 + i * 70));
  g.fillStyle = '#b9ad90'; g.fillRect(48, 560, 330, 230); g.fillStyle = '#6e6450'; g.beginPath(); g.moveTo(110, 760); g.lineTo(110, 660); g.lineTo(213, 600); g.lineTo(316, 660); g.lineTo(316, 760); g.closePath(); g.fill(); g.fillStyle = '#4a4232'; g.fillRect(180, 690, 66, 70);
  g.fillStyle = '#8a8068'; for (let y = 572; y < 990; y += 22) { if (y < 800) g.fillRect(400, y, 320 - (y % 3) * 20, 9); else g.fillRect(48, y, 670 - (y % 4) * 30, 9); }
  g.restore(); });
PAPERT.anisotropy = 8;
const PAPER = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), new THREE.MeshStandardMaterial({ map: PAPERT, roughness: 0.85, transparent: true, alphaTest: 0.5, side: THREE.FrontSide })); scene.add(noHit(PAPER)); PAPER.castShadow = true;
// its back: the same torn shape, plain columns of small print (never the front's text mirrored)
const PAPERB = canvasTex(768, 1024, (g) => { g.save(); g.translate(768, 0); g.scale(-1, 1); g.drawImage(PAPERT.image, 0, 0); g.restore(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#e4d8b8'; g.fillRect(0, 0, 768, 1024); g.fillStyle = '#b3a78c'; for (let y = 250; y < 990; y += 22) for (const x0 of [44, 284, 524]) g.fillRect(x0, y, 200, 7); });
{ const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), new THREE.MeshStandardMaterial({ map: PAPERB, roughness: 0.85, transparent: true, alphaTest: 0.5 })); bk.rotation.y = PI; bk.castShadow = true; PAPER.add(noHit(bk)); }
// Zara's flashlight: a beam that lights what it points at, plus a faint visible cone
const FLASH = new THREE.Group(); scene.add(FLASH); FLASH.userData.noCollide = true;
{ const bd = cyl(0.13, 0.95, M('#ffd43b', { roughness: 0.4 }), 0, 0, 0, FLASH, 14); bd.rotation.z = -PI / 2; bd.position.x = 0.48; const hd = cyl(0.2, 0.3, M('#2b2d42'), 0, 0, 0, FLASH, 14, 0.15); hd.rotation.z = -PI / 2; hd.position.x = 1.05;
  const ln = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), new THREE.MeshBasicMaterial({ color: '#fffbe0' })); ln.rotation.y = PI / 2; ln.position.x = 1.21; FLASH.add(ln); }
const FBEAM = new THREE.SpotLight('#fff4d6', 0, 40, 0.42, 0.45, 1.2); FBEAM.position.set(1.2, 0, 0); FLASH.add(FBEAM); const FBT = new THREE.Object3D(); FBT.position.set(10, 0, 0); FLASH.add(FBT); FBEAM.target = FBT;
const FCONE = new THREE.Mesh(new THREE.ConeGeometry(2.1, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4d6', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide, fog: false })); FCONE.rotation.z = PI / 2; FCONE.position.x = 1.2 + 4.5; FLASH.add(noHit(FCONE));
// dust drifting in the beam
const MOTEM = new THREE.SpriteMaterial({ map: canvasTex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, 'rgba(255,250,230,0.9)'); r.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }), transparent: true, depthWrite: false, fog: false });
const MOTES = Array.from({ length: 40 }, (_, i) => { const s = new THREE.Sprite(MOTEM); s.scale.setScalar(0.07); s.userData.r = rng(i * 7 + 1); s.userData.p = [s.userData.r(), s.userData.r(), s.userData.r()]; scene.add(s); return s; });
function motes(C, t, R = 2.6) { MOTES.forEach((s, i) => { const [a, b, c] = s.userData.p; s.visible = true; s.position.set(C.x + (a - 0.5) * R * 2 + sin(t * 0.3 + i) * 0.2, C.y + (b - 0.5) * R + sin(t * 0.25 + i * 2) * 0.25, C.z + (c - 0.5) * R * 2); }); }

// ====================== HOLLOW HILL and THE OLD BARN (hilltop plateau y 0 round x 900, z 0; the barn x 892..908, z -18..2, doors face +z) ======================
const HX = 900, BZF = 2, BARNRED = { fab: 'planks', c: '#9a3428', bump: 1.8 }, BTRIM = { fab: 'planks', c: '#efe8da', bump: 1.2 };
{ const pts = [[0, 0.01], [36, 0.01], [46, -1.6], [62, -6.5], [90, -17], [130, -30], [190, -44], [260, -52]].map(([x, y]) => new THREE.Vector2(x, y));
  const hill = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g) => { g.fillStyle = '#eef3f8'; g.fillRect(0, 0, 512, 512); const r = rng(3); for (let i = 0; i < 4000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(150,170,200,0.12)'; g.fillRect(r() * 512, r() * 512, 2, 2); } }), roughness: 0.92, side: THREE.DoubleSide }));
  hill.position.set(HX, 0, 0); hill.receiveShadow = true; scene.add(hill);
  // bare trees and a few pines on the slopes, a broken fence along the path
  const r = rng(41); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 48 + r() * 70; const x = HX + Math.cos(a) * d, z = Math.sin(a) * d; const y = d < 62 ? -1.6 - (d - 46) * 0.3 : -6.5 - (d - 62) * 0.38; if (Math.abs(a - PI / 2) < 0.35) continue;
    const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); const s = 1 + r() * 0.8; for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.ConeGeometry((3 - k * 0.6) * s, 3.6 * s, 7), M(k % 2 ? '#1f5a3e' : '#24664a', { flatShading: true })); m.position.y = (2.6 + k * 2.1) * s; g.add(m); const sn = new THREE.Mesh(new THREE.ConeGeometry((3 - k * 0.6) * s * 0.6, 1.7 * s, 7), M('#f4f8fc', { flatShading: true })); sn.position.y = (3.6 + k * 2.1) * s; g.add(sn); } cyl(0.4 * s, 2.4 * s, '#4a3020', 0, 1.2 * s, 0, g, 8); }
  for (let z = 6; z < 34; z += 3.2) { const lean = (z * 7) % 3 === 0 ? 0.25 : 0; const p = box(0.35, 2.4, 0.35, OLDW, HX - 9.5, 1.0, z); p.rotation.z = lean; if (z < 30) box(0.16, 0.25, 3.2, OLDW, HX - 9.5, 1.8, z + 1.6); }
  // far below, the town's windows (lit at night)
  const TL = new THREE.SpriteMaterial({ map: canvasTex(32, 32, (g) => { const q = g.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, 'rgba(255,220,140,1)'); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }), transparent: true, depthWrite: false, fog: false });
  const TOWNL = new THREE.Group(); scene.add(TOWNL); for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(TL); s.position.set(HX - 120 + r() * 240, -46 + r() * 5, 190 + r() * 80); s.scale.setScalar(1.6 + r() * 1.4); TOWNL.add(s); } scene.userData.TOWNL = TOWNL; }
const BARN = new THREE.Group(); BARN.position.set(HX, 0, -8); scene.add(BARN);   // local: x -8..8, z -10..10, front at z = +10
{ const g = BARN, T = 0.5, H = 9, fz = 10;
  box(16.4, 0.3, 20.4, { fab: 'concrete', c: '#8a8f99', bump: 1.2 }, 0, 0.1, 0, g); box(15.2, 0.12, 19.2, { fab: 'planks', c: '#8a6a44', bump: 1.6 }, 0, 0.31, 0, g);   // stone footing, plank floor
  box(T, H, 20, BARNRED, -8 + T / 2, H / 2, 0, g); box(T, H, 20, BARNRED, 8 - T / 2, H / 2, 0, g); box(16, H, T, BARNRED, 0, H / 2, -fz + T / 2, g);
  box(4.5, H, T, BARNRED, -5.75, H / 2, fz - T / 2, g); box(4.5, H, T, BARNRED, 5.75, H / 2, fz - T / 2, g); box(7, H - 7.6, T, BARNRED, 0, 7.6 + (H - 7.6) / 2, fz - T / 2, g);
  for (const x of [-7.9, 7.9]) for (const z of [fz + 0.05, -fz - 0.05]) box(0.4, H, 0.4, BTRIM, x, H / 2, z, g);
  box(7.8, 0.4, 0.5, BTRIM, 0, 7.8, fz + 0.05, g); for (const s of [-1, 1]) box(0.4, 7.8, 0.5, BTRIM, s * 3.7, 3.9, fz + 0.05, g);
  const half = 9, rh = 6, sl = Math.hypot(half, rh), ang = Math.atan2(rh, half), roofM = { fab: 'roof', c: '#4a4f5a', bump: 2.2 };
  for (const s of [-1, 1]) { const rr = box(sl + 0.3, 0.5, 21.4, roofM, s * half / 2, H + rh / 2, 0, g); rr.rotation.z = -s * ang; const sn = box(sl + 0.1, 0.42, 21.6, SNOWM, s * half / 2 + s * Math.sin(ang) * 0.45, H + rh / 2 + Math.cos(ang) * 0.45, 0, g); sn.rotation.z = -s * ang; }
  for (const zz of [fz - T, -fz]) { const sh = new THREE.Shape(); sh.moveTo(-8, 0); sh.lineTo(8, 0); sh.lineTo(0, rh * 8 / half); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }), fabricMat(BARNRED, 4, 2)); m.position.set(0, H, zz); m.castShadow = m.receiveShadow = true; g.add(m); }
  box(2.6, 2.4, 0.3, BTRIM, 0, H + 1.8, fz + 0.1, g); box(2.0, 1.8, 0.2, '#3a2418', 0, H + 1.8, fz + 0.2, g);   // hayloft door
  // inside: hay bales, a loft ladder, the tie beam over the cage with the name carved in it
  for (const [x, z, ry] of [[-5.6, -7.6, 0], [-5.6, -5.0, 0.1], [-5.4, -6.3, 0.05], [5.5, 6.0, -0.1]]) rb(2.4, 1.3, 1.6, { fab: 'knit', c: '#d9b45a' }, x, 0.37 + 0.65 + (x === -5.4 ? 1.3 : 0), z, g, 0.2, 0, ry);
  { const lw = { fab: 'planks', c: '#7a5a3a', bump: 1 }; for (const s of [-1, 1]) box(0.22, 9, 0.22, lw, 6.6 + s * 0.75, 4.6, -8.6, g); for (let y = 1; y < 9; y += 1) box(1.5, 0.14, 0.14, lw, 6.6, y, -8.6, g); }
  box(16, 0.8, 0.8, { fab: 'planks', c: '#7a5a3a', bump: 1.8 }, 0, 8.6, -1, g);   // tie beam, above the cage
  const ct = canvasTex(1024, 192, (q) => { q.fillStyle = '#7a5a3a'; q.fillRect(0, 0, 1024, 192); const r = rng(8); for (let i = 0; i < 60; i++) { q.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; q.fillRect(0, r() * 192, 1024, 2 + r() * 3); }
    q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '900 132px Cap, sans-serif'; q.save(); q.translate(512, 100); q.rotate(-0.03); q.fillStyle = 'rgba(255,230,190,0.35)'; q.fillText('JUNE, AGE 9', 3, 4); q.fillStyle = '#2a1a0c'; q.fillText('JUNE, AGE 9', 0, 0); q.restore(); });
  const carve = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.75), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.85 })); carve.position.set(0, 8.6, -1 + 0.44); g.add(carve);
  for (const x of [-4, 4]) box(0.6, 8.3, 0.6, { fab: 'planks', c: '#6e5034', bump: 1.8 }, x, 4.3, -1, g); }
// the barn doors (hinged at the opening's edges, swinging outward) and the cut chain
const BDL = new THREE.Group(), BDR = new THREE.Group(); BDL.position.set(HX - 3.5, 0.36, -8 + 10.2); BDR.position.set(HX + 3.5, 0.36, -8 + 10.2); scene.add(BDL, BDR);
for (const [d, s] of [[BDL, 1], [BDR, -1]]) { box(3.48, 7.3, 0.3, BARNRED, s * 1.74, 3.65, 0, d); for (const y of [0.3, 7.0]) box(3.48, 0.3, 0.36, BTRIM, s * 1.74, y, 0.02, d); for (const x of [0.15, 3.33]) box(0.3, 7.3, 0.36, BTRIM, s * x, 3.65, 0.02, d);
  const xb = box(0.3, Math.hypot(3.18, 6.4), 0.34, BTRIM, s * 1.74, 3.65, 0.02, d); xb.rotation.z = s * Math.atan2(3.18, 6.4); const xb2 = box(0.3, Math.hypot(3.18, 6.4), 0.34, BTRIM, s * 1.74, 3.65, 0.03, d); xb2.rotation.z = -s * Math.atan2(3.18, 6.4);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 18), IRON); ring.position.set(s * 3.0, 3.55, 0.32); d.add(ring); box(0.24, 0.24, 0.14, IRON, s * 3.0, 3.85, 0.24, d); }
const barnDoors = (k) => { BDL.rotation.y = -1.85 * k; BDR.rotation.y = 1.85 * k; };
const LINKG = new THREE.TorusGeometry(0.15, 0.045, 6, 14), CHAIN = new THREE.Group(); scene.add(noHit(CHAIN));
const chainLinks = Array.from({ length: 34 }, () => { const m = new THREE.Mesh(LINKG, IRON); m.scale.set(1, 1.5, 1); m.castShadow = true; CHAIN.add(m); return m; });
const LOCK = new THREE.Group(); scene.add(noHit(LOCK)); { box(0.5, 0.55, 0.22, M('#8a8f9e', { metalness: 0.7, roughness: 0.35 }), 0, 0, 0, LOCK); const sh = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 16, PI), M('#b9bcc6', { metalness: 0.8, roughness: 0.3 })); sh.position.y = 0.27; LOCK.add(sh); box(0.07, 0.14, 0.03, '#1b1b22', 0, -0.05, 0.12, LOCK); }
// links along a curve; whole: between the two door rings with the lock in the middle; cut: two ends hanging, the lock and a bit of chain in the snow
function chainShow(mode) { CHAIN.visible = true; LOCK.visible = true; chainLinks.forEach(m => { m.visible = false; }); const A = V3w(HX - 0.5, 3.55, 2.55), B = V3w(HX + 0.5, 3.55, 2.55); let n = 0;
  const lay = (pts) => { for (let i = 0; i < pts.length - 1 && n < chainLinks.length; i++) { const m = chainLinks[n++]; m.visible = true; m.position.copy(pts[i]).lerp(pts[i + 1], 0.5); m.lookAt(pts[i + 1]); m.rotateX(PI / 2); m.rotateY(i % 2 ? PI / 2 : 0); } };
  const curve = (a, b, sag, k) => Array.from({ length: k + 1 }, (_, i) => { const u = i / k; return a.clone().lerp(b, u).add(V3w(0, -sag * 4 * u * (1 - u), 0.04 * sin(u * 9))); });
  if (mode === 'whole') { lay(curve(A.clone().add(V3w(-0.3, 0, 0)), V3w(HX, 2.25, 2.66), 0.25, 9)); lay(curve(V3w(HX, 2.25, 2.66), B.clone().add(V3w(0.3, 0, 0)), 0.25, 9)); LOCK.position.set(HX, 2.0, 2.7); LOCK.rotation.set(0, 0, 0.1); }
  else { lay(curve(A.clone().add(V3w(-0.3, 0, 0)), V3w(HX - 0.15, 1.3, 2.62), 0.05, 9)); lay(curve(B.clone().add(V3w(0.3, 0, 0)), V3w(HX + 0.75, 2.1, 2.62), 0.03, 6)); lay(curve(V3w(HX + 0.4, 0.44, 3.6), V3w(HX + 1.9, 0.44, 4.1), -0.0, 6)); LOCK.position.set(HX + 0.1, 0.52, 3.4); LOCK.rotation.set(-PI / 2 + 0.2, 0, 0.6); } }
const DOORGLOW = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 7.0), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.9, fog: false })); DOORGLOW.position.set(HX, 3.9, 2.45); scene.add(noHit(DOORGLOW));
const BARN_L = new THREE.PointLight('#ffd9a0', 0, 30, 1.4); BARN_L.position.set(HX, 6.5, -4); scene.add(BARN_L);
const BSHAFTM = new THREE.MeshBasicMaterial({ color: '#f4f8ff', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, fog: false });
const BSHAFT = new THREE.Mesh(new THREE.BoxGeometry(7, 7.5, 14), BSHAFTM); BSHAFT.position.set(HX, 3.75, -1.8); BSHAFT.rotation.x = 0.12; scene.add(noHit(BSHAFT));
// a lantern hanging from the beam (lit at the very end)
const LANT = new THREE.Group(); LANT.position.set(HX + 2.4, 8.2, -9); scene.add(LANT); cyl(0.03, 1.0, '#1b1b22', 0, -0.5, 0, LANT, 6); box(0.6, 0.12, 0.6, IRON, 0, -1.05, 0, LANT); box(0.6, 0.12, 0.6, IRON, 0, -1.95, 0, LANT);
const LANTM = M('#ffe6a8', { emissive: '#ffc86a', emissiveIntensity: 0 }); { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.75, 12), LANTM); g.position.y = -1.5; LANT.add(g); }
// the cage: fence posts in a square round x 900, z -9, its door (front, x 899..901) hanging open, old Christmas lights wound round it
const CAGE = new THREE.Group(); CAGE.position.set(HX, 0.37, -9); scene.add(CAGE); const CG = 3.2, POSTW = { fab: 'planks', c: '#8c7356', bump: 1.6 };
{ const r = rng(19), posts = []; for (let i = 0; i < 8; i++) { const u = -CG + i * (2 * CG / 7); posts.push([u, -CG], [u, CG]); if (i > 0 && i < 7) posts.push([-CG, u], [CG, u]); }
  for (const [x, z] of posts) { if (z === CG && Math.abs(x) < 1.0) continue; const h = 6.8 + r() * 0.6; const p = box(0.3, h, 0.3, POSTW, x, h / 2, z, CAGE); p.rotation.set((r() - 0.5) * 0.04, r() * 0.4, (r() - 0.5) * 0.04); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), fabricMat(POSTW, 1, 1)); tip.position.set(x, h + 0.25, z); tip.rotation.y = PI / 4; tip.castShadow = true; CAGE.add(tip); }
  for (const y of [0.8, 3.6, 6.4]) { box(2 * CG + 0.5, 0.24, 0.24, POSTW, 0, y, -CG - 0.27, CAGE); box(0.24, 0.24, 2 * CG + 0.5, POSTW, -CG - 0.27, y, 0, CAGE); box(0.24, 0.24, 2 * CG + 0.5, POSTW, CG + 0.27, y, 0, CAGE); for (const s of [-1, 1]) box(CG - 1.15, 0.24, 0.24, POSTW, s * (CG + 1.15) / 2, y, CG + 0.27, CAGE); }
  // the lights: a dark wire looping along the outside of the rails, dull old bulbs every so often
  const BC = ['#b8423a', '#3f8a52', '#3a6ab8', '#c9a23a', '#c06a2a'].map(c => M(c, { roughness: 0.35, emissive: c, emissiveIntensity: 0 })); CAGE.userData.bulbs = BC; let bi = 0;
  const wireM = M('#1f3a22', { roughness: 0.6 });
  for (const [y0, dy] of [[5.6, 0.35], [4.4, 0.3], [2.4, 0.4], [1.5, 0.3]]) { const ring = [[-CG - 0.42, -CG - 0.42], [CG + 0.42, -CG - 0.42], [CG + 0.42, CG + 0.42], [1.0, CG + 0.42], [-1.0, CG + 0.42], [-CG - 0.42, CG + 0.42], [-CG - 0.42, -CG - 0.42]];
    for (let k = 0; k < ring.length - 1; k++) { if (k === 3) continue; const [ax, az] = ring[k], [bx, bz] = ring[k + 1], L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 0.55);
      for (let j = 0; j < n; j++) { const u0 = j / n, u1 = (j + 1) / n, y = (u) => y0 - dy * sin(u * PI * Math.round(L / 2.3) * 1.0) ** 2; const p0 = V3w(ax + (bx - ax) * u0, y(u0), az + (bz - az) * u0), p1 = V3w(ax + (bx - ax) * u1, y(u1), az + (bz - az) * u1);
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, p0.distanceTo(p1), 5), wireM); w.position.copy(p0).lerp(p1, 0.5); w.lookAt(p1); w.rotateX(PI / 2); CAGE.add(w);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), BC[bi++ % BC.length]); b.scale.y = 1.7; b.position.copy(p0).add(V3w(0, -0.12, 0)); CAGE.add(b); } } } }
const CDOOR = new THREE.Group(); CDOOR.position.set(-1.0, 0, CG); CAGE.add(CDOOR); for (const x of [0.15, 1.0, 1.85]) box(0.28, 6.9, 0.28, POSTW, x, 3.45, 0, CDOOR); for (const y of [0.8, 3.6, 6.4]) box(2.0, 0.22, 0.22, POSTW, 1.0, y, 0.22, CDOOR); CDOOR.rotation.y = -1.25;   // hangs open
noHit(CAGE);


// ---------- the town's Christmas tree: felled in 1976 (flashback), standing again at the very end ----------
const XTREE = new THREE.Group(); scene.add(XTREE); const XBULB = [];
{ cyl(0.55, 1.6, '#5a3a22', 0, 0.8, 0, XTREE, 10); const r = rng(23), OC = ['#c81e2a', '#e8b830', '#2a74f0', '#ffffff', '#c81e2a'];
  for (let k = 0; k < 5; k++) { const R = 4.0 - k * 0.72, y = 2.6 + k * 2.1; const m = new THREE.Mesh(new THREE.ConeGeometry(R, 3.4, 9), M(k % 2 ? '#1f6b45' : '#236f4c', { flatShading: true })); m.position.y = y; m.castShadow = true; XTREE.add(m);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + k, rr = R * 0.78; const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), M(OC[(i + k) % 5], { metalness: 0.4, roughness: 0.3, emissive: OC[(i + k) % 5], emissiveIntensity: 0 })); b.position.set(Math.cos(a) * rr, y - 0.9 + (i % 3) * 0.25, Math.sin(a) * rr); XTREE.add(b); XBULB.push(b.material); } }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), M('#ffd43b', { emissive: '#ffcf40', emissiveIntensity: 0.4, metalness: 0.3 })); st.position.y = 12.7; st.scale.z = 0.4; XTREE.add(st); XBULB.push(st.material); }
noHit(XTREE);
function xtree(mode) { XTREE.visible = true; if (mode === 'felled') { XTREE.position.set(TH.x - 7.5, 3.6, TH.z + 17.2); XTREE.rotation.set(0, 0.08, -PI / 2 + 0.06); XBULB.forEach(m => { m.emissiveIntensity = 0; }); }
  else { XTREE.position.set(TH.x, 0.12, TH.z + 16); XTREE.rotation.set(0, 0, 0); XBULB.forEach(m => { m.emissiveIntensity = 1.2; }); } }
const XLM = ['#ff4d5a', '#ffd43b', '#4dd47a', '#5ab0ff'].map(c => M(c, { emissive: c, emissiveIntensity: 1.6 })), XLIGHTS = new THREE.Group(); scene.add(noHit(XLIGHTS));
for (const H of [H_7, H_9, H_11, H_13, H_17, H_10, H_12, H_MILO, H_16, H_18]) { const g = new THREE.Group(); H.g.add(g); XLIGHTS.userData.list = (XLIGHTS.userData.list || []).concat(g); let i = 0;
  for (let x = -4.4; x <= 4.41; x += 0.55) { const y = 7.15 - 0.3 * sin(((x + 4.4) / 2.2) * PI) ** 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), XLM[i++ % 4]); b.scale.y = 1.5; b.position.set(x, y, 9.95); g.add(b); } noHit(g); }
const xlights = (on) => XLIGHTS.userData.list.forEach(g => { g.visible = on; });

// ====================== small props ======================
// the present on the town hall steps: red paper, a gold ribbon and bow, a tag on a string; its lid comes off
const PRES = new THREE.Group(); scene.add(PRES); const PRESLID = new THREE.Group(); PRES.add(PRESLID);
{ const RED = M('#c81e2a', { roughness: 0.45 }), RIB = M('#e8b830', { metalness: 0.35, roughness: 0.35 }); const S = 1.3, Hh = 0.95, LH = 0.28;
  box(S, Hh, S, RED, 0, Hh / 2, 0, PRES); for (const r of [0, PI / 2]) box(0.2, Hh + 0.02, S + 0.03, RIB, 0, Hh / 2, 0, PRES, r);
  PRESLID.position.y = Hh; box(S + 0.1, LH, S + 0.1, RED, 0, LH / 2 - 0.08, 0, PRESLID); for (const r of [0, PI / 2]) box(0.21, LH + 0.02, S + 0.13, RIB, 0, LH / 2 - 0.08, 0, PRESLID, r);
  for (const s of [-1, 1]) { const lo = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 18), RIB); lo.position.set(s * 0.2, LH + 0.08, 0); lo.rotation.set(0, PI / 2, s * 0.5); lo.scale.set(1, 0.9, 1.4); PRESLID.add(lo); }
  const tt = canvasTex(512, 320, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#c81e2a'; g.lineWidth = 10; g.strokeRect(10, 10, 492, 300); g.fillStyle = '#1b1b22'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 64px Cap, sans-serif'; g.fillText('To June,', 256, 82); g.font = '900 44px Cap, sans-serif'; g.fillText('who built a', 256, 160); g.fillText('very good trap.', 256, 222); g.beginPath(); g.fillStyle = '#c9c2b2'; g.arc(36, 160, 10, 0, 7); g.fill(); });
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.7, side: THREE.DoubleSide })); tag.position.set(0.12, 0.5, S / 2 + 0.06); tag.rotation.set(0, 0, -0.18); PRES.add(tag); PRES.userData.tag = tag;
  cyl(0.008, 0.36, '#e8b830', 0.0, Hh - 0.12, S / 2 + 0.05, PRES, 4).rotation.z = 0.6; }
noHit(PRES);
// the tiny wooden cage inside, its little door wide open
const TCAGE = new THREE.Group(); scene.add(TCAGE);
{ const TW = { fab: 'planks', c: '#c8a070', bump: 0.6 }; const c = 0.28; box(0.74, 0.06, 0.74, TW, 0, 0.03, 0, TCAGE); box(0.74, 0.06, 0.74, TW, 0, 0.78, 0, TCAGE);
  for (let i = 0; i < 5; i++) { const u = -c + i * (2 * c / 4); for (const [x, z] of [[u, -c], [-c, u], [c, u]]) box(0.045, 0.72, 0.045, TW, x, 0.42, z, TCAGE); if (i === 0 || i === 4) box(0.045, 0.72, 0.045, TW, u, 0.42, c, TCAGE); }
  const dr = new THREE.Group(); dr.position.set(-c, 0, c); TCAGE.add(dr); for (let i = 0; i < 4; i++) box(0.04, 0.68, 0.04, TW, 0.07 + i * 0.14, 0.42, 0, dr); box(0.5, 0.04, 0.04, TW, 0.27, 0.2, 0, dr); box(0.5, 0.04, 0.04, TW, 0.27, 0.64, 0, dr); dr.rotation.y = -1.5;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M('#d9a441', { metalness: 0.6 })); knob.position.set(0, 0.86, 0); TCAGE.add(knob); }
noHit(TCAGE);
// a school bag for the walk to school
function bagOn(c, col) { const g = new THREE.Group(); c.body.add(g); g.add(at(rbox(1.5, 1.7, 0.6, { fab: 'fleece', c: col }, 0.15), 0, 1.15, -0.86), at(rbox(1.2, 0.6, 0.2, { fab: 'fleece', c: '#2b2d42' }, 0.08), 0, 0.6, -1.2)); g.visible = false; return g; }
const BAGS = [bagOn(milo, '#2a74f0'), bagOn(zara, '#ff6f91'), bagOn(k1, '#2f9d55'), bagOn(k2, '#ffd43b'), bagOn(dash, '#7443e0')];
const bags = (on) => BAGS.forEach(b => { b.visible = on; });
const DYNP = [BDL, BDR, TOWNHALL.userData.hatch, inDoor];
[mail, gran, milo, zara, dash, mom, mochi, t1, t2, k1, k2].forEach(registerColliders);
function oreset() { curtains(0); KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); NFILL.intensity = 0; bags(false);
  for (const o of [SBELL, PAPER, FLASH, PRES, TCAGE, CHAIN, LOCK, DOORGLOW, BSHAFT, ...MOTES]) o.visible = false; PRESLID.position.set(0, 0.95, 0); PRESLID.rotation.set(0, 0, 0);
  CEL_L.intensity = 0; STAIR_L.intensity = 0; FBEAM.intensity = 0; BULBM.emissiveIntensity = 0.4; BARN_L.intensity = 0; LANTM.emissiveIntensity = 0; barnDoors(0); hatchOpen(0); scene.userData.TOWNL.visible = false; FLAKES.visible = false; XTREE.visible = false; xlights(false); CDOOR.rotation.y = -1.25; CAGE.userData.bulbs.forEach(m => { m.emissiveIntensity = 0; }); }
