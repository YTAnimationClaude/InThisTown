// ====================== ONE SHOE ON THE DOORSTEP: the shoes, Milo's doorway, the light under the door, the footprints ======================
// a shoe: origin at the middle of the sole's underside, toe toward +z; every part is a rounded box, so it reads from above and from the side
function mkShoe(kind) {
  const g = new THREE.Group(), add = (w, h, d, m, x, y, z, r = 0.1, rx = 0, ry = 0, rz = 0) => { const o = at(rbox(w, h, d, m, r), x, y, z, rx, ry, rz); g.add(o); return o; };
  const hole = M('#1b1b22', { roughness: 0.95 });
  // high heel collar at the back, a lower rounded toe box in front, the tongue sloping down between them: reads as a shoe from the side and from above
  const shoe = (up, sole, lace, stripe, s = 1, heel = 0.56) => { const k = s; add(1.06 * k, 0.14 * k, 1.38 * k, sole, 0, 0.07 * k, 0, 0.06 * k); add(1.0 * k, heel * k, 0.66 * k, up, 0, (0.14 + heel / 2) * k, -0.34 * k, 0.2 * k);
    add(0.98 * k, 0.36 * k, 0.8 * k, up, 0, 0.32 * k, 0.26 * k, 0.17 * k); add(0.52 * k, 0.1 * k, 0.6 * k, up, 0, (0.14 + heel - 0.1) * k, 0.08 * k, 0.04 * k, 0.32);
    add(0.62 * k, 0.04 * k, 0.44 * k, hole, 0, (0.155 + heel) * k, -0.37 * k, 0.02 * k); add(1.0 * k, 0.16 * k, 0.28 * k, sole, 0, 0.19 * k, 0.56 * k, 0.07 * k);
    for (let i = 0; i < 3; i++) add(0.58 * k, 0.05 * k, 0.08 * k, lace, 0, (0.14 + heel - 0.03 - i * 0.045) * k, (0.0 + i * 0.13) * k, 0.02 * k, 0.32);
    if (stripe) add(1.02 * k, 0.12 * k, 0.74 * k, stripe, 0, 0.38 * k, -0.14 * k, 0.05 * k); };
  if (kind === 'milo') shoe('#f4f4f4', '#e2e2ea', '#ff8a1f', '#ff8a1f');
  if (kind === 'mom') shoe('#ffffff', '#cfd4e0', '#2bb5a6', '#2bb5a6');
  if (kind === 'mochi') { shoe('#ff8fc0', '#ffffff', '#ffffff', '#ffffff', 0.72); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 1), M('#ffd43b')); b.position.set(0, 0.42, 0.12); g.add(b); }
  if (kind === 'mail') shoe(M('#1b1b22', { roughness: 0.35 }), '#3a1a12', '#5b6478', null, 1, 0.46);
  if (kind === 'nana') { shoe(M('#8a2f3f', { roughness: 0.4 }), '#3a1a12', '#ffd43b', null, 0.82, 0.42); add(0.3, 0.26, 0.26, '#3a1a12', 0, 0.13, -0.42, 0.05); }
  if (kind === 'slipper') { const F = { fab: 'fleece', c: '#b06ad9', bump: 2 }; add(1.04, 0.12, 1.34, '#8a48b8', 0, 0.06, 0, 0.05); add(1.0, 0.38, 0.86, F, 0, 0.29, 0.2, 0.18); add(0.98, 0.14, 0.5, F, 0, 0.18, -0.4, 0.06);
    add(0.74, 0.04, 0.42, '#f3d9ff', 0, 0.14, -0.36, 0.02); const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), M('#ffd9f2', { flatShading: true })); p.position.set(0, 0.5, 0.36); p.castShadow = true; g.add(p); }
  if (kind === 'boot') { const B = { fab: 'fleece', c: '#8a5530', bump: 1.4 }, D = '#5a3420', LC = '#e3c88a'; add(1.16, 0.2, 1.66, '#3a2414', 0, 0.1, 0.06, 0.07); add(0.9, 0.24, 0.5, '#3a2414', 0, 0.12, -0.5, 0.06);
    add(1.08, 0.44, 1.56, B, 0, 0.42, 0.06, 0.21); add(1.0, 0.32, 0.5, D, 0, 0.38, 0.62, 0.15);                                                     // the foot, with a darker toe cap
    add(1.0, 1.06, 0.86, B, 0, 1.08, -0.32, 0.2); add(1.08, 0.18, 0.94, D, 0, 1.58, -0.32, 0.07); add(0.74, 0.05, 0.58, hole, 0, 1.68, -0.32, 0.02);   // the shaft, its folded cuff and the opening
    add(0.2, 0.5, 0.1, D, 0, 1.78, -0.8, 0.04);                                                                                                       // pull loop at the back
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) add(0.5, 0.05, 0.05, LC, 0, 0.78 + k * 0.22, 0.12, 0.02, 0, 0, s * 0.45); }                  // criss-cross laces up the front
  if (kind === 'grey') { const G = { fab: 'fleece', c: '#8b8d93', bump: 2.4, rough: 1 }; shoe(G, '#4f5058', '#b3a786', null, 1.05);
    for (const [x, z, w] of [[0.54, 0.22, 0.4], [-0.54, -0.2, 0.36]]) add(0.03, 0.16, w, '#5e5f66', x, 0.34, z, 0.01);                          // scuffs on both sides
    const LC = '#a89c7a', pts = [[0.3, 0.6, 0.12], [0.6, 0.36, 0.2], [0.74, 0.05, 0.3], [0.95, 0.03, 0.46], [1.15, 0.03, 0.36], [1.3, 0.03, 0.52]];   // the long, dirty lace: from the knot, down the side, across the boards
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0, z0] = pts[i], [x1, y1, z1] = pts[i + 1], dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.hypot(dx, dy, dz);
      const m = rbox(0.07, 0.05, L + 0.05, LC, 0.02); m.position.set((x0 + x1) / 2, (y0 + y1) / 2 + 0.025, (z0 + z1) / 2); m.lookAt(x1, y1 + 0.025, z1); g.add(m); }
    add(0.09, 0.07, 0.14, '#5e5f66', 1.31, 0.05, 0.54, 0.02); }
  return g;
}
const PORCHY = 1.212;                                        // porch boards (1.2) plus a hair, so no sole is coplanar with them
const MZ = -16.85, MSLOT = (i) => i === 4 ? -20.75 : -24 + (i - 2) * 1.25;      // Milo's step: a row of five places in front of the doormat
const SH = { mom: mkShoe('mom'), gran: mkShoe('slipper'), mochi: mkShoe('mochi'), milo: mkShoe('milo'), grey: mkShoe('grey'), milo2: mkShoe('milo'),
  boot: mkShoe('boot'), mail: mkShoe('mail'), nana: mkShoe('nana'), c1: mkShoe('mom'), c2: mkShoe('boot'), c3: mkShoe('mochi') };
Object.values(SH).forEach(s => scene.add(s));
const placeShoe = (s, x, z, ry = 0, y = PORCHY) => put(s, x, y, z, ry);
// which shoes stand on which step: 'night' = everyone's (Milo's too), 'missing' = Milo took his in, 'grey' = the grey one in his place, 'five' = his back out beside it
function steps(state, others = true) { Object.values(SH).forEach(s => s.visible = false); if (!state) return;
  const mine = { night: ['mom', 'gran', 'mochi', 'milo'], missing: ['mom', 'gran', 'mochi'], grey: ['mom', 'gran', 'mochi', 'grey'], five: ['mom', 'gran', 'mochi', 'grey', 'milo2'] }[state];
  mine.forEach((k, i) => placeShoe(SH[k], MSLOT(i), MZ, k === 'grey' ? 0.1 : (i - 1.5) * 0.04));
  if (others) { placeShoe(SH.boot, -74, MZ + 0.1, 0.05); placeShoe(SH.mail, -50.7, MZ, -0.04); placeShoe(SH.nana, -49.3, MZ, 0.06); placeShoe(SH.c1, 169.3, MZ, 0); placeShoe(SH.c2, 170.7, MZ - 0.1, 0); }
}
// shoes held by the heel collar in a closed fist (the hand is the end of the forearm, el-local y -0.85); the shoe hangs toe down, its flat side to the leg
function heldShoe(kind) { const h = new THREE.Group(), s = mkShoe(kind); s.rotation.x = PI / 2; s.position.set(0, -0.62, -0.26); h.add(s); h.rotation.y = PI / 2; h.position.set(0, -1.12, 0); h.visible = false; return h; }
const HELD = { milo: heldShoe('milo'), grey: heldShoe('grey'), greyL: heldShoe('grey'), mom: heldShoe('mom') };
milo.aR.el.add(HELD.milo); milo.aR.el.add(HELD.grey); milo.aL.el.add(HELD.greyL); mom.aR.el.add(HELD.mom);
// the grey shoe on Milo's right foot: a little bigger than the foot all round, so it encloses it
const FOOT = mkShoe('grey'); FOOT.position.set(0, -0.31, 0.06); FOOT.visible = false; milo.lR.ft.add(FOOT);

// ---------- Milo's front door from outside: an inward-opening door is shown as the doorway with the room behind it ----------
const doorwayTex = (night) => canvasTex(256, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); if (night) { gr.addColorStop(0, '#0b1020'); gr.addColorStop(1, '#1c2440'); } else { gr.addColorStop(0, '#f3e2c0'); gr.addColorStop(1, '#d9c49a'); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512); g.fillStyle = night ? '#2a2330' : '#9a6a44'; g.fillRect(0, 400, 256, 112); g.fillStyle = night ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.12)'; for (let y = 412; y < 512; y += 22) g.fillRect(0, y, 256, 3);
  g.fillStyle = night ? '#5a3418' : '#ff8a1f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(46, 40); g.lineTo(46, 470); g.lineTo(0, 512); g.closePath(); g.fill();                              // the open door, edge on
  g.fillStyle = night ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.18)'; g.fillRect(46, 0, 14, 512); if (!night) { g.fillStyle = '#c96f6f'; g.fillRect(70, 430, 150, 60); } });
const DOORWAY = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 6.6), new THREE.MeshStandardMaterial({ map: doorwayTex(false), roughness: 0.9 }));
const DW_DAY = DOORWAY.material, DW_NIGHT = new THREE.MeshBasicMaterial({ map: doorwayTex(true), fog: false });
DOORWAY.position.set(-24, 4.5, -19.97); DOORWAY.visible = false; scene.add(DOORWAY);
function miloDoorOpen(open, night = false) { H_MILO.door.visible = !open; DOORWAY.visible = open; DOORWAY.material = night ? DW_NIGHT : DW_DAY; }
// the porch light of Milo's house (a real light, so the shoes are lit warm at night)
const porchLight = new THREE.PointLight('#ffc27a', 0, 22, 1.5); porchLight.position.set(-21.6, 6.0, -18.4); scene.add(porchLight);
// two footprints pressed into the doormat (they are the grey shoe's shape)
const PRINTS = new THREE.Group(); PRINTS.position.set(-24, 1.216, -18.55); scene.add(PRINTS);
{ const t = canvasTex(128, 192, (g) => { g.fillStyle = 'rgba(40,26,14,0.55)'; g.beginPath(); g.ellipse(64, 60, 44, 54, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(64, 150, 34, 36, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(40,26,14,0.3)'; for (let y = 24; y < 110; y += 16) g.fillRect(30, y, 68, 5); });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.4), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.set(-PI / 2, 0, PI + s * 0.06); m.position.set(s * 0.62, 0, s * 0.12); m.receiveShadow = true; PRINTS.add(m); } }
PRINTS.visible = false;
function prints(k) { PRINTS.visible = k > 0; PRINTS.children.forEach((m, i) => { m.material.opacity = Math.max(0, Math.min(1, k * 2 - i)); }); }

// ---------- inside, at midnight: the light under the front door, and two shadows standing in it ----------
const GAP = 0.34;                                                      // the door is lifted this much in the night shots, so the porch light shows under it
const GAPGLOW = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.0), new THREE.MeshBasicMaterial({ color: '#ffc46a', fog: false })); GAPGLOW.position.set(391.5, 0.4, -8.5); scene.add(GAPGLOW);
const SPILL = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.2), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,190,100,0.75)'); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
SPILL.rotation.x = -PI / 2; SPILL.position.set(391.5, 0.06, -6.25); scene.add(SPILL); SPILL.renderOrder = 1;
const FEET = [-1, 1].map(s => { const g = new THREE.Group(); scene.add(g);
  const m1 = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.9), new THREE.MeshBasicMaterial({ color: '#0a0806', fog: false })); m1.position.set(0, 0.4, -8.46); g.add(m1);    // against the glow, in the gap
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.6), new THREE.MeshBasicMaterial({ map: canvasTex(64, 128, (c) => { const gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,0.95)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 128); }), transparent: true, depthWrite: false, fog: false }));
  sh.rotation.x = -PI / 2; sh.position.set(0, 0.07, -6.4); sh.scale.set(1.05, 1.25, 1); sh.renderOrder = 2; g.add(sh); g.userData.s = s; return g; });
// k: how far the two shadows have come into the light (0 = gone, 1 = standing at the door); dx slides them sideways as they leave
function nightDoor(on, k = 0, dx = 0) { inDoor.position.y = on ? GAP : 0; GAPGLOW.visible = SPILL.visible = on; FEET.forEach(f => { f.visible = on && k > 0.01; f.position.set(391.5 + f.userData.s * 0.75 + dx, 0, 0); f.scale.setScalar(1); f.children.forEach(m => { if (m.material.transparent) m.material.opacity = k; else m.visible = k > 0.5; }); }); }
// a second hand on the wall clock, ticking
const SECH = new THREE.Group(); SECH.position.set(404, 12.4, -7.64); scene.add(SECH); box(0.07, 1.05, 0.04, '#d81b1b', 0, 0.42, 0, SECH).castShadow = false; cyl(0.12, 0.06, '#d81b1b', 0, 0, 0.01, SECH, 12).rotation.x = PI / 2;
const tickAt = (t) => { SECH.rotation.z = -Math.floor(t * 1.4) * TAU / 60; };
// Mochi asleep in the armchair, with z's rising
const ZZ = [0, 1, 2].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { g.font = '900 110px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1b2440'; g.strokeText('z', 64, 64); g.fillStyle = '#ffffff'; g.fillText('z', 64, 64); }), transparent: true, depthWrite: false, fog: false })); s.visible = false; scene.add(s); return s; });
function zzz(x, y, z, t) { ZZ.forEach((s, i) => { const p = ((t * 0.45 + i / 3) % 1); s.visible = true; s.position.set(x + 0.4 + p * 1.2, y + p * 2.4, z); s.scale.setScalar(0.5 + p * 0.6); s.material.opacity = Math.min(1, 4 * (1 - p)) * Math.min(1, p * 5); }); }
// ---------- moods for this story ----------
MOODS.midnight = { ...MOODS.night, win: '#1d2a4a', wi: 0.3, li: 2.4 }; CLOUDCOL.midnight = CLOUDCOL.night;
MOODS.nightin = { ...MOODS.night, hs: '#7a94de', hg: '#3a3448', hi: 1.2, si: 0.75, win: '#24407a', wi: 0.7, ex: 1.15 }; CLOUDCOL.nightin = CLOUDCOL.night;
MOODS.dawnin = { ...MOODS.dawn, hs: '#ffd8c8', hi: 1.6, si: 1.6 }; CLOUDCOL.dawnin = CLOUDCOL.dawn;
DYNP.push(...Object.values(SH), H_MILO.door, DOORWAY, PRINTS, ...FEET, GAPGLOW, SPILL, SECH);
function sreset() { porchLight.position.set(-21.6, 6.0, -18.4); steps(null); Object.values(HELD).forEach(h => h.visible = false); FOOT.visible = false; miloDoorOpen(false); porchLight.intensity = 0; prints(0); nightDoor(false); SECH.rotation.z = 0; ZZ.forEach(s => s.visible = false); miloSign.visible = false; }
