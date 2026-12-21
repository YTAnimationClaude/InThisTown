// ====================== TEN HUGS: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const DYNP = [];
// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.home = { ...MOODS.inside, hi: 1.7, si: 0, win: '#2c3a5c', wi: 0.5 }; CLOUDCOL.home = CLOUDCOL.inside;
MOODS.fog = { sky: skyTex([[0, '#6d7d98'], [0.6, '#8d9db4'], [1, '#aab8c8']]), fog: '#8d9db4', far: 46, hs: '#c3d3ee', hg: '#56657c', hi: 2.3, sc: '#dbe6f7', si: 1.9, win: '#ffcf70', wi: 1.6, li: 2.0, ex: 1.05 }; CLOUDCOL.fog = ['#6b7a94', 0.4];
MOODS.fogday = { ...MOODS.fog, sky: skyTex([[0, '#7f8fa8'], [0.6, '#a2b0c4'], [1, '#c4cfdc']]), fog: '#a9b6c8', far: 60, hi: 1.7 }; CLOUDCOL.fogday = CLOUDCOL.fog;

MOODS.dark = { sky: skyTex([[0, '#03050c'], [1, '#0a1020']]), fog: '#070b16', far: 260, hs: '#4a5f9a', hg: '#10151f', hi: 0.9, sc: '#8fa6e0', si: 0, win: '#2c3a5c', wi: 0.5, li: 2.4, ex: 1.0 }; CLOUDCOL.dark = CLOUDCOL.inside;
// ---------- the hug marks: ten little dots on the back of the left hand ----------
const MK = [];
const MKON = M('#ff5d8f', { emissive: '#ff3d77', emissiveIntensity: 1.1, roughness: 0.4 });
const MKOFF = M('#c9b8b0', { roughness: 0.9 });
function marksOf(c) {
  if (c.mk) return c.mk;
  const g = new THREE.Group(); g.visible = false; c.aL.el.add(g); const dots = [];
  for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.052, 20), MKON); d.position.set(-0.36 + (i % 5) * 0.18, i < 5 ? -0.775 : -0.93, 0.505); g.add(d); dots.push(d); }
  c.mk = { g, dots }; MK.push(c.mk); return c.mk;
}
// show the marks of c with n of them still lit; bare = the hand is shown without a glove
function marks(c, n, fadeIdx = -1, fadeK = 0) { const m = marksOf(c); m.g.visible = true; m.dots.forEach((d, i) => { const lit = i < n || (i === fadeIdx && fadeK < 0.6); d.material = lit ? MKON : MKOFF; d.scale.setScalar(i === fadeIdx ? 1 - fadeK * 0.7 : 1); }); return m; }
// a long glove for Mom, covering the forearm and the hand
const GLOVEM = { fab: 'knit', c: '#7a4a8a' };
const gloves = [mom.aL, mom.aR].map(l => { const g = at(rbox(1.08, 1.45, 1.08, GLOVEM, 0.12), 0, -0.62, 0); g.visible = true; l.el.add(g); return g; });
const gloveOn = (on) => gloves.forEach(g => { g.visible = on; });
const resetMarks = () => { MK.forEach(m => { m.g.visible = false; }); gloveOn(true); };
// the arm pose that shows the back of a hand to a camera above and in front
function showHand(c, k = 1) { c.aL.sh.rotation.set(-1.25 * k, 0, -0.1); c.aL.el.rotation.set(-0.6 * k, 0, 0); }

// ---------- the river behind the town, and the old footbridge ----------
const RZ = -50, RX = 56;
const WATERM = M('#3f6f98', { roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.93 });
{ box(430, 0.14, 8, WATERM, 20, 0.08, RZ).castShadow = false;
  for (const dz of [-1, 1]) box(430, 0.3, 2.4, { fab: 'concrete', c: '#6b5a44', bump: 1.5 }, 20, 0.12, RZ + dz * 5.2).castShadow = false;
  const r = rng(61); for (let i = 0; i < 90; i++) { const x = -150 + r() * 330, side = r() > 0.5 ? 1 : -1; const h = 1.6 + r() * 1.6; cyl(0.06, h, '#7a8a52', x, h / 2, RZ + side * (4.6 + r() * 1.4), scene, 5); }
  const DECK = { fab: 'planks', c: '#8a6a44', bump: 1.6 };
  box(6.8, 0.34, 15, DECK, RX, 1.0, RZ);                                                   // deck, top at y 1.17
  for (const sx of [-1, 1]) for (const z of [-6, -2, 2, 6]) box(0.34, 2.0, 0.34, DARKWOOD, RX + sx * 3.3, 0.5, RZ + z);
  for (const sx of [-1, 1]) { box(0.2, 0.2, 14.6, DARKWOOD, RX + sx * 3.3, 2.5, RZ); box(0.18, 0.18, 14.6, DARKWOOD, RX + sx * 3.3, 1.9, RZ); for (const z of [-7, -3.5, 0, 3.5, 7]) box(0.26, 1.7, 0.26, DARKWOOD, RX + sx * 3.3, 2.1, RZ + z); }
}
const DECKY = 1.17;
// the kitten
const KITTEN = new THREE.Group(); scene.add(KITTEN);
{ const FUR = { fab: 'fleece', c: '#8d8f9c', bump: 1.4 }; KITTEN.add(at(rbox(0.7, 0.55, 1.15, FUR, 0.2), 0, 0.5, 0), at(rbox(0.6, 0.5, 0.52, FUR, 0.18), 0, 0.72, 0.68), at(rbox(0.18, 0.26, 0.12, FUR, 0.05), -0.2, 1.08, 0.7), at(rbox(0.18, 0.26, 0.12, FUR, 0.05), 0.2, 1.08, 0.7), at(rbox(0.14, 0.14, 0.8, FUR, 0.06), 0, 0.72, -0.82, 0.5, 0, 0));
  for (const sx of [-1, 1]) { KITTEN.add(at(rbox(0.16, 0.3, 0.16, FUR, 0.06), sx * 0.22, 0.15, 0.4), at(rbox(0.16, 0.3, 0.16, FUR, 0.06), sx * 0.22, 0.15, -0.4)); KITTEN.add(at(rbox(0.07, 0.07, 0.04, '#1b1b22', 0.02), sx * 0.14, 0.78, 0.95)); } KITTEN.visible = false; }

// ---------- Milo and Mochi's bedroom (x 597..633, floor y = 0, back wall z = -10) ----------
const RM = { x0: 597, x1: 633, xc: 615 };
let roomLight = null;
{ const wallp = { fab: 'stripes', c: '#9bb8d9', c2: '#93b0d3', n: 1, ratio: 0.5 }, wains = { fab: 'planks', c: '#efe6d2', bump: 1.2 };
  box(37, 0.4, 28, { fab: 'planks', c: '#9a6a44', bump: 1.6 }, 615, -0.2, 3);
  const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.6, wallp, (xa + xb) / 2, (ya + yb) / 2, -10.3);
  seg(597, 611, 0, 18); seg(619, 633, 0, 18); seg(611, 619, 0, 5); seg(611, 619, 12, 18);
  box(0.6, 18, 28, wallp, 596.7, 9, 3); box(0.6, 18, 28, wallp, 633.3, 9, 3);
  box(14, 3.2, 0.2, wains, 604, 1.6, -9.95); box(14, 3.2, 0.2, wains, 626, 1.6, -9.95); box(8, 3.2, 0.2, wains, 615, 1.6, -9.95);
  for (const x of [611, 619]) box(0.6, 7.6, 1.0, WHITE, x, 8.5, -10.1); box(9.2, 0.6, 1.0, WHITE, 615, 12.1, -10.1); box(9.2, 0.6, 1.4, WHITE, 615, 4.85, -10.0);
  // the view: fog over a dark river valley (painted, far behind the window)
  const t = canvasTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2b3b5c'); gr.addColorStop(0.6, '#5a6d8c'); gr.addColorStop(1, '#8d9db4'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const r = rng(9); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 256, 120 + r() * 120, 50 + r() * 50, 12 + r() * 10, 0, 0, 7); g.fill(); } });
  const view = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.4), new THREE.MeshBasicMaterial({ map: t, fog: false })); view.position.set(615, 8.5, -11.2); scene.add(view);
  // the shutters: open into the room
  for (const sx of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(615 + sx * 4.0, 8.5, -9.6); sh.rotation.y = sx * 1.25; scene.add(sh); box(3.9, 6.9, 0.18, WHITE, -sx * 1.95, 0, 0, sh); box(3.2, 6.2, 0.1, WIN, -sx * 1.95, 0, 0.12, sh); }
  // beds, head to the back wall
  const bed = (x, blanket, pil) => { box(5.0, 1.0, 9.6, DARKWOOD, x, 0.5, -4.8); box(5.0, 3.4, 0.4, DARKWOOD, x, 1.9, -9.5); box(4.4, 0.7, 9.0, '#f4f1e8', x, 1.35, -4.8); rb(4.5, 0.55, 6.6, { fab: 'fleece', c: blanket, bump: 1.4 }, x, 1.9, -2.8, scene, 0.22); rb(3.0, 0.5, 1.7, '#ffffff', x, 1.95, -8.4, scene, 0.2); };
  bed(606, '#ff9ec4'); bed(624, '#4f86d6');
  box(2.6, 2.6, 2.2, DARKWOOD, 615, 1.3, -8.6); cyl(0.7, 0.2, DARKWOOD, 615, 2.7, -8.6, scene, 14); cyl(0.12, 1.2, '#d9a441', 615, 3.4, -8.6, scene, 8); cyl(0.9, 1.0, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.2 }), 615, 4.4, -8.6, scene, 16, 0.55);
  const rug = canvasTex(512, 256, (g) => { g.fillStyle = '#a3262e'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#e7c069'; g.lineWidth = 10; g.strokeRect(18, 18, 476, 220); g.lineWidth = 4; g.strokeRect(38, 38, 436, 180); });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(13, 6.5), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(615, 0.07, 3.4); rm.receiveShadow = true; scene.add(rm);
  roomLight = new THREE.PointLight('#ffd9a0', 0, 90, 1.4); roomLight.position.set(615, 13, 3); scene.add(roomLight); }
// the door of the room (closed, on the right wall) is not needed; Milo's bed and Mochi's bed are the set

// ---------- the sunny street: day mood already exists; one extra: dusk walk uses MOODS.dusk ----------
const DUSKFOG = MOODS.dusk;
registerColliders(mom);
function oreset() { roomLight.intensity = 0; resetMarks(); KITTEN.visible = false; }
