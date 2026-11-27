
// ---------- thumbnail pose (scene_thumb.js only): Dash in front of tomorrow's class photo, which has a gap where he should stand ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); c.root.rotation.set(0, 0, 0); }); capEl.style.display = 'none'; propsReset(); props2Reset(); smartReset(); rollReset(); photoReset();
  hall(30); photo('nodash');
  const c = stand(dash, 719.5, 2.0, PI + 0.12, 'shock'); c.neck.rotation.y = -0.1; c.neck.rotation.x = -0.05; spread(c, 0.35); c.aR.el.rotation.z = 0.4; c.aL.el.rotation.z = -0.4;
  cam([718.4, 4.9, -4.8, 718.6, 6.3, 8.5, 56]); farSets(); hallPost(); cast.forEach(k => ground(k)); renderer.render(scene, camera); return 'ok'; };
