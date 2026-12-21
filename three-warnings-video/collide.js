// ---------- full collision check: characters, the Stickler, and every solid object in the world ----------
const heldDeep = (o) => { while (o) { if (o.userData && o.userData.held) return true; o = o.parent; } return false; };   // a prop gripped in a fist is part of the hand
const visDeep = (o) => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let STATICS = null;
function buildStatics() { scene.updateMatrixWorld(true); const skip = new Set(); [...ALL.map(c => c.root), ST.root, rain, tufts].forEach(r => r.traverse(o => skip.add(o)));
  const dyn = new Set(); [inDoor, mochiDoor, tablePaper, miloSign, miloNewSign, padlock, coins, board, ...newSigns.map(n => n.g), ...newSigns.map(n => n.old), ...donuts, ...DYNP].forEach(r => r.traverse(o => dyn.add(o)));
  STATICS = []; scene.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || skip.has(m)) return; const gt = m.geometry.type; if (gt === 'PlaneGeometry' || gt === 'ShapeGeometry' || (gt === 'SphereGeometry' && m.scale.y < 0.5)) return;
    const lb = localBox(m), wb = worldOBB(m, lb); STATICS.push({ m, lb, dyn: dyn.has(m), w: wb, tag: `${gt.replace('Geometry', '')}@${wb.c.x.toFixed(1)},${wb.c.y.toFixed(1)},${wb.c.z.toFixed(1)}` }); }); }
function fullCollisions() {
  if (!STATICS) buildStatics(); scene.updateMatrixWorld(true);
  const out = [], add = (a, b, d) => { if (d > 0.005) { const k = a + ' x ' + b; const e = out.find(o => o.pair === k); if (e) e.depth = Math.max(e.depth, d); else out.push({ pair: k, depth: d }); } };
  const actors = [...new Set(cast)]; if (ST.root.visible) actors.push(ST);
  for (const c of actors) for (const l of c.links) { for (const p of l.parts) { p.on = visDeep(p.mesh); if (p.on) p.w = worldOBB(p.mesh, p.lb); } if (l.distal) l.dw = worldOBB(l.node, l.distal); }
  for (const s of STATICS) if (s.dyn) { s.on = visDeep(s.m) && !heldDeep(s.m); if (s.on) s.w = worldOBB(s.m, s.lb); } else s.on = true;
  actors.forEach((c, ci) => { const n = c.o.name;
    for (let i = 0; i < c.links.length; i++) for (let j = i + 1; j < c.links.length; j++) { const A0 = c.links[i], B0 = c.links[j]; const child = A0.parent === B0.name ? A0 : B0.parent === A0.name ? B0 : null, par = child === A0 ? B0 : A0;
      if (child) { if (child.dw) for (const p of par.parts) if (p.on) add(`${n}.${child.name}`, `${n}.${par.name}`, obbPenetration(child.dw, p.w, MARGIN)); continue; }
      for (const p of A0.parts) if (p.on) for (const q of B0.parts) if (q.on) add(`${n}.${A0.name}`, `${n}.${B0.name}`, obbPenetration(p.w, q.w, MARGIN)); }
    for (let cj = ci + 1; cj < actors.length; cj++) { const o = actors[cj]; for (const A0 of c.links) for (const B0 of o.links) for (const p of A0.parts) if (p.on) for (const q of B0.parts) if (q.on) add(`${n}.${A0.name}`, `${o.o.name}.${B0.name}`, obbPenetration(p.w, q.w, MARGIN)); }
    const ctr = new THREE.Vector3(); c.links[0].node.getWorldPosition(ctr); const near = STATICS.filter(s => s.on && s.w.c.distanceTo(ctr) < 13 + s.w.r);
    for (const A0 of c.links) for (const p of A0.parts) if (p.on) for (const s of near) add(`${n}.${A0.name}`, `world ${s.tag}`, obbPenetration(p.w, s.w, MARGIN)); });
  return out;
}
