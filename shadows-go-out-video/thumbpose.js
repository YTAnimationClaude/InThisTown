
// ---------- thumbnail pose (scene_thumb.js only): on the hill, Milo with his own shadow standing behind him against the moon ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); shReset(); capEl.style.display = 'none';
  md('hill'); nightAll(); A(milo, 229.4, -18.2, -PI / 2 + 0.35, HT); face(milo, 'shock'); milo.neck.rotation.y = -0.35; milo.aR.sh.rotation.set(0, 0, 0.14); milo.aL.sh.rotation.set(0, 0, -0.14);
  const s = SA(SH.milo, 236.4, -21.0, -PI / 2, HT, 1.14); s.aR.sh.rotation.set(0, 0, 0.25); s.aL.sh.rotation.set(0, 0, -0.25);
  cam([217.6, 11.5, -20.6, 234, 14.2, -19.2, 46]); FILL.position.set(224, 15, -18.6); FILL.intensity = 120;
  hillCrowdDraw(40, { frz: 1, t0: 40, skip: (x, z) => x < 262 && z > -30 && z < -12 }); crowdDraw(40, 1);
  cast.forEach(c => { if (!c.floating) ground(c); }); shOn.forEach(x => { if (!x.lying) ground(x); }); applyCast(); renderer.render(scene, camera); return 'ok'; };
