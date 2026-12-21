/* The big screen. Stage(element).update(view) draws whatever state the raffle is in. */
globalThis.Stage = function Stage(root, { calm = false } = {}) {
  root.classList.add('stage');
  root.innerHTML = `
    <svg class="leaves" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g class="far"><path d="M0 0V50A50 50 0 1 1 -50 0Z" transform="translate(1690 560) rotate(125) scale(4.6)"/><path d="M0 0V50A50 50 0 1 1 -50 0Z" transform="translate(-110 420) rotate(-62) scale(4.4)"/></g>
      <g class="near"><path d="M0 0V50A50 50 0 1 1 -50 0Z" transform="translate(1500 1010) rotate(165) scale(4)"/><path d="M0 0V50A50 50 0 1 1 -50 0Z" transform="translate(130 1010) rotate(-75) scale(3.6)"/></g>
    </svg>
    <canvas aria-hidden="true"></canvas>
    <header><img alt="" hidden><div><h1></h1><p class="sub"></p></div></header>
    <main><p class="prize"></p><div class="reels" role="img"></div><p class="who" aria-live="polite"></p></main>
    <footer><ul class="past"></ul><span class="by">Raffle by Bashademy</span></footer>
`;
  const $ = (s) => root.querySelector(s);
  /* Long names get smaller type, so they never push the number off the screen. */
  const write = (sel, value, roomy) => { $(sel).textContent = value; $(sel).classList.toggle('long', value.length > roomy); };
  const reels = $('.reels'), canvas = $('canvas');
  let view = null, stopAt = 0, frame = 0, celebrated = 0, audio = null, lastTick = 0;

  /* ---------- reels ---------- */
  const STRIP = '01234567890'.split('').map((d) => `<b>${d}</b>`).join('');
  function buildReels(count) {
    if (reels.children.length === count) return;
    reels.style.setProperty('--n', count);
    reels.innerHTML = `<div class="reel"><div class="strip">${STRIP}</div></div>`.repeat(count);
  }
  const place = (i, pos) => { reels.children[i].firstChild.style.transform = `translateY(${-(((pos % 10) + 10) % 10) * 100 / 11}%)`; };
  const digits = (n) => String(n).padStart(view.digits, '0').split('').map(Number);
  function still(n) { digits(n).forEach((d, i) => place(i, d)); }

  /* Each reel's place depends only on the time left, so a screen that reconnects joins mid-spin and still lands on time. */
  const SPEED = 17, SLOW = 2200;
  const distance = (ms) => (ms <= 0 ? 0 : ms < SLOW ? (SPEED * ms * ms) / (2 * SLOW * 1000) : (SPEED * (ms - SLOW / 2)) / 1000);
  function spin() {
    const left = stopAt - performance.now();
    const target = digits(view.current.n), last = target.length - 1;
    const gap = Math.min(1100, (view.seconds * 1000 * 0.45) / Math.max(1, last));
    let pos = 0;
    target.forEach((d, i) => {
      const mine = left - (last - i) * gap;
      pos = d - distance(mine);
      place(i, pos);
      reels.children[i].classList.toggle('stopped', mine <= 0);
    });
    const step = Math.floor(pos);
    if (step !== lastTick) { lastTick = step; tick(); }
    if (left > 0) frame = requestAnimationFrame(spin);
    else celebrate();
  }

  function celebrate() {
    const c = view.current;
    if (!c) return;
    still(c.n);
    root.dataset.phase = 'result';
    reels.setAttribute('aria-label', `Winning number ${c.n}`);
    write('.who', c.name || 'Congratulations!', 28);
    if (celebrated === c.id) return;
    celebrated = c.id;
    fanfare();
    if (!calm) confetti();
  }

  /* ---------- sound ---------- */
  function note(freq, at, length, volume, type = 'triangle') {
    const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + length);
  }
  const canPlay = () => audio && audio.state === 'running';
  function tick() { if (canPlay()) note(1250, 0, 0.035, 0.1, 'square'); }
  function fanfare() {
    if (!canPlay()) return;
    [[523, 0], [659, 0.13], [784, 0.26], [1047, 0.42]].forEach(([f, t]) => note(f, t, 0.5, 0.28));
    [523, 659, 784, 1047].forEach((f) => note(f, 0.62, 1.8, 0.16));
  }

  /* ---------- leaf confetti ---------- */
  const LEAF = new Path2D('M0 0V50A50 50 0 1 1 -50 0Z');
  let party = 0;
  function confetti() {
    cancelAnimationFrame(party);
    const w = (canvas.width = root.clientWidth), h = (canvas.height = root.clientHeight), g = canvas.getContext('2d');
    const colours = ['#ffffff', view.event.accent, '#ffd27a', '#bdf3d0'];
    const bits = Array.from({ length: 150 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      return { x: side > 0 ? 0 : w, y: h * 0.75, vx: side * w * (0.15 + Math.random() * 0.6), vy: -h * (0.6 + Math.random() * 0.85), a: Math.random() * 6, va: Math.random() * 8 - 4, s: (h / 900) * (0.12 + Math.random() * 0.17), c: colours[i % 4] };
    });
    const start = performance.now(); let before = start;
    (function fall(now) {
      const dt = Math.min(0.05, Math.max(0, now - before) / 1000); before = now;
      g.clearRect(0, 0, w, h);
      g.globalAlpha = Math.max(0, Math.min(1, (6500 - (now - start)) / 1200));
      for (const b of bits) {
        b.vy += h * 0.75 * dt; b.vy = Math.min(b.vy, h * 0.28); b.vx *= 1 - 0.7 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(b.s * Math.cos(b.a * 1.7), b.s); g.fillStyle = b.c; g.fill(LEAF); g.restore();
      }
      if (now - start < 6500) party = requestAnimationFrame(fall); else g.clearRect(0, 0, w, h);
    })(start);
  }
  function clearConfetti() { cancelAnimationFrame(party); canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); }

  /* ---------- state ---------- */
  function update(v) {
    const first = !view;
    view = v;
    const e = v.event;
    root.style.setProperty('--bg', e.bg); root.style.setProperty('--ink', inkOn(e.bg));
    root.style.setProperty('--accent', e.accent); root.style.setProperty('--on-accent', inkOn(e.accent));
    write('h1', e.name, 45); $('.sub').textContent = e.subtitle; $('.sub').hidden = !e.subtitle;
    const img = $('header img'); img.hidden = !e.logo;
    if (e.logo && img.getAttribute('src') !== e.logo) img.src = e.logo;
    $('.past').replaceChildren(...v.winners.slice(-4).reverse().map((w) => {
      const li = document.createElement('li'), b = document.createElement('b');
      b.textContent = String(w.n).padStart(v.digits, '0');
      li.append(b, ' ', w.name || w.prize); return li;
    }));
    write('.prize', v.prize || (v.phase === 'ready' && v.finished ? 'All prizes have been drawn' : v.phase === 'result' ? 'The winner is' : 'Lucky draw'), 38);
    buildReels(v.digits);
    cancelAnimationFrame(frame);
    if (v.phase === 'spinning') {
      clearConfetti();
      root.dataset.phase = 'spinning';
      $('.who').textContent = '';
      reels.setAttribute('aria-label', 'Drawing a number');
      stopAt = performance.now() + v.msLeft;
      spin();
    } else if (v.phase === 'result') {
      if (first) celebrated = v.current.id; // the page was opened after the draw: show it, but do not celebrate again
      celebrate();
    } else {
      root.dataset.phase = 'ready';
      clearConfetti();
      $('.who').textContent = '';
      reels.setAttribute('aria-label', 'Waiting for the draw');
      [...reels.children].forEach((r, i) => { r.classList.remove('stopped'); place(i, 0); });
    }
  }
  return {
    update,
    /* Browsers allow sound only after a click, so call this from a click. */
    sound() { audio ||= new (window.AudioContext || window.webkitAudioContext)(); return audio.resume(); },
    mute() { audio?.suspend(); },
  };
};
