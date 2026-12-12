/* site.js - DNA Dispensary redesign pitch ("Helix Aura"). No dependencies. Every feature fails closed: without this
   file the page shows everything (html.no-site after 4 s), the gate stays out of the way, and links still work. */
(function () {
  'use strict';
  window.__dna = true;
  var d = document, html = d.documentElement;
  html.classList.remove('no-site');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* ---------- 21+ gate (no visible skip link; on close, focus lands on <main> without a ring) ---------- */
  var gate = $('[data-gate]');
  function focusMain() { var m = $('#main'); if (m) m.focus({ preventScroll: true }); }
  if (gate) {
    var ok = false;
    try { ok = localStorage.getItem('dna-21') === '1'; } catch (e) { ok = html.classList.contains('is-21'); }
    if (!ok) {
      gate.hidden = false;
      d.body.style.overflow = 'hidden';
      var yes = $('[data-gate-yes]', gate);
      setTimeout(function () { if (yes) yes.focus(); }, 50);
      gate.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var f = $$('button', gate).filter(function (b) { return !b.hidden; });
        var i = f.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      });
    }
    $('[data-gate-yes]', gate).addEventListener('click', function () {
      try { localStorage.setItem('dna-21', '1'); } catch (e) {}
      html.classList.add('is-21');
      gate.hidden = true;
      d.body.style.overflow = '';
      focusMain();
    });
    $('[data-gate-no]', gate).addEventListener('click', function () {
      var r = $('[data-gate-refused]', gate); if (r) r.hidden = false;
    });
  }

  /* ---------- header ---------- */
  var hdr = $('[data-hdr]');
  var lastY = -1;
  function onScrollHdr() { var y = window.scrollY; if ((y > 8) !== (lastY > 8) && hdr) hdr.classList.toggle('is-scrolled', y > 8); lastY = y; }

  /* dropdowns: hover on fine pointers, the caret button everywhere, Escape closes */
  var drops = $$('[data-drop]');
  function closeAll(except) { drops.forEach(function (li) { if (li !== except) { li.classList.remove('is-open'); var b = $('[data-drop-btn]', li); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  drops.forEach(function (li) {
    var b = $('[data-drop-btn]', li), t;
    function open() { clearTimeout(t); closeAll(li); li.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); }
    function close() { li.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); }
    b.addEventListener('click', function () { li.classList.contains('is-open') ? close() : open(); });
    li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') open(); });
    li.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') t = setTimeout(close, 200); });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) close(); });
    li.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); b.focus(); } });
  });
  d.addEventListener('click', function (e) { if (!e.target.closest('[data-drop]')) closeAll(); });

  /* drawer (below 1024 px) */
  var drawer = $('[data-drawer]'), scrim = $('[data-scrim]'), opener = $('[data-drawer-open]');
  function setDrawer(on) {
    if (!drawer) return;
    if (on) {
      drawer.hidden = false; scrim.hidden = false;
      requestAnimationFrame(function () { drawer.classList.add('is-on'); scrim.classList.add('is-on'); });
      opener.setAttribute('aria-expanded', 'true');
      d.body.style.overflow = 'hidden';
      setTimeout(function () { var c = $('[data-drawer-close]', drawer); if (c) c.focus(); }, 60);
    } else {
      drawer.classList.remove('is-on'); scrim.classList.remove('is-on');
      opener.setAttribute('aria-expanded', 'false');
      d.body.style.overflow = '';
      setTimeout(function () { if (!drawer.classList.contains('is-on')) { drawer.hidden = true; scrim.hidden = true; } }, reduce ? 0 : 500);
      opener.focus();
    }
  }
  if (opener) opener.addEventListener('click', function () { setDrawer(true); });
  if (drawer) {
    $('[data-drawer-close]', drawer).addEventListener('click', function () { setDrawer(false); });
    scrim.addEventListener('click', function () { setDrawer(false); });
    drawer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setDrawer(false);
      if (e.key === 'Tab') {
        var f = $$('a,button', drawer); var i = f.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024 && drawer.classList.contains('is-on')) setDrawer(false); });
  }

  /* ---------- reveals, photo settles, spray strokes ----------
     threshold 0 and no negative rootMargin (an element only partly on screen still reveals); anything already on
     screen at the first frame is revealed at once; focus inside an unrevealed element finishes it; the fail-safe
     only fires when the observer never delivered (a hidden tab). */
  var reveal = $$('[data-reveal]'), lights = $$('[data-settle]'), sprays = $$('.spray');
  function done(el) {
    if (!el.hasAttribute('data-reveal') || el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    var cs = getComputedStyle(el);
    var t = (parseFloat(cs.transitionDuration) || 1) + (parseFloat(cs.transitionDelay) || 0);
    setTimeout(function () { el.removeAttribute('data-reveal'); el.classList.remove('is-in'); el.style.removeProperty('--d'); }, (t + 0.4) * 1000);
  }
  function show(el) {
    if (el.hasAttribute('data-reveal')) done(el);
    if (el.hasAttribute('data-settle')) el.classList.add('is-settled');
    if (el.classList.contains('spray')) el.classList.add('is-drawn');
  }
  var all = reveal.concat(lights, sprays);
  if (!('IntersectionObserver' in window) || reduce) {
    reveal.forEach(function (el) { el.removeAttribute('data-reveal'); });
    lights.forEach(function (el) { el.classList.add('is-settled'); });
    sprays.forEach(function (el) { el.classList.add('is-drawn'); });
  } else {
    var delivered = false;
    var io = new IntersectionObserver(function (es) {
      delivered = true;
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } });
    }, { threshold: 0 });
    all.forEach(function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      all.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { io.unobserve(el); show(el); } });
    });
    d.addEventListener('focusin', function (e) { var r = e.target.closest && e.target.closest('[data-reveal]'); if (r) done(r); });
    window.addEventListener('load', function () {
      setTimeout(function () { if (!delivered) all.forEach(show); }, 2500);
    });
  }

  /* ---------- lantern: a card is lit where the pointer rests; tilt: category tiles lean toward it ---------- */
  if (!reduce && finePointer) {
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var el = e.target.closest && e.target.closest('[data-lantern]');
      if (el) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }
      var tl = e.target.closest && e.target.closest('[data-tilt]');
      if (tl) {
        var b = tl.getBoundingClientRect();
        var px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
        tl.style.setProperty('--ry', (px * 9).toFixed(2) + 'deg');
        tl.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
      }
    }, { passive: true });
    $$('[data-tilt]').forEach(function (tl) {
      tl.addEventListener('pointerleave', function () { tl.style.setProperty('--rx', '0deg'); tl.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- scroll: framed pictures drift against the scroll (individual translate, never transform), the hero
     film eases back, the brand rows drift in opposite directions ---------- */
  var depth = reduce ? [] : $$('[data-depth]');
  var hero = $('[data-hero]'), heroMedia = hero && $('.hero__media', hero), heroCopy = hero && $('[data-hero-copy]', hero);
  var rows = reduce ? [] : $$('[data-drift]').map(function (row) { return { row: row, track: $('.brands__track', row), dir: parseFloat(row.getAttribute('data-drift')) || 1 }; });
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = innerHeight;
    depth.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var k = parseFloat(el.getAttribute('data-depth')) || 0;
      var c = r.top + r.height / 2 - vh / 2;
      el.style.translate = '0 ' + (c * k).toFixed(1) + 'px';
    });
    if (hero && !reduce) {
      var hr = hero.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -hr.top / hr.height));
      if (heroMedia) { heroMedia.style.scale = String(1 + p * 0.06); heroMedia.style.filter = p > 0 ? 'brightness(' + (1 - p * 0.4).toFixed(3) + ')' : ''; }
      if (heroCopy) { heroCopy.style.translate = '0 ' + (p * 60).toFixed(1) + 'px'; heroCopy.style.opacity = String(1 - p * 0.85); }
    }
    rows.forEach(function (o) {
      var r = o.row.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var copyW = o.track.scrollWidth / 3;
      var prog = (vh - r.top) / (vh + r.height) - 0.5;
      o.track.style.setProperty('--x', (-copyW + o.dir * prog * 520).toFixed(1) + 'px');
    });
  }
  function onScroll() { onScrollHdr(); if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- hero film: tier by width, phone cut on narrow portrait screens, starts after load, pausable ---------- */
  var film = $('[data-film]');
  var filmBtn = $('[data-film-toggle]');
  if (film) {
    var cfg = {};
    try { cfg = JSON.parse(film.getAttribute('data-film')); } catch (e) {}
    var phone = cfg.phone && innerWidth < 760 && innerHeight > innerWidth;
    var need = innerWidth * (window.devicePixelRatio || 1);
    var tiers = (cfg.tiers || []).slice().sort(function (a, b) { return a.w - b.w; });
    var pick = phone ? cfg.phone : (tiers.filter(function (t) { return t.w >= need * 0.9; })[0] || tiers[tiers.length - 1]);
    if (pick && !reduce) {
      if (phone && cfg.phone.poster) film.poster = cfg.phone.poster;
      var tryPlay = function () { var pr = film.play(); if (pr && pr.catch) pr.catch(function () {}); };
      var start = function () {
        film.src = pick.src;
        film.addEventListener('playing', function () { film.classList.add('is-on'); }, { once: true });
        tryPlay();
      };
      if (d.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
      var vio = 'IntersectionObserver' in window && new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (filmBtn && filmBtn.getAttribute('aria-pressed') === 'true') return; if (!film.src) return; if (e.isIntersecting) tryPlay(); else film.pause(); });
      });
      if (vio) vio.observe(film);
      if (filmBtn) filmBtn.addEventListener('click', function () {
        var paused = filmBtn.getAttribute('aria-pressed') === 'true';
        if (paused) { tryPlay(); filmBtn.setAttribute('aria-pressed', 'false'); filmBtn.setAttribute('aria-label', 'Pause background film'); }
        else { film.pause(); filmBtn.setAttribute('aria-pressed', 'true'); filmBtn.setAttribute('aria-label', 'Play background film'); }
      });
    } else if (filmBtn) { filmBtn.hidden = true; }
  } else if (filmBtn) { filmBtn.hidden = true; }

  /* ---------- footer wordmark: the shine runs only while it is on screen, never under reduced motion ---------- */
  var shine = $('[data-shine]');
  if (shine && !reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { shine.classList.toggle('is-live', e.isIntersecting); }); }).observe(shine);
  }

  /* ---------- tabs (popular rails) ---------- */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[data-tab]', list);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = d.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (n === null) return;
        e.preventDefault();
        select(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
  });

  /* ---------- shelf filters: one choice per group (type, plant type, category) ---------- */
  var bar = $('[data-filters]'), shelf = $('[data-filter-list]');
  if (bar && shelf) {
    var state = {};
    var countEl = $('[data-filter-count]', bar);
    var cards = $$('.pcard', shelf);
    var attr = { sub: 'data-sub', gen: 'data-gen', cat: 'data-cat' };
    function apply() {
      var n = 0;
      cards.forEach(function (c) {
        var showIt = Object.keys(state).every(function (k) { return !state[k] || c.getAttribute(attr[k]) === state[k]; });
        c.hidden = !showIt;
        if (showIt) n++;
      });
      if (countEl) countEl.textContent = 'Showing ' + n + ' of ' + cards.length + ' items';
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      var k = b.getAttribute('data-key');
      state[k] = b.getAttribute('data-filter');
      $$('[data-key="' + k + '"]', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      apply();
    });
    apply();
  }

  /* ---------- today's hours, in the store's own time zone (America/Chicago) ---------- */
  var dayName = '';
  try { dayName = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/Chicago' }).format(new Date()).toLowerCase(); } catch (e) {}
  if (dayName) {
    var todayRow = null;
    $$('.hours__row').forEach(function (r) { if (r.getAttribute('data-day') === dayName) { r.classList.add('is-today'); todayRow = r; } });
    var td = $('[data-today]');
    if (td && todayRow) {
      td.textContent = 'Open today, ' + $('dd', todayRow).textContent;
      var sub = $('[data-today-sub]');
      if (sub) sub.textContent = 'Saint Paul time';
    }
  }

  /* ---------- article contents: mark the section in view ---------- */
  var toc = $$('.art__toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {};
    toc.forEach(function (a) { var id = decodeURIComponent(a.getAttribute('href').slice(1)); if (d.getElementById(id)) map[id] = a; });
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && map[e.target.id]) { toc.forEach(function (a) { a.classList.remove('is-cur'); }); map[e.target.id].classList.add('is-cur'); } });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { tio.observe(d.getElementById(id)); });
  }
})();
