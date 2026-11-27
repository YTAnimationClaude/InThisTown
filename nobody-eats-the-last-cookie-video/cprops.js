// ====================== THE LAST COOKIE: props and sets ======================
const CDYN = [];                                                   // props that move or hide: the collision check re-reads them every frame
const nocast = (o) => { o.traverse(m => { if (m.isMesh) m.castShadow = false; }); return o; };
// ---------- hedges in front of Milo's house and Dash's house (they replace the picket fences there) ----------
const LEAFA = M('#2c8f4a', { flatShading: true, roughness: 0.85 }), LEAFB = M('#247a3f', { flatShading: true, roughness: 0.85 }), LEAFC = M('#37a35a', { flatShading: true, roughness: 0.85 });
const HEDGE_Z = -12.3;
function hedge(x0, x1, z = HEDGE_Z, h = 4.0, seed = 1) { const g = new THREE.Group(); scene.add(g); const r = rng(seed);
  box(x1 - x0, h - 0.7, 1.0, { fab: 'fleece', c: '#2a7f43', bump: 2.6 }, (x0 + x1) / 2, (h - 0.7) / 2, z, g);
  for (let x = x0 + 0.45; x <= x1 - 0.4; x += 0.85) for (const [dy, dz, rr] of [[h - 0.7, 0, 0.7], [h * 0.42, 0.3, 0.55], [h * 0.42, -0.3, 0.55], [h * 0.75, 0.3, 0.5], [h * 0.75, -0.3, 0.5]]) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rr * (0.88 + r() * 0.24), 0), [LEAFA, LEAFB, LEAFC][Math.floor(r() * 3)]); m.position.set(x + (r() - 0.5) * 0.25, dy + (r() - 0.5) * 0.2, z + dz); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; g.add(m); }
  return g; }
hedge(-34.2, -26.4, HEDGE_Z, 4.5, 3); hedge(-18.6, -13.6, HEDGE_Z, 4.5, 6);
hedge(-60.0, -52.4, HEDGE_Z, 4.0, 7); hedge(-47.6, -40.0, HEDGE_Z, 4.0, 8);

// ====================== food with bites taken out of it ======================
// a flat food is a star-shaped outline (radius rf(angle) from its centre) with bites cut out of the edge, extruded to its thickness.
// One bite = a row of small circles (tooth marks) around a bigger one, sitting on the edge at angle a.
function biteCircles(rf, a, size) { const R = rf(a), cx = Math.cos(a) * (R + size * 0.32), cy = Math.sin(a) * (R + size * 0.32), out = [{ x: cx, y: cy, r: size * 0.82 }];
  for (let k = -2; k <= 2; k++) { const d = a + PI + k * 0.4; out.push({ x: cx + Math.cos(d) * size * 0.5, y: cy + Math.sin(d) * size * 0.5, r: size * 0.44 }); } return out; }
function outlinePts(rf, bites = [], n = 220) { const circ = bites.flatMap(([a, s]) => biteCircles(rf, a, s)), pts = [];
  for (let i = 0; i < n; i++) { const th = i / n * TAU, ux = Math.cos(th), uy = Math.sin(th); let r = rf(th);
    for (const c of circ) { const b = ux * c.x + uy * c.y, disc = b * b - (c.x * c.x + c.y * c.y - c.r * c.r); if (disc < 0) continue; const s1 = b - Math.sqrt(disc); if (s1 > 0.02 && s1 < r) r = s1; }
    pts.push(new THREE.Vector2(ux * r, uy * r)); } return pts; }
const rfCircle = (R) => () => R;
const rfRect = (w, h, cy = 0) => (th) => { const c = Math.cos(th), s = Math.sin(th); let best = Infinity;          // rectangle centred at (0, cy) seen from the origin
  for (const [nx, ny, d] of [[1, 0, w / 2], [-1, 0, w / 2], [0, 1, h / 2 + cy], [0, -1, h / 2 - cy]]) { const dot = c * nx + s * ny; if (dot > 1e-6) best = Math.min(best, d / dot); } return best; };
const rfToast = (w, h, dr) => { const rect = rfRect(w, h, -0.06), cy = h / 2 - 0.12; return (th) => { const c = Math.cos(th), s = Math.sin(th), b = s * cy, disc = b * b - (cy * cy - dr * dr); return Math.max(rect(th), disc > 0 ? b + Math.sqrt(disc) : 0); }; };
// the top of a flat food: drawn on a canvas that covers [-S, S] in both directions (shape units)
function capTex(S, draw) { const t = canvasTex(512, 512, (g) => { const P = (x, y) => [(x + S) / (2 * S) * 512, (1 - (y + S) / (2 * S)) * 512]; draw(g, P, 512 / (2 * S)); }); t.repeat.set(1 / (2 * S), 1 / (2 * S)); t.offset.set(0.5, 0.5); return t; }
function flatFood(rf, S, thick, bites, drawTop, side, o = {}) { const sh = new THREE.Shape(outlinePts(rf, bites));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 1 });
  const top = new THREE.MeshStandardMaterial({ map: capTex(S, (g, P, k) => drawTop(g, P, k, rf)), roughness: o.rough ?? 0.8 }), sid = M(side, { roughness: 0.85 });
  const m = new THREE.Mesh(geo, [top, sid]); m.castShadow = m.receiveShadow = true; return m; }
// lay a flat food down (its top faces up; shape +y points to world -z) or stand it up facing -z
const layFlat = (m, x, y, z, ry = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; m.rotation.x = -PI / 2; g.add(m); parent.add(g); return g; };
// the outline of the unbitten food, stroked (a crust or a rim)
function strokeOutline(g, P, rf, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 120; i++) { const th = i / 120 * TAU, r = rf(th), [x, y] = P(Math.cos(th) * r, Math.sin(th) * r); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke(); }
const cookieTop = (g, P, k, rf) => { const R = rf(0); const [cx, cy] = P(0, 0); const gr = g.createRadialGradient(cx, cy, R * k * 0.2, cx, cy, R * k); gr.addColorStop(0, '#e9b25e'); gr.addColorStop(0.8, '#d99a45'); gr.addColorStop(1, '#b87a30'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  const r = rng(Math.round(R * 100)); for (let i = 0; i < 13; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.82, [x, y] = P(Math.cos(a) * d, Math.sin(a) * d); g.fillStyle = '#3b2314'; g.beginPath(); g.ellipse(x, y, k * R * 0.11, k * R * 0.08, r() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(x - 2, y - 2, k * R * 0.03, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { const a = r() * TAU, d = r() * R, [x, y] = P(Math.cos(a) * d, Math.sin(a) * d); g.fillStyle = `rgba(120,70,20,${0.1 + r() * 0.15})`; g.fillRect(x, y, 4, 4); } };
function cookie(R, bites = [], thick = 0.13) { return flatFood(rfCircle(R), R * 1.05, thick, bites, cookieTop, '#c98b3c'); }
const toastTop = (g, P, k, rf) => { g.fillStyle = '#f2d59a'; g.fillRect(0, 0, 512, 512); const [cx, cy] = P(0, -0.05); const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 180); gr.addColorStop(0, 'rgba(255,240,200,0.6)'); gr.addColorStop(1, 'rgba(200,140,60,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  const r = rng(5); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(150,100,40,${0.08 + r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 3, 3); } strokeOutline(g, P, rf, '#9a5a22', k * 0.16); };
function toast(bites = []) { const rf = rfToast(1.15, 1.05, 0.62); return flatFood(rf, 0.85, 0.18, bites, toastTop, '#b0702e'); }
const breadTop = (g, P, k, rf) => { g.fillStyle = '#fbf3dd'; g.fillRect(0, 0, 512, 512); const r = rng(9); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(190,160,100,${0.08 + r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 3, 3); } strokeOutline(g, P, rf, '#c08a48', k * 0.12); };
// a square sandwich: bread, lettuce, cheese, bread, all with the same bite
function sandwich(bites = [], s = 0.95) { const g = new THREE.Group(), rf = rfRect(s, s), S = s * 0.75;
  const layers = [[rf, 0.11, breadTop, '#e8d6a8'], [rfRect(s * 1.08, s * 1.08), 0.05, (gg) => { gg.fillStyle = '#5fbf4a'; gg.fillRect(0, 0, 512, 512); }, '#4fa83c'], [rf, 0.05, (gg) => { gg.fillStyle = '#ffcf3b'; gg.fillRect(0, 0, 512, 512); }, '#f2b822'], [rf, 0.11, breadTop, '#e8d6a8']];
  let y = 0; for (const [f, th, top, side] of layers) { const m = flatFood(f, S, th, bites, top, side); m.rotation.x = -PI / 2; m.position.y = y; g.add(m); y += th; } return g; }
const cakeTop = (g, P, k, rf) => { g.fillStyle = '#fff4f7'; g.fillRect(0, 0, 512, 512); const r = rng(3); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * rf(0) * 0.8, [x, y] = P(Math.cos(a) * d, Math.sin(a) * d); g.fillStyle = ['#ff6f91', '#4dabf7', '#ffd43b', '#69db7c'][i % 4]; g.fillRect(x - 6, y - 2, 12, 5); }
  strokeOutline(g, P, rf, '#ff9eb5', k * 0.18); const [x, y] = P(0, 0); g.fillStyle = '#d6203a'; g.beginPath(); g.arc(x, y, k * 0.16, 0, 7); g.fill(); };
function cake(bites = [], R = 1.0, h = 0.85) { return flatFood(rfCircle(R), R * 1.05, h, bites, cakeTop, '#ff9eb5'); }
function butter(bites = []) { const rf = rfRect(1.0, 0.5); return flatFood(rf, 0.6, 0.42, bites, (g) => { g.fillStyle = '#ffe680'; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, 200, 512, 30); }, '#f7d64a', { rough: 0.45 }); }
// round foods: a mesh whose vertices inside the bite spheres are pushed onto the sphere surfaces, coloured as the inside
function bite3D(geo, colorFn, inner, bites) { geo = geo.toNonIndexed ? geo : geo; const p = geo.attributes.position, col = new Float32Array(p.count * 3), v = new THREE.Vector3(), c = new THREE.Color(), ci = new THREE.Color(inner);
  const sph = bites.flatMap(([dir, R0, size]) => { const d = dir.clone().normalize(), C = d.clone().multiplyScalar(R0 + size * 0.3), out = [{ c: C, r: size * 0.8 }];
    const t1 = new THREE.Vector3(0, 1, 0).cross(d); if (t1.lengthSq() < 1e-4) t1.set(1, 0, 0); t1.normalize(); const t2 = d.clone().cross(t1);
    for (let k = -2; k <= 2; k++) { const a = k * 0.42; const off = d.clone().multiplyScalar(-Math.cos(a)).addScaledVector(t1, Math.sin(a)).multiplyScalar(size * 0.5); out.push({ c: C.clone().add(off), r: size * 0.45 }); }
    for (let k = -1; k <= 1; k += 2) { const off = d.clone().multiplyScalar(-0.85).addScaledVector(t2, k * 0.55).multiplyScalar(size * 0.5); out.push({ c: C.clone().add(off), r: size * 0.5 }); } return out; });
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); let bit = false;
    for (let it = 0; it < 2; it++) for (const s of sph) { const d = v.distanceTo(s.c); if (d < s.r) { v.sub(s.c).multiplyScalar(s.r / Math.max(d, 1e-5)).add(s.c); bit = true; } }
    p.setXYZ(i, v.x, v.y, v.z); (bit ? c.copy(ci) : c.set(colorFn(v, i))); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo; }
function apple(bites = []) { const g = new THREE.Group(), geo = new THREE.SphereGeometry(0.55, 56, 40); geo.scale(1, 0.92, 1);
  const red = new THREE.Color('#d6203a'), dk = new THREE.Color('#9c1428'), yl = new THREE.Color('#f2a33a'), tmp = new THREE.Color();
  bite3D(geo, (v) => tmp.copy(red).lerp(dk, Math.max(0, -v.y) * 0.9).lerp(yl, Math.max(0, v.x * 0.6 + v.y * 0.4) * 0.35), '#fbf1cf', bites);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 })); m.castShadow = true; g.add(m);
  g.add(at(rbox(0.07, 0.32, 0.07, '#5a3a22', 0.03), 0.02, 0.6, 0, 0, 0, 0.2), at(rbox(0.32, 0.04, 0.16, '#3fae4a', 0.02), 0.16, 0.66, 0, 0, 0.3, -0.35)); return g; }
function donut(bites = []) { const geo = new THREE.TorusGeometry(0.42, 0.21, 20, 44); const tmp = new THREE.Color();
  bite3D(geo, (v) => v.z > 0.06 ? tmp.set('#ff8fc0') : tmp.set('#d9a05a'), '#f6dfad', bites); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); m.castShadow = true; return m; }
function loaf(bites = []) { const geo = new THREE.SphereGeometry(1, 48, 32); geo.scale(1.35, 0.62, 0.72); const tmp = new THREE.Color();
  bite3D(geo, (v) => tmp.set(v.y > 0.35 && Math.abs(((v.x + 2) * 2.2) % 1 - 0.5) < 0.07 ? '#e9c88a' : '#b8742e'), '#f8ecd0', bites); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); m.castShadow = true; return m; }
function muffin() { const g = new THREE.Group(); g.add(cyl(0.36, 0.5, M('#ff9eb5', { roughness: 0.7 }), 0, 0.25, 0, new THREE.Group(), 16, 0.44)); g.children[0].position.y = 0.25; const d = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, TAU, 0, PI / 2), M('#a5642a', { roughness: 0.8 })); d.position.y = 0.48; d.scale.y = 0.8; g.add(d);
  for (const [x, z] of [[0.15, 0.2], [-0.2, 0.1], [0.05, -0.25], [-0.1, -0.1]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M('#3a2a6a')); b.position.set(x, 0.78, z); g.add(b); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }

// ====================== THE BAKERY (inside: x 386..416, the street wall with the door and window at z = -8, the counter at z = 1, the back wall at z = 12.6) ======================
const BK = { cx: 404.5, cz: 0.5, top: 2.4, back: 12.6, jarX: 404, jarZ: 0.5 };
const CREAM = { fab: 'planks', c: '#fff6e6', bump: 1.0 }, PINKW = { fab: 'planks', c: '#ff9eb5', bump: 1.0 };
{ // counter: pale wooden front with a pink band, white marble top
  box(19, 2.1, 1.4, CREAM, BK.cx, 1.05, BK.cz); box(19.1, 0.4, 1.45, PINKW, BK.cx, 1.75, BK.cz); box(19.1, 0.35, 1.45, '#5a3a22', BK.cx, 0.18, BK.cz);
  for (let x = 396.5; x < 414; x += 3.2) box(2.6, 1.0, 0.06, M('#000000', { transparent: true, opacity: 0.08 }), x, 0.95, BK.cz - 0.73).castShadow = false;
  const mt = canvasTex(512, 128, (g) => { g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, 512, 128); const r = rng(4); g.strokeStyle = 'rgba(150,150,170,0.25)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); let x = r() * 512, y = r() * 128; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += 20 + r() * 40; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); } });
  const top = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.3, 1.8), [M('#ecebe6'), M('#ecebe6'), new THREE.MeshStandardMaterial({ map: mt, roughness: 0.3 }), M('#ecebe6'), M('#ecebe6'), M('#ecebe6')]); top.position.set(BK.cx, BK.top - 0.15, BK.cz); top.castShadow = top.receiveShadow = true; scene.add(top);
  // the till
  const T = new THREE.Group(); T.position.set(408.6, BK.top, 0.55); scene.add(T); box(1.9, 0.9, 1.3, M('#3f66b8', { roughness: 0.4 }), 0, 0.45, 0, T); box(1.6, 0.25, 0.7, '#2b2d42', 0, 0.98, -0.2, T); box(1.0, 0.7, 0.12, '#2b2d42', 0, 1.45, 0.4, T);
  { const l = label('0.00', 0.85, 0.42, { bg: '#123a1f', fg: '#7cff9a' }); l.position.set(0, 1.47, 0.33); l.rotation.y = PI; T.add(l); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) box(0.22, 0.08, 0.16, '#f4f1e8', -0.5 + j * 0.33, 1.15, -0.45 + i * 0.2, T).castShadow = false;
  // the glass case of cakes and donuts
  const GLASS = new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false });
  const C = new THREE.Group(); C.position.set(398.2, BK.top, 0.5); scene.add(C); box(5.2, 0.12, 1.6, '#d7dbe6', 0, 0.06, 0, C); box(5.2, 0.12, 1.6, '#d7dbe6', 0, 1.95, 0, C); for (const s of [-1, 1]) for (const z of [-1, 1]) box(0.1, 1.9, 0.1, '#b9bcc6', s * 2.55, 1.0, z * 0.75, C);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.8, 1.5), GLASS); gl.position.y = 1.0; gl.castShadow = false; C.add(gl); box(5.0, 0.06, 1.4, '#d7dbe6', 0, 1.0, 0, C);
  for (let i = 0; i < 4; i++) { const d = donut(); d.rotation.x = -PI / 2; d.position.set(-1.8 + i * 1.2, 0.33, 0.1); C.add(d); } for (let i = 0; i < 4; i++) { const m = muffin(); m.position.set(-1.8 + i * 1.2, 1.03, 0.1); C.add(m); }
}
// the jar: glass, a lid with a knob, and the one cookie standing inside it
const JAR = new THREE.Group(); JAR.position.set(BK.jarX, BK.top, BK.jarZ); scene.add(JAR);
const JARGLASS = new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
{ const g = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.02, 40, 1, true), JARGLASS); g.position.y = 0.53; g.castShadow = false; JAR.add(g); const b = cyl(0.7, 0.06, JARGLASS, 0, 0.03, 0, JAR, 40); b.castShadow = false;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.045, 8, 40), M('#ffffff', { transparent: true, opacity: 0.5 })); rim.rotation.x = PI / 2; rim.position.y = 1.04; JAR.add(rim); }
const LID = new THREE.Group(); { cyl(0.78, 0.2, M('#ff9eb5', { roughness: 0.4 }), 0, 0.1, 0, LID, 40); const k = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), M('#ffffff', { roughness: 0.3 })); k.position.y = 0.34; k.castShadow = true; LID.add(k); }
const LIDY = 1.09; LID.position.set(0, LIDY, 0); JAR.add(LID);
const COOKIE_R = 0.44;
const JCOOKIE = cookie(COOKIE_R); JCOOKIE.rotation.set(0, PI, 0); JCOOKIE.position.set(0, 0.52, 0.06); JAR.add(JCOOKIE); JCOOKIE.rotation.x = 0.1;
// the little card beside the jar
{ const g = new THREE.Group(); g.position.set(402.55, BK.top, 0.1); g.rotation.y = 0.35; scene.add(g); const l = fitLabel('NOT FOR\nSALE', 1.0, 0.62, { bg: '#fffdf2', fg: '#c2185b', border: '#c2185b' }); l.position.set(0, 0.35, -0.045); l.rotation.set(-0.18, PI, 0); g.add(l); box(1.04, 0.66, 0.06, '#fffdf2', 0, 0.35, 0.0, g).rotation.x = -0.18; }
// the cookie Dash eats, in three bites (0 = whole, 3 = gone), and the one the baker puts in each morning
const BITES = [[], [[PI / 2, 0.25]], [[PI / 2, 0.25], [PI / 2 + 0.8, 0.25]], [[PI / 2, 0.25], [PI / 2 + 0.8, 0.25], [PI / 2 - 0.8, 0.27]]];
const HCOOKIE = new THREE.Group(); const HC = BITES.map(b => { const m = cookie(COOKIE_R, b); m.visible = false; HCOOKIE.add(m); return m; });
function heldCookie(stage) { HC.forEach((m, i) => m.visible = i === Math.min(3, stage)); HCOOKIE.visible = stage < 4; }
// back wall with a doorway to the kitchen at the back, shelves of bread, a menu board, and an old photograph
{ const wallp = { fab: 'stripes', c: '#f7c6cf', c2: '#f3b5c1', n: 1, ratio: 0.5 }; const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.6, wallp, (xa + xb) / 2, (ya + yb) / 2, BK.back + 0.3);
  seg(385.4, 402, 0, 14.6); seg(406, 416.6, 0, 14.6); seg(402, 406, 7.6, 14.6); for (const x of [401.75, 406.25]) box(0.5, 7.9, 0.9, WHITE, x, 3.95, BK.back + 0.2); box(4.9, 0.5, 0.9, WHITE, 404, 7.85, BK.back + 0.2);
  const ceil = box(31.4, 0.4, 21.6, '#fff6e6', 401, 14.6, 2.3); ceil.castShadow = false;
  // the back room: floor, walls, a big oven glowing
  for (const x of [399.2, 408.8]) box(0.6, 9, 8, { fab: 'planks', c: '#efe6d2' }, x, 4.5, 17.2); box(10, 9, 0.6, { fab: 'planks', c: '#efe6d2' }, 404, 4.5, 21.3); box(10, 0.4, 8, '#efe6d2', 404, 9.2, 17.2).castShadow = false;
  const ov = new THREE.Group(); ov.position.set(404, 0, 20.2); scene.add(ov); box(5.4, 6.2, 1.6, M('#8d93a8', { metalness: 0.5, roughness: 0.4 }), 0, 3.1, 0, ov); box(3.8, 2.2, 0.1, M('#ffb347', { emissive: '#ff8a1f', emissiveIntensity: 1.4 }), 0, 3.4, -0.82, ov); box(3.6, 0.18, 0.3, '#2b2d42', 0, 4.8, -0.9, ov);
  const ol = new THREE.PointLight('#ffb070', 30, 18, 1.6); ol.position.set(404, 4, 17.5); scene.add(ol);
  // shelves of bread
  for (const [xa, xb] of [[387, 400.6], [407.4, 415.4]]) for (const y of [4.6, 6.6, 8.6]) { box(xb - xa, 0.2, 1.3, DARKWOOD, (xa + xb) / 2, y, BK.back - 0.65); const r = rng(Math.round(xa * y));
    for (let x = xa + 1.0; x < xb - 0.8; x += 1.75) { const l = loaf(); l.scale.setScalar(0.62); l.position.set(x + (r() - 0.5) * 0.3, y + 0.46, BK.back - 0.7); l.rotation.y = (r() - 0.5) * 0.4; scene.add(l); } }
  // the menu board over the doorway, the old photograph on the left
  { const l = fitLabel('FRESH BREAD\nEVERY DAY', 7.4, 2.4, { bg: '#2b2d42', fg: '#fff6e6', border: '#d9a441' }); l.position.set(404, 10.6, BK.back - 0.02); l.rotation.y = PI; scene.add(l); box(7.7, 2.7, 0.12, DARKWOOD, 404, 10.6, BK.back + 0.04); }
  const ph = canvasTex(512, 384, (g) => { g.fillStyle = '#e6d3ac'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#cdb489'; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 30, 240);
    g.fillStyle = '#7a5c38'; g.fillRect(0, 250, 512, 26); g.fillStyle = '#b89b6a'; g.fillRect(0, 276, 512, 108);
    g.fillStyle = '#5a4026'; g.beginPath(); g.arc(150, 120, 38, 0, 7); g.fill(); g.fillRect(112, 156, 76, 96); g.fillStyle = '#f3ead8'; g.fillRect(124, 166, 52, 86); g.fillRect(118, 56, 64, 46); g.fillRect(126, 40, 48, 22);
    g.fillStyle = 'rgba(245,235,210,0.55)'; g.fillRect(300, 140, 110, 112); g.strokeStyle = '#4a3420'; g.lineWidth = 7; g.strokeRect(300, 140, 110, 112); g.fillStyle = '#4a3420'; g.fillRect(292, 124, 126, 18); g.beginPath(); g.arc(355, 116, 10, 0, 7); g.fill();
    g.fillStyle = '#8a6438'; g.beginPath(); g.arc(355, 200, 38, 0, 7); g.fill(); g.fillStyle = '#3a2814'; for (const [dx, dy] of [[-14, -10], [12, -16], [4, 8], [-10, 16], [18, 12]]) { g.beginPath(); g.arc(355 + dx, 200 + dy, 5, 0, 7); g.fill(); }
    const r = rng(66); g.fillStyle = 'rgba(60,40,20,0.22)'; for (let i = 0; i < 2500; i++) g.fillRect(r() * 512, r() * 384, 2, 2); const gr = g.createRadialGradient(256, 192, 140, 256, 192, 330); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(70,45,20,0.5)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384); });
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.4), new THREE.MeshStandardMaterial({ map: ph, roughness: 0.8 })); p.position.set(392.6, 11.6, BK.back - 0.08); p.rotation.y = PI; scene.add(p); box(3.7, 2.9, 0.14, DARKWOOD, 392.6, 11.6, BK.back + 0.0);
    const l = label('1966', 1.3, 0.5, { bg: '#d9a441', fg: '#2b2d42' }); l.position.set(392.6, 9.85, BK.back - 0.1); l.rotation.y = PI; scene.add(l); box(1.4, 0.6, 0.1, '#8a6c44', 392.6, 9.85, BK.back - 0.02); }
  // pendant lamps
  for (const x of [394, 404, 413]) { cyl(0.05, 2.2, '#2b2d42', x, 13.3, 1.2, scene, 6).castShadow = false; const sh = cyl(0.3, 0.9, M('#ff9eb5'), x, 11.9, 1.2, scene, 16, 1.0); sh.castShadow = false; const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), LAMP); b.position.set(x, 11.4, 1.2); scene.add(b); }
}
const bakLight = new THREE.PointLight('#ffe2b8', 0, 60, 1.3); bakLight.position.set(404, 11, -1); scene.add(bakLight);
// the OPEN / CLOSED sign hanging inside the bakery door; k = 0 shows OPEN, 1 CLOSED (it turns over)
const DSIGN = new THREE.Group(); DSIGN.position.set(2.4, 5.0, 0.75); inDoor.add(DSIGN);
{ const f = fitLabel('OPEN', 2.0, 0.95, { bg: '#fffdf2', fg: '#2f9d55', border: '#2f9d55' }); f.position.z = 0.04; const b = fitLabel('CLOSED', 2.0, 0.95, { bg: '#fffdf2', fg: '#d81b1b', border: '#d81b1b' }); b.rotation.x = PI; b.position.z = -0.04; DSIGN.add(f, b); box(2.06, 1.0, 0.06, '#5a3a22', 0, 0, 0, DSIGN); }
box(0.1, 0.1, 0.75, '#2b2d42', 2.4, 5.62, 0.5, inDoor).castShadow = false; box(0.14, 0.14, 0.14, '#ffd43b', 2.4, 5.62, 0.86, inDoor);
function doorSign(k) { DSIGN.rotation.x = PI * smooth(Math.min(1, Math.max(0, k))); }
// the bakery's door sign out on the street, turned to CLOSED after the cookie
const OUT_OPEN = BAKERY.children.find(o => o.isGroup && Math.abs(o.position.x - 5) < 0.01 && Math.abs(o.position.y - 5.1) < 0.01);
const OUT_CLOSED = sign('CLOSED', 2.3, 1.5, { fg: '#d81b1b' }); OUT_CLOSED.position.copy(OUT_OPEN.position); OUT_CLOSED.visible = false; BAKERY.add(OUT_CLOSED);

// ---------- what the characters hold ----------
const fist = (c, side = 'R') => (side === 'R' ? c.aR : c.aL).el;
const HELD = [];
function holdOn(c, side, obj, x, y, z, rx = 0, ry = 0, rz = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.add(obj); fist(c, side).add(g); g.visible = false; HELD.push(g); return g; }
// Dash: the cookie in his right fist, the lid in his left, a phone receiver
const DCOOK = holdOn(dash, 'R', HCOOKIE, 0, -1.02, 0.42, PI / 2, 0, 0);
const DLID = holdOn(dash, 'L', (() => { const g = new THREE.Group(); cyl(0.78, 0.2, M('#ff9eb5', { roughness: 0.4 }), 0, 0.1, 0, g, 40); const k = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), M('#ffffff', { roughness: 0.3 })); k.position.y = 0.34; g.add(k); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; })(), 0, -1.38, 0, PI, 0, 0);
const RECV = new THREE.Group(); { box(0.36, 1.5, 0.36, M('#e03131', { roughness: 0.4 }), 0, 0, 0, RECV); for (const s of [-1, 1]) box(0.52, 0.42, 0.5, M('#e03131', { roughness: 0.4 }), 0, s * 0.72, 0.1, RECV); }
const DRECV = holdOn(dash, 'R', RECV, 0, -0.95, 0.42, 0, 0, 0);
// the baker: a cloth, a fresh cookie, a tray of bread (in both hands, carried in front)
const BCLOTH = holdOn(baker, 'R', (() => { const g = new THREE.Group(); box(0.75, 0.5, 0.55, { fab: 'stripes', c: '#4dabf7', c2: '#ffffff', n: 3 }, 0, 0, 0, g); return g; })(), 0, -1.1, 0.2);
const BCOOK = holdOn(baker, 'R', cookie(COOKIE_R), 0, -1.02, 0.4, PI / 2, 0, 0);
const TRAY = new THREE.Group(); scene.add(TRAY); { box(1.8, 0.12, 2.8, M('#b9bcc6', { metalness: 0.6, roughness: 0.35 }), 0, 0, 0, TRAY); for (const [x, z] of [[0, -0.85], [0.05, 0.05], [-0.05, 0.95]]) { const l = loaf(); l.scale.setScalar(0.42); l.rotation.y = PI / 2; l.position.set(x, 0.3, z); TRAY.add(l); } }
// the mailman's donut, bitten; Mister Pell's muffin
const MDONUT = holdOn(mail, 'R', (() => { const d = donut([[new THREE.Vector3(0, 1, 0), 0.62, 0.3]]); d.rotation.x = 0; return d; })(), 0, -1.12, 0.38, 0, 0, 0);
const PMUF = holdOn(t1, 'L', (() => { const m = muffin(); m.position.y = -0.35; return m; })(), 0, -0.95, 0.38, 0, 0, 0);

// ---------- the town: a freshly painted bench and a big red button ----------
const BENCH = new THREE.Group(); BENCH.position.set(25.5, 0, -9.6); scene.add(BENCH);
{ const G = M('#2f9d55', { roughness: 0.25, metalness: 0.05 }); box(4.4, 0.25, 1.3, G, 0, 1.5, 0, BENCH); box(4.4, 1.3, 0.22, G, 0, 2.4, -0.6, BENCH); for (const dx of [-1.8, 1.8]) box(0.25, 1.5, 1.3, '#2b2d42', dx, 0.75, 0, BENCH);
  cyl(0.08, 3.2, '#8a5a34', 3.0, 1.6, 0.1, BENCH, 6); const s = sign('WET\nPAINT', 1.7, 1.2, { fg: '#d81b1b' }); s.position.set(3.0, 3.6, 0.2); BENCH.add(s); }
const BUTTON = new THREE.Group(); BUTTON.position.set(21.5, 0, -11.0); scene.add(BUTTON);
{ cyl(0.16, 2.8, '#8d93a8', 0, 1.4, 0, BUTTON, 8); box(1.7, 2.1, 1.2, M('#ffd43b', { roughness: 0.4 }), 0, 3.85, 0, BUTTON); const b = cyl(0.42, 0.3, M('#e03131', { roughness: 0.25, emissive: '#600000', emissiveIntensity: 0.3 }), 0, 4.25, 0.75, BUTTON, 24); b.rotation.x = PI / 2; BUTTON.userData.btn = b;
  cyl(0.52, 0.06, '#2b2d42', 0, 4.25, 0.62, BUTTON, 24).rotation.x = PI / 2;
  const l = fitLabel('DO NOT\nTOUCH', 1.5, 0.8, { bg: '#ffd43b', fg: '#1b1b22' }); l.position.set(0, 3.25, 0.61); BUTTON.add(l); }
CDYN.push(BENCH, BUTTON);

// ====================== DASH'S KITCHEN (x 688..712, z 140..160; the back wall with the window at z = 140) ======================
const KX = 700, KZ = 150, KB = 140, KF = 160, KTOP = 3.3;
{ const wallp = { fab: 'stripes', c: '#fff1b8', c2: '#ffe9a0', n: 2, ratio: 0.5 }, tile = canvasTex(256, 256, (g) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#9fc5e8'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } });
  const ft = canvasTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d9483b' : '#f4f1e8'; g.fillRect(i * 64, j * 64, 64, 64); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(3, 3);
  const fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.55 }); for (const z of [145, 155]) { const m = new THREE.Mesh(new THREE.BoxGeometry(25, 0.4, 10), fm); m.position.set(KX, -0.2, z); m.receiveShadow = true; scene.add(m); }
  const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.6, wallp, (xa + xb) / 2, (ya + yb) / 2, KB - 0.3);
  seg(687.4, 701, 0, 13.4); seg(707, 712.6, 0, 13.4); seg(701, 707, 0, 3.9); seg(701, 707, 8.5, 13.4);
  box(0.6, 13.4, 21, wallp, 687.7, 6.7, KZ); box(0.6, 13.4, 21, wallp, 712.3, 6.7, KZ); box(25.2, 13.4, 0.6, wallp, KX, 6.7, KF + 0.3);
  const c = box(25.2, 0.4, 21, '#fffdf2', KX, 13.6, KZ); c.castShadow = false;
  const tm = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.3 }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(5, 1.2);
  for (const [xa, xb] of [[691.5, 701], [707, 711.9]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, 4.2, 0.1), tm); m.position.set((xa + xb) / 2, 5.4, KB + 0.05); scene.add(m); m.receiveShadow = true; }
  // the window: an open frame with a cross bar (the garden outside shows through), little curtains
  for (const x of [700.8, 707.2]) box(0.5, 5.1, 0.9, WHITE, x, 6.2, KB - 0.1); for (const y of [3.85, 8.55]) box(6.9, 0.45, 1.0, WHITE, 704, y, KB - 0.1); box(0.16, 4.6, 0.2, WHITE, 704, 6.2, KB - 0.1); box(6.2, 0.16, 0.2, WHITE, 704, 6.2, KB - 0.1);
  for (const s of [-1, 1]) rb(1.5, 2.2, 0.2, { fab: 'stripes', c: '#ff6f91', c2: '#ffffff', n: 4 }, 704 + s * 2.6, 7.3, KB + 0.35, scene, 0.08);
  // counter along the back wall, a sink under the window, cupboards, the fridge in the corner
  box(20.4, 3.0, 2.4, { fab: 'planks', c: '#7fb5d9', bump: 1.0 }, 701.7, 1.6, KB + 1.2); box(20.6, 0.3, 2.6, '#f4f4f4', 701.7, KTOP - 0.15, KB + 1.3); box(20.4, 0.3, 2.3, '#3a3d4d', 701.7, 0.15, KB + 1.2);
  for (let x = 692.6; x < 711.5; x += 2.4) { box(2.1, 2.3, 0.08, M('#000000', { transparent: true, opacity: 0.08 }), x, 1.6, KB + 2.43).castShadow = false; rb(0.5, 0.12, 0.12, '#d7dbe6', x, 2.4, KB + 2.5, scene, 0.04); }
  box(3.4, 0.1, 1.6, '#8d93a8', 704, KTOP + 0.02, KB + 1.2); cyl(0.12, 1.2, '#b9bcc6', 704, KTOP + 0.6, KB + 0.4, scene, 8); box(0.2, 0.2, 0.9, '#b9bcc6', 704, KTOP + 1.2, KB + 0.8);
  for (const [xa, xb] of [[691.5, 700.4], [707.6, 711.9]]) { box(xb - xa, 3.0, 1.6, { fab: 'planks', c: '#7fb5d9', bump: 1.0 }, (xa + xb) / 2, 10.5, KB + 0.8); for (let x = xa + 1.1; x < xb - 0.5; x += 2.2) box(1.9, 2.6, 0.06, M('#000000', { transparent: true, opacity: 0.07 }), x, 10.5, KB + 1.62).castShadow = false; }
  box(3.2, 8.6, 3.0, M('#f4f4f4', { roughness: 0.35 }), 689.8, 4.3, KB + 1.6); box(0.14, 2.2, 0.14, '#b9bcc6', 691.0, 6.4, KB + 3.15); box(0.14, 1.8, 0.14, '#b9bcc6', 691.0, 3.2, KB + 3.15); box(3.1, 0.06, 0.06, '#d7dbe6', 689.8, 5.0, KB + 3.12);
  { const n = fitLabel('DASH\nA+', 1.0, 0.9, { bg: '#fffdf2', fg: '#2a74f0' }); n.position.set(689.4, 6.6, KB + 3.11); scene.add(n); }
  // the front wall: the door Milo came through, coat hooks, a clock; the right wall: the phone
  box(4.2, 7.6, 0.3, { fab: 'planks', c: '#2a74f0', bump: 1.2 }, 693.5, 3.8, KF - 0.15); for (const s of [-1, 1]) box(0.4, 8.0, 0.5, WHITE, 693.5 + s * 2.3, 4.0, KF - 0.2); box(5.0, 0.4, 0.5, WHITE, 693.5, 8.0, KF - 0.2); rb(0.3, 0.3, 0.3, '#ffd43b', 695.0, 3.7, KF - 0.4, scene, 0.12);
  box(4.2, 0.3, 0.3, DARKWOOD, 704, 7.2, KF - 0.15); for (let i = 0; i < 4; i++) box(0.12, 0.12, 0.5, '#2b2d42', 702.6 + i * 0.95, 7.0, KF - 0.4); rb(1.6, 2.8, 0.5, { fab: 'fleece', c: '#e03131' }, 702.6, 5.6, KF - 0.5, scene, 0.2);
  const ck = new THREE.Group(); ck.position.set(709, 9.6, KF - 0.1); scene.add(ck); cyl(1.0, 0.2, '#fffdf2', 0, 0, 0, ck, 24).rotation.x = PI / 2; { const r = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.1, 8, 24), M('#2a74f0')); ck.add(r); box(0.1, 0.8, 0.06, '#1b1b22', 0, 0.35, -0.14, ck); const h = new THREE.Group(); h.rotation.z = 1.2; ck.add(h); box(0.12, 0.55, 0.06, '#1b1b22', 0, 0.25, -0.16, h); }
  box(0.3, 1.6, 1.0, M('#e03131', { roughness: 0.4 }), KX + 12.0 - 0.15, 5.6, 146); box(0.12, 0.5, 0.5, '#f4f1e8', KX + 12.0 - 0.32, 5.8, 146);
  // the table and two chairs
  box(7.2, 0.3, 4.8, { fab: 'planks', c: '#f3ead6', bump: 0.8 }, KX, KTOP - 0.15, KZ); for (const [dx, dz] of [[-3.2, -2.0], [3.2, -2.0], [-3.2, 2.0], [3.2, 2.0]]) box(0.35, KTOP - 0.3, 0.35, '#8a5a34', KX + dx, (KTOP - 0.3) / 2, KZ + dz);
  const chair = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(2.2, 0.25, 2.1, '#8a5a34', 0, 1.78, 0, g); for (const [dx, dz] of [[-0.9, -0.85], [0.9, -0.85], [-0.9, 0.85], [0.9, 0.85]]) box(0.25, 1.7, 0.25, '#8a5a34', dx, 0.85, dz, g);
    box(2.2, 2.6, 0.25, '#8a5a34', 0, 3.2, -0.95, g); return g; };
  chair(KX, 145.85, 0); chair(KX + 4.6, KZ + 0.6, -PI / 2);
  // the garden outside the window
  box(80, 0.3, 50, TX.grass, KX, -0.3, KB - 26); for (let x = KX - 30; x <= KX + 30; x += 0.7) box(0.42, 1.9, 0.1, '#f4f1e8', x, 0.95, KB - 14); box(60, 0.16, 0.12, WHITE, KX, 1.5, KB - 14.1);
  for (const [x, z, s] of [[KX + 8, KB - 22, 1.3], [KX - 6, KB - 26, 1.4], [KX + 22, KB - 30, 1.5]]) tree(x, z, s); bush(KX + 3, KB - 12, 1.1); bush(KX - 9, KB - 12.5, 1.0);
  box(40, 8, 3, { fab: 'planks', c: '#d9c2ef', bump: 1.5 }, KX + 6, 4, KB - 40);
}
const kLight = new THREE.PointLight('#ffe2b8', 0, 50, 1.3); kLight.position.set(KX, 11.5, KZ); scene.add(kLight);
// the breakfast: every single thing with one small, neat bite out of it (bites face the front of the table, toward the camera)
const FRONT = -PI / 2;                                                  // shape angle that points to world +z once laid flat
const KF0 = new THREE.Group(); scene.add(KF0);
cyl(0.95, 0.08, '#ffffff', KX, KTOP + 0.04, KZ - 1.3, KF0, 32); const TOAST = layFlat(toast([[FRONT + 0.35, 0.3]]), KX, KTOP + 0.09, KZ - 1.32, 0, KF0);
const APPLE = apple([[new THREE.Vector3(0.35, 0.35, 1), 0.53, 0.3]]); APPLE.position.set(KX - 2.0, KTOP + 0.5, KZ - 1.0); APPLE.rotation.y = -0.9; KF0.add(APPLE);
cyl(0.32, 0.9, M('#ffffff', { transparent: true, opacity: 0.85, roughness: 0.1 }), KX + 2.0, KTOP + 0.45, KZ - 1.05, KF0, 16);
// the cookie tin (open, its lid leaning on it) with five bitten cookies
const TIN = new THREE.Group(); TIN.position.set(KX - 2.5, KTOP, KZ + 0.7); KF0.add(TIN);
{ const tm = M('#2a74f0', { metalness: 0.4, roughness: 0.35 }); const w = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.5, 40, 1, true), [tm]); w.material = tm; w.material.side = THREE.DoubleSide; w.position.y = 0.25; w.castShadow = true; TIN.add(w); cyl(1.05, 0.04, tm, 0, 0.02, 0, TIN, 40);
  const r = rng(12); [[0, 0, 0.3], [0.45, 0.35, 0.5], [-0.45, 0.32, 0.42], [0.42, -0.4, 0.38], [-0.4, -0.38, 0.46]].forEach(([x, z, h], i) => { const c = cookie(0.4, [[FRONT + (r() - 0.5) * 2.4, 0.22]], 0.1); const g = layFlat(c, x, h - 0.05, z, (r() - 0.5) * 0.6, TIN); g.rotation.set((r() - 0.5) * 0.25, g.rotation.y, (r() - 0.5) * 0.25); });
  const lid = cyl(1.1, 0.12, tm, -1.25, 0.9, -0.2, TIN, 40); lid.rotation.z = 1.15; }
// the lunchbox, lid up, two bitten sandwiches
const LBOX = new THREE.Group(); LBOX.position.set(KX + 2.45, KTOP, KZ + 0.9); KF0.add(LBOX);
{ const R = M('#e03131', { roughness: 0.4 }); box(2.3, 0.08, 1.4, R, 0, 0.04, 0, LBOX); for (const s of [-1, 1]) { box(2.3, 0.7, 0.08, R, 0, 0.35, s * 0.66, LBOX); box(0.08, 0.7, 1.4, R, s * 1.11, 0.35, 0, LBOX); }
  const lid = new THREE.Group(); lid.position.set(0, 0.72, -0.7); lid.rotation.x = -1.9; LBOX.add(lid); box(2.3, 0.08, 1.4, R, 0, 0, 0.7, lid); box(0.9, 0.1, 0.3, '#ffd43b', 0, 0.06, 1.2, lid);
  const s1 = sandwich([[FRONT + 0.6, 0.24]], 0.92); s1.position.set(-0.52, 0.1, 0.05); LBOX.add(s1); const s2 = sandwich([[FRONT - 0.5, 0.24]], 0.92); s2.position.set(0.52, 0.1, 0.05); s2.rotation.y = 0.12; LBOX.add(s2); }
// on the counter: the cake on its stand, the butter, a loaf, a donut, an apple
const CAKE = new THREE.Group(); CAKE.position.set(696.6, KTOP, KB + 1.4); scene.add(CAKE); cyl(0.3, 0.7, '#ffffff', 0, 0.35, 0, CAKE, 16); cyl(1.35, 0.08, '#ffffff', 0, 0.74, 0, CAKE, 32); layFlat(cake([[FRONT + 0.2, 0.32]], 1.05, 0.9), 0, 0.78, 0, 0, CAKE);
const BUTTER = new THREE.Group(); BUTTER.position.set(693.6, KTOP, KB + 1.5); scene.add(BUTTER); rb(1.6, 0.1, 1.0, '#ffffff', 0, 0.05, 0, BUTTER, 0.04); layFlat(butter([[FRONT + 0.5, 0.26]]), 0, 0.1, 0, 0, BUTTER);
{ const l = loaf([[new THREE.Vector3(1, 0.3, 0.4), 1.35, 0.42]]); l.position.set(709.4, KTOP + 0.6, KB + 1.3); l.rotation.y = 0.2; scene.add(l); const d = donut([[new THREE.Vector3(0.2, -1, 0.3), 0.62, 0.3]]); d.rotation.x = -PI / 2; d.position.set(711.0 - 0.3, KTOP + 0.22, KB + 1.6); scene.add(d);
  const a = apple([[new THREE.Vector3(-0.4, 0.3, 1), 0.53, 0.3]]); a.position.set(700.0, KTOP + 0.5, KB + 1.2); scene.add(a); }
// the note, written in crumbs in the middle of the table: NOW WE'RE EVEN
const NOTE = (() => { const W2 = 1024, H2 = 512, src = document.createElement('canvas'); src.width = W2; src.height = H2; const sg = src.getContext('2d'); sg.fillStyle = '#000'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; let fs = 200; sg.font = `900 ${fs}px Cap, sans-serif`; fs = Math.min(fs, fs * 900 / sg.measureText("NOW WE'RE").width); sg.font = `900 ${fs}px Cap, sans-serif`; sg.fillText("NOW WE'RE", W2 / 2, 140); sg.fillText('EVEN', W2 / 2, 375);
  const d = sg.getImageData(0, 0, W2, H2).data, r = rng(31);
  const t = canvasTex(W2, H2, (g) => { g.clearRect(0, 0, W2, H2); for (let i = 0; i < 60000; i++) { const x = Math.floor(r() * W2), y = Math.floor(r() * H2); if (d[(y * W2 + x) * 4 + 3] < 128) { if (r() < 0.004) { g.fillStyle = `rgba(170,110,45,0.8)`; g.fillRect(x, y, 3 + r() * 4, 3 + r() * 4); } continue; }
      const s = 4 + r() * 7; g.fillStyle = 'rgba(60,35,10,0.35)'; g.fillRect(x + 2, y + 2, s, s); g.fillStyle = ['#8a5222', '#a8692a', '#6b3a12', '#b87a30'][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(x, y, s / 2, s / 2.6, r() * 3, 0, 7); g.fill(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(KX, KTOP + 0.012, KZ + 0.75); m.receiveShadow = true; scene.add(m); return m; })();
// the phone's coiled cord: from the phone on the wall to Dash's receiver
const CORD = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6), M('#e03131')); CORD.castShadow = false; scene.add(CORD); CDYN.push(CORD);
function cordTo(p) { const a = new THREE.Vector3(KX + 12.0 - 0.3, 5.0, 146), d = new THREE.Vector3().subVectors(p, a), len = d.length(); CORD.visible = true; CORD.position.copy(a).addScaledVector(d, 0.5); CORD.scale.set(1, len, 1); CORD.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }

// ---------- moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.morning = { ...MOODS.dawn, hi: 1.9, si: 3.1, ex: 1.02 }; CLOUDCOL.morning = CLOUDCOL.dawn;
MOODS.kitchen = { ...MOODS.dawn, hs: '#fff0dc', hi: 2.2, si: 2.6, ex: 1.04 }; CLOUDCOL.kitchen = CLOUDCOL.dawn;
MOODS.knight = { ...MOODS.night, hs: '#8fa0d8', hi: 1.05, si: 0.6 }; CLOUDCOL.knight = CLOUDCOL.night;
DYNP.push(...CDYN, JAR, LID, TRAY, inDoor);
function creset() { HELD.forEach(g => g.visible = false); heldCookie(0); JCOOKIE.visible = true; LID.visible = true; LID.position.set(0, LIDY, 0); LID.rotation.set(0, 0, 0); TRAY.visible = false; CORD.visible = false; doorSign(0); OUT_OPEN.visible = true; OUT_CLOSED.visible = false;
  bakLight.intensity = 0; kLight.intensity = 0; BUTTON.userData.btn.position.z = 0.75; HALL.visible = false; ROD.visible = false; CURT.forEach(m => m.visible = false); BIRDH.visible = true; }
