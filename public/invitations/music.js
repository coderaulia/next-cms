// Music of a wedding invitation. inv.js switches it on when the invitation opens; it reads the couple's choice from #inv.
// Without #inv (the editor) it only plays a melody to listen to: window.invTunes.
(() => {
  /* The melodies are played by soft bells made here, so there is no song licence to pay: old tunes long out of copyright,
     and two of our own. `melody`: bars split by |, notes as name:beats (one beat without), after the pickup `up`.
     `chords`: per bar, one or two names. `acc`: what each beat of a chord plays besides its bass (0 to 2: chord notes). */
  const canonLow = 'F#5:4 E5:4 D5:4 C#5:4 B4:4 A4:4 B4:4 C#5:4 D5:4 C#5:4 B4:4 A4:4 G4:4 F#4:4 G4:4 E4:4';
  const tunes = {
    canon: {
      beat: 0.52, size: 4, acc: [[0], [2], [1], [2]],
      chords: Array(4).fill('D|A|Bm|F#m|G|D|G|A').join('|'),
      melody: canonLow,
      again: 'F#5:4 E5:4 D5:4 C#5:4 B4:4 A4:4 B4:4 C#5:4 D5 C#5 D5 D4 C#4 A4 E4 F#4 D4 D5 C#5 B4 C#5 F#5 A5 B5 G5 F#5 E5 G5 F#5 E5 D5 C#5 B4 A4 G4 F#4 E4 G4 F#4 E4'
    },
    ode: {
      beat: 0.55, size: 4, acc: [[], [1, 2]],
      chords: 'D D|A A|D D|D A|D D|A A|D D|A D|A D|A D|A D|E7 A|D D|A A|D D|A D',
      melody: 'F#5 F#5 G5 A5|A5 G5 F#5 E5|D5 D5 E5 F#5|F#5:1.5 E5:.5 E5:2|F#5 F#5 G5 A5|A5 G5 F#5 E5|D5 D5 E5 F#5|E5:1.5 D5:.5 D5:2|' +
        'E5 E5 F#5 D5|E5 F#5:.5 G5:.5 F#5 D5|E5 F#5:.5 G5:.5 F#5 E5|D5 E5 A4:2|F#5 F#5 G5 A5|A5 G5 F#5 E5|D5 D5 E5 F#5|E5:1.5 D5:.5 D5:2'
    },
    greensleeves: {
      // 6/8, a beat is an eighth note.
      beat: 0.26, size: 6, acc: [[0], [1], [2]],
      chords: 'Am Am|G G|Am Am|E E|Am Am|G G|Am E|Am Am|C C|G G|Am Am|E E|C C|G G|Am E|Am Am',
      up: 'A4',
      melody: 'C5:2 D5 E5:1.5 F5:.5 E5|D5:2 B4 G4:1.5 A4:.5 B4|C5:2 A4 A4:1.5 G#4:.5 A4|B4:2 G#4 E4:2 A4|' +
        'C5:2 D5 E5:1.5 F5:.5 E5|D5:2 B4 G4:1.5 A4:.5 B4|C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4|A4:3 A4:3|' +
        'G5:3 G5:1.5 F#5:.5 E5|D5:2 B4 G4:1.5 A4:.5 B4|C5:2 A4 A4:1.5 G#4:.5 A4|B4:2 G#4 E4:3|' +
        'G5:3 G5:1.5 F#5:.5 E5|D5:2 B4 G4:1.5 A4:.5 B4|C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4|A4:3 A4:2'
    },
    brahms: {
      // Wiegenlied, op. 49 no. 4.
      beat: 0.66, size: 3, acc: [[], [1, 2], [1, 2]],
      chords: 'C|C|F|C|G7|G7|G7|C|F|C|F|C|F|C|G7|C',
      up: 'E4:.5 E4:.5',
      melody: 'G4:1.5 E4:.5 E4|G4:2 E4:.5 G4:.5|C5 B4:1.5 A4:.5|A4 G4 D4:.5 E4:.5|F4 D4 D4:.5 E4:.5|F4:2 D4:.5 F4:.5|' +
        'B4:.5 A4:.5 G4 B4|C5:2 C4:.5 C4:.5|C5:2 A4:.5 F4:.5|G4:2 E4:.5 C4:.5|F4 G4 A4|G4:2 C4:.5 C4:.5|C5:2 A4:.5 F4:.5|' +
        'G4:2 E4:.5 C4:.5|F4 E4 D4|C4:2'
    },
    senja: {
      // Ours. Five tones (D E G A C), close to slendro, with a low note like a gong under every bar.
      beat: 0.82, size: 4, acc: [[0], [1], [2], [1]],
      chords: 'd|a|g|d|c|a|g|d',
      melody: 'A4:2 C5 D5|C5:1.5 A4:.5 G4:2|E4 G4 A4 C5|A4:4|D5:2 E5 D5|C5 A4 C5 D5|G4:1.5 A4:.5 E4:2|D4:4',
      again: 'A4 C5:.5 A4:.5 C5 D5|C5 D5:.5 C5:.5 A4 G4|E4 G4 A4:.5 G4:.5 C5|A4:3 G4:.5 E4:.5|D5 E5:.5 G5:.5 E5 D5|C5 A4 C5:.5 E5:.5 D5|G4:1.5 A4:.5 E4 G4|D4:4'
    },
    embun: {
      // Ours. A light waltz.
      beat: 0.42, size: 3, acc: [[], [1, 2], [1, 2]],
      chords: 'G|D|C|D|G|D|D|G|C|G|Am|D|G|Em|D|G',
      melody: 'B4 D5 G5|F#5:2 E5|E5 G5 C5|D5:3|B4 D5 G5|A5:2 G5|E5 D5 F#5|G5:3|E5:2 G5|D5:2 B4|C5 E5 A5|F#5:2 D5|B4 D5 G5|B5:2 G5|A5 F#5 D5|G5:3',
      again: 'B4 D5 G5|F#5 G5 E5|E5 G5 C5|D5:2 A4|B4 D5 G5|A5 B5 G5|E5 D5 F#5|G5:3|E5 F#5 G5|D5 C5 B4|C5 E5 A5|F#5 E5 D5|B4 D5 G5|B5 A5 G5|A5 F#5 D5|G5:3'
    }
  };
  // Bass, then three notes, as MIDI numbers. The small letters have no third: they stay within Senja's five tones.
  const chordNotes = {
    D: [38, 62, 66, 69], A: [45, 61, 64, 69], Bm: [47, 59, 62, 66], 'F#m': [42, 57, 61, 66], G: [43, 59, 62, 67], C: [48, 60, 64, 67],
    Am: [45, 57, 60, 64], Em: [40, 59, 64, 67], E: [40, 56, 59, 64], E7: [40, 56, 62, 64], F: [41, 57, 60, 65], G7: [43, 59, 62, 65],
    d: [38, 57, 64, 67], a: [45, 57, 60, 62], g: [43, 55, 62, 64], c: [48, 55, 60, 62]
  };
  const steps = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const notes = (text) => text.split(/[|\s]+/).filter(Boolean).map((t) => {
    const [name, beats = 1] = t.split(':'), [, step, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(name);
    return [12 * (+octave + 1) + steps[step] + (sharp ? 1 : 0), +beats];
  });

  // A whole tune as [beat, note, seconds, loudness]: once as written, then once more with a little variation.
  function score(tune) {
    const bars = tune.chords.split('|'), up = tune.up ? notes(tune.up) : [], lead = up.reduce((n, [, b]) => n + b, 0);
    const rounds = [tune.melody, tune.again ?? tune.melody].map((text) => [...up, ...notes(text)]);
    const half = bars.length * tune.size, all = [];
    let at = 0;
    for (const round of rounds) for (const [m, b] of round) { all.push([at, m, Math.min(3.4, Math.max(1.2, b * tune.beat * 1.7)), 0.085]); at += b; }
    const length = at;
    // The canon writes all 32 bars of its bass; the others repeat theirs for the second round.
    for (let round = 0; round * half < length; round++) {
      bars.forEach((bar, i) => {
        const names = bar.split(' '), span = tune.size / names.length, second = round * half + i * tune.size >= length / 2;
        names.forEach((name, j) => {
          const c = chordNotes[name], start = lead + round * half + i * tune.size + j * span;
          all.push([start, c[0], 3.2, 0.1]);
          for (let k = 0; k < span; k++) for (const n of tune.acc[k % tune.acc.length]) all.push([start + k, c[n + 1], 2, 0.04]);
          // The second time, a quiet high note rings at the start of each bar.
          if (second && !j) all.push([start + 0.03, c[3] + 12, 2.6, 0.022]);
        });
      });
    }
    return { length, lead, events: all.map(([t, ...rest]) => [(t - lead + length) % length, ...rest]).sort((a, b) => a[0] - b[0]) };
  }

  // One melody on its own audio context. It loops without a gap, because time only ever moves on.
  function bells(id) {
    const tune = tunes[id] ?? tunes.canon, { events, length, lead } = score(tune), ctx = new AudioContext();
    const room = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 2.6), b = ctx.createBuffer(2, n, ctx.sampleRate), wet = ctx.createGain(), low = ctx.createBiquadFilter(), out = ctx.createGain();
    for (let h = 0; h < 2; h++) { const d = b.getChannelData(h); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    room.buffer = b; wet.gain.value = 0.35; low.type = 'lowpass'; low.frequency.value = 2400;
    out.gain.value = 0.8; out.connect(low); low.connect(ctx.destination); low.connect(room); room.connect(wet); wet.connect(ctx.destination);
    function bell(note, t, d, v) {
      for (const [m, k] of [[1, 1], [2, 0.28], [3, 0.07]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 440 * 2 ** ((note - 69) / 12) * m;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * k, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.1);
      }
    }
    // The pickup sits at the end of the loop, so the first time begins there.
    let i = events.findIndex((e) => e[0] >= (length - lead) % length), zero = null, timer;
    function plan() {
      zero ??= ctx.currentTime + 0.1 - events[i][0] * tune.beat;
      while (zero + events[i][0] * tune.beat < ctx.currentTime + 1.2) {
        const [at, note, d, v] = events[i];
        bell(note, Math.max(ctx.currentTime, zero + at * tune.beat), d, v);
        if (++i === events.length) { i = 0; zero += length * tune.beat; }
      }
    }
    return {
      ctx,
      // Stays waiting until the browser allows sound.
      async start() { await ctx.resume(); clearInterval(timer); plan(); timer = setInterval(plan, 400); },
      async pause() { clearInterval(timer); await ctx.suspend(); },
      close() { clearInterval(timer); ctx.close().catch(() => {}); }
    };
  }

  const data = document.querySelector('#inv');
  if (!data) {
    let heard;
    const stop = () => { heard?.close(); heard = null; };
    window.invTunes = { listen(id) { stop(); heard = bells(id); heard.start().catch(stop); }, stop };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    return;
  }

  const inv = JSON.parse(data.textContent), choice = inv.music ?? { kind: 'ours', tune: 'canon' };
  if (choice.kind === 'none') return;
  let playing = false, turn = 0, ours, song, fade, broken = false;
  const from = Math.max(0, +choice.start || 0);
  if (choice.kind === 'own' && choice.url) {
    song = new Audio();
    song.preload = 'none';
    song.src = choice.url;
    // A start after the end of the song means from the beginning.
    const begin = () => { song.currentTime = from < song.duration - 1 ? from : 0; };
    song.addEventListener('loadedmetadata', begin);
    song.addEventListener('ended', () => { begin(); song.play().catch(() => {}); });
    song.addEventListener('error', () => { if (broken) return; broken = true; if (playing || fade) play(true); });
  }

  document.body.insertAdjacentHTML('beforeend', `<button class="sound" type="button" aria-label="${inv.words.music}" aria-pressed="false"><i></i><i></i><i></i><i></i></button>`);
  const button = document.querySelector('.sound');
  const show = (on) => { playing = on; document.body.classList.toggle('playing', on); button.setAttribute('aria-pressed', on); };

  async function play(on) {
    const mine = ++turn;
    clearInterval(fade); fade = 0;
    try {
      if (!on) { song?.pause(); show(false); await ours?.pause(); return; }
      if (song && !broken) {
        // Made now, while the guest's tap still counts, in case the song turns out not to play.
        try { ours ??= bells(choice.tune); ours.ctx.resume().then(() => { if (!broken) ours.ctx.suspend(); }, () => {}); } catch { /* no bells */ }
        song.volume = 0;
        fade = setInterval(() => { song.volume = Math.min(0.85, song.volume + 0.05); if (song.volume >= 0.85) { clearInterval(fade); fade = 0; } }, 150);
        try {
          await song.play();
          if (mine === turn) show(true);
          return;
        } catch (error) {
          if (mine !== turn) return;
          // Not allowed yet: stay silent, the button starts it. Anything else: our own melody instead.
          if (error.name === 'NotAllowedError') { show(false); return; }
          broken = true; clearInterval(fade); fade = 0;
        }
      }
      ours ??= bells(choice.tune);
      await ours.start();
      if (mine === turn) show(true);
    } catch { if (mine === turn) show(false); }
  }
  button.onclick = () => play(!playing);
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) play(false); });
  window.invMusic = { play, get playing() { return playing; } };
})();
