// ---------- thumbnail pose (scene_thumb.js only): Milo spending his one scream in the old mill, rings of sound rolling out ----------
window.thumb = () => { animate(0); farHidden.forEach(o => { o.visible = true; }); farHidden = []; cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; oreset(); inMill(1.1); shadowHalf = 24;
  A(milo, 640.4, 3.55, PI, MFY); face(milo, 'scream'); milo.neck.rotation.x = -0.28; milo.body.rotation.x = -0.05; spread(milo, 0.55); for (const l of [milo.aR, milo.aL]) l.el.rotation.x = -0.5;
  const M = MOUTHP(milo); rings(1.5, headP(milo).add(V3(0, 0.1, -0.2)), V3(0, 0.3, -1), 1.4, 40, 0.035);
  cam([640.9, 3.4, -1.6, 640.4, 5.0, 3.4, 54]);
  cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
