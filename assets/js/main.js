/* Crux & Beta Film — interacciones del sitio.
   Ajustes rápidos: edita CONFIG. */
(function () {
  'use strict';

  var CONFIG = {
    whatsapp: '528116371072',  // número con lada de país, sin + ni espacios
    metaPixelId: ''            // pega aquí el ID de tu píxel de Meta (solo números) para medir anuncios
  };

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* ---------- Píxel de Meta (solo si hay ID) ---------- */
  function track(evento, datos) {
    if (typeof window.fbq === 'function') window.fbq('track', evento, datos || {});
  }
  if (/^\d{6,}$/.test(CONFIG.metaPixelId)) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', CONFIG.metaPixelId);
    window.fbq('track', 'PageView');
  }

  /* ---------- Enlaces de WhatsApp ---------- */
  var modo = 'm1';
  function waUrl(texto) {
    return 'https://wa.me/' + CONFIG.whatsapp + (texto ? '?text=' + encodeURIComponent(texto) : '');
  }
  function textoModo() { return { m1: 'plan de 1 mes', m3: 'plan de 3 meses', m6: 'plan de 6 meses' }[modo] || 'plan de 1 mes'; }
  function actualizarWa() {
    document.querySelectorAll('[data-wa]').forEach(function (a) {
      a.href = waUrl(a.getAttribute('data-wa').replace('{modo}', textoModo()));
    });
  }
  actualizarWa();
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-wa]');
    if (!a) return;
    track('Contact', { content_name: a.getAttribute('data-track') || 'whatsapp' });
  });

  /* ---------- Encabezado ---------- */
  // Sin escuchar el scroll: un marcador invisible avisa cuando la página deja de estar arriba
  var top = document.getElementById('top');
  if (top && 'IntersectionObserver' in window) {
    var marca = document.createElement('div');
    marca.setAttribute('aria-hidden', 'true');
    marca.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none;visibility:hidden';
    document.body.insertBefore(marca, document.body.firstChild);
    new IntersectionObserver(function (en) { top.classList.toggle('is-scrolled', !en[0].isIntersecting); }).observe(marca);
  }

  /* ---------- Monitor del hero: de LOG a color final ---------- */
  var monitor = document.querySelector('.monitor');
  var heroImg = monitor && monitor.querySelector('.monitor__img');
  function graduar() {
    if (reduceMotion) { monitor.classList.add('is-graded'); return; }
    setTimeout(function () {
      monitor.classList.add('is-grading');
      setTimeout(function () { monitor.classList.add('is-graded'); }, 1800);
    }, 650);
  }
  if (monitor && heroImg) {
    if (heroImg.complete && heroImg.naturalWidth) graduar();
    else { heroImg.addEventListener('load', graduar, { once: true }); heroImg.addEventListener('error', function () { monitor.classList.add('is-graded'); }, { once: true }); }
  }

  // El código de tiempo del monitor corre solo con CSS (ver .tc en main.css).
  // Las animaciones que no están a la vista se pausan para no gastar recursos al hacer scroll.
  if ('IntersectionObserver' in window) {
    var pausa = new IntersectionObserver(function (en) {
      en.forEach(function (e) { e.target.classList.toggle('is-paused', !e.isIntersecting); });
    });
    document.querySelectorAll('.monitor, .qf__cupo').forEach(function (el) { pausa.observe(el); });
  }

  /* ---------- Comparador LOG / final ---------- */
  document.querySelectorAll('.compare').forEach(function (fig) {
    var r = fig.querySelector('.compare__range');
    if (!r) return;
    var set = function () { fig.style.setProperty('--pos', r.value + '%'); };
    r.addEventListener('input', set);
    set();
  });

  /* ---------- Precios: plan de 1, 3 o 6 meses ---------- */
  var toggles = document.querySelectorAll('.toggle__btn');
  toggles.forEach(function (b) {
    b.addEventListener('click', function () {
      modo = b.getAttribute('data-mode');
      toggles.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      document.querySelectorAll('.plan__amount').forEach(function (el) { el.textContent = '$' + el.getAttribute('data-' + modo); });
      document.querySelectorAll('.plan__save').forEach(function (el) { el.textContent = el.getAttribute('data-' + modo) || ''; });
      document.querySelectorAll('[data-show-mode]').forEach(function (el) { el.hidden = el.getAttribute('data-show-mode').split(' ').indexOf(modo) === -1; });
      actualizarWa();
    });
  });

  /* ---------- Bono con fecha límite real: se oculta solo al vencer ---------- */
  document.querySelectorAll('[data-promo-hasta]').forEach(function (el) {
    var p = el.getAttribute('data-promo-hasta').split('-');
    var limite = new Date(+p[0], +p[1] - 1, +p[2], 23, 59, 59);
    if (new Date() <= limite) {
      el.hidden = false;
      var f = el.querySelector('[data-promo-fecha]');
      if (f) f.textContent = (+p[2]) + ' de ' + MESES[+p[1] - 1];
    } else { el.remove(); }
  });

  /* ---------- Mes y año actuales ---------- */
  var hoy = new Date();
  document.querySelectorAll('[data-mes]').forEach(function (el) { el.textContent = MESES[hoy.getMonth()]; });
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = hoy.getFullYear(); });

  /* ---------- Portafolio: filtro + visor ---------- */
  var chips = document.querySelectorAll('.chip[data-filter]');
  var items = Array.prototype.slice.call(document.querySelectorAll('.work__item'));
  var grid = document.getElementById('work-grid');
  var masBtn = document.querySelector('[data-work-more]');
  var expandir = function () { grid.classList.remove('is-collapsed'); if (masBtn) masBtn.hidden = true; };
  if (grid && masBtn && items.length > 12) {
    grid.classList.add('is-collapsed');
    masBtn.hidden = false;
    masBtn.addEventListener('click', function () {
      expandir();
      var siguiente = items[12] && items[12].querySelector('.work__btn');
      if (siguiente) siguiente.focus({ preventScroll: true });
    });
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
      if (f !== 'todo') expandir();
      items.forEach(function (it) { it.hidden = !(f === 'todo' || it.getAttribute('data-cat') === f); });
    });
  });

  var lb = document.getElementById('lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbImg = lb.querySelector('.lightbox__img'), lbCap = lb.querySelector('.lightbox__cap');
    var lista = [], idx = 0;
    var mostrar = function () {
      var b = lista[idx];
      lbImg.src = b.getAttribute('data-full');
      lbImg.alt = b.querySelector('img').alt;
      lbCap.textContent = b.querySelector('img').alt;
    };
    var mover = function (d) { if (!lista.length) return; idx = (idx + d + lista.length) % lista.length; mostrar(); };
    document.querySelectorAll('.work__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        lista = items.filter(function (it) { return !it.hidden; }).map(function (it) { return it.querySelector('.work__btn'); });
        idx = Math.max(0, lista.indexOf(b));
        mostrar();
        lb.showModal();
      });
    });
    lb.querySelector('.lightbox__close').addEventListener('click', function () { lb.close(); });
    lb.querySelector('.lightbox__prev').addEventListener('click', function () { mover(-1); });
    lb.querySelector('.lightbox__next').addEventListener('click', function () { mover(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') mover(-1);
      if (e.key === 'ArrowRight') mover(1);
    });
    lb.addEventListener('close', function () { lbImg.removeAttribute('src'); });
  }

  /* ---------- Videos: un toque reproduce con sonido; solo suena uno a la vez ---------- */
  var clips = Array.prototype.slice.call(document.querySelectorAll('.clip'));
  clips.forEach(function (fig) {
    var v = fig.querySelector('video'), btn = fig.querySelector('.clip__play'), visto = false;
    if (!v || !btn) return;
    v.removeAttribute('controls');
    btn.addEventListener('click', function () {
      v.setAttribute('controls', '');
      var p = v.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    });
    v.addEventListener('play', function () {
      fig.classList.add('is-playing');
      clips.forEach(function (otro) { var ov = otro.querySelector('video'); if (ov && ov !== v && !ov.paused) ov.pause(); });
      if (!visto) { visto = true; track('ViewContent', { content_name: 'video-' + v.getAttribute('data-clip') }); }
    });
  });

  /* ---------- Demo reel a pantalla completa (botón del monitor) ---------- */
  var player = document.getElementById('player');
  if (player && typeof player.showModal === 'function') {
    var pv = player.querySelector('video');
    document.querySelectorAll('[data-reel]').forEach(function (b) {
      b.addEventListener('click', function () {
        clips.forEach(function (otro) { var ov = otro.querySelector('video'); if (ov && !ov.paused) ov.pause(); });
        pv.src = b.getAttribute('data-reel');
        player.showModal();
        var p = pv.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
        track('ViewContent', { content_name: 'video-demo-reel-portada' });
      });
    });
    player.querySelector('.player__close').addEventListener('click', function () { player.close(); });
    player.addEventListener('click', function (e) { if (e.target === player) player.close(); });
    player.addEventListener('close', function () { pv.pause(); pv.removeAttribute('src'); pv.load(); });
  }

  /* ---------- Cotizador: arma el mensaje y abre WhatsApp ---------- */
  var form = document.getElementById('qf');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var necesito = fd.getAll('necesito');
      var cuando = fd.get('cuando');
      var nombre = (fd.get('nombre') || '').toString().trim();
      var negocio = (fd.get('negocio') || '').toString().trim();
      var hint = document.getElementById('qf-hint');
      if (!necesito.length) {
        hint.textContent = 'Elige al menos una opción en “¿Qué necesitas?”.';
        form.querySelector('input[name="necesito"]').focus();
        return;
      }
      var lista = necesito.length > 1 ? necesito.slice(0, -1).join(', ') + ' y ' + necesito[necesito.length - 1] : necesito[0];
      var msg = 'Hola Crux & Beta Film' + (nombre ? ', soy ' + nombre : '') + '. ';
      if (negocio) msg += 'Mi negocio: ' + negocio + '. ';
      msg += 'Necesito ' + lista + '.';
      if (cuando) msg += ' Lo quiero para ' + cuando + '.';
      msg += ' ¿Me pueden cotizar?';
      var url = waUrl(msg);
      hint.textContent = 'Abriendo WhatsApp con tu mensaje. ¿No se abrió? ';
      var a = document.createElement('a');
      a.href = url; a.textContent = 'Toca aquí para enviarlo'; a.rel = 'noopener';
      hint.appendChild(a);
      track('Lead', { content_name: 'cotizador', content_category: necesito.join(', ') });
      window.location.href = url;
    });
  }
})();
