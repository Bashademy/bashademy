/* Bashademy Learn: builds the video library from videos.js */
(function () {
  'use strict';
  var CHANNEL = 'https://www.youtube.com/@Bashademy';
  var list = (window.BASHADEMY_VIDEOS || []).map(function (v) {
    var id = v.id || parseId(v.video || '');
    return id ? {
      id: id, title: v.title || 'Untitled video', category: (v.category || 'Tutorials').trim(),
      duration: v.duration || '', date: v.date || '', description: v.description || ''
    } : null;
  }).filter(Boolean);

  function parseId(url) {
    var m = String(url).match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(url) ? url : '';
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function niceDate(d) {
    var t = Date.parse(d); if (isNaN(t)) return '';
    return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  var grid = document.getElementById('learn-grid');
  var filters = document.getElementById('learn-filters');
  var empty = document.getElementById('learn-empty');
  var count = document.getElementById('learn-count');
  if (!grid) return;

  if (!list.length) { empty.hidden = false; filters.hidden = true; grid.hidden = true; return; }
  if (count) count.textContent = list.length + (list.length === 1 ? ' video' : ' videos');

  // Category filters
  var cats = [];
  list.forEach(function (v) { if (cats.indexOf(v.category) < 0) cats.push(v.category); });
  var active = 'All';
  function drawFilters() {
    if (cats.length < 2) { filters.hidden = true; return; }
    filters.innerHTML = '';
    ['All'].concat(cats).forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'learn-filter'; b.textContent = c;
      b.setAttribute('aria-pressed', String(c === active));
      b.addEventListener('click', function () { active = c; drawFilters(); drawGrid(); });
      filters.appendChild(b);
    });
  }
  function drawGrid() {
    grid.innerHTML = list.filter(function (v) { return active === 'All' || v.category === active; }).map(function (v) {
      var meta = [niceDate(v.date)].filter(Boolean).join(' · ');
      return '<a class="learn-card" href="https://www.youtube.com/watch?v=' + v.id + '" data-video="' + v.id + '" data-title="' + esc(v.title) + '" target="_blank" rel="noopener">' +
        '<div class="learn-thumb"><img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">' +
        (v.duration ? '<span class="learn-time">' + esc(v.duration) + '</span>' : '') + '</div>' +
        '<div class="learn-body"><span class="learn-cat">' + esc(v.category) + '</span><h3>' + esc(v.title) + '</h3>' +
        (v.description ? '<p>' + esc(v.description) + '</p>' : '') + (meta ? '<small>' + meta + '</small>' : '') + '</div></a>';
    }).join('');
  }
  drawFilters(); drawGrid();

  // Structured data so search engines can show the videos
  var ld = {
    '@context': 'https://schema.org', '@type': 'ItemList',
    itemListElement: list.map(function (v, i) {
      var item = { '@type': 'VideoObject', name: v.title, description: v.description || v.title,
        thumbnailUrl: 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg',
        embedUrl: 'https://www.youtube.com/embed/' + v.id, contentUrl: 'https://www.youtube.com/watch?v=' + v.id };
      if (v.date) item.uploadDate = v.date;
      return { '@type': 'ListItem', position: i + 1, item: item };
    })
  };
  var s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);

  // Player (plays on the page; videos load only when clicked, so the page stays fast)
  var player = document.createElement('div');
  player.className = 'learn-player';
  player.setAttribute('role', 'dialog'); player.setAttribute('aria-modal', 'true'); player.setAttribute('aria-label', 'Video player');
  player.innerHTML = '<button type="button" class="learn-player-close" aria-label="Close video">&times;</button>' +
    '<div class="learn-player-box"><div class="learn-player-frame"></div>' +
    '<div class="learn-player-bar"><strong></strong><a href="' + CHANNEL + '?sub_confirmation=1" target="_blank" rel="noopener">Subscribe on YouTube ↗</a></div></div>';
  document.body.appendChild(player);
  var frame = player.querySelector('.learn-player-frame');
  var lastFocus = null;
  function openPlayer(id, title) {
    lastFocus = document.activeElement;
    frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1" title="' + esc(title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
    player.querySelector('strong').textContent = title;
    player.classList.add('is-open');
    player.querySelector('.learn-player-close').focus();
  }
  function closePlayer() {
    player.classList.remove('is-open'); frame.innerHTML = '';
    if (lastFocus) lastFocus.focus();
  }
  grid.addEventListener('click', function (e) {
    var card = e.target.closest('[data-video]');
    if (!card || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); openPlayer(card.getAttribute('data-video'), card.getAttribute('data-title'));
  });
  player.addEventListener('click', function (e) { if (e.target === player) closePlayer(); });
  player.querySelector('.learn-player-close').addEventListener('click', closePlayer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && player.classList.contains('is-open')) closePlayer(); });
})();
