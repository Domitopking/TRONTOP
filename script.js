/* ============================================================
   TRONTOP — script (estilo gatyo)
   ============================================================ */

(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- 1. Acento guardado ---------- */
  try {
    var saved = localStorage.getItem('trontop-accent');
    if (saved && /^(red|crimson|amber|violet|cyan|mint|pink)$/.test(saved)) {
      document.documentElement.setAttribute('data-accent', saved);
    }
  } catch (e) {}

  /* ---------- 2. Preloader ---------- */
  (function preloader() {
    var root = $('#pre');
    if (!root) return;
    var num = $('#pre-n', root);
    var bar = $('#pre-b', root);
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var DUR = still ? 0 : 700;
    var t0 = performance.now();
    var ready = false;
    var done = false;

    function out() {
      if (done) return;
      done = true;
      root.classList.add('out');
      setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); }, still ? 0 : 750);
    }
    window.__trontopReady = function () { ready = true; };

    function tick(now) {
      if (done) return;
      var k = Math.min(1, (now - t0) / (DUR || 1));
      var v = Math.floor(k * (ready ? 100 : 99));
      if (num) num.textContent = ('00' + v).slice(-3);
      if (bar) bar.style.transform = 'scaleX(' + v / 100 + ')';
      if (k >= 1 && ready) out();
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(out, 3200); // failsafe: nunca bloquear la página
  })();

  /* ---------- 3. Revelado al hacer scroll ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) e.target.classList.add('in');
    });
  }, { threshold: 0.22, rootMargin: '0px 0px -8% 0px' });
  $$('[data-rv]').forEach(function (el) { io.observe(el); });

  /* ---------- 4. Hero: letras (retraso por CSS) ---------- */
  $$('.hero-ch').forEach(function (el, i) {
    el.style.animationDelay = (0.12 + i * 0.07) + 's';
  });

  /* Repetir el ensamblaje al hacer clic en el titulo */
  var heroWord = $('.hero-word');
  if (heroWord) {
    heroWord.addEventListener('click', function () {
      $$('.hero-ch', heroWord).forEach(function (ch) {
        ch.style.animation = 'none';
        void ch.offsetWidth; /* forzar reflow */
        ch.style.animation = '';
      });
    });
  }

  /* ---------- 5. HUD: escena activa + riel ---------- */
  var scenes = $$('.scene');
  var slate = $('#hud-slate');
  var railLinks = $$('.rail a');

  var sceneIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var label = e.target.getAttribute('data-scene');
      if (slate && label) slate.textContent = 'SC.' + label + ' / HERO'.replace('HERO', '').trim() || 'SC.' + label;
      if (slate && label) slate.textContent = 'SC.' + label + ' / ' + e.target.querySelector('.slate')?.textContent.replace(/SC\.\d+ \/ /, '').trim();
      railLinks.forEach(function (a) {
        a.removeAttribute('aria-current');
        if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true');
      });
    });
  }, { threshold: 0.5 });
  scenes.forEach(function (s) { sceneIO.observe(s); });

  /* ---------- 6. Galería: pestañas ---------- */
  var tabs = $$('.gal-tabs button');
  var frames = $$('.gal-frame');
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.setAttribute('aria-current', t === tab ? 'true' : 'false'); });
      frames.forEach(function (f, j) {
        f.setAttribute('aria-hidden', j === i ? 'false' : 'true');
      });
    });
  });

  /* ---------- 7. Acentos ---------- */
  $$('.dots button').forEach(function (b) {
    b.addEventListener('click', function () {
      var accent = b.getAttribute('data-accent');
      document.documentElement.setAttribute('data-accent', accent);
      try { localStorage.setItem('trontop-accent', accent); } catch (e) {}
      $$('.dots button').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
    });
  });

  /* ---------- 8. Notificar listo al preloader ---------- */
  window.dispatchEvent(new Event('load'));
  if (window.__trontopReady) window.__trontopReady();

  /* Segunda notificación al terminar todo el CSS */
  window.addEventListener('DOMContentLoaded', function () {
    if (window.__trontopReady) window.__trontopReady();
  });

  /* ---------- 9. Fondo cósmico: estrellas y meteoritos ---------- */
  (function () {
    var starsBox = $('#stars');
    var meteorBox = $('#meteors');
    if (!starsBox || !meteorBox) return;

    function makeStars() {
      var w = window.innerWidth, h = window.innerHeight;
      var count = Math.min(220, Math.floor((w * h) / 6500));
      var frag = document.createDocumentFragment();
      for (var i = 0; i < count; i++) {
        var s = document.createElement('span');
        var sparkle = (i % 11 === 0);
        s.className = 'star' + (sparkle ? ' star--sparkle' : '');
        var size = sparkle ? (5 + Math.random() * 4) : (1.2 + Math.random() * 1.6);
        s.style.width = s.style.height = size.toFixed(1) + 'px';
        s.style.left = (Math.random() * 100).toFixed(2) + '%';
        s.style.top = (Math.random() * 100).toFixed(2) + '%';
        s.style.setProperty('--tw', (2.5 + Math.random() * 4).toFixed(2) + 's');
        s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
        frag.appendChild(s);
      }
      starsBox.appendChild(frag);
    }
    makeStars();

    /* Constelaciones: estrellas unidas por lineas */
    var SVGNS = 'http://www.w3.org/2000/svg';
    var CONSTELLATIONS = [
      [[8, 22], [13, 14], [19, 17], [16, 26], [10, 29]],
      [[72, 12], [78, 8], [85, 15], [80, 22], [73, 20]],
      [[50, 70], [57, 64], [64, 68], [60, 76], [52, 74]]
    ];
    function buildConstellations() {
      var svg = $('#constellations');
      if (!svg) return;
      CONSTELLATIONS.forEach(function (pts) {
        var line = document.createElementNS(SVGNS, 'polyline');
        line.setAttribute('class', 'const-line');
        line.setAttribute('points', pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' '));
        svg.appendChild(line);
        pts.forEach(function (p) {
          var s = document.createElement('span');
          s.className = 'star star--sparkle';
          s.style.width = s.style.height = '8px';
          s.style.left = p[0] + '%';
          s.style.top = p[1] + '%';
          s.style.setProperty('--tw', '3s');
          s.style.animationDelay = (Math.random() * 2).toFixed(2) + 's';
          starsBox.appendChild(s);
        });
      });
    }
    buildConstellations();
    window.addEventListener('resize', function () {
      if (starsBox.children.length === 0) makeStars();
    });

    var active = 0;
    function spawnMeteor() {
      if (active >= 10) return;
      var m = document.createElement('span');
      m.className = 'meteor';
      var dur = 1.2 + Math.random() * 1.3;
      var rot = -(25 + Math.random() * 15);
      var tx = -(50 + Math.random() * 40);
      var ty = 35 + Math.random() * 45;
      m.style.setProperty('--y', (Math.random() * 55).toFixed(1) + '%');
      m.style.setProperty('--w', (110 + Math.random() * 130).toFixed(0) + 'px');
      m.style.setProperty('--rot', rot.toFixed(0) + 'deg');
      m.style.setProperty('--tx', tx.toFixed(0) + 'vw');
      m.style.setProperty('--ty', ty.toFixed(0) + 'vh');
      m.style.setProperty('--dur', dur.toFixed(2) + 's');
      m.style.setProperty('--delay', (Math.random() * 0.6).toFixed(2) + 's');
      m.addEventListener('animationend', function () {
        if (m.parentNode) m.parentNode.removeChild(m);
        active--;
      });
      meteorBox.appendChild(m);
      active++;
    }
    setInterval(spawnMeteor, 950 + Math.random() * 950);
    spawnMeteor();
  })();

  /* ---------- 10. Interruptor de animaciones (✦) ---------- */
  var animToggle = $('#anim-toggle');
  if (animToggle) {
    var animOn = true;
    try { animOn = localStorage.getItem('trontop-anim') !== 'off'; } catch (e) {}
    document.documentElement.classList.toggle('anim-off', !animOn);
    animToggle.setAttribute('aria-pressed', animOn ? 'true' : 'false');
    animToggle.addEventListener('click', function () {
      animOn = !animOn;
      document.documentElement.classList.toggle('anim-off', !animOn);
      animToggle.setAttribute('aria-pressed', animOn ? 'true' : 'false');
      try { localStorage.setItem('trontop-anim', animOn ? 'on' : 'off'); } catch (e) {}
    });
  }
})();
