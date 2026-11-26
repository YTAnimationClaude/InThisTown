
// ---------- thumbnail pose (scene_thumb.js only): the step at midnight, one place empty, two prints on the mat ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none';
  midnight(); steps('missing'); prints(1); cam([MX - 0.4, 5.4, -12.4, MX - 0.4, 2.9, -18.6, 56]); renderer.render(scene, camera); return 'ok'; };
