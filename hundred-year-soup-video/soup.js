// ====================== THE HUNDRED-YEAR SOUP: the school lunchroom, the pot, bowls, spoons, the ladle, the paddle, the note ======================
// The lunchroom sits far off at x 800..840, z 0..38 (back wall with the pot at z = 0, windows on the left wall x = 800); floor y = 0, ceiling 14.
const SNOC = [];                                                   // props that must not count as solid (visual pot shells, held tools): collide.js skips them
const SDYN = [];                                                   // props that move or hide: the collision check re-reads them every frame
const LX0 = 800, LX1 = 840, LZ0 = 0, LZ1 = 38, LH = 14, LXC = 820;
const lathe = (pts, seg, mat) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
const noShadow = (o) => { o.traverse(m => { if (m.isMesh) m.castShadow = false; }); return o; };
// a label whose text is measured first, so it never runs past its border
function fitText(text, w, h, o = {}) { const W2 = 1024, H2 = Math.round(1024 * h / w), lines = text.split('\n');
  const t = canvasTex(W2, H2, (g) => { g.fillStyle = o.bg || '#ffffff'; g.fillRect(0, 0, W2, H2); if (o.border) { g.strokeStyle = o.border; g.lineWidth = o.bw || 26; g.strokeRect(13, 13, W2 - 26, H2 - 26); }
    let fs = Math.min(H2 / lines.length * 0.7, 400); g.font = `900 ${fs}px Cap, sans-serif`; const mw = Math.max(...lines.map(l => g.measureText(l).width)); if (mw > W2 * 0.84) fs *= W2 * 0.84 / mw;
    g.font = `900 ${fs}px Cap, sans-serif`; g.fillStyle = o.fg || '#1b1b22'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => { if (o.sizes && o.sizes[i]) { g.font = `900 ${fs * o.sizes[i]}px Cap, sans-serif`; } else g.font = `900 ${fs}px Cap, sans-serif`; g.fillStyle = (o.cols && o.cols[i]) || o.fg || '#1b1b22'; g.fillText(l, W2 / 2, H2 / 2 + (i - (lines.length - 1) / 2) * fs * 1.12); }); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); }

// ---------- the room ----------
const LUNCH = new THREE.Group(); scene.add(LUNCH);
{ const wallU = { fab: 'stripes', c: '#fff1d0', c2: '#fbe8c0', n: 2, ratio: 0.5 }, wallL = { fab: 'planks', c: '#7cc4a8', bump: 1.0 }, trim = { fab: 'planks', c: '#f4f1e8', bump: 0.8 };
  // floor: checker tiles, in four slabs so no single huge plane can drop out
  const ft = canvasTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e9c46a' : '#fdf6e3'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(0,0,0,0.08)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.strokeRect(0, i * 64, 256, 0.5); g.strokeRect(i * 64, 0, 0.5, 256); } });
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(5, 4.75); ft.anisotropy = 8; const fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.45 });
  for (const [x, z] of [[810, 9.5], [830, 9.5], [810, 28.5], [830, 28.5]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 19), fm); m.position.set(x, -0.2, z); m.receiveShadow = true; LUNCH.add(m); }
  const W = (w, h, d, m, x, y, z) => { const b = box(w, h, d, m, x, y, z, LUNCH); b.castShadow = false; return b; };
  // back wall (z = 0): lower panelling, upper paint
  W(41.2, 4.6, 0.6, wallL, LXC, 2.3, LZ0 - 0.3); W(41.2, 9.4, 0.6, wallU, LXC, 9.3, LZ0 - 0.3); W(41.2, 0.35, 0.3, trim, LXC, 4.6, LZ0 + 0.12);
  // front wall (z = 38)
  W(41.2, 4.6, 0.6, wallL, LXC, 2.3, LZ1 + 0.3); W(41.2, 9.4, 0.6, wallU, LXC, 9.3, LZ1 + 0.3); W(41.2, 0.35, 0.3, trim, LXC, 4.6, LZ1 - 0.12);
  // right wall (x = 840) with the double door (closed)
  W(0.6, 4.6, 38.6, wallL, LX1 + 0.3, 2.3, 19); W(0.6, 9.4, 38.6, wallU, LX1 + 0.3, 9.3, 19); W(0.3, 0.35, 38.6, trim, LX1 - 0.12, 4.6, 19);
  // left wall (x = 800) with three tall windows (z 7..13, 17..23, 27..33; y 4.6..10.6)
  const WZ = [[7, 13], [17, 23], [27, 33]], wy0 = 4.6, wy1 = 10.6; let z0 = -0.3;
  for (const [a, b] of WZ) { W(0.6, wy1 - wy0, a - z0, wallU, LX0 - 0.3, (wy0 + wy1) / 2, (a + z0) / 2); z0 = b; } W(0.6, wy1 - wy0, 38.3 - z0, wallU, LX0 - 0.3, (wy0 + wy1) / 2, (38.3 + z0) / 2);
  W(0.6, 4.6, 38.6, wallL, LX0 - 0.3, 2.3, 19); W(0.6, LH - wy1, 38.6, wallU, LX0 - 0.3, (LH + wy1) / 2, 19);
  for (const [a, b] of WZ) { const zc = (a + b) / 2; for (const s of [-1, 1]) box(0.9, wy1 - wy0 + 0.6, 0.5, trim, LX0 + 0.05, (wy0 + wy1) / 2, zc + s * ((b - a) / 2 + 0.05), LUNCH);
    box(0.9, 0.45, b - a + 0.6, trim, LX0 + 0.05, wy0 - 0.05, zc, LUNCH); box(0.9, 0.45, b - a + 0.6, trim, LX0 + 0.05, wy1 + 0.05, zc, LUNCH); box(0.5, wy1 - wy0, 0.22, trim, LX0 - 0.05, (wy0 + wy1) / 2, zc, LUNCH); box(0.5, 0.22, b - a, trim, LX0 - 0.05, (wy0 + wy1) / 2, zc, LUNCH); }
  W(0.3, 0.35, 38.6, trim, LX0 + 0.12, 4.6, 19);
  // ceiling with light panels
  const c = box(41.2, 0.4, 38.6, M('#fffaf0', { emissive: '#fff3e0', emissiveIntensity: 0.55 }), LXC, LH + 0.2, 19, LUNCH); c.castShadow = false;
  const PAN = M('#fffdf5', { emissive: '#fff4d6', emissiveIntensity: 0.9 }); for (const x of [810, 830]) for (const z of [8, 19, 30]) { const p = box(5, 0.12, 2.2, PAN, x, LH - 0.06, z, LUNCH); p.castShadow = false; }
  // the double door on the right wall, closed, with round windows that show a hallway colour behind frosted glass
  for (const s of [-1, 1]) { box(0.3, 7.6, 2.4, { fab: 'planks', c: '#2a74f0', bump: 1.2 }, LX1 - 0.15, 3.8, 32 + s * 1.25, LUNCH); const w = cyl(0.55, 0.12, M('#dfe9f2', { roughness: 0.2, emissive: '#dfe9f2', emissiveIntensity: 0.25 }), LX1 - 0.33, 5.6, 32 + s * 1.25, LUNCH, 28); w.rotation.z = PI / 2; box(0.2, 0.15, 1.2, '#d7dbe6', LX1 - 0.4, 3.6, 32 + s * 1.25, LUNCH); }
  box(0.5, 8.0, 0.4, trim, LX1 - 0.2, 4.0, 29.3, LUNCH); box(0.5, 8.0, 0.4, trim, LX1 - 0.2, 4.0, 34.7, LUNCH); box(0.5, 0.4, 5.8, trim, LX1 - 0.2, 7.9, 32, LUNCH);
  { const l = fitText('EXIT', 1.8, 0.7, { bg: '#2f9d55', fg: '#ffffff' }); l.rotation.y = -PI / 2; l.position.set(LX1 - 0.46, 8.9, 32); LUNCH.add(l); box(0.12, 0.9, 2.0, '#1f6b45', LX1 - 0.38, 8.9, 32, LUNCH); }
  // the bulletin board on the right wall with drawings of bowls
  box(0.2, 4.2, 9.0, { fab: 'planks', c: '#c9955f', bump: 2.0 }, LX1 - 0.12, 8.4, 16, LUNCH);
  const draw = (seed, col) => canvasTex(256, 256, (g) => { const r = rng(seed); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.fillStyle = col; g.beginPath(); g.ellipse(128, 150, 90, 50, 0, 0, PI); g.fill(); g.fillStyle = '#e07a2f'; g.beginPath(); g.ellipse(128, 150, 88, 18, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(120,120,140,0.6)'; g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(90 + i * 38, 120); g.bezierCurveTo(70 + i * 38 + r() * 20, 90, 110 + i * 38, 70, 90 + i * 38, 40); g.stroke(); } });
  [[13.0, 9.3, 5, '#2a74f0'], [15.8, 7.6, 9, '#e03131'], [18.6, 9.2, 13, '#2f9d55'], [13.4, 7.2, 21, '#b06ad9']].forEach(([z, y, s, col]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.0), new THREE.MeshStandardMaterial({ map: draw(s, col), roughness: 0.7 })); p.rotation.y = -PI / 2; p.position.set(LX1 - 0.24, y, z); p.rotation.z = (rng(s)() - 0.5) * 0.12; LUNCH.add(p); });
  // the big sign over the counter
  { const l = fitText('LUNCHROOM', 11, 1.8, { bg: '#ffd43b', fg: '#c2410c', border: '#c2410c', bw: 20 }); l.position.set(812, 11.8, LZ0 + 0.06); LUNCH.add(l); box(11.3, 2.1, 0.12, '#c2410c', 812, 11.8, LZ0 + 0.0, LUNCH); }
  // the yard outside the windows: grass, a fence, trees, the school's other wing in the distance
  const out = new THREE.Group(); LUNCH.add(out); box(70, 0.4, 70, TX.grass, 770, -0.25, 19, out).castShadow = false;
  for (let z = -10; z <= 50; z += 0.75) box(0.12, 2.2, 0.42, '#f4f1e8', 782, 1.1, z, out); box(0.12, 0.16, 60, WHITE, 782.1, 1.7, 20, out);
  for (const [x, z, s] of [[790, 4, 1.2], [786, 15, 1.4], [791, 26, 1.1], [784, 36, 1.5], [772, 10, 1.6], [770, 28, 1.5]]) tree(x, z, s); bush(795, 20, 1.0); bush(794, 31, 1.1); bush(795, 9, 0.9);
  box(4, 12, 60, TX.brick, 758, 6, 20, out); for (let z = -4; z <= 44; z += 8) { box(0.3, 3.2, 3.2, WHITE, 760.1, 7, z, out); box(0.2, 2.6, 2.6, WIN, 760.2, 7, z, out); }
}
// the menu board on the back wall: a chalkboard; the day of the week is a card that changes
const MENU = new THREE.Group(); MENU.position.set(806.5, 8.4, LZ0 + 0.1); LUNCH.add(MENU);
{ box(7.2, 4.6, 0.2, DARKWOOD, 0, 0, 0, MENU); const l = fitText("TODAY'S SOUP:\nSOUP\nSINCE 1926", 6.6, 4.0, { bg: '#2f4f3f', fg: '#f4f4f4', sizes: [0.62, 1.0, 0.62], cols: ['#cfe8d5', '#ffffff', '#ffd43b'] }); l.position.z = 0.11; MENU.add(l); }
const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'].map((d, i) => { const l = fitText(d, 4.0, 1.0, { bg: '#ffffff', fg: '#2a74f0', border: '#2a74f0', bw: 18 }); l.position.set(0, -3.05, 0.13); MENU.add(l); return l; });
box(4.2, 1.2, 0.12, '#2a74f0', 0, -3.05, 0.05, MENU);
function dayCard(i) { DAYS.forEach((l, k) => l.visible = k === i); }
// the old class photo on the back wall: CLASS OF 1926, every kid with a bowl
const PHOTO = new THREE.Group(); PHOTO.position.set(816.6, 8.6, LZ0 + 0.1); LUNCH.add(PHOTO);
{ box(4.6, 3.6, 0.2, DARKWOOD, 0, 0, 0, PHOTO); const t = canvasTex(512, 384, (g) => { g.fillStyle = '#ead9b5'; g.fillRect(0, 0, 512, 384);
    g.fillStyle = '#3a2614'; g.font = '900 46px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('CLASS OF 1926', 256, 56);
    for (let i = 0; i < 4; i++) { const x = 88 + i * 112, y = 120; g.fillStyle = '#7a5a3c'; g.fillRect(x - 30, y + 74, 60, 88); g.fillRect(x - 44, y + 80, 16, 56); g.fillRect(x + 28, y + 80, 16, 56);       // body and arms
      g.fillStyle = '#c9a77c'; g.fillRect(x - 28, y, 56, 56); g.fillStyle = '#4a3420'; g.fillRect(x - 30, y - 10, 60, 16); g.fillRect(x - 30, y - 10, 10, 34);                                       // head, hair
      g.fillStyle = '#2a1a0c'; g.fillRect(x - 14, y + 20, 7, 9); g.fillRect(x + 7, y + 20, 7, 9); g.lineWidth = 4; g.strokeStyle = '#2a1a0c'; g.beginPath(); g.arc(x, y + 36, 10, 0.15 * PI, 0.85 * PI); g.stroke();
      g.fillStyle = '#f4ead4'; g.beginPath(); g.moveTo(x - 30, y + 112); g.lineTo(x + 30, y + 112); g.quadraticCurveTo(x + 26, y + 146, x, y + 146); g.quadraticCurveTo(x - 26, y + 146, x - 30, y + 112); g.fill();   // the bowl
      g.fillStyle = '#9a6a3a'; g.beginPath(); g.ellipse(x, y + 112, 29, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#4a3420'; g.fillRect(x - 22, y + 162, 16, 40); g.fillRect(x + 6, y + 162, 16, 40); }
    const gr = g.createRadialGradient(256, 200, 80, 256, 200, 340); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(70,40,10,0.5)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); p.position.z = 0.11; PHOTO.add(p); }
// a paper banner the kids hang from Wednesday on
const BANNER = new THREE.Group(); BANNER.position.set(LX0 + 0.35, 11.7, 20); BANNER.rotation.y = PI / 2; LUNCH.add(BANNER);
{ const l = fitText('GO DASH GO!', 12, 2.2, { bg: '#ffffff', fg: '#e03131', border: '#ffd43b', bw: 30 }); l.position.z = 0.04; BANNER.add(l); box(12.2, 2.4, 0.06, '#ffd43b', 0, 0, 0, BANNER); }
SDYN.push(BANNER);

// ---------- the serving counter along the back wall, left of the pot ----------
const CTOP = 3.3;
{ const steel = M('#c3c9d4', { metalness: 0.55, roughness: 0.3 }); box(13, 3.0, 3.0, { fab: 'planks', c: '#7cc4a8', bump: 1.0 }, 809, 1.5, 2.0, LUNCH); box(13.3, 0.3, 3.3, steel, 809, CTOP - 0.15, 2.05, LUNCH); box(13, 0.3, 2.8, '#3a3d4d', 809, 0.15, 2.0, LUNCH);
  box(13.3, 0.16, 0.3, steel, 809, CTOP + 1.2, 3.5, LUNCH); for (const x of [803, 815]) box(0.14, 1.2, 0.14, steel, x, CTOP + 0.6, 3.5, LUNCH); }

// ---------- dishes ----------
const BOWLM = ['#ffffff', '#f2f2ec'].map(c => M(c, { roughness: 0.25 })), BOWLRIM = M('#2a74f0', { roughness: 0.3 });
const SOUPC = ['#d9822b', '#c46a1e'];                                // the old soup: a deep orange broth
// a soup bowl (lathe, 64 segments): rim, walls and a floor; full = soup level 0..1. Local origin = the bottom centre.
function mkBowl(R = 0.62, H = 0.46, o = {}) { const g = new THREE.Group();
  g.add(lathe([[0, 0], [R * 0.5, 0], [R * 0.56, 0.03], [R * 0.88, H * 0.5], [R, H], [R - 0.035, H + 0.022], [R - 0.07, H], [R * 0.86, H * 0.52], [R * 0.48, 0.07], [0, 0.07]], 64, o.mat || BOWLM[0]));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.035, 0.02, 10, 64), o.rim || BOWLRIM); rim.rotation.x = PI / 2; rim.position.y = H + 0.01; g.add(rim);
  const soup = new THREE.Mesh(new THREE.CircleGeometry(1, 48), SOUPTOPM); soup.rotation.x = -PI / 2; g.add(soup); g.userData = { R, H, soup };
  g.userData.fill = (k) => { soup.visible = k > 0.02; const y = 0.07 + (H - 0.12) * k, r = R * 0.48 + (R * 0.86 - R * 0.48) * Math.min(1, (y - 0.07) / (H * 0.52 - 0.07)) + (y > H * 0.52 ? (R * 0.97 - R * 0.86) * (y - H * 0.52) / (H * 0.48) : 0); soup.position.y = y; soup.scale.setScalar(Math.max(0.01, r - 0.025)); };
  g.userData.fill(o.full ?? 0.8); return g; }
// the soup's surface: broth with small bits of carrot and onion drawn in
const SOUPTEX = canvasTex(512, 512, (g) => { const gr = g.createRadialGradient(256, 256, 40, 256, 256, 256); gr.addColorStop(0, '#e08a32'); gr.addColorStop(1, '#b85e1a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const r = rng(4);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,220,150,${0.12 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 30, 4 + r() * 8, r() * PI, 0, TAU); g.fill(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? '#ff7a1a' : '#f6e7b8'; g.fillRect(r() * 480 + 16, r() * 480 + 16, 18, 18); } for (let i = 0; i < 18; i++) { g.fillStyle = '#4f9a3a'; g.beginPath(); g.arc(r() * 480 + 16, r() * 480 + 16, 5, 0, TAU); g.fill(); } });
const SOUPTOPM = new THREE.MeshStandardMaterial({ map: SOUPTEX, roughness: 0.25 });
const NEWSOUPTEX = canvasTex(512, 512, (g) => { const gr = g.createRadialGradient(256, 256, 40, 256, 256, 256); gr.addColorStop(0, '#9ad16a'); gr.addColorStop(1, '#6fae45'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const r = rng(14);
  for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(240,255,200,${0.15 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 30, 4 + r() * 8, r() * PI, 0, TAU); g.fill(); }
  for (let i = 0; i < 24; i++) { g.fillStyle = r() < 0.5 ? '#ff9a3c' : '#fff3c4'; g.fillRect(r() * 480 + 16, r() * 480 + 16, 18, 18); } });
const NEWSOUPM = new THREE.MeshStandardMaterial({ map: NEWSOUPTEX, roughness: 0.25 });
// a spoon: the handle runs along +z from the grip (origin) to the bowl at SPL; SPB holds a spoonful
const SPL = 1.3, SPOONM = M('#e3e7ef', { metalness: 0.75, roughness: 0.22, side: THREE.DoubleSide });
function mkSpoon() { const g = new THREE.Group(); g.add(at(rbox(0.12, 0.055, SPL - 0.1, SPOONM, 0.025), 0, 0, (SPL - 0.1) / 2 - 0.15));
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 14, 0, TAU, PI / 2, PI / 2), SPOONM); b.scale.set(1, 0.5, 1.35); b.position.set(0, 0.02, SPL); g.add(b);
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), SOUPTOPM); s.rotation.x = -PI / 2; s.scale.set(1, 1.3, 1); s.position.set(0, 0.0, SPL); g.add(s); g.userData.full = s; return g; }
// ---------- the pot: a giant steel pot on a low round stove, behind the counter's right end ----------
const PX = 826, PZ = 6.6, PB = 0.45, PFL = 0.62, PRIM = 3.75, PR = 3.0, PRI = 2.84;   // base top, inner floor, rim height, outer and inner radius
const POTM = M('#b9c0cc', { metalness: 0.7, roughness: 0.28, side: THREE.DoubleSide }), SHINYM = M('#e8edf5', { metalness: 0.95, roughness: 0.06, side: THREE.DoubleSide });
const POT = new THREE.Group(); POT.position.set(PX, 0, PZ); LUNCH.add(POT);
const STOVE = cyl(3.4, PB, M('#3a3d4d', { roughness: 0.6 }), 0, PB / 2, 0, POT, 48);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.08, 8, 64), M('#ff7a1a', { emissive: '#ff5a00', emissiveIntensity: 0.6 })); ring.rotation.x = PI / 2; ring.position.y = 0.2; POT.add(ring); SNOC.push(ring); }
const POTSHELL = lathe([[0, PB], [PR - 0.25, PB], [PR, PB + 0.25], [PR, PRIM - 0.05], [PR + 0.08, PRIM], [PRI, PRIM], [PRI, PFL], [0, PFL]], 96, POTM); POT.add(POTSHELL); SNOC.push(POTSHELL);
{ const r = new THREE.Mesh(new THREE.TorusGeometry(PR + 0.02, 0.09, 12, 96), POTM); r.rotation.x = PI / 2; r.position.y = PRIM; POT.add(r); SNOC.push(r);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 10, 24, PI), POTM); h.position.set(s * PR, PRIM - 0.75, 0); h.rotation.z = -s * PI / 2; POT.add(h); SNOC.push(h); } }
// the inside wall, with a ring for every year: the tide lines of a hundred years (purple near the bottom: the beets)
const RING_GRAN = 0.52, RING_BEET = [0.09, 0.15];             // heights as a fraction of the wall (0 = floor, 1 = rim)
const RINGTEX = canvasTex(64, 1024, (g) => { g.fillStyle = '#c9cfd8'; g.fillRect(0, 0, 64, 1024); const r = rng(31);
  for (let i = 0; i < 100; i++) { const f = (i + 0.5) / 100, y = 1024 - f * 1024; const beet = f > RING_BEET[0] && f < RING_BEET[1]; const strong = i % 10 === 0;
    g.fillStyle = beet ? `rgba(130,30,110,${0.7 + r() * 0.2})` : `rgba(${150 + r() * 40},${80 + r() * 30},${30 + r() * 20},${strong ? 0.75 : 0.35 + r() * 0.2})`; g.fillRect(0, y - (strong || beet ? 3 : 1.5), 64, strong || beet ? 6 : 3); }
  const y = 1024 - RING_GRAN * 1024; g.fillStyle = 'rgba(150,70,20,0.95)'; g.fillRect(0, y - 4, 64, 8); });
RINGTEX.wrapS = THREE.RepeatWrapping; RINGTEX.repeat.set(24, 1);
const RINGWALL = new THREE.Mesh(new THREE.CylinderGeometry(PRI - 0.01, PRI - 0.01, PRIM - PFL, 96, 1, true), new THREE.MeshStandardMaterial({ map: RINGTEX, metalness: 0.35, roughness: 0.45, side: THREE.BackSide }));
RINGWALL.position.y = (PRIM + PFL) / 2; POT.add(RINGWALL); SNOC.push(RINGWALL);
const RINGTEX2 = RINGTEX.clone(); RINGTEX2.needsUpdate = true;
// the clean, shiny inside after the weekend's scrubbing
const SHINYWALL = new THREE.Mesh(new THREE.CylinderGeometry(PRI - 0.012, PRI - 0.012, PRIM - PFL, 96, 1, true), SHINYM); SHINYWALL.position.y = RINGWALL.position.y; SHINYWALL.material.side = THREE.BackSide; POT.add(SHINYWALL); SNOC.push(SHINYWALL);
const SHINYFLOOR = new THREE.Mesh(new THREE.CircleGeometry(PRI - 0.01, 96), SHINYM); SHINYFLOOR.rotation.x = -PI / 2; SHINYFLOOR.position.y = PFL + 0.005; POT.add(SHINYFLOOR);
const MIRROR = new Reflector(new THREE.CircleGeometry(PRI - 0.03, 72), { textureWidth: 1024, textureHeight: 1024, color: 0xb8c2d0, clipBias: 0.003 }); MIRROR.rotation.x = -PI / 2; MIRROR.position.y = PFL + 0.012; POT.add(MIRROR); SNOC.push(MIRROR); MIRROR.visible = false;
const GRIMEFLOOR = new THREE.Mesh(new THREE.CircleGeometry(PRI - 0.01, 96), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#8a5a2e'; g.fillRect(0, 0, 256, 256); const r = rng(2); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,30,10,${0.2 + r() * 0.3})`; g.beginPath(); g.arc(r() * 256, r() * 256, 6 + r() * 20, 0, TAU); g.fill(); } }), roughness: 0.5 }));
GRIMEFLOOR.rotation.x = -PI / 2; GRIMEFLOOR.position.y = PFL + 0.006; POT.add(GRIMEFLOOR);
// the soup in the pot: its surface (with floating carrot and onion pieces) moves down as the week goes on
const SOUPTOP = new THREE.Group(); POT.add(SOUPTOP);
const SOUPDISC = new THREE.Mesh(new THREE.CircleGeometry(PRI - 0.02, 96), SOUPTOPM); SOUPDISC.rotation.x = -PI / 2; SOUPTOP.add(SOUPDISC);
{ const r = rng(77), carrot = M('#ff7a1a', { roughness: 0.4 }), onion = M('#f6efd2', { roughness: 0.35 }), herb = M('#3f8f2a', { roughness: 0.5 });
  for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 2.45, k = r(); const m = at(rbox(k < 0.5 ? 0.24 : 0.3, 0.12, k < 0.5 ? 0.24 : 0.18, k < 0.5 ? carrot : k < 0.85 ? onion : herb, 0.04), Math.cos(a) * d, 0.03, Math.sin(a) * d, 0, r() * PI, 0); m.castShadow = false; SOUPTOP.add(m); } }
SOUPTOP.traverse(o => SNOC.push(o));
const STEAM = [...Array(7)].map((_, i) => { const s = new THREE.Sprite(GLOW('rgba(255,255,255,0.9)', 'rgba(255,255,255,0.25)')); s.material.transparent = true; s.material.opacity = 0.35; s.material.depthWrite = false; s.scale.setScalar(2.4); POT.add(s); return s; });
function steam(t, on = 1) { STEAM.forEach((s, i) => { const k = ((t * 0.25 + i / STEAM.length) % 1); s.visible = on > 0; s.position.set(Math.sin(i * 2.3) * 1.4, soupLevel + 0.5 + k * 5.5, Math.cos(i * 1.7) * 1.2); s.material.opacity = 0.32 * on * Math.sin(k * PI); s.scale.setScalar(1.6 + k * 2.5); }); }
let soupLevel = 3.45;
// k: the soup level (world y of its surface; PFL = empty); o.newSoup for the brand new soup
function soup(y, o = {}) { soupLevel = y; SOUPTOP.visible = y > PFL + 0.005; SOUPTOP.position.y = y; SOUPDISC.material = o.newSoup ? NEWSOUPM : SOUPTOPM; const s = Math.min(1, (y - PFL) / 0.25); SOUPTOP.children.forEach((m, i) => { if (i) m.visible = s > 0.6; });
  SOUPDISC.scale.setScalar(y < PFL + 0.1 ? 0.32 : 1); SOUPDISC.position.set(y < PFL + 0.1 ? 0.4 : 0, 0, y < PFL + 0.1 ? 0.3 : 0); MIRROR.visible = !!o.mirror;
  RINGWALL.visible = !o.shiny; SHINYWALL.visible = SHINYFLOOR.visible = !!o.shiny; GRIMEFLOOR.visible = !o.shiny; }
// invisible colliders for the pot: a ring of thin wall boxes and the stove, so characters can stand by it and lean over the rim
{ const CM = new THREE.MeshBasicMaterial({ visible: false }); const n = 20; for (let i = 0; i < n; i++) { const a = i / n * TAU; const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, PRIM - PB + 0.1, 2 * PR * Math.sin(PI / n) * 0.98), CM);
    b.position.set(Math.cos(a) * (PR - 0.1), (PRIM + PB) / 2, Math.sin(a) * (PR - 0.1)); b.rotation.y = -a; POT.add(b); } }
SNOC.push(STOVE); for (const a of [0, PI / 4]) { const sb = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.3, 4.8), new THREE.MeshBasicMaterial({ visible: false })); sb.position.y = 0.15; sb.rotation.y = a; POT.add(sb); }
// a step stool behind the pot for the cook, and one in front for Dash on Thursday and Friday
function mkStool(w = 3.0, h = 1.0, d = 2.0, col = '#e03131') { const g = new THREE.Group(); box(w, 0.25, d, { fab: 'planks', c: col, bump: 1 }, 0, h - 0.125, 0, g); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.22, h - 0.25, 0.22, '#5b6478', dx * (w / 2 - 0.2), (h - 0.25) / 2, dz * (d / 2 - 0.2), g); return g; }
const STOOLB = mkStool(3.4, 1.2, 2.2, '#2a74f0'); STOOLB.position.set(PX, 0, PZ - PR - 1.2); LUNCH.add(STOOLB);
const STOOLF = mkStool(3.0, 1.0, 2.0, '#e03131'); STOOLF.position.set(PX, 0, PZ + PR + 1.3); LUNCH.add(STOOLF); SDYN.push(STOOLF);
const STOOLF_TOP = 1.0, STOOLB_TOP = 1.2;

// ---------- tools ----------
// the boat paddle: +z from the upper grip along the shaft to the blade (BL = length to the blade's tip)
const PADL = 5.4, PADDLE = new THREE.Group(); LUNCH.add(PADDLE); SNOC.push(PADDLE);
{ const WD = { fab: 'planks', c: '#c08a4e', bump: 1.2 }; PADDLE.add(at(rbox(0.2, 0.2, PADL - 1.4, WD, 0.08), 0, 0, (PADL - 1.4) / 2)); PADDLE.add(at(rbox(0.46, 0.28, 0.28, WD, 0.1), 0, 0, -0.1));
  PADDLE.add(at(rbox(0.85, 0.15, 1.7, WD, 0.07), 0, 0, PADL - 0.85)); PADDLE.add(at(rbox(0.42, 0.17, 0.4, WD, 0.07), 0, 0, PADL - 1.75)); }
// the giant ladle: a long handle along +z from the grip, the ladle's cup at LDL
const LDL = 4.5, LADLE = new THREE.Group(); LUNCH.add(LADLE); SNOC.push(LADLE);
const LADLECUP = new THREE.Group(); LADLE.add(LADLECUP);
const LADM = M('#d5dbe4', { metalness: 0.3, roughness: 0.3, side: THREE.DoubleSide });
{ LADLE.add(at(rbox(0.16, 0.1, LDL - 0.2, LADM, 0.04), 0, 0, (LDL - 0.2) / 2 - 0.3)); LADLE.add(at(rbox(0.26, 0.14, 0.6, '#2b2d42', 0.06), 0, 0, -0.1));
  const cup = lathe([[0, -0.42], [0.2, -0.4], [0.38, -0.25], [0.46, 0.0], [0.45, 0.02], [0.42, 0.0], [0.34, -0.22], [0.18, -0.35], [0, -0.37]], 48, LADM); LADLECUP.add(cup); LADLECUP.position.set(0, -0.05, LDL);
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.39, 32), SOUPTOPM); s.rotation.x = -PI / 2; s.position.y = -0.05; LADLECUP.add(s); LADLECUP.userData.soup = s; }
// the note stuck to the bottom of the ladle's cup, folded small; open, it is held up and read
const NOTE = new THREE.Group(); LADLECUP.add(NOTE); { const n = at(rbox(0.5, 0.06, 0.42, { fab: 'fleece', c: '#f4d35e', bump: 0.6 }, 0.02), 0, -0.44, 0, 0.2, 0.4, 0.1); NOTE.add(n); }
const NOTEOPEN = new THREE.Group(); scene.add(NOTEOPEN); SNOC.push(NOTEOPEN);
{ const t = canvasTex(512, 640, (g) => { g.fillStyle = '#f7dc6f'; g.fillRect(0, 0, 512, 640); g.strokeStyle = 'rgba(150,110,30,0.35)'; g.lineWidth = 3; for (const y of [213, 426]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 640); g.stroke();
    const gr = g.createRadialGradient(256, 320, 120, 256, 320, 420); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(120,70,10,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
    g.fillStyle = '#2b2018'; g.textAlign = 'center'; g.font = '900 96px Cap, sans-serif'; g.fillText('FINALLY.', 256, 200); g.font = '900 76px Cap, sans-serif'; g.fillText('NOW', 256, 330); g.fillText('WASH IT.', 256, 425); g.font = '900 44px Cap, sans-serif'; g.fillText('- THE COOK, 1926', 256, 560); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.875), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 })); p.position.z = 0.005; NOTEOPEN.add(p); NOTEOPEN.userData.p = p;
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.875), new THREE.MeshStandardMaterial({ map: canvasTex(256, 320, (g) => { g.fillStyle = '#f2d35a'; g.fillRect(0, 0, 256, 320); g.strokeStyle = 'rgba(150,110,30,0.35)'; g.lineWidth = 2; for (const y of [107, 213]) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 320); g.stroke(); }), roughness: 0.75 })); bk.rotation.y = PI; bk.position.z = -0.005; NOTEOPEN.add(bk); }
// a bucket (the cook's water bucket, then Dash's soapy one) and a sponge
function mkBucket(col = '#8d93a8', water = '#8fc8ee') { const g = new THREE.Group(); const m = M(col, { metalness: 0.4, roughness: 0.35, side: THREE.DoubleSide });
  g.add(lathe([[0, 0], [0.55, 0], [0.7, 1.2], [0.74, 1.24], [0.66, 1.2], [0.51, 0.06], [0, 0.06]], 40, m)); const w = new THREE.Mesh(new THREE.CircleGeometry(0.64, 32), M(water, { roughness: 0.1 })); w.rotation.x = -PI / 2; w.position.y = 1.0; g.add(w); g.userData.water = w;
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 6, 32, PI), M('#5b6478')); h.position.y = 1.24; g.add(h); return g; }
const BUCKET = mkBucket(); LUNCH.add(BUCKET); SNOC.push(BUCKET);
const STREAM = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 1, 16, 1, true), M('#7cc4f0', { transparent: true, opacity: 0.6, roughness: 0.05, emissive: '#5aa8e0', emissiveIntensity: 0.25 })); LUNCH.add(STREAM); SNOC.push(STREAM);
const SPLASH = [...Array(14)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M('#f2a860', { roughness: 0.15 })); LUNCH.add(m); SNOC.push(m); return m; });
const SOAPB = mkBucket('#ff6f91', '#f4fbff'); LUNCH.add(SOAPB); SDYN.push(SOAPB);
const FOAM = [...Array(9)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17 + (i % 3) * 0.04, 14, 10), M('#ffffff', { roughness: 0.4 })); SOAPB.add(m); const a = i * 2.4, d = (i % 3) * 0.18; m.position.set(Math.cos(a) * d, 1.03 + (i % 2) * 0.08, Math.sin(a) * d); return m; });
const SPONGE = new THREE.Group(); scene.add(SPONGE); SNOC.push(SPONGE); SPONGE.add(at(rbox(0.6, 0.4, 0.9, '#ffd43b', 0.1), 0, 0, 0), at(rbox(0.62, 0.14, 0.92, '#2f9d55', 0.05), 0, -0.22, 0));
const SPARK = [...Array(8)].map((_, i) => { const s = new THREE.Sprite(GLOW('rgba(255,255,255,1)', 'rgba(200,230,255,0.6)')); s.material.depthWrite = false; POT.add(s); return s; });
function sparkle(t, on) { SPARK.forEach((s, i) => { s.visible = on; if (!on) return; const a = i * 0.8 + 0.3, d = 0.6 + (i % 4) * 0.55; s.position.set(Math.cos(a) * d, PFL + 0.15 + (i % 3) * 0.6, Math.sin(a) * d); s.scale.setScalar(0.5 + 0.4 * Math.abs(Math.sin(t * 3 + i))); }); }
// carrots and an onion that drop into the pot
const DROPS = [...Array(4)].map((_, i) => { const g = new THREE.Group(); LUNCH.add(g); SNOC.push(g); if (i < 3) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.1, 16), M('#ff7a1a', { roughness: 0.4 })); c.rotation.x = PI; g.add(c); const l = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 8), M('#3f8f2a')); l.position.y = 0.7; g.add(l); }
  else { const o = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 22), M('#d9a441', { roughness: 0.35 })); o.scale.y = 0.9; g.add(o); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 10), M('#b07a2a')); tp.position.y = 0.62; g.add(tp); } return g; });

// ---------- the tables: two long tables along x with benches; seats face the table ----------
const TTOP = 3.3, TW = 4.4, TABLES = [{ x: 816, z: 17.0, len: 20 }, { x: 816, z: 28.5, len: 20 }];
{ const top = { fab: 'planks', c: '#f3ead6', bump: 0.7 }, leg = '#5b6478', bench = { fab: 'planks', c: '#2a74f0', bump: 1.0 };
  for (const T of TABLES) { box(T.len, 0.3, TW, top, T.x, TTOP - 0.15, T.z, LUNCH); for (const dx of [-T.len / 2 + 1.2, T.len / 2 - 1.2]) for (const dz of [-1.4, 1.4]) box(0.35, TTOP - 0.3, 0.35, leg, T.x + dx, (TTOP - 0.3) / 2, T.z + dz, LUNCH);
    for (const s of [-1, 1]) { const bz = T.z + s * (TW / 2 + 1.75); box(T.len - 1, 0.25, 1.5, bench, T.x, 1.78, bz, LUNCH); for (const dx of [-T.len / 2 + 1.5, 0, T.len / 2 - 1.5]) box(0.3, 1.66, 0.3, leg, T.x + dx, 0.83, bz, LUNCH); } } }
// a seat: hips 0.55 from the bench centre towards the table; s = -1 the back side (facing +z), +1 the front side (facing -z)
const seatAt = (ti, x, s) => { const T = TABLES[ti]; return [x, T.z + s * (TW / 2 + 1.75 - 0.55), s < 0 ? 0 : PI]; };
const ZSKIRT = zara.body.children.find(m => m.isMesh && Math.abs(localBox(m).h.z - 0.65) < 0.01 && Math.abs(localBox(m).h.y - 0.2) < 0.01); ZSKIRT.userData.z0 = ZSKIRT.position.z;
function sitAt(c, seat, f = 'smile') { const [x, z, ry] = seat; Fl(c, x, 2.905, z, 0, ry, 0); sitP(c, 1.5); if (c === zara) { ZSKIRT.scale.z = 0.7; ZSKIRT.position.z = ZSKIRT.userData.z0 - 0.12; } face(c, f); c.aR.sh.rotation.set(-0.1, 0, 0.1); c.aL.sh.rotation.set(-0.1, 0, -0.1); if (c.body.userData.tail) c.body.userData.tail.visible = false; return c; }
// place settings on the tables: a bowl and a spoon lying beside it
const PLACES = [];
function mkPlace(ti, x, s, full = 0.75) { const T = TABLES[ti], g = new THREE.Group(); g.position.set(x, TTOP, T.z + s * (TW / 2 - 0.95)); LUNCH.add(g); const b = mkBowl(); g.add(b); b.userData.fill(full);
  const sp = mkSpoon(); sp.userData.full.visible = false; sp.position.set(0.95, 0.1, -s * 0.62); sp.rotation.y = s < 0 ? 0 : PI; g.add(sp); g.userData = { bowl: b, spoon: sp }; PLACES.push(g); SDYN.push(g); return g; }
// Dash's place: the middle of the back side of the first table; the stack of empty bowls to his right (screen left)
const DASHX = 818, DASHSEAT = seatAt(0, DASHX, -1);
const DPLACE = mkPlace(0, DASHX, -1); const DBOWL = DPLACE.userData.bowl;
const BIGBOWL = mkBowl(0.9, 0.62, { mat: M('#ffd43b', { roughness: 0.25 }), rim: M('#e03131', { roughness: 0.3 }) }); BIGBOWL.position.set(DASHX, TTOP, TABLES[0].z - (TW / 2 - 1.25)); LUNCH.add(BIGBOWL); SDYN.push(BIGBOWL);
const BIGBOWLH = mkBowl(0.9, 0.62, { mat: BIGBOWL.children[0].material, rim: BIGBOWL.children[1].material }); LUNCH.add(BIGBOWLH); SNOC.push(BIGBOWLH);      // the same bowl while the cook holds it (gripped by its sides)
const STACK = new THREE.Group(); STACK.position.set(DASHX - 2.7, 0, 11.0); LUNCH.add(STACK); SDYN.push(STACK);
const STACKN = 40; for (let i = 0; i < STACKN; i++) { const b = mkBowl(0.62, 0.46, { full: 0 }); b.position.y = i * 0.17; b.rotation.y = i * 0.7; b.position.x = Math.sin(i * 1.3) * 0.025; STACK.add(b); }
function stack(n) { STACK.visible = n > 0; STACK.children.forEach((b, i) => b.visible = i < n); }
// the other place settings: Milo, Zara, Mochi and two classmates at the first table; more at the second
const PL = { milo: mkPlace(0, 813.4, -1), zara: mkPlace(0, 822.6, -1), mochi: mkPlace(0, 813.4, 1), k1: mkPlace(0, 818, 1), k2: mkPlace(0, 822.6, 1), gran: mkPlace(1, 823.6, -1, 0.8), k3: mkPlace(1, 811.4, -1), k4: mkPlace(1, 816, -1), k5: mkPlace(1, 808.4, 1) };
PL.dash = DPLACE;
// a spoon held in a fist: gripped through the middle of the fist; +z runs to the bowl of the spoon
const HSPOON = {};
for (const c of ['dash', 'gran', 'milo', 'zara', 'mochi']) { const sp = mkSpoon(); sp.visible = false; ({ dash, gran, milo, zara, mochi })[c].aR.el.add(sp); sp.position.set(0, -0.85, 0); HSPOON[c] = sp; }
function sreset() { potLight.position.set(PX, 3.0, PZ + 1.6); ZSKIRT.scale.z = 1; ZSKIRT.position.z = ZSKIRT.userData.z0; MIRROR.visible = false; potLight.intensity = 0; PLACES.forEach(p => { p.visible = true; p.userData.spoon.visible = true; p.userData.bowl.userData.fill(0.75); p.userData.bowl.userData.soup.material = SOUPTOPM; }); BIGBOWL.visible = false; BIGBOWLH.visible = false; stack(0); BANNER.visible = false; dayCard(0);
  for (const k in HSPOON) HSPOON[k].visible = false; PADDLE.visible = false; LADLE.visible = false; NOTE.visible = false; NOTEOPEN.visible = false; BUCKET.visible = false; STREAM.visible = false; SPLASH.forEach(s => s.visible = false);
  SOAPB.visible = false; SPONGE.visible = false; DROPS.forEach(d => d.visible = false); STOOLF.visible = false; soup(3.45); steam(0, 0); sparkle(0, false); LADLECUP.userData.soup.visible = false; LUNCH.visible = true; }
MOODS.lunch = { ...MOODS.day, hs: '#fff3e0', hi: 2.3, si: 2.4, ex: 1.05 }; CLOUDCOL.lunch = CLOUDCOL.day;
MOODS.lunchdusk = { ...MOODS.dusk, hs: '#ffd9b0', hi: 1.9, si: 1.4, ex: 1.05 }; CLOUDCOL.lunchdusk = CLOUDCOL.dusk;
const lunchLight = new THREE.PointLight('#fff1dc', 0, 70, 1.2); lunchLight.position.set(LXC, 12.5, 17); scene.add(lunchLight);
const potLight = new THREE.PointLight('#f4f8ff', 0, 16, 1.2); potLight.position.set(PX, 3.0, PZ + 1.6); scene.add(potLight);
DYNP.push(...SDYN); NOCOLL.push(...SNOC);
