// ---------- thumbnail pose (scene_thumb.js only): Tuesday in the square, grown-ups in mid-hop in front of the town hall steps (nothing from the ending) ----------
window.thumb = () => { animate(WT(13, 'Nobody') + 0.1); capEl.style.display = 'none'; ALL.forEach(c => { c.root.visible = false; }); cast = []; md('day'); shadowHalf = 40;
  A(mayor, 0.2, 30.5, PI + 0.1, SQY); hopPose(mayor, 0.5, 1.9); face(mayor, 'puff');
  A(mom, -4.2, 34.0, PI - 0.25, SQY); hopPose(mom, 0.42, 1.3); momMug(); face(mom, 'happy');
  A(mail, 4.4, 34.6, PI + 0.3, SQY); hopPose(mail, 0.6, 1.4); face(mail, 'happy');
  A(t1, -1.2, 38.6, PI - 0.1, SQY); hopPose(t1, 0.35, 1.1); face(t1, 'grump');
  A(milo, 5.4, 24.6, PI - 0.5, SQY); face(milo, 'shock'); milo.neck.rotation.x = -0.2; milo.neck.rotation.y = -0.4;
  cam([0.6, 1.0, 16.5, 0.2, 7.6, 36, 56]); sunFrom(-12, 45, -40); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
