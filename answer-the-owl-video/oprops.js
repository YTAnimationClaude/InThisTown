// ====================== YOU MUST ANSWER THE OWL: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
const SOFT = [];                       // soft things the collision checker ignores: balloons, strings, tags, blankets, pillows
const DYNP = [];                       // solid props that move or hide: checked only while visible
const Y_UP = new THREE.Vector3(0, 1, 0);
// a label whose text is measured first, so it can never run past the border
function fitLabel(text, w, h, opts = {}) { const W2 = 1024, H2 = Math.round(1024 * h / w), g = document.createElement('canvas').getContext('2d'); g.font = '900 100px Cap, sans-serif'; const lines = text.split('\n'), mw = Math.max(...lines.map(l => g.measureText(l).width));
  return label(text, w, h, { ...opts, fs: Math.min(H2 / lines.length * 0.62, (W2 - 190) * 100 / mw) }); }
// two-sided card (a tag on a string): text on both faces, a thin white body between them
function card(text, w, h, o = {}) { const g = new THREE.Group(); const f = fitLabel(text, w, h, o); f.position.z = 0.016; const b = fitLabel(text, w, h, o); b.rotation.y = PI; b.position.z = -0.016; g.add(f, b, at(rbox(w, h, 0.026, o.bg || '#fffdf2', 0.01), 0, 0, 0)); g.traverse(m => { if (m.isMesh) m.castShadow = false; }); return g; }


// ---------- MOCHI AND MILO'S BEDROOM (from the balloon episode) (far off at x 790..812, z 388..404): two beds, a window on the night ----------
const BR = { x: 801, z0: 388, z1: 404, x0: 789, x1: 813, ceil: 13.5, top: 2.25 };
const BEDS = { mochi: 795.2, milo: 806.8 };
{ const WP = { fab: 'stripes', c: '#3d4f86', c2: '#384a80', n: 1, ratio: 0.5 };
  box(26, 0.4, 20, { fab: 'planks', c: '#8a5a34', bump: 1.6 }, BR.x, -0.2, 396); box(26, 0.4, 20, '#f4ecdc', BR.x, BR.ceil + 0.2, 396).castShadow = false;
  // back wall with a window (x 798.4..803.6, y 5.2..10.4)
  const bw = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.5, WP, (xa + xb) / 2, (ya + yb) / 2, BR.z0 - 0.25); bw(BR.x0, 798.4, 0, BR.ceil); bw(803.6, BR.x1, 0, BR.ceil); bw(798.4, 803.6, 0, 5.2); bw(798.4, 803.6, 10.4, BR.ceil);
  for (const x of [798.25, 803.75]) box(0.4, 5.6, 0.8, WHITE, x, 7.8, BR.z0 - 0.1); box(5.9, 0.4, 0.8, WHITE, 801, 10.6, BR.z0 - 0.1); box(6.4, 0.35, 1.3, WHITE, 801, 5.05, BR.z0 + 0.1); box(5.2, 0.16, 0.3, WHITE, 801, 9.3, BR.z0 - 0.3); box(6.0, 0.3, 1.7, WHITE, 801, 5.0, BR.z0 - 1.05);
  for (const s of [-1, 1]) box(0.5, BR.ceil, 20, WP, s < 0 ? BR.x0 - 0.25 : BR.x1 + 0.25, BR.ceil / 2, 396); box(26, BR.ceil, 0.5, WP, BR.x, BR.ceil / 2, BR.z1 + 0.5);
  box(25.8, 1.0, 0.2, '#efe6d2', BR.x, 0.5, BR.z0 + 0.06).castShadow = false;
  // the night outside the window: a painted sky well behind the glass
  const nt = canvasTex(1024, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#060b22'); gr.addColorStop(0.7, '#14275a'); gr.addColorStop(1, '#22407a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); const r = rng(12);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1.5 + r() * 3; g.fillRect(r() * 1024, r() * 760, s, s); }
    g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(300, 300, 70, 0, 7); g.fill(); g.fillStyle = 'rgba(150,160,180,0.85)'; for (const [x, y, rr] of [[600, 420, 90], [700, 400, 110], [800, 430, 85], [690, 470, 100]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    g.fillStyle = '#0a1430'; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 880 - 60 * Math.sin(x * 0.006) - 30 * Math.sin(x * 0.02)); g.lineTo(1024, 1024); g.fill(); });
  const np = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: nt, fog: false })); np.position.set(801, 8, BR.z0 - 9); scene.add(np);
  // curtains, rug, frames, nightstand with a lamp
  for (const s of [-1, 1]) rb(1.2, 6.2, 0.3, { fab: 'stripes', c: '#ffd9a0', c2: '#f7c98a', n: 5 }, 801 + s * 3.4, 7.6, BR.z0 + 0.35, scene, 0.1);
  const rug = canvasTex(512, 256, (g) => { g.fillStyle = '#2f9d8f'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#ffd43b'; g.lineWidth = 12; g.strokeRect(20, 20, 472, 216); g.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(70 + i * 62, 128, 16, 0, 7); g.fill(); } });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(6, 9), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(801, 0.03, 396); rm.receiveShadow = true; scene.add(rm);
  box(2.6, 2.4, 2.0, DARKWOOD, 801, 1.2, BR.z0 + 1.4); cyl(0.5, 0.25, '#d9a441', 801, 2.53, BR.z0 + 1.4, scene, 16); cyl(0.1, 1.2, '#d9a441', 801, 3.2, BR.z0 + 1.4, scene, 8); cyl(0.8, 1.0, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.4 }), 801, 4.2, BR.z0 + 1.4, scene, 16, 0.5);
  [[791.6, 8.5, 2.2, 2.6, '#ffd9a0'], [810.2, 8.2, 2.6, 2.0, '#a8d8ea']].forEach(([x, y, w, h, c]) => { box(w + 0.4, h + 0.4, 0.2, DARKWOOD, x, y, BR.z0 + 0.1); box(w, h, 0.1, c, x, y, BR.z0 + 0.22); });
  // the beds: frame, mattress, pillow, blanket (mattress top at BR.top)
  for (const [nm, x, col] of [['mochi', BEDS.mochi, '#ff9ec4'], ['milo', BEDS.milo, '#5f8fe0']]) { const z0 = BR.z0 + 0.5;
    box(5.0, 4.6, 0.4, DARKWOOD, x, 2.3, z0); box(5.0, 2.2, 0.4, DARKWOOD, x, 1.1, z0 + 8.4); for (const s of [-1, 1]) box(0.3, 0.9, 8.0, DARKWOOD, x + s * 2.35, 1.0, z0 + 4.2);
    const mt = box(4.4, 0.8, 8.0, '#f4f1e8', x, 1.85, z0 + 4.2); SOFT.push(mt); } }
const BLANKET = {}, PILLOW = {};
for (const [nm, x, col] of [['mochi', BEDS.mochi, '#ff9ec4'], ['milo', BEDS.milo, '#5f8fe0']]) {
  const p = rb(3.2, 0.5, 1.5, '#ffffff', x, BR.top + 0.18, BR.z0 + 1.55, scene, 0.22); SOFT.push(p); PILLOW[nm] = p;
  const b = rb(4.7, 1.5, 6.0, { fab: 'knit', c: col, bump: 1.4 }, x, BR.top + 0.7, BR.z0 + 5.6, scene, 0.3); SOFT.push(b); BLANKET[nm] = b; }
const bedLight = new THREE.PointLight('#ffc27a', 0, 40, 1.4); bedLight.position.set(801, 6.5, BR.z0 + 3); scene.add(bedLight);
const fillLight = new THREE.PointLight('#9fb4ff', 0, 40, 1.2); fillLight.position.set(803, 9, 400); scene.add(fillLight);            // moonlight fill from the room's front, so faces read
// blanket coverage: where it starts (toward the head) and its height; a lying body sits under it
function blanket(nm, zHead, h = 1.5) { const b = BLANKET[nm], zEnd = BR.z0 + 8.6; b.visible = true; b.scale.z = (zEnd - zHead) / 6.0; b.position.z = (zEnd + zHead) / 2; b.scale.y = h / 1.5; b.position.y = BR.top - 0.05 + h / 2; }
const PANE = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 5.0), new THREE.MeshStandardMaterial({ color: '#cfe2ff', transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.2, depthWrite: false })); PANE.position.set(801, 7.8, BR.z0 - 0.58); scene.add(PANE);   // glass, so the owl can tap on it
// the bedside clock on the nightstand (shows the time a shot asks for)
const CLOCK = new THREE.Group(); CLOCK.position.set(800.0, 2.4, BR.z0 + 1.9); scene.add(CLOCK); CLOCK.add(at(rbox(1.0, 0.62, 0.42, '#2b2d42', 0.08), 0, 0.31, 0));
const CLOCKF = {}; for (const tm of ['11:58', '12:00', '3:00']) { const l = label(tm, 0.82, 0.44, { bg: '#10121a', fg: '#ff5a4a', fs: 300 }); l.position.set(0, 0.32, 0.215); l.visible = false; CLOCK.add(l); CLOCKF[tm] = l; }
const clockAt = (tm) => { for (const k in CLOCKF) CLOCKF[k].visible = k === tm; };

// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.bed = { ...MOODS.night, hs: '#7f96d8', hg: '#2a2438', hi: 1.15, si: 0.2, ex: 1.08 }; CLOUDCOL.bed = CLOUDCOL.night;
MOODS.morning = { ...MOODS.dawn, hi: 1.85, si: 3.1, ex: 1.02 }; CLOUDCOL.morning = CLOUDCOL.dawn;
MOODS.fair = { ...MOODS.day, hi: 2.0, si: 3.6 }; CLOUDCOL.fair = CLOUDCOL.day;
[walker, mail, gran, milo, zara, dash, mom, mochi].forEach(registerColliders);
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.visible = false; scene.add(SUN1);
function oreset() { bedLight.intensity = 0; fillLight.intensity = 0; SUN1.visible = false; disguise(false, false); WK.hand.visible = false; clockAt('');
  for (const nm in BLANKET) { BLANKET[nm].visible = true; BLANKET[nm].scale.set(1, 1, 1); BLANKET[nm].position.y = BR.top + 0.7; BLANKET[nm].position.z = BR.z0 + 5.6; } for (const nm in PILLOW) { const p = PILLOW[nm]; p.position.set(BEDS[nm], BR.top + 0.18, BR.z0 + 1.55); p.rotation.set(0, 0, 0); }
  owlReset(); }
