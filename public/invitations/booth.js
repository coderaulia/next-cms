// The photobooth inside a wedding invitation (src/features/invitations/booth.ts writes the markup).
(() => {
  const root = document.querySelector('.pb');
  if (!root) return;
  const data = JSON.parse(root.dataset.booth), w = data.words;
  const key = JSON.parse(document.querySelector('#inv').textContent).key;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  const button = (text, act, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = act; return b; };
  const n = (text, value) => text.replace('{n}', value);
  const canvasOf = (width, height) => Object.assign(document.createElement('canvas'), { width, height });
  const say = (text = '') => { $('.pb-msg').textContent = text; };

  let mode = 'strip', frame = 'light', bw = false, shots = [null, null, null], picked = -1, own = null;
  let file = null, sent = false, busy = false, drawing = 0;
  let { left, mine, photos } = data;
  const count = () => (mode === 'strip' ? 3 : 1);
  const full = () => (mode === 'own' ? !!own : shots.slice(0, count()).every(Boolean));

  const out = $('.pb-out');
  function show(view, focus = true) {
    $$('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== view; });
    say();
    room();
    if (!focus) return;
    const panel = $(`[data-view=${view}]`), target = panel.querySelector('.pb-title') || panel.querySelector('button');
    target?.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- the camera ---------- */
  const cam = $('.pb-cam'), video = $('video'), num = $('.pb-num'), hint = $('.pb-hint');
  let stream = null, facing = 'user', run = 0, asked = 0, slot = -1;
  function stop() {
    run++; asked++;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null; video.srcObject = null; num.textContent = '';
  }
  async function start() {
    stop();
    const opened = asked;
    try {
      const got = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
      // Closed again while the browser was still asking.
      if (opened !== asked) return got.getTracks().forEach((t) => t.stop());
      stream = got; video.srcObject = got;
      await video.play().catch(() => {});
      // A laptop camera says nothing about its side: it faces the person.
      cam.classList.toggle('front', (got.getVideoTracks()[0].getSettings().facingMode || facing) === 'user');
      $('[data-act=shoot]').disabled = false;
      const all = await navigator.mediaDevices.enumerateDevices().catch(() => []);
      $('[data-act=turn]').hidden = all.filter((d) => d.kind === 'videoinput').length < 2;
    } catch {
      if (opened !== asked) return;
      stop();
      show(slot < 0 ? 'source' : 'result');
      say(w.noCamera);
    }
  }
  function openCamera(one = -1) {
    slot = one; facing = 'user';
    cam.classList.toggle('square', mode === 'polaroid');
    hint.textContent = w.ready;
    $('[data-act=shoot]').disabled = true;
    show('camera');
    start();
  }
  /** What the guest saw: the middle of the video in the shape of the frame, mirrored when it was. */
  function grab() {
    const ratio = mode === 'strip' ? 4 / 3 : 1, vw = video.videoWidth, vh = video.videoHeight;
    const sw = Math.min(vw, vh * ratio), sh = sw / ratio, width = Math.min(1200, Math.round(sw));
    const c = canvasOf(width, Math.round(width / ratio)), x = c.getContext('2d');
    if (cam.classList.contains('front')) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    return c;
  }
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  async function shoot() {
    if (!stream || !video.videoWidth) return;
    const my = ++run, buttons = [$('[data-act=shoot]'), $('[data-act=turn]')];
    buttons.forEach((b) => { b.disabled = true; });
    const wanted = slot >= 0 ? [slot] : [...Array(count()).keys()], taken = [];
    for (const i of wanted) {
      hint.textContent = mode === 'strip' ? n(w.smile, i + 1) : '';
      for (let s = 3; s > 0; s--) { num.textContent = s; await wait(900); if (my !== run) return buttons.forEach((b) => { b.disabled = false; }); }
      num.textContent = '';
      taken.push([i, grab()]);
      const flash = $('.pb-flash'); flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
      hint.textContent = w.shot;
      await wait(800);
      if (my !== run) return buttons.forEach((b) => { b.disabled = false; });
    }
    buttons.forEach((b) => { b.disabled = false; });
    for (const [i, c] of taken) shots[i] = c;
    stop();
    result();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && stream) { stop(); show(slot < 0 ? 'source' : 'result', false); } });
  addEventListener('pagehide', stop);
  new IntersectionObserver(([x]) => { if (!x.isIntersecting && stream) { stop(); show(slot < 0 ? 'source' : 'result', false); } }).observe(root);

  /* ---------- pictures from the phone ---------- */
  async function read(f, side = 1600) {
    const url = URL.createObjectURL(f);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const c = canvasOf(Math.max(1, Math.round(img.naturalWidth * k)), Math.max(1, Math.round(img.naturalHeight * k))), x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.imageSmoothingQuality = 'high';
      x.drawImage(img, 0, 0, c.width, c.height);
      return c;
    } finally { URL.revokeObjectURL(url); }
  }
  async function chosen(input) {
    const files = [...input.files];
    input.value = '';
    if (!files.length) return;
    say();
    try {
      if (input.dataset.file === 'earlier') { own = await read(files[0], 1800); mode = 'own'; return result(); }
      const one = input.dataset.file === 'one' && picked >= 0;
      const free = one ? [picked] : [...Array(count()).keys()].filter((i) => !shots[i]);
      // All places taken: the new pictures replace them from the first.
      const places = free.length ? free : [...Array(count()).keys()];
      const pictures = await Promise.all(files.slice(0, places.length).map((f) => read(f)));
      pictures.forEach((c, i) => { shots[places[i]] = c; });
      result();
    } catch { say(w.badFile); }
  }

  /* ---------- drawing the frames ---------- */
  const css = (name, other) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || other;
  const lacy = ['renda', 'mawar', 'mutiara', 'zamrud'].includes(data.design);
  const waxes = { mawar: ['#f7efe4', '#cdbda8', '#8a745f4d', '#7a5648'], mutiara: ['#f0dcae', '#b8945a', '#7a5a2b59', '#6b4d22'], zamrud: ['#2a7a65', '#0a3329', '#03130f66', '#e6cd92'] }[data.design] ?? ['#96303f', '#5c101f', '#3f08134d', '#f3d9cf'];
  const sizes = { renda: 150, mawar: 150, mutiara: 150, zamrud: 150, melati: 100, truntum: 100, temu: 90 };
  const looks = {
    renda: { light: ['#f8f2e4', '#651a2c', '#651a2c'], dark: ['#54121f', '#fbf1df', '#d9bc93'], plain: ['#fffdf9', '#33262a', '#33262a'] },
    melati: { light: ['#f5f5ee', '#22362c', '#5d7a5f'], dark: ['#22362c', '#f1f4ea', '#a9c0a2'], plain: ['#fffefb', '#22362c', '#22362c'] },
    truntum: { dark: ['#121a31', '#e6cf9d', '#d8bf8a'], light: ['#efe9dc', '#18203a', '#9a7b3f'], plain: ['#0e1220', '#f2efe6', '#f2efe6'] },
    temu: { light: ['#fbfbfd', '#2d2440', '#2d2440'], dark: ['#2d2440', '#ffffff', '#ffe4e6'], plain: ['#ffffff', '#2d2440', '#2d2440'] },
    mawar: { light: ['#f3ebe7', '#7a4e55', '#7a4e55'], dark: ['#5c5b44', '#fff6f2', '#eabfc6'], plain: ['#fffdfb', '#3a3531', '#3a3531'] },
    mutiara: { light: ['#f4ecde', '#4b3b29', '#a8864c'], dark: ['#dccbb0', '#43351f', '#7a5a2b'], plain: ['#fffefb', '#3d3429', '#3d3429'] },
    zamrud: { dark: ['#0c3329', '#f2dfb0', '#d9bd80'], light: ['#f8f2e4', '#124437', '#a9843f'], plain: ['#fffdf8', '#24332d', '#24332d'] }
  }[data.design];
  frame = Object.keys(looks)[0];

  const circle = (x, cx, cy, r) => { x.moveTo(cx + r, cy); x.arc(cx, cy, r, 0, Math.PI * 2); };
  const dot = (x, cx, cy, r, color) => { x.beginPath(); circle(x, cx, cy, r); x.fillStyle = color; x.fill(); };
  const rect = (x, color, width, a, b, c, d) => { x.strokeStyle = color; x.lineWidth = width; x.strokeRect(a, b, c, d); };

  /** Renda and Mawar: a scalloped lace hem with eyelets along one edge. `down` is 1 at the top and -1 at the bottom. */
  function lace(x, W, y, down, color, paper) {
    const step = W / 30;
    x.save(); x.translate(0, y); x.scale(1, down);
    x.fillStyle = color; x.fillRect(0, 0, W, 16);
    for (let i = 0; i < 30; i++) {
      const cx = step * (i + 0.5);
      x.beginPath(); x.arc(cx, 16, step / 2 + 0.5, 0, Math.PI); x.fill();
      dot(x, cx, 18, 5, paper);
      for (const a of [0.2, 0.5, 0.8]) dot(x, cx + Math.cos(Math.PI * a) * 10.5, 18 + Math.sin(Math.PI * a) * 10.5, 2, paper);
      dot(x, step * i, 9, 3, paper);
      dot(x, cx, 16 + step / 2 + 9, 2.2, color);
    }
    x.restore();
  }
  /** Mutiara: a row of pearls with strands hanging from it. */
  function pearls(x, W, y, down, line) {
    const wide = W / 6;
    x.save(); x.translate(0, y); x.scale(1, down);
    x.fillStyle = line; x.fillRect(0, 0, W, 4); x.fillRect(0, 30, W, 2);
    x.shadowColor = '#5b452b73'; x.shadowBlur = 5; x.shadowOffsetY = 3;
    const pearl = (cx, cy, r) => {
      const shine = x.createRadialGradient(cx - r * 0.3, cy - r * 0.35 * down, r * 0.1, cx, cy, r);
      shine.addColorStop(0, '#ffffff'); shine.addColorStop(0.45, '#f6eee2'); shine.addColorStop(1, '#b39b7c');
      dot(x, cx, cy, r, shine);
    };
    for (let cx = 8; cx < W; cx += W / Math.round(W / 16)) pearl(cx, 17, 7.6);
    for (let i = 0; i < 6; i++) for (let k = 0; k <= 13; k++) { const t = k / 13; pearl(wide * (i + t), 38 + 96 * t * (1 - t), k % 13 ? 6.2 : 8.5); }
    x.restore();
  }
  /** Zamrud: a row of fans in fine lines. */
  function fans(x, W, y, down, line) {
    const n = 10, r = W / n / 2;
    x.save(); x.translate(0, y); x.scale(1, down);
    x.strokeStyle = line; x.fillStyle = line; x.fillRect(0, 0, W, 4); x.fillRect(0, 9, W, 2);
    for (let i = 0; i < n; i++) {
      const cx = r * (2 * i + 1);
      x.lineWidth = 2.4;
      for (const k of [0.96, 0.84, 0.26]) { x.beginPath(); x.arc(cx, 11, r * k, 0, Math.PI); x.stroke(); }
      x.lineWidth = 1.6; x.beginPath();
      for (let a = 1; a < 10; a++) { const c = Math.cos((Math.PI * a) / 10), s = Math.sin((Math.PI * a) / 10); x.moveTo(cx + c * r * 0.26, 11 + s * r * 0.26); x.lineTo(cx + c * r * 0.84, 11 + s * r * 0.84); }
      x.stroke();
    }
    x.restore();
  }
  /** Renda, Mawar, Mutiara and Zamrud: the couple's initials pressed into wax. */
  function seal(x, cx, cy, r, font) {
    x.save(); x.shadowColor = '#2b060f66'; x.shadowBlur = 14; x.shadowOffsetY = 6;
    x.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2, k = r * (1 + 0.045 * Math.sin(a * 7 + 1) + 0.03 * Math.sin(a * 3));
      x.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k);
    }
    const wax = x.createRadialGradient(cx - r / 3, cy - r / 3, r / 8, cx, cy, r * 1.1);
    wax.addColorStop(0, waxes[0]); wax.addColorStop(1, waxes[1]);
    x.fillStyle = wax; x.fill(); x.restore();
    x.strokeStyle = waxes[2]; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r * 0.72, 0, Math.PI * 2); x.stroke();
    x.fillStyle = waxes[3]; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = font(r * 0.7);
    x.fillText(data.names.map((name) => [...name][0]).join('').toUpperCase(), cx, cy + r * 0.04, r * 1.2);
  }
  /** Melati: a fine sprig with leaves in pairs and small jasmine flowers, growing from (px, py). */
  function sprig(x, px, py, angle, size, leaf) {
    x.save(); x.translate(px, py); x.rotate(angle); x.scale(size / 300, size / 300);
    x.strokeStyle = leaf; x.lineWidth = 2.4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(140, -46, 300, -8); x.stroke();
    const blade = (bx, by, a, len) => {
      x.save(); x.translate(bx, by); x.rotate(a);
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.45, -len * 0.34, len, 0); x.quadraticCurveTo(len * 0.45, len * 0.34, 0, 0);
      x.globalAlpha = 0.82; x.fillStyle = leaf; x.fill(); x.globalAlpha = 1; x.restore();
    };
    [[38, -11, 66], [92, -21, 60], [150, -25, 52], [208, -23, 42], [256, -17, 32]].forEach(([bx, by, len], i) => {
      blade(bx, by, -0.78 + i * 0.05, len); blade(bx + 16, by - 1, 0.66 + i * 0.05, len * 0.86);
    });
    blade(298, -8, 0.14, 30);
    const flower = (fx, fy, r) => {
      for (let i = 0; i < 5; i++) {
        x.save(); x.translate(fx, fy); x.rotate((i / 5) * Math.PI * 2);
        x.beginPath(); x.ellipse(r * 0.62, 0, r * 0.62, r * 0.3, 0, 0, Math.PI * 2);
        x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2.2; x.strokeStyle = leaf; x.stroke(); x.restore();
      }
      dot(x, fx, fy, r * 0.2, '#d9b45a');
    };
    flower(66, -52, 17); flower(188, 14, 21); flower(236, -58, 13);
    x.restore();
  }
  /** Truntum: the small eight-rayed star of the batik. */
  function star(x, cx, cy, r, color) {
    x.save(); x.translate(cx, cy); x.fillStyle = color;
    for (let i = 0; i < 8; i++) {
      const len = i % 2 ? r * 0.62 : r;
      x.beginPath(); x.moveTo(0, -r * 0.14); x.quadraticCurveTo(len * 0.5, -r * 0.2, len, 0); x.quadraticCurveTo(len * 0.5, r * 0.2, 0, r * 0.14); x.fill();
      x.rotate(Math.PI / 4);
    }
    dot(x, 0, 0, r * 0.17, color);
    x.restore();
  }
  /** Temu: two circles, one for each of the couple, that meet in the middle. */
  function circles(x, cx, cy, r, gap, on) {
    x.save(); x.globalCompositeOperation = on;
    dot(x, cx - gap, cy, r, on === 'screen' ? '#5a3450' : '#fbc3c7');
    dot(x, cx + gap, cy, r, on === 'screen' ? '#24486a' : '#b7dbf6');
    x.restore();
  }

  // Older phones have no roundRect; their corners stay square.
  const box = (x, a, b, wide, high, round) => { x.beginPath(); if (x.roundRect) x.roundRect(a, b, wide, high, round); else x.rect(a, b, wide, high); };
  function cover(x, c, a, b, wide, high, round) {
    const k = Math.max(wide / c.width, high / c.height), sw = wide / k, sh = high / k;
    x.save(); box(x, a, b, wide, high, round); x.clip();
    x.drawImage(bw ? grey(c) : c, (c.width - sw) / 2, (c.height - sh) * 0.4, sw, sh, a, b, wide, high);
    x.restore();
  }
  // Safari has no canvas filters, so the pixels are changed one by one.
  const greys = new WeakMap();
  function grey(c) {
    if (greys.has(c)) return greys.get(c);
    const g = canvasOf(c.width, c.height), x = g.getContext('2d', { willReadFrequently: true });
    x.drawImage(c, 0, 0);
    const all = x.getImageData(0, 0, c.width, c.height), p = all.data;
    for (let i = 0; i < p.length; i += 4) {
      const v = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11 - 128) * 1.08 + 131;
      p[i] = v + 3; p[i + 1] = v; p[i + 2] = v - 4;
    }
    x.putImageData(all, 0, 0);
    greys.set(c, g);
    return g;
  }

  /** The names in the couple's title font, smaller until they fit; very long ones on two lines. */
  async function fonts() {
    const head = css('--head', 'serif'), caps = css('--caps', 'sans-serif'), slant = css('--hi', 'normal');
    const weight = data.design === 'temu' && !document.documentElement.style.getPropertyValue('--head') ? 300 : 400;
    const title = (px) => `${slant} ${weight} ${px}px ${head}`, small = (px) => `500 ${px}px ${caps}`;
    await Promise.race([
      Promise.all([document.fonts.load(title(80), `${data.names.join('')}&`), document.fonts.load(small(30), data.date + data.city)]).catch(() => {}),
      wait(3000)
    ]);
    return { title, small };
  }
  function names(x, { title, small }, cx, top, wide, high, ink, accent, scale) {
    const base = sizes[data.design] * (parseFloat(css('--hs', '1')) || 1) * scale;
    const [a, b] = data.names;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const fitted = (texts, px) => { x.font = title(px); return Math.min(px, (px * wide) / Math.max(...texts.map((t) => x.measureText(t).width))); };
    let lines = [`${a} & ${b}`], px = fitted(lines, base);
    if (px < base * 0.7) { lines = [`${a} &`, b]; px = fitted(lines, base * 0.8); }
    // The date and the city stand below the names, and all of it stays inside the space.
    const under = (data.city ? 112 : 66) * scale;
    px = Math.min(px, (high - under) / (lines.length * 1.08 + 0.04));
    const step = px * 1.08, block = step * lines.length + px * 0.04 + under;
    let y = top + Math.max(0, (high - block) / 2) + px * 0.82;
    x.font = title(px); x.fillStyle = ink;
    // The thin lines of Mutiara's letters would disappear in a small print.
    x.strokeStyle = ink; x.lineWidth = px * 0.012;
    for (const line of lines) { x.fillText(line, cx, y); if (data.design === 'mutiara') x.strokeText(line, cx, y); y += step; }
    y += 62 * scale - step + px * 0.3;
    const spaced = (text, size, at) => {
      const t = text.toUpperCase();
      x.letterSpacing = `${size * 0.22}px`;
      x.font = small(size);
      const k = Math.min(1, wide / x.measureText(t).width);
      x.font = small(size * k);
      x.fillText(t, cx + size * 0.11, at);
      x.letterSpacing = '0px';
    };
    x.fillStyle = accent;
    spaced(data.date, 30 * scale, y);
    if (data.city) spaced(data.city, 23 * scale, y + 44 * scale);
  }

  async function paint() {
    const turn = ++drawing;
    file = null; sent = false;
    const made = mode === 'own' ? null : await fonts();
    if (turn !== drawing) return;
    const x = out.getContext('2d');
    if (mode === 'own') {
      out.width = own.width; out.height = own.height;
      x.drawImage(own, 0, 0);
      return ready(turn);
    }
    const strip = mode === 'strip', W = strip ? 900 : 1200, H = strip ? 2400 : 1500;
    out.width = W; out.height = H;
    const [paper, ink, accent] = looks[frame], plain = frame === 'plain', dark = frame === 'dark';
    x.fillStyle = paper; x.fillRect(0, 0, W, H);
    const m = strip ? 70 : 84, top = strip ? (lacy && !plain ? 92 : 70) : lacy && !plain ? 100 : 84;
    const wide = W - m * 2, side = lacy && !plain ? 960 : wide, high = strip ? Math.round(wide * 0.75) : side, gap = 34;
    const round = data.design === 'temu' && !plain ? 34 : 0;
    const places = [...Array(count()).keys()].map((i) => [strip ? m : (W - side) / 2, top + i * (high + gap), strip ? wide : side, high]);
    const bottom = top + count() * (high + gap) - gap, foot = H - bottom;

    if (!plain && data.design === 'truntum') {
      // A field of small stars, only on the paper around the photos.
      x.globalAlpha = 0.5;
      for (let row = 0, y = 26; y < H; row++, y += 62) {
        for (let px = 26 + (row % 2) * 31; px < W; px += 62) star(x, px, y, row % 3 === 0 ? 9 : 5, accent);
      }
      x.globalAlpha = 1;
      x.fillStyle = paper; x.fillRect(46, bottom + 22, W - 92, foot - 68);
      rect(x, accent, 2.5, 46, bottom + 22, W - 92, foot - 68);
    }
    if (!plain && data.design === 'temu') circles(x, W / 2, bottom + foot * 0.5, foot * (strip ? 0.36 : 0.47), foot * (strip ? 0.22 : 0.3), dark ? 'screen' : 'multiply');

    places.forEach(([a, b, wd, hg], i) => {
      if (shots[i]) cover(x, shots[i], a, b, wd, hg, round);
      else {
        x.save(); x.globalAlpha = 0.1; x.fillStyle = ink; box(x, a, b, wd, hg, round); x.fill();
        x.globalAlpha = 0.55; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = made.small(120); x.fillText(String(i + 1), a + wd / 2, b + hg / 2); x.restore();
      }
      if (plain) return;
      if (lacy) { rect(x, accent, 2, a - 10, b - 10, wd + 20, hg + 20); }
      if (data.design === 'melati') rect(x, accent, 1.5, a - 9, b - 9, wd + 18, hg + 18);
      if (data.design === 'truntum') { rect(x, paper, 16, a - 8, b - 8, wd + 16, hg + 16); rect(x, accent, 3, a - 9, b - 9, wd + 18, hg + 18); rect(x, accent, 1, a - 17, b - 17, wd + 34, hg + 34); }
    });

    let textTop = bottom + 30, textHigh = foot - 70, textWide = W - 190;
    if (!plain && lacy) {
      if (data.design !== 'mutiara') {
        rect(x, accent, 4, 30, 54, W - 60, H - 108);
        rect(x, accent, 1.5, 40, 64, W - 80, H - 128);
      }
      for (const [y, down] of [[0, 1], [H, -1]]) {
        if (data.design === 'mutiara') pearls(x, W, y, down, accent);
        else if (data.design === 'zamrud') { x.fillStyle = paper; x.fillRect(0, y - (down < 0 ? 68 : 0), W, 68); fans(x, W, y, down, accent); }
        else lace(x, W, y, down, dark ? '#efe3cc' : accent, paper);
      }
      const r = strip ? 62 : 70;
      seal(x, W / 2, bottom + 8, r, made.title);
      textTop = bottom + r + 12; textHigh = H - 80 - textTop;
    }
    if (!plain && data.design === 'melati') {
      const size = strip ? 320 : 400;
      // over one corner of the pictures, as if laid on the print
      sprig(x, 14, top + 210, -1.02, size * 0.82, accent);
      sprig(x, W - 26, bottom + 66, Math.PI + 0.45, size * 0.8, accent);
      sprig(x, 44, H - 54, -0.3, size * 0.62, accent);
      textTop = bottom + (strip ? 110 : 40); textHigh = H - textTop - (strip ? 100 : 60); textWide = W - (strip ? 180 : 320);
    }
    if (!plain && data.design === 'truntum') {
      for (const [sx, sy] of [[46, bottom + 22], [W - 46, bottom + 22], [46, H - 46], [W - 46, H - 46]]) { dot(x, sx, sy, 24, paper); star(x, sx, sy, 26, accent); }
      dot(x, W / 2, bottom + 22, 34, paper); star(x, W / 2, bottom + 22, 32, accent);
      textTop = bottom + 60; textHigh = H - 80 - textTop;
    }
    names(x, made, W / 2, textTop, textWide, textHigh, ink, accent, strip ? 1 : 1.04);
    ready(turn);
  }

  /** The JPEG is made as soon as the picture is drawn: sharing has to start right at the tap. */
  function ready(turn) {
    const name = `${data.names.join('-').replace(/[^\p{L}\p{N}]+/gu, '-')}-${mode === 'own' ? 'foto' : mode}.jpg`;
    out.toBlob((blob) => {
      if (turn !== drawing || !blob) return;
      file = new File([blob], name, { type: 'image/jpeg' });
      controls();
    }, 'image/jpeg', 0.92);
    controls();
  }
  function controls() {
    const done = full() && !!file;
    for (const [act, on] of [['download', done], ['share', done], ['send', done && !sent && !busy]]) {
      const b = $(`[data-act=${act}]`);
      if (b) b.disabled = !on;
    }
    const share = $('[data-act=share]');
    share.hidden = mode === 'own' || !(matchMedia('(pointer:coarse)').matches && file && navigator.canShare?.({ files: [file] }));
    $('[data-act=download]').hidden = mode === 'own';
  }

  function result() {
    show('result');
    out.className = `pb-out${mode === 'strip' ? ' strip' : ''}`;
    $('[data-view=result] .pb-title').textContent = w[mode];
    out.setAttribute('aria-label', `${w[mode]}: ${data.names.join(' & ')}, ${data.date}`);
    $('.pb-edit').hidden = mode === 'own';
    picked = -1; $('[data-redo]').hidden = true;
    slots();
    const missing = mode === 'own' ? 0 : shots.slice(0, count()).filter((s) => !s).length;
    say(missing ? n(w.more, missing) : w.made);
    paint();
  }
  function slots() {
    const box = $('.pb-slots');
    box.hidden = mode === 'own';
    if (box.hidden) return;
    box.replaceChildren(...shots.slice(0, count()).map((shot, i) => {
      const b = button(shot ? undefined : n(w.photo, i + 1), () => {
        picked = picked === i ? -1 : i;
        [...box.children].forEach((c, k) => c.setAttribute('aria-pressed', k === picked));
        $('[data-redo]').hidden = picked < 0;
      }, 'pb-slot');
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', n(w.photo, i + 1));
      if (shot) { const c = canvasOf(172, 132), x = c.getContext('2d'), k = Math.max(172 / shot.width, 132 / shot.height); x.drawImage(shot, (172 - shot.width * k) / 2, (132 - shot.height * k) / 2, shot.width * k, shot.height * k); b.append(c); }
      return b;
    }));
    // One picture alone is changed at once.
    if (count() === 1) { picked = 0; box.hidden = true; $('[data-redo]').hidden = false; }
  }
  $('[data-frames]').replaceChildren(...Object.entries(looks).map(([id, [paper]]) => {
    const b = button(w.frames[id], () => { frame = id; press(); paint(); }, 'pb-chip'), c = el('i');
    c.style.setProperty('--c', paper); b.prepend(c); b.dataset.frame = id;
    return b;
  }));
  const press = () => $$('[data-frame]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.frame === frame));
  press();

  /* ---------- the album ---------- */
  const safe = (url) => /^(\/(?!\/)|https:\/\/)/.test(url);
  function room() {
    if (!data.sends) return;
    const none = left <= 0, seen = !$('[data-view=result]').hidden, home = !$('[data-view=home]').hidden;
    const note = $('.pb-full');
    note.textContent = mine.length >= data.perGuest ? n(w.mineFull, data.perGuest) : w.full;
    note.hidden = !(none && (home || seen));
    $('.pb-send').hidden = none && !sent;
    $('[data-act=earlier]').hidden = none || !home;
    $('.pb-mine').hidden = !(home && mine.length);
    const album = $('.pb-album');
    if (album) album.hidden = !(home && photos.length);
  }
  function picture(photo, alt) {
    const a = el('a'), img = el('img');
    a.href = img.src = photo.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    img.alt = alt; img.loading = 'lazy';
    a.append(img);
    return a;
  }
  function lists() {
    if (!data.sends) return;
    $('.pb-mine ul').replaceChildren(...mine.filter((p) => safe(p.url)).map((photo, i) => {
      const li = el('li'), name = n(w.photo, i + 1);
      const ask = () => {
        const yes = button(w.yes, () => remove(photo, yes)), no = button(w.no, () => { lists(); $('.pb-mine button')?.focus(); });
        li.replaceChildren(li.firstChild, el('span', w.ask), yes, no);
        no.focus();
      };
      const del = button(w.remove, ask);
      del.setAttribute('aria-label', `${w.remove}: ${name}`);
      li.append(picture(photo, name), del);
      return li;
    }));
    $('.pb-album ul')?.replaceChildren(...photos.filter((p) => safe(p.url)).map((photo) => {
      const li = el('li');
      li.append(picture(photo, n(w.by, photo.name)), el('span', photo.name));
      return li;
    }));
    room();
  }
  async function post(what, body, json) {
    const r = await fetch(`/inv/${key}/${what}`, { method: 'POST', headers: json ? { 'Content-Type': 'application/json' } : {}, body });
    const got = await r.json().catch(() => null);
    if (!r.ok || !got) throw Object.assign(new Error(got?.error || ''), { left: got?.left });
    return got;
  }
  async function remove(photo, b) {
    b.disabled = true;
    try {
      const got = await post('foto/hapus', JSON.stringify({ id: photo.id }), true);
      mine = mine.filter((p) => p.id !== photo.id); photos = photos.filter((p) => p.id !== photo.id); left = got.left;
      lists(); say(w.removed);
    } catch (error) { b.disabled = false; say(error.message || w.notRemoved); }
  }
  /** Below 1 MB and at most 1800 px: drawn again, so nothing of the original file (such as the place) goes along. */
  async function small() {
    let k = Math.min(1, 1800 / Math.max(out.width, out.height)), quality = 0.88;
    for (;;) {
      const c = canvasOf(Math.round(out.width * k), Math.round(out.height * k)), x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(out, 0, 0, c.width, c.height);
      const blob = await new Promise((done) => c.toBlob(done, 'image/jpeg', quality));
      if (blob.size < 1_000_000) return blob;
      if (quality > 0.6) quality -= 0.08; else k *= 0.85;
    }
  }
  async function send() {
    if (busy || sent) return;
    const b = $('[data-act=send]'), label = b.textContent, turn = drawing;
    busy = true; b.disabled = true; b.textContent = w.sending; say();
    try {
      const blob = await small();
      let text = w.pretend;
      if (!data.preview) {
        const form = new FormData();
        form.append('file', blob, 'foto.jpg');
        form.append('kind', mode);
        const got = await post('foto', form);
        left = got.left; mine = [got.photo, ...mine];
        if (data.shared && !got.photo.hidden) photos = [got.photo, ...photos];
        text = w.sent;
      }
      if (turn === drawing) sent = true;
      lists(); say(text);
    } catch (error) {
      if (error.left !== undefined) left = error.left;
      say(error.message && !(error instanceof TypeError) ? error.message : w.failed);
      room();
    }
    busy = false; b.textContent = label; controls();
  }

  const acts = {
    camera: () => openCamera(),
    files: () => $(`[data-file=${mode === 'strip' ? 'many' : 'one'}]`).click(),
    home: () => show('home'),
    shoot,
    turn: () => { facing = facing === 'user' ? 'environment' : 'user'; start(); },
    stop: () => { stop(); if (slot < 0) show('source'); else result(); },
    bw: () => { bw = !bw; $('[data-act=bw]').setAttribute('aria-pressed', bw); paint(); },
    redoCamera: () => openCamera(picked),
    redoFile: () => $('[data-file=one]').click(),
    download: () => {
      if (!file) return;
      const a = el('a');
      a.href = URL.createObjectURL(file); a.download = file.name;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    },
    share: () => file && navigator.share({ files: [file] }).catch(() => {}),
    send,
    again: () => { drawing++; shots = [null, null, null]; own = null; bw = false; $('[data-act=bw]').setAttribute('aria-pressed', 'false'); show('home'); },
    earlier: () => $('[data-file=earlier]').click()
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.mode) {
      if (mode !== b.dataset.mode) shots = [null, null, null];
      mode = b.dataset.mode; slot = -1;
      $('[data-view=source] .pb-title').textContent = mode === 'strip' ? w.strip : w.polaroid;
      show('source');
    } else acts[b.dataset.act]?.();
  });
  $$('input[type=file]').forEach((input) => input.addEventListener('change', () => chosen(input)));
  lists();
  show('home', false);
})();
