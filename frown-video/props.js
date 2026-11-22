// ====================== FROWN: props ======================
function put(o, x, y, z, ry = 0, sc = 1) { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; }
const G = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const ball = (r, m, x, y, z, parent, sy = 1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), typeof m === 'string' ? M(m, { roughness: 0.4 }) : m); b.position.set(x, y, z); b.scale.y = sy; b.castShadow = true; parent.add(b); return b; };
const STEEL = M('#8d93a8', { metalness: 0.6, roughness: 0.35 }), BRASS = M('#d9a441', { metalness: 0.75, roughness: 0.3 });

// ---------- the sign at town hall (a second line gets painted on later) and the frown bell ----------
const NOSIGN = G(TH + 1.5, 0, -13.4);
{ for (const dx of [-3.6, 3.6]) box(0.4, 8.4, 0.4, DARKWOOD, dx, 4.2, 0, NOSIGN); box(8.2, 5.6, 0.3, DARKWOOD, 0, 5.8, 0.02, NOSIGN);
  const a = label('NO\nFROWNING', 7.6, 3.6, { bg: '#fffdf2', fg: '#1b1b22', border: '#1b1b22', fs: 150 }); a.position.set(0, 6.6, 0.19); NOSIGN.add(a);
  const blank = box(7.6, 1.5, 0.04, '#fffdf2', 0, 3.95, 0.19, NOSIGN); blank.castShadow = false;
  const tex = canvasTex(1024, 202, (g) => { g.clearRect(0, 0, 1024, 202); g.fillStyle = '#7a4fe0'; g.font = 'italic 900 104px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(512, 104); g.rotate(-0.025); g.fillText('unless you need to', 0, 0); g.restore(); for (const [x, y, r] of [[60, 150, 9], [950, 40, 7], [985, 160, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.5), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6 })); line.position.set(0, 3.95, 0.23); NOSIGN.add(line); line.visible = false; NOSIGN.userData.line = line; }
const PAINT = G(TH + 5.9, 0, -12.2); { cyl(0.5, 0.9, STEEL, 0, 0.45, 0, PAINT, 16); cyl(0.46, 0.06, '#7a4fe0', 0, 0.9, 0, PAINT, 16); rb(0.14, 1.0, 0.14, WOOD, 0.3, 1.1, 0.1, PAINT, 0.04, 0, 0, -0.5); rb(0.4, 0.3, 0.16, '#7a4fe0', 0.62, 1.55, 0.1, PAINT, 0.05, 0, 0, -0.5); } PAINT.visible = false; DYNP.push(PAINT);
const BELLX = TH - 7.6, BELLZ = -12.2;
const BELL = G(BELLX, 0, BELLZ); const BELLSW = G(0, 8.3, 0, BELL);
{ for (const dx of [-1.9, 1.9]) box(0.44, 9.2, 0.44, DARKWOOD, dx, 4.6, 0, BELL); box(4.8, 0.5, 0.7, DARKWOOD, 0, 9.0, 0, BELL); box(5.6, 0.3, 1.6, { fab: 'roof', c: '#5b4a8a', bump: 2 }, 0, 9.5, 0, BELL);
  cyl(0.7, 0.5, BRASS, 0, -0.45, 0, BELLSW, 20, 0.3); cyl(1.25, 1.5, BRASS, 0, -1.4, 0, BELLSW, 24, 0.7); cyl(1.4, 0.24, BRASS, 0, -2.2, 0, BELLSW, 24, 1.3); ball(0.26, '#2b2d42', 0, -2.45, 0, BELLSW); box(0.14, 0.5, 0.14, '#2b2d42', 0, -0.05, 0, BELLSW);
  const l = label('FROWN BELL', 3.4, 0.7, { bg: '#fffdf2', fg: '#1b1b22', border: '#1b1b22' }); l.position.set(0, 3.6, 0.3); BELL.add(l); box(3.6, 0.9, 0.12, DARKWOOD, 0, 3.6, 0.22, BELL);
  const cap = G(0, -0.3, 0, BELLSW); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.7, 14), fabricMat({ fab: 'stripes', c: '#3f6fd1', c2: '#ffffff', n: 4 }, 2, 2)); cone.position.set(0.15, 0.95, 0); cone.rotation.z = -0.35; cone.castShadow = true; cap.add(cone); ball(0.26, '#ffffff', 0.62, 1.7, 0, cap); cap.visible = false; BELL.userData.cap = cap; }
function ring(t, on = true) { BELLSW.rotation.z = on ? sin(t * 15) * 0.5 : 0; }

// ---------- balloons (soft: the checker ignores them; they are placed clear of heads by hand) ----------
const BCOL = ['#ffd43b', '#2a74f0', '#2f9d55', '#ff8a1f', '#b06ad9', '#19b5a5', '#ff6f91', '#ffd43b', '#2a74f0', '#ff8a1f', '#2f9d55'];
const mkBalloon = (col) => { const g = new THREE.Group(); const m = M(col, { roughness: 0.25 }); ball(0.78, m, 0, 3.3, 0, g, 1.15); const k = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 8), m); k.position.y = 2.36; g.add(k); const s = cyl(0.025, 2.3, '#f4f4f4', 0, 1.15, 0, g, 6); s.castShadow = false; g.visible = false; scene.add(g); NOCOLLIDE.push(g); return g; };
const BAL = BCOL.map(mkBalloon);
// character holds balloon i in one raised hand; lean tilts the string away from the head
function balloon(i, c, t, arm = 'aR', droop = 0) { const s = arm === 'aR' ? 1 : -1; c[arm].sh.rotation.set(-1.0 + droop * 0.6, 0, s * 0.18); c[arm].el.rotation.set(0, 0, 0); c[arm].el.updateWorldMatrix(true, false); const p = c[arm].el.localToWorld(new THREE.Vector3(0, -1.05, 0)); const b = BAL[i]; b.visible = true; b.position.copy(p); b.rotation.order = 'YXZ'; b.rotation.set(sin(t * 2.3 + i) * 0.08 + droop * 1.0, c.root.rotation.y, -s * 0.3 + sin(t * 1.9 + i * 2) * 0.08); return b; }   // a drooping balloon sags forward, away from whoever holds it
// the balloon with a drawn-on smile that Mochi holds in front of her face
const BFACE = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ roughness: 0.3, map: canvasTex(512, 256, (g) => { g.fillStyle = '#ffd43b'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#1b1b22'; g.fillStyle = '#1b1b22'; g.lineWidth = 9; g.lineCap = 'round'; for (const x of [96, 160]) { g.beginPath(); g.arc(x, 104, 9, 0, 7); g.fill(); } g.beginPath(); g.arc(128, 122, 44, 0.12 * PI, 0.88 * PI); g.stroke(); }) });
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 20), m); s.scale.y = 1.08; s.castShadow = true; BFACE.add(s); const k = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.26, 8), M('#ffd43b')); k.position.y = -1.1; BFACE.add(k); BFACE.visible = false; scene.add(BFACE); NOCOLLIDE.push(BFACE); }
const STICK = cyl(0.03, 1, '#f4f4f4', 0, 0, 0, scene, 6); STICK.visible = false; STICK.castShadow = false; NOCOLLIDE.push(STICK);
function faceBalloon(c, t) { c.aR.sh.rotation.set(-1.75, 0, 0.0); c.aR.el.rotation.set(0, 0, 0); c.neck.updateWorldMatrix(true, false); c.aR.el.updateWorldMatrix(true, false);
  const p = c.neck.localToWorld(new THREE.Vector3(0, 0.78, 1.86)), h = c.aR.el.localToWorld(new THREE.Vector3(0, -1.05, 0)); BFACE.visible = true; BFACE.position.copy(p); BFACE.rotation.set(0, c.root.rotation.y, sin(t * 2) * 0.04);
  const a = p.clone(); a.y -= 1.2; const d = new THREE.Vector3().subVectors(a, h), len = d.length(); STICK.visible = true; STICK.position.copy(h).addScaledVector(d, 0.5); STICK.scale.set(1, len, 1); STICK.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
const POP = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { g.translate(128, 128); g.fillStyle = '#fff6c9'; g.strokeStyle = '#ffd43b'; g.lineWidth = 10; g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * PI / 10, r = i % 2 ? 60 : 120; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1b1b22'; g.font = '900 58px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POP', 0, 4); }), transparent: true, depthWrite: false, fog: false })); POP.visible = false; scene.add(POP);
const SCRAP = Array.from({ length: 7 }, () => { const m = at(rbox(0.3, 0.05, 0.22, '#ffd43b', 0.02), 0, 0, 0); m.visible = false; scene.add(m); NOCOLLIDE.push(m); return m; });

// ---------- the song sheet (mailman's left hand) ----------
const SHEET = new THREE.Group(); SHEET.position.set(0, -1.95, 0); SHEET.rotation.set(0, 0, PI); mail.aR.el.add(SHEET);
{ SHEET.add(box(2.2, 2.7, 0.04, '#fffdf2', 0, 0, 0, new THREE.Group())); const words = Array.from({ length: 5 }, () => 'smile smile smile smile smile smile smile smile').join('\n');
  const f = label('THE CHEER-UP SONG\nverse 6 of 9', 2.1, 0.7, { bg: '#fffdf2', fg: '#c2185b' }); f.rotation.y = PI; f.position.set(0, 0.95, -0.03); SHEET.add(f); const w = label(words, 2.1, 1.7, { bg: '#fffdf2', fg: '#1b1b22' }); w.rotation.y = PI; w.position.set(0, -0.35, -0.03); SHEET.add(w); for (const m of [f, w]) { m.material.emissive = new THREE.Color('#ffffff'); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0.5; }
  const bk = label('♪ ♫ ♪', 2.1, 2.6, { bg: '#fffdf2', fg: '#c2185b' }); bk.position.z = 0.03; SHEET.add(bk); SHEET.visible = false; }

// ---------- Captain: the bowl on the hall table, his portrait ----------
const BOWL = G(403, 3.24, 1.3);
{ cyl(0.5, 0.1, '#d7dbe6', 0, 0.05, 0, BOWL, 20); const glass = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 20, 0, PI * 2, 0.5, 2.3), new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: 0.32, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = 0.92; BOWL.add(glass);
  const water = cyl(0.86, 0.04, new THREE.MeshStandardMaterial({ color: '#7fd0ff', transparent: true, opacity: 0.6, roughness: 0.1, depthWrite: false }), 0, 1.2, 0, BOWL, 24); water.castShadow = false; for (const [x, z] of [[-0.3, 0.2], [0.25, -0.1], [0.05, 0.35]]) ball(0.12, ['#8fd0a0', '#ffd43b', '#b06ad9'][Math.round(x * 3 + 1) % 3], x, 0.2, z, BOWL);
  const fish = G(0, 0.75, 0, BOWL); ball(0.26, '#ff8a1f', 0, 0, 0, fish).scale.set(1.5, 1, 0.7); const tail = box(0.3, 0.36, 0.06, '#ff6a00', -0.5, 0, 0, fish); tail.rotation.z = PI / 4; ball(0.05, '#1b1b22', 0.26, 0.06, 0.14, fish); ball(0.05, '#1b1b22', 0.26, 0.06, -0.14, fish); BOWL.userData.fish = fish; }
function captain(t, alive) { const f = BOWL.userData.fish; f.visible = alive; if (alive) { f.position.set(Math.cos(t * 1.4) * 0.36, 0.72 + sin(t * 2.3) * 0.08, sin(t * 1.4) * 0.36); f.rotation.y = -t * 1.4 - PI / 2; } }
const PHOTO = G(404.6, 3.24, 1.2); PHOTO.rotation.y = -0.25;
{ box(1.5, 1.8, 0.12, DARKWOOD, 0, 0.95, 0, PHOTO); const tex = canvasTex(256, 320, (g) => { g.fillStyle = '#bfe6ff'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#ff8a1f'; g.beginPath(); g.ellipse(120, 180, 70, 46, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(190, 180); g.lineTo(240, 140); g.lineTo(240, 220); g.closePath(); g.fill(); g.fillStyle = '#1b1b22'; g.beginPath(); g.arc(88, 170, 9, 0, 7); g.fill(); g.strokeStyle = '#1b1b22'; g.lineWidth = 5; g.beginPath(); g.arc(84, 190, 16, 0.15 * PI, 0.75 * PI); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(58, 96, 110, 40, 8); g.fill(); g.fillStyle = '#1f3f8f'; g.fillRect(50, 128, 126, 14); g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(113, 114, 9, 0, 7); g.fill(); g.fillStyle = '#1b1b22'; g.font = '900 34px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('CAPTAIN', 128, 292); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.56), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })); p.position.set(0, 0.95, 0.07); PHOTO.add(p); }
const BOWLS = [401.3, 404.7].map(x => { const b = G(x, 3.24, 0.9); cyl(0.36, 0.34, '#ffffff', 0, 0.17, 0, b, 18, 0.55); cyl(0.5, 0.05, '#ffd43b', 0, 0.33, 0, b, 18); b.visible = false; DYNP.push(b); return b; });

// ---------- the dentist (far from town, x = 480) ----------
{ box(20, 0.4, 14, { fab: 'concrete', c: '#e8eef0', bump: 0.5 }, 480, -0.2, 0); box(20, 14, 0.6, '#bfe6e0', 480, 7, -5.3); const l = label('DENTIST', 5.4, 1.3, { bg: '#fffdf2', fg: '#19b5a5', border: '#19b5a5' }); l.position.set(480, 9.6, -4.96); scene.add(l);
  const sm = label('KEEP SMILING', 4.2, 0.8, { bg: '#ffd43b', fg: '#1b1b22' }); sm.position.set(480, 8.2, -4.96); scene.add(sm);
  box(2.4, 1.3, 1.9, '#5b6478', 477.6, 0.65, -0.3); rb(2.4, 0.5, 2.0, { fab: 'fleece', c: '#19b5a5' }, 477.6, 1.55, -0.3, scene, 0.15); rb(2.4, 3.6, 0.6, { fab: 'fleece', c: '#19b5a5' }, 477.6, 3.1, -1.55, scene, 0.2);
  cyl(0.12, 9, STEEL, 474.6, 4.5, -2.6, scene, 8); box(3.2, 0.14, 0.14, STEEL, 476.1, 8.9, -2.6); cyl(0.8, 0.5, M('#fff6c9', { emissive: '#fff6c9', emissiveIntensity: 1.2 }), 477.6, 8.6, -2.2, scene, 16, 0.4);
  box(1.6, 2.6, 1.2, '#ffffff', 483.6, 1.3, -4.2); rb(0.5, 0.5, 0.3, '#8fd0ff', 483.6, 2.85, -4.2, scene, 0.1); }
const DENTSEAT = 1.8;
const MIRROR = new THREE.Group(); MIRROR.position.set(0, -1.5, 0); mom.aR.el.add(MIRROR); MIRROR.add(at(rbox(0.08, 1.1, 0.08, STEEL, 0.03), 0, -0.1, 0)); { const d = cyl(0.26, 0.05, M('#cfeaff', { metalness: 0.8, roughness: 0.1 }), 0, -0.75, 0.05, MIRROR, 14); d.rotation.x = PI / 2 - 0.5; } MIRROR.visible = false;

// ---------- Mister Pell's car, with a tree on it ----------
const CAR = G(-74, 0.12, 2.6);
{ const B = M('#3f7d5a', { roughness: 0.35 }), GL = M('#9fd8ff', { roughness: 0.1 }); box(7.4, 1.5, 3.4, B, 0, 1.45, 0, CAR); const top = box(3.9, 1.2, 3.0, B, -0.4, 2.7, 0, CAR); top.rotation.z = 0.12; const gl = box(3.5, 0.8, 3.06, GL, -0.4, 2.72, 0, CAR); gl.rotation.z = 0.12; box(0.3, 0.5, 2.6, '#fff6c9', 3.7, 1.6, 0, CAR); box(0.3, 0.4, 3.0, '#c9ced8', -3.75, 1.0, 0, CAR); box(0.3, 0.4, 3.0, '#c9ced8', 3.75, 1.0, 0, CAR);
  for (const [x, z] of [[-2.3, 1.6], [2.3, 1.6], [-2.3, -1.6], [2.3, -1.6]]) { const w = cyl(0.75, 0.6, '#1b1b22', x, 0.75, z, CAR, 16); w.rotation.x = PI / 2; }
  const tr = G(-0.6, 3.45, 0.4, CAR); tr.rotation.set(0, 0.25, 0); const trunk = box(0.95, 0.95, 13, WOOD, 0, 0, 2.6, tr); trunk.rotation.x = 0.1; for (const [dz, dy, r, c] of [[-3.6, 0.6, 2.5, '#2f9d55'], [-5.6, 0.2, 2.1, '#27884a'], [-2.2, 1.0, 1.8, '#37ab5f'], [-4.6, 1.6, 1.6, '#3fb968']]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M(c, { flatShading: true })); m.position.set(0, dy, dz); m.castShadow = true; tr.add(m); } }

// ---------- small things: Mochi's ribbon, Mister Pell's hat in his hands, Dash's sunglasses in his hand, the grave under the big tree ----------
const RIBBON = new THREE.Group(); RIBBON.position.set(-0.55, 1.5, 0.52); mochi.body.add(RIBBON); { const c = cyl(0.3, 0.08, '#2a74f0', 0, 0, 0.03, RIBBON, 16); c.rotation.x = PI / 2; const c2 = cyl(0.17, 0.1, '#ffd43b', 0, 0, 0.05, RIBBON, 14); c2.rotation.x = PI / 2; RIBBON.add(at(rbox(0.14, 0.5, 0.05, '#2a74f0', 0.02), -0.1, -0.42, 0.03, 0, 0, -0.2), at(rbox(0.14, 0.5, 0.05, '#2a74f0', 0.02), 0.1, -0.42, 0.03, 0, 0, 0.2)); RIBBON.visible = false; }
const mkHat = () => { const g = new THREE.Group(); const straw = { fab: 'knit', c: '#e3c88a' }; g.add(at(rbox(2.3, 0.14, 2.3, straw, 0.05), 0, 0, 0), at(rbox(1.5, 0.6, 1.5, straw, 0.2), 0, 0.3, 0), at(rbox(1.54, 0.16, 1.54, '#5a3a22', 0.05), 0, 0.14, 0)); return g; };
const PHAT = mkHat(); PHAT.visible = false; scene.add(PHAT); NOCOLLIDE.push(PHAT);
function hatOff(c) { c.hat.visible = false; c.aR.sh.rotation.set(-0.95, 0, 0.0); c.aL.sh.rotation.set(-0.95, 0, 0.0); c.aR.el.rotation.set(-0.3, 0, 0); c.aL.el.rotation.set(-0.3, 0, 0); c.body.updateWorldMatrix(true, false); PHAT.visible = true; PHAT.position.copy(c.body.localToWorld(new THREE.Vector3(0, 0.78, 2.35))); PHAT.rotation.set(1.2, c.root.rotation.y, 0, 'YXZ'); }
const SHADES = new THREE.Group(); SHADES.position.set(0, -1.25, 0); dash.aR.el.add(SHADES); for (const s of [-1, 1]) SHADES.add(at(rbox(0.5, 0.3, 0.08, '#15151c', 0.06), s * 0.3, 0, 0)); SHADES.add(at(rbox(0.2, 0.08, 0.06, '#15151c', 0.02), 0, 0.04, 0)); SHADES.visible = false;
const BIGTREE = [42, -13.5];
const GRAVE = G(BIGTREE[0] + 1.6, 0, BIGTREE[1] + 1.9); { rb(1.6, 0.3, 1.1, { fab: 'concrete', c: '#8a6f4d', bump: 1.5 }, 0, 0.12, 0, GRAVE, 0.12); box(0.16, 1.5, 0.16, WOOD, 0, 0.75, -0.7, GRAVE); box(1.5, 0.7, 0.12, WOOD, 0, 1.45, -0.66, GRAVE); const l = label('CAPTAIN', 1.4, 0.56, { bg: '#fffdf2', fg: '#1b1b22' }); l.position.set(0, 1.45, -0.59); GRAVE.add(l);
  for (const [x, c] of [[-0.9, '#ffd43b'], [0.9, '#ff8a1f'], [-0.5, '#ffffff'], [0.55, '#b06ad9']]) { box(0.06, 0.5, 0.06, '#2f8f3f', x, 0.25, 0.75, GRAVE).castShadow = false; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), M(c)); b.position.set(x, 0.56, 0.75); GRAVE.add(b); } GRAVE.visible = false; DYNP.push(GRAVE); }
[mochi, mail, mom, dash].forEach(registerColliders);

function propsReset() { NOSIGN.userData.line.visible = false; PAINT.visible = false; ring(0, false); BELL.userData.cap.visible = false; BAL.forEach(b => b.visible = false); BFACE.visible = false; STICK.visible = false; POP.visible = false; SCRAP.forEach(s => s.visible = false); SHEET.visible = false;
  captain(0, true); BOWL.visible = true; PHOTO.visible = true; BOWLS.forEach(b => b.visible = false); MIRROR.visible = false; RIBBON.visible = false; PHAT.visible = false; pell.hat.visible = true; SHADES.visible = false; GRAVE.visible = false; }
