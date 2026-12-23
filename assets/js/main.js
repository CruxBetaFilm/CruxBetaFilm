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
    if (a) { track('Contact', { content_name: a.getAttribute('data-track') || 'whatsapp' }); return; }
    // Botones "Ver precios": cuánta gente va a los paquetes y desde dónde (encabezado o portada)
    var ver = e.target.closest('[data-ver]');
    if (ver) track('ViewContent', { content_name: 'paquetes-' + ver.getAttribute('data-ver') });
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
      [6.12, 'Saison Collection', 'Colección navideña'],
      [8.25, 'Alpino Chipinque', 'Frontenis 2026'],
      [11.54, 'EnerLeds', 'Video corporativo'],
      [14.54, 'Saison Collection', 'Comercial navideño']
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

  /* ---------- Sala: luz cálida, flare de cine y grano de 35 mm ---------- */
  // Una luz cálida entra desde arriba, con rayos que atraviesan una neblina y polvo flotando. Esa luz deja
  // en el lente un flare: una veta horizontal y una cadena de reflejos que cruza la pantalla por el centro,
  // del lado opuesto a la luz. Al bajar por la página, la luz se desliza de derecha a izquierda, como si la
  // cámara se moviera, y el flare cambia de ángulo. Debajo de todo, grano fino de 35 mm.
  // La luz y el flare se mueven con el scroll en la GPU; la neblina, el polvo y el grano se redibujan
  // 12 veces por segundo solo cuando la página está quieta.
  var sala = document.querySelector('.sala');
  var destello = document.querySelector('.destello');
  var hazCanvas = sala && sala.querySelector('.sala__haz');
  if (sala && destello && hazCanvas && hazCanvas.getContext) {
    var hc = hazCanvas.getContext('2d');
    var granoCanvas = sala.querySelector('.sala__grano');
    var gc = granoCanvas.getContext('2d');
    var veta = destello.querySelector('.destello__veta');
    var estilo = getComputedStyle(document.documentElement);
    var leer = function (n, d) { var v = parseFloat(estilo.getPropertyValue(n)); return isNaN(v) ? d : v; };
    var luzAlfa = leer('--sala-luz', 1), flareAlfa = leer('--sala-flare', 1), granoAlfa = leer('--sala-grano', 1);
    var bajoConsumo = navigator.deviceMemory && navigator.deviceMemory <= 2;
    var quieta = reduceMotion || bajoConsumo;       // imagen fija, sin movimiento
    var heroCubre = !!hero;                         // al cargar, la portada tapa todo
    var K = 1 / 3;                                  // resolución de la luz: es suave, no necesita más
    var W = 0, H = 0, arriba = 0, Lw = 0, Lh = 0, Ls = 0, vetaW = 0, vetaH = 0;
    var abre = 14 * Math.PI / 180;                  // medio ángulo del haz
    var motas = [], tiles = [], fantasmas = [], animaciones = [], azar = [];
    var neblina = null, timer = 0, cuadro = 0, ultimoScroll = 0, montada = '', pendiente = 0;
    var mota = document.createElement('canvas');
    var t0 = performance.now();

    // Reflejos del lente: [lugar en el eje (0 es el centro de la pantalla, 1 el espejo de la luz),
    // tamaño (fracción del alto), color, opacidad, forma hexagonal del diafragma, con borde marcado]
    var REFLEJOS = [
      [.32, .075, '255,196,128', .16, 0, 1],
      [.58, .03, '255,236,210', .2, 0, 0],
      [.92, .15, '255,168,118', .09, 1, 1],
      [1.32, .05, '255,214,150', .13, 0, 0],
      [-.28, .11, '255,204,146', .08, 1, 1],
      [-.56, .022, '255,240,220', .22, 0, 0],
      [1.75, .24, '226,226,168', .05, 0, 1]
    ];

    // Ruido suave de una dimensión: hace que los rayos cambien de forma despacio y sin patrón
    for (var z = 0; z < 64; z++) azar.push(Math.random());
    function suave(x) {
      var i = Math.floor(x), f = x - i, a = azar[((i % 64) + 64) % 64], b2 = azar[(((i + 1) % 64) + 64) % 64];
      return a + (b2 - a) * (1 - Math.cos(f * Math.PI)) / 2;
    }

    // Dónde está la luz según qué tan abajo vas (p de 0 a 1), cuánto se inclina el haz y el centro del cuadro
    function fuente(p) { return { x: W * (.86 - .72 * p), y: arriba + H * .045 }; }
    // el haz se inclina hacia el centro de la pantalla: a la izquierda cuando la luz está a la derecha y al revés
    function inclinacion(p) { return (14 - 28 * p) * Math.PI / 180; }
    var inclinado = null;
    function transformaciones(p) {
      var f = fuente(p), cx = W / 2, cy = arriba + (H - arriba) / 2;
      var t = ['translate(' + (f.x - Lw / 2).toFixed(1) + 'px,' + (f.y - Ls).toFixed(1) + 'px)',
        'translate(' + (f.x - vetaW / 2).toFixed(1) + 'px,' + (f.y - vetaH / 2).toFixed(1) + 'px)'];
      for (var i = 0; i < fantasmas.length; i++) {
        var r = REFLEJOS[i], d = fantasmas[i].tam;
        var gx = cx + r[0] * (cx - f.x), gy = cy + r[0] * (cy - f.y);
        t.push('translate(' + (gx - d / 2).toFixed(1) + 'px,' + (gy - d / 2).toFixed(1) + 'px)');
      }
      return t;
    }
    function elementos() { return [hazCanvas, veta].concat(fantasmas.map(function (f) { return f.el; })); }
    function progreso() {
      var m = document.documentElement.scrollHeight - innerHeight;
      return m > 0 ? Math.min(1, Math.max(0, scrollY / m)) : 0;
    }
    function aplicar(tr) { elementos().forEach(function (el, i) { el.style.transform = tr[i]; }); }

    // La luz y el flare siguen el scroll en la GPU (ScrollTimeline). Sin soporte, se actualizan en cada cuadro del scroll.
    function enlazarScroll() {
      animaciones.forEach(function (an) { an.cancel(); });
      animaciones = [];
      if (quieta) { aplicar(transformaciones(.3)); return; }
      if (window.ScrollTimeline && hazCanvas.animate) {
        try {
          var linea = new ScrollTimeline({ source: document.documentElement, axis: 'block' });
          var a0 = transformaciones(0), a1 = transformaciones(1);
          elementos().forEach(function (el, i) {
            el.style.transform = '';
            animaciones.push(el.animate([{ transform: a0[i] }, { transform: a1[i] }], { timeline: linea, fill: 'both', easing: 'linear' }));
          });
          return;
        } catch (e) { animaciones = []; }
      }
      aplicar(transformaciones(progreso()));
    }

    function crearMota() {
      mota.width = mota.height = 32;
      var c = mota.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, 'rgba(255,238,214,1)');
      g.addColorStop(.4, 'rgba(255,226,190,.42)');
      g.addColorStop(.72, 'rgba(255,214,170,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 32, 32);
    }

    // Neblina: textura suave que se repite y deriva dentro de la luz
    function crearNeblina() {
      var N = 64, cv = document.createElement('canvas');
      cv.width = cv.height = N;
      var c = cv.getContext('2d'), img = c.createImageData(N, N), d = img.data;
      var redes = [[4, .65], [8, .35]].map(function (o) {
        var n = o[0], v = [];
        for (var q = 0; q < n * n; q++) v.push(Math.random());
        return { n: n, peso: o[1], v: v };
      });
      for (var y = 0; y < N; y++) {
        for (var x = 0; x < N; x++) {
          var s2 = 0;
          redes.forEach(function (r) {
            var fx = x / N * r.n, fy = y / N * r.n, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
            tx = tx * tx * (3 - 2 * tx);
            ty = ty * ty * (3 - 2 * ty);
            var v00 = r.v[iy % r.n * r.n + ix % r.n], v10 = r.v[iy % r.n * r.n + (ix + 1) % r.n];
            var v01 = r.v[(iy + 1) % r.n * r.n + ix % r.n], v11 = r.v[(iy + 1) % r.n * r.n + (ix + 1) % r.n];
            s2 += r.peso * ((v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty);
          });
          var k4 = (y * N + x) * 4;
          d[k4] = d[k4 + 1] = d[k4 + 2] = 0;
          d[k4 + 3] = Math.round((.5 + .5 * s2) * 255);
        }
      }
      c.putImageData(img, 0, 0);
      neblina = hc.createPattern(cv, 'repeat');
    }

    // Grano de 35 mm: ruido gaussiano apenas agrupado, con puntos claros y oscuros, muy fino
    function crearGrano() {
      var N = 128;
      {
        var g = new Float32Array(N * N), bl = new Float32Array(N * N), suma = 0, i, x, y;
        for (i = 0; i < N * N; i++) {
          var u1 = Math.random() || 1e-6, u2 = Math.random();
          g[i] = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        }
        for (y = 0; y < N; y++) {
          for (x = 0; x < N; x++) {
            var acc = 0;
            for (var dy = -1; dy <= 1; dy++) {
              for (var dx = -1; dx <= 1; dx++) acc += (dx ? 1 : 2) * (dy ? 1 : 2) * g[((y + dy + N) % N) * N + (x + dx + N) % N];
            }
            bl[y * N + x] = acc / 16;
            suma += (acc / 16) * (acc / 16);
          }
        }
        var sd = Math.sqrt(suma / (N * N)) || 1;
        var tcv = document.createElement('canvas');
        tcv.width = tcv.height = N;
        var tcx = tcv.getContext('2d'), img = tcx.createImageData(N, N), d = img.data;
        for (i = 0; i < N * N; i++) {
          var v = bl[i] / sd, cl = v > 0;
          d[i * 4] = cl ? 255 : 0;
          d[i * 4 + 1] = cl ? 248 : 0;
          d[i * 4 + 2] = cl ? 238 : 0;
          d[i * 4 + 3] = Math.min(255, Math.abs(v) * .017 * granoAlfa * 255);
        }
        tcx.putImageData(img, 0, 0);
        tiles.push(gc.createPattern(tcv, 'repeat'));
      }
    }

    function brillo(x, y, r, rgb, a) {
      var g = hc.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + rgb + ',' + a.toFixed(3) + ')');
      g.addColorStop(.25, 'rgba(' + rgb + ',' + (a * .55).toFixed(3) + ')');
      g.addColorStop(.55, 'rgba(' + rgb + ',' + (a * .18).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      hc.fillStyle = g;
      hc.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // La luz, dibujada apuntando hacia abajo; la inclinación y la posición se las da el scroll
    function pintarHaz(t) {
      var w = hazCanvas.width, h = hazCanvas.height, sx = w / 2, sy = Ls * K, R = H * K;
      var respira = 1 - .05 * (1 - Math.cos(t * Math.PI * 2 / 11)) - .02 * (1 - Math.cos(t * Math.PI * 2 / 4.3));
      // la inclinación alcanza poco a poco la que corresponde a donde vas en la página
      var meta = inclinacion(quieta ? .3 : progreso());
      inclinado = inclinado === null ? meta : inclinado + (meta - inclinado) * .12;
      hc.setTransform(1, 0, 0, 1, 0, 0);
      hc.globalCompositeOperation = 'source-over';
      hc.globalAlpha = 1;
      hc.clearRect(0, 0, w, h);
      hc.translate(sx, sy);
      hc.rotate(inclinado);
      hc.translate(-sx, -sy);
      if (hc.createConicGradient) {
        var cono = hc.createConicGradient(Math.PI / 2 - abre * 2, sx, sy);
        for (var i = 0; i <= 64; i++) {
          var u = i / 32 - 1, au = Math.abs(u);
          var borde = Math.min(1, Math.max(0, (.94 - au) / .55));
          borde = borde * borde * (3 - 2 * borde);
          var rayo = .3 + .55 * suave(u * 5.5 + t * .035) + .15 * suave(u * 13 + 7.3 - t * .02);
          var al = .26 * borde * rayo * respira * luzAlfa;
          cono.addColorStop((u + 1) * abre * 2 / (Math.PI * 2), 'rgba(255,' + Math.round(236 - 36 * au) + ',' + Math.round(206 - 76 * au) + ',' + al.toFixed(4) + ')');
        }
        cono.addColorStop(Math.min(1, abre * 4 / (Math.PI * 2) + .001), 'rgba(255,200,130,0)');
        cono.addColorStop(1, 'rgba(255,200,130,0)');
        hc.fillStyle = cono;
        hc.fillRect(-w, -h, w * 3, h * 3);
        // la luz se apaga con la distancia
        hc.globalCompositeOperation = 'destination-in';
        var lejos = hc.createRadialGradient(sx, sy, 0, sx, sy, R * 1.3);
        lejos.addColorStop(0, 'rgba(0,0,0,1)');
        lejos.addColorStop(.2, 'rgba(0,0,0,.86)');
        lejos.addColorStop(.5, 'rgba(0,0,0,.46)');
        lejos.addColorStop(.8, 'rgba(0,0,0,.14)');
        lejos.addColorStop(1, 'rgba(0,0,0,0)');
        hc.fillStyle = lejos;
        hc.fillRect(-w, -h, w * 3, h * 3);
        // la neblina pasa despacio a través de los rayos
        if (neblina && neblina.setTransform && window.DOMMatrix) {
          neblina.setTransform(new DOMMatrix([3, 0, 0, 3, (t * 3) % 192, (-t * 1.6) % 192]));
          hc.fillStyle = neblina;
          hc.fillRect(-w, -h, w * 3, h * 3);
        }
        hc.globalCompositeOperation = 'source-over';
      }
      // resplandor cálido donde entra la luz, y el ambiente que ilumina alrededor
      brillo(sx, sy, R * .6, '255,206,150', .07 * luzAlfa);
      brillo(sx, sy, R * .45, '255,218,170', .22 * respira * luzAlfa);
      brillo(sx, sy, R * .13, '255,240,220', .45 * respira * luzAlfa);
      // polvo fuera de foco que destella al cruzar los rayos
      for (var j = 0; j < motas.length; j++) {
        var m = motas[j], q = ((t + m.fase) % m.dur) / m.dur;
        var env = q < .2 ? q / .2 : (q > .8 ? (1 - q) / .2 : 1);
        hc.globalAlpha = Math.min(1, luzAlfa * m.a * env * (.55 + .45 * Math.sin(t * m.brillo + m.fase)));
        var tm = m.s * K * 3;
        hc.drawImage(mota, (m.x + m.dx * q) * K - tm / 2, (m.y + m.dy * q) * K - tm / 2, tm, tm);
      }
      hc.globalAlpha = 1;
      hc.setTransform(1, 0, 0, 1, 0, 0);
    }

    function pintarGrano() {
      if (!tiles.length) return;
      var ox = (Math.random() * 128) | 0, oy = (Math.random() * 128) | 0;
      gc.setTransform(1, 0, 0, 1, 0, 0);
      gc.clearRect(0, 0, granoCanvas.width, granoCanvas.height);
      gc.setTransform(1, 0, 0, 1, -ox, -oy);
      gc.fillStyle = tiles[cuadro = (cuadro + 1) % tiles.length];
      gc.fillRect(ox, oy, granoCanvas.width, granoCanvas.height);
      gc.setTransform(1, 0, 0, 1, 0, 0);
    }

    function crearPolvo() {
      motas = [];
      var cuantas = bajoConsumo ? 8 : (W < H ? 18 : 30), intentos = 0;
      while (motas.length < cuantas && intentos++ < 400) {
        var tt = .08 + Math.pow(Math.random(), 1.3) * .72, dist = tt * H * 1.25;
        var ang = (Math.random() * 2 - 1) * abre * .75;
        var x = Lw / 2 + Math.sin(ang) * dist, y = Ls + Math.cos(ang) * dist;
        var cerca = Math.random() < .4, dur = (cerca ? 13 : 19) + Math.random() * 13;
        motas.push({
          x: x, y: y, dur: dur, fase: Math.random() * dur, brillo: .5 + Math.random() * 1.4,
          s: cerca ? 4 + Math.random() * 5 : 2 + Math.random() * 2,
          dx: (Math.random() * 2 - 1) * (cerca ? 60 : 30),
          dy: -(16 + Math.random() * (cerca ? 90 : 50)),
          a: (cerca ? .5 : .9) * (1 - tt * .55)
        });
      }
    }

    function crearFlare() {
      fantasmas.forEach(function (f) { f.el.remove(); });
      fantasmas = REFLEJOS.map(function (r) {
        var el = document.createElement('i'), d = Math.round(r[1] * H), a = r[3] * flareAlfa, c = r[2];
        el.className = 'destello__fantasma' + (r[4] ? ' destello__fantasma--hex' : '');
        el.style.width = el.style.height = d + 'px';
        // los grandes, como un reflejo real: centro tenue, borde más brillante y un filo de color por la
        // aberración del lente; los chicos, un punto de luz suave
        el.style.background = r[5]
          ? 'radial-gradient(circle closest-side, rgba(' + c + ',' + (a * .34).toFixed(3) + ') 0%, rgba(' + c + ',' + (a * .5).toFixed(3) +
            ') 58%, rgba(' + c + ',' + a.toFixed(3) + ') 80%, rgba(255,132,96,' + (a * .32).toFixed(3) + ') 90%, rgba(' + c + ',0) 100%)'
          : 'radial-gradient(circle closest-side, rgba(' + c + ',' + a.toFixed(3) + ') 0%, rgba(' + c + ',' + (a * .55).toFixed(3) +
            ') 35%, rgba(' + c + ',' + (a * .16).toFixed(3) + ') 70%, rgba(' + c + ',0) 100%)';
        destello.appendChild(el);
        return { el: el, tam: d };
      });
      // veta anamórfica: una línea fina que nace en la luz y se apaga rápido hacia los lados
      vetaW = Math.round(W * 1.2);
      vetaH = Math.max(10, Math.round(H * .016));
      veta.style.width = vetaW + 'px';
      veta.style.height = vetaH + 'px';
      var va = .5 * flareAlfa, l = function (x) { return 'rgba(255,238,210,' + (va * x).toFixed(3) + ')'; };
      veta.style.background = 'linear-gradient(90deg, ' + l(0) + ' 0%, ' + l(.06) + ' 22%, ' + l(.22) + ' 40%, ' + l(1) + ' 50%, ' + l(.22) + ' 60%, ' + l(.06) + ' 78%, ' + l(0) + ' 100%) center / 100% 1px no-repeat,' +
        'radial-gradient(closest-side, rgba(255,222,180,' + (va * .5).toFixed(3) + '), rgba(255,204,148,' + (va * .14).toFixed(3) + ') 30%, rgba(255,190,120,0) 100%)';
    }

    function correr() {
      timer = setTimeout(correr, 83);
      if (performance.now() - ultimoScroll > 160) {   // quieta mientras haces scroll; la GPU mueve la luz y el flare
        pintarHaz((performance.now() - t0) / 1000);
        pintarGrano();
      }
    }

    function actualizarSala() {
      var activa = !document.hidden && !heroCubre;
      sala.classList.toggle('is-oculta', heroCubre);
      destello.classList.toggle('is-oculta', heroCubre);
      if (!heroCubre) { sala.classList.add('is-on'); destello.classList.add('is-on'); }   // la luz sube la primera vez que se ve
      if (activa && !quieta && !timer) correr();
      if (!activa && timer) { clearTimeout(timer); timer = 0; }
    }

    function montarSala() {
      // solo se rehace si cambia el ancho o la orientación (no con la barra del navegador del celular)
      var clave = innerWidth + (innerWidth < innerHeight ? 'v' : 'h');
      if (clave === montada) return;
      montada = clave;
      W = innerWidth;
      H = Math.max(innerHeight, granoCanvas.clientHeight || 0);
      arriba = (parseFloat(estilo.getPropertyValue('--top-h')) || 64) + 1;
      Lw = H * 1.35;
      Lh = H * 1.35;
      Ls = H * .1;
      hazCanvas.width = Math.max(2, Math.round(Lw * K));
      hazCanvas.height = Math.max(2, Math.round(Lh * K));
      hazCanvas.style.width = Lw + 'px';
      hazCanvas.style.height = Lh + 'px';
      hazCanvas.style.transformOrigin = (Lw / 2) + 'px ' + Ls + 'px';
      var r = Math.min(window.devicePixelRatio || 1, 2) / 1.35;  // grano fino: entre 1.3 y 2 pixeles de pantalla
      granoCanvas.width = Math.max(1, Math.round(W * r));
      granoCanvas.height = Math.max(1, Math.round(H * r));
      crearPolvo();
      crearFlare();
      enlazarScroll();
      pintarHaz(30);
      pintarGrano();
    }

    // La preparación se reparte en momentos de calma para no trabar la portada mientras carga
    function enCalma(fn) {
      if (window.requestIdleCallback) window.requestIdleCallback(fn, { timeout: 800 });
      else setTimeout(fn, 50);
    }
    function iniciarSala() {
      var pasos = [crearMota, crearNeblina, crearGrano, crearGrano, crearGrano, crearGrano, crearGrano, crearGrano, encenderSala];
      (function siguiente() {
        pasos.shift()();
        if (pasos.length) enCalma(siguiente);
      })();
    }
    function encenderSala() {
      montarSala();
      actualizarSala();
      var espera = 0;
      window.addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(montarSala, 200); });
      window.addEventListener('scroll', function () {
        ultimoScroll = performance.now();
        if (!animaciones.length && !quieta && !pendiente) {
          pendiente = requestAnimationFrame(function () { pendiente = 0; aplicar(transformaciones(progreso())); });
        }
      }, { passive: true });
      document.addEventListener('visibilitychange', actualizarSala);
    }

    // Mientras la portada cubre toda la pantalla, nada de esto se ve: no se dibuja
    if (hero && 'IntersectionObserver' in window) {
      var umbrales = [];
      for (var u = 0; u <= 20; u++) umbrales.push(u / 20);
      new IntersectionObserver(function (en) {
        var rc = en[0].intersectionRect;
        var alto = en[0].rootBounds ? en[0].rootBounds.height : innerHeight;
        heroCubre = en[0].isIntersecting && rc.top <= 1 && rc.bottom >= alto - 1;
        if (montada) actualizarSala();
      }, { threshold: umbrales }).observe(hero);
    } else {
      heroCubre = false;
    }

    // Se prepara cuando la página ya cargó: al abrir, la portada la tapa y no hace falta antes
    var prepararSala = function () { enCalma(iniciarSala); };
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
        if ('foto' in piezas) { total += piezas.foto; lineas.push(['Sesión de fotografía (hasta 30 fotos)', dinero(piezas.foto)]); }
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
