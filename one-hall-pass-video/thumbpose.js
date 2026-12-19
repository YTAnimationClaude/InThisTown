// ---------- thumbnail pose (scene_thumb.js only): Milo, empty-handed, in the dimmed hallway; the boy far behind against the lockers, the lockers running into the dark (nothing from the ending) ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); c.root.rotation.set(0, 0, 0); }); capEl.style.display = 'none'; propsReset(); props2Reset(); smartReset(); rollReset(); photoReset(); hallReset();
  hall(30); hallDim(0.66);
  const c = stand(milo, 728.4, 0.4, 1.3, 'shock'); emptyHands(c, 0.7); c.neck.rotation.y = -0.15; boyAt('sad', 0, 712.0);
  cam([737.0, 4.8, 2.4, 714.0, 3.9, -4.6, 46]); farSets(); hallPost(); cast.forEach(k => ground(k)); renderer.render(scene, camera); return 'ok'; };
