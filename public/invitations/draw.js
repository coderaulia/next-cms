// Helpers for the drawings of a wedding invitation design; the design's own script and inv.js come after this one.
const inviteStart = new Date(JSON.parse(document.querySelector('#inv').textContent).starts);
const daysLeft = Math.max(0, Math.floor((inviteStart - Date.now()) / 864e5));
const stillPage = matchMedia('(prefers-reduced-motion:reduce)').matches;
// A canvas ready to draw on, sharp on phone screens: [context, width, height].
function fit(c) {
  const w = c.offsetWidth, h = c.offsetHeight, k = Math.min(2, devicePixelRatio || 1), x = c.getContext('2d');
  c.width = w * k; c.height = h * k; x.scale(k, k);
  return [x, w, h];
}
// Draws a canvas inside the invitation, and again when its size changes (fonts arrive, the phone turns).
function drawOn(selector, draw) {
  document.querySelectorAll(selector).forEach((c) => {
    let was = '';
    new ResizeObserver(() => {
      const now = `${c.offsetWidth}x${c.offsetHeight}`;
      if (!c.offsetWidth || now === was) return;
      was = now; draw(c, ...fit(c));
    }).observe(c);
  });
}
// Runs `draw(0..1)` once, the first time the canvas is on screen.
function whenSeen(c, ms, draw) {
  if (stillPage || document.body.classList.contains('open') && c.dataset.seen) return draw(1);
  draw(0);
  new IntersectionObserver((list, seen) => {
    if (!list[0].isIntersecting) return;
    seen.disconnect(); c.dataset.seen = '1';
    const start = performance.now();
    (function step(t) { const a = Math.min(1, Math.max(0, (t - start) / ms)); draw(a); if (a < 1) requestAnimationFrame(step); })(start);
  }, { threshold: 0.3 }).observe(c);
}
const openInvitation = () => document.querySelector('[data-open]').click();
