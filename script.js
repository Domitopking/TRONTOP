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
})();
