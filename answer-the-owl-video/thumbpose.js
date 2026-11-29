
// ---------- thumbnail pose (scene_thumb.js only): the owl glaring through our window, Milo bolt upright in bed ----------
window.thumb = () => { animate(LN[16].start + 0.3); cast = []; ALL.forEach(c => { c.root.visible = false; }); oreset(); capEl.style.display = 'none';
  night(); _T = 1.0; sitsUp(milo, 'milo', 'shock'); milo.neck.rotation.set(-0.05, 0.3, 0); milo.aR.sh.rotation.set(-0.45, 0, 0.15); milo.aL.sh.rotation.set(-0.45, 0, -0.15); milo.aR.el.rotation.x = milo.aL.el.rotation.x = -0.5;
  owlB({ stern: 1, lid: 0, eyes: 1.1, crane: 0.15, lean: 0.06, still: true });
  cam([810.5, 5.1, 397.5, 804.8, 6.3, 389.3, 46]); farCull(); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
