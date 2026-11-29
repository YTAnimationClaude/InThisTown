// ====================== EVERY SECRET GETS SHOUTED AT SUNSET: this story's props and sets ======================
// ---------- the notice board at the foot of the steps: "TONIGHT'S SECRET" and a pinned paper with a name ----------
NOTICE.children.filter(m => m.geometry && m.geometry.type === 'PlaneGeometry').forEach(m => { m.visible = false; NOTICE.remove(m); });
{ const t = canvasTex(820, 500, (g) => { g.fillStyle = '#b98a55'; g.fillRect(0, 0, 820, 500); const r = rng(12); for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(90,55,20,0.22)' : 'rgba(240,200,140,0.2)'; g.fillRect(r() * 820, r() * 500, 3, 3); }
    g.fillStyle = '#2b2d42'; g.fillRect(0, 0, 820, 128); g.fillStyle = '#ffd43b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "900 84px Cap, sans-serif"; g.fillText("TONIGHT'S SECRET", 410, 68); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.5), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.position.set(0, 4.0, -0.16); m.rotation.y = PI; NOTICE.add(m); }
const NAMEP = new THREE.Group(); NAMEP.position.set(0, 3.55, -0.205); NOTICE.add(NAMEP);
{ NAMEP.add(box(2.7, 1.45, 0.03, '#fffdf2', 0, 0, 0, new THREE.Group())); NAMEP.children[0].castShadow = false;
  const l = fitLabel('MILO', 2.5, 1.25, { bg: '#fffdf2', fg: '#c81e1e' }); l.rotation.y = PI; l.position.z = -0.02; NAMEP.add(l);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), M('#e03131', { roughness: 0.3 })); pin.position.set(0, 0.56, -0.07); NAMEP.add(pin); }
// ---------- pigeons: three on top of the notice board, two on the parapet by the town hall doors ----------
const PIGM = { body: M('#8d93a8', { roughness: 0.8 }), dark: M('#5b6478', { roughness: 0.8 }), neck: M('#5f8f7a', { roughness: 0.4, metalness: 0.3 }), beak: M('#3a3d4d'), eye: M('#ff8a1f', { roughness: 0.3 }), feet: M('#e8737e') };
function pigeon(parent, x, y, z, ry = 0, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g); const b = new THREE.Group(); g.add(b);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), PIGM.body); body.scale.set(0.85, 0.8, 1.25); body.position.set(0, 0.42, 0); body.castShadow = true; b.add(body);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), PIGM.dark); w.scale.set(0.35, 0.75, 1.35); w.position.set(sx * 0.3, 0.46, -0.06); b.add(w); }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.5), PIGM.dark); tail.position.set(0, 0.42, -0.6); tail.rotation.x = -0.35; b.add(tail);
  const head = new THREE.Group(); head.position.set(0, 0.72, 0.36); b.add(head);
  const nk = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), PIGM.neck); nk.scale.set(1, 1.1, 1); nk.position.set(0, -0.08, -0.02); head.add(nk);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), PIGM.body); hd.position.set(0, 0.14, 0.06); head.add(hd);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 8), PIGM.beak); bk.rotation.x = PI / 2; bk.position.set(0, 0.1, 0.32); head.add(bk);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), PIGM.eye); e.position.set(sx * 0.15, 0.2, 0.17); head.add(e); }
  for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.18), PIGM.feet); f.position.set(sx * 0.12, 0.08, 0.06); g.add(f); }
  g.userData.head = head; g.userData.ph = x * 3.1 + z; return g; }
const PIGS = [pigeon(NOTICE, -1.5, 5.5, 0, PI + 0.2), pigeon(NOTICE, 0.1, 5.5, 0, PI - 0.15), pigeon(NOTICE, 1.6, 5.5, 0, PI + 0.4),
  pigeon(scene, -9.6, TOPY + 1.4, STEPZ1 + 0.5, PI - 0.3), pigeon(scene, 10.4, TOPY + 1.4, STEPZ1 + 0.5, PI + 0.25)];
// pigeons bob their heads; look = extra head turn toward something
function pigeons(t, look = 0) { for (const p of PIGS) { const h = p.userData.head, ph = p.userData.ph; h.position.z = 0.36 + 0.07 * Math.max(0, sin(t * 5 + ph)); h.rotation.y = look + 0.4 * sin(t * 0.9 + ph); } }
// ---------- the crier's hand bell (kept upright under her right fist, swinging) ----------
const HBELL = new THREE.Group(); crier.aR.el.add(HBELL); HBELL.position.set(0, -0.86, 0);
const HBSW = new THREE.Group(); HBELL.add(HBSW);
{ cyl(0.15, 0.95, M('#5a3a22', { roughness: 0.6 }), 0, 0.05, 0, HBSW, 14); const BR = M('#d9a441', { metalness: 0.8, roughness: 0.28 });
  const pts = [[0, 0], [0.16, -0.02], [0.3, -0.12], [0.36, -0.32], [0.4, -0.58], [0.5, -0.82], [0.64, -0.98], [0.68, -1.04], [0.6, -1.05]].map(([r, y]) => new THREE.Vector2(r, y));
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), BR); b.material.side = THREE.DoubleSide; b.position.y = -0.42; b.castShadow = true; HBSW.add(b);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), M('#3a3d4d', { metalness: 0.6 })); cl.position.y = -1.36; HBSW.add(cl); HBSW.userData.cl = cl; }
// bell held up: the hand bell hangs straight down from the fist, swinging by sw (rad)
function bellHeld(sw = 0) { HBELL.visible = true; upright(HBELL, crier); HBSW.rotation.set(sw, 0, 0); HBSW.userData.cl.position.z = -sw * 0.35; }
// ---------- Gerald: a little yellow duck night-light ----------
const GERM = M('#ffd43b', { roughness: 0.4, emissive: '#ffcf3a', emissiveIntensity: 0 });
const GERALD = new THREE.Group(); scene.add(GERALD);
{ const g = new THREE.Group(); GERALD.add(g); cyl(0.42, 0.18, M('#f4f1e8', { roughness: 0.5 }), 0, 0.09, 0, g, 28);
  const bd = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20), GERM); bd.scale.set(0.95, 0.75, 1.15); bd.position.set(0, 0.5, -0.05); bd.castShadow = true; g.add(bd);
  const tl = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 12), GERM); tl.position.set(0, 0.72, -0.5); tl.rotation.x = -0.9; g.add(tl);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 18), GERM); hd.position.set(0, 0.98, 0.26); g.add(hd);
  const bk = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), M('#ff8a1f', { roughness: 0.4, emissive: '#ff8a1f', emissiveIntensity: 0.2 })); bk.scale.set(1.2, 0.45, 1.1); bk.position.set(0, 0.92, 0.55); g.add(bk);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M('#15151c')); e.position.set(sx * 0.15, 1.05, 0.48); g.add(e); const w = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), GERM); w.scale.set(0.35, 0.7, 1.2); w.position.set(sx * 0.38, 0.52, -0.06); g.add(w); } }
const GLIGHT = new THREE.PointLight('#ffd27a', 0, 26, 1.6); GLIGHT.position.set(0, 0.7, 0); GERALD.add(GLIGHT);
const GHALO = new THREE.Sprite(GLOW('rgba(255,236,160,0.9)', 'rgba(255,210,90,0.35)')); GHALO.scale.setScalar(2.6); GHALO.position.set(0, 0.62, 0); GERALD.add(GHALO);
// on = 0..1 (how bright)
function gerald(x, y, z, ry = 0, on = 0, s = 1) { GERALD.visible = true; GERALD.position.set(x, y, z); GERALD.rotation.set(0, ry, 0); GERALD.scale.setScalar(s); GERM.emissiveIntensity = 1.4 * on; GLIGHT.intensity = 34 * on; GHALO.visible = on > 0.02; GHALO.material.opacity = on; }
// ---------- Milo's room (the room behind the big window, x 386..416): a bed, a nightstand with a drawer ----------
const BEDP = { x: 412, z: 4.4, top: 2.0 };
{ const fr = DARKWOOD; box(7.6, 0.9, 4.6, fr, BEDP.x, 0.85, BEDP.z); for (const dx of [-3.55, 3.55]) for (const dz of [-2.05, 2.05]) box(0.4, 0.5, 0.4, fr, BEDP.x + dx, 0.25, BEDP.z + dz);
  box(0.4, 4.0, 4.8, fr, 415.6, 2.0, BEDP.z); box(0.4, 2.2, 4.8, fr, 408.35, 1.4, BEDP.z);
  box(7.0, 0.6, 4.3, { fab: 'fleece', c: '#f4f1e8' }, BEDP.x + 0.1, 1.6, BEDP.z);                                   // mattress
  rb(1.6, 0.3, 2.8, { fab: 'fleece', c: '#ffffff' }, 414.6, 2.05, BEDP.z, scene, 0.14);                             // pillow
  box(4.7, 0.22, 4.5, { fab: 'stripes', c: '#3f66b8', c2: '#5b84d6', n: 5 }, 410.9, 2.0, BEDP.z); }               // blanket (lies on the mattress)
const BLANKET = box(4.6, 0.5, 4.5, { fab: 'stripes', c: '#3f66b8', c2: '#5b84d6', n: 5 }, 410.6, 2.6, BEDP.z); BLANKET.visible = false;   // the blanket over Milo
const NS = { x: 414.4, z: -0.6, h: 2.3 };
{ box(2.2, 0.2, 2.2, DARKWOOD, NS.x, NS.h - 0.1, NS.z); box(0.2, NS.h - 0.2, 2.2, DARKWOOD, NS.x + 1.0, (NS.h - 0.2) / 2, NS.z); box(2.2, NS.h - 0.2, 0.2, DARKWOOD, NS.x, (NS.h - 0.2) / 2, NS.z - 1.0); box(2.2, NS.h - 0.2, 0.2, DARKWOOD, NS.x, (NS.h - 0.2) / 2, NS.z + 1.0);
  box(2.0, 0.16, 1.8, DARKWOOD, NS.x + 0.1, 0.1, NS.z); }
const DRAWER = new THREE.Group(); scene.add(DRAWER);
{ const W2 = { fab: 'planks', c: '#c98a4e', bump: 1.2 }; box(0.14, 0.8, 1.7, W2, -0.88, 0, 0, DRAWER); box(1.6, 0.1, 1.7, W2, -0.1, -0.34, 0, DRAWER); for (const s of [-1, 1]) box(1.6, 0.6, 0.1, W2, -0.1, -0.06, s * 0.8, DRAWER); box(0.1, 0.6, 1.7, W2, 0.66, -0.06, 0, DRAWER);
  rb(0.18, 0.18, 0.5, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), -1.0, 0.05, 0, DRAWER, 0.06); }
function drawer(k) { DRAWER.visible = true; DRAWER.position.set(NS.x - 0.05 - 1.4 * k, 1.45, NS.z); }
// ---------- Mom's porch: a little table with the vase (glued, with gold seams) ----------
const VASEG = new THREE.Group(); scene.add(VASEG);
{ const PT = new THREE.Group(); PT.position.set(-28.2, 1.2, -18.2); scene.add(PT); cyl(1.05, 0.16, DARKWOOD, 0, 1.92, 0, PT, 28); cyl(0.14, 1.85, DARKWOOD, 0, 0.92, 0, PT, 10); cyl(0.6, 0.12, DARKWOOD, 0, 0.06, 0, PT, 20);
  const tex = canvasTex(512, 512, (g) => { g.fillStyle = '#2f7fc1'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#f4f1e8'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(32 + i * 64, 250, 22, 0, 7); g.fill(); } g.fillRect(0, 120, 512, 14); g.fillRect(0, 380, 512, 14);
    g.strokeStyle = '#ffd43b'; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [pts, w] of [[[[40, 0], [80, 110], [60, 190], [120, 300], [100, 420], [150, 512]], 9], [[[80, 110], [180, 150], [260, 120]], 7], [[[120, 300], [210, 330], [250, 410]], 7], [[[300, 0], [330, 90], [400, 140], [380, 240], [450, 320]], 8], [[[380, 240], [300, 280]], 6]]) { g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } });
  const prof = [[0, 0], [0.42, 0], [0.62, 0.25], [0.78, 0.75], [0.76, 1.25], [0.52, 1.7], [0.36, 1.95], [0.36, 2.25], [0.48, 2.4], [0.44, 2.42], [0.3, 2.3], [0.3, 0.12], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
  const v = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.05, side: THREE.DoubleSide })); v.castShadow = true; VASEG.add(v);
  for (const [dx, dz, c] of [[0, 0, '#ff5d8f'], [0.22, 0.12, '#ffd43b'], [-0.2, 0.1, '#ffffff']]) { cyl(0.04, 0.9, '#2f8f3f', dx * 0.5, 2.6, dz * 0.5, VASEG, 6); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), M(c)); f.position.set(dx, 3.1, dz); VASEG.add(f); }
  VASEG.position.set(-28.2, 1.2 + 2.0, -18.2); }
// ---------- Grandma's flowery hat, on Milo ----------
const FHAT = new THREE.Group(); milo.neck.add(FHAT); FHAT.position.set(0, 1.6, 0.02);
{ const STR = { fab: 'knit', c: '#f7c6d9' }; const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.8, 0.12, 40), M('#f7c6d9', { roughness: 0.8 })); brim.position.y = 0.06; brim.castShadow = true; FHAT.add(brim);
  FHAT.add(at(rbox(1.72, 0.62, 1.66, STR, 0.28), 0, 0.42, 0)); FHAT.add(at(rbox(1.76, 0.18, 1.7, { fab: 'fleece', c: '#8f5bff' }, 0.06), 0, 0.22, 0));
  const r = rng(4); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 + r() * 0.08, 1), M(['#ff5d8f', '#ffd43b', '#ffffff', '#ff8a1f', '#e03131'][i % 5])); f.position.set(Math.sin(a) * 1.0, 0.34, Math.cos(a) * 0.98); FHAT.add(f); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), M('#2f9d55')); l.position.set(Math.sin(a) * 1.18, 0.2, Math.cos(a) * 1.14); FHAT.add(l); } }
// ---------- cupcakes in the bakery window (on the two shelves) and frosting on Dash's cheek ----------
const CUPS = [];
{ const r = rng(6); for (let i = 0; i < 8; i++) { const g = new THREE.Group(); g.position.set(0.1 + (i % 4) * 1.6, i < 4 ? 2.5 : 4.1, -19.3); g.scale.setScalar(0.85); scene.add(g); CUPS.push(g);
    const wr = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.46, 24), M(['#ff9ec4', '#8fd0ff', '#ffd43b', '#b39dff'][i % 4], { roughness: 0.6 })); wr.position.y = 0.23; g.add(wr);
    const fr = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 14), M(['#fff6e6', '#ff8fc0', '#7a4a2a', '#fff6e6'][(i + 1) % 4], { roughness: 0.45 })); fr.scale.y = 0.75; fr.position.y = 0.56; g.add(fr);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), M('#e03131', { roughness: 0.3 })); ch.position.y = 0.92; g.add(ch); } }
const FROST = new THREE.Group(); dash.neck.add(FROST);
{ const fm = M('#ff8fc0', { roughness: 0.4 }); for (const [x, y, z, r] of [[0.48, 0.42, 0.72, 0.13], [0.6, 0.5, 0.7, 0.09], [0.36, 0.36, 0.73, 0.08]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), fm); b.scale.z = 0.4; b.position.set(x, y, z); FROST.add(b); } }
// ---------- night-lights: little glowing shapes inside windows ----------
function nlTex(kind, col) { return canvasTex(256, 256, (g) => { const R = g.createRadialGradient(128, 128, 8, 128, 128, 128); R.addColorStop(0, col.replace('1)', '0.55)')); R.addColorStop(0.5, col.replace('1)', '0.18)')); R.addColorStop(1, col.replace('1)', '0)')); g.fillStyle = R; g.fillRect(0, 0, 256, 256);
  g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath(); const c = 128;
  if (kind === 'star') { for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 26 : 62; g.lineTo(c + Math.cos(a) * r, c + 8 + Math.sin(a) * r); } g.closePath(); g.fill(); }
  if (kind === 'moon') { g.arc(c, c, 56, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(c + 34, c - 18, 50, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
  if (kind === 'rocket') { g.moveTo(c, 46); g.quadraticCurveTo(c + 34, 80, c + 28, 160); g.lineTo(c - 28, 160); g.quadraticCurveTo(c - 34, 80, c, 46); g.fill(); g.beginPath(); g.moveTo(c - 28, 130); g.lineTo(c - 52, 186); g.lineTo(c - 26, 168); g.moveTo(c + 28, 130); g.lineTo(c + 52, 186); g.lineTo(c + 26, 168); g.fill(); g.beginPath(); g.moveTo(c - 14, 166); g.lineTo(c, 214); g.lineTo(c + 14, 166); g.fillStyle = 'rgba(255,150,60,1)'; g.fill(); g.fillStyle = 'rgba(40,40,70,0.9)'; g.beginPath(); g.arc(c, 104, 14, 0, TAU); g.fill(); }
  if (kind === 'fish') { g.ellipse(c - 12, c, 56, 34, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(c + 34, c); g.lineTo(c + 80, c - 34); g.lineTo(c + 80, c + 34); g.closePath(); g.fill(); g.fillStyle = 'rgba(40,40,70,0.9)'; g.beginPath(); g.arc(c - 42, c - 8, 7, 0, TAU); g.fill(); }
  if (kind === 'lighthouse') { g.moveTo(c - 26, 212); g.lineTo(c - 16, 88); g.lineTo(c + 16, 88); g.lineTo(c + 26, 212); g.closePath(); g.fill(); g.fillRect(c - 24, 62, 48, 26); g.beginPath(); g.moveTo(c - 26, 62); g.lineTo(c, 38); g.lineTo(c + 26, 62); g.fill(); g.fillStyle = 'rgba(200,60,60,0.85)'; g.fillRect(c - 21, 120, 42, 16); g.fillRect(c - 24, 166, 48, 16);
    g.fillStyle = col.replace('1)', '0.35)'); g.beginPath(); g.moveTo(c, 75); g.lineTo(c - 110, 40); g.lineTo(c - 110, 100); g.closePath(); g.fill(); g.beginPath(); g.moveTo(c, 75); g.lineTo(c + 110, 40); g.lineTo(c + 110, 100); g.closePath(); g.fill(); }
  if (kind === 'heart') { g.moveTo(c, 190); g.bezierCurveTo(c - 90, 120, c - 50, 50, c, 96); g.bezierCurveTo(c + 50, 50, c + 90, 120, c, 190); g.fill(); }
  if (kind === 'cloud') { for (const [x, y, r] of [[-30, 10, 34], [10, -10, 42], [44, 12, 30], [0, 22, 32]]) { g.beginPath(); g.arc(c + x, c + y, r, 0, TAU); g.fill(); } }
  if (kind === 'unicorn') { g.ellipse(c + 6, c + 30, 56, 34, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(c - 30, c + 10); g.lineTo(c - 44, c - 50); g.lineTo(c - 10, c - 56); g.lineTo(c - 2, c + 10); g.fill(); g.beginPath(); g.ellipse(c - 40, c - 54, 26, 18, -0.3, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(c - 44, c - 70); g.lineTo(c - 30, c - 118); g.lineTo(c - 32, c - 66); g.fill(); for (const x of [-30, -6, 22, 42]) g.fillRect(c + x - 6, c + 52, 12, 40); g.fillStyle = 'rgba(255,120,200,0.9)'; g.beginPath(); g.ellipse(c + 64, c + 22, 14, 30, 0.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(40,40,70,0.9)'; g.beginPath(); g.arc(c - 44, c - 58, 5, 0, TAU); g.fill(); }
  if (kind === 'duck') { g.ellipse(c + 6, c + 36, 58, 38, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(c - 24, c - 20, 32, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,140,40,1)'; g.beginPath(); g.ellipse(c - 62, c - 14, 20, 9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(40,40,70,0.9)'; g.beginPath(); g.arc(c - 30, c - 28, 6, 0, TAU); g.fill(); } }); }
const NLS = {};   // name -> mesh (a glow plane in front of a window's glass; z = the glass front)
function nightlight(name, kind, col, x, y, z, s = 2.6, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: nlTex(kind, col), transparent: true, depthWrite: false, opacity: 1 })); m.position.set(x, y, z); m.rotation.y = ry; m.visible = false; m.renderOrder = 2; scene.add(m); NLS[name] = m; return m; }
// across the street from Milo's window (glass fronts at z -45.72): Pell's house (370.5), Zara's (404), Dash's (435.5)
nightlight('zara', 'star', 'rgba(255,236,140,1)', 398.6, 5.6, -45.64); nightlight('pellX', 'unicorn', 'rgba(255,205,240,1)', 375.9, 5.6, -45.64); nightlight('dash', 'rocket', 'rgba(170,220,255,1)', 430.1, 5.6, -45.64);
nightlight('heartX', 'heart', 'rgba(255,170,190,1)', 409.4, 5.6, -45.64); nightlight('cloudX', 'cloud', 'rgba(200,230,255,1)', 440.9, 5.6, -45.64);
// Main Street (house glass fronts at z -19.72; the bakery's door pane and the toy shop window a little further out)
const PANE = (wx) => [wx, 6.4, -19.64];   // a house window on Main Street (the glow covers the whole window)
nightlight('gran', 'moon', 'rgba(255,244,200,1)', ...PANE(-55.2), 3.2); nightlight('heartB', 'heart', 'rgba(255,170,190,1)', ...PANE(-44.8), 3.2);
nightlight('pell', 'unicorn', 'rgba(255,205,240,1)', ...PANE(-68.8), 3.2); nightlight('starP', 'cloud', 'rgba(200,230,255,1)', ...PANE(-79.2), 3.2);
nightlight('miloM', 'duck', 'rgba(255,220,90,1)', ...PANE(-18.8), 3.2); nightlight('lighthouse', 'lighthouse', 'rgba(255,240,170,1)', 2.6, 5.0, -19.62, 2.6); nightlight('fish', 'fish', 'rgba(140,220,255,1)', 26.6, 5.55, -19.62, 1.8);
const NLSET = (names) => { for (const n in NLS) NLS[n].visible = false; for (const n of names) if (NLS[n]) NLS[n].visible = true; };
// ---------- moods: a golden sunset, and a night with dark windows ----------
MOODS.sunset = { sky: skyTex([[0, '#3a3f8f'], [0.42, '#d9688a'], [0.75, '#ffa45c'], [1, '#ffd79a']]), fog: '#e8a68a', far: 520, hs: '#ffc9a8', hg: '#6a5a4a', hi: 1.55, sc: '#ffb070', si: 3.2, win: '#ffc27a', wi: 0.45, li: 0.9, ex: 1.02 }; CLOUDCOL.sunset = ['#ffb59a', 0.95];
MOODS.morning = { ...MOODS.day, sky: skyTex([[0, '#3d7fe0'], [0.6, '#9fd0ff'], [1, '#ffe9c8']]), fog: '#f2e6d6', hs: '#d8e8ff', sc: '#fff0d0', si: 3.2 }; CLOUDCOL.morning = ['#fff4ea', 1];
MOODS.nightdark = { ...MOODS.night, win: '#141c34', wi: 0.03, li: 2.2 }; CLOUDCOL.nightdark = CLOUDCOL.night;
MOODS.room = { ...MOODS.night, hs: '#9fb4ec', hg: '#4a4058', hi: 2.1, sc: '#b8ccff', si: 1.8, win: '#141c34', wi: 0.03, li: 2.2, ex: 1.05 }; CLOUDCOL.room = CLOUDCOL.night;
MOODS.dusk2 = { ...MOODS.dusk, win: '#ffc27a', wi: 0.5 }; CLOUDCOL.dusk2 = CLOUDCOL.dusk;
// a low sun over the roofs (seen from the steps, looking north)
const SUNSET = new THREE.Sprite(GLOW('rgba(255,250,220,1)', 'rgba(255,160,80,0.6)')); SUNSET.scale.setScalar(60); SUNSET.position.set(-70, 26, -230); SUNSET.visible = false; scene.add(SUNSET);
DYNP.push(NAMEP, ...PIGS, GERALD, DRAWER, VASEG, ...CUPS, BLANKET);
let sreset = function () { NAMEP.visible = false; HBELL.visible = false; GERALD.visible = false; DRAWER.visible = true; drawer(0); FHAT.visible = false; FROST.visible = false; BLANKET.visible = false; NLSET([]); SUNSET.visible = false; pigeons(_T); donuts.forEach(d => d.visible = false); }

// a warm lamp under the town hall portico, lit at night so the crier reads
const CRL = new THREE.PointLight('#ffd9a0', 0, 40, 1.4); CRL.position.set(0, 13.0, 50.0); scene.add(CRL);
const _sreset = sreset; sreset = function () { _sreset(); CRL.intensity = 0; CUPS.forEach(c => c.visible = true); };
