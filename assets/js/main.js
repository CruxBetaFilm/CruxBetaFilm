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

  /* ---------- Avances: los videos se mueven solos, sin sonido ----------
     En computadora se mueven al pasar el mouse; en celular, cuando la tarjeta está a la vista.
     No se activan si la persona pidió menos movimiento o ahorro de datos. */
  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (navigator.connection && navigator.connection.saveData);
  if (!menosMovimiento) {
    var conMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    // El <video> del avance se crea la primera vez que se necesita, para no cargar la página de más.
    var crear = function (frame) {
      var pv = frame.querySelector('.clip__preview');
      if (pv) return pv;
      pv = document.createElement('video');
      pv.className = 'clip__preview';
      pv.muted = true; pv.loop = true; pv.playsInline = true;
      pv.setAttribute('muted', ''); pv.setAttribute('playsinline', ''); pv.setAttribute('disablepictureinpicture', '');
      pv.setAttribute('aria-hidden', 'true'); pv.setAttribute('tabindex', '-1');
      pv.addEventListener('playing', function () { frame.classList.add('is-live'); });
      pv.src = frame.getAttribute('data-preview');
      frame.insertBefore(pv, frame.querySelector('.clip__play'));
      return pv;
    };
    var encender = function (frame) {
      if (frame.closest('.clip').classList.contains('is-playing')) return;
      var p = crear(frame).play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    };
    var apagar = function (frame) {
      frame.classList.remove('is-live');
      var pv = frame.querySelector('.clip__preview');
      if (pv && !pv.paused) pv.pause();
    };
    var vista = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) encender(e.target); else apagar(e.target); });
    }, { threshold: 0.6 }) : null;
    document.querySelectorAll('.clip__frame[data-preview]').forEach(function (frame) {
      frame.querySelector('video').addEventListener('play', function () { apagar(frame); });
      if (conMouse && !frame.hasAttribute('data-auto')) {
        // Arranca solo si el mouse se queda sobre la tarjeta, no cuando pasa por encima al hacer scroll
        var espera = null;
        var armar = function () { clearTimeout(espera); espera = setTimeout(function () { encender(frame); }, 160); };
        frame.addEventListener('mouseenter', armar);
        frame.addEventListener('mousemove', function () { if (!frame.classList.contains('is-live')) armar(); });
        frame.addEventListener('wheel', function () { clearTimeout(espera); }, { passive: true });
        frame.addEventListener('mouseleave', function () { clearTimeout(espera); apagar(frame); });
      } else if (vista) {
        vista.observe(frame);
      }
    });
  }

  /* ---------- Demo reel a pantalla completa (botón del monitor) ---------- */
  var player = document.getElementById('player');
  if (player && typeof player.showModal === 'function') {
    var pv = null;
    document.querySelectorAll('[data-reel]').forEach(function (b) {
      b.addEventListener('click', function () {
        clips.forEach(function (otro) { var ov = otro.querySelector('video'); if (ov && !ov.paused) ov.pause(); });
        if (!pv) {
          pv = document.createElement('video');
          pv.className = 'player__video';
          pv.controls = true; pv.playsInline = true; pv.setAttribute('playsinline', '');
          player.insertBefore(pv, player.firstChild);
        }
        pv.src = b.getAttribute('data-reel');
        player.showModal();
        var p = pv.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
        track('ViewContent', { content_name: 'video-demo-reel-portada' });
      });
    });
    player.querySelector('.player__close').addEventListener('click', function () { player.close(); });
    player.addEventListener('click', function (e) { if (e.target === player) player.close(); });
    player.addEventListener('close', function () { if (pv) { pv.pause(); pv.removeAttribute('src'); pv.load(); } });
  }

  /* ---------- Calculadora: precio de referencia al instante ---------- */
  var form = document.getElementById('qf');
  var referencia = { texto: '', valor: 0 };
  var dinero = function (n) { return '$' + n.toLocaleString('es-MX'); };
  if (form) {
    var cajaReels = document.getElementById('qf-reels');
    var nReels = document.getElementById('qf-reels-n');
    var reels = 1;
    // Planes mensuales: [reels al mes, nombre, fotos, precio]. Mismos precios que la sección de paquetes.
    var planes = [[4, 'Presencia', 15, 7500], [6, 'Impacto', 30, 10900], [9, 'Ecosistema', 50, 15900]];
    var planPara = function (n) {
      for (var i = 0; i < planes.length; i++) { if (n <= planes[i][0]) return planes[i]; }
      return null;
    };
    var calcular = function () {
      var elegidos = Array.prototype.slice.call(form.querySelectorAll('input[name="necesito"]:checked'));
      var piezas = {};
      elegidos.forEach(function (i) { piezas[i.getAttribute('data-pieza')] = parseInt(i.getAttribute('data-desde') || '0', 10); });
      var conPlan = 'plan' in piezas;
      cajaReels.hidden = !('reel' in piezas);
      document.getElementById('qf-reels-label').textContent = conPlan ? '¿Cuántos reels al mes?' : '¿Cuántos reels?';
      nReels.textContent = reels;
      var total = 0, mensual = 0, plan = null, lineas = [], tip = '';
      if (conPlan) {
        plan = planPara('reel' in piezas ? reels : 4);
        if (plan) {
          mensual = plan[3];
          lineas.push(['Plan ' + plan[1] + ': ' + plan[0] + ' reels y ' + plan[2] + ' fotos', dinero(mensual) + ' al mes']);
        } else {
          lineas.push(['Plan con ' + reels + ' reels al mes', 'a la medida']);
          tip = 'Para más de 9 reels al mes armamos un plan a la medida.';
        }
      } else {
        if ('reel' in piezas) {
          total += piezas.reel * reels;
          lineas.push([reels === 1 ? '1 reel' : reels + ' reels', dinero(piezas.reel * reels)]);
          var sugerido = reels >= 3 ? planPara(reels) : null;
          if (sugerido) tip = 'Si son ' + reels + ' reels al mes, te conviene el plan ' + sugerido[1] + ': ' + sugerido[0] + ' reels y ' + sugerido[2] + ' fotos por ' + dinero(sugerido[3]) + ' al mes.';
        }
        if ('foto' in piezas) { total += piezas.foto; lineas.push(['Sesión de fotografía (hasta 15 fotos)', dinero(piezas.foto)]); }
      }
      if ('marca' in piezas) { total += piezas.marca; lineas.push(['Video de marca o corporativo', dinero(piezas.marca)]); }
      if ('spot' in piezas) { total += piezas.spot; lineas.push(['Spot comercial', dinero(piezas.spot)]); }
      if ('evento' in piezas) lineas.push(['Cobertura de evento', 'a la medida']);
      var unicos = ['reel', 'foto', 'marca', 'spot'].filter(function (k) { return k in piezas && !(conPlan && (k === 'reel' || k === 'foto')); }).length;
      if (!tip && !conPlan && (('reel' in piezas && reels <= 2) || 'foto' in piezas) && !('spot' in piezas) && !('marca' in piezas)) {
        tip = '¿Primera vez con nosotros? La sesión de arranque incluye 1 reel y 10 fotos por $3,900.';
      }
      if (!tip && unicos >= 2) tip = 'Si combinas piezas, armamos un paquete con mejor precio.';
      var totalEl = document.getElementById('qf-total');
      var planTxt = plan ? 'plan ' + plan[1] + ' (' + dinero(mensual) + ' al mes)' : '';
      if (!elegidos.length) {
        totalEl.textContent = 'Elige qué necesitas';
        referencia = { texto: '', valor: 0 };
      } else if (total && mensual) {
        totalEl.innerHTML = 'desde ' + dinero(total) + ' <small>+ ' + dinero(mensual) + ' al mes, más IVA</small>';
        referencia = { texto: 'desde ' + dinero(total) + ' más el ' + planTxt, valor: total + mensual };
      } else if (total) {
        totalEl.innerHTML = 'desde ' + dinero(total) + ' <small>MXN + IVA</small>';
        referencia = { texto: 'desde ' + dinero(total) + ' MXN + IVA', valor: total };
      } else if (mensual) {
        totalEl.innerHTML = dinero(mensual) + ' <small>al mes + IVA</small>';
        referencia = { texto: 'el ' + planTxt, valor: mensual };
      } else {
        totalEl.textContent = 'A la medida';
        referencia = { texto: '', valor: 0 };
      }
      var ul = document.getElementById('qf-lines');
      ul.innerHTML = '';
      if (lineas.length > 1 || conPlan) {
        lineas.forEach(function (l) {
          var li = document.createElement('li');
          var x = document.createElement('span'); x.textContent = l[0];
          var y = document.createElement('b'); y.textContent = l[1];
          li.appendChild(x); li.appendChild(y); ul.appendChild(li);
        });
      }
      var tipEl = document.getElementById('qf-tip');
      tipEl.hidden = !tip;
      tipEl.textContent = tip;
    };
    form.addEventListener('change', calcular);
    form.querySelectorAll('[data-qty]').forEach(function (b) {
      b.addEventListener('click', function () {
        reels = Math.min(12, Math.max(1, reels + parseInt(b.getAttribute('data-qty'), 10)));
        calcular();
      });
    });
    calcular();
  }

  /* ---------- Cotizador: arma el mensaje y abre WhatsApp ---------- */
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
      necesito = necesito.map(function (n) { return n === 'reels para redes' ? (reels === 1 ? '1 reel para redes' : reels + ' reels para redes') : n; });
      var lista = necesito.length > 1 ? necesito.slice(0, -1).join(', ') + ' y ' + necesito[necesito.length - 1] : necesito[0];
      var msg = 'Hola Crux & Beta Film' + (nombre ? ', soy ' + nombre : '') + '. ';
      if (negocio) msg += 'Mi negocio: ' + negocio + '. ';
      msg += 'Necesito ' + lista + '.';
      if (cuando) msg += ' Lo quiero para ' + cuando + '.';
      if (referencia.texto) msg += ' En la calculadora de su página me salió ' + referencia.texto + '.';
      msg += ' ¿Me pueden cotizar?';
      var url = waUrl(msg);
      hint.textContent = 'Abriendo WhatsApp con tu mensaje. ¿No se abrió? ';
      var a = document.createElement('a');
      a.href = url; a.textContent = 'Toca aquí para enviarlo'; a.rel = 'noopener';
      hint.appendChild(a);
      track('Lead', { content_name: 'cotizador', content_category: necesito.join(', '), value: referencia.valor, currency: 'MXN' });
      window.location.href = url;
    });
  }
})();
