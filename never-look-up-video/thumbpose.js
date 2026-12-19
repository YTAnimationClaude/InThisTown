// ---------- thumbnail pose (scene_thumb.js only): Milo on the hill, looking up at the face in the stars ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none';
  _T = 0.8; mreset(); md('hill'); hats(false);
  AH(milo, HX - 2.0, HZ + 0.4, 0.15); face(milo, 'shock'); milo.neck.rotation.x = -0.55; milo.body.rotation.x = -0.05;
  sky({ at: [HX + 4, 150, HZ - 420], look: [HX - 2, 14, HZ], size: 1.55, k: 1, form: 1, pupil: [0, -0.6] });
  const h = headP(milo); cam([h.x + 2.4, h.y + 0.3, h.z + 11, h.x + 0.6, h.y + 4.6, h.z - 16, 60]);
  cast.forEach(c => { if (!c.floating) ground(c); }); milo.root.position.y = hillY(HX - 2.0, HZ + 0.4);
  drawSky(); FILL.position.copy(camera.position); renderer.render(scene, camera); return 'ok'; };
