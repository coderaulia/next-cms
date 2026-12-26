// The guest book at the door (src/features/invitations/door.ts writes the page).
(() => {
  const $ = (s) => document.querySelector(s);
  const at = `/inv/pintu/${JSON.parse($('#door').textContent).door}/tamu`;
  const card = $('#card'), cam = $('#cam'), video = $('video'), list = $('#list'), find = $('#find');
  let guests = [], stream = null, busy = false;
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  const button = (text, act, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = act; return b; };
  const clock = (iso) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  async function ask(body) {
    const r = await fetch(at, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'Server sedang bermasalah. Coba lagi.');
    return data;
  }
  const words = (e) => (e instanceof TypeError ? 'Tidak ada koneksi. Periksa internet, lalu coba lagi.' : e.message);

  function drawList() {
    const q = find.value.trim().toLowerCase();
    const inside = guests.reduce((s, g) => s + g.arrived, 0), coming = guests.reduce((s, g) => s + g.coming, 0);
    $('#sum').textContent = `${inside} orang sudah masuk, ${coming} orang menyatakan hadir`;
    const found = guests.filter((g) => !q || `${g.name} ${g.groupName}`.toLowerCase().includes(q));
    list.replaceChildren(...found.map((g) => {
      const li = el('li'), b = button('', () => { show(g); card.scrollIntoView({ block: 'center' }); }), name = el('span', g.name);
      name.append(el('small', [g.groupName, `${g.seats} kursi`].filter(Boolean).join(', ')));
      b.append(name); if (g.arrivedAt) b.append(el('em', clock(g.arrivedAt)));
      li.append(b); return li;
    }));
    if (!found.length) list.append(el('li', guests.length ? 'Tidak ada nama yang cocok.' : 'Belum ada tamu di daftar.'));
  }
  const keep = (g) => { const i = guests.findIndex((x) => x.id === g.id); if (i < 0) guests.push(g); else guests[i] = g; drawList(); };
  async function load() { try { guests = (await ask()).guests; drawList(); } catch (e) { $('#sum').textContent = words(e); } }

  function say(kind, ...parts) { card.className = kind; card.replaceChildren(...parts); card.hidden = false; }
  const fail = (e) => say('no', el('strong', words(e)));

  function show(g, note) {
    const name = el('h2', g.name), group = el('p', g.groupName);
    const undo = button('Batalkan', async () => { try { keep((await ask({ action: 'batal', id: g.id })).guest); card.hidden = true; } catch (e) { fail(e); } });
    if (g.arrivedAt && note === 'baru') return say('ok', el('strong', 'Silakan masuk'), name, el('p', `${g.arrived} orang, pukul ${clock(g.arrivedAt)}`), undo);
    if (g.arrivedAt) return say('no', el('strong', 'Kode ini sudah dipakai'), name, el('p', `${g.arrived} orang masuk pukul ${clock(g.arrivedAt)}`), undo);
    let n = g.coming || g.seats;
    const b = el('b'), less = button('−', () => { n--; draw(); }), more = button('+', () => { n++; draw(); }), step = el('div', undefined, 'step');
    less.setAttribute('aria-label', 'Kurangi'); more.setAttribute('aria-label', 'Tambah');
    const draw = () => { b.textContent = n; less.disabled = n <= 1; more.disabled = n >= g.seats; };
    draw(); step.append(less, b, more);
    const answer = g.reply === 'yes' ? `Menyatakan hadir ${g.coming} orang` : g.reply === 'no' ? 'Sebelumnya menjawab belum bisa hadir' : 'Belum menjawab undangan';
    const enter = button('Catat masuk', async () => {
      enter.disabled = true;
      try { const r = await ask({ action: 'masuk', id: g.id, count: n }); keep(r.guest); show(r.guest, r.entered ? 'baru' : ''); } catch (e) { fail(e); }
    }, 'main');
    say('', name, group, el('p', `${answer}. Undangan untuk ${g.seats} orang.`), step, enter);
  }

  function stop() { stream?.getTracks().forEach((t) => t.stop()); stream = null; cam.hidden = true; $('#scan').hidden = false; }
  async function scan() {
    card.hidden = true;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch {
      return say('no', el('strong', 'Kamera tidak bisa dibuka'), el('p', 'Izinkan kamera untuk situs ini, atau cari nama tamu di bawah.'));
    }
    cam.hidden = false; $('#scan').hidden = true; video.srcObject = stream; await video.play().catch(() => {});
    const canvas = document.createElement('canvas'), c = canvas.getContext('2d', { willReadFrequently: true });
    const look = async () => {
      if (!stream) return;
      if (video.videoWidth && !busy) {
        const k = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = video.videoWidth * k; canvas.height = video.videoHeight * k;
        c.drawImage(video, 0, 0, canvas.width, canvas.height);
        const hit = jsQR(c.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' });
        if (hit?.data) {
          busy = true; stop(); navigator.vibrate?.(60);
          try { const { guest } = await ask({ action: 'cari', key: hit.data.trim().split('/').pop() }); keep(guest); show(guest); } catch (e) { fail(e); }
          busy = false; return;
        }
      }
      setTimeout(look, 120);
    };
    look();
  }
  $('#scan').onclick = scan; $('#stop').onclick = stop; find.oninput = drawList;
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else load(); });
  load(); setInterval(() => { if (!document.hidden) load(); }, 20000);
})();
