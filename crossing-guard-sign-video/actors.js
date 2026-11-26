// ---------- extra actors for this story ----------
const mom = townie('mom', { skin: SKIN[0], shirt: { fab: 'fleece', c: '#2bb5a6' }, pants: { fab: 'fleece', c: '#2bb5a6' }, shoes: '#ffffff', sole: '#d7dbe6',
  shirtArt: (g) => { g.fillStyle = SKIN[0]; g.beginPath(); g.moveTo(92, 0); g.lineTo(164, 0); g.lineTo(128, 46); g.closePath(); g.fill(); stitch(g, '#bff3ec', (g) => { g.moveTo(88, 0); g.lineTo(128, 52); g.lineTo(168, 0); }); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(158, 78, 52, 30, 5); g.fill(); g.fillStyle = '#e03131'; g.fillRect(180, 82, 8, 22); g.fillRect(173, 89, 22, 8); g.fillStyle = 'rgba(0,60,55,0.25)'; g.beginPath(); g.roundRect(40, 160, 70, 60, 6); g.fill(); },
  dress: ({ neck }) => hairBits(neck, '#6b3f22', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 1.0, 0.5, 0, 0.9, -0.57], [0.95, 0.95, 0.95, 0, 1.2, -0.95], [0.9, 0.4, 0.36, -0.32, 1.2, 0.64, 0, 0, 0.2], [0.7, 0.4, 0.36, 0.4, 1.2, 0.64, 0, 0, -0.2]]) });
ALL.push(mom); mom.root.rotation.order = 'YXZ';
// soft clouds with one shared material so moods can tint them
const CLOUDM = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.5, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false });
{ const rr = rng(5); for (let i = 0; i < 18; i++) { const cx = -300 + rr() * 720, cy = 80 + rr() * 80, cz = -280 - rr() * 120; for (let k = 0; k < 7; k++) { const sp = new THREE.Sprite(CLOUDM); const s = 26 + rr() * 30; sp.scale.set(s * 1.5, s, 1); sp.position.set(cx + (rr() - 0.5) * 60, cy + (rr() - 0.5) * 12, cz); scene.add(sp); } } }
const CLOUDCOL = { day: ['#ffffff', 1], dusk: ['#ffc0b0', 0.9], night: ['#3a4f80', 0.55], storm: ['#2a3550', 0.9], inside: ['#2a3550', 0.5], dawn: ['#ffe0e6', 0.95], rain: ['#7d8798', 0.95] };
// ---------- Miss Dot, the crossing guard: navy sweater, a bright yellow vest with silver stripes, a white cap, grey hair in a bun ----------
const VEST = { fab: 'fleece', c: '#d9f23a', bump: 0.8 }, SILVER = M('#e9eef5', { metalness: 0.55, roughness: 0.25, emissive: '#5a6070', emissiveIntensity: 0.25 });
function vest(body, o = {}) { const g = new THREE.Group(); body.add(g); const w = o.w || 2.06, h = o.h || 1.7, d = o.d || 1.1, y = o.y ?? 1.05;
  g.add(at(rbox(w, h, d, VEST, 0.1), 0, y, 0)); for (const yy of [y - h * 0.28, y + h * 0.05]) g.add(at(rbox(w + 0.03, 0.16, d + 0.03, SILVER, 0.04), 0, yy, 0));
  const vn = decal(canvasTex(256, 256, (g2) => { g2.fillStyle = o.under || '#2b3f73'; g2.beginPath(); g2.moveTo(70, 0); g2.lineTo(186, 0); g2.lineTo(128, 120); g2.closePath(); g2.fill(); }), 1.0, 1.0); vn.position.set(0, y + h / 2 - 0.5, d / 2 + 0.018); g.add(vn); return g; }
const dot = townie('dot', { skin: '#a8704a', shirt: { fab: 'knit', c: '#2b3f73' }, cuff: { fab: 'rib', c: '#22325c' }, pants: { fab: 'fleece', c: '#2b2d42' }, shoes: '#1b1b22', sole: '#3a3d4d',
  dress: ({ body, neck }) => { vest(body); hairBits(neck, '#c9ccd6', [[1.62, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 0.8, 0.5, 0, 1.0, -0.56], [0.8, 0.7, 0.6, 0, 1.25, -0.95]]);
    const cap = { fab: 'fleece', c: '#f4f4f4' }; neck.add(at(rbox(1.62, 0.45, 1.56, cap, 0.2), 0, 1.5, 0), at(rbox(1.5, 0.12, 0.8, '#2b3f73', 0.05), 0, 1.3, 0.95), at(rbox(0.7, 0.26, 0.06, '#d9f23a', 0.03), 0, 1.5, 0.79)); } });
ALL.push(dot); dot.root.rotation.order = 'YXZ';
// Milo's vest (Miss Dot's spare: way too big for him) and the grip points where a hand holds the sign
const MVEST = vest(milo.body, { w: 2.08, h: 2.0, y: 0.82, d: 1.14, under: '#ff8a1f' }); MVEST.visible = false;
for (const c of [dot, milo]) { c.grip = new THREE.Object3D(); c.grip.position.set(0, -0.85, 0); c.aR.el.add(c.grip); c.gripL = new THREE.Object3D(); c.gripL.position.set(0, -0.85, 0); c.aL.el.add(c.gripL); }
