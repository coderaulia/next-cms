// Behaviour of a wedding invitation page (src/features/invitations/page.ts writes the page).
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const inv = JSON.parse($('#inv').textContent);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const send = (what, body) =>
    fetch(`/inv/${inv.key}/${what}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) });

  // Pachelbel's Canon, long out of copyright, played by soft bells made here, so there is no song licence to pay.
  let ctx, out, playing = false, pos = 0, nextAt = 0, timer;
  const bass = [50, 45, 47, 42, 43, 38, 43, 45];
  const chord = [[62, 66, 69], [61, 64, 69], [59, 62, 66], [57, 61, 66], [59, 62, 67], [57, 62, 66], [59, 62, 67], [61, 64, 69]];
  const air = [78, 76, 74, 73, 71, 69, 71, 73], air2 = [74, 73, 71, 69, 67, 66, 67, 64];
  function bell(n, t, d, v) {
    for (const [m, k] of [[1, 1], [2, 0.28], [3, 0.07]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 440 * 2 ** ((n - 69) / 12) * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * k, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.1);
    }
  }
  function plan() {
    while (nextAt < ctx.currentTime + 1.2) {
      const b = Math.floor(pos / 4) % 8, k = pos % 4, turn = Math.floor(pos / 32) % 4;
      if (!k) { bell(bass[b], nextAt, 3.4, 0.11); if (turn) bell(air[b], nextAt, 3.2, 0.085); if (turn > 1) bell(air2[b], nextAt + 0.02, 3, 0.05); }
      bell(chord[b][[0, 2, 1, 2][k]], nextAt, 2.2, 0.045);
      pos++; nextAt += 0.52;
    }
  }
  function sound() {
    ctx = new AudioContext();
    const room = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 2.6), b = ctx.createBuffer(2, n, ctx.sampleRate), wet = ctx.createGain(), low = ctx.createBiquadFilter();
    for (let h = 0; h < 2; h++) { const d = b.getChannelData(h); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    room.buffer = b; wet.gain.value = 0.35; low.type = 'lowpass'; low.frequency.value = 2400;
    out = ctx.createGain(); out.gain.value = 0.8; out.connect(low); low.connect(ctx.destination); low.connect(room); room.connect(wet); wet.connect(ctx.destination);
  }
  document.body.insertAdjacentHTML('beforeend', '<button class="sound" type="button" aria-label="Musik" aria-pressed="false"><i></i><i></i><i></i><i></i></button>');
  async function music(on) {
    try {
      clearInterval(timer);
      if (on) { if (!ctx) sound(); await ctx.resume(); nextAt = ctx.currentTime + 0.1; plan(); timer = setInterval(plan, 400); } else await ctx?.suspend();
      playing = on;
    } catch { playing = false; }
    document.body.classList.toggle('playing', playing);
    $('.sound').setAttribute('aria-pressed', playing);
  }
  $('.sound').onclick = () => music(!playing);
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) music(false); });

  // The preview beside the form is drawn again after every change: no opening scene, no fading in.
  const editing = document.body.classList.contains('open');
  if (!still && !editing) {
    const seen = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }), { rootMargin: '0px 0px -7% 0px' });
    $$('main section > *:not(.edge, .still)').forEach((e) => { e.classList.add('rv'); seen.observe(e); });
  }
  const starts = new Date(inv.starts);
  const tick = () => {
    const s = Math.max(0, Math.floor((starts - Date.now()) / 1000)), v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    $$('[data-cd]').forEach((e) => { e.textContent = String(v[e.dataset.cd]).padStart(2, '0'); });
  };
  tick(); setInterval(tick, 1000);

  $('[data-open]').addEventListener('click', (e) => {
    document.body.classList.add('opening'); music(true);
    // Opened by dragging: a browser only allows sound once the finger is lifted.
    if (!e.isTrusted) addEventListener('pointerup', () => { if (!playing) music(true); }, { once: true });
    // Counted here and not when the page loads, because WhatsApp also loads the page to draw its link card.
    if (!inv.preview) send('dibuka').catch(() => {});
    setTimeout(() => { document.body.classList.add('open'); scrollTo(0, 0); document.dispatchEvent(new Event('inv:open')); }, still ? 0 : inv.opening);
  }, { once: true });
  $$('[data-flip]').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true')));
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Tersalin'; } catch { b.textContent = 'Tahan nomor'; }
    setTimeout(() => { b.textContent = 'Salin'; }, 1800);
  }));

  const form = $('form.rsvp'), pass = $('.pass');
  if (!form) return;
  let n = inv.coming || inv.seats;
  const oops = $('.oops', form), go = $('.go', form);
  const draw = () => { $('[data-n]', form).textContent = n; $('[data-less]', form).disabled = n <= 1; $('[data-more]', form).disabled = n >= inv.seats; };
  draw();
  $('[data-less]', form).onclick = () => { n--; draw(); };
  $('[data-more]', form).onclick = () => { n++; draw(); };
  form.addEventListener('change', () => { $('[data-count]', form).hidden = !$('#yes').checked; });

  const line = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
  function showPass(yes, count) {
    const all = [line('h3', yes ? 'Sampai jumpa di hari bahagia kami' : 'Terima kasih atas kabarnya')];
    if (yes && !inv.door) all.push(line('p', `${inv.name}, ${count} orang`));
    else if (yes) {
      const q = qrcode(0, 'M'), code = line('div', '', 'qr');
      q.addData(inv.url); q.make(); code.innerHTML = q.createSvgTag({ scalable: true, margin: 0 });
      all.push(code, line('b', inv.name), line('p', `${count} orang${inv.group ? `, ${inv.group}` : ''}`), line('p', 'Tunjukkan kode ini di pintu masuk. Hanya berlaku satu kali.', 'note'));
    } else all.push(line('p', 'Doa Anda sangat berarti bagi kami.'));
    if (inv.canReply) {
      const again = line('button', 'Ubah jawaban', 'again'); again.type = 'button';
      again.onclick = () => { pass.hidden = true; form.hidden = false; form.scrollIntoView({ block: 'start' }); };
      all.push(again);
    }
    pass.replaceChildren(...all); form.hidden = true; pass.hidden = false;
  }
  if (inv.reply) showPass(inv.reply === 'yes', inv.coming);

  let mine = null;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const yes = $('#yes').checked, wish = $('#wish').value.trim();
    oops.hidden = true; go.disabled = true; go.textContent = 'Mengirim…';
    try {
      if (!inv.preview) {
        const r = await send('jawab', { yes, coming: yes ? n : 0, wish });
        if (!r.ok) throw new Error((await r.json().catch(() => null))?.error || '');
      }
      const list = $('[data-wishes]');
      mine ??= $$('li', list).find((li) => $('b', li).textContent === inv.name && $('p', li).textContent === inv.wish);
      mine?.remove(); mine = null;
      if (wish) { mine = document.createElement('li'); mine.append(line('b', inv.name), line('p', wish)); list.prepend(mine); }
      showPass(yes, n); pass.scrollIntoView({ block: 'center' });
    } catch (error) {
      oops.textContent = error.message && !/fetch|network|load/i.test(error.message) ? error.message : 'Belum terkirim. Periksa koneksi Anda, lalu coba lagi.';
      oops.hidden = false;
    }
    go.disabled = false; go.textContent = 'Kirim';
  });
})();
