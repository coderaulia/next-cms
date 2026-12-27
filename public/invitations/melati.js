// The "Melati" design: strings of jasmine, drawn from six small pictures. The curtain on the cover moves with the finger.
(() => {
  const $ = (s) => document.querySelector(s), pictures = {}, shadows = {};
  const random = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const loaded = Promise.all(['b1', 'b2', 'b3', 'f1', 'f2', 'k'].map((name) => new Promise((done) => {
    const i = new Image();
    i.onload = () => {
      // Kept small: the curtain draws a few hundred of them in every frame.
      const k = name[0] === 'f' ? 0.6 : 0.5, p = document.createElement('canvas'), s = document.createElement('canvas'), pad = 20;
      p.width = i.width * k; p.height = i.height * k; p.getContext('2d').drawImage(i, 0, 0, p.width, p.height);
      s.width = p.width + pad * 2; s.height = p.height + pad * 2;
      const x = s.getContext('2d'); x.shadowColor = '#000'; x.shadowBlur = 14; x.shadowOffsetX = 2000; x.drawImage(p, pad - 2000, pad);
      pictures[name] = p; shadows[name] = s; done();
    };
    i.src = `/invitations/melati/${name}.webp`;
  })));
  // One flower: [picture, x, y, turn, width]. All shadows come first, so that no bud darkens its neighbour.
  function put(x, [name, px, py, turn, w], shade) {
    const p = pictures[name], h = w * p.height / p.width;
    x.save();
    if (shade) { const pad = 20 * w / p.width; x.globalAlpha = shade; x.translate(px + Math.min(5, w * 0.28), py + Math.min(9, w * 0.5)); x.rotate(turn); x.drawImage(shadows[name], -w / 2 - pad, -h / 2 - pad, w + 2 * pad, h + 2 * pad); }
    else { x.translate(px, py); x.rotate(turn); x.drawImage(p, -w / 2, -h / 2, w, h); }
    x.restore();
  }
  const paint = (x, list, shade = 0.2) => { for (const f of list) put(x, f, shade); for (const f of list) put(x, f); };
  // Buds along a line of points, laid left and right in turn.
  function buds(points, seed = 3, w = 12, gap = 10.5) {
    const r = random(seed), out = []; let need = 0, n = 0;
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1], [bx, by] = points[i], long = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
      let d = need;
      while (d < long) {
        const t = d / long, side = n % 2 ? 1 : -1;
        out.push([`b${1 + Math.floor(r() * 3)}`, ax + (bx - ax) * t - Math.sin(a) * side * w * 0.27, ay + (by - ay) * t + Math.cos(a) * side * w * 0.27, a + Math.PI / 2 + side * (-0.6 + (r() - 0.5) * 0.2), w * (0.94 + r() * 0.12)]);
        n++; d += gap;
      }
      need = d - long;
    }
    return out;
  }
  const curve = (f, n = 120) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  /* the cover */
  const cover = $('.gate canvas');
  let x, W, H, ropes = [], aside = 0, finger = null, dragged = 0, running = false;
  function hang() {
    [x, W, H] = fit(cover); ropes = [];
    // The strings end above the names, however long those are.
    const names = $('.mid h1').getBoundingClientRect(), n = Math.round(W / 33), { left, top } = cover.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, free = u * W > names.left - left - 16 && u * W < names.right - left + 16 ? names.top - top - 46 : H;
      const long = Math.min(free, H * (0.13 + 0.6 * (Math.abs(u - 0.5) * 2) ** 1.9) + ((i * 37) % 5) * 6), m = Math.max(4, Math.round(long / 22));
      ropes.push({ at: u * W, seed: i * 7 + 3, side: u < 0.5 ? -1 : 1, p: Array.from({ length: m + 1 }, (_, j) => ({ x: u * W, y: -14 + j * 22, ox: u * W, oy: -14 + j * 22 })) });
    }
  }
  function sway(t) {
    for (const r of ropes) {
      r.p.forEach((q, j) => {
        if (!j) return;
        const vx = (q.x - q.ox) * 0.985, vy = (q.y - q.oy) * 0.985;
        q.ox = q.x; q.oy = q.y; q.x += vx + Math.sin(t / 1400 + r.at * 0.012 + j * 0.14) * 0.0033 * j; q.y += vy + 0.32;
        if (finger) { const dx = q.x - finger.x, dy = q.y - finger.y, d = Math.hypot(dx, dy); if (d < 58) { const f = (58 - d) / 58 / (d || 1); q.x += dx * f * 9; q.y += dy * f * 2; } }
      });
      for (let k = 0; k < 9; k++) {
        r.p[0].x = r.at + r.side * aside * W * 0.75; r.p[0].y = -14;
        for (let j = 1; j < r.p.length; j++) {
          const a = r.p[j - 1], b = r.p[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - 22) / d;
          if (j === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e / 2; a.y += dy * e / 2; b.x -= dx * e / 2; b.y -= dy * e / 2; }
        }
      }
    }
  }
  function show() {
    x.clearRect(0, 0, W, H);
    paint(x, ropes.flatMap((r) => {
      const e = r.p.at(-1), f = r.p.at(-2), a = Math.atan2(e.y - f.y, e.x - f.x) - Math.PI / 2;
      return [...buds(r.p.map((q) => [q.x, q.y]), r.seed), ['k', e.x - Math.sin(a) * 22, e.y + Math.cos(a) * 22, a, 15], [r.seed % 2 ? 'f1' : 'f2', e.x, e.y, a + r.seed, 25]];
    }), 0.17);
  }
  let last = 0;
  function loop(t) {
    if (document.body.classList.contains('open')) { running = false; return; }
    // Sixty steps a second, also on screens that draw faster.
    if (t - last > 14) {
      last = t;
      if (document.body.classList.contains('opening')) aside = Math.min(1, aside + 0.004 + aside * 0.05);
      sway(t); show();
    }
    if (!stillPage || aside) requestAnimationFrame(loop);
  }
  if (!document.body.classList.contains('open')) {
    Promise.all([loaded, Promise.race([document.fonts.ready, new Promise((late) => setTimeout(late, 1500))])]).then(() => { hang(); for (let i = 0; i < 90; i++) sway(i * 16); show(); running = true; requestAnimationFrame(loop); });
    addEventListener('resize', () => { if (running && cover.offsetWidth !== W) hang(); });
    const at = (e) => ({ x: e.offsetX, y: e.offsetY });
    cover.onpointerdown = (e) => { finger = at(e); cover.setPointerCapture(e.pointerId); };
    cover.onpointermove = (e) => {
      const now = at(e);
      if (finger && e.buttons) dragged += Math.hypot(now.x - finger.x, now.y - finger.y);
      finger = now;
      if (dragged > 420) { dragged = -1e9; openInvitation(); }
    };
    cover.onpointerup = cover.onpointerleave = () => { finger = null; };
  }

  /* inside */
  const swag = (w, y, deep, seed) => buds(curve((t) => [-20 + t * (w + 40), y + Math.sin(t * Math.PI) * deep + (t - 0.5) * 30]), seed, 13.5, 11);
  loaded.then(() => {
    drawOn('[data-draw=ring]', (c, x, w) => {
      const cx = w / 2, cy = 302, R = Math.min(156, w * 0.4), foot = cy + R;
      const tail = (dx, long, seed) => { const p = curve((t) => [cx + dx + Math.sin(t * 2) * dx * 0.1, foot + t * long], 20), e = p.at(-1); return [...buds(p, seed), ['k', e[0], e[1] + 20, 0, 15], ['f2', e[0], e[1], seed, 24]]; };
      paint(x, [...tail(-22, 70, 9), ...tail(20, 104, 4), ...buds(curve((t) => [cx + Math.cos(t * 6.2832 - 1.2) * R, cy + Math.sin(t * 6.2832 - 1.2) * R], 200), 5, 13.5, 11)]);
      paint(x, [['f2', cx - 46, foot - 6, 0.5, 54], ['f1', cx + 44, foot - 8, 2.1, 50], ['f1', cx - 2, foot + 4, 0, 74]], 0.26);
    });
    drawOn('[data-draw=swag]', (c, x, w) => {
      paint(x, [...swag(w, 24, 62, 3), ...swag(w, 20, 104, 8)], 0.34);
      paint(x, [['f1', w * 0.5, 118, 0.4, 62], ['f2', w * 0.5 + 38, 102, 1.4, 44]], 0.4);
    });
    drawOn('[data-draw=way]', (c, x, w, h) => {
      const at = (y) => 42 + Math.sin(y / 90) * 7;
      // A small flower on the string marks each moment.
      paint(x, buds(curve((t) => [at(t * h), t * h], 300), 6));
      paint(x, [...document.querySelectorAll('.way li')].map((li, i) => { const y = li.offsetTop + li.offsetParent.offsetTop * (li.offsetParent !== c.offsetParent) + 15; return [i % 2 ? 'f2' : 'f1', at(y), y, i * 1.3, 30]; }), 0.26);
    });
    drawOn('[data-draw=hem]', (c, x, w) => {
      const n = 4, back = [], front = [];
      for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) back.push(...buds(curve((t) => [(i + t) * w / n, 8 + Math.sin(t * Math.PI) * (r ? 62 : 104)], 60), i + r * 9 + 2, 12.5));
      for (let i = 0; i <= n; i++) { const X = i * w / n; front.push(...buds(curve((t) => [X, 14 + t * 96], 12), i + 20), ['k', X, 130, 0, 15], ['f1', X, 112, i, 26], ['f2', X, 12, i * 2, 46]); }
      paint(x, back, 0.5); paint(x, front, 0.5);
    });
  });
})();
