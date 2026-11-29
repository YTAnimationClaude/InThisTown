// ====================== EAT YOUR WORDS: props and sets ======================
const CDYN = [];                                                   // props that move or hide: the collision check re-reads them every frame
const nocast = (o) => { o.traverse(m => { if (m.isMesh) m.castShadow = false; }); return o; };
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

