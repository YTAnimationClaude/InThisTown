// ---------- thumbnail pose (scene_thumb.js only): Milo peeking through the crack of the plain door, lit by the warm light behind it ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; farHidden.forEach(o => { o.visible = true; }); farHidden = []; hreset();
  hm('halldark'); crack(1); keyTurn(1); peek('shock'); milo.root.position.z += 0.3; milo.neck.rotation.set(-0.05, 0.3, 0);
  const h = headP(milo); cam([h.x - 8.0, h.y + 0.5, h.z + 1.7, h.x, h.y + 1.0, h.z + 0.2, 40]); indoorSun();
  cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
