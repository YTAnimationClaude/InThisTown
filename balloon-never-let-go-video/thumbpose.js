
// ---------- thumbnail pose (scene_thumb.js only): Mochi reaching up as Sunny floats just out of reach ----------
window.thumb = () => { animate(LN[11].start + 0.2); cast = []; ALL.forEach(c => { c.root.visible = false; }); oreset(); capEl.style.display = 'none'; SCOPE.style.display = 'none';
  md('fair'); greyNorth(); _T = 3.2; pellBooth(0, 'shock'); lookUp(walker, 0.5);
  A(mochi, CHEER[0], CHEER[1], CHEER[2], FY); face(mochi, 'shock'); armsUpP(mochi, 1); mochi.aL.sh.rotation.set(-2.95, 0, -0.05); lookUp(mochi, 0.35);
  const f = fist(mochi, 'aL'); freeB(BAL.sunny, V(f.x + 0.35, f.y + 0.75 + 3.4, f.z - 0.2), 0.4, 0); BAL.sunny.g.rotation.set(0, 0.2, 0.06);
  miloNear(0, 'shock'); lookUp(milo, 0.45);
  const h = headP(mochi); cam([h.x + 0.6, h.y - 0.6, h.z + 12.0, h.x - 0.3, h.y + 3.9, h.z - 0.5, 54]); farCull(); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
