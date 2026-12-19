// ====================== ONE HALL PASS: the school hallway (borrowed from The Class Photo, signs rewritten), the notice board, and older props ======================
// The hallway is a set far from town: x 696..764, z -9..9, floor y = 0. Lockers on the north wall (z = -9), the photo board on the south wall (z = +9),
// a staircase at the east end rising towards +x. Everything here is either a static set (put on the far-set layer at the end) or a prop in PHP (reset every frame).
const PHP = [], PHS = [];                                                   // dynamic props / static set pieces
const hs = (o) => { PHS.push(o); return o; };
const HX0 = 696, HX1 = 764, HZ = 9, HCEIL = 17.5, STX = 744;               // corridor ends, half width, ceiling, foot of the stairs
const HCREAM = '#f3ead2', HSAGE = '#6fa8a0', LOCK = '#2a74f0';
// ---------- floor (tiled: one big plane dropped out for a frame once), walls, ceiling ----------
{ const t = canvasTex(256, 256, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#e9e2cf' : '#c9d8e8'; g.fillRect(i * 128, j * 128, 128, 128); }
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 3; for (let k = 0; k <= 256; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); } const r = rng(5); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.05})`; g.fillRect(r() * 256, r() * 256, 2, 2); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((HX1 - HX0) / 4, HZ * 2 / 4);
  const m = new THREE.Mesh(new THREE.BoxGeometry(HX1 - HX0 + 1, 0.4, HZ * 2 + 1, 34, 1, 10), [M('#b9b4a5'), M('#b9b4a5'), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }), M('#b9b4a5'), M('#b9b4a5'), M('#b9b4a5')]);
  m.position.set((HX0 + HX1) / 2, -0.2, 0); m.receiveShadow = true; scene.add(m); hs(m); }
const hwall = (w, h, d, c, x, y, z) => hs(nos(box(w, h, d, c, x, y, z)));
hwall(HX1 - HX0 + 1.2, HCEIL, 0.6, HCREAM, (HX0 + HX1) / 2, HCEIL / 2, -HZ - 0.3); hwall(HX1 - HX0 + 1.2, HCEIL, 0.6, HCREAM, (HX0 + HX1) / 2, HCEIL / 2, HZ + 0.3);
hwall(0.6, HCEIL, HZ * 2 + 1.2, HCREAM, HX0 - 0.3, HCEIL / 2, 0); hwall(0.6, HCEIL, HZ * 2 + 1.2, HCREAM, HX1 + 0.3, HCEIL / 2, 0);
hwall(HX1 - HX0, 2.6, 0.2, HSAGE, (HX0 + HX1) / 2, 1.3, HZ - 0.1); hwall(720.6 - HX0, 2.6, 0.2, HSAGE, (HX0 + 720.6) / 2, 1.3, -HZ + 0.1); hwall(0.2, 2.6, HZ * 2, HSAGE, HX0 + 0.1, 1.3, 0);                      // dado strip (south and west; the lockers cover the north wall)
const HCM = M('#f6f3ea', { emissive: '#ece6d6', emissiveIntensity: 0.55 }); hwall(HX1 - HX0 + 1.2, 0.5, HZ * 2 + 1.2, HCM, (HX0 + HX1) / 2, HCEIL + 0.25, 0);   // lit from below it would turn green                                                  // ceiling
const HLM = M('#fffbe8', { emissive: '#fff3c4', emissiveIntensity: 0.9 }), HCEILM = []; for (let x = HX0 + 5; x < HX1 - 2; x += 9) { const l = hs(nos(box(4.2, 0.12, 1.6, HLM, x, HCEIL - 0.07, 0))); l.receiveShadow = false; }
// ---------- lockers along the north wall (x 721..742) ----------
{ const LX0 = 721, LX1 = 742, LZ = -HZ, D = 1.2, LH = 7.6; hwall(LX1 - LX0, 0.35, D, '#2b2d42', (LX0 + LX1) / 2, 0.175, LZ + D / 2);
  hs(box(LX1 - LX0, LH - 0.35, D, M('#1f55b8', { roughness: 0.5 }), (LX0 + LX1) / 2, 0.35 + (LH - 0.35) / 2, LZ + D / 2)); hs(box(LX1 - LX0 + 0.3, 0.3, D + 0.2, '#1b3f8a', (LX0 + LX1) / 2, LH + 0.15, LZ + D / 2 + 0.05));
  const VENT = M('#173a7a'), HAND = M('#d7dbe6', { metalness: 0.6, roughness: 0.3 }); let i = 0;
  for (let x = LX0 + 0.8; x < LX1 - 0.5; x += 1.6, i++) { const fz = LZ + D; hs(box(1.48, LH - 0.6, 0.06, M(i % 7 === 3 ? '#e03131' : LOCK, { roughness: 0.45 }), x, 0.35 + (LH - 0.6) / 2 + 0.1, fz + 0.04));
    for (let k = 0; k < 3; k++) hs(box(0.9, 0.09, 0.04, VENT, x, LH - 1.0 - k * 0.3, fz + 0.09)); hs(box(0.12, 0.6, 0.1, HAND, x + 0.5, 3.9, fz + 0.12)); hs(box(0.5, 0.3, 0.04, '#fffdf2', x, LH - 2.2, fz + 0.09)); } }
// ---------- south wall: two classroom doors, posters, the photo board ----------
function hdoor(x, txt) { const z = HZ - 0.02; hs(box(4.4, 8.8, 0.3, { fab: 'planks', c: '#c98a4b', bump: 1.2 }, x, 4.4, z - 0.12)); for (const s of [-1, 1]) hs(box(0.5, 9.4, 0.5, WHITE, x + s * 2.45, 4.7, z - 0.2)); hs(box(5.4, 0.5, 0.5, WHITE, x, 9.15, z - 0.2));
  hs(box(1.5, 2.2, 0.06, WIN, x, 6.2, z - 0.3)); hs(rb(0.34, 0.34, 0.34, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), x - 1.5, 4.2, z - 0.45, scene, 0.14));
  const s = sign(txt, 3.2, 1.2, { fg: '#2a74f0' }); s.position.set(x, 10.4, z - 0.12); s.rotation.y = PI; scene.add(s); hs(s); }
hdoor(703, 'ROOM 3'); hdoor(737, 'ROOM 4');
{ hs(box(4.8, 4.4, 0.14, '#c2185b', 730.4, 6.6, HZ - 0.08)); const p = label('HALL PASS\nREQUIRED\nNO EXCEPTIONS', 4.6, 4.2, { bg: '#fffdf2', fg: '#c2185b', border: '#c2185b' }); p.position.set(730.4, 6.6, HZ - 0.16); p.rotation.y = PI; scene.add(p); hs(p);
  const q = sign('NO RUNNING\nON THE STAIRS', 4.2, 2.4, { fg: '#c81e1e' }); q.position.set(745.6, 10.6, HZ - 0.1); q.rotation.y = PI; scene.add(q); hs(q);
  const r2 = sign('LOST\n& FOUND', 3.0, 2.0, { fg: '#2f9d55' }); r2.position.set(709.0, 8.6, HZ - 0.1); r2.rotation.y = PI; scene.add(r2); hs(r2); }
// the board: cork, a header, and the photo in a white mat (facing -z, into the hallway)
const BX = 719, BY = 7.0, BZ = HZ - 0.1, PW = 9.6, PH = 6.4;
hs(box(13.0, 9.6, 0.3, { fab: 'knit', c: '#b98a5a', bump: 0.6 }, BX, BY, BZ - 0.15)); hs(box(13.4, 0.36, 0.5, DARKWOOD, BX, BY - 4.95, BZ - 0.25)); hs(box(13.4, 0.36, 0.5, DARKWOOD, BX, BY + 4.95, BZ - 0.25));
for (const s of [-1, 1]) hs(box(0.36, 10.26, 0.5, DARKWOOD, BX + s * 6.68, BY, BZ - 0.25));
{ hs(box(8.8, 1.9, 0.14, '#2a74f0', BX, BY + 6.2, BZ - 0.08)); const h = label('NOTICES', 8.4, 1.5, { bg: '#fffdf2', fg: '#2a74f0', border: '#2a74f0' }); h.position.set(BX, BY + 6.2, BZ - 0.16); h.rotation.y = PI; scene.add(h); hs(h); }
hs(box(PW + 0.6, PH + 0.6, 0.06, '#a87a4c', BX, BY - 0.35, BZ - 0.33));
const PCV = document.createElement('canvas'); PCV.width = 2400; PCV.height = 1600; const PTX = new THREE.CanvasTexture(PCV); PTX.colorSpace = THREE.SRGBColorSpace; PTX.anisotropy = 8;
const PHOTO = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: PTX, roughness: 0.5, emissive: '#ffffff', emissiveMap: PTX, emissiveIntensity: 0.18 }));
PHOTO.position.set(BX, BY - 0.35, BZ - 0.37); PHOTO.rotation.y = PI; scene.add(PHOTO); hs(PHOTO);
if (false) for (const [dx, dy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), M(['#e03131', '#ffd43b', '#2f9d55', '#2a74f0'][(dx + 1) / 2 + (dy + 1)], { roughness: 0.3 })); p.position.set(BX + dx * (PW / 2 + 0.05), BY - 0.35 + dy * (PH / 2 + 0.05), BZ - 0.42); scene.add(p); hs(p); }
// ---------- the photo itself, drawn: the class in front of the lockers. kind: base | june | pip | mochi | nodash | thumb ----------
const PCAST = [ // name, skin, hair, shirt, x (0..1), row (0 back / 1 front)
  ['PELL', '#c68b5f', '#3a2a1c', '#d9483b', 0.12, 0], ['ZARA', '#ffd9b8', '#ffd166', '#8f5bff', 0.32, 0], ['DASH', '#8d5a3c', '#1c1410', '#2a74f0', 0.52, 0], ['MILO', '#f2c79b', '#6b3f22', '#ff8a1f', 0.72, 0],
  ['MOCHI', '#f6d2b0', '#22c7b8', '#22c7b8', 0.22, 1], ['PIP', '#8d5a3c', '#241a14', '#2f9d55', 0.42, 1], ['JUNE', '#ffd9b8', '#c0392b', '#ff6f91', 0.62, 1]];
let PKEY = null;
function photo(kind = 'base') { if (PKEY === kind) return; PKEY = kind; const g = PCV.getContext('2d'), W2 = 1200, H2 = 800; g.setTransform(2, 0, 0, 2, 0, 0); g.save();
  g.fillStyle = '#1b1b22'; g.fillRect(0, 0, W2, H2);
  if (kind === 'thumb') { g.translate(W2 / 2, H2 / 2); g.rotate(-0.28); g.translate(-W2 / 2, -H2 / 2 - 260); }   // crooked and too high: the right half of the class has no head
  // lockers, floor
  g.fillStyle = '#1f55b8'; g.fillRect(-400, -200, 2000, 760); for (let x = -400; x < 1600; x += 92) { g.fillStyle = '#2a74f0'; g.fillRect(x + 4, 40, 84, 520); g.fillStyle = '#173a7a'; for (let k = 0; k < 3; k++) g.fillRect(x + 20, 70 + k * 18, 52, 7); g.fillStyle = '#d7dbe6'; g.fillRect(x + 70, 280, 7, 40); }
  g.fillStyle = '#e9e2cf'; g.fillRect(-400, 560, 2000, 900); g.fillStyle = 'rgba(0,0,0,0.08)'; for (let x = -400; x < 1600; x += 80) g.fillRect(x, 560, 3, 600);
  const fig = ([nm, skin, hair, shirt, fx, row]) => { if (kind === 'nodash' && nm === 'DASH') return; const adult = nm === 'PELL', cx = fx * W2 + 110, base = row ? 760 : 640, s = row ? 1.12 : 1.0, hw = 62 * s, bh = 150 * s, lh = 150 * s;
    g.fillStyle = '#2b2d42'; g.fillRect(cx - hw * 0.85, base - lh, hw * 0.75, lh); g.fillRect(cx + hw * 0.1, base - lh, hw * 0.75, lh);       // legs
    g.fillStyle = shirt; g.fillRect(cx - hw * 1.05, base - lh - bh, hw * 2.1, bh); g.fillRect(cx - hw * 1.55, base - lh - bh, hw * 0.48, bh * 0.92); g.fillRect(cx + hw * 1.07, base - lh - bh, hw * 0.48, bh * 0.92);
    if (nm === 'ZARA') { g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(cx, base - lh - bh * 0.5, 26 * s, 0, 7); g.fill(); }
    if (nm === 'MILO') { g.fillStyle = '#fff6e6'; g.font = `900 ${40 * s}px Cap, sans-serif`; g.textAlign = 'center'; g.fillText('GG', cx, base - lh - bh * 0.4); }
    const hy = base - lh - bh - 112 * s * (adult ? 1.05 : 1), hs2 = 112 * s * (adult ? 1.05 : 1);
    if (nm === 'ZARA') { g.fillStyle = hair; g.fillRect(cx - hs2 * 0.62, hy - 6, hs2 * 1.24, hs2 * 1.25); }
    g.fillStyle = skin; g.fillRect(cx - hs2 / 2, hy, hs2, hs2);
    // hair / hats
    g.fillStyle = hair; if (nm === 'MOCHI') { g.fillRect(cx - hs2 * 0.6, hy - 22, hs2 * 1.2, 34); g.fillRect(cx - hs2 * 0.6, hy, 16, hs2 * 0.8); g.fillRect(cx + hs2 * 0.6 - 16, hy, 16, hs2 * 0.8); for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * hs2 * 0.18, hy - 20); g.lineTo(cx + sx * hs2 * 0.5, hy - 64); g.lineTo(cx + sx * hs2 * 0.6, hy - 14); g.fill(); } }
    else if (nm === 'DASH') { g.fillStyle = '#ff3b3b'; g.fillRect(cx - hs2 * 0.56, hy - 24, hs2 * 1.12, 38); }
    else if (nm === 'PELL') { g.fillStyle = '#e3c88a'; g.fillRect(cx - hs2 * 0.75, hy - 10, hs2 * 1.5, 16); g.fillRect(cx - hs2 * 0.5, hy - 44, hs2, 38); }
    else { g.fillRect(cx - hs2 * 0.56, hy - 18, hs2 * 1.12, 34); if (nm === 'JUNE') { g.fillRect(cx - hs2 * 0.62, hy, 18, hs2 * 0.9); g.fillRect(cx + hs2 * 0.62 - 18, hy, 18, hs2 * 0.9); } }
    if (nm === 'MILO') { g.fillStyle = '#2b2d42'; g.lineWidth = 10; g.strokeStyle = '#2b2d42'; g.beginPath(); g.arc(cx, hy + 18, hs2 * 0.6, PI * 1.05, PI * 1.95); g.stroke(); for (const sx of [-1, 1]) g.fillRect(cx + sx * hs2 * 0.6 - 12, hy + 22, 24, 40); }
    // face
    g.strokeStyle = '#1b1b22'; g.fillStyle = '#1b1b22'; g.lineWidth = 7; g.lineCap = 'round'; const ey = hy + hs2 * 0.45;
    if (nm === 'DASH') { g.fillRect(cx - hs2 * 0.42, ey - 14, hs2 * 0.36, 24); g.fillRect(cx + hs2 * 0.06, ey - 14, hs2 * 0.36, 24); g.fillRect(cx - 8, ey - 8, 16, 6); }
    else if (nm === 'MILO') { for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * hs2 * 0.22, ey - 4, 11, 0.1 * PI, 0.9 * PI); g.stroke(); } }          // eyes closed, like always
    else for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * hs2 * 0.22, ey, 7, 11, 0, 0, 7); g.fill(); }
    if (nm === 'MOCHI' && kind === 'mochi') { g.fillStyle = '#7a1f2b'; g.beginPath(); g.ellipse(cx, ey + 34, 24, 15, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(cx - 20, ey + 20, 14, 11); g.fillRect(cx + 6, ey + 20, 14, 11); }   // the gap
    else { g.beginPath(); g.arc(cx, ey + 14, 22, 0.15 * PI, 0.85 * PI); g.stroke(); }
    if (nm === 'JUNE' && kind === 'june') { g.save(); g.translate(cx, ey + 12); g.rotate(-0.35); g.fillStyle = '#f3d2a6'; g.fillRect(-34, -10, 68, 20); g.fillStyle = '#e8b98a'; g.fillRect(-10, -10, 20, 20); g.restore(); }
    if (nm === 'PIP' && kind === 'pip') { g.fillStyle = '#e03131'; g.beginPath(); g.arc(cx, ey + 10, 15, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(cx - 5, ey + 5, 4, 0, 7); g.fill(); }
    if (kind !== 'thumb') { g.font = `900 ${30 * s}px Cap, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#fffdf2'; g.strokeStyle = '#1b1b22'; g.lineWidth = 8; g.strokeText(nm, cx, base + 2 - 14); g.fillText(nm, cx, base + 2 - 14); } };
  PCAST.filter(f => f[5] === 0).forEach(fig); PCAST.filter(f => f[5] === 1).forEach(fig);
  if (kind === 'nodash') { g.setLineDash([16, 12]); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 6; g.strokeRect(0.52 * W2 + 110 - 90, 130, 180, 360); g.setLineDash([]); }
  g.restore();
  if (kind === 'thumb') { const tg = g.createRadialGradient(175, 105, 20, 160, 120, 190); tg.addColorStop(0, 'rgba(236,170,140,0.98)'); tg.addColorStop(0.55, 'rgba(214,140,112,0.96)'); tg.addColorStop(1, 'rgba(190,110,90,0)'); g.fillStyle = tg;
    g.beginPath(); g.ellipse(160, 120, 165, 135, -0.5, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,80,60,0.35)'; g.lineWidth = 6; for (const r of [45, 75, 105]) { g.beginPath(); g.ellipse(160, 120, r, r * 0.7, -0.5, 0.2, 2.6); g.stroke(); } }
  const stamp = { base: 'TUE', june: 'TUE', pip: 'WED', mochi: 'THU', nodash: 'FRI', thumb: 'MON' }[kind]; if (stamp) { g.font = '900 64px Cap, sans-serif'; g.textAlign = 'right'; g.fillStyle = '#ff8a1f'; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 6; g.strokeText(stamp, W2 - 34, H2 - 34); g.fillText(stamp, W2 - 34, H2 - 34); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 18; g.strokeRect(0, 0, W2, H2); g.setTransform(1, 0, 0, 1, 0, 0); PTX.needsUpdate = true; }
photo('base');
// ---------- the staircase at the east end (rises towards +x; 6 steps of 1.5 up, 1.6 deep; landing at y 9) ----------
const HSTEP = 1.5, HRUN = 1.6, HN = 6;
for (let i = 0; i < HN; i++) { const x = STX + i * HRUN, h = HSTEP * (i + 1); hs(box(HRUN, h, HZ * 2, { fab: 'concrete', c: '#cfc8b6', bump: 0.8 }, x + HRUN / 2, h / 2, 0)); hs(box(HRUN + 0.02, 0.06, HZ * 2 - 0.4, '#e03131', x + HRUN / 2, h + 0.01, 0)).castShadow = false; }
hs(box(HX1 - (STX + HN * HRUN), HSTEP * HN, HZ * 2, { fab: 'concrete', c: '#cfc8b6', bump: 0.8 }, (STX + HN * HRUN + HX1) / 2, HSTEP * HN / 2, 0));
for (const s of [-1, 1]) { const hr = hs(box(10.6, 0.26, 0.3, '#ffd43b', STX + 4.6, 5.5, s * (HZ - 0.5))); hr.rotation.z = Math.atan2(HSTEP, HRUN); for (let i = 0; i < HN; i++) hs(box(0.16, 3.2, 0.16, '#8d93a8', STX + 0.8 + i * HRUN, HSTEP * (i + 1) + 1.6, s * (HZ - 0.5))); }
// position on the stairs for a continuous step index f (0 = floor before the first step): rise first, then move forward
function hstair(f) { f = Math.min(HN, Math.max(0, f)); const i = Math.floor(f), u = f - i, up = smooth(Math.min(1, u / 0.45)), fw = smooth(Math.max(0, (u - 0.45) / 0.55)); return [STX - 0.8 + HRUN * i + HRUN * fw, HSTEP * i + HSTEP * up * 1.04 - 0.06 * fw]; }
// hallway lighting: key light from behind the camera's left shoulder (nothing here casts a wall shadow), plus a soft fill
function hallPost() { const p = camera.position; if (p.x < 690 || p.x > 770) return; const d = camera.getWorldDirection(new THREE.Vector3()); d.y = 0; d.normalize(); const tp = sun.target.position; sun.position.set(tp.x - d.x * 36 + d.z * 30, 60, tp.z - d.z * 36 - d.x * 30); }
const hall = (i = 34) => { mood('day'); shadowHalf = 30; fill(720, 12, 0, i); };

// ---------- cameras ----------
const CAMM = M('#2b2d42', { roughness: 0.4 }), CAMS = M('#c9ced8', { metalness: 0.7, roughness: 0.25 }), GLASSL = M('#20304a', { roughness: 0.05, metalness: 0.4 });
function mkCam(s = 1) { const g = new THREE.Group(); scene.add(g); PHP.push(g); g.add(at(rbox(1.5 * s, 1.0 * s, 0.8 * s, CAMM, 0.1 * s), 0, 0, 0), at(rbox(0.5 * s, 0.32 * s, 0.4 * s, CAMS, 0.05 * s), -0.35 * s, 0.62 * s, -0.05 * s));
  const fl = at(rbox(0.5 * s, 0.3 * s, 0.06 * s, M('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.3 }), 0.02 * s), -0.35 * s, 0.62 * s, 0.17 * s); g.add(fl); g.userData.flash = fl;
  const l = new THREE.Mesh(new THREE.CylinderGeometry(0.36 * s, 0.4 * s, 0.6 * s, 20), CAMS); l.rotation.x = PI / 2; l.position.set(0.2 * s, 0, 0.66 * s); l.castShadow = true; g.add(l);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.3 * s, 20), GLASSL); gl.position.set(0.2 * s, 0, 0.965 * s); g.add(gl); g.add(at(rbox(0.3 * s, 0.3 * s, 0.1 * s, '#e03131', 0.04 * s), 0.5 * s, 0.6 * s, 0)); return g; }
const BIGCAM = mkCam(1);
const TRIPOD = new THREE.Group(); scene.add(TRIPOD); PHP.push(TRIPOD);
{ for (let k = 0; k < 3; k++) { const a = k * TAU / 3, l = box(0.14, 4.6, 0.14, '#3a3d4d', sin(a) * 0.9, 2.2, cos(a) * 0.9, TRIPOD); l.rotation.set(cos(a) * 0.22, 0, -sin(a) * 0.22); } TRIPOD.add(at(rbox(0.6, 0.3, 0.6, '#3a3d4d', 0.06), 0, 4.5, 0)); const c = mkCam(1.1); PHP.pop(); scene.remove(c); c.position.set(0, 5.25, 0); TRIPOD.add(c); TRIPOD.userData.cam = c;
}
// the camera in two hands: in front of the face (up) or in front of the chest (low). k = how far up
function holdCam(c, up = 1, cam = BIGCAM) { for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(lerp(-0.95, -1.55, up), 0, s * lerp(0.3, 0.42, up)); l.el.rotation.set(lerp(-0.75, -1.15, up), 0, 0); }
  c.root.updateMatrixWorld(true); const a = handOf(c, 'aR', 1.0), b = handOf(c, 'aL', 1.0); cam.visible = true; cam.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2); cam.position.addScaledVector(new THREE.Vector3(sin(c.root.rotation.y), 0, cos(c.root.rotation.y)), 0.1); cam.rotation.set(0, c.root.rotation.y, 0); return cam; }
// white flash over the whole frame
const flashEl = document.createElement('div'); flashEl.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;background:#ffffff;opacity:0'; document.getElementById('stage').insertBefore(flashEl, document.getElementById('cap'));
const flash = (t, t0) => { const k = t - t0; flashEl.style.opacity = k < 0 ? 0 : k < 0.05 ? 0.9 : Math.max(0, 0.9 * (1 - (k - 0.05) / 0.35)); };

// ---------- two big kids (the photographer is the beret painter from an earlier episode) ----------
const bigKid = (name, shirt, hair, skin) => townie(name, { skin, shirt: { fab: 'fleece', c: shirt }, cuff: { fab: 'rib', c: '#2b2d42' }, pants: { fab: 'denim', c: '#2a2f4a' }, shoes: '#ffffff', sole: '#d7dbe6', dress: ({ neck }) => hairBits(neck, hair, [[1.64, 0.6, 1.58, 0, 1.36, -0.02], [1.6, 0.9, 0.5, 0, 0.92, -0.57]]) });
const BK1 = bigKid('bk1', '#3b3f49', '#e8c36a', SKIN[0]), BK2 = bigKid('bk2', '#8a3fd1', '#1b1b22', SKIN[2]);
for (const c of [BK1, BK2]) { c.root.rotation.order = 'YXZ'; ALL.push(c); }
// ---------- small story props ----------
// June's plaster across the nose, Pip's red nose (on their heads; switched on per shot)
const JBAND = at(rbox(0.62, 0.17, 0.05, '#f3d2a6', 0.03), 0, 0.6, 0.74, 0, 0, -0.32); k2.neck.add(JBAND); JBAND.add(at(rbox(0.2, 0.19, 0.06, '#e8b98a', 0.03), 0, 0, 0.005)); JBAND.visible = false;
const PNOSE = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), M('#e03131', { roughness: 0.35 })); PNOSE.position.set(0, 0.6, 0.78); k1.neck.add(PNOSE); PNOSE.visible = false;
const TISSUE = at(rbox(0.5, 0.5, 0.06, '#ffffff', 0.04), 0, -1.22, 0.1); k1.aR.el.add(TISSUE); TISSUE.visible = false;
registerColliders(k1); registerColliders(k2);
// Dash's backpack (to hide), and a copy for Mochi to carry
const DPACK = dash.body.children.filter(m => m.isMesh && (Math.abs(m.position.z + 0.82) < 0.01 || Math.abs(m.position.z + 1.2) < 0.01));
const MPACK = new THREE.Group(); mochi.body.add(MPACK); MPACK.add(at(rbox(1.6, 1.7, 0.7, F.pack, 0.2), 0, 1.0, -0.82), at(rbox(1.0, 0.6, 0.2, { fab: 'knit', c: '#e0a800' }, 0.08), 0, 0.7, -1.2)); MPACK.visible = false; registerColliders(mochi);
// puddles on the sidewalk outside school
const PUDDLES = new THREE.Group(); scene.add(PUDDLES); PHP.push(PUDDLES);
{ const PM = M('#8fc4ff', { roughness: 0.05, metalness: 0.3, emissive: '#5f9fe0', emissiveIntensity: 0.15 }), RIM = M('#7a8090', { roughness: 0.9 });
  for (const [x, z, sx, sz] of [[62.6, -9.7, 2.0, 0.95], [69.8, -7.55, 1.8, 0.85], [77.0, -9.7, 2.2, 0.95]]) { const r = new THREE.Mesh(new THREE.CircleGeometry(1, 28), RIM); r.rotation.x = -PI / 2; r.scale.set(sx + 0.18, sz + 0.18, 1); r.position.set(x, 0.305, z); PUDDLES.add(r);
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), PM); m.rotation.x = -PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, 0.31, z); PUDDLES.add(m); } }
PUDDLES.traverse(m => { m.userData.noCollide = true; });
// lunch: a tray with a bowl of soup and a spoon (Mochi's spoon is in her right fist)
const TRAY = new THREE.Group(); scene.add(TRAY); PHP.push(TRAY); TRAY.add(at(rbox(1.9, 0.1, 1.3, '#ff8a1f', 0.04), 0, 0.05, 0)); cyl(0.5, 0.36, '#ffffff', -0.3, 0.28, 0, TRAY, 20, 0.36); { const s = new THREE.Mesh(new THREE.CircleGeometry(0.44, 20), M('#ffb347', { roughness: 0.3 })); s.rotation.x = -PI / 2; s.position.set(-0.3, 0.44, 0); TRAY.add(s); }
TRAY.add(at(rbox(0.5, 0.08, 0.7, '#f3d9a4', 0.04), 0.55, 0.14, 0));
const STEAM = []; { const sm = new THREE.SpriteMaterial({ map: canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false });
  for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(sm); s.scale.setScalar(0.5); TRAY.add(s); STEAM.push(s); } }
const steam = (t) => STEAM.forEach((s, i) => { const u = (t * 0.6 + i / 4) % 1; s.position.set(-0.3 + sin(u * 9 + i) * 0.12, 0.6 + u * 1.4, 0); s.material.opacity = sin(u * PI) * 0.8; s.scale.setScalar(0.35 + u * 0.5); });
const SPOON = new THREE.Group(); mochi.aR.el.add(SPOON); SPOON.position.set(0, -1.2, 0.2); SPOON.add(at(rbox(0.09, 0.09, 0.9, '#d7dbe6', 0.03), 0, 0, 0.35), at(rbox(0.32, 0.08, 0.38, '#d7dbe6', 0.04), 0, 0.02, 0.86)); SPOON.visible = false;
TRAY.traverse(m => { m.userData.noCollide = true; });
// a lunch tray as a shield (in Zara's two hands), and the big kids' ball
const SHIELD = new THREE.Group(); scene.add(SHIELD); PHP.push(SHIELD); SHIELD.add(at(rbox(2.2, 1.5, 0.1, '#2f9d55', 0.04), 0, 0, 0));
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), M('#e03131', { roughness: 0.5 })); BALL.castShadow = true; scene.add(BALL); PHP.push(BALL);
{ const st = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.04, 6, 24), M('#ffffff')); BALL.add(st); }
// the sleepover: a sleeping bag and pillow on the living-room rug, Grandma's flashlight
const SBAG = new THREE.Group(); scene.add(SBAG); PHP.push(SBAG); SBAG.add(at(rbox(4.8, 1.6, 4.0, { fab: 'fleece', c: '#2f6b8a', bump: 2 }, 0.6), 0, 0.8, 0), at(rbox(0.5, 1.4, 4.04, { fab: 'fleece', c: '#ffd43b', bump: 2 }, 0.2), -2.3, 0.85, 0));
const PILLOW = new THREE.Group(); scene.add(PILLOW); PHP.push(PILLOW); PILLOW.add(at(rbox(1.7, 0.62, 2.4, { fab: 'fleece', c: '#ffffff' }, 0.24), 0, 0.31, 0));
[SBAG, PILLOW].forEach(o => o.traverse(m => { m.userData.noCollide = true; }));
const TORCH = new THREE.Group(); gran.aR.el.add(TORCH); TORCH.position.set(0, -1.15, 0.15); TORCH.add(at(rbox(0.3, 0.3, 1.0, '#3a3d4d', 0.08), 0, 0, 0.3)); { const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16), M('#fff6c8', { emissive: '#fff2a0', emissiveIntensity: 1.5 })); lens.rotation.x = PI / 2; lens.position.z = 0.82; TORCH.add(lens); }
const BEAM = new THREE.Mesh(new THREE.ConeGeometry(1.1, 5, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); BEAM.userData.noCollide = true; scene.add(BEAM); PHP.push(BEAM);
TORCH.visible = false;
// beam from Grandma's torch to a point
const beamTo = (p) => { TORCH.updateWorldMatrix(true, true); const a = TORCH.localToWorld(new THREE.Vector3(0, 0, 0.86)), d = new THREE.Vector3().subVectors(p, a), L = d.length(); BEAM.visible = true; BEAM.scale.set(1, L / 5, 1); BEAM.position.copy(a).addScaledVector(d, 0.5); BEAM.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); };

DYNP.push(...PHP, EASEL);                                               // the easel (an earlier episode's) is hidden: no phantom collisions with it
function photoReset() { PHP.forEach(o => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }); flashEl.style.opacity = 0; JBAND.visible = false; PNOSE.visible = false; TISSUE.visible = false; DPACK.forEach(m => m.visible = true); MPACK.visible = false;
  SPOON.visible = false; TORCH.visible = false; BIGCAM.userData.flash.material.emissiveIntensity = 0.3; }
// the hallway joins the far-set layer of the classroom (drawn only while the camera is out there)
scene.updateMatrixWorld(true);
for (const o of PHS) { if (o.parent !== scene) continue; o.traverse(m => m.layers.set(2)); }
{ const set = new Set(PHS); for (const o of scene.children) if (!set.has(o) && o.isMesh && o.position.x > HX0 - 2 && o.position.x < HX1 + 2 && !PHP.includes(o)) o.traverse(m => m.layers.set(2)); }
