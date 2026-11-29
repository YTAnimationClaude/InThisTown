// ---------- thumbnail pose (scene_thumb.js only): Milo waves goodbye at the broccoli, it starts to pop, Zara gasps ----------
window.thumb = () => { animate(LN[13].end + 0.1); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); }); capEl.style.display = 'none'; POPS.forEach(p => p.g.visible = false);
  _T = LN[13].end + 0.1; homework('happy', 'shock'); HOMEW.forEach(h => h.visible = false); BROC.visible = true; wave(milo, 0.4, 1, 11, 'L'); milo.neck.rotation.y = 0.15; zara.neck.rotation.y = -0.2;
  const p = wpos(BROC); popFx(0, new THREE.Vector3(p.x, TTOP + 0.55, p.z), 0.07, 1.1);
  cam([p.x + 0.1, 5.2, p.z + 5.6, p.x, 4.4, p.z - 1.4, 58]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
