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

  /* ---------- Portada: video de fondo a pantalla completa ---------- */
  // Qué proyecto se ve en cada momento del video: [segundo en que entra la toma, nombre, detalle].
  // Si cambias los videos de assets/video/portada/, actualiza aquí los segundos.
  var CREDITOS = {
    escritorio: [
      [0, 'Alpino Chipinque', 'Frontenis 2026'],
      [4.0, 'La Pastelería de Gerónimo', 'Video de marca'],
      [6.12, 'Alpino Chipinque', 'Frontenis 2026'],
      [10.0, 'Animación 3D', 'Producto'],
      [12.71, 'Alpino Chipinque', 'Frontenis 2026'],
      [16.96, 'Animación 3D', 'Escenario']
    ],
    movil: [
      [0, 'Spot de producto', 'Marca de quesos'],
      [2.12, 'Alpino Chipinque', 'Frontenis 2026'],
      [6.12, 'Video de producto', 'Demo reel'],
      [7.92, 'Alpino Chipinque', 'Frontenis 2026'],
      [11.21, 'Reel para restaurante', 'Comida para redes'],
      [13.21, 'Reel de estilo de vida', 'Demo reel']
    ]
  };
  var hero = document.querySelector('.hero');
  var fondo = hero && hero.querySelector('.hero__video');
  var credito = hero && hero.querySelector('.visor__credito');
  // Celular o tablet en vertical usa el video vertical; pantallas horizontales, el horizontal
  var vertical = window.matchMedia('(orientation: portrait)');
  function version() { return vertical.matches ? 'movil' : 'escritorio'; }
  var toma = -1;
  function mostrarCredito(i) {
    var c = CREDITOS[version()][i];
    if (!credito || !c || i === toma) return;
    toma = i;
    var b = document.createElement('b');
    b.textContent = c[1];
    credito.textContent = '';
    credito.appendChild(b);
    credito.appendChild(document.createTextNode(' ' + c[2]));
    if (credito.animate && !reduceMotion) credito.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
  }
  if (hero) mostrarCredito(0);

  // Sin video si la persona pidió menos movimiento, ahorro de datos o tiene conexión lenta: se queda la foto
  var red = navigator.connection || {};
  var sinVideo = reduceMotion || red.saveData || /2g|3g/.test(red.effectiveType || '');
  var portadaVisible = true;
  var cargado = false;
  function reproducirFondo() {
    if (!cargado || !portadaVisible) return;
    var p = fondo.play();
    if (p && p.catch) p.catch(function () {});  // modo de bajo consumo u otro bloqueo: queda la foto
  }
  function cargarFondo() {
    var src = fondo.getAttribute('data-' + version());
    if (fondo.getAttribute('src') === src) return;
    fondo.classList.remove('is-on');
    toma = -1;
    mostrarCredito(0);
    fondo.src = src;
    cargado = true;
    reproducirFondo();
  }
  if (fondo && !sinVideo) {
    fondo.addEventListener('playing', function () { fondo.classList.add('is-on'); });
    fondo.addEventListener('timeupdate', function () {
      var lista = CREDITOS[version()], i = lista.length - 1;
      while (i > 0 && fondo.currentTime < lista[i][0]) i--;
      mostrarCredito(i);
    });
    // El video baja cuando la página ya cargó y está en calma. La foto de portada es su primer cuadro,
    // así que la espera no se nota y la carga inicial queda libre.
    var arrancar = function () {
      if (window.requestIdleCallback) window.requestIdleCallback(cargarFondo, { timeout: 1200 });
      else setTimeout(cargarFondo, 300);
    };
    if (document.readyState === 'complete') arrancar();
    else window.addEventListener('load', arrancar, { once: true });
  }
  if (hero && vertical.addEventListener) {
    vertical.addEventListener('change', function () {
      if (cargado) cargarFondo();
      else { toma = -1; mostrarCredito(0); }
    });
  }

  // El código de tiempo del visor corre solo con CSS (ver .tc en main.css).
  // Lo que no está a la vista se pausa para no gastar batería ni recursos al hacer scroll.
  if ('IntersectionObserver' in window) {
    var pausa = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        e.target.classList.toggle('is-paused', !e.isIntersecting);
        if (e.target === hero && fondo) {
          portadaVisible = e.isIntersecting;
          if (portadaVisible) reproducirFondo(); else fondo.pause();
        }
      });
    });
    document.querySelectorAll('.hero, .qf__cupo').forEach(function (el) { pausa.observe(el); });

    // El botón flotante de WhatsApp aparece cuando los botones de la portada ya no se ven
    var flotante = document.querySelector('.wa-float');
    var accionesHero = document.querySelector('.hero__actions');
    if (flotante && accionesHero) {
      new IntersectionObserver(function (en) { flotante.classList.toggle('is-oculto', en[0].isIntersecting); }).observe(accionesHero);
    }
  } else {
    var f = document.querySelector('.wa-float');
    if (f) f.classList.remove('is-oculto');
  }

  /* ---------- Sala: haz del proyector, polvo y grano de película ---------- */
  // La página es una sala oscura: la luz entra desde arriba a la derecha, como el proyector detrás del
  // público, y cae en diagonal con polvo flotando; encima, grano de película. Todo se pinta en un solo
  // canvas de baja resolución (la GPU lo agranda) 12 veces por segundo, como la película. Mientras haces
  // scroll el cuadro se queda quieto, y mientras la portada cubre la pantalla, la sala no se dibuja.
  var sala = document.querySelector('.sala');
  var lienzo = sala && sala.querySelector('.sala__lienzo');
  if (lienzo && lienzo.getContext) {
    var lx = lienzo.getContext('2d');
    var estilo = getComputedStyle(document.documentElement);
    var luzAlfa = parseFloat(estilo.getPropertyValue('--sala-luz')) || 1;
    var granoAlfa = parseFloat(estilo.getPropertyValue('--sala-grano')) || .32;
    var bajoConsumo = navigator.deviceMemory && navigator.deviceMemory <= 2;
    var quieta = reduceMotion || bajoConsumo;       // un solo cuadro, sin movimiento
    var heroCubre = !!hero;                         // al cargar, la portada tapa la sala
    var haz = document.createElement('canvas');     // el haz se dibuja una vez y se reutiliza
    var mota = document.createElement('canvas');    // una mota de polvo, para estamparla
    var tiles = [], motas = [];
    var W = 0, H = 0, escala = 1, fx = 0, fy = 0, montada = '', timer = 0, cuadro = 0, ultimoScroll = 0;
    var t0 = performance.now();

    // De dónde nace la luz (fracción de la pantalla), cuántos grados se inclina desde la vertical hacia la
    // izquierda, qué tan abierta es (medio ángulo), hasta dónde llega (veces el alto) y cuánto polvo hay
    function geometria() {
      var v = innerWidth < innerHeight;
      return { fx: v ? .9 : .74, fy: v ? -.07 : -.16, eje: v ? 17 : 22, abre: v ? 15 : 13, largo: v ? 1.15 : 1.35, motas: bajoConsumo ? 8 : (v ? 18 : 30) };
    }

    // Haz: cono de luz con bordes suaves y rayos tenues que se apaga con la distancia.
    // Cubre de -12% a 112% del ancho para que el vaivén nunca muestre su orilla.
    function dibujarHaz(g) {
      var k = 1 / 3, cw = Math.max(2, Math.round(W * 1.24 * k)), ch = Math.max(2, Math.round(H * k));
      haz.width = cw;
      haz.height = ch;
      var c = haz.getContext('2d');
      if (!c.createConicGradient) return;
      var px = (fx + W * .12) * k, py = fy * k;
      var eje = (90 + g.eje) * Math.PI / 180;      // en el canvas 0 apunta a la derecha y 90° hacia abajo
      var abre = g.abre * Math.PI / 180;
      var cono = c.createConicGradient(eje - abre * 2, px, py);
      for (var i = 0; i <= 48; i++) {
        var u = i / 24 - 1;                           // -1 a 1 a lo ancho del haz
        var borde = Math.min(1, Math.max(0, (.92 - Math.abs(u)) / .5));
        borde = borde * borde * (3 - 2 * borde);
        var rayos = 1 + .1 * Math.sin(u * 9.4 + 1.3) + .05 * Math.sin(u * 23 + .4);
        cono.addColorStop((u + 1) * abre * 2 / (Math.PI * 2), 'rgba(242,242,242,' + (.17 * borde * rayos).toFixed(4) + ')');
      }
      cono.addColorStop(Math.min(1, abre * 4 / (Math.PI * 2) + .001), 'rgba(242,242,242,0)');
      cono.addColorStop(1, 'rgba(242,242,242,0)');
      c.fillStyle = cono;
      c.fillRect(0, 0, cw, ch);
      c.globalCompositeOperation = 'destination-in';
      var lejos = c.createRadialGradient(px, py, 0, px, py, ch * g.largo);
      lejos.addColorStop(0, 'rgba(0,0,0,1)');
      lejos.addColorStop(.25, 'rgba(0,0,0,.88)');
      lejos.addColorStop(.5, 'rgba(0,0,0,.5)');
      lejos.addColorStop(.78, 'rgba(0,0,0,.16)');
      lejos.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = lejos;
      c.fillRect(0, 0, cw, ch);
      c.globalCompositeOperation = 'source-over';
      var bx = px - Math.tan(g.eje * Math.PI / 180) * -py;   // brillo tenue donde la luz entra por arriba
      var brillo = c.createRadialGradient(bx, 0, 0, bx, 0, ch * .3);
      brillo.addColorStop(0, 'rgba(242,242,242,.05)');
      brillo.addColorStop(1, 'rgba(242,242,242,0)');
      c.fillStyle = brillo;
      c.fillRect(0, 0, cw, ch);
    }

    function crearMota() {
      mota.width = mota.height = 32;
      var c = mota.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, 'rgba(242,242,242,1)');
      g.addColorStop(.38, 'rgba(242,242,242,.4)');
      g.addColorStop(.7, 'rgba(242,242,242,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 32, 32);
    }

    // Polvo dentro del haz: sube despacio y entra y sale de la luz
    function crearPolvo(g) {
      motas = [];
      var intentos = 0;
      while (motas.length < g.motas && intentos++ < 400) {
        var t = .1 + Math.pow(Math.random(), 1.3) * .72;     // más polvo cerca de la luz
        var dist = t * H * g.largo;
        var ang = (g.eje + (Math.random() * 2 - 1) * g.abre * .7) * Math.PI / 180;
        var x = fx - Math.sin(ang) * dist, y = fy + Math.cos(ang) * dist;
        if (y < 12 || y > H - 12 || x < 0 || x > W) continue;
        var cerca = Math.random() < .4;                      // algunas pasan cerca de la cámara: más grandes y suaves
        var dur = (cerca ? 13 : 19) + Math.random() * 13;
        motas.push({
          x: x, y: y, dur: dur, fase: Math.random() * dur,
          s: cerca ? 3.5 + Math.random() * 4 : 1.4 + Math.random() * 1.8,
          dx: (Math.random() * 2 - 1) * (cerca ? 70 : 34),
          dy: -(18 + Math.random() * (cerca ? 100 : 56)),
          a: (cerca ? .46 : .85) * (1 - t * .6)
        });
      }
    }

    // Grano: 4 cuadros de ruido de 128 px que se repiten en mosaico con un desfase distinto cada vez
    function crearGrano() {
      for (var n = 0; n < 4; n++) {
        var t = document.createElement('canvas');
        t.width = t.height = 128;
        var tc = t.getContext('2d');
        var img = tc.createImageData(128, 128), d = img.data;
        for (var p = 0; p < d.length; p += 4) {
          d[p] = d[p + 1] = d[p + 2] = 242;
          d[p + 3] = Math.pow(Math.random(), 6) * 100;   // la mayoría casi invisibles, pocos puntos claros
        }
        tc.putImageData(img, 0, 0);
        tiles.push(lx.createPattern(t, 'repeat'));
      }
    }

    function pintarSala(ahora) {
      var t = (ahora - t0) / 1000, k = 1 / escala;
      lx.setTransform(1, 0, 0, 1, 0, 0);
      lx.globalAlpha = 1;
      lx.clearRect(0, 0, lienzo.width, lienzo.height);
      // el haz se mece muy despacio y respira como la lámpara del proyector
      var giro = Math.sin(t * Math.PI * 2 / 52) * 1.4 * Math.PI / 180;
      var respira = 1 - .06 * (1 - Math.cos(t * Math.PI * 2 / 11)) - .025 * (1 - Math.cos(t * Math.PI * 2 / 4.3));
      lx.setTransform(k, 0, 0, k, 0, 0);
      lx.translate(fx, fy);
      lx.rotate(giro);
      lx.translate(-fx, -fy);
      lx.globalAlpha = luzAlfa * respira;
      lx.drawImage(haz, -W * .12, 0, W * 1.24, H);
      lx.setTransform(k, 0, 0, k, 0, 0);
      for (var i = 0; i < motas.length; i++) {
        var m = motas[i], p = ((t + m.fase) % m.dur) / m.dur;
        var env = p < .2 ? p / .2 : (p > .8 ? (1 - p) / .2 : 1);
        lx.globalAlpha = luzAlfa * m.a * env;
        lx.drawImage(mota, m.x + m.dx * p - m.s / 2, m.y + m.dy * p - m.s / 2, m.s, m.s);
      }
      if (tiles.length) {
        var ox = (Math.random() * 128) | 0, oy = (Math.random() * 128) | 0;
        lx.setTransform(1, 0, 0, 1, -ox, -oy);
        lx.globalAlpha = granoAlfa;
        lx.fillStyle = tiles[cuadro = (cuadro + 1) % tiles.length];
        lx.fillRect(ox, oy, lienzo.width, lienzo.height);
      }
      lx.setTransform(1, 0, 0, 1, 0, 0);
      lx.globalAlpha = 1;
    }

    function correr() {
      timer = setTimeout(correr, 83);
      if (performance.now() - ultimoScroll > 160) pintarSala(performance.now());   // quieta mientras haces scroll
    }

    function actualizarSala() {
      var activa = !document.hidden && !heroCubre;
      sala.classList.toggle('is-oculta', heroCubre);
      if (!heroCubre) sala.classList.add('is-on');      // la luz sube la primera vez que se ve
      if (activa && !quieta && !timer) correr();
      if (!activa && timer) { clearTimeout(timer); timer = 0; }
    }

    function montarSala() {
      // solo se rehace si cambia el ancho o la orientación (no con la barra del navegador del celular)
      var clave = innerWidth + (innerWidth < innerHeight ? 'v' : 'h');
      if (clave === montada) return;
      montada = clave;
      W = lienzo.clientWidth;
      H = lienzo.clientHeight;
      escala = W > 1000 ? 1.5 : (W > 600 ? 1.25 : 1);   // tamaño del grano en px CSS
      lienzo.width = Math.max(1, Math.round(W / escala));
      lienzo.height = Math.max(1, Math.round(H / escala));
      var g = geometria();
      fx = g.fx * W;
      fy = g.fy * H;
      dibujarHaz(g);
      crearPolvo(g);
      pintarSala(t0 + 30000);
    }

    function iniciarSala() {
      crearMota();
      crearGrano();
      montarSala();
      actualizarSala();
      var espera = 0;
      window.addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(montarSala, 200); });
      window.addEventListener('scroll', function () { ultimoScroll = performance.now(); }, { passive: true });
      document.addEventListener('visibilitychange', actualizarSala);
    }

    // Mientras la portada cubre toda la pantalla, la sala no se ve: no se dibuja
    if (hero && 'IntersectionObserver' in window) {
      var umbrales = [];
      for (var u = 0; u <= 20; u++) umbrales.push(u / 20);
      new IntersectionObserver(function (en) {
        var r = en[0].intersectionRect;
        var alto = en[0].rootBounds ? en[0].rootBounds.height : innerHeight;
        heroCubre = en[0].isIntersecting && r.top <= 1 && r.bottom >= alto - 1;
        if (montada) actualizarSala();
      }, { threshold: umbrales }).observe(hero);
    } else {
      heroCubre = false;
    }

    // Se prepara cuando la página ya cargó: al abrir, la portada la tapa y no hace falta antes
    var prepararSala = function () {
      if (window.requestIdleCallback) window.requestIdleCallback(iniciarSala, { timeout: 1500 });
      else setTimeout(iniciarSala, 200);
    };
    if (document.readyState === 'complete') prepararSala();
    else window.addEventListener('load', prepararSala, { once: true });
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

  /* ---------- Demo reel a pantalla completa (botón de la portada) ---------- */
  var player = document.getElementById('player');
  if (player && typeof player.showModal === 'function') {
    var pv = null;
    document.querySelectorAll('[data-reel]').forEach(function (b) {
      b.addEventListener('click', function () {
        clips.forEach(function (otro) { var ov = otro.querySelector('video'); if (ov && !ov.paused) ov.pause(); });
        if (fondo) fondo.pause();  // el video de fondo descansa mientras se ve el reel con sonido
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
    player.addEventListener('close', function () {
      if (pv) { pv.pause(); pv.removeAttribute('src'); pv.load(); }
      if (fondo) reproducirFondo();
    });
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
