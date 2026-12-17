// ====================== EVERYONE GETS A LETTER: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
const noHit = (m) => { m.traverse(o => { o.userData.noCollide = true; }); return m; };
// handwriting: the house writes in a neat old italic, the kids in a round print
for (const [f, fam, st, wt] of [['nunito-latin-600-italic', 'Ink', 'italic', '600'], ['nunito-latin-700-normal', 'Kid', 'normal', '700']]) { const ff = new FontFace(fam, `url(node_modules/@fontsource/nunito/files/${f}.woff2)`, { style: st, weight: wt }); await ff.load(); document.fonts.add(ff); }

// ---------- Milo's living room: door frames that cover the wall edges, the window, curtains ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
const WX0 = 398.5, WX1 = 409.5, WY0 = 3.3, WY1 = 9.3, WXC = 404;
for (const x of [WX0, WX1]) box(0.6, WY1 - WY0 + 0.6, 1.3, WHITE, x, (WY0 + WY1) / 2, -8.35); box(WX1 - WX0 + 1.4, 0.5, 1.7, WHITE, WXC, WY0 - 0.05, -8.3); box(WX1 - WX0 + 1.0, 0.6, 1.3, WHITE, WXC, WY1 + 0.1, -8.35);
{ const CL = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }; const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.2, CL, (xa + xb) / 2, (ya + yb) / 2, -8.74);
  seg(394.4, WX0, -0.2, 23.4); seg(WX0, WX1, -0.2, WY0); seg(WX0, WX1, WY1, 23.4); seg(WX1, 420, -0.2, 23.4); seg(380, 388.6, -0.2, 23.4); seg(388.6, 394.4, 10.2, 23.4);
  const rf = box(44, 0.5, 6.6, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 400, 24.6, -11.9); rf.rotation.x = -0.45;
  box(WX1 - WX0 + 0.4, 0.6, 0.8, DARKWOOD, WXC, WY0 - 0.9, -9.2); for (let k = 0; k < 18; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), M(['#ff5d8f', '#ffd43b', '#ffffff'][k % 3])); b.position.set(WX0 + 0.5 + k * 0.6, WY0 - 0.5, -9.25); scene.add(b); } }
const BIRDH = new THREE.Group(); BIRDH.position.set(WXC + 9.5, 0, -13.2); scene.add(BIRDH); cyl(0.14, 5.2, '#5a3a22', 0, 2.35, 0, BIRDH, 8); box(1.5, 1.3, 1.3, { fab: 'planks', c: '#3f8fd6', bump: 1.2 }, 0, 5.6, 0, BIRDH);
for (const s of [-1, 1]) { const r = box(1.25, 0.16, 1.7, '#c0392b', s * 0.47, 6.55, 0, BIRDH); r.rotation.z = -s * 0.7; } { const h = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#15151c' })); h.rotation.y = PI; h.position.set(0, 5.75, -0.66); BIRDH.add(h); cyl(0.05, 0.5, '#5a3a22', 0, 5.2, -0.85, BIRDH, 6).rotation.x = PI / 2; }
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
// knitting for Grandma: needles and a growing scarf
const KNIT = new THREE.Group(); gran.body.add(KNIT); { const Y = { fab: 'knit', c: '#ff6f91' }; KNIT.add(at(rbox(1.0, 0.1, 1.3, Y, 0.04), 0, 0.57, 0.98), at(rbox(1.0, 1.15, 0.1, Y, 0.04), 0, 0.04, 1.66));
  const n1 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), -0.5, -0.9, 0.2, 0.3, 0, 0.6), n2 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), 0.5, -0.9, 0.2, 0.3, 0, -0.6); gran.aR.el.add(n1); gran.aL.el.add(n2); KNIT.userData.n = [n1, n2]; }
// ---------- the street outside the living-room window ----------
scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.visible = false; });
{ const X = 391.5; box(200, 0.3, 90, TX.grass, 400, -0.4, -62); box(40, 0.3, 8.3, TX.grass, 418.5, -0.4, -12.85); box(8, 0.3, 8.3, TX.grass, 380.5, -0.4, -12.85);
  box(200, 0.3, 4.6, TX.walk, 400, -0.1, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.2, -28); for (let x = 303.5; x < 500; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(200, 0.3, 4.2, TX.walk, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 26, -20.4); lamp(X - 12, -20.4);
  for (const [hx, wall, roof, door] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a'], [X + 12.5, '#9fc5e8', '#4a5568', '#f4f1e8'], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; gb.castShadow = gb.receiveShadow = true; g.add(gb); }
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 1.2, 3.1, 6.35, g, 0.12);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.position.set(431, 47, -160); scene.add(SUN1);
// ---------- paper: envelopes and letters, drawn on canvas ----------
const INK = '#1d2a5a', OLD = '#f1e2bd', PENCIL = '#3b3d48';
function agedPaper(g, W, H, base = OLD) { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(W + H); for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H, s = 20 + r() * 70, gr = g.createRadialGradient(x, y, 2, x, y, s); gr.addColorStop(0, 'rgba(150,110,50,0.12)'); gr.addColorStop(1, 'rgba(150,110,50,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
  const e = g.createLinearGradient(0, 0, W, 0); e.addColorStop(0, 'rgba(120,80,30,0.18)'); e.addColorStop(0.08, 'rgba(120,80,30,0)'); e.addColorStop(0.92, 'rgba(120,80,30,0)'); e.addColorStop(1, 'rgba(120,80,30,0.18)'); g.fillStyle = e; g.fillRect(0, 0, W, H); }
function writeLines(g, lines, x, y, lh, font, color, o = {}) { g.font = font; g.fillStyle = color; g.textBaseline = 'alphabetic'; g.textAlign = o.align || 'left'; const r = rng(lines.length * 17 + 3);
  lines.forEach((l, i) => { if (!o.wobble) { g.fillText(l, x + (o.indent && o.indent[i] || 0), y + i * lh); return; } let cx = x + (o.indent && o.indent[i] || 0); for (const ch of l) { g.save(); g.translate(cx, y + i * lh + (r() - 0.5) * o.wobble); g.rotate((r() - 0.5) * 0.12); g.fillText(ch, 0, 0); g.restore(); cx += g.measureText(ch).width * 1.02; } }); }
// an envelope: one thin box, the address on its front face, the flap on the back
function mkEnv(draw, o = {}) { const paper = o.paper || '#fffdf2';
  const front = canvasTex(512, 332, (g, W, H) => { if (o.aged) agedPaper(g, W, H, paper); else { g.fillStyle = paper; g.fillRect(0, 0, W, H); } g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
    if (o.stamp !== false) { g.fillStyle = o.stampC || '#e03131'; g.fillRect(W - 112, 24, 82, 96); g.strokeStyle = '#fffdf2'; g.lineWidth = 5; g.setLineDash([6, 5]); g.strokeRect(W - 108, 28, 74, 88); g.setLineDash([]); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(W - 71, 72, 18, 0, 7); g.fill(); } draw(g, W, H); });
  const back = canvasTex(256, 166, (g, W, H) => { if (o.aged) agedPaper(g, W, H, paper); else { g.fillStyle = paper; g.fillRect(0, 0, W, H); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(4, 4); g.lineTo(W / 2, H * 0.62); g.lineTo(W - 4, 4); g.stroke();
    if (o.seal) { g.fillStyle = '#a3262e'; g.beginPath(); g.arc(W / 2, H * 0.6, 22, 0, 7); g.fill(); g.fillStyle = '#c9414a'; g.font = '900 22px Cap'; g.textAlign = 'center'; g.fillText('13', W / 2, H * 0.6 + 8); } });
  const side = M(paper, { roughness: 0.85 }); const m = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.84, 0.03), [side, side, side, side, new THREE.MeshStandardMaterial({ map: front, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: back, roughness: 0.8 })]);
  m.castShadow = true; m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.visible = false; scene.add(g); return noHit(g); }
const addr = (lines, font = 'italic 600 54px Ink', col = INK, y0 = 160, lh = 62) => (g) => writeLines(g, lines, 70, y0, lh, font, col);

// ---------- handwriting styles ----------
const BLUE = '#1f4fc4';                                                            // A Friend's neat, curly, blue ink
const FRIEND = (px) => `italic 600 ${px}px Ink`;
// envelopes: A Friend's (blue curly), other people's (plain), and the town's letters to the mailman
const ENVS_FRIEND = [['Mister Pell', 'No. 7, Our Street'], ['Miss Hobb', 'No. 9, Our Street'], ['Mr. Gruber', 'No. 11, Our Street'], ['Mrs. Okafor', 'No. 13, Our Street'], ['The Lees', 'No. 15, Our Street']]
  .map(l => mkEnv((g) => writeLines(g, l, 60, 170, 70, FRIEND(54), BLUE), { stampC: '#2f9d55' }));
const ENV_BANK = mkEnv((g) => { g.fillStyle = '#e8eef8'; g.fillRect(40, 40, 300, 70); writeLines(g, ['TOWN BANK'], 60, 92, 0, '900 44px Cap', '#2b2d42'); writeLines(g, ['No. 14, Our Street'], 60, 230, 0, '700 42px Kid', '#2b2d42'); }, { stampC: '#7443e0' });
const ENV_BILL = mkEnv((g) => { writeLines(g, ['WATER CO.'], 60, 92, 0, '900 46px Cap', '#c81e1e'); writeLines(g, ['No. 14, Our Street'], 60, 230, 0, '700 42px Kid', '#2b2d42'); }, { stampC: '#ff8a1f' });
const ENV_KIDS = mkEnv((g) => { writeLines(g, ['TO: THE', 'MAILMAN!'], 50, 170, 80, '700 66px Kid', '#3b3d48', { wobble: 6 }); g.fillStyle = '#ffd43b'; g.strokeStyle = '#e0a800'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 16 : 36, a = -PI / 2 + i * PI / 5; g.lineTo(330 + rr * Math.cos(a), 270 + rr * Math.sin(a)); } g.closePath(); g.fill(); g.stroke(); }, { stampC: '#2a74f0' });
const ENV_GRAN = mkEnv((g) => writeLines(g, ['To our dear', 'Mailman, No. 17'], 50, 160, 70, 'italic 600 56px Ink', '#6a1f6e'), { stampC: '#e03131', paper: '#fff6fb' });
const tomatoArt = (g, x, y, r) => { g.fillStyle = '#e03131'; g.beginPath(); g.ellipse(x, y, r, r * 0.85, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.3, r * 0.22, r * 0.14, -0.5, 0, 7); g.fill();
  g.fillStyle = '#2f9d55'; for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.22, y - r * 0.8 + Math.sin(a) * r * 0.12, r * 0.28, r * 0.09, a, 0, 7); g.fill(); } };
const ENV_PELL = mkEnv((g) => { writeLines(g, ['TO THE MAILMAN'], 40, 120, 0, '900 48px Cap', '#8a241a'); tomatoArt(g, 210, 238, 66); }, { stampC: '#2f6b4f' });
const ENV_ALL = [...ENVS_FRIEND, ENV_BANK, ENV_BILL, ENV_KIDS, ENV_GRAN, ENV_PELL];
function mkSheet(tex, w, h, paper) { const side = M(paper, { roughness: 0.85 }); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), [side, side, side, side, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), side]); m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.visible = false; scene.add(g); return noHit(g); }
// sheets: letters, the route list, Mochi's drawings, Grandma's four pages
function lettersheet(lines, sig, o = {}) { return canvasTex(640, 800, (g, W, H) => { g.fillStyle = o.paper || '#fffdf6'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(60,110,200,0.18)'; g.lineWidth = 2; for (let y = 96; y < H - 20; y += 72) { g.beginPath(); g.moveTo(30, y + 12); g.lineTo(W - 30, y + 12); g.stroke(); }
  writeLines(g, lines, 40, 96, 72, FRIEND(o.px || 46), BLUE); if (sig) writeLines(g, sig, 300, 96 + 72 * (lines.length + 0.5), 72, FRIEND(o.sigPx || 54), BLUE); }); }
const SHEET_PELL = mkSheet(lettersheet(['Dear Mister Pell,', 'Your tomatoes are', 'the best on the street.'], ['From,', 'A Friend'], { px: 48 }), 2.0, 2.5, '#fffdf6');
const SHEET_HOBB = mkSheet(lettersheet(['Dear Miss Hobb,', 'Your roses look', 'lovely this year.'], ['Yours,', 'A Friend'], { px: 48 }), 2.0, 2.5, '#fffdf6');
const ROUTETEX = canvasTex(640, 820, (g, W, H) => { g.fillStyle = '#fffef4'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(60,110,200,0.2)'; g.lineWidth = 2; for (let y = 170; y < H; y += 76) { g.beginPath(); g.moveTo(24, y + 14); g.lineTo(W - 24, y + 14); g.stroke(); }
  writeLines(g, ['My Route'], W / 2, 118, 0, FRIEND(72), BLUE, { align: 'center' }); writeLines(g, ['No. 7   Mister Pell', 'No. 9   Miss Hobb', 'No. 11  Mr. Gruber', 'No. 13  Mrs. Okafor', 'No. 14  Milo & family', 'No. 15  the Lees', 'No. 17  (me)'], 40, 230, 76, FRIEND(44), BLUE); });
const CLIP = new THREE.Group(); { box(2.1, 2.7, 0.08, { fab: 'planks', c: '#b98a5a', bump: 0.6 }, 0, 0, -0.03, CLIP); const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.45), new THREE.MeshStandardMaterial({ map: ROUTETEX, roughness: 0.85 })); sh.position.set(0, -0.08, 0.02); CLIP.add(sh);
  rb(0.9, 0.3, 0.14, M('#b9bcc6', { metalness: 0.8, roughness: 0.3 }), 0, 1.25, 0.06, CLIP, 0.05); } scene.add(noHit(CLIP)); CLIP.visible = false;
// Mochi's drawings of the mailman: mostly mustache
function mustacheDrawing(big) { return canvasTex(640, 800, (g, W, H) => { g.fillStyle = '#fffef8'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
  const cx = W / 2, cy = big ? 380 : 330; g.lineWidth = 9; g.strokeStyle = '#e8a86a'; g.fillStyle = '#ffd9b0'; g.beginPath(); g.ellipse(cx, cy, big ? 120 : 140, big ? 135 : 160, 0, 0, 7); g.fill(); g.stroke();
  const hr = big ? 120 : 140, hy = cy - (big ? 125 : 150); g.fillStyle = '#2a4f9e'; g.beginPath(); g.ellipse(cx, hy, hr, 50, 0, PI, 0); g.fill(); g.fillRect(cx - hr, hy - 5, hr * 2, 26); g.fillStyle = '#ffd43b'; g.fillRect(cx - 25, hy - 30, 50, 26);
  g.fillStyle = '#1b1b22'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 45, cy - 50, 14, 0, 7); g.fill(); }
  g.fillStyle = '#6b3f22'; g.strokeStyle = '#4a2a14'; g.lineWidth = 7; const mw = big ? 310 : 270, mh = big ? 330 : 170;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx, cy + 20); g.bezierCurveTo(cx + s * mw * 0.4, cy - mh * 0.4, cx + s * mw, cy - mh * 0.1, cx + s * mw * 1.05, cy + mh * 0.6); g.bezierCurveTo(cx + s * mw * 0.7, cy + mh * 0.5, cx + s * mw * 0.35, cy + mh * 0.9, cx, cy + 40 + mh * 0.25); g.closePath(); g.fill(); g.stroke(); }
  for (let i = 0; i < (big ? 26 : 14); i++) { const s = i % 2 ? 1 : -1, k = (i >> 1) / (big ? 13 : 7); g.strokeStyle = '#3a200e'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + s * mw * k * 0.9, cy + 10 + mh * 0.2); g.lineTo(cx + s * mw * k * 0.95, cy + mh * (0.5 + 0.3 * Math.sin(i))); g.stroke(); }
  g.fillStyle = '#e03131'; for (const [x, y] of [[90, 90], [550, 110], [80, 690], [560, 700]]) { g.beginPath(); g.moveTo(x, y + 18); g.bezierCurveTo(x - 40, y - 12, x - 10, y - 34, x, y - 10); g.bezierCurveTo(x + 10, y - 34, x + 40, y - 12, x, y + 18); g.fill(); }
  writeLines(g, [big ? 'MALEMAN 4 EVR' : 'MALEMAN'], cx, H - 70, 0, '700 64px Kid', '#7443e0', { align: 'center' }); }); }
const DRAW1 = mkSheet(mustacheDrawing(false), 2.0, 2.5, '#fffef8'), DRAW2 = mkSheet(mustacheDrawing(true), 2.0, 2.5, '#fffef8');
const GRANTEX = (n) => canvasTex(640, 800, (g, W, H) => { g.fillStyle = '#fff6fb'; g.fillRect(0, 0, W, H); const r = rng(n * 7 + 1); for (let y = 90; y < H - 40; y += 54) { const w = 400 + r() * 160; g.strokeStyle = '#6a1f6e'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, y); for (let x = 40; x < 40 + w; x += 14) g.lineTo(x, y + Math.sin(x * 0.3 + r() * 3) * 7); g.stroke(); }
  writeLines(g, [String(n) + '.'], W - 70, H - 40, 0, 'italic 600 40px Ink', '#6a1f6e'); });
const GRANP = [1, 2, 3, 4].map(n => mkSheet(GRANTEX(n), 2.0, 2.5, '#fff6fb'));
const BLANK = mkSheet(canvasTex(64, 80, (g, W, H) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H); }), 2.0, 2.5, '#fffdf6');
// the mailman's own writing desk evening: a pile of blue envelopes
const PILE = new THREE.Group(); { const r = rng(91); for (let i = 0; i < 14; i++) { const e = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.03, 0.84), M(i % 3 ? '#fffdf2' : '#eef4ff', { roughness: 0.85 })); e.position.set((r() - 0.5) * 0.25, 0.02 + i * 0.035, (r() - 0.5) * 0.2); e.rotation.y = (r() - 0.5) * 0.5; e.castShadow = e.receiveShadow = true; PILE.add(e); } } scene.add(noHit(PILE)); PILE.visible = false;
// pencil and crayon laid between two points (copied from the shared props)
const PENCILO = new THREE.Group(); { cyl(0.075, 1.0, '#ffd43b', 0, 0.5, 0, PENCILO, 6); cyl(0.075, 0.16, '#ff8fa3', 0, 1.06, 0, PENCILO, 6); cyl(0.075, 0.2, '#f1d9a8', 0, -0.06, 0, PENCILO, 6, 0.02); } scene.add(noHit(PENCILO));
const PEN2 = PENCILO.clone(); scene.add(noHit(PEN2)); const PEN3 = new THREE.Group(); { cyl(0.07, 1.0, '#1f4fc4', 0, 0.5, 0, PEN3, 8); cyl(0.07, 0.18, '#d7dbe6', 0, -0.05, 0, PEN3, 8, 0.02); } scene.add(noHit(PEN3));
const CRAYON = new THREE.Group(); { cyl(0.1, 0.8, '#6b3f22', 0, 0.4, 0, CRAYON, 10); cyl(0.1, 0.18, '#4a2a14', 0, -0.06, 0, CRAYON, 10, 0.02); } scene.add(noHit(CRAYON));
const CRAY2 = new THREE.Group(); { cyl(0.1, 0.8, '#e03131', 0, 0.4, 0, CRAY2, 10); cyl(0.1, 0.18, '#c81e1e', 0, -0.06, 0, CRAY2, 10, 0.02); } scene.add(noHit(CRAY2));
const _sa = new THREE.Vector3();
function stick(o, tip, end) { o.visible = true; _sa.copy(end).sub(tip); o.position.copy(tip); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _sa.normalize()); }

// ---------- satchels: one on the kids (Milo wears it), a bulging one for the mailman at the end ----------
const LEA = { fab: 'fleece', c: '#8a5a2b' }, LEA2 = { fab: 'fleece', c: '#6e4520' };
function envFan(n, w, seed) { const g = new THREE.Group(); const r = rng(seed); const cols = ['#fffdf2', '#eef4ff', '#fff3c4', '#ffe0e9', '#e8f7e4'];
  for (let i = 0; i < n; i++) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.62 + r() * 0.2, 0.42 + r() * 0.08, 0.03), M(cols[i % 5], { roughness: 0.85 })); e.position.set((r() - 0.5) * w, r() * 0.12, (i - n / 2) * 0.045); e.rotation.z = (r() - 0.5) * 0.5; e.rotation.y = (r() - 0.5) * 0.15; e.castShadow = true; g.add(e);
    if (i % 3 === 0) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.01), M(['#e03131', '#2f9d55', '#2a74f0'][i % 3])); st.position.set(0.2, 0.1, 0.02); e.add(st); } } return g; }
// kids' satchel (on Milo's right hip, strap over the left shoulder); its flap opens; full or empty
const KSAT = new THREE.Group(); milo.body.add(KSAT); KSAT.position.set(0.47, 0.58, 0.76);
{ rb(0.95, 0.95, 0.46, LEA, 0, 0, 0, KSAT, 0.14); rb(0.2, 2.15, 0.06, LEA2, -0.52, 0.84, -0.22, KSAT, 0.03).rotation.z = 0.98; }
const KFILL = envFan(9, 0.55, 5); KFILL.position.set(0, 0.42, 0); KFILL.scale.set(1, 1, 0.9); KSAT.add(KFILL);
const KDARK = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.02, 0.32), new THREE.MeshBasicMaterial({ color: '#2a1a0c' })); KDARK.position.set(0, 0.47, 0); KSAT.add(KDARK);
const KFLAP = new THREE.Group(); KFLAP.position.set(0, 0.49, -0.25); KSAT.add(KFLAP); rb(0.99, 0.08, 0.52, LEA2, 0, 0.0, 0.25, KFLAP, 0.03);
const KDOWN = new THREE.Group(); KFLAP.add(KDOWN); rb(0.99, 0.42, 0.06, LEA2, 0, -0.2, 0.52, KDOWN, 0.03); rb(0.24, 0.2, 0.06, '#ffd43b', 0, -0.3, 0.57, KDOWN, 0.03);
function ksat(on, full = true, flap = 1) { KSAT.visible = on; KFILL.visible = full; KDARK.visible = flap > 0.1; KFLAP.rotation.x = -2.2 * flap; }
// the mailman's bulging satchel at the end (encloses his own satchel; letters bursting out of the top)
function mkBig() { const G = new THREE.Group(); rb(1.18, 1.25, 0.9, LEA, 0, 0, 0, G, 0.22); rb(0.24, 0.24, 0.08, '#ffd43b', 0, 0.2, 0.47, G, 0.04); const f = envFan(16, 0.45, 17); f.position.set(0, 0.62, 0); f.scale.set(0.95, 1.6, 1.4); G.add(f);
  const f2 = envFan(7, 0.4, 29); f2.position.set(0.0, 1.02, 0.05); f2.rotation.z = 0.08; f2.scale.set(0.9, 1.3, 1); G.add(f2); return G; }
const BIGSAT = mkBig(); mail.body.add(BIGSAT); BIGSAT.position.set(0.15, 0.62, 0.98);
// satchels held in the hand by the top of the strap: the mailman's own (line 9, 23) and the bulging one (line 27)
function mkHeld(big) { const G = new THREE.Group(); const s = big ? mkBig() : new THREE.Group(); if (!big) { rb(0.95, 0.95, 0.46, LEA, 0, 0, 0, s, 0.14); rb(0.99, 0.42, 0.06, LEA2, 0, 0.29, 0.26, s, 0.03); rb(0.24, 0.2, 0.06, '#ffd43b', 0, 0.2, 0.31, s, 0.03); }
  s.position.y = -1.5; G.add(s); for (const x of [-0.42, 0.42]) { const st = box(0.14, 1.2, 0.08, LEA2, x * 0.5, -0.55, 0, G); st.rotation.z = x > 0 ? 0.35 : -0.35; } G.visible = false; scene.add(G); return noHit(G); }
const HSAT = mkHeld(false), HBIG = mkHeld(true);
const MSAT = mail.body.children.filter(o => o.isMesh && o.position.z > 0.52);
function mailSat(on) { MSAT.forEach(o => { o.visible = on; }); }
// sick day: a long striped scarf, a very red nose, a tissue
const SCARF = new THREE.Group(); mail.body.add(SCARF); { const SC = { fab: 'stripes', c: '#e03131', c2: '#ffffff', n: 4 }; rb(2.25, 0.5, 1.28, SC, 0, 2.12, 0, SCARF, 0.2); rb(0.5, 1.5, 0.16, SC, 0.45, 1.3, 0.66, SCARF, 0.08).rotation.z = 0.12; rb(0.5, 1.1, 0.16, SC, -0.35, 1.5, 0.75, SCARF, 0.08).rotation.z = -0.2; }
const NOSE = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), M('#ff3b3b', { roughness: 0.35, emissive: '#801010', emissiveIntensity: 0.2 })); NOSE.position.set(0, 0.68, 0.8); mail.neck.add(NOSE);
const TISSUE = new THREE.Group(); rb(0.55, 0.5, 0.4, '#ffffff', 0, 0, 0, TISSUE, 0.18); mail.aL.el.add(TISSUE); TISSUE.position.set(0, -1.12, 0.2);
function sick(on) { SCARF.visible = on; NOSE.visible = on; TISSUE.visible = on; }

// ---------- Mister Pell's door, covered in a hundred letters; his tomato plants ----------
const PDOOR = new THREE.Group(); H_7.door.add(PDOOR);
{ const r = rng(77), paper = ['#fffdf2', '#eef4ff', '#fff3c4', '#fffdf6', '#f1e2bd']; let z = 0.47; const T = [0, 1, 2, 3].map(k => canvasTex(256, 168, (g, W, H) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H); writeLines(g, ['Dear Mister', 'Pell,'], 18, 52, 40, FRIEND(30), BLUE); for (let y = 118; y < H - 10; y += 22) { g.strokeStyle = 'rgba(31,79,196,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, y); g.lineTo(60 + ((k * 37 + y) % 160), y); g.stroke(); } }));
  for (let row = 0; row < 9; row++) for (let col = 0; col < 5; col++) { if (row === 4 && (col === 2 || col === 3)) continue; const x = 0.32 + col * 0.72 + (r() - 0.5) * 0.18, y = 0.55 + row * 0.7 + (r() - 0.5) * 0.12; if (x > 2.7 && y > 2.6 && y < 3.8) continue;
    const tall = r() > 0.55, w = tall ? 0.62 : 0.86, h = tall ? 0.8 : 0.58; const side = M(paper[(row + col) % 5], { roughness: 0.85 }); const face = tall ? new THREE.MeshStandardMaterial({ map: T[(row * 5 + col) % 4], roughness: 0.85 }) : side;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), [side, side, side, side, face, side]); m.position.set(x, y, z); m.rotation.z = (r() - 0.5) * 0.35; z += 0.006; m.castShadow = true; PDOOR.add(m); } }
noHit(PDOOR);
const PNEW = mkSheet(lettersheet(['Dear Mister Pell,', 'Your tomatoes are', 'the best on the street.'], ['From,', 'A Friend'], { px: 48 }), 2.0, 2.5, '#fffdf6');
function tomatoPlant(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(0.12, 3.2, 0.12, WOOD, 0, 1.6, 0, g); const r = rng(Math.floor(x * 3 + z));
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + r() * 0.2, 0), M(i % 2 ? '#2f8f3f' : '#3fae4a', { flatShading: true })); m.position.set((r() - 0.5) * 1.0, 0.7 + i * 0.42, (r() - 0.5) * 0.9); m.castShadow = true; g.add(m); }
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2 + r() * 0.06, 14, 10), M('#e8291f', { roughness: 0.35 })); m.position.set((r() - 0.5) * 1.1, 0.9 + r() * 2.0, 0.45 + r() * 0.15); m.castShadow = true; g.add(m); } }
for (const x of [-81.6, -79.9]) tomatoPlant(x, -14.2);

// ---------- the mailman's own mailbox, at the end of his garden path, and the letters it cannot hold ----------
const MBX = 51.6, MBZ = -13.0, MBY = 3.05;
const MBOX = new THREE.Group(); MBOX.position.set(MBX, 0, MBZ); scene.add(MBOX);
{ const BL = M('#2a74f0', { roughness: 0.4, metalness: 0.15 }); box(0.36, MBY - 0.5, 0.36, WOOD, 0.3, (MBY - 0.5) / 2, 0, MBOX); box(1.9, 0.12, 1.2, BL, 0, MBY - 0.5, 0, MBOX); box(1.9, 0.12, 1.2, BL, 0, MBY + 0.56, 0, MBOX);
  for (const s of [-1, 1]) box(1.9, 1.1, 0.1, BL, 0, MBY + 0.03, s * 0.55, MBOX); box(0.1, 1.1, 1.2, BL, 0.95, MBY + 0.03, 0, MBOX);
  const n = label('17', 0.9, 0.55, { bg: '#2a74f0', fg: '#ffffff' }); n.position.set(0, MBY + 0.03, 0.62); MBOX.add(n); const n2 = n.clone(); n2.rotation.y = PI; n2.position.z = -0.62; MBOX.add(n2);
  box(0.06, 0.8, 0.12, '#ff3b3b', 0.6, MBY + 0.8, 0.66, MBOX); box(0.06, 0.24, 0.42, '#ff3b3b', 0.6, MBY + 1.08, 0.87, MBOX); }
const MBDARK = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.06), new THREE.MeshBasicMaterial({ color: '#0c1a30' })); MBDARK.rotation.y = -PI / 2; MBDARK.position.set(0.88, MBY + 0.03, 0); MBOX.add(MBDARK);
const MBIN = []; { const r = rng(55); const cols = ['#fffdf2', '#eef4ff', '#fff3c4', '#ffe0e9', '#e8f7e4', '#fff6fb'];
  for (let i = 0; i < 46; i++) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.5), M(cols[i % 6], { roughness: 0.85 })); e.castShadow = e.receiveShadow = true; MBOX.add(e); MBIN.push(e);
    if (i < 12) { e.position.set(-0.4 + r() * 0.9, MBY - 0.4 + i * 0.075, (r() - 0.5) * 0.45); e.rotation.y = (r() - 0.5) * 0.6; }                        // stacked inside
    else if (i < 24) { const k = i - 12; e.position.set(-0.8 - r() * 0.3, MBY - 0.3 + (k % 6) * 0.14, (r() - 0.5) * 0.5); e.rotation.set((r() - 0.5) * 0.4, (r() - 0.5) * 0.8, 0.25 + r() * 0.5); }   // bursting out of the mouth
    else { const k = i - 24, a = r() * TAU, rr = 0.4 + r() * 1.5; e.position.set(Math.max(-1.85, -1.0 + Math.cos(a) * rr * 0.6), 0.05 + (k % 4) * 0.035, Math.sin(a) * rr * 0.6); e.rotation.y = r() * TAU; } } }       // a drift on the grass below
noHit(MBOX);
function mbFill(n) { MBIN.forEach((e, i) => { e.visible = i < n; }); }
const MBMOUTH = V3w(MBX - 1.0, MBY + 0.05, MBZ);
function V3w(x, y, z) { return new THREE.Vector3(x, y, z); }

// ---------- living room at night: the table with four chairs, a lamp on the table ----------
const TBX = 403, TBZ = 2.2, TBY = 3.6;
box(7.2, 0.25, 3.6, WOOD, TBX, TBY - 0.125, TBZ); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.3, TBY - 0.25, 0.3, DARKWOOD, TBX + sx * 3.3, (TBY - 0.25) / 2, TBZ + sz * 1.5);
function chair(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(2.0, 0.2, 1.9, WOOD, 0, 1.75, 0, g); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.2, 1.65, 0.2, DARKWOOD, sx * 0.85, 0.82, sz * 0.8, g); box(2.0, 2.6, 0.2, WOOD, 0, 3.15, -0.92, g); return g; }
const CH = { mom: chair(400.95, -1.1, 0), gran: chair(405.15, -1.1, 0), pell: chair(397.9, 2.4, PI / 2), mochi: chair(408.3, 2.3, -PI / 2) };
const TLAMP = new THREE.Group(); TLAMP.position.set(TBX + 0.1, TBY, TBZ - 0.1); scene.add(TLAMP); cyl(0.45, 0.15, '#d9a441', 0, 0.08, 0, TLAMP, 14); cyl(0.08, 1.4, '#d9a441', 0, 0.8, 0, TLAMP, 8); cyl(0.6, 0.75, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.2 }), 0, 1.7, 0, TLAMP, 16, 0.32);
const tLight = new THREE.PointLight('#ffc27a', 0, 40, 1.4); tLight.position.set(TBX + 0.1, TBY + 2.6, TBZ - 0.4); scene.add(tLight);
// the extra moods
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.aft = { ...MOODS.day, sky: skyTex([[0, '#2a6fd0'], [0.6, '#8cc4f2'], [1, '#ffe2b0']]), hs: '#ffe2bd', sc: '#ffd59a', si: 3.3, fog: '#f2dcc0' }; CLOUDCOL.aft = ['#fff0dc', 1];
MOODS.sunset = { ...MOODS.dusk, hi: 1.55, si: 3.0, ex: 1.03 }; CLOUDCOL.sunset = CLOUDCOL.dusk;
MOODS.night = { ...MOODS.night, hi: 1.15, si: 1.4 };
MOODS.innight = { ...MOODS.inside, hi: 1.55, si: 1.2, ex: 1.08 }; CLOUDCOL.innight = CLOUDCOL.inside;
const NFILL = new THREE.PointLight('#c4d2ff', 0, 70, 1.0); scene.add(NFILL);
const PORCHL = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffcf80', 0, 18, 1.4); scene.add(l); return l; });
const DYNP = [];
[mail, gran, milo, zara, dash, mom, mochi, t1, t2].forEach(registerColliders);
function oreset() { curtains(0); KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); SUNM.opacity = 1; SUN1.visible = false;
  for (const o of [...ENV_ALL, SHEET_PELL, SHEET_HOBB, PNEW, CLIP, DRAW1, DRAW2, ...GRANP, BLANK, PILE, PENCILO, PEN2, PEN3, CRAYON, CRAY2]) o.visible = false;
  ksat(false); BIGSAT.visible = false; HSAT.visible = false; HBIG.visible = false; mailSat(true); sick(false); PNEW.scale.setScalar(1); PILE.scale.set(1, 1, 1); mbFill(0); NFILL.intensity = 0; tLight.intensity = 0; PORCHL.forEach(l => { l.intensity = 0; }); }
