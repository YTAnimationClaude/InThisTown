// ---------- thumbnail pose (scene_thumb.js only): the crier shouting from the top step at sunset, Milo below in the crowd, dreading it (nothing from the ending) ----------
window.thumb = () => { animate(WT(1, 'loud') + 0.2); capEl.style.display = 'none'; ALL.forEach(c => { c.root.visible = false; }); cast = []; md('sunset'); shadowHalf = 50; HBELL.visible = false;
  crierTop({ f: 'shout' }); ringUp(0.35, 1); crier.neck.rotation.x = -0.12;
  A(milo, 2.1, 34.4, toward(2.1, 34.4, 1.0, 26.4), SQY); face(milo, 'shock'); milo.neck.rotation.set(-0.05, 0, 0); milo.aR.sh.rotation.set(0, 0, 0.3); milo.aL.sh.rotation.set(0, 0, -0.3);
  A(zara, -3.8, 36.4, toward(-3.8, 36.4, 0, CZ), SQY); face(zara, 'shock'); A(dash, 7.0, 37.2, toward(7.0, 37.2, 0, CZ), SQY); face(dash, 'coolshock'); for (const c of [zara, dash]) c.neck.rotation.x = -0.3;
  cam([1.0, 6.4, 26.4, 0.2, 5.6, 56.8, 42]); lowSun(); cast.forEach(c => { if (!c.floating) ground(c); }); if (HBELL.visible) bellHeld(HBSW.rotation.x); renderer.render(scene, camera); return 'ok'; };
