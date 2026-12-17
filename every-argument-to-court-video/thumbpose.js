
// ---------- thumbnail pose (scene_thumb.js only) ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; oreset();
  md('court'); judgeAt('flat', 0.9); gallery(0, [], { f: 'shock' });
  A(milo, CX - 2.2, -8.6, PI + 0.5, 0); face(milo, 'shock'); A(mochi, CX + 2.2, -8.6, PI - 0.5, 0); face(mochi, 'shock'); pointP(milo, -1.45); pointP(mochi, -1.45); milo.aR.sh.rotation.y = 0.5; mochi.aR.sh.rotation.y = -0.5;
  put(SLICE, CX, 2.81, -11.3, 0.4);
  cam([600, 6.6, -1.5, 600, 5.6, -16, 50]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
