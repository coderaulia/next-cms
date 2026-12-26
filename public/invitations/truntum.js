// The "Truntum" design: one batik star, drawn again and again. Every star starts as a dot and opens.
(() => {
  const $ = (s) => document.querySelector(s), ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
  const cream = '#ece7da', gold = '#d8bf8a';
  function star(x, cx, cy, R, k, color = cream, core = gold, turn = 0) {
    x.save(); x.translate(cx, cy); x.rotate(turn);
    x.fillStyle = core; x.beginPath(); x.arc(0, 0, R * (0.075 + 0.035 * k), 0, 7); x.fill();
    if (k > 0.02) {
      const e = ease(k), s = R * 0.17;
      x.strokeStyle = x.fillStyle = color; x.lineWidth = Math.max(0.7, R * 0.022);
      const strong = x.globalAlpha;
      for (let i = 0; i < 8; i++) {
        x.save(); x.rotate(i * Math.PI / 4);
        const L = R * (i % 2 ? 0.72 : 1) * e, w = R * (i % 2 ? 0.1 : 0.145) * e;
        x.globalAlpha = strong * Math.min(1, k * 1.6);
        x.beginPath(); x.moveTo(0, -s); x.bezierCurveTo(w * 1.5, -s - L * 0.3, w * 1.1, -L * 0.78, 0, -L); x.bezierCurveTo(-w * 1.1, -L * 0.78, -w * 1.5, -s - L * 0.3, 0, -s);
        if (i % 2) x.stroke(); else x.fill();
        if (k > 0.6) { x.globalAlpha = strong * (k - 0.6) * 2.5; x.rotate(Math.PI / 8); for (const [q, z] of [[0.44, 0.026], [0.58, 0.02]]) { x.beginPath(); x.arc(0, -R * q, R * z + 0.25, 0, 7); x.fill(); } }
        x.restore();
      }
    }
    x.restore();
  }
  function grid(w, h, g) { const out = []; let r = 0; for (let y = g * 0.4; y < h + g; y += g * 0.72, r++) for (let X = (r % 2 ? g / 2 : 0) - g * 0.1; X < w + g; X += g) out.push([X, y]); return out; }
  // Below 1 inside the oval that is kept free for the names.
  const oval = (w, h, x, y, rx, ry) => ((x - w / 2) / rx) ** 2 + ((y - h / 2) / ry) ** 2;

  /* the cover: stars open under the finger; the button lets them open over the whole cloth */
  const cover = $('.gate canvas');
  let x, W, H, stars, started = 0, finger = null;
  function lay() { [x, W, H] = fit(cover); stars = grid(W, H, 58).map(([X, y]) => ({ x: X, y, k: 0, far: Math.hypot(X - W / 2, y - H / 2), free: oval(W, H, X, y, 150, 168) })); }
  function loop(t) {
    if (document.body.classList.contains('open')) return;
    if (!started && document.body.classList.contains('opening')) started = t;
    const past = started ? (t - started) / 1000 : 0;
    x.clearRect(0, 0, W, H);
    for (const s of stars) {
      const middle = s.free < 0.42;
      const want = started ? ease((past * 430 - s.far) / 170) * Math.min(1, Math.max(0, (s.free - 1) * 2.2)) : finger && !middle ? ease(1 - Math.hypot(s.x - finger.x, s.y - finger.y) / 120) : 0;
      s.k += (want - s.k) * (want > s.k ? 0.16 : 0.025);
      x.globalAlpha = (started && s.free < 1.02 ? Math.max(0, 1 - past * 2) : 1) * (middle && !started ? 0 : 1) * (!started && s.y > H - 190 ? 0.25 : 1);
      star(x, s.x, s.y, 23, s.k);
    }
    const big = started ? Math.max(0, 1 - past * 1.5) : 1;
    x.globalAlpha = big;
    if (big) star(x, W / 2, H / 2 - 28, 92 * (1 + (1 - big) * 0.5), 1, cream, gold, stillPage ? 0 : t / 26000);
    x.globalAlpha = 1;
    requestAnimationFrame(loop);
  }
  if (!document.body.classList.contains('open')) {
    lay(); requestAnimationFrame(loop);
    addEventListener('resize', () => { if (cover.offsetWidth && cover.offsetWidth !== W) lay(); });
    cover.onpointermove = cover.onpointerdown = (e) => { finger = { x: e.offsetX, y: e.offsetY }; };
    cover.onpointerleave = () => { finger = null; };
    cover.onclick = (e) => { if (Math.hypot(e.offsetX - W / 2, e.offsetY - H / 2 + 28) < 100) openInvitation(); };
  }

  /* inside */
  drawOn('[data-draw=cloth]', (c, x, w, h) => { for (const [X, y] of grid(w, h, 58)) { const o = oval(w, h, X, y, 150, 168); if (o >= 1.02) star(x, X, y, 23, Math.min(1, (o - 1) * 2.2) * (1 - ease((y - h * 0.8) / (h * 0.2)))); } });
  drawOn('[data-draw=end]', (c, x, w, h) => { for (const [X, y] of grid(w, h, 58)) { const o = oval(w, h, X, y, 160, 110); if (o >= 1.02) star(x, X, y, 23, Math.min(1, (o - 1) * 2.2) * ease((y + 20) / (h * 0.3)) * (1 - ease((y - h * 0.75) / (h * 0.25)))); } });
  drawOn('[data-star]', (c, x, w) => star(x, w / 2, w / 2, w * 0.47, +c.dataset.star));
  drawOn('[data-draw=year]', (c, x, w, h) => {
    // The last 365 days: one star for each, open when the day has passed.
    const across = 17, g = w / across, done = 365 - Math.min(365, daysLeft);
    whenSeen(c, 2400, (a) => {
      x.clearRect(0, 0, w, h);
      for (let i = 0; i < 365; i++) { const r = Math.floor(i / across); star(x, (i % across + (r % 2 ? 0.75 : 0.25)) * g, 14 + r * 20.5, 10.5, i < done ? ease((a * done * 1.15 - i) / 20) : 0); }
    });
  });
})();
