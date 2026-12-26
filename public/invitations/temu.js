// The "Temu" design: two circles. On the cover the guest brings them together.
(() => {
  const gate = document.querySelector('.gate'), circles = [...gate.querySelectorAll('.c')], lens = gate.querySelector('.lens');
  const at = [{ x: -78, y: -150 }, { x: 78, y: 118 }], goal = [{ x: 0, y: -78 }, { x: 0, y: 78 }];
  let met = 0, held = -1, from, scale = 1;
  const place = (t) => circles.forEach((c, i) => { c.style.transform = `translate(${at[i].x}px,${at[i].y + (held < 0 && !met && !stillPage ? Math.sin(t / 1500 + i * 2.4) * 5 : 0)}px) scale(${scale})`; });
  function frame(t) {
    if (document.body.classList.contains('open')) return;
    if (!met && document.body.classList.contains('opening')) { met = t; held = -1; }
    if (met) {
      const past = (t - met) / 1000;
      at.forEach((p, i) => { p.x += (goal[i].x - p.x) * 0.09; p.y += (goal[i].y - p.y) * 0.09; });
      if (past > 1.5) { scale = 1 + (past - 1.5) ** 3 * 5; circles.forEach((c) => { c.firstChild.style.opacity = 0; }); lens.style.opacity = Math.max(0, 1 - (past - 1.5) * 3); }
    }
    place(t); requestAnimationFrame(frame);
  }
  if (!document.body.classList.contains('open')) {
    requestAnimationFrame(frame);
    circles.forEach((c, i) => {
      c.onpointerdown = (e) => { if (met) return; held = i; from = { x: e.clientX - at[i].x, y: e.clientY - at[i].y }; c.setPointerCapture(e.pointerId); };
      c.onpointermove = (e) => {
        if (held !== i || met) return;
        at[i] = { x: e.clientX - from.x, y: e.clientY - from.y };
        if (Math.hypot(at[0].x - at[1].x, at[0].y - at[1].y) < 165) { held = -1; openInvitation(); }
      };
      c.onpointerup = c.onpointercancel = () => { held = -1; };
    });
  }
  /* the distance between two circles, in diameters: the story brings them closer, and so does every day */
  drawOn('[data-gap]', (c, x, w, h) => {
    const r = Math.min(78, h / 2 - 2), far = 2.3, to = c.dataset.gap === 'now' ? 0.2 + Math.min(1, daysLeft / 365) * 1.3 : +c.dataset.gap;
    const dot = (color, X) => { x.fillStyle = color; x.beginPath(); x.arc(X, h / 2, r, 0, 7); x.fill(); };
    whenSeen(c, 1500, (a) => {
      const gap = (far + (to - far) * (1 - (1 - a) ** 3)) * r;
      x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'multiply'; dot('#fbc3c7', w / 2 - gap); dot('#b7dbf6', w / 2 + gap); x.globalCompositeOperation = 'source-over';
    });
  });
})();
