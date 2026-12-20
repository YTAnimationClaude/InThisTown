
// ---------- thumbnail pose (scene_thumb.js only) ----------
// The kids find the cage in the barn: one clear subject (Milo's shocked face), the light-strung cage behind him. No ending.
window.thumb = () => { const t = WT(14, 'Inside') + 0.4; animate(t); capEl.style.display = 'none';
  A(milo, HX - 1.0, 3.4, -0.25, 0.37); face(milo, 'shock'); milo.neck.rotation.set(-0.05, 0.1, 0);
  A(zara, HX + 3.4, 0.2, 0.5, 0.37); face(zara, 'shock');
  const h = headP(milo); cam([h.x - 1.4, h.y + 0.3, h.z + 7.8, HX + 0.4, h.y - 0.2, -3, 48]); ground(milo); ground(zara); renderer.render(scene, camera); return 'ok'; };
