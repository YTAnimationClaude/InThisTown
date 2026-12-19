
// ---------- thumbnail pose (scene_thumb.js only): the grey thing crouched over Dash's marbles in the road, looking up at us; Milo frozen behind ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; propsOff();
  nite(); TA(-100.6, -0.8, PI / 2 - 0.3); thCrouch(1, 0, 0.6, 1); THING.neck.rotation.y = 0.0;
  spillDraw(MARBLES, 9, 0, new THREE.Vector3(), MK.x, MK.z, 1.9, 1.4, ROAD, { round: true });
  A(milo, -91.6, -3.4, PI / 2 + 0.5, ROAD); face(milo, 'shock'); milo.neck.rotation.y = -0.5; milo.aR.sh.rotation.set(0.3, 0, 0.25); milo.aL.sh.rotation.set(-0.2, 0, -0.3);
  cam([-84.0, 3.2, 4.6, -99.0, 5.2, -0.6, 46]);
  cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
