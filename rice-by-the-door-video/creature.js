// ====================== the thing from the woods: tall, thin and grey, long arms, pale glowing eyes; it has to count ======================
const THSK = { fab: 'knit', c: '#7b858e', bump: 2.4 }, THB = { fab: 'fleece', c: '#4c555e', bump: 2.6 }, THD = { fab: 'fleece', c: '#3c434b', bump: 2.6 }, BARK = { fab: 'planks', c: '#3a2c22', bump: 2 };
const THING = townie('thing', { skin: THSK, shirt: THB, cuff: THD, hem: THD, pants: THD, shoes: '#2e343b', sole: '#22272d', faces: ['flat', 'talk'],
  shirtArt: (g) => { g.strokeStyle = 'rgba(20,24,30,0.45)'; g.lineWidth = 5; for (const [x0, y0, x1, y1] of [[60, 20, 90, 120], [180, 40, 150, 150], [100, 150, 128, 250], [200, 180, 170, 250]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 12, (y0 + y1) / 2, x1, y1); g.stroke(); }
    g.fillStyle = 'rgba(80,130,70,0.45)'; for (const [x, y, r] of [[40, 10, 26], [210, 14, 22], [128, 6, 18]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } },
  dress: ({ body, neck }) => { for (const [x, h, rz] of [[-0.45, 1.1, 0.35], [0.4, 1.3, -0.3], [-0.05, 0.9, 0.05]]) neck.add(at(rbox(0.16, h, 0.16, BARK, 0.05), x, 1.45 + h / 2 - 0.1, -0.2, 0, 0, rz));   // twigs on its head
    neck.add(at(rbox(0.12, 0.6, 0.12, BARK, 0.04), -0.82, 1.92, -0.2, 0, 0, 1.0), at(rbox(0.12, 0.5, 0.12, BARK, 0.04), 0.86, 2.1, -0.2, 0, 0, -0.9));
    for (const s of [-1, 1]) body.add(at(rbox(0.9, 0.24, 1.0, { fab: 'knit', c: '#4f7a4a', bump: 2 }, 0.1), s * 1.45, 2.02, 0)); } });          // moss on its shoulders
THING.root.rotation.order = 'YXZ'; ALL.push(THING);
for (const l of [THING.aR, THING.aL]) l.sh.scale.set(1, 1.32, 1);                                      // arms that hang down to its knees
// its face: two pale eyes that glow in the dark, no nose; a thin mouth that opens when it counts
{ const eyes = (g) => { for (const x of [84, 172]) { const r = g.createRadialGradient(x, 104, 4, x, 104, 40); r.addColorStop(0, 'rgba(255,255,230,1)'); r.addColorStop(0.55, 'rgba(240,250,190,0.95)'); r.addColorStop(1, 'rgba(240,250,190,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(x, 104, 40, 44, 0, 0, 7); g.fill();
      g.fillStyle = '#fffff4'; g.beginPath(); g.ellipse(x, 104, 20, 26, 0, 0, 7); g.fill(); } };
  const mk = (mouth) => new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { eyes(g); g.fillStyle = '#1a1d22'; g.strokeStyle = '#1a1d22'; g.lineCap = 'round'; mouth(g); }), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
  THING.faces.flat.material = mk((g) => { g.lineWidth = 7; g.beginPath(); g.moveTo(100, 186); g.lineTo(156, 186); g.stroke(); });
  THING.faces.talk.material = mk((g) => { g.beginPath(); g.ellipse(128, 186, 16, 24, 0, 0, 7); g.fill(); }); }
const THEYE = [-1, 1].map(s => { const sp = new THREE.Sprite(GLOW('rgba(250,255,210,0.55)', 'rgba(220,240,160,0.12)')); sp.scale.setScalar(1.3); sp.position.set(s * 0.33, 0.85, 0.8); THING.neck.add(sp); return sp; });
const THK = 1.55;                                                                                      // how much taller it is than a person
// stand it at (x, z); thin and tall
function TA(x, z, ry = 0, y = ROAD) { A(THING, x, z, ry, y); THING.root.scale.set(THK * 0.86, THK, THK * 0.86); face(THING, 'flat'); THING.neck.rotation.x = 0.12; return THING; }
// its slow walk: long strides, arms dangling, head pushed forward
function thWalk(t, f = 3.4) { walkP(THING, t, f, 0.42); THING.aR.sh.rotation.x *= 0.5; THING.aL.sh.rotation.x *= 0.5; THING.aR.el.rotation.x = THING.aL.el.rotation.x = -0.15; THING.aR.sh.rotation.z = 0.12; THING.aL.sh.rotation.z = -0.12; THING.body.rotation.x = 0.1; THING.neck.rotation.x = 0.2; THING.air *= 0.4; }
// crouching over what it counts: k 0..1 goes down; n = the count (each tick the pointing hand taps); look 0..1 lifts the head to look at the camera side
function thCrouch(k, t = 0, tap = 0, look = 0) { const c = THING, e = sm(k);
  c.lR.sh.rotation.x = -1.0 * e; c.lR.el.rotation.x = 1.45 * e; c.lL.sh.rotation.x = -0.45 * e; c.lL.el.rotation.x = 1.1 * e; c.lL.sh.rotation.z = -0.12 * e; c.air = 0.3 * e;
  c.body.rotation.x = 0.45 * e; c.neck.rotation.x = 0.12 + (0.3 - 0.75 * look) * e;
  c.aR.sh.rotation.set((-0.72 - 0.22 * tap) * e, 0, 0.16 * e); c.aR.el.rotation.set(-0.3 * e, 0, 0); c.aL.sh.rotation.set(-0.35 * e, 0, -0.3 * e); c.aL.el.rotation.set(-0.5 * e, 0, 0); }
// holding the list up in front of its face (the paper is placed between its hands in listInHands())
function thRead(k = 1) { const c = THING; for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-1.32 * k, 0, -s * 0.04 * k); l.el.rotation.set(-0.42 * k, 0, 0); } c.neck.rotation.x = 0.1 + 0.08 * k; }
const handAt = (l, d = 0.9) => { l.el.updateWorldMatrix(true, false); return new THREE.Vector3(0, -d, 0).applyMatrix4(l.el.matrixWorld); };
// the list held at the creature's hands, facing it (so the camera behind it reads the page)
function listInHands(fold = 0) { const a = handAt(THING.aR, 1.05), b = handAt(THING.aL, 1.05), m = a.clone().add(b).multiplyScalar(0.5); THING.neck.updateWorldMatrix(true, false); const h = new THREE.Vector3(0, 0.75, 0).applyMatrix4(THING.neck.matrixWorld);
  LIST.visible = true; PIN.visible = false; LIST.position.copy(m).add(new THREE.Vector3(0, 0.35, 0)); LIST.lookAt(h.x, h.y + 0.6, h.z); LIST.scale.set(1.25 * (1 - 0.5 * fold), 1.25 * (1 - 0.45 * fold), 1); }
// ---------- what gets dropped: instanced handfuls that fly from a hand and land spread out on the road ----------
function spill(n, geo, mat, seed, colors) { const im = new THREE.InstancedMesh(geo, mat, n); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.visible = false; scene.add(im);
  const r = rng(seed); im.userData.s = Array.from({ length: n }, () => ({ a: r() * TAU, d: Math.sqrt(r()), h: 0.6 + r() * 0.8, ry: r() * TAU, rx: r(), del: r() * 0.25, roll: 0.3 + r() * 0.9 }));
  if (colors) { const c = new THREE.Color(); for (let i = 0; i < n; i++) { im.setColorAt(i, c.set(colors[i % colors.length])); } } return im; }
const MARBLES = spill(42, new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.08, metalness: 0.1 }), 42, ['#3fa9f5', '#ff6f91', '#ffd43b', '#2fbf71', '#b39dff', '#ff8a1f', '#e8f4ff']);
const SPRINKLES = spill(900, new THREE.CapsuleGeometry(0.045, 0.2, 2, 6), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 }), 7, ['#ff5d8f', '#ffd43b', '#3fa9f5', '#2fbf71', '#ffffff', '#b39dff', '#ff8a1f']);
const SEQUINS = spill(300, new THREE.CylinderGeometry(0.11, 0.11, 0.025, 14), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15, metalness: 0.85, emissive: '#3a1030', emissiveIntensity: 0.4 }), 9, ['#ff8fc0', '#e0e6ff', '#ffb3e6', '#c9f0ff']);
const RICE = spill(260, new THREE.SphereGeometry(0.05, 10, 6).scale(1, 0.8, 2.4), M('#fbf8ee', { roughness: 0.5 }), 3);
// draw a spill: thrown at time t0 from `from` (Vector3) to land in an ellipse round (cx, cz) of radius (rx, rz) on the surface at y; floating up off the ground: none
// tiny round things (marbles) roll on a little after they land, and stop on the road
function spillDraw(im, t, t0, from, cx, cz, rx, rz, y, o = {}) { im.visible = true; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), round = o.round ?? false, sy = o.sy ?? 1;
  const yr = round ? y + 0.17 : y + (o.lift ?? 0.03); const fly = o.fly ?? 0.55;
  im.userData.s.forEach((s, i) => { if (o.count !== undefined && i >= o.count) { im.setMatrixAt(i, m.makeScale(0, 0, 0)); return; }
    let x = cx + Math.cos(s.a) * s.d * rx, z = cz + Math.sin(s.a) * s.d * rz; const u = (t - t0 - s.del * fly) / fly;
    if (u <= 0) { if (o.hideBefore) { im.setMatrixAt(i, m.makeScale(0, 0, 0)); return; } p.copy(from); }
    else if (u < 1) { p.set(lerp(from.x, x, u), lerp(from.y, yr, u) + sin(u * PI) * s.h * 1.6, lerp(from.z, z, u)); }
    else { const k = round ? Math.min(1, (u - 1) * 0.5) : 0; const rl = round ? eo(k) * s.roll : 0; p.set(x + Math.cos(s.a) * rl, yr, z + Math.sin(s.a) * rl); }
    e.set(round ? 0 : (o.flat ? 0 : PI / 2), s.ry, round ? 0 : (o.flat ? 0 : s.rx * 0.2)); q.setFromEuler(e); sc.set(1, sy, 1); m.compose(p, q, sc); im.setMatrixAt(i, m); });
  im.instanceMatrix.needsUpdate = true; }
const SPILLS = [MARBLES, SPRINKLES, SEQUINS, RICE];
// ---------- hand props ----------
const POUCH = new THREE.Group(); scene.add(POUCH); POUCH.add(at(rbox(0.7, 0.8, 0.7, { fab: 'knit', c: '#2a74f0', bump: 1.4 }, 0.25), 0, 0, 0), at(rbox(0.36, 0.22, 0.36, { fab: 'knit', c: '#2a74f0' }, 0.1), 0, 0.48, 0), at(rbox(0.42, 0.08, 0.42, '#ffd43b', 0.03), 0, 0.38, 0));
const JAR = new THREE.Group(); scene.add(JAR); { const gl = new THREE.MeshStandardMaterial({ color: '#dff3ff', transparent: true, opacity: 0.45, roughness: 0.05 }); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 24), gl); JAR.add(body);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.85, 24), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#fff6e6'; g.fillRect(0, 0, 128, 128); const r = rng(5); for (let i = 0; i < 380; i++) { g.fillStyle = ['#ff5d8f', '#ffd43b', '#3fa9f5', '#2fbf71', '#b39dff', '#ff8a1f'][i % 6]; g.save(); g.translate(r() * 128, r() * 128); g.rotate(r() * 6); g.fillRect(-4, -1.2, 8, 2.4); g.restore(); } }), roughness: 0.5 })); fill.position.y = -0.1; JAR.add(fill);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.18, 24), M('#ff6f91', { roughness: 0.4 })); lid.position.y = 0.62; JAR.add(lid); JAR.userData.lid = lid; }
const SEQBAG = new THREE.Group(); scene.add(SEQBAG); SEQBAG.add(at(rbox(0.6, 0.62, 0.12, M('#ffb3e6', { roughness: 0.2, metalness: 0.5, emissive: '#5a1a40', emissiveIntensity: 0.4 }), 0.06), 0, 0, 0));
const SCOOP = new THREE.Group(); scene.add(SCOOP); { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.5, 20, 1, true), M('#c9ccd6', { metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide })); SCOOP.add(cup); const bot = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), M('#c9ccd6', { metalness: 0.6, roughness: 0.3 })); bot.rotation.x = -PI / 2; bot.position.y = -0.24; SCOOP.add(bot);
  const fillr = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 8, 0, TAU, 0, PI / 2), M('#fbf8ee', { roughness: 0.6 })); fillr.scale.y = 0.4; fillr.position.y = 0.2; SCOOP.add(fillr); SCOOP.add(at(rbox(0.12, 0.12, 0.7, '#8a5a2b', 0.04), 0, 0, -0.62)); }
const HANDPROPS = [POUCH, JAR, SEQBAG, SCOOP, MILOBAG, ...GRANBAGS];
// put a prop in a character's hand (l = c.aR or c.aL): its origin sits in the fist
function inHand(o, l, dy = -1.0, off = [0, 0, 0], rot = [0, 0, 0]) { o.visible = true; l.el.updateWorldMatrix(true, false); const p = new THREE.Vector3(off[0], dy + off[1], off[2]).applyMatrix4(l.el.matrixWorld); o.position.copy(p);
  const q = new THREE.Quaternion(); l.el.getWorldQuaternion(q); o.quaternion.copy(q); o.rotateX(rot[0]); o.rotateY(rot[1]); o.rotateZ(rot[2]); o.scale.setScalar(o.userData.sc || 1); return o; }
// ---------- Mochi's rice portrait of Grandma, on the living-room rug ----------
const PORTRAIT = new THREE.Group(); scene.add(PORTRAIT);
{ const t = canvasTex(512, 384, (g) => { g.fillStyle = '#2b3f73'; g.fillRect(0, 0, 512, 384); const r = rng(77); const dot = (x, y) => { g.fillStyle = r() > 0.15 ? '#fbf8ee' : '#e9e2cc'; g.save(); g.translate(x, y); g.rotate(r() * 6); g.beginPath(); g.ellipse(0, 0, 2.2, 4.6, 0, 0, 7); g.fill(); g.restore(); };
    const ring = (cx, cy, rx, ry, n) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; dot(cx + Math.cos(a) * rx + (r() - 0.5) * 3, cy + Math.sin(a) * ry + (r() - 0.5) * 3); } };
    ring(256, 200, 110, 130, 260); ring(212, 180, 24, 20, 50); ring(300, 180, 24, 20, 50); ring(212, 180, 36, 30, 60); ring(300, 180, 36, 30, 60);                            // face, glasses
    for (let i = 0; i < 40; i++) { const a = 0.2 * PI + i / 40 * 0.6 * PI; dot(256 + Math.cos(a) * 50, 230 + Math.sin(a) * 34); }                                        // smile
    for (let i = 0; i < 900; i++) { const a = PI + r() * PI, d = 120 + r() * 50; dot(256 + Math.cos(a) * d * 1.05, 190 + Math.sin(a) * d * 0.9); }                    // hair
    for (let i = 0; i < 140; i++) dot(256 + (r() - 0.5) * 80, 40 + r() * 40); g.fillStyle = '#ffd43b'; g.font = '900 30px Cap, sans-serif'; g.fillText('GRANDMA', 20, 368); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.15), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); p.rotation.x = -PI / 2; PORTRAIT.add(p); PORTRAIT.position.set(396.5, 0.09, 0.2); }
