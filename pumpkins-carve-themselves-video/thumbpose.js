// ---------- thumbnail pose (scene_thumb.js only): the glowing pumpkin turned to the street, the kids behind it at the window ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); }); PUMPKINS.forEach(p => { if (!p.g.userData.town) p.g.visible = false; }); capEl.style.display = 'none';
  room('nightin'); POUFS.forEach(p => p.visible = false); BAGS.visible = false; pw('theo'); PW.g.rotation.y = PI; PLIGHT.position.set(WXC, 5.4, -7.0); PLIGHT.intensity = 16; lampLight.intensity = 60;
  A(milo, WXC + 2.55, -6.9, PI + 0.15, 0); face(milo, 'shock'); A(zara, WXC - 2.55, -6.9, PI - 0.15, 0); face(zara, 'shock'); zara.aR.sh.rotation.set(-1.1, 0, 0.1); zara.aR.el.rotation.set(-0.5, 0, 0);
  cast.forEach(c => ground(c)); farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  cam([WXC + 0.1, 5.6, -19.6, WXC, 4.2, -8, 48]); farCull(); renderer.render(scene, camera); return 'ok'; };
