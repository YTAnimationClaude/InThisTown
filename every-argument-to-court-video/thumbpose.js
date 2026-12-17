
// ---------- thumbnail pose (scene_thumb.js only) ----------
window.thumb = () => { animate(0); farHidden.forEach(o => { o.visible = true; }); farHidden = []; cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; oreset();
  md('court'); NAMECARDS.visible = true; judgeAt('shock', 0.95); gallery(0, [], { f: 'shock' });
  A(milo, CX - 3.3, -9.2, 0.9, 0); face(milo, 'talk'); A(mochi, CX + 3.3, -9.2, -0.9, 0); face(mochi, 'shock'); pointP(milo, -1.85); mochi.aL.sh.rotation.set(-1.85, 0, -0.1); mochi.aL.el.rotation.set(-0.05, 0, 0);
  put(SLICE, CX, 2.81, -11.5, 0.9);
  cam([600, 8.2, 3.0, 600, 4.9, -13, 46]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
