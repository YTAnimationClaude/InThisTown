
// ---------- thumbnail pose (scene_thumb.js only): Miss Dot lifts the sign and the street stands still ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); face(c, 'smile'); }); oreset(); capEl.style.display = 'none'; md('day'); shadowHalf = 40;
  guard(1, 'happy', { turn: 0.45 }); setCar(0, 72, BUSZ); BALL.visible = true; BALL.position.set(DX - 2.6, 5.4, DZ + 3.6); BALL.rotation.set(0.6, 0.3, 0);
  setLeaves(DX - 2, DZ + 2, 7.3); A(mochi, CW - 2.4, 6.2, -0.5, 0.45); face(mochi, 'shock'); mochi.neck.rotation.x = -0.3;
  cam([DX - 11.2, 2.2, DZ + 9.8, DX - 1.0, 7.6, DZ - 0.4, 52]); cast.forEach(c => { if (!c.floating) ground(c); }); holdSign(dot, 1, { left: true, turn: 0.45 }); renderer.render(scene, camera); return 'ok'; };
