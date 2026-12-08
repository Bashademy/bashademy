/* Bashademy holiday season: popup, snow and Santa hat.
   Runs only from 1 December to 6 January (visitor's local date).
   Add ?holiday=1 to any URL to preview it outside the season. */
(function () {
  'use strict';

  var now = new Date();
  var m = now.getMonth(), d = now.getDate();
  var inSeason = (m === 11) || (m === 0 && d <= 6);
  var forced = /[?&]holiday=1\b/.test(location.search);
  if (!inSeason && !forced) return;

  var root = document.documentElement;
  root.classList.add('is-festive');

  var WA = 'https://wa.me/94701421951?text=' + encodeURIComponent(
    "Hello Bashademy, I'd like to hear about your holiday season offer for small businesses."
  );
  var STORE_KEY = 'bashademyHolidaySeen';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function store(get, val) {
    try {
      if (get) return window.localStorage.getItem(STORE_KEY);
      window.localStorage.setItem(STORE_KEY, val);
    } catch (e) { return null; }
  }
  function todayKey() { return now.getFullYear() + '-' + (m + 1) + '-' + d; }

  var giftIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7h-2.18A3 3 0 0 0 12 3.76 3 3 0 0 0 6.18 7H4a2 2 0 0 0-2 2v2a1 1 0 0 0 1 1h8V7h2v5h8a1 1 0 0 0 1-1V9a2 2 0 0 0-2-2ZM9 7a1 1 0 1 1 1-1v1Zm6 0h-1V6a1 1 0 1 1 1 1ZM3 14v5a2 2 0 0 0 2 2h6v-7Zm10 7h6a2 2 0 0 0 2-2v-5h-8Z"/></svg>';

  /* ---------- Popup ---------- */
  var modal = document.createElement('div');
  modal.className = 'holiday-modal';
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML =
    '<div class="holiday-dialog" role="dialog" aria-modal="true" aria-labelledby="holiday-title" aria-describedby="holiday-desc">' +
      '<div class="holiday-lights" aria-hidden="true">' + new Array(15).join('<i></i>') + '</div>' +
      '<button type="button" class="holiday-close" aria-label="Close holiday offer">&times;</button>' +
      '<span class="holiday-badge">' + giftIcon + 'Holiday season offer</span>' +
      '<h2 id="holiday-title">You run the business.<br><em>We’ll grow it online.</em></h2>' +
      '<p id="holiday-desc">The holidays are your busiest time. Let Bashademy take care of your digital growth while you focus on your customers and day-to-day operations. Small businesses get special festive offers this season.</p>' +
      '<ul class="holiday-list">' +
        '<li>SEO &amp; search visibility</li>' +
        '<li>Social media content &amp; campaigns</li>' +
        '<li>Website improvements &amp; digital marketing</li>' +
      '</ul>' +
      '<div class="holiday-actions">' +
        '<a class="holiday-cta" href="' + WA + '" target="_blank" rel="noopener">Claim your holiday offer <span aria-hidden="true">↗</span></a>' +
        '<button type="button" class="holiday-later">Maybe later</button>' +
      '</div>' +
      '<small class="holiday-note">Limited-time holiday offers. Message us on WhatsApp for details.</small>' +
    '</div>';
  document.body.appendChild(modal);

  var tab = document.createElement('button');
  tab.type = 'button';
  tab.className = 'holiday-tab';
  tab.setAttribute('aria-label', 'Open holiday offer');
  tab.innerHTML = giftIcon + '<span>Holiday offer</span>';
  document.body.appendChild(tab);

  var dialog = modal.querySelector('.holiday-dialog');
  var closeBtn = modal.querySelector('.holiday-close');
  var lastFocus = null;

  function focusables() {
    return dialog.querySelectorAll('a[href],button:not([disabled])');
  }
  function openModal() {
    lastFocus = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    root.classList.add('holiday-open');
    store(false, todayKey());
    setSnow(true);
    setTimeout(function () { closeBtn.focus(); }, 50);
  }
  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    root.classList.remove('holiday-open');
    setSnow(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  closeBtn.addEventListener('click', closeModal);
  modal.querySelector('.holiday-later').addEventListener('click', closeModal);
  modal.querySelector('.holiday-cta').addEventListener('click', function () { setTimeout(closeModal, 150); });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  tab.addEventListener('click', openModal);
  document.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === 'Tab') {
      var f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Show automatically once a day per visitor (always when previewing).
  if (forced || store(true) !== todayKey()) {
    setTimeout(openModal, forced ? 600 : 3500);
  }

  /* ---------- Snow ---------- */
  var canvas, ctx, flakes = [], running = false, heavy = false, W = 0, H = 0, dpr = 1;
  function setSnow(isHeavy) { heavy = isHeavy; if (canvas) fill(); }
  if (reduceMotion || !document.createElement('canvas').getContext) return;

  canvas = document.createElement('canvas');
  canvas.className = 'holiday-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fill();
  }
  function target() {
    var base = W < 680 ? 22 : 45;          // light snow over the page
    return heavy ? base * 3 : base;        // heavier while the popup is open
  }
  function makeFlake(top) {
    return {
      x: Math.random() * W,
      y: top ? -10 : Math.random() * H,
      r: Math.random() * 2.2 + 0.8,
      s: Math.random() * 0.8 + 0.4,
      w: Math.random() * Math.PI * 2,
      o: Math.random() * 0.5 + 0.45
    };
  }
  function fill() {
    var t = target();
    while (flakes.length < t) flakes.push(makeFlake(false));
    if (flakes.length > t) flakes.length = t;
  }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.s; f.w += 0.012; f.x += Math.sin(f.w) * 0.35;
      if (f.y > H + 5) { flakes[i] = makeFlake(true); continue; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = heavy ? 'rgba(255,255,255,' + f.o + ')' : 'rgba(170,205,188,' + f.o + ')';
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener('resize', resize);
  resize();
  if (!running) { running = true; requestAnimationFrame(tick); }
})();
