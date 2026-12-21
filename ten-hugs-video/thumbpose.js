
// ---------- thumbnail pose (scene_thumb.js only) ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none';
  md('day'); shadowHalf = 40; A(milo, -24, 4, 0.1, ROAD); face(milo, 'sad'); milo.aL.sh.rotation.set(-1.0, 0, -0.5); milo.aL.el.rotation.set(-0.35, 0, 0); marks(milo, 1); milo.neck.rotation.x = 0.1;
  A(mochi, -20.4, 2.4, -0.3, ROAD); face(mochi, 'sad');
  cam([-25.2, 9.0, 16.5, -24.2, 3.6, 4.4, 50]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
