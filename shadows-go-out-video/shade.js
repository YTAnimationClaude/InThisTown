// ====================== the shadows: black, unlit copies of the cast that walk on their own ======================
// A shade is a deep copy of a character's rig with every surface turned to one flat black (no light, no faces, no decals),
// so it reads as a silhouette from any camera. Lying on the ground or on a wall it is pressed flat (scale 0.04 across).
const SHM = new THREE.MeshBasicMaterial({ color: '#030306' });
const SHADES = [];
function mkShade(c, tag = '') { const root = c.root.clone(true), map = new Map(), a = [], b = []; c.root.traverse(o => a.push(o)); root.traverse(o => b.push(o)); a.forEach((o, i) => map.set(o, b[i]));
  root.traverse(o => { if (!o.isMesh) return; if (o.geometry.type === 'PlaneGeometry') { o.visible = false; o.userData.plane = true; return; } o.material = SHM; o.castShadow = false; o.receiveShadow = false; });
  const limb = (l) => ({ sh: map.get(l.sh), el: map.get(l.el), ft: l.ft ? map.get(l.ft) : null });
  const s = { root, body: map.get(c.body), neck: map.get(c.neck), aR: limb(c.aR), aL: limb(c.aL), lR: limb(c.lR), lL: limb(c.lL), faces: {}, o: { name: c.o.name + '~' + tag, ry: 0, baseY: 0 }, air: 0, soles: c.soles.map(x => map.get(x)), src: c, map };
  root.visible = false; root.rotation.order = 'YXZ'; scene.add(root); SHADES.push(s); return s; }
// hide parts of a shade that belong to a prop (the knitting, the letter) unless asked for
function shadeProp(s, obj, on) { const o = s.map.get(obj); if (o) o.visible = on; }
const SH = { milo: mkShade(milo), zara: mkShade(zara), dash: mkShade(dash), mochi: mkShade(mochi), gran: mkShade(gran), mail: mkShade(mail), mom: mkShade(mom) };
const SHX = [];                                   // anonymous townsfolk for the crowd on the hill
for (let i = 0; i < 4; i++) for (const c of [k1, k2, t1, t2, painter]) SHX.push(mkShade(c, String(i)));
let shOn = [];
// stand a shade up at (x, y, z) facing ry; k = height factor (shadows are a little taller than their owners)
function SA(s, x, z, ry = 0, y = 0.3, k = 1.06) { s.root.visible = true; resetPose(s); s.root.rotation.set(0, ry, 0); s.root.position.set(x, y, z); s.root.scale.set(1, k, 1); s.o.ry = ry; s.o.baseY = y; s.lying = false; idleP(s, _T); shOn.push(s); return s; }
// lay a shade flat on the ground with its feet at (x, y, z), its head pointing along yaw a; u = 0 flat .. 1 standing (the peel); len = stretch while flat
function lie(s, x, y, z, a, u = 0, len = 1.35) { s.root.visible = true; resetPose(s); s.lying = true; const k = smooth(u); s.root.rotation.set(-PI / 2 * (1 - k), a, 0); s.root.position.set(x, y + 0.025, z);
  s.root.scale.set(1, lerp(len, 1.06, k), lerp(0.04, 1, k)); shOn.push(s); return s; }
// a shade pressed flat against a wall whose face is at z = wz (facing +z); profile = walking along the wall
function onWall(s, x, y, wz, ry = 0, k = 1.15) { s.root.visible = true; resetPose(s); s.lying = true; s.root.rotation.set(0, ry, 0); s.root.position.set(x, y, wz + 0.05); const side = Math.abs(Math.sin(ry)) > 0.5;
  s.root.scale.set(side ? 0.04 : k, k, side ? k : 0.04); shOn.push(s); return s; }
function shReset() { SHADES.forEach(s => { s.root.visible = false; s.root.scale.set(1, 1, 1); }); shOn = []; shadeProp(SH.gran, KNIT, false); KNIT.userData.n.forEach(n => shadeProp(SH.gran, n, false)); shadeProp(SH.mail, LETTER, false); }
// the real characters can be told to cast no shadow (their own one has gone out)
const noShadow = new Set();
function castOff(...cs) { cs.forEach(c => noShadow.add(c)); }
function applyCast() { ALL.forEach(c => { const on = !noShadow.has(c); if (c._cast === on) return; c._cast = on; c.root.traverse(o => { if (o.isMesh && !o.userData.plane && o.geometry.type !== 'PlaneGeometry') o.castShadow = on; }); }); }
// the shadow of Grandma's armchair on the living-room wall (flat black)
const CHAIRSH = new THREE.Group(); scene.add(CHAIRSH); CHAIRSH.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 0.04), SHM), 0, 0, 0), at(new THREE.Mesh(new THREE.BoxGeometry(1.0, 4.6, 0.04), SHM), 1.6, 1.6, 0), at(new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 0.04), SHM), -1.5, -1.5, 0), at(new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 0.04), SHM), 1.6, -1.5, 0));
