// ====================== EVERYONE TIPS THEIR HAT TO THE CROWS: crows, hats, the hat nest, twigs ======================
// ---------- crows: a pool of blocky black birds, posed each frame ----------
const CROWK = M('#16161e', { roughness: 0.5, metalness: 0.15 }), CROWB = M('#24263a', { roughness: 0.45, metalness: 0.2 }), BEAK = M('#3b3b46', { roughness: 0.4 }), CLAW = M('#4a4a55', { roughness: 0.6 });
const EYEW = M('#ffffff', { roughness: 0.3 }), EYEP = M('#0a0a10', { roughness: 0.2 });
function mkCrow(big = false) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; scene.add(g); g.visible = false;
  const body = grp(g, 0, 0.62, 0); body.rotation.order = 'YXZ';
  body.add(at(rbox(0.66, 0.62, 1.04, CROWK, 0.27), 0, 0, 0), at(rbox(0.5, 0.42, 0.34, CROWB, 0.15), 0, 0.02, 0.42));
  const head = grp(body, 0, 0.3, 0.42); head.rotation.order = 'YXZ';
  head.add(at(rbox(0.5, 0.46, 0.5, CROWK, 0.2), 0, 0.14, 0.08));
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.5, 4), BEAK); at(bk, 0, 0.1, 0.55, PI / 2, PI / 4, 0); bk.scale.set(1, 1, 0.75); bk.castShadow = true; head.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), EYEW); e.position.set(s * 0.2, 0.2, 0.22); head.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), EYEP); p.position.set(s * 0.25, 0.21, 0.27); head.add(p); }
  if (big) head.add(at(rbox(0.12, 0.22, 0.3, CROWK, 0.05), 0, 0.42, 0.0, -0.5));                                           // the big one's crest tuft
  const wings = [-1, 1].map(s => { const w = grp(body, s * 0.33, 0.2, 0.02); w.rotation.order = 'ZXY'; w.add(at(rbox(0.08, 0.56, 0.92, CROWB, 0.04), s * 0.04, -0.24, -0.08)); w.add(at(rbox(0.07, 0.3, 0.4, CROWK, 0.03), s * 0.04, -0.62, -0.32)); return w; });
  const tail = grp(body, 0, 0.04, -0.5); tail.add(at(rbox(0.42, 0.07, 0.62, CROWK, 0.03), 0, 0, -0.27)); tail.rotation.x = -0.35;
  const legs = new THREE.Group(); g.add(legs); for (const s of [-1, 1]) { const l = cyl(0.05, 0.36, CLAW, s * 0.15, 0.17, 0.02, legs, 6); l.castShadow = false; legs.add(at(rbox(0.14, 0.05, 0.3, CLAW, 0.02), s * 0.15, 0.025, 0.08)); }
  return { g, body, head, wings, tail, legs, big };
}
const CROWPOOL = Array.from({ length: 46 }, () => mkCrow()), BIG = mkCrow(true);
let crowN = 0;
function crowReset() { CROWPOOL.forEach(c => { c.g.visible = false; }); BIG.g.visible = false; crowN = 0; }
// pose one crow. o: sc, look (head yaw), tilt (head roll), nod (head pitch), fly (0 perched .. 1 wings out), t (flap clock), fluff, pitch (body), bow
function poseCrow(c, x, y, z, ry, o = {}) { const sc = o.sc ?? (c.big ? 1.6 : 1); c.g.visible = true; c.g.position.set(x, y, z); c.g.rotation.set(o.pitch ?? 0, ry, 0); c.g.scale.setScalar(sc * (o.fluff ? 1 + 0.12 * o.fluff : 1));
  const fly = o.fly ?? 0, t = o.t ?? 0, bob = o.still ? 0 : sin(t * 2.3 + x * 1.7) * 0.03;
  c.body.position.y = 0.62 + bob * (1 - fly); c.body.rotation.set(fly * 0.15 + (o.bow ?? 0) * 0.5, 0, 0);
  c.head.rotation.set((o.nod ?? 0) - (o.bow ?? 0) * 0.35, o.look ?? 0, o.tilt ?? 0);
  const flap = fly > 0 ? fly * (1.25 + sin(t * 16) * 0.7) : (o.ruffle ? 0.25 * Math.abs(sin(t * 14)) : 0);
  c.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(0, 0, s * flap); });
  c.tail.rotation.x = -0.35 + fly * 0.3 + (o.bow ?? 0) * -0.4; c.legs.visible = fly < 0.6; c.wings.forEach(w => { w.position.y = 0.2 + (o.sit ?? 0) * 0.28; }); c.body.scale.set(1 + (o.fluff ?? 0) * 0.15, 1 + (o.fluff ?? 0) * 0.1, 1);
  return c; }
function crow(x, y, z, ry = 0, o = {}) { const c = CROWPOOL[crowN++ % CROWPOOL.length]; return poseCrow(c, x, y, z, ry, o); }
const lookAt2 = (fx, fz, ry, tx, tz) => { let a = Math.atan2(tx - fx, tz - fz) - ry; a = ((a % TAU) + TAU + PI) % TAU - PI; return Math.max(-1.3, Math.min(1.3, a)); };
// picket tops along the fence line z = -11.4 (top at y = 1.9)
const FZ = -11.4, FY = 1.92, FZC = FZ - 0.14;        // crows sit a little back on the pickets, so beaks stay over the fence line
const PICKS = picketSpots.filter(([x, z]) => Math.abs(z - FZ) < 0.01).map(([x]) => x).sort((a, b) => a - b);
// crows on every third picket between x0 and x1, facing the street; watch = [x, z] makes them turn their heads to it
function fenceCrows(t, x0, x1, o = {}) { const step = o.step ?? 3, out = []; let k = 0;
  PICKS.forEach((x, i) => { if (x < x0 || x > x1 || (i + (o.off ?? 0)) % step) return; if (o.skip && o.skip(x)) return; const r = rng(Math.floor(x * 10) + 7)(), ry = (r - 0.5) * 0.7;
    const look = o.watch ? lookAt2(x, FZC, ry, o.watch[0], o.watch[1]) : sin(t * 0.7 + r * 9) * 0.5 * (r > 0.4 ? 1 : 0);
    out.push(crow(x, FY, FZC, ry, { sc: 0.92, t: t + k, look, tilt: o.watch ? 0 : sin(t * 0.9 + r * 5) * 0.2, still: o.still, nod: o.nod ?? 0, bow: o.bow ? o.bow * (0.6 + r * 0.4) : 0 })); k++; });
  return out; }
// the lamp arms (a crow sits on each lamp head)
const LAMPX = [-84, -58, -34, -6, 18, 42, 68, 96];
function lampCrows(t, xs = LAMPX, watch) { return xs.map((x, i) => crow(x, 9.66, 4.9, PI + 0.3 * (i % 2 ? 1 : -1), { t: t + i, look: watch ? lookAt2(x, 4.9, PI + 0.3 * (i % 2 ? 1 : -1), watch[0], watch[1]) : 0 })); }
// a crow in flight from a to b (u 0..1), with a little arc
function flyCrow(c, a, b, u, t, arc = 2) { const k = smooth(Math.min(1, Math.max(0, u))), x = lerp(a[0], b[0], k), z = lerp(a[2], b[2], k), y = lerp(a[1], b[1], k) + sin(k * PI) * arc;
  return poseCrow(c, x, y, z, Math.atan2(b[0] - a[0], b[2] - a[2]), { fly: 1, t, pitch: 0.1 }); }

// ---------- hats: each one hangs on its wearer's neck (y = 1.43 is the top of the head) and can be lifted off by the right hand ----------
const HEADTOP = 1.43;
const STRAWF = { fab: 'knit', c: '#e3c88a' }, STRAWD = { fab: 'knit', c: '#c9a560' };
function hatMesh(kind) { const g = new THREE.Group();
  if (kind === 'straw') { const sm2 = fabricMat(STRAWF, 3, 1); cyl(1.2, 0.12, sm2, 0, 0.17, 0, g, 30); cyl(0.8, 0.66, sm2, 0, 0.52, 0, g, 24, 0.74); cyl(0.82, 0.2, M('#8a2f2f'), 0, 0.33, 0, g, 24); }
  if (kind === 'cap') { const r = { fab: 'fleece', c: '#e03131' }; g.add(at(rbox(1.74, 0.64, 1.7, r, 0.28), 0, 0.37, 0), at(rbox(1.42, 0.12, 0.92, r, 0.05), 0, 0.12, 0.98, 0.08), at(rbox(0.16, 0.12, 0.16, '#ffffff', 0.05), 0, 0.71, 0), at(rbox(0.55, 0.34, 0.06, '#ffffff', 0.04), 0, 0.42, 0.85)); }
  if (kind === 'sun') { const s = M('#f6e3b4', { roughness: 0.85 }); const b = cyl(1.75, 0.1, s, 0, 0.26, 0, g, 28); const c = cyl(0.98, 1.0, s, 0, 0.72, 0, g, 24, 0.86); cyl(1.0, 0.24, M('#ff6f91'), 0, 0.42, 0, g, 24);
    const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), M('#ffd43b')); fl.position.set(0.72, 0.5, 0.62); g.add(fl); const f2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), M('#ffffff')); f2.position.set(0.95, 0.46, 0.3); g.add(f2); }
  if (kind === 'helmet') { const h = { fab: 'fleece', c: '#ff5d8f' }; g.add(at(rbox(1.96, 0.8, 2.0, h, 0.38), 0, 0.24, -0.04)); for (const x of [-0.45, 0, 0.45]) g.add(at(rbox(0.16, 0.1, 1.5, '#2b2d42', 0.04), x, 0.65, -0.1)); g.add(at(rbox(1.5, 0.1, 0.5, h, 0.04), 0, 0.0, 0.98, 0.25)); }
  if (kind === 'wool') { const w = { fab: 'knit', c: '#2a74f0' }; g.add(at(rbox(1.76, 0.86, 1.7, w, 0.32), 0, 0.22, 0), at(rbox(1.8, 0.3, 1.74, { fab: 'rib', c: '#ffd43b' }, 0.1), 0, -0.12, 0)); const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), M('#ffd43b')); p.position.y = 0.76; g.add(p); }
  if (kind === 'wool2') { const w = { fab: 'knit', c: '#2f9d55' }; g.add(at(rbox(1.74, 0.8, 1.68, w, 0.32), 0, 0.12, 0), at(rbox(1.78, 0.28, 1.72, { fab: 'rib', c: '#f4f4f4' }, 0.1), 0, -0.2, 0)); const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), M('#f4f4f4')); p.position.y = 0.62; g.add(p); }
  if (kind === 'fancy') { const f = M('#7443e0', { roughness: 0.6 }); cyl(1.4, 0.1, f, 0, 0.26, 0, g, 28); cyl(0.86, 0.6, f, 0, 0.58, 0, g, 24, 0.82); cyl(0.88, 0.16, M('#ffd43b'), 0, 0.38, 0, g, 24);
    for (const [x, z, c] of [[0.7, 0.45, '#ff5d8f'], [0.86, 0.1, '#ffffff'], [0.55, 0.7, '#ff8a1f']]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), M(c)); b.position.set(x, 0.5, z); g.add(b); } }
  if (kind === 'bowler') { const k = M('#2b2d42', { roughness: 0.5 }); cyl(1.25, 0.1, k, 0, 0.2, 0, g, 28); const d = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 12, 0, TAU, 0, PI / 2), k); d.position.y = 0.22; d.scale.y = 0.9; d.castShadow = true; g.add(d); cyl(0.87, 0.14, M('#8a2f2f'), 0, 0.3, 0, g, 24); }
  if (kind === 'top') { const k = M('#1b1b22', { roughness: 0.5 }); cyl(1.2, 0.1, k, 0, 0.2, 0, g, 28); cyl(0.78, 1.4, k, 0, 0.95, 0, g, 24); cyl(0.8, 0.2, M('#c81e1e'), 0, 0.38, 0, g, 24); }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.hat = true; } }); return g; }
// worn hats (one per wearer); y offset and scale fit each head
const HATS = new Map();
function giveHat(c, kind, o = {}) { const g = hatMesh(kind); const pivot = new THREE.Group(); pivot.add(g); g.position.set(0, o.dy ?? 0, o.dz ?? 0); c.neck.add(pivot); pivot.position.set(0, HEADTOP, 0); HATS.set(c, { pivot, g, kind }); return pivot; }
// the mailman's own cap becomes a hat he can lift
{ const parts = mail.neck.children.filter(m => m.isMesh && Math.abs(m.position.y - 1.42) < 0.02 || m.isMesh && Math.abs(m.position.y - 1.22) < 0.02 && m.position.z > 0.9 || m.isMesh && Math.abs(m.position.y - 1.45) < 0.02 && m.position.z > 0.75);
  const pivot = new THREE.Group(); mail.neck.add(pivot); pivot.position.set(0, HEADTOP, 0); const g = new THREE.Group(); pivot.add(g); parts.forEach(m => { g.add(m); m.position.y -= HEADTOP; m.userData.hat = true; });
  HATS.set(mail, { pivot, g, kind: 'mailcap' }); mail.neck.remove(pivot); registerColliders(mail); mail.neck.add(pivot); }      // the cap is not part of his body for the collision check
// ---------- the tip: the right hand takes the brim, lifts the hat off, holds it at the chest with a little bow, and puts it back ----------
const TIP1 = [-2.6, -0.05, -0.55], TIP2 = [-0.75, -0.05, -0.75];      // [shoulder x, shoulder z, elbow x]: hand at the brim (hat on) / hand in front of the waist, holding the hat
const HATW = { straw: 1.15, cap: 0.87, sun: 1.75, helmet: 0.98, wool: 0.88, wool2: 0.87, fancy: 1.4, bowler: 1.25, top: 1.2, mailcap: 0.81 };
const armTo = (c, p, k, base) => { c.aR.sh.rotation.set(lerp(base[0], p[0], k), 0, lerp(base[1], p[1], k)); c.aR.el.rotation.set(lerp(base[2], p[2], k), 0, 0); };
// where the hat is in the body's space: k = 0 on the head .. 1 held in front of the waist, crown out; it swings out and down in front of the face, never through it
function hatPath(h, k) { const hw = HATW[h.kind] ?? 1, e = new THREE.Vector3(1.18 - hw * 0.9, 1.15, 1.62), s0 = new THREE.Vector3(0, 2 + HEADTOP, 0), c1 = new THREE.Vector3(0.5, 3.9, 2.4);
  const u = 1 - k; h.pivot.position.set(u * u * s0.x + 2 * u * k * c1.x + k * k * e.x, u * u * s0.y + 2 * u * k * c1.y + k * k * e.y, u * u * s0.z + 2 * u * k * c1.z + k * k * e.z); h.pivot.rotation.set((PI / 2 - 0.2) * k, 0, 0); }
// u: 0..1 over the whole gesture. bow: how far the body leans at the hold
function tipHat(c, u, bow = 0.16) { const h = HATS.get(c); if (!h) return; u = Math.min(1, Math.max(0, u)); const rest = [c.aR.sh.rotation.x, c.aR.sh.rotation.z, c.aR.el.rotation.x];
  const onHead = () => { if (h.pivot.parent !== c.neck) c.neck.add(h.pivot); h.pivot.position.set(0, HEADTOP, 0); h.pivot.rotation.set(0, 0, 0); };
  const inHand = (k) => { if (h.pivot.parent !== c.body) c.body.add(h.pivot); hatPath(h, k); };
  let b = 0;
  if (u < 0.22) { armTo(c, TIP1, smooth(u / 0.22), rest); onHead(); }
  else if (u < 0.42) { const k = smooth((u - 0.22) / 0.2); armTo(c, TIP2, k, TIP1); inHand(k); b = k; }
  else if (u < 0.68) { armTo(c, TIP2, 1, TIP1); inHand(1); b = 1; }
  else if (u < 0.86) { const k = smooth((u - 0.68) / 0.18); armTo(c, TIP1, k, TIP2); inHand(1 - k); b = 1 - k; }
  else { armTo(c, rest, smooth((u - 0.86) / 0.14), TIP1); onHead(); }
  c.body.rotation.x += bow * b; c.neck.rotation.x += 0.12 * b; return b; }
// reset every hat onto its head (and visible) each frame
function hatsReset() { HATS.forEach((h, c) => { if (h.pivot.parent !== c.neck) c.neck.add(h.pivot); h.pivot.position.set(0, HEADTOP, 0); h.pivot.rotation.set(0, 0, 0); h.pivot.visible = true; }); }
const noHat = (...cs) => cs.forEach(c => { const h = HATS.get(c); if (h) h.pivot.visible = false; });
// Mochi has no hat: she dips her cat ears
function earTip(c, u) { const k = sin(Math.min(1, Math.max(0, u)) * PI); c.neck.rotation.x += 0.42 * k; c.body.rotation.x += 0.1 * k; return k; }

// ---------- the nest of hats in the tree in Mister Pell's front yard ----------
const NEST = { x: -86.6, z: -14.4, y: 11.2 };
{ cyl(0.5, NEST.y - 0.4, M('#6b4423', { roughness: 0.9 }), NEST.x, (NEST.y - 0.4) / 2, NEST.z, scene, 10, 0.62);
  for (const [dx, dz, a] of [[1, 0.2, -0.7], [-1, -0.3, 0.7], [0.2, 1, 0.6]]) { const b = cyl(0.22, 3.4, M('#6b4423', { roughness: 0.9 }), NEST.x + dx * 1.1, NEST.y - 1.6, NEST.z + dz * 0.6, scene, 8); b.rotation.set(dz * a, 0, -dx * a); }
  for (const [dx, dy, dz, r, c] of [[2.4, -2.6, -0.4, 2.2, '#2f9d55'], [-2.5, -2.4, 0.3, 2.1, '#27884a'], [0.2, -3.4, -0.9, 2.1, '#37ab5f'], [1.2, -3.6, 1.6, 1.7, '#2f9d55'], [-1.3, -3.9, 1.3, 1.8, '#3fb968']]) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M(c, { flatShading: true })); m.position.set(NEST.x + dx, NEST.y + dy, NEST.z + dz); m.castShadow = true; scene.add(m); } }
const NESTG = new THREE.Group(); NESTG.position.set(NEST.x, NEST.y, NEST.z); scene.add(NESTG);
{ const tw = { fab: 'planks', c: '#7a5432', bump: 2 }; const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.55, 8, 22), fabricMat(tw, 4, 1)); ring.rotation.x = PI / 2; ring.scale.z = 0.8; ring.castShadow = true; NESTG.add(ring);
  const bowl = cyl(1.6, 0.5, fabricMat(tw, 3, 1), 0, -0.3, 0, NESTG, 20, 1.1); const r = rng(77); for (let i = 0; i < 26; i++) { const a = r() * TAU; const s = box(0.1, 0.1, 1.2 + r(), '#5a3a22', Math.cos(a) * (1.6 + r() * 0.5), (r() - 0.5) * 0.6, Math.sin(a) * (1.6 + r() * 0.5), NESTG, a + PI / 2); s.rotation.x = (r() - 0.5) * 0.6; s.castShadow = false; } }
const PILE = [['straw', 0, 0.05, 0, 0, 0.95], ['bowler', 0.9, 0.0, 0.5, 0.3, 0.9], ['fancy', -0.9, 0.0, -0.3, -0.2, 0.85], ['wool', 0.5, 0.0, -0.9, 0.2, 0.9], ['top', -0.4, 0.3, 0.7, 0.15, 0.8], ['straw', 0.7, 0.55, -0.1, -0.25, 0.85], ['sun', -0.6, 0.6, -0.4, 0.2, 0.7], ['wool2', 0.1, 0.95, 0.4, -0.15, 0.85], ['bowler', -0.2, 1.25, -0.2, 0.3, 0.8]];
const NESTHATS = PILE.map(([k, x, y, z, tilt, s]) => { const h = hatMesh(k); h.position.set(x, y + 0.1, z); h.rotation.set(tilt, tilt * 3, tilt * 0.6); h.scale.setScalar(s); NESTG.add(h); return h; });
const MILOCAP_NEST = hatMesh('cap'); MILOCAP_NEST.position.set(0, 1.55, 0.1); MILOCAP_NEST.rotation.set(-0.15, 0.4, 0.1); MILOCAP_NEST.scale.setScalar(0.85); NESTG.add(MILOCAP_NEST);
// thirty years of hats, given back: a heap on Mister Pell's porch
const HEAP = new THREE.Group(); scene.add(HEAP); HEAP.visible = false;
{ const r = rng(91), kinds = ['straw', 'bowler', 'fancy', 'wool', 'top', 'sun', 'wool2', 'straw', 'bowler', 'straw', 'fancy', 'wool']; kinds.forEach((k, i) => { const h = hatMesh(k); const ring = i < 6 ? 0 : 1; const a = i * 1.1;
  h.position.set(Math.cos(a) * (ring ? 0.7 : 1.5), ring * 0.62 + 0.02, Math.sin(a) * (ring ? 0.5 : 0.9)); h.rotation.set((r() - 0.5) * 0.4, r() * TAU, (r() - 0.5) * 0.4); h.scale.setScalar(0.8); HEAP.add(h); }); }
// ---------- Mister Pell's garden bench under the nest tree (it faces the street) ----------
const PB = { x: -80.2, z: -15.2, y: 0 };
{ box(2.4, 0.22, 1.2, WOOD, PB.x, PB.y + 0.37, PB.z - 0.1); box(2.4, 1.3, 0.2, WOOD, PB.x, PB.y + 1.2, PB.z - 0.8); for (const dx of [-1.0, 1.0]) box(0.22, 0.26, 1.0, DARKWOOD, PB.x + dx, PB.y + 0.13, PB.z - 0.1); }
// ---------- twigs that fall on Milo ----------
const TWIGS = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(); scene.add(g); g.visible = false; g.add(at(rbox(0.16, 0.16, 1.7, '#7a4f2c', 0.04), 0, 0, 0)); g.add(at(rbox(0.11, 0.11, 0.7, '#7a4f2c', 0.03), 0.18, 0, 0.4, 0, 0.7, 0)); g.add(at(rbox(0.1, 0.1, 0.5, '#7a4f2c', 0.03), -0.15, 0, -0.45, 0, -0.8, 0)); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; });
function twigsReset() { TWIGS.forEach(g => { g.visible = false; }); }
const DYNP = [POUF, ...CURT];
// everyone's hat
giveHat(milo, 'cap'); giveHat(gran, 'sun'); giveHat(mom, 'helmet'); giveHat(pell, 'straw', { dy: 0.04 }); giveHat(k1, 'wool'); giveHat(k2, 'wool2'); giveHat(t2, 'fancy', { dy: 0.1 }); giveHat(painter, 'bowler', { dy: 0.12 });
