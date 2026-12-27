// Behaviour of a wedding invitation page (src/features/invitations/page.ts writes the page).
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const inv = JSON.parse($('#inv').textContent);
  const w = inv.words, people = (n) => (n === 1 ? w.person : w.people).replace('{n}', n);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const send = (what, body) =>
    fetch(`/inv/${inv.key}/${what}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) });

  // music.js makes the button and plays; the couple may have chosen no music at all.
  const music = (on) => window.invMusic?.play(on);

  /* Text that always fits its box: `data-fit="2"` shrinks an element until it needs at most two lines and no word sticks
     out. Under 58% of its size it stops, because nobody could read it; then words break and the box grows. */
  function fit() {
    for (const e of $$('[data-fit]')) {
      e.dataset.size ??= e.style.fontSize;
      e.style.fontSize = e.dataset.size;
      const box = e.parentElement;
      if (!e.offsetWidth || !box) continue;
      const full = parseFloat(getComputedStyle(e).fontSize), most = +e.dataset.fit || 1;
      const room = () => { const c = getComputedStyle(box); return box.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) + 1; };
      const over = () => {
        const c = getComputedStyle(e), line = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.2;
        return e.scrollWidth > e.clientWidth + 1 || e.offsetWidth > room() || e.scrollHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) > line * (most + 0.6);
      };
      for (let k = 1; over() && k > 0.58; ) { k -= 0.03; e.style.fontSize = `${(full * k).toFixed(2)}px`; }
      e.classList.toggle('tight', over());
    }
  }
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; fit(); } });
  document.addEventListener('inv:open', fit);
  document.addEventListener('inv:fit', fit);
  fit(); document.fonts?.ready.then(fit);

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
    if (!e.isTrusted) addEventListener('pointerup', () => { if (!window.invMusic?.playing) music(true); }, { once: true });
    // Counted here and not when the page loads, because WhatsApp also loads the page to draw its link card.
    if (!inv.preview) send('dibuka').catch(() => {});
    setTimeout(() => { document.body.classList.add('open'); scrollTo(0, 0); document.dispatchEvent(new Event('inv:open')); }, still ? 0 : inv.opening);
  }, { once: true });
  $$('[data-flip]').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true')));
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = w.copied; } catch { b.textContent = w.hold; }
    setTimeout(() => { b.textContent = w.copy; }, 1800);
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
    const all = [line('h3', yes ? w.seeYou : w.thanks)];
    if (yes && !inv.door) all.push(line('p', `${inv.name}, ${people(count)}`));
    else if (yes) {
      const q = qrcode(0, 'M'), code = line('div', '', 'qr');
      q.addData(inv.url); q.make(); code.innerHTML = q.createSvgTag({ scalable: true, margin: 0 });
      all.push(code, line('b', inv.name), line('p', `${people(count)}${inv.group ? `, ${inv.group}` : ''}`), line('p', w.showCode, 'note'));
    } else all.push(line('p', w.wishes));
    if (inv.canReply) {
      const again = line('button', w.change, 'again'); again.type = 'button';
      again.onclick = () => { pass.hidden = true; form.hidden = false; scrollToSee(form); };
      all.push(again);
    }
    pass.replaceChildren(...all); form.hidden = true; pass.hidden = false;
  }
  // Not scrollIntoView: in a frame that also moves the page around it.
  const scrollToSee = (e, middle) => { const r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - (middle ? Math.max(0, (innerHeight - r.height) / 2) : 0) }); };
  if (inv.reply) showPass(inv.reply === 'yes', inv.coming);

  let mine = null;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const yes = $('#yes').checked, wish = $('#wish').value.trim();
    oops.hidden = true; go.disabled = true; go.textContent = w.sending;
    try {
      if (!inv.preview) {
        const r = await send('jawab', { yes, coming: yes ? n : 0, wish });
        if (!r.ok) throw new Error((await r.json().catch(() => null))?.error || '');
      }
      const list = $('[data-wishes]');
      mine ??= $$('li', list).find((li) => $('b', li).textContent === inv.name && $('p', li).textContent === inv.wish);
      mine?.remove(); mine = null;
      if (wish) { mine = document.createElement('li'); mine.append(line('b', inv.name), line('p', wish)); list.prepend(mine); }
      showPass(yes, n); scrollToSee(pass, true); document.dispatchEvent(new Event('inv:answered'));
    } catch (error) {
      oops.textContent = error.message && !/fetch|network|load/i.test(error.message) ? error.message : w.failed;
      oops.hidden = false;
    }
    go.disabled = false; go.textContent = w.send;
  });
})();
