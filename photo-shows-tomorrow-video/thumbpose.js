
// ---------- thumbnail pose (scene_thumb.js only): the whole class turned round in their seats, staring at the empty desk at the back ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; propsReset(); props2Reset(); smartReset(); rollReset();
  cls(); day(0); deskPencil(NPEN, 'nell'); DSTOOL.rotation.y = PI;
  for (const k of ['mochi', 'dash', 'zara', 'milo']) { const [x, z] = SEATS[k], c = sitOn(KID[k](), x, z, PI, SEATY); face(c, 'flat'); c.neck.rotation.y = 0; }
  cam([620.2, 5.6, -20.1, 620.0, 2.6, -5.0, 62]); farSets(); smartPost(); renderer.render(scene, camera); return 'ok'; };
