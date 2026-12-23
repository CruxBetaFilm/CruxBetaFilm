# Crux & Beta Film — sitio web

Productora audiovisual en Monterrey. Sitio estático para GitHub Pages: sin dependencias ni pasos de compilación.

Se publica en **https://cruxbetafilm.com**. El archivo `CNAME` de la raíz conecta el dominio con GitHub Pages: no lo borres. La dirección anterior, cruxbetafilm.github.io/CruxBetaFilm, redirige sola al dominio.

El dominio está registrado en Cloudflare y pasa por su proxy (nube naranja), que da el certificado HTTPS:

- Registros DNS: 4 A y 4 AAAA de GitHub Pages en `@` y un CNAME `www` → `cruxbetafilm.github.io`, todos en «Proxied».
- SSL/TLS en modo **Full**. No lo cambies a «Flexible»: la página entraría en un ciclo de redirecciones.
- «Always Use HTTPS» activado, para que http lleve a https.
- GitHub mostrará en Settings → Pages un aviso de que no pudo revisar el DNS o emitir su certificado. Es normal con el proxy de Cloudflare y no afecta la página.
- Cloudflare guarda en caché imágenes y videos. Si reemplazas uno con el mismo nombre y no ves el cambio, espera unos 10 minutos o purga la caché en Cloudflare (Caching → Configuration → Purge Everything).

## Estructura

```
index.html              Página completa (textos, paquetes, preguntas)
favicon.ico             Ícono para pestañas y para los resultados de Google
assets/css/main.css     Estilos y paleta de marca
assets/js/main.js       Interacciones, WhatsApp y píxel de Meta
assets/fonts/           Archivo (variable, licencia OFL)
assets/img/hero/        Fotos del comparador LOG / final
assets/video/portada/   Video de fondo de la portada (horizontal y vertical) y su primer cuadro
assets/img/trabajo/     Portafolio optimizado en WebP (640 px y 1600 px)
assets/brand/           Logo del sitio, favicon, íconos e imagen para compartir en redes
marca/                  Logos en PNG y SVG para cualquier uso (el vigente: marca/png/logo-crux-beta-film-*.png)
img/producto/           Fotos originales (la página ya no las carga)
```

## Cambios frecuentes

**Precios.** En `index.html`, cada plan mensual tiene su precio en `data-m1` (1 mes), `data-m3` (3 meses, −10%) y `data-m6` (6 meses, −15%), y el ahorro en el párrafo `plan__save`. Cambia esos valores y el texto visible. Los precios por proyecto, la sesión de arranque y el bloque de cotización a la medida están en la misma sección. Actualiza también los precios del bloque `application/ld+json` del encabezado.

**Bono de lanzamiento.** Busca `data-promo-hasta="2027-01-31"`. El aviso se oculta solo al pasar esa fecha. Para otra promoción, cambia la fecha y el texto. Para quitarlo, borra ese párrafo.

**Píxel de Meta.** En `assets/js/main.js`, pega el ID del píxel en `metaPixelId`. A partir de ahí se registran `PageView`, `Contact` (clic en cualquier botón de WhatsApp) y `Lead` (cotizador enviado).

**WhatsApp.** El número está en `assets/js/main.js` (`whatsapp`) y en los `href` de `index.html`. Cada botón lleva su mensaje en `data-wa`.

**Video de portada.** La portada lleva un video de fondo a pantalla completa, sin sonido y en bucle, con tomas de varios proyectos que se funden una con otra. Hay dos versiones en `assets/video/portada/`: `portada-escritorio.mp4` (1920×1080, para pantallas horizontales) y `portada-movil.mp4` (720×1280, para celulares y tablets en vertical; sus tomas tienen al sujeto en la mitad de arriba porque el texto cubre la de abajo). Cada una tiene su foto `.webp`, que es el primer cuadro del video: se ve mientras el video carga y se queda fija si la persona pidió menos movimiento, activó el ahorro de datos o tiene conexión lenta. El video empieza a bajar cuando la página ya cargó, se pausa cuando la portada sale de la pantalla y mientras se ve el reel con sonido.

En la esquina del visor aparece el proyecto que se está viendo. Los segundos en que cambia cada toma y sus nombres están en la lista `CREDITOS` de `main.js`; si cambias los videos, actualízala. Solo se nombra a clientes que se pueden mencionar.

Para rehacer los videos: tomas de 2 a 5 segundos, unidas con fundidos de medio segundo, el final fundido con el inicio para que el bucle no se note, 24 cuadros por segundo, sin audio, H.264 con `-movflags +faststart`. Las tomas grabadas a 60 cuadros se ponen en cámara lenta a 24 (`setpts=2.4975*PTS`). Peso de referencia: 5 MB el horizontal y 2 MB el vertical. Después, exporta el primer cuadro como `.webp` con el mismo nombre.

El botón flotante de WhatsApp se oculta mientras se ven los botones de la portada, para no tapar el video ni el texto, y aparece al bajar.

**Fondo de la página (la sala) y flare.** Detrás de todo el contenido hay una capa fija que convierte el negro en una sala de cine: una luz cálida entra desde arriba, con rayos que atraviesan una neblina y polvo flotando fuera de foco, sobre un grano fino de 35 mm. Delante del contenido (debajo del encabezado) va el flare que deja esa luz en el lente: una veta horizontal fina y una cadena de reflejos que cruza la pantalla por el centro. Al bajar por la página, la luz se desliza de derecha a izquierda, el haz se inclina hacia el centro y el flare cambia de ángulo, como si la cámara se moviera.

- La luz y el flare se mueven con el scroll en la GPU (`ScrollTimeline`); en navegadores sin esa función se mueven igual, con JavaScript. La neblina, el polvo y el grano se redibujan 12 veces por segundo solo cuando la página está quieta. Nada se dibuja mientras la portada cubre la pantalla, y queda como imagen fija si la persona pidió menos movimiento o el equipo tiene poca memoria.
- El cálido es de tungsteno (ámbar y blanco cálido), no amarillo, para no parecerse a otras marcas del estudio.
- Intensidad: en `main.css`, `--sala-luz` (luz y polvo), `--sala-flare` (reflejos y veta) y `--sala-grano` (grano), de 0 a 1.
- Recorrido de la luz, inclinación del haz y reflejos (lugar, tamaño, color y forma): funciones `fuente()` e `inclinacion()` y lista `REFLEJOS` en `main.js`.
- La sala se ve a través de los fondos negros y de los grafito, que son translúcidos (`--grafito-velo`). Si agregas una sección con fondo grafito, usa `--grafito-velo` en lugar de `--grafito` para que no tape la luz. Las tarjetas sí van opacas.

**Reel principal.** El botón “Ver reel” de la portada (`data-reel`) y el reel destacado de la sección de video usan `assets/video/demo-reel.mp4`. Si cambias el reel, actualiza la duración en el botón (“Ver reel · 15 s”) y en la ficha de créditos (Formato).

**Videos.** Cada video lleva el cliente como título cuando se puede nombrar, una descripción corta y una ficha con formato y duración (`clip__meta`). La última tarjeta de la fila de reels es para cotizar. Clientes que se nombran: Saison Collection, Cornalina, La Pastelería de Gerónimo, Club Alpino Chipinque, FONIC, FMX Pelota Vasca, EnerSafety y EnerLeds (los mismos de la franja de logos); los demás se describen por su giro (por ejemplo, "marca de quesos").

**Logos de clientes.** La franja "Marcas que ya confían en nosotros" usa los logos en blanco de `assets/img/clientes/`, recortados sin espacio sobrante y sin eslogan cuando a ese tamaño no se lee. Cada `<img>` lleva en `style="--h:…"` su alto en computadora: todos ocupan una superficie parecida y se ajusta un poco según qué tan pesado se ve cada logo. En celular y tablet se reducen solos. Para agregar uno, expórtalo en blanco con fondo transparente, a unas dos veces su alto en pantalla.

Para subir un video nuevo desde el archivo maestro (vertical 4K): versión web de 720×1280 con audio, un avance de 4 s y su foto.

```
ffmpeg -i maestro.mp4 -vf "scale=720:1280:flags=lanczos,fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 23 -maxrate 2M -bufsize 4M -profile:v high -g 60 -c:a aac -b:a 128k -ac 2 -movflags +faststart video.mp4
ffmpeg -ss 3 -t 4 -i maestro.mp4 -an -vf "scale=540:960:flags=lanczos,hqdn3d=1.5:1.5:4:4,fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 28 -maxrate 1M -bufsize 2M -movflags +faststart previa/video.mp4
ffmpeg -ss 5 -i maestro.mp4 -frames:v 1 -vf "scale=720:1280:flags=lanczos" -c:v libwebp -quality 80 video.webp
```

**Calculadora de inversión.** Está en la sección `#cotizar`. Los precios “desde” de cada pieza van en `data-desde` de cada opción en `index.html`, y los planes mensuales (reels, fotos y precio) en la lista `planes` de `main.js`. Si cambias precios en la sección de paquetes, cámbialos también ahí. El mensaje de WhatsApp incluye la referencia que vio el cliente.

**Avances en movimiento.** Cada video tiene un avance de 4 segundos sin sonido en `assets/video/previa/` (marcado con `data-preview` en su tarjeta). En computadora se reproduce al dejar el mouse encima; en celular, cuando la tarjeta está a la vista; el reel destacado (`data-auto`) se mueve solo al verlo. No se activa si la persona pidió menos movimiento o ahorro de datos. Para crear uno nuevo (4 s desde el segundo 3, vertical):

```
ffmpeg -ss 3 -t 4 -i video.mp4 -an -vf "scale=540:-2:flags=lanczos,fps=24,format=yuv420p" -c:v libx264 -preset veryfast -crf 28 -movflags +faststart previa/video.mp4
```

Usa 960 de ancho para videos horizontales y 720 para el reel destacado.

**Portafolio.** Exporta la foto en WebP a 640 px y 1600 px de ancho y guárdala en `assets/img/trabajo/` con un nombre sin espacios. Copia una línea `<li class="work__item">` en `index.html` y cambia rutas y descripción. `data-cat` acepta `gastronomia` o `producto`.

## Rendimiento

La página está pensada para verse fluida en pantallas de 120 Hz. Para no perderlo al editar:

- Anima solo `transform` y `opacity`. El comparador se mueve con `transform`; el código de tiempo del visor de la portada es una tira de números en CSS, sin JavaScript; el fondo del encabezado aparece cambiando solo su opacidad.
- No pongas capas con desenfoque ni sombras que cambien encima del video de portada: se redibujarían en cada cuadro.
- La luz del fondo y el flare ya están medidos para no trabar el scroll: el canvas de la luz solo se desplaza (no gira) y es pequeño. No le agregues capas de pantalla completa que se muevan ni animaciones CSS continuas.
- No uses `backdrop-filter` (desenfoque) en el encabezado fijo: obliga a redibujar en cada cuadro del scroll.
- El video de portada, el código de tiempo y el punto rojo se pausan solos cuando no están a la vista (clase `is-paused`).
- Si cambias `main.css` o `main.js`, sube el número `?v=` con el que los carga `index.html`, para que nadie vea la versión anterior guardada en caché.

## Marca

- **Logo:** el apilado CRUX / &BETA / FILM, en blanco sobre fondo oscuro. Archivos completos en `marca/png/logo-crux-beta-film-blanco.png` y `-negro.png`; el sitio usa `assets/brand/logo-blanco-144.webp` (encabezado, 46 px de alto) y `logo-blanco-288.webp` (pie, 88 px). El favicon (`favicon.ico` en la raíz y `assets/brand/favicon-192.png`), los íconos y la imagen para compartir (`og-imagen.jpg`) salen del mismo logo sobre negro; en los íconos el logo ocupa como máximo el 80 % del ancho, porque Google los muestra recortados en círculo. Google tarda de días a semanas en cambiar el ícono de sus resultados; se acelera pidiendo la indexación de la página de inicio en Search Console.
- **Google Search Console:** propiedad de dominio `cruxbetafilm.com` en la cuenta gedgar786@gmail.com, verificada con un registro TXT `google-site-verification=…` en el DNS de Cloudflare. No borres ese registro: sin él se pierde la verificación. Después de cambios grandes (logo, precios, textos), en Inspección de URLs revisa `https://cruxbetafilm.com/` y pulsa "Solicitar indexación". Los demás archivos de `marca/` (ojo con cuadros de película) son de la identidad anterior y ya no se usan en el sitio.
- **Colores:** negro sala `#000000`, grafito `#141414`, gris LOG `#9A9A94`, blanco pantalla `#F2F2F2` y rojo REC `#E5251C`. El rojo se usa solo en botones y avisos de cupo.
- **Tipografía:** Archivo. Titulares en ancho expandido (125) y peso 700. Texto en ancho normal y peso 400.
