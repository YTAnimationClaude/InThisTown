// ---------- thumbnail pose (scene_thumb.js only): Number 13's mailbox at night, flag up, three kids peeking over a hedge with a flashlight ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; oreset();
  md('night'); mbox(0, 1); hedge(-8.0, 4.0, -3.4);
  A(zara, 0.5, -1.4, PI - 0.3, 0.12); A(milo, -2.1, -1.6, PI - 0.1, 0.12); A(dash, -5.4, -1.6, PI + 0.1, 0.12); face(zara, 'shock'); face(milo, 'shock'); face(dash, 'shock');
  for (const c of [zara, milo, dash]) c.neck.rotation.x = -0.05; milo.aR.sh.rotation.set(-1.62, 0.0, -0.05); milo.aR.el.rotation.set(-0.05, 0, 0); holdTorch(milo, milo.aR, false); milo.aR.sh.rotation.set(-1.5, 0.0, 0.25);
  MBSPOT.position.set(-2.0, 5.2, -3.0); MBSPOT.target.position.set(MBX, 3.9, MBZ); MBSPOT.intensity = 22;
  cam([MBX + 4.7, 3.0, MBZ - 8.4, MBX - 0.2, 4.9, -2, 52]); NFILL.position.copy(camera.position).add(V3(0, 4, 0)); NFILL.intensity = 22; NFILL.color.set('#a9bcff');
  cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
