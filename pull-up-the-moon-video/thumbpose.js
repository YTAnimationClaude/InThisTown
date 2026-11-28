
// ---------- thumbnail pose (scene_thumb.js only) ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; GRIPS = []; TAILZ = null; COIL.visible = false;
  _T = 0.8; md('night', 0.7); setMoon(44, 16); setRope(0, { tied: true }); showGloves('gran', true);
  A(gran, RX + 3.0, PZ + 10.5, 0.3, 0); face(gran, 'granny'); for (const [a, s] of [[gran.aR, 1], [gran.aL, -1]]) { a.sh.rotation.set(-2.95, 0, s * 0.25); a.el.rotation.set(-0.1, 0, 0); } face(gran, 'granny');
  cam([RX + 5.6, 3.0, PZ + 25, RX + 6.8, 12, PZ - 60, 52]); moonSun(); cast.forEach(c => { if (!c.floating) ground(c); }); buildRope(); FILL.position.copy(camera.position); renderer.render(scene, camera); return 'ok'; };
