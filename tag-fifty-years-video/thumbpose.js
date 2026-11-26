
// ---------- thumbnail pose (scene_thumb.js only): Mister Pell walks up the sidewalk with his hand out, everyone else runs ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; treset(); md('day'); shadowHalf = 30;
  const x = -50; A(pell, x, SW, PI / 2 + 0.25, SWY); walkP(pell, 0.35, 3.6, 0.26); groc(pell); handOut(pell, 1); face(pell, 'flat');
  runs(zara, x + 7.0, -3.2, PI / 2 + 0.6, ROAD, 0.3, 'shock'); zara.neck.rotation.y = -0.6; runs(dash, x + 9.5, 1.4, PI / 2 + 0.75, ROAD, 0.9, 'shock'); dash.neck.rotation.y = -0.7;
  cam([x + 21, 3.6, SW + 9.0, x + 2.6, 4.6, SW + 3.2, 40]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
