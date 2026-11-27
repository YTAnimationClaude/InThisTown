// ---------- thumbnail pose (scene_thumb.js only): Milo on the sidewalk, every crow on the fence staring at him, the biggest one up close ----------
window.thumb = () => { animate(0.01); cast = []; POST = []; ALL.forEach(c => { c.root.visible = false; }); crowReset(); capEl.style.display = 'none';
  md('day'); hatsReset(); noHat(pell);
  const mx = -29.4, mz = -7.6; A(milo, mx, mz, 0.5, WALK); face(milo, 'shock'); milo.aR.sh.rotation.set(TIP1[0], 0, TIP1[1]); milo.aR.el.rotation.set(TIP1[2], 0, 0); milo.neck.rotation.y = 0.25;
  fenceCrows(3, -40, -26.6, { watch: [mx, mz], step: 2 });
  poseCrow(BIG, -25.0, 3.6, -5.6, -0.7, { t: 0, look: lookAt2(-25.0, -5.6, -0.7, mx, mz) * 0.7, tilt: 0.2, still: true });
  { const p = new THREE.Group(); scene.add(p); cyl(0.3, 3.6, M('#6b4423'), -25.0, 1.8, -5.6, p, 10); }
  cam([-22.0, 6.0, 4.2, -28.4, 4.2, -9.4, 46]); sunFrom(-6, 40, 30);
  cast.forEach(c => { if (!c.floating) ground(c); }); POST.forEach(fn => fn()); renderer.render(scene, camera); return 'ok'; };
