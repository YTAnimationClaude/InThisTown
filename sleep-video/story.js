// ====================== NOBODY SLEEPS INDOORS: props ======================
const TAU2 = PI * 2, PORCH = 1.2, SQ = { x: 20, z: 36, r: 16, y: 0.2 };
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
function clearTufts(test) { const m = new THREE.Matrix4(), q = new THREE.Vector3(); for (let i = 0; i < tufts.count; i++) { tufts.getMatrixAt(i, m); q.setFromMatrixPosition(m); if (test(q.x, q.z)) { m.makeScale(0, 0, 0); tufts.setMatrixAt(i, m); } } tufts.instanceMatrix.needsUpdate = true; }
const pol = (a, r) => [SQ.x + Math.cos(a) * r, SQ.z + Math.sin(a) * r];

// ---------- the town square: flagstones, lantern posts, a ring of beds ----------
{ const p = cyl(SQ.r, 0.2, fabricMat({ fab: 'brick', c: '#d9c7a6', bump: 1.2 }, 8, 8), SQ.x, 0.1, SQ.z, scene, 48); p.castShadow = false; const rim = new THREE.Mesh(new THREE.TorusGeometry(SQ.r, 0.3, 8, 48), fabricMat({ fab: 'concrete', c: '#b9bcc6' }, 20, 1)); rim.rotation.x = PI / 2; rim.position.set(SQ.x, -0.2, SQ.z); scene.add(rim); }
box(9, 0.2, 21, TX.walk, SQ.x, 0.1, 15.5).castShadow = false;                                                    // path from the street
clearTufts((x, z) => Math.hypot(x - SQ.x, z - SQ.z) < SQ.r + 1.5 || (Math.abs(x - SQ.x) < 5.5 && z > 10 && z < 27));
const LANT = M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 0.4 });
for (const a of [1.22, 1.92, 3.93, 5.5]) { const [x, z] = pol(a, SQ.r - 0.9); cyl(0.14, 4.6, '#2b2d42', x, 2.5, z, scene, 8); cyl(0.4, 0.3, '#2b2d42', x, 0.35, z, scene, 10); rb(0.8, 0.9, 0.8, LANT, x, 5.1, z, scene, 0.2); rb(1.0, 0.16, 1.0, '#2b2d42', x, 5.6, z, scene, 0.05); }
const sqLight = new THREE.PointLight('#ffc27a', 0, 70, 1.5); sqLight.position.set(SQ.x, 9, SQ.z); scene.add(sqLight);
{ const s = sign('TOWN SQUARE', 4.2, 1.2, { fg: '#3a2f25' }); s.position.set(SQ.x + 7.4, 3, 12.2); scene.add(s); box(0.25, 2.6, 0.25, WOOD, SQ.x + 7.4, 1.3, 12.1); }
{ const r = rng(55); for (let i = 0; i < 46; i++) pine(-60 + i * 3.8 + r() * 2, 76 + r() * 18, 1.1 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
// a bed: a mattress from the feet to the shoulders, a low wide pillow under the head (hair and hoods need the room), a quilt that stops short of the shoes. Local +z points at the pillow.
const QUILT = [['#e03131', '#ff8a8a'], ['#2a74f0', '#8fb8ff'], ['#2f9d55', '#9be0ad'], ['#b06ad9', '#dcc0f2'], ['#ff8a1f', '#ffd0a0'], ['#19c2b4', '#a8eee6'], ['#d9a441', '#f3dea6'], ['#ff6f91', '#ffc2d0']];
const BEDY = 1.2;                                                                                                   // height of a sleeper's spine above the flagstones
function mkBed(i, x, z, yaw, quilt = true) { const g = new THREE.Group(); g.position.set(x, SQ.y, z); g.rotation.y = yaw; scene.add(g); const [c, c2] = QUILT[i % QUILT.length];
  rb(4.3, 0.62, 4.2, { fab: 'fleece', c: '#e9e3d3' }, 0, 0.31, -0.95, g, 0.1); rb(3.1, 0.28, 2.5, '#ffffff', 0, 0.14, 2.6, g, 0.12);
  if (quilt) g.userData.q = rb(4.5, 0.26, 2.85, { fab: 'stripes', c, c2, n: 5 }, 0, BEDY + 0.58 + 0.13, -0.52, g, 0.1); return g; }
const RING = ['milo', 'zara', 'dash', 'gran', 'mom', 'mail', 't1', 't2', 'k1', 'k2', 'painter'], RC = 11.6;                    // twelve places round the square; the one facing the street stays empty, that is the way in
const SPOT = {}; RING.forEach((n, i) => { const a = -PI / 2 + (i + 1) * TAU2 / 12, [x, z] = pol(a, RC), yaw = Math.atan2(Math.cos(a), Math.sin(a)); SPOT[n] = { x, z, a, yaw, bed: mkBed(i, x, z, yaw) }; });
SPOT.mochi = { x: SQ.x, z: SQ.z, a: PI / 2, yaw: 0, bed: mkBed(5, SQ.x, SQ.z, 0, false) };
// lay a character in their bed (asleep on their back, head on the pillow)
const HIDE = { zara: zara.neck.children.filter(o => o.isMesh && o.position.z < -0.6 && Math.abs(o.position.y) < 0.2), dash: [...dash.body.children.filter(o => o.isMesh && o.position.z < -0.7), ...dash.neck.children.filter(o => o.isMesh && o.position.z < -0.9)], mail: mail.body.children.filter(o => o.isMesh && o.position.z < -0.6), t1: t1.neck.children.filter(o => o.isMesh && o.geometry.type !== 'PlaneGeometry' && o.position.y >= 1.55), mom: mom.neck.children.filter(o => o.isMesh && o.position.z < -0.9) };
function Bed(c, f) { const s = SPOT[c.o.name]; Fl(c, s.x, SQ.y + BEDY, s.z, -PI / 2, s.yaw + PI, 0); (HIDE[c.o.name] || []).forEach(o => o.visible = false); if (c.body.userData.tail) c.body.userData.tail.visible = false; if (c === zara) ZSKIRT.scale.z = 0.78; if (f !== null) setFace(c, f || SLEEPF[c.o.name] || 'blink'); return c; }
const SLEEPF = { milo: 'sleep', zara: 'sleep', dash: 'coolsleep', mochi: 'sleep', gran: 'grannysleep', mail: 'stachesleep' };
const zzM = new THREE.SpriteMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.font = '900 56px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('z', 32, 50); }), transparent: true, depthWrite: false, fog: false });
const ZZ = Array.from({ length: 4 }, () => { const s = new THREE.Sprite(zzM); scene.add(s); return s; });
function snore(p, t) { ZZ.forEach((s, i) => { const k = (t * 0.45 + i / 4) % 1; s.visible = true; s.position.set(p.x + 0.9 + k * 1.3 + sin(k * 7 + i) * 0.2, p.y + 0.6 + k * 2.6, p.z); s.scale.setScalar(0.45 + k * 0.7); }); }
// pillows to carry
const PIL = {}; for (const c of [milo, mochi, zara, dash, gran, mom, mail, t1]) { const p = at(rbox(1.9, 0.75, 1.0, '#ffffff', 0.25), 0, 1.25, 1.08); p.visible = false; c.body.add(p); PIL[c.o.name] = p; }
ALL.forEach(registerColliders);

// ---------- houses that can get up and go ----------
const HS = [{ g: H_MILO.g, k: 'milo', w: 17, a: -PI / 3 }, { g: H_C.g, k: 'c', w: 17, a: -0.09 }, { g: SIGNSHOP, k: 'sign', w: 16, a: 0.7 }, { g: SCHOOLG, k: 'school', w: 30, a: PI / 2, r: 33 }, { g: BAKERY, k: 'bakery', w: 18, a: 2.44 }, { g: H_B.g, k: 'b', w: 17, a: 3.23 }, { g: H_PELL.g, k: 'pell', w: 17, a: 3.93 }];
const HOUSE = {}; for (const h of HS) { h.home = h.g.position.clone(); const [x, z] = pol(h.a, h.r || 28); h.ring = new THREE.Vector3(x, 0, z); h.ringYaw = Math.atan2(SQ.x - x, SQ.z - z); HOUSE[h.k] = h;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(h.w + 1, 13), new THREE.MeshStandardMaterial({ color: '#6fb85a', roughness: 1 })); p.rotation.x = -PI / 2; p.position.set(h.home.x, 0.02, h.home.z); p.receiveShadow = true; scene.add(p); h.patch = p;
  clearTufts((tx, tz) => Math.abs(tx - h.home.x) < h.w / 2 + 1.5 && tz < h.home.z + 12 && tz > h.home.z - 8); }
// where(k, 0) = at home, where(k, 1) = standing in the ring around the square
function where(k, u, o = {}) { const h = HOUSE[k]; h.g.position.lerpVectors(h.home, h.ring, u); h.g.position.y = o.y || 0; h.g.rotation.set(o.lean || 0, u > 0.5 ? h.ringYaw + (o.yaw || 0) : (o.yaw || 0), o.roll || 0); h.g.rotation.order = 'YXZ'; }
// what stays behind at number seven: a doormat on the grass, the mailbox
const MAT0 = rb(3.2, 0.08, 2, { fab: 'knit', c: '#8a6f4d' }, -24, 0.05, -18.4, scene, 0.03); MAT0.castShadow = false;
const MBOX = new THREE.Group(); scene.add(MBOX); box(0.35, 2.6, 0.35, WOOD, 0, 1.3, 0, MBOX); rb(1.2, 1.1, 2.0, M('#ff8a1f', { roughness: 0.4 }), 0, 3.0, 0, MBOX, 0.3); box(0.12, 0.8, 0.4, '#ff3b3b', 0.66, 3.4, 0.4, MBOX);
const CHALK = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.86), new THREE.MeshBasicMaterial({ map: canvasTex(256, 148, (g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, 26); g.lineTo(186, 122); g.moveTo(186, 26); g.lineTo(70, 122); g.stroke(); }), transparent: true })); CHALK.rotation.x = -PI / 2; CHALK.position.set(0, 0.905, 6 + 4.3); H_MILO.g.add(CHALK);
const PLIGHT = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), M('#fff3b0', { emissive: '#ffe08a', emissiveIntensity: 0.3 })); PLIGHT.position.set(2.6, 6.4, 6.34); H_MILO.g.add(PLIGHT);
const GLOWM = new THREE.SpriteMaterial({ map: CLOUDM.map, color: '#ffe08a', transparent: true, depthWrite: false, fog: false, opacity: 0 }); const GLOW = new THREE.Sprite(GLOWM); GLOW.position.set(2.6, 6.4, 6.6); GLOW.scale.setScalar(5); H_MILO.g.add(GLOW);
const blink = (k) => { PLIGHT.material.emissiveIntensity = 0.3 + 3.2 * k; GLOWM.opacity = 0.85 * k; };
// big square footprints, pressed into whatever they crossed
const PRINTS = []; { const PM = new THREE.MeshBasicMaterial({ map: canvasTex(220, 280, (g) => { g.fillStyle = '#dff3e3'; g.beginPath(); g.roundRect(8, 8, 204, 72, 22); g.fill(); g.beginPath(); g.roundRect(8, 102, 204, 170, 26); g.fill(); }), transparent: true, opacity: 0.42, depthWrite: false, fog: false });
  for (const [x0, lane] of [[-24, 0], [-50, 1], [-74, 2]]) [[-14.6, 0.03], [-8.6, 0.32], [-3, 0.14], [3, 0.14], [8.6, 0.32], [14.6, 0.03], [20.6, 0.03]].forEach(([z, y], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.6), PM); m.rotation.x = -PI / 2; m.position.set(x0 + 3 + i * (lane ? 2.2 : 1.5) + (i % 2 ? 2.6 : -2.6), y, z); m.rotation.z = (i % 2 ? 0.1 : -0.1) - 0.2; m.renderOrder = 2; scene.add(m); PRINTS.push(m); }); }
clearTufts((x, z) => z > 11 && z < 24 && x > -80 && x < -4);
// the sign shop's other sign, the school flag, the bakery's hum
const SHH = sign('SHHH', 2.3, 1.5, { fg: '#1f3f8f' }); SHH.position.set(5, 5.1, 6.45); SIGNSHOP.add(SHH);
const FLAG = new THREE.Group(); FLAG.position.set(11, 15, 5.2); SCHOOLG.add(FLAG); cyl(0.12, 5.4, '#d7dbe6', 0, 2.7, 0, FLAG, 8); const FLAGC = at(rbox(3.0, 1.8, 0.08, { fab: 'stripes', c: '#ffffff', c2: '#e03131', n: 3 }, 0.03), 1.6, 4.3, 0); FLAG.add(FLAGC); const FLAGR = at(rbox(0.5, 1.8, 0.5, { fab: 'stripes', c: '#ffffff', c2: '#e03131', n: 3 }, 0.2), 0.25, 4.3, 0); FLAG.add(FLAGR);
const noteM = new THREE.SpriteMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(22, 48, 13, 10, -0.4, 0, 7); g.fill(); g.fillRect(31, 10, 6, 40); g.beginPath(); g.moveTo(31, 10); g.lineTo(56, 18); g.lineTo(56, 30); g.lineTo(31, 22); g.fill(); }), transparent: true, depthWrite: false, fog: false, color: '#ffd9ec' });
const NOTES = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(noteM); scene.add(s); return s; });
function hum(t) { BAKERY.updateMatrixWorld(true); const p = BAKERY.localToWorld(new THREE.Vector3(0, 12.4, 6.4)); NOTES.forEach((s, i) => { const k = (t * 0.4 + i / 5) % 1; s.visible = true; s.position.set(p.x + sin(i * 2.3 + k * 4) * 2.4, p.y + k * 4, p.z); s.scale.setScalar(1.3 + k * 0.6); s.material.rotation = sin(k * 6 + i) * 0.3; }); }
H_MILO.g.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.4, 6.5, 0.04), new THREE.MeshBasicMaterial({ color: '#17110c' })), 0, 4.5, 6.03));                    // dark hallway behind the front door
const FILL = new THREE.PointLight('#ffd9a8', 0, 26, 1.4); scene.add(FILL); const fill = (x, y, z, i = 28) => { FILL.position.set(x, y, z); FILL.intensity = i; };
const ZSKIRT = zara.body.children.find(o => o.isMesh && Math.abs(o.position.y - 0.06) < 0.01);   // pleated skirt: lies flatter when she is in bed
const DYNP = [MBOX, MAT0, SPOT.milo.bed.userData.q, ...HS.map(h => h.g)];
function storyReset() { for (const h of HS) { where(h.k, 0); h.patch.visible = false; } MAT0.visible = false; MBOX.visible = true; MBOX.position.set(-19.6, 0, -10.9); MBOX.rotation.set(0, 0, 0); H_MILO.mat.rotation.y = 0; H_MILO.mat.position.x = 0; PRINTS.forEach(p => p.visible = false); SHH.visible = false; SIGNSHOP.userData.ds.visible = true; FLAGC.visible = true; FLAGR.visible = false;
  for (const k in HIDE) HIDE[k].forEach(o => o.visible = true); ZZ.forEach(s => s.visible = false); NOTES.forEach(s => s.visible = false); for (const k in PIL) PIL[k].visible = false;  blink(0); FILL.intensity = 0; CHALK.visible = false; { const q = SPOT.milo.bed.userData.q; q.scale.z = 1; q.position.z = -0.52; } ZSKIRT.scale.z = 1; H_MILO.door.rotation.y = 0; sqLight.intensity = 0; LANT.emissiveIntensity = 0.4; renderer.domElement.style.filter = ''; }
// houses gone to the square: everything they stood on shows
function away(u = 1, o = {}) { for (const h of HS) { where(h.k, u, o[h.k] || {}); h.patch.visible = u > 0.5; } MAT0.visible = u > 0.5; SHH.visible = u > 0.5; SIGNSHOP.userData.ds.visible = u <= 0.5; FLAGC.visible = u <= 0.5; FLAGR.visible = u > 0.5; }
const nightSq = () => { sqLight.intensity = 260; LANT.emissiveIntensity = 2.4; };
