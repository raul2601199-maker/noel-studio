(function () {
  if (window.fbq) return;
  var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  if (!window._fbq) window._fbq = n;
  n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(s);
  fbq('init', '1699452648553291');
  fbq('track', 'PageView');
  if (document.querySelector('[data-menu-demo]')) fbq('track', 'ViewContent', { content_name: 'Menu digital' });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.indexOf('wa.me') > -1) fbq('track', 'Contact', { content_name: 'WhatsApp' });
    else if (h.indexOf('tel:') === 0) fbq('track', 'Contact', { content_name: 'Telefono' });
  });
})();

(function () {
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'expo.out' });

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Scroll nativo: mas fluido en pantallas de 120 Hz y en celular (Lenis se quito).
  const lenis = null;

  window.NS = {
    lenis,
    mm: gsap.matchMedia(),
    escenas: {},
    escritorio: '(min-width: 861px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)',
    movil: '(max-width: 860px) and (prefers-reduced-motion: no-preference)',
    conMovimiento: '(prefers-reduced-motion: no-preference)',
  };

  // En telefono la barra del navegador aparece y se esconde al subir: no recalcular por eso.
  ScrollTrigger.config({ ignoreMobileResize: true });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());

  // Ancla desde otra pagina (llamadas.html#planes): el navegador salta antes de que
  // ScrollTrigger termine de medir y a veces queda arriba. Tras cada refresh de los
  // primeros segundos se vuelve a llevar al destino, salvo que la persona ya haya movido
  // la pagina o este recargando / regresando (ahi el navegador recuerda su posicion).
  (function () {
    const id = location.hash.slice(1);
    if (!id) return;
    let destino = null;
    try { destino = document.getElementById(decodeURIComponent(id)); } catch (e) { return; }
    const navegacion = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (!destino || (navegacion && navegacion.type !== 'navigate')) return;
    let tocado = false;
    const marcar = () => { tocado = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((tipo) => addEventListener(tipo, marcar, { once: true, passive: true }));
    const ajustar = () => {
      if (tocado || location.hash.slice(1) !== id) return;
      // scrollIntoView respeta scroll-padding-top (92px) igual que el salto nativo.
      if (Math.abs(destino.getBoundingClientRect().top - 92) > 4) destino.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    ScrollTrigger.addEventListener('refresh', ajustar);
    addEventListener('load', () => {
      requestAnimationFrame(ajustar);
      setTimeout(() => { ajustar(); ScrollTrigger.removeEventListener('refresh', ajustar); }, 2500);
    });
  })();
  // En computadora los proyectos se cargan antes para que el carril fijo no se trabe.
  if (matchMedia('(min-width: 861px)').matches) document.querySelectorAll('.carril img[loading="lazy"]').forEach((imagen) => {
    imagen.loading = 'eager';
    imagen.decode && imagen.decode().catch(() => {});
  });
})();

(function () {
  const lienzo = document.querySelector('[data-viaje]');
  const ctx = lienzo && lienzo.getContext('2d');
  if (!ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Cuanta luz da el tunel en cada momento de la pagina.
  const MUNDOS = {
    pleno: { luz: 0.85, velo: 0 },
    escena: { luz: 0.75, velo: 0.08 },
    lectura: { luz: 0.6, velo: 0.42 },
    tenue: { luz: 0.45, velo: 0.55 },
  };
  const SEPARACION = 7;
  const RADIO = 19;
  const RIEL = 0.42;
  let ancho = 0, alto = 0, foco = 0, aros = 42, focos = 72, chispas = [];
  let pos = 0, velocidad = 0, fuerza = 1, metaFuerza = 1, sombra = null, anchoAnterior = 0, metaX = 0, metaY = 0, velo = 0, metaVelo = 0;

  const orbeVivo = document.querySelector('.orbe__centro');

  // Un punto de luz dibujado una vez y reutilizado en cada LED.
  const led = document.createElement('canvas');
  led.width = led.height = 64;
  const ledCtx = led.getContext('2d');
  const halo = ledCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  halo.addColorStop(0, 'rgba(230,255,240,1)');
  halo.addColorStop(0.14, 'rgba(170,255,205,.9)');
  halo.addColorStop(0.32, 'rgba(60,240,140,.2)');
  halo.addColorStop(1, 'rgba(40,255,140,0)');
  ledCtx.fillStyle = halo;
  ledCtx.fillRect(0, 0, 64, 64);

  function ajustar() {
    const movil = innerWidth < 861;
    const escala = Math.min(devicePixelRatio || 1, movil ? 1.5 : 2);
    ancho = innerWidth;
    alto = lienzo.clientHeight;
    sombra = null;
    const orbe = document.querySelector('.orbe');
    const caja = orbe && orbe.getBoundingClientRect();
    metaX = caja && caja.width ? caja.left + caja.width / 2 : ancho * 0.63;
    metaY = caja && caja.width ? caja.top + scrollY + caja.height / 2 : alto * 0.5;
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    foco = Math.min(ancho, alto) * 0.95;
    // Mismo tunel que en computadora: con menos luces por aro se veian bolitas sueltas.
    aros = 42;
    focos = 36;
    chispas = Array.from({ length: movil ? 40 : 70 }, () => ({
      angulo: Math.random() * Math.PI * 2,
      radio: 5 + Math.random() * (RADIO - 6),
      z: Math.random() * aros * SEPARACION,
    }));
  }

  const rutaX = (z) => Math.sin(z * 0.03) * 5 + Math.sin(z * 0.012) * 8;
  const rutaY = (z) => Math.cos(z * 0.024) * 3.5;

  // En el inicio la curva se apaga para que el tunel nazca justo detras del circulo.
  let curva = 1;
  function proyectar(x, y, z) {
    const zoom = (foco * (1 - Math.min(velocidad, 3) * 0.07)) / (z - pos);
    return {
      x: (x + (rutaX(z) - rutaX(pos + 5)) * curva) * zoom,
      y: (y + (rutaY(z) - rutaY(pos + 5)) * curva) * zoom,
      zoom,
    };
  }

  const visibilidad = (profundidad, lejos) => Math.max(0, Math.min(1, profundidad / 5) * Math.min(1, (lejos - profundidad) / (lejos * 0.75)));

  function punto(x, y, tamano, brillo) {
    if (brillo < 0.015 || Math.abs(x) > ancho * 0.8 || Math.abs(y) > alto * 0.8) return;
    ctx.globalAlpha = Math.min(1, brillo);
    ctx.drawImage(led, x - tamano / 2, y - tamano / 2, tamano, tamano);
  }

  function dibujar(tiempo) {
    fuerza += (metaFuerza - fuerza) * 0.05;
    velo += (metaVelo - velo) * 0.05;
    const luz = Math.min(1.15, fuerza + velocidad * 0.25);
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#030305';
    ctx.fillRect(0, 0, ancho, alto);
    // En telefono el tunel arranca arriba y baja al centro con el scroll.
    const inicio = Math.max(0, 1 - scrollY / (alto * 0.7));
    if (inicio > 0 && orbeVivo) {
      const caja = orbeVivo.getBoundingClientRect();
      metaX = caja.left + caja.width / 2;
      metaY = caja.top + caja.height / 2;
    }
    const finalX = ancho * (ancho < 861 ? 0.5 : 0.63);
    ctx.translate(finalX + (metaX - finalX) * inicio, alto * 0.5 + (metaY - alto * 0.5) * inicio);
    curva = 1 - inicio;
    // Vaiven suave igual que en computadora (antes en telefono giraba sin parar).
    ctx.rotate(Math.sin(pos * 0.009) * 0.14);
    ctx.globalCompositeOperation = 'lighter';

    const lejos = aros * SEPARACION;
    const primero = Math.floor(pos / SEPARACION) + 1;

    for (let i = aros - 1; i >= 0; i--) {
      const z = (primero + i) * SEPARACION;
      const profundidad = z - pos;
      const vista = visibilidad(profundidad, lejos);
      const corrida = Math.pow(0.5 + 0.5 * Math.sin(z * 0.2 - tiempo * 0.0042), 4);
      const p = proyectar(0, 0, z);
      const radio = RADIO * p.zoom;

      // Tres pasadas dan el brillo de un aro de LED: halo, cuerpo y nucleo.
      ctx.strokeStyle = '#a8ffd0';
      [[0.95, 0.07], [0.32, 0.24], [0.09, 1]].forEach(([grosor, intensidad]) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radio, 0, Math.PI * 2);
        ctx.globalAlpha = Math.min(1, vista * luz * intensidad * (0.5 + corrida * 0.5));
        ctx.lineWidth = Math.max(0.8, grosor * p.zoom);
        ctx.stroke();
      });

      if (profundidad < lejos * 0.42) {
        const tamano = Math.max(6, 0.9 * p.zoom);
        const brillo = vista * luz * (0.55 + corrida * 0.45);
        for (let f = 0; f < focos; f++) {
          const angulo = (f / focos) * Math.PI * 2;
          punto(p.x + Math.cos(angulo) * radio, p.y + Math.sin(angulo) * radio, tamano, brillo);
        }
      }

      // Rieles y linea central: forman el camino blanco en el piso.
      for (let medio = 0; medio < 2; medio++) {
        const zc = z + medio * SEPARACION * 0.5;
        [Math.PI / 2 - RIEL, Math.PI / 2 + RIEL].forEach((angulo) => {
          const c = proyectar(Math.cos(angulo) * RADIO * 0.98, Math.sin(angulo) * RADIO * 0.98, zc);
          punto(c.x, c.y, Math.max(5, 0.8 * c.zoom), vista * luz);
        });
      }
      const centro = proyectar(0, RADIO * 0.98, z);
      punto(centro.x, centro.y, Math.max(5, 1.1 * centro.zoom), vista * luz * 0.9);
    }

    chispas.forEach((chispa) => {
      while (chispa.z < pos + 2) chispa.z += lejos;
      const x = Math.cos(chispa.angulo) * chispa.radio;
      const y = Math.sin(chispa.angulo) * chispa.radio;
      const a = proyectar(x, y, chispa.z);
      const b = proyectar(x, y, chispa.z + 0.4 + velocidad * 4);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.globalAlpha = visibilidad(chispa.z - pos, lejos) * luz * 0.7;
      ctx.strokeStyle = '#b6ffd3';
      ctx.lineWidth = Math.max(0.8, 0.06 * a.zoom);
      ctx.stroke();
    });
    ctx.restore();
    oscurecerTexto();
  }

  // Sombra para que el texto se lea sobre las luces.
  function oscurecerTexto() {
    ctx.save();
    ctx.globalAlpha = 1;
    if (ancho < 861) {
      const inicio = Math.max(0, 1 - scrollY / (alto * 0.7));
      ctx.fillStyle = 'rgba(3,3,5,' + (0.34 * (1 - inicio)) + ')';
      ctx.fillRect(0, 0, ancho, alto);
      if (inicio > 0) {
        const sombraHero = ctx.createLinearGradient(0, alto * 0.34, 0, alto * 0.54);
        sombraHero.addColorStop(0, 'rgba(3,3,5,0)');
        sombraHero.addColorStop(1, 'rgba(3,3,5,' + (0.9 * inicio) + ')');
        ctx.fillStyle = sombraHero;
        ctx.fillRect(0, alto * 0.34, ancho, alto * 0.66);
      }
    } else {
      if (!sombra) {
        sombra = ctx.createLinearGradient(0, 0, ancho * 0.62, 0);
        sombra.addColorStop(0, 'rgba(3,3,5,.86)');
        sombra.addColorStop(0.62, 'rgba(3,3,5,.62)');
        sombra.addColorStop(1, 'rgba(3,3,5,0)');
      }
      ctx.fillStyle = sombra;
      ctx.fillRect(0, 0, ancho, alto);
      ctx.fillStyle = 'rgba(3,3,5,' + velo + ')';
      ctx.fillRect(0, 0, ancho, alto);
    }
    ctx.restore();
  }

  function ciclo(tiempo) {
    if (!document.hidden) {
      const meta = scrollY * (ancho < 861 ? 0.09 : 0.055) + tiempo * 0.0016;
      const nuevo = pos + (meta - pos) * 0.09;
      velocidad += (Math.max(0, nuevo - pos) - velocidad) * 0.12;
      pos = nuevo;
      dibujar(tiempo);
    }
    requestAnimationFrame(ciclo);
  }

  ajustar();
  addEventListener('load', ajustar);
  document.fonts && document.fonts.ready.then(ajustar);
  setTimeout(ajustar, 1600);
  document.documentElement.classList.add('viaje');
  // En telefono la barra del navegador cambia el alto; solo importa el ancho.
  addEventListener('resize', () => {
    if (innerWidth !== anchoAnterior) {
      anchoAnterior = innerWidth;
      ajustar();
    }
  });
  anchoAnterior = innerWidth;
  requestAnimationFrame(ciclo);

  window.NSViaje = {
    mundo(nombre) {
      const mundo = MUNDOS[nombre];
      if (!mundo) return;
      metaFuerza = mundo.luz;
      metaVelo = mundo.velo;
    },
  };
})();

(function () {
  if (!window.NS) return;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const orbe = hero.querySelector('.orbe');

  function entrada() {
    SplitText.create(hero.querySelector('h1'), {
      type: 'lines,words',
      mask: 'lines',
      linesClass: 'linea',
      autoSplit: true,
      onSplit(partes) {
        return gsap.from(partes.lines, { yPercent: 115, duration: 1.3, stagger: 0.11, delay: 0.1 });
      },
    });
    gsap.timeline({ delay: 0.45 })
      .from('.hero__sub', { y: 28, autoAlpha: 0, duration: 0.9 })
      .from(['.hero .acciones', '.confianza'], { y: 22, autoAlpha: 0, stagger: 0.09, duration: 0.8, clearProps: 'transform' }, '-=.65')
      .from(orbe, { scale: 0.3, autoAlpha: 0, duration: 1.6 }, 0);
  }

  NS.mm.add(NS.conMovimiento, () => {
    if (document.hidden) {
      document.addEventListener('visibilitychange', entrada, { once: true });
    } else {
      entrada();
    }
  });
})();

(function () {
  document.querySelectorAll('[data-foto]').forEach((elemento) => {
    const imagen = new Image();
    imagen.onload = () => {
      elemento.style.setProperty('--foto', 'url("' + elemento.dataset.foto + '")');
      elemento.classList.add('con-foto');
      document.dispatchEvent(new CustomEvent('foto-lista', { detail: elemento }));
    };
    imagen.src = elemento.dataset.foto;
  });
})();

(function () {
  const seccion = document.querySelector('[data-prueba]');
  if (!seccion) return;
  const boton = seccion.querySelector('[data-hablar]');
  const texto = seccion.querySelector('[data-hablar-texto]');
  const estado = seccion.querySelector('[data-estado]');
  const voces = [...seccion.querySelectorAll('[data-voz-id]')];
  const inicial = estado.textContent;
  const SDK = 'https://cdn.jsdelivr.net/npm/retell-client-js-sdk@3.0.4/+esm';
  const SEGUNDOS = 300;
  let elegida = voces[0];
  let cliente = null;
  let llamada = null;
  let reloj = null;

  function preparar() {
    if (cliente) return Promise.resolve(cliente);
    return import(SDK).then(({ RetellClient }) => {
      cliente = new RetellClient({ key: seccion.dataset.llave });
      return cliente;
    });
  }

  // reCAPTCHA v3: si hay llave de sitio, se carga el script de Google al primer clic
  // y se pide un token nuevo antes de cada llamada (Retell lo exige si esta activado).
  const SITIO = seccion.dataset.recaptcha || '';
  let google = null;
  function cargarGoogle() {
    if (!SITIO) return Promise.resolve(null);
    if (google) return google;
    google = new Promise((listo, falla) => {
      const s = document.createElement('script');
      s.src = 'https://www.google.com/recaptcha/api.js?render=' + encodeURIComponent(SITIO);
      s.async = true;
      s.onload = () => window.grecaptcha.ready(() => listo(window.grecaptcha));
      s.onerror = falla;
      document.head.appendChild(s);
    });
    return google;
  }
  async function boleto() {
    const g = await cargarGoogle();
    return g ? g.execute(SITIO, { action: 'llamada' }) : undefined;
  }

  function mostrar(mensaje, fase) {
    estado.textContent = mensaje;
    seccion.dataset.fase = fase;
  }

  function bloquear(activo) {
    voces.forEach((voz) => { voz.disabled = activo; });
  }

  function terminar(mensaje) {
    clearInterval(reloj);
    llamada = null;
    bloquear(false);
    boton.disabled = false;
    texto.textContent = 'Hablar con ' + elegida.dataset.nombre;
    mostrar(mensaje, 'fin');
  }

  function colgar() {
    clearInterval(reloj);
    if (llamada) llamada.end();
  }

  function contar() {
    let restante = SEGUNDOS;
    const pintar = () => {
      const seg = String(restante % 60).padStart(2, '0');
      mostrar('En llamada con ' + elegida.dataset.nombre + ' · ' + Math.floor(restante / 60) + ':' + seg, 'viva');
    };
    pintar();
    reloj = setInterval(() => {
      restante -= 1;
      if (restante <= 0) colgar();
      else pintar();
    }, 1000);
  }

  function error(detalle) {
    const micro = /permission|notallowed|microphone/i.test(String(detalle && (detalle.name + detalle.message)));
    terminar(micro ? 'Necesito permiso del micrófono para hablar contigo.' : 'No se pudo conectar. Intenta otra vez.');
  }

  async function hablar() {
    if (llamada) {
      colgar();
      return;
    }
    boton.disabled = true;
    bloquear(true);
    mostrar('Conectando con ' + elegida.dataset.nombre + '…', 'conectando');
    try {
      const [listo, recaptchaToken] = await Promise.all([preparar(), boleto()]);
      llamada = listo.createWebCall({
        agent_id: seccion.dataset.agente,
        ...(recaptchaToken ? { recaptchaToken } : {}),
        agent_override: { agent: { voice_id: elegida.dataset.vozId } },
        retell_llm_dynamic_variables: { nombre: elegida.dataset.nombre },
        hooks: {
          onStatus(valor) {
            if (valor === 'live') {
              boton.disabled = false;
              texto.textContent = 'Colgar';
              contar();
            }
          },
          onEnd() { if (llamada) terminar('Llamada terminada. ¿La quieres en tu negocio?'); },
          onError: error,
        },
      });
    } catch (fallo) {
      error(fallo);
    }
  }

  voces.forEach((voz) => {
    voz.addEventListener('click', () => {
      elegida = voz;
      voces.forEach((v) => v.setAttribute('aria-pressed', String(v === voz)));
      texto.textContent = 'Hablar con ' + voz.dataset.nombre;
      estado.textContent = inicial;
      delete seccion.dataset.fase;
    });
  });
  boton.addEventListener('click', hablar);

  if (seccion.dataset.llave) {
    new IntersectionObserver((entradas, vigia) => {
      if (entradas[0].isIntersecting) {
        vigia.disconnect();
        preparar().catch(() => {});
      }
    }, { rootMargin: '600px' }).observe(seccion);
  } else {
    boton.disabled = true;
    estado.textContent = 'La prueba en vivo estará disponible pronto.';
  }
})();

(function () {
  const elector = document.querySelector('[data-elector]');
  if (!elector) return;
  const hero = document.querySelector('[data-llamada]');
  const orbe = elector.querySelector('[data-hablar]');
  const titulo = elector.querySelector('[data-orbe-texto]');
  const sub = elector.querySelector('[data-estado]');
  const foto = elector.querySelector('[data-orbe-foto]');
  const personas = [...elector.querySelectorAll('[data-persona]')];
  const audio = new Audio();
  audio.preload = 'none';
  let turno = 0;
  let reloj = null;

  function detenerAudio() {
    audio.pause();
    hero.classList.remove('voz-sonando');
  }

  function pintar() {
    const persona = personas[turno];
    const nombre = persona.dataset.nombre;
    hero.dataset.persona = persona.dataset.persona;
    personas.forEach((p) => p.setAttribute('aria-pressed', String(p === persona)));
    titulo.textContent = 'Escucha a ' + nombre;
    sub.textContent = 'Ejemplo de voz';
    foto.style.backgroundImage = persona.classList.contains('con-foto') ? 'url("' + persona.dataset.foto + '")' : 'none';
    orbe.classList.toggle('orbe--con-foto', persona.classList.contains('con-foto'));
    orbe.setAttribute('aria-label', 'Escuchar ejemplo de voz de ' + nombre);
  }

  function elegir(indice) {
    turno = indice;
    detenerAudio();
    pintar();
  }

  function detenerGiro() {
    clearInterval(reloj);
    reloj = null;
  }

  personas.forEach((persona, i) => {
    persona.addEventListener('click', () => {
      detenerGiro();
      elegir(i);
    });
  });

  orbe.addEventListener('click', () => {
    detenerGiro();
    const persona = personas[turno];
    if (!persona.dataset.audio) return;
    if (!audio.paused) {
      detenerAudio();
      sub.textContent = 'Ejemplo de voz';
      return;
    }
    audio.src = persona.dataset.audio;
    hero.classList.add('voz-sonando');
    sub.textContent = 'Sonando…';
    audio.play().catch(() => {
      hero.classList.remove('voz-sonando');
      sub.textContent = 'Toca otra vez';
    });
  });
  audio.addEventListener('ended', () => {
    hero.classList.remove('voz-sonando');
    sub.textContent = 'Ejemplo de voz';
  });

  document.addEventListener('foto-lista', (evento) => { if (evento.detail === personas[turno]) pintar(); });
  pintar();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  reloj = setInterval(() => {
    if (!document.hidden && scrollY < innerHeight * 0.6) elegir((turno + 1) % personas.length);
  }, 3200);
})();

(function () {
  const cabecera = document.querySelector('.cabecera');
  if (!cabecera || !window.NS) return;
  NS.mm.add(NS.conMovimiento, () => {
    const entrar = () => {
      SplitText.create(cabecera.querySelector('h1'), {
        type: 'lines,words', mask: 'lines', linesClass: 'linea', autoSplit: true,
        onSplit: (partes) => gsap.from(partes.lines, { yPercent: 112, duration: 1.1, stagger: 0.09 }),
      });
      gsap.from(cabecera.querySelectorAll('.migas, .cabecera__texto p'), { y: 22, autoAlpha: 0, duration: 0.8, stagger: 0.1, delay: 0.25 });
      gsap.from(cabecera.querySelector('.emblema'), { scale: 0.4, autoAlpha: 0, duration: 1.2, delay: 0.15 });
    };
    if (document.hidden) document.addEventListener('visibilitychange', entrar, { once: true });
    else entrar();
  });
})();

(function () {
  const tarjeta = document.querySelector(".servicio--llamadas");
  if (!tarjeta || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([e]) => tarjeta.classList.toggle("en-pantalla", e.isIntersecting)).observe(tarjeta);
})();

(function () {
  if (!window.NS) return;
  NS.escenas.llamada = function (seccion) {
    const piezas = seccion.querySelectorAll('.globo, .recado');
    const linea = gsap.timeline({ scrollTrigger: { trigger: seccion, start: 'top top', end: '+=210%', scrub: 0.7, pin: true, anticipatePin: 1 } });
    piezas.forEach((pieza, i) => {
      linea.from(pieza, { y: 34, scale: 0.94, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, i + 0.2);
    });
  };
})();

(() => {
  // Tablilla NFC: se arrastra la linea verde de abajo hacia arriba para "imprimir" el diseño.
  const escena = document.querySelector('[data-nfc-escena]');
  if (!escena) return;
  const foto = escena.querySelector('.nfc-escena__foto');
  const agarre = escena.querySelector('.nfc-escena__agarre');
  const control = escena.querySelector('.nfc-escena__control');
  let arrastrando = false;

  const pintar = (p) => {
    p = Math.min(1, Math.max(0, p));
    escena.style.setProperty('--p', p.toFixed(4));
    escena.classList.toggle('es-blanca', p < 0.5);
    control.value = Math.round(p * 100);
  };
  // La linea vive entre el 80.5% (abajo) y el 17% (arriba) del alto de la foto.
  const desdeY = (y) => {
    const caja = foto.getBoundingClientRect();
    return (0.805 - (y - caja.top) / caja.height) / 0.635;
  };
  const empezar = (e) => {
    arrastrando = true;
    escena.classList.add('ya-movio');
    pintar(desdeY(e.clientY));
    e.preventDefault();
  };
  // Mouse: se arrastra desde cualquier parte de la foto. Dedo: solo desde el botón,
  // para que deslizar sobre la foto siga bajando la página.
  foto.addEventListener('pointerdown', (e) => {
    if (escena.classList.contains('es-resenas')) return;
    if (e.pointerType === 'mouse' || e.target === agarre) empezar(e);
  });
  addEventListener('pointermove', (e) => { if (arrastrando) pintar(desdeY(e.clientY)); });
  addEventListener('pointerup', () => { arrastrando = false; });
  addEventListener('pointercancel', () => { arrastrando = false; });
  // Teclado: flechas sobre el control oculto.
  control.addEventListener('input', () => { escena.classList.add('ya-movio'); pintar(control.value / 100); });
  // Cambiar entre diseño propio y reseñas de Google. La de reseñas se ve fija,
  // sin la linea: el efecto de "imprimir" es solo para el diseño que hacemos.
  const disenos = escena.querySelectorAll('[data-diseno]');
  escena.querySelectorAll('[data-ver]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const resenas = boton.dataset.ver === 'resenas';
      disenos.forEach((img) => { img.hidden = img.dataset.diseno !== boton.dataset.ver; });
      escena.querySelectorAll('[data-ver]').forEach((b) => b.setAttribute('aria-pressed', String(b === boton)));
      escena.classList.toggle('es-resenas', resenas);
      arrastrando = false;
      pintar(resenas ? 1 : 0.15);
    });
  });
  pintar(0.15);
})();

(() => {
  // Agenda de visita: pinta los proximos dias habiles y arma el mensaje de WhatsApp.
  const form = document.querySelector('[data-agenda]');
  if (!form) return;
  const dias = form.querySelector('[data-agenda-dias]');
  const direccion = form.querySelector('[data-agenda-direccion]');
  const NOMBRES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // Desde mañana, 8 dias de lunes a sabado (los domingos no se atiende).
  const html = [];
  const d = new Date();
  while (html.length < 8) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    const valor = LARGOS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()];
    html.push('<label><input type="radio" name="dia" value="' + valor + '"' + (html.length ? '' : ' required') + '><span><small>' + NOMBRES[d.getDay()] + '</small><b>' + d.getDate() + '</b></span></label>');
  }
  dias.innerHTML = html.join('');

  // La direccion solo se pide si la visita es en el negocio.
  const revisarModo = () => {
    const enNegocio = form.modo.value === 'En mi negocio';
    direccion.hidden = !enNegocio;
    direccion.querySelector('input').required = enNegocio;
  };
  form.querySelectorAll('input[name="modo"]').forEach((r) => r.addEventListener('change', revisarModo));
  revisarModo();

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const datos = new FormData(form);
    const intereses = datos.getAll('interes');
    const lineas = [
      'Hola Raúl, quiero agendar una cita.',
      '',
      'Modo: ' + datos.get('modo'),
      'Día: ' + datos.get('dia') + ', ' + datos.get('hora'),
      'Nombre: ' + datos.get('nombre'),
      'Negocio: ' + datos.get('negocio'),
    ];
    if (datos.get('modo') === 'En mi negocio') lineas.push('Dirección: ' + datos.get('direccion'));
    if (intereses.length) lineas.push('Me interesa: ' + intereses.join(', '));
    window.location.href = form.dataset.whatsapp + '?text=' + encodeURIComponent(lineas.join('\n'));
  });
})();

(() => {
  // Videos del estudio: se reproducen sin sonido al verse y se pausan al salir.
  const videos = document.querySelectorAll('video[data-auto]');
  if (!videos.length) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!quieto && 'IntersectionObserver' in window) {
    const ojo = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
      });
    }, { threshold: 0.4 });
    videos.forEach((v) => ojo.observe(v));
  }
  // Boton de sonido: solo un video suena a la vez.
  document.querySelectorAll('[data-sonido]').forEach((boton) => {
    const v = boton.parentElement.querySelector('video');
    boton.setAttribute('aria-pressed', 'false');
    boton.addEventListener('click', () => {
      const activar = v.muted;
      videos.forEach((otro) => { otro.muted = true; });
      document.querySelectorAll('[data-sonido]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      v.muted = !activar;
      if (activar) { v.play().catch(() => {}); boton.setAttribute('aria-pressed', 'true'); }
    });
  });
})();

(function () {
  var raiz = document.querySelector('[data-menu-demo]');
  if (!raiz) return;
  var g = window.gsap;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anima = !!g && !quieto;
  var $ = function (s, c) { return (c || raiz).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || raiz).querySelectorAll(s)); };
  var pesos = function (n) { return '$' + Math.round(n).toLocaleString('es-MX'); };
  var hora = function (d) { return (d || new Date()).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); };
  function nodo(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var pantalla = $('.md__pantalla'), carrito = $('[data-md-carrito]'), wa = $('[data-md-wa]'), aviso = $('[data-md-aviso]');
  var pedido = {}, tocado = false, enviando = false, visible = false, pestana = 'pedidos', sinVer = 0;
  var folio = 1042, entregados = 27;
  var kpi = { ventas: 4870, pedidos: 31 };
  var vendidos = { 'Combo Cruji': 14, 'Tenders clásicos': 11, 'Tenders búfalo': 8, 'Agua de jamaica': 7 };
  var horas = [[12, 2], [13, 4], [14, 6], [15, 3], [16, 3], [17, 5], [18, 8]];

  // ---------- Avisos ----------
  function avisar(titulo, texto) {
    aviso.textContent = '';
    var d = nodo('div'); d.append(nodo('b', null, titulo), nodo('small', null, texto)); aviso.append(d);
    if (!anima) { aviso.style.opacity = 1; aviso.style.visibility = 'visible'; clearTimeout(avisar.t); avisar.t = setTimeout(function () { aviso.style.opacity = 0; aviso.style.visibility = 'hidden'; }, 3200); return; }
    g.killTweensOf(aviso);
    g.timeline().fromTo(aviso, { autoAlpha: 0, y: -16, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(1.6)' })
      .to(aviso, { autoAlpha: 0, y: -10, duration: .35, ease: 'power2.in' }, '+=2.8');
  }

  // ---------- Pestañas del panel ----------
  function abrir(tab) {
    if (tab === pestana) return;
    var antes = $('[data-pane="' + pestana + '"]'), despues = $('[data-pane="' + tab + '"]');
    pestana = tab;
    $$('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === tab)); });
    antes.hidden = true; despues.hidden = false;
    if (tab === 'pedidos') { sinVer = 0; globo(); trazar(); }
    if (anima) g.fromTo(despues, { y: 12, autoAlpha: .2 }, { y: 0, autoAlpha: 1, duration: .45, ease: 'power3.out', clearProps: 'all' });
    if (tab === 'resultados' && !$('[data-md-res]').hidden) { ventas(true); dona(); grafica(true); top(true); }
  }
  $$('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { tocado = true; abrir(b.dataset.tab); }); });
  function globo() { var gl = $('[data-md-globo]'); gl.hidden = !sinVer; gl.textContent = sinVer; }

  // ---------- Comandas ----------
  var CANAL = { web: ['canal--web', 'Menú en línea'], wa: ['canal--wa', 'WhatsApp'], tel: ['canal--tel', 'Agente de IA'], mano: ['canal--mano', 'A mano'] };
  function tiempo(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function comanda(d) {
    var t = nodo('article', 'md__ticket' + (d.tuyo ? ' tuyo' : ''));
    t.dataset.t0 = d.t0 || Date.now();
    t.dataset.total = d.total;
    var c = CANAL[d.canal];
    var h = nodo('header');
    var izq = nodo('div'); izq.append(nodo('b', 'md__folio', '#' + d.folio), nodo('span', 'canal ' + c[0], c[1]));
    h.append(izq, nodo('span', 'md__tiempo', '0:00'));
    var quien = nodo('p', 'md__quien'); quien.append(nodo('strong', null, d.cliente), nodo('span', 'md__tipo md__tipo--' + (d.tipo === 'Domicilio' ? 'dom' : 'rec'), d.tipo));
    var ul = nodo('ul', 'md__lineas');
    d.lineas.forEach(function (l) {
      var li = nodo('li'); li.append(nodo('b', null, l[0] + '×'), nodo('span', null, l[1]));
      if (l[2]) li.append(nodo('em', 'md__mod md__mod--' + (/^APARTE/.test(l[2]) ? 'aparte' : 'sin'), l[2]));
      ul.append(li);
    });
    t.append(h, quien, ul);
    if (d.cambios) t.append(nodo('p', 'md__cambios', 'CON CAMBIOS · ' + d.cambios));
    var f = nodo('footer'); f.append(nodo('strong', null, pesos(d.total)));
    var b = nodo('button', null, 'Empezar'); b.type = 'button'; f.append(b);
    t.append(f);
    b.addEventListener('click', function () { tocado = true; mover(t, t.parentNode.dataset.mdPila === 'nuevo' ? 'prep' : 'listo'); });
    pintarTiempo(t);
    return t;
  }
  function pintarTiempo(t) {
    var ms = Date.now() - Number(t.dataset.t0), m = ms / 60000;
    t.querySelector('.md__tiempo').textContent = tiempo(ms);
    t.classList.toggle('tarde', m >= 8 && m < 15);
    t.classList.toggle('urgente', m >= 15);
  }
  setInterval(function () { if (visible) $$('.md__ticket').forEach(pintarTiempo); }, 1000);

  function contar() {
    ['nuevo', 'prep', 'listo'].forEach(function (k) { $('[data-md-cuenta="' + k + '"]').textContent = $('[data-md-pila="' + k + '"]').children.length; });
    var por = $('[data-md-pila="nuevo"]').children.length + $('[data-md-pila="prep"]').children.length;
    $('[data-md-kpi="atender"]').textContent = por;
    $('[data-md-entregados]').textContent = entregados;
  }
  function mover(t, destino) {
    var pila = $('[data-md-pila="' + destino + '"]');
    var antes = t.getBoundingClientRect();
    pila.prepend(t);
    var b = t.querySelector('footer button');
    if (destino === 'prep') b.textContent = 'Listo';
    if (destino === 'listo') { t.dataset.t0 = Date.now(); b.textContent = t.classList.contains('pagado') ? 'Entregar' : 'Cobrar'; }
    var despues = t.getBoundingClientRect();
    if (anima && antes.width && despues.width) g.from(t, { x: antes.left - despues.left, y: antes.top - despues.top, duration: .6, ease: 'power3.inOut' });
    var listos = $('[data-md-pila="listo"]');
    while (listos.children.length > 3) { listos.lastElementChild.remove(); entregados++; }
    contar();
  }
  // En Listos: "Cobrar" pide el método y lo suma a la caja; luego "Entregar" la saca.
  raiz.addEventListener('click', function (e) {
    var b = e.target.closest('.md__columna[data-col="listo"] footer button');
    if (!b) return;
    e.stopImmediatePropagation();
    var t = b.closest('.md__ticket');
    if (b.dataset.metodo) {
      var total = Number(t.dataset.total);
      cobrar(b.dataset.metodo, total, 'Pedido ' + t.querySelector('.md__folio').textContent);
      marcarPagado(t, b.textContent, 'Entregar');
      return;
    }
    if (b.textContent === 'Cobrar') {
      tocado = true;
      var pie = t.querySelector('footer'); b.remove();
      var grupo = nodo('div', 'md__metodos');
      [['efectivo', 'Efectivo'], ['tarjeta', 'Tarjeta'], ['transferencia', 'Transf.']].forEach(function (m) { var x = nodo('button', null, m[1]); x.type = 'button'; x.dataset.metodo = m[0]; grupo.append(x); });
      pie.append(grupo);
      if (anima) g.from(grupo.children, { y: 8, autoAlpha: 0, duration: .3, stagger: .05 });
      return;
    }
    entregados++;
    if (anima) g.to(t, { x: 40, autoAlpha: 0, duration: .35, ease: 'power2.in', onComplete: function () { t.remove(); contar(); } });
    else { t.remove(); contar(); }
  }, true);

  function marcarPagado(t, metodo, siguiente) {
    t.classList.add('pagado');
    var f = t.querySelector('footer'); f.querySelectorAll('button, .md__metodos').forEach(function (x) { x.remove(); });
    var sello = nodo('em', 'md__pagado', 'PAGADO · ' + metodo); f.append(sello);
    var ent = nodo('button', null, siguiente); ent.type = 'button'; f.append(ent);
    if (siguiente === 'Empezar') ent.addEventListener('click', function () { mover(t, t.parentNode.dataset.mdPila === 'nuevo' ? 'prep' : 'listo'); });
    if (anima) g.from(sello, { scale: 1.6, autoAlpha: 0, duration: .4, ease: 'back.out(2)' });
  }

  // ---------- Captura de mostrador ----------
  var pos = $('[data-md-pos]'), posPedido = {};
  var posProd = pos.querySelector('[data-md-pos-prod]');
  $$('[data-md-lista] li').forEach(function (li) {
    var b = nodo('button', 'md__pos-prod'); b.type = 'button';
    var fig = li.querySelector('figure').cloneNode(true);
    b.append(fig, nodo('b', null, li.querySelector('strong').textContent), nodo('span', null, li.querySelector('em').textContent));
    b.dataset.id = li.dataset.id;
    b.addEventListener('click', function () {
      if (li.classList.contains('agotado')) { avisar('Agotado', li.querySelector('strong').textContent + ' no está disponible'); return; }
      var id = li.dataset.id;
      posPedido[id] = posPedido[id] || { n: 0, nombre: li.querySelector('strong').textContent, precio: Number(li.dataset.precio) };
      posPedido[id].n++;
      pintarPos();
      if (anima) g.fromTo(b, { scale: .94 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
    });
    posProd.append(b);
  });
  grupo('[data-md-pos-tipo]');
  function posTotal() { return Object.keys(posPedido).reduce(function (a, k) { return a + posPedido[k].n * posPedido[k].precio; }, 0); }
  function pintarPos() {
    var ul = pos.querySelector('[data-md-pos-lista]'); ul.textContent = '';
    var ks = Object.keys(posPedido);
    if (!ks.length) ul.append(nodo('li', 'vacio', 'Sin platillos todavía'));
    ks.forEach(function (k) {
      var p = posPedido[k], li = nodo('li'), quita = nodo('button', null, '−'); quita.type = 'button'; quita.setAttribute('aria-label', 'Quitar ' + p.nombre);
      quita.addEventListener('click', function () { p.n--; if (!p.n) delete posPedido[k]; pintarPos(); });
      li.append(nodo('b', null, p.n + '×'), nodo('span', null, p.nombre), nodo('strong', null, pesos(p.n * p.precio)), quita); ul.append(li);
    });
    pos.querySelector('[data-md-pos-total]').textContent = pesos(posTotal());
    pos.querySelector('[data-md-pos-cocina]').disabled = pos.querySelector('[data-md-pos-cobrar]').disabled = !ks.length;
  }
  function abrirPos() {
    posPedido = {}; pintarPos(); pos.querySelector('[data-md-pos-metodos]').hidden = true; pos.querySelector('[data-md-pos-acciones]').hidden = false;
    var casa = getComputedStyle(svg).display === 'none' ? document.body : $('[data-md-panel]');
    if (pos.parentNode !== casa) casa.append(pos);
    pos.hidden = false;
    if (anima) { g.fromTo(pos, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25 }); g.from(pos.querySelector('.md__pos-caja'), { y: 24, scale: .97, duration: .45, ease: 'expo.out' }); g.from(pos.querySelectorAll('.md__pos-prod'), { y: 12, autoAlpha: 0, duration: .35, stagger: .04, delay: .1 }); }
  }
  function cerrarPos() {
    if (anima) g.to(pos, { autoAlpha: 0, duration: .2, onComplete: function () { pos.hidden = true; g.set(pos, { clearProps: 'all' }); } });
    else pos.hidden = true;
  }
  pos.querySelector('[data-md-pos-cerrar]').addEventListener('click', cerrarPos);
  function mandarPos(metodo, etiqueta) {
    var lineas = Object.keys(posPedido).map(function (k) { return [posPedido[k].n, posPedido[k].nombre]; }), total = posTotal();
    var tipo = pos.querySelector('[data-md-pos-tipo] [aria-pressed="true"]').dataset.v;
    cerrarPos();
    var t = entra({ folio: ++folio, cliente: 'Mostrador', canal: 'mano', tipo: tipo, lineas: lineas, total: total });
    if (metodo) { cobrar(metodo, total, 'Pedido #' + folio); marcarPagado(t, etiqueta, 'Empezar'); }
  }
  pos.querySelector('[data-md-pos-cocina]').addEventListener('click', function () { mandarPos(); });
  pos.querySelector('[data-md-pos-cobrar]').addEventListener('click', function () {
    pos.querySelector('[data-md-pos-acciones]').hidden = true; pos.querySelector('[data-md-pos-metodos]').hidden = false;
    if (anima) g.from($pos.querySelector('[data-md-pos-metodos] button'), { y: 8, autoAlpha: 0, duration: .3, stagger: .05 });
  });
  $$('[data-pm]').forEach(function (b) { b.addEventListener('click', function () { mandarPos(b.dataset.pm, b.textContent); }); });

  // ---------- Caja ----------
  var caja = { efectivo: 2340, tarjeta: 1610, transferencia: 920, fondo: 500, retiros: 300, ingresos: 0 };
  var movs = $('[data-md-movs]');
  function mov(texto, monto, cuando) {
    var li = nodo('li', monto < 0 ? 'sale' : '');
    li.append(nodo('span', null, cuando || hora()), nodo('b', null, texto), nodo('strong', null, (monto < 0 ? '−' : '+') + pesos(Math.abs(monto))));
    movs.prepend(li);
    while (movs.children.length > 6) movs.lastElementChild.remove();
    if (anima && !cuando) g.from(li, { x: -16, autoAlpha: 0, duration: .4, ease: 'power3.out' });
  }
  function esperado() { return caja.fondo + caja.efectivo - caja.retiros + caja.ingresos; }
  function pintarCaja(an) {
    ['efectivo', 'tarjeta', 'transferencia'].forEach(function (k) {
      var el = $('[data-md-cobro="' + k + '"]');
      if (an && anima) { var o = { v: parseFloat(el.textContent.replace(/[^0-9.]/g, '')) || 0 }; g.to(o, { v: caja[k], duration: 1, onUpdate: function () { el.textContent = pesos(o.v); } }); }
      else el.textContent = pesos(caja[k]);
    });
    $('[data-md-esperado]').textContent = pesos(esperado());
  }
  function cobrar(metodo, total, texto) {
    caja[metodo] += total; pintarCaja(true);
    mov(texto + ' · ' + { efectivo: 'efectivo', tarjeta: 'tarjeta', transferencia: 'transferencia' }[metodo], total);
    avisar('Cobrado ' + pesos(total), 'En ' + metodo + ' · ya está en tu caja');
  }
  mov('Venta #1036 · tarjeta', 254, '1:52 p.m.'); mov('Retiro · proveedor de papas', -300, '12:40 p.m.'); mov('Venta #1031 · efectivo', 189, '12:15 p.m.'); mov('Apertura de caja · fondo', 500, '9:00 a.m.');
  pintarCaja(false);
  $$('[data-md-mov]').forEach(function (b) {
    b.addEventListener('click', function () {
      tocado = true;
      if (b.dataset.mdMov === 'retiro') { caja.retiros += 150; mov('Retiro · compra de hielo', -150); }
      else { caja.ingresos += 200; mov('Ingreso · cambio para la caja', 200); }
      pintarCaja(false);
    });
  });
  $('[data-md-arqueo]').addEventListener('click', function () {
    tocado = true;
    var caj = $('[data-md-arqueo-caja]'), esp = esperado();
    caj.hidden = false;
    $('[data-md-arq="esperado"]').textContent = pesos(esp);
    var cont = $('[data-md-arq="contado"]'), dif = $('[data-md-arq="dif"]');
    dif.textContent = '…'; dif.parentNode.classList.remove('cuadra');
    var cierra = function () {
      cont.textContent = pesos(esp); dif.textContent = '$0 · cuadra'; dif.parentNode.classList.add('cuadra');
      var tk = $('[data-md-ticket80]');
      tk.textContent = 'CRUJI. · CENTRO\nCORTE DE CAJA ' + hora() + '\n--------------------------\nFondo inicial        ' + pesos(caja.fondo) + '\nEfectivo           ' + pesos(caja.efectivo) + '\nTarjeta            ' + pesos(caja.tarjeta) + '\nTransferencia        ' + pesos(caja.transferencia) + '\nRetiros             −' + pesos(caja.retiros) + '\nIngresos            +' + pesos(caja.ingresos) + '\n--------------------------\nDebe haber         ' + pesos(esp) + '\nContado            ' + pesos(esp) + '\nDiferencia              $0\n\nCaja por Noel Studio';
      tk.hidden = false;
      if (anima) g.fromTo(tk, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'steps(16)' });
    };
    if (!anima) { cierra(); return; }
    g.fromTo($$('.md__billetes i'), { y: -60, rotation: function () { return g.utils.random(-25, 25); }, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, stagger: .12, ease: 'bounce.out' });
    var o = { v: 0 };
    g.to(o, { v: esp, duration: 1.6, delay: .3, ease: 'power2.out', onUpdate: function () { cont.textContent = pesos(o.v); }, onComplete: cierra });
  });

  function pintarKpi(k, valor) {
    var el = $('[data-md-kpi="' + k + '"]'), dinero = k !== 'pedidos';
    if (!anima) { el.textContent = dinero ? pesos(valor) : valor; return; }
    var o = { v: parseFloat(el.textContent.replace(/[^0-9.]/g, '')) || 0 };
    g.to(o, { v: valor, duration: 1.2, ease: 'power2.out', onUpdate: function () { el.textContent = dinero ? pesos(o.v) : Math.round(o.v); } });
    el.classList.remove('sube'); void el.offsetWidth; el.classList.add('sube');
  }
  function registrar(d) {
    kpi.ventas += d.total; kpi.pedidos += 1;
    pintarKpi('ventas', kpi.ventas); pintarKpi('pedidos', kpi.pedidos); pintarKpi('ticket', kpi.ventas / kpi.pedidos);
    horas[horas.length - 1][1] += 1;
    d.lineas.forEach(function (l) { var n = l[1].replace(/ \+ papas| 5 pz| 1\/2 L/g, ''); vendidos[n] = (vendidos[n] || 0) + l[0]; });
    if (pestana === 'resultados' && !$('[data-md-res]').hidden) { grafica(false); top(false); if (periodo === 'hoy') ventas(false); }
  }
  function entra(d, desde) {
    if (pestana !== 'pedidos') { sinVer++; globo(); }
    var pila = $('[data-md-pila="nuevo"]');
    while (pila.children.length >= 3) mover(pila.lastElementChild, 'prep');
    var prep = $('[data-md-pila="prep"]');
    while (prep.children.length > 3) mover(prep.lastElementChild, 'listo');
    var t = comanda(d); pila.prepend(t); contar(); registrar(d);
    if (anima && pestana === 'pedidos') {
      t.classList.add('vuela', 'llega');
      if (desde) {
        var a = desde.getBoundingClientRect(), b = t.getBoundingClientRect();
        g.timeline({ onComplete: function () { t.classList.remove('vuela'); } })
          .from(t, { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height * .7 - b.top, scale: .45, rotation: -12, duration: .95, ease: 'expo.out' })
          .from($$('.md__lineas li', t), { x: -10, autoAlpha: 0, duration: .3, stagger: .06 }, '-=.35');
      } else {
        g.from(t, { y: -30, scale: .9, rotationX: -40, transformOrigin: '50% 0', duration: .7, ease: 'back.out(1.6)', onComplete: function () { t.classList.remove('vuela'); } });
      }
      setTimeout(function () { t.classList.remove('llega'); }, 4000);
    }
    avisar('Nuevo pedido #' + d.folio, CANAL[d.canal][1] + ' · ' + d.tipo + ' · ' + pesos(d.total));
    return t;
  }

  var EJEMPLOS = [
    { canal: 'wa', cliente: 'Mariana', tipo: 'Domicilio', lineas: [[2, 'Combo Cruji'], [1, 'Agua de jamaica']], total: 413 },
    { canal: 'tel', cliente: 'Jorge', tipo: 'Recoger', lineas: [[1, 'Tenders búfalo', 'APARTE salsa'], [1, 'Papas sazonadas']], total: 208, cambios: 'pidió papas grandes' },
    { canal: 'tel', cliente: 'Andrea', tipo: 'Domicilio', lineas: [[3, 'Tenders clásicos', 'SIN aderezo']], total: 417 },
    { canal: 'wa', cliente: 'Luis', tipo: 'Recoger', lineas: [[1, 'Burger Cruji + papas'], [2, 'Refresco']], total: 225 }
  ];
  var turno = 0, reloj = null;
  function llegaUno() {
    if (!visible || enviando || document.hidden) return;
    var e = EJEMPLOS[turno++ % EJEMPLOS.length];
    if (agotados[e.lineas[0][1]]) return;
    entra({ folio: ++folio, cliente: e.cliente, canal: e.canal, tipo: e.tipo, lineas: e.lineas, total: e.total, cambios: e.cambios });
  }

  // Comandas iniciales.
  var ahora = Date.now();
  [{ c: 'listo', d: { canal: 'tel', cliente: 'Sofía', tipo: 'Recoger', lineas: [[1, 'Combo Cruji', 'SIN cebolla']], total: 189, t0: ahora - 2 * 60000 } },
   { c: 'prep', d: { canal: 'wa', cliente: 'Paty', tipo: 'Domicilio', lineas: [[1, 'Burger Cruji + papas'], [1, 'Agua de jamaica']], total: 200, t0: ahora - 9 * 60000 } },
   { c: 'nuevo', d: { canal: 'tel', cliente: 'Ramón', tipo: 'Domicilio', lineas: [[2, 'Tenders búfalo', 'APARTE salsa extra']], total: 318, t0: ahora - 3 * 60000, cambios: 'agregó una jamaica' } }
  ].forEach(function (x, i) {
    x.d.folio = 1039 + i;
    var t = comanda(x.d);
    if (x.c === 'prep') t.querySelector('footer button').textContent = 'Listo';
    if (x.c === 'listo') t.querySelector('footer button').textContent = 'Cobrar';
    $('[data-md-pila="' + x.c + '"]').append(t);
  });
  contar();
  function marcarHora() { $('[data-md-reloj]').textContent = 'En línea · ' + hora(); }
  marcarHora(); setInterval(marcarHora, 30000);

  $('[data-md-nuevo]').addEventListener('click', function () { tocado = true; abrir('pedidos'); abrirPos(); });
  $('[data-md-imprimir]').addEventListener('click', function () { tocado = true; avisar('Comandas enviadas', 'A la impresora de cocina'); });

  // ---------- Disponibilidad (sincroniza con el celular) ----------
  var agotados = {};
  var dispo = $('[data-md-dispo]');
  $$('[data-md-lista] li').forEach(function (li) {
    var fila = nodo('li'), nombre = li.querySelector('strong').textContent;
    var sw = nodo('button', 'md__switch'); sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', 'true'); sw.setAttribute('aria-label', 'Disponible: ' + nombre);
    sw.append(nodo('i'));
    var txt = nodo('div'); txt.append(nodo('b', null, nombre), nodo('small', null, li.querySelector('em').textContent));
    var est = nodo('span', 'md__estado', 'Disponible');
    fila.append(txt, est, sw); dispo.append(fila);
    sw.addEventListener('click', function () {
      tocado = true;
      var si = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(si));
      est.textContent = si ? 'Disponible' : 'Agotado'; fila.classList.toggle('fuera', !si);
      li.classList.toggle('agotado', !si);
      li.querySelector('[data-mas]').disabled = !si;
      if (si) delete agotados[nombre]; else agotados[nombre] = true;
      if (!si && pedido[li.dataset.id]) { delete pedido[li.dataset.id]; li.classList.remove('lleva'); li.querySelector('output').textContent = 0; pintarCarrito(); }
      if (anima) g.fromTo(li, { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1, .4)' });
      avisar(nombre + (si ? ' disponible otra vez' : ' agotado'), si ? 'Ya se puede pedir en tu menú' : 'Tu menú y tu agente de IA ya no lo ofrecen');
    });
  });

  // ---------- Resultados con PIN ----------
  function grafica(an) {
    var max = Math.max.apply(null, horas.map(function (h) { return h[1]; }));
    var cont = $('[data-md-grafica]'); cont.textContent = '';
    horas.forEach(function (h, i) {
      var d = nodo('div', i === horas.length - 1 ? 'ahora' : ''), b = nodo('i');
      b.style.height = Math.max(4, h[1] / max * 82) + '%';
      d.append(nodo('em', null, h[1]), b, nodo('span', null, h[0])); cont.append(d);
    });
    if (an && anima) g.from($$('i', cont), { scaleY: .1, duration: .9, ease: 'power3.out', stagger: .05 });
  }
  function top(an) {
    var lista = Object.keys(vendidos).sort(function (a, b) { return vendidos[b] - vendidos[a]; }).slice(0, 4);
    var max = vendidos[lista[0]], ol = $('[data-md-top]'); ol.textContent = '';
    lista.forEach(function (n) {
      var li = nodo('li'), u = nodo('u'), i = nodo('i'); i.style.width = (vendidos[n] / max * 100) + '%'; u.append(i);
      li.append(nodo('b', null, n), nodo('span', null, vendidos[n] + ' pz'), u); ol.append(li);
    });
    if (an && anima) g.from($$('u i', ol), { scaleX: .1, duration: .8, ease: 'power3.out', stagger: .06 });
  }
  var PER = {
    hoy: { rango: 'hoy por hora', ejes: ['12', '13', '14', '15', '16', '17', '18'], v: [320, 610, 880, 540, 410, 690, 1420], antes: [280, 520, 760, 600, 380, 610, 1100], pedidos: null },
    semana: { rango: 'esta semana', ejes: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], v: [3900, 4200, 3700, 5100, 7400, 9800, 8600], antes: [3600, 3900, 3500, 4300, 6200, 8100, 7900], pedidos: 271 },
    mes: { rango: 'este mes por semana', ejes: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'], v: [31800, 36400, 39100, 42700], antes: [29500, 30200, 33800, 35100], pedidos: 958 }
  };
  var periodo = 'semana';
  function curva(vals, max, w, h) {
    var paso = w / (vals.length - 1);
    var pts = vals.map(function (v, i) { return [i * paso, h - 8 - (v / max) * (h - 24)]; });
    var d = 'M' + pts[0][0] + ',' + pts[0][1];
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], cx = (a[0] + b[0]) / 2; d += ' C' + cx + ',' + a[1] + ' ' + cx + ',' + b[1] + ' ' + b[0] + ',' + b[1]; }
    return d;
  }
  function ventas(an) {
    var p = PER[periodo];
    if (periodo === 'hoy') { p.v[p.v.length - 1] = Math.max(p.v[p.v.length - 1], kpi.ventas - p.v.slice(0, -1).reduce(function (a, b) { return a + b; }, 0)); }
    var total = p.v.reduce(function (a, b) { return a + b; }, 0), antes = p.antes.reduce(function (a, b) { return a + b; }, 0);
    var pedidos = periodo === 'hoy' ? kpi.pedidos : p.pedidos;
    var cambio = Math.round((total / antes - 1) * 100);
    var put = function (k, txt) { $('[data-md-v="' + k + '"]').textContent = txt; };
    put('rango', p.rango); put('cambio', (cambio >= 0 ? '+' : '') + cambio + '%');
    var tot = $('[data-md-v="total"]'), ped = $('[data-md-v="pedidos"]'), tic = $('[data-md-v="ticket"]');
    if (an && anima) { var o = { t: 0, p: 0 }; g.to(o, { t: total, p: pedidos, duration: 1.1, ease: 'power2.out', onUpdate: function () { tot.textContent = pesos(o.t); ped.textContent = Math.round(o.p); tic.textContent = pesos(o.p ? o.t / o.p : 0); } }); }
    else { tot.textContent = pesos(total); ped.textContent = pedidos; tic.textContent = pesos(total / pedidos); }
    var max = Math.max.apply(null, p.v.concat(p.antes)) * 1.08, svg = $('[data-md-linea]');
    var d = curva(p.v, max, 600, 170);
    svg.querySelector('.trazo').setAttribute('d', d);
    svg.querySelector('.area').setAttribute('d', d + ' L600,170 L0,170 Z');
    svg.querySelector('.antes').setAttribute('d', curva(p.antes, max, 600, 170));
    var ejes = $('[data-md-ejes]'); ejes.textContent = ''; p.ejes.forEach(function (e) { ejes.append(nodo('span', null, e)); });
    if (anima) {
      var tr = svg.querySelector('.trazo'), L = tr.getTotalLength();
      g.fromTo(tr, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' });
      g.fromTo(svg.querySelector('.area'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .8, delay: .5 });
    }
  }
  var CANALES = [['Agente de IA', 38, '#53bdeb'], ['WhatsApp', 24, '#25d366'], ['Menú en línea', 22, '#f5b919'], ['A mano', 16, '#9aa3a7']];
  function dona() {
    var svg = $('[data-md-dona]'), ley = $('[data-md-leyenda]'), ns = 'http://www.w3.org/2000/svg', acum = 0;
    svg.textContent = ''; ley.textContent = '';
    CANALES.forEach(function (c) {
      var ci = document.createElementNS(ns, 'circle');
      ci.setAttribute('cx', 21); ci.setAttribute('cy', 21); ci.setAttribute('r', 15.915); ci.setAttribute('fill', 'none'); ci.setAttribute('stroke', c[2]); ci.setAttribute('stroke-width', 6);
      ci.setAttribute('stroke-dasharray', c[1] + ' ' + (100 - c[1])); ci.setAttribute('stroke-dashoffset', 25 - acum);
      svg.append(ci); acum += c[1];
      var li = nodo('li'); li.style.setProperty('--c', c[2]); li.append(nodo('span', null, c[0]), nodo('b', null, c[1] + '%')); ley.append(li);
      if (anima) g.from(ci, { attr: { 'stroke-dasharray': '0 100' }, duration: 1, ease: 'power2.out' });
    });
  }
  $$('[data-per]').forEach(function (b) {
    b.addEventListener('click', function () {
      tocado = true; periodo = b.dataset.per;
      $$('[data-per]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      ventas(true);
    });
  });
  $('[data-md-pin-entrar]').addEventListener('click', function () {
    tocado = true;
    var puntos = $$('.md__pin-puntos i'), pin = $('[data-md-pin]'), res = $('[data-md-res]');
    var abre = function () { pin.hidden = true; res.hidden = false; ventas(true); dona(); grafica(true); top(true); if (anima) g.from($$('.md__res-datos > div', res), { y: 14, autoAlpha: 0, duration: .45, stagger: .04, ease: 'power3.out' }); };
    if (!anima) { puntos.forEach(function (p) { p.classList.add('lleno'); }); abre(); return; }
    puntos.forEach(function (p, i) { setTimeout(function () { p.classList.add('lleno'); g.fromTo(p, { scale: 1.6 }, { scale: 1, duration: .3 }); }, 150 + i * 180); });
    setTimeout(abre, 1000);
  });

  // ---------- Agente de IA ----------
  $$('[data-md-oir]').forEach(function (b) {
    b.addEventListener('click', function () {
      tocado = true;
      var li = b.closest('li');
      $$('.md__llamadas li.suena').forEach(function (o) { if (o !== li) o.classList.remove('suena'); });
      li.classList.toggle('suena');
      clearTimeout(li._t); li._t = setTimeout(function () { li.classList.remove('suena'); }, 5000);
    });
  });

  // ---------- Celular ----------
  function pintarCarrito() {
    var n = 0, suma = 0;
    Object.keys(pedido).forEach(function (k) { n += pedido[k].n; suma += pedido[k].n * pedido[k].precio; });
    carrito.disabled = n === 0;
    $('[data-md-n]').textContent = n;
    $('[data-md-texto]').textContent = n ? 'Pedir por WhatsApp' : 'Agrega algo del menú';
    $('[data-md-total]').textContent = n ? pesos(suma) : '';
    return suma;
  }
  function cambiarCantidad(li, paso) {
    if (li.classList.contains('agotado') && paso > 0) return;
    var id = li.dataset.id;
    pedido[id] = pedido[id] || { n: 0, precio: Number(li.dataset.precio), nombre: li.querySelector('strong').textContent };
    pedido[id].n = Math.max(0, pedido[id].n + paso);
    li.querySelector('output').textContent = pedido[id].n;
    li.classList.toggle('lleva', pedido[id].n > 0);
    if (!pedido[id].n) delete pedido[id];
    pintarCarrito();
    if (paso > 0 && anima) {
      g.fromTo(carrito, { scale: 1 }, { scale: 1.05, duration: .14, yoyo: true, repeat: 1, ease: 'power2.out' });
      g.fromTo(li.querySelector('figure'), { rotation: 0 }, { rotation: 8, duration: .12, yoyo: true, repeat: 1 });
    }
  }
  $$('[data-md-lista] li').forEach(function (li) {
    li.querySelector('[data-mas]').addEventListener('click', function (e) { if (e.isTrusted) tocado = true; cambiarCantidad(li, 1); });
    li.querySelector('[data-menos]').addEventListener('click', function () { tocado = true; cambiarCantidad(li, -1); });
  });
  $$('.md__chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      tocado = true;
      $$('.md__chips button').forEach(function (o) { o.classList.toggle('es', o === b); });
      var cat = b.dataset.cat, items = $$('[data-md-lista] li');
      items.forEach(function (li) { li.hidden = cat !== 'todo' && li.dataset.cat !== cat; });
      if (anima) g.from(items.filter(function (li) { return !li.hidden; }), { y: 14, duration: .4, ease: 'power3.out', stagger: .05 });
    });
  });
  function vista(modo) {
    var fn = function () {
      pantalla.dataset.vista = modo;
      $$('[data-modo]').forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.modo === modo)); });
    };
    if (document.startViewTransition && !quieto) document.startViewTransition(fn); else fn();
  }
  $$('[data-modo]').forEach(function (b) { b.addEventListener('click', function () { tocado = true; vista(b.dataset.modo); }); });

  // ---------- Cable ----------
  var ruta = $('[data-md-ruta]'), chispa = $('[data-md-chispa]'), svg = $('[data-md-cable]');
  function trazar() {
    var e = $('[data-md-escena]').getBoundingClientRect();
    var a = $('[data-md-cel]').getBoundingClientRect(), b = $('[data-md-pila="nuevo"]').getBoundingClientRect();
    if (!a.width || !b.width || getComputedStyle(svg).display === 'none') return;
    var x1 = a.right - e.left - 6, y1 = a.top - e.top + a.height * .82, x2 = b.left - e.left + 10, y2 = b.top - e.top + 18, mx = (x1 + x2) / 2;
    ruta.setAttribute('d', 'M' + x1 + ',' + y1 + ' C' + mx + ',' + y1 + ' ' + mx + ',' + y2 + ' ' + x2 + ',' + y2);
  }
  addEventListener('resize', trazar, { passive: true });
  function viajar(listo) {
    trazar();
    if (!anima || getComputedStyle(svg).display === 'none' || !ruta.getAttribute('d')) { listo(); return; }
    var largo = ruta.getTotalLength(), o = { p: 0 };
    g.set(chispa, { opacity: 1 });
    g.to(o, { p: 1, duration: .85, ease: 'power2.inOut', onUpdate: function () { var pt = ruta.getPointAtLength(o.p * largo); chispa.setAttribute('cx', pt.x); chispa.setAttribute('cy', pt.y); },
      onComplete: function () { g.to(chispa, { opacity: 0, duration: .2 }); listo(); } });
  }

  // ---------- Enviar ----------
  // ---------- Hoja con los datos del cliente ----------
  var hoja = $('[data-md-hoja]');
  function elegido(sel) { var b = $(sel + ' [aria-pressed="true"]'); return b ? b.dataset.v : ''; }
  function grupo(sel, fn) {
    $$(sel + ' button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$(sel + ' button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        if (fn) fn(b.dataset.v);
      });
    });
  }
  grupo('[data-md-tipo]', function (v) { $('[data-md-dir-l]').hidden = v !== 'Domicilio'; });
  grupo('[data-md-pago]');
  function abrirHoja() {
    if (carrito.disabled || enviando) return;
    $('[data-md-enviar-total]').textContent = pesos(pintarCarrito());
    hoja.hidden = false;
    if (anima) g.fromTo(hoja, { yPercent: 100 }, { yPercent: 0, duration: .45, ease: 'expo.out' });
  }
  function cerrarHoja(listo) {
    if (!anima) { hoja.hidden = true; if (listo) listo(); return; }
    g.to(hoja, { yPercent: 100, duration: .3, ease: 'power2.in', onComplete: function () { hoja.hidden = true; g.set(hoja, { yPercent: 0 }); if (listo) listo(); } });
  }
  carrito.addEventListener('click', function (e) { if (e.isTrusted) tocado = true; abrirHoja(); });
  $('[data-md-hoja-cerrar]').addEventListener('click', function () { cerrarHoja(); });
  $('[data-md-enviar]').addEventListener('click', function (e) { if (e.isTrusted) tocado = true; cerrarHoja(enviar); });

  function enviar() {
    if (enviando || carrito.disabled) return;
    enviando = true; abrir('pedidos');
    var suma = pintarCarrito(), lineas = [], texto = [];
    Object.keys(pedido).forEach(function (k) { var p = pedido[k]; lineas.push([p.n, p.nombre]); texto.push(p.n + ' × ' + p.nombre + '  ' + pesos(p.n * p.precio)); });
    var nombre = ($('[data-md-nombre]').value || '').trim() || 'Cliente', tipo = elegido('[data-md-tipo]') || 'Domicilio';
    var dir = ($('[data-md-dir]').value || '').trim(), pago = elegido('[data-md-pago]'), nota = ($('[data-md-nota]').value || '').trim();
    $('[data-md-burbuja]').textContent = '✦ Pedido nuevo · Cruji.\n\n👤 ' + nombre + '\n' + (tipo === 'Domicilio' ? '🛵 A domicilio: ' + (dir || 'sin dirección') : '🏪 Pasa a recoger') + '\n\n🍗 Pedido\n' + texto.join('\n') + '\n\n💵 Pago: ' + pago + (nota ? '\n📝 ' + nota : '') + '\n\nTotal: ' + pesos(suma);
    var ok = $('[data-md-ok]'); ok.style.visibility = 'hidden';
    wa.hidden = false;
    if (anima) { g.from(wa, { yPercent: 100, duration: .5, ease: 'expo.out' }); g.from('[data-md-burbuja]', { y: 20, scale: .9, transformOrigin: '100% 100%', duration: .45, delay: .25, ease: 'back.out(1.8)' }); }
    setTimeout(function () {
      viajar(function () {
        ok.style.visibility = 'visible';
        entra({ folio: ++folio, cliente: nombre, canal: 'web', tipo: tipo, lineas: lineas, total: suma, tuyo: true, cambios: nota || null }, $('[data-md-cel]'));
        if (window.fbq) fbq('trackCustom', 'DemoPedido', { value: suma, currency: 'MXN' });
        llegoAlPanel();
        setTimeout(function () {
          pedido = {};
          $$('[data-md-lista] li').forEach(function (li) { li.classList.remove('lleva'); li.querySelector('output').textContent = 0; });
          pintarCarrito();
          if (anima) g.to(wa, { yPercent: 100, duration: .45, ease: 'power3.in', onComplete: function () { wa.hidden = true; g.set(wa, { yPercent: 0 }); enviando = false; } });
          else { wa.hidden = true; enviando = false; }
        }, 3000);
      });
    }, 900);
  }

  // En celular el panel queda abajo: aviso flotante para ir a verlo.
  var pastilla = nodo('button', 'md__llego'); pastilla.type = 'button'; pastilla.hidden = true;
  pastilla.append(nodo('i'), nodo('span', null, 'Tu pedido llegó al panel'), nodo('b', null, 'Ver ↓'));
  document.body.append(pastilla);
  pastilla.addEventListener('click', function () {
    pastilla.hidden = true;
    $('[data-md-pila="nuevo"]').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' });
  });
  function llegoAlPanel() {
    if (getComputedStyle(svg).display !== 'none') return;
    var r = $('[data-md-panel]').getBoundingClientRect();
    if (r.top < innerHeight * .6 && r.bottom > 0) return;
    pastilla.hidden = false;
    if (anima) g.fromTo(pastilla, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, ease: 'back.out(1.7)' });
    clearTimeout(llegoAlPanel.t); llegoAlPanel.t = setTimeout(function () { pastilla.hidden = true; }, 7000);
  }

  // ---------- Entrada y demo sola ----------
  function demoSola() {
    if (tocado || enviando) return;
    [function () { $('[data-id="t1"] [data-mas]').click(); }, function () { $('[data-id="c1"] [data-mas]').click(); }, function () { $('[data-id="b1"] [data-mas]').click(); }, function () { carrito.click(); }, function () { $('[data-md-nombre]').value = 'Tú'; $('[data-md-dir]').value = 'Av. Universidad 2300, San Felipe'; }, function () { $('[data-md-enviar]').click(); }]
      .forEach(function (f, i) { setTimeout(function () { if (!tocado) f(); }, 700 + i * 750); });
  }
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible) { trazar(); if (!reloj) reloj = setInterval(llegaUno, 10000); }
    else if (reloj) { clearInterval(reloj); reloj = null; }
  }, { threshold: .2 }).observe($('[data-md-escena]'));

  if (anima && window.ScrollTrigger) {
    g.registerPlugin(ScrollTrigger);
    if (window.SplitText) {
      g.registerPlugin(SplitText);
      var st = new SplitText($('[data-md-titulo]'), { type: 'words', wordsClass: 'md-letra' });
      g.from(st.words, { yPercent: 60, rotation: 4, duration: .9, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: raiz, start: 'top 80%', once: true } });
    }
    g.timeline({ scrollTrigger: { trigger: $('[data-md-escena]'), start: 'top 75%', once: true, onEnter: function () { setTimeout(demoSola, 900); } } })
      .from('[data-md-cel]', { x: -40, rotationY: 22, rotationX: 6, duration: 1.1, ease: 'expo.out' })
      .from('[data-md-panel]', { x: 50, rotationY: -14, duration: 1.1, ease: 'expo.out' }, '<.1')
      .from($$('.md__kpis > div'), { y: 18, duration: .6, ease: 'power3.out', stagger: .07 }, '<.3')
      .from($$('.md__ticket'), { y: 16, scale: .96, duration: .5, ease: 'power3.out', stagger: .06 }, '<.1')
      .add(trazar);
  } else {
    trazar(); setTimeout(demoSola, 1200);
  }
})();

(function () {
  if (!window.NS) return;
  NS.escenas.portafolio = function (seccion) {
    const carril = seccion.querySelector('.carril');
    carril.classList.add('carril--fijo');
    const distancia = () => Math.max(0, carril.scrollWidth - innerWidth);
    const linea = gsap.timeline({
      scrollTrigger: {
        trigger: seccion,
        start: 'top top',
        end: () => '+=' + distancia(),
        pin: true,
        scrub: 0.7,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    linea.to(carril, { x: () => -distancia(), ease: 'none', duration: 1, force3D: true }, 0);
    return () => carril.classList.remove('carril--fijo');
  };
})();

(function () {
  if (!window.NS) return;
  const secciones = [...document.querySelectorAll('[data-mundo]')];

  // El brillo sale de la seccion que cruza la linea de lectura.
  function revisarMundo() {
    if (!window.NSViaje) return;
    const linea = innerHeight * 0.72;
    const actual = secciones.find((seccion) => {
      const caja = seccion.getBoundingClientRect();
      return caja.top <= linea && caja.bottom > linea;
    });
    NSViaje.mundo((actual || secciones[secciones.length - 1]).dataset.mundo);
  }
  gsap.ticker.add(revisarMundo);

  NS.mm.add(NS.escritorio, () => {
    const limpiar = [];
    secciones.forEach((seccion, i) => {
      // Secciones con data-fijo (demos largas) no se encogen ni se desvanecen.
      if (seccion.hasAttribute('data-fijo') || document.body.hasAttribute('data-sin-desvanecer')) return;
      const capas = [...seccion.children];
      const ultimo = i === secciones.length - 1;
      if (i > 0) {
        gsap.fromTo(capas, { scale: 0.74, autoAlpha: 0 }, {
          scale: 1,
          autoAlpha: 1,
          ease: 'power2.out',
          scrollTrigger: { trigger: seccion, start: 'top 100%', end: 'top 56%', scrub: 0.5 },
        });
      }
      const escena = NS.escenas[seccion.dataset.escena];
      if (escena) {
        const quitar = escena(seccion);
        if (quitar) limpiar.push(quitar);
      }
      if (!ultimo) {
        gsap.fromTo(capas, { scale: 1, autoAlpha: 1 }, {
          scale: 1.14,
          autoAlpha: 0,
          ease: 'power1.in',
          immediateRender: false,
          scrollTrigger: { trigger: seccion, start: 'bottom 34%', end: 'bottom 0%', scrub: 0.5 },
        });
      }
    });
    gsap.to('.barra-avance', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });
    ScrollTrigger.sort();
    return () => limpiar.forEach((quitar) => quitar());
  });
})();

(function () {
  const panel = document.querySelector('[data-panel-agente]');
  const abrir = document.querySelector('[data-agente-abrir]');
  if (!panel || !abrir || !panel.showModal) return;
  const formulario = panel.querySelector('[data-agente-formulario]');

  function detenerScroll(detener) {
    document.documentElement.classList.toggle('agente-abierto', detener);
    if (window.NS && NS.lenis) NS.lenis[detener ? 'stop' : 'start']();
  }

  function cerrar() {
    panel.close();
  }

  function irA(destino) {
    cerrar();
    detenerScroll(false);
    const url = new URL(destino, location.href);
    const aqui = url.pathname === location.pathname;
    const objetivo = aqui && url.hash ? document.querySelector(url.hash) : null;
    if (!objetivo) {
      location.href = url.href;
      return;
    }
    if (window.NS && NS.lenis) NS.lenis.scrollTo(objetivo, { offset: -72, duration: 1.2 });
    else objetivo.scrollIntoView();
  }


  function mostrar() {
    panel.showModal();
    detenerScroll(true);
  }
  abrir.addEventListener('click', mostrar);
  document.querySelectorAll('[data-agente-abrir-extra]').forEach((boton) => boton.addEventListener('click', mostrar));
  panel.addEventListener('close', () => detenerScroll(false));
  panel.querySelector('[data-agente-cerrar]').addEventListener('click', cerrar);
  panel.addEventListener('click', (evento) => {
    if (evento.target === panel) cerrar();
  });
  panel.querySelectorAll('[data-destino]').forEach((opcion) => {
    opcion.addEventListener('click', () => irA(opcion.dataset.destino));
  });
  formulario.addEventListener('input', (evento) => evento.target.setCustomValidity && evento.target.setCustomValidity(''));
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const campo = formulario.elements.mensaje;
    const duda = campo.value.trim();
    // Solo espacios no cuenta como duda.
    if (!duda) {
      campo.setCustomValidity('Escribe tu duda');
      campo.reportValidity();
      return;
    }
    const texto = 'Hola, tengo una duda: ' + duda;
    window.location.href = formulario.dataset.whatsapp + '?text=' + encodeURIComponent(texto);
  });

  // Se esconde donde estorbaria con formularios y controles principales.
  const zonas = ['#contacto', '#prueba'].map((selector) => document.querySelector(selector)).filter(Boolean);
  const visibles = new Set();
  const vigia = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) visibles.add(entrada.target);
      else visibles.delete(entrada.target);
    });
    abrir.classList.toggle('agente-boton--oculto', visibles.size > 0);
  }, { rootMargin: '-20% 0px -20% 0px' });
  zonas.forEach((zona) => vigia.observe(zona));
})();

(function () {
  const formulario = document.querySelector('[data-formulario]');
  if (!formulario) return;
  const avisos = { nombre: 'Escribe tu nombre', negocio: 'Escribe el nombre de tu negocio', mensaje: 'Cuéntanos qué necesitas' };
  // Al volver a escribir se quita el aviso, para que el navegador deje enviar.
  formulario.addEventListener('input', (evento) => evento.target.setCustomValidity && evento.target.setCustomValidity(''));
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    // required del navegador acepta "   ": se recorta cada campo y se avisa si quedo vacio.
    const valores = {};
    for (const nombre of Object.keys(avisos)) {
      const campo = formulario.elements[nombre];
      valores[nombre] = (campo ? campo.value : '').trim();
      if (campo && !valores[nombre]) {
        campo.setCustomValidity(avisos[nombre]);
        campo.reportValidity();
        return;
      }
    }
    const texto = 'Hola, soy ' + valores.nombre + ' de ' + valores.negocio + '. ' + valores.mensaje;
    window.location.href = formulario.dataset.whatsapp + '?text=' + encodeURIComponent(texto);
  });
})();

(function () {
  const barra = document.querySelector('[data-barra-movil]');
  // La barra sale en TODAS las paginas en cuanto se deja atras la primera pantalla
  // (antes exigia .hero y #contacto a la vez y ninguna pagina tenia los dos).
  // Se esconde mientras se escribe en un campo para no tapar el teclado ni el boton de enviar.
  if (barra) {
    const telefono = window.matchMedia('(max-width: 860px)');
    let escribiendo = false;
    let pendiente = false;
    const actualizar = () => {
      pendiente = false;
      const mostrar = telefono.matches && !escribiendo && window.scrollY > window.innerHeight * 0.6;
      barra.classList.toggle('barra-movil--visible', mostrar);
    };
    const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } };
    const esCampo = (el) => el && el.matches && el.matches('input, textarea, select');
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir, { passive: true });
    document.addEventListener('focusin', (e) => { if (esCampo(e.target) && !barra.contains(e.target)) { escribiendo = true; pedir(); } });
    document.addEventListener('focusout', (e) => { if (esCampo(e.target)) { escribiendo = false; pedir(); } });
    actualizar();
  }

  // Puntos que dicen en que tarjeta vas.
  document.querySelectorAll('.grupo__planes').forEach((carril) => {
    const tarjetas = [...carril.children];
    if (tarjetas.length < 2) return;
    const puntos = document.createElement('div');
    puntos.className = 'puntos';
    puntos.setAttribute('aria-hidden', 'true');
    tarjetas.forEach(() => puntos.appendChild(document.createElement('i')));
    carril.after(puntos);
    const marcas = [...puntos.children];
    marcas[0].classList.add('activo');
    tarjetas[0].classList.add('en-foco');
    const vigia = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const indice = tarjetas.indexOf(entrada.target);
        marcas.forEach((marca, i) => marca.classList.toggle('activo', i === indice));
        tarjetas.forEach((tarjeta, i) => tarjeta.classList.toggle('en-foco', i === indice));
      });
    }, { root: carril, threshold: 0.6 });
    tarjetas.forEach((tarjeta) => vigia.observe(tarjeta));
  });

  if (!window.NS) return;

  // Animaciones de telefono: se mueven con el dedo y nunca dejan una hoja vacia.
  NS.mm.add(NS.movil, () => {
    const dedo = (trigger, inicio = 'top 96%', fin = 'top 68%') => ({ trigger, start: inicio, end: fin, scrub: 0.35 });

    gsap.to('.barra-avance', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });

    // Cada seccion llega desde el fondo del tunel.
    gsap.utils.toArray('main > section:not(.hero)').forEach((seccion) => {
      const capas = seccion.children;
      // Entrada suave y salida solo con brillo: nada crece mas que la pantalla
      // (antes salia a 108% y las tarjetas se cortaban por los lados).
      gsap.fromTo(capas, { scale: 0.96, y: 36, opacity: 0.6 }, { scale: 1, y: 0, opacity: 1, ease: 'power2.out', immediateRender: false, scrollTrigger: dedo(seccion, 'top 100%', 'top 62%') });
      gsap.fromTo(capas, { opacity: 1 }, { opacity: 0.55, ease: 'power1.in', immediateRender: false, scrollTrigger: { trigger: seccion, start: 'bottom 40%', end: 'bottom 0%', scrub: 0.35 } });
    });
    if (document.querySelector('.hero')) gsap.to('.hero__texto', { y: -60, opacity: 0.4, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.3 } });
    if (document.querySelector('.hero')) gsap.to('.elector', { y: -110, scale: 0.85, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.3 } });

    // Titulos: las lineas suben desde abajo.
    document.querySelectorAll('main h2:not(.problema h2)').forEach((titulo) => {
      SplitText.create(titulo, {
        type: 'lines,words',
        mask: 'lines',
        linesClass: 'linea',
        autoSplit: true,
        onSplit(partes) {
          return gsap.from(partes.lines, { yPercent: 108, duration: 0.8, stagger: 0.07, scrollTrigger: { trigger: titulo, start: 'top 94%', once: true } });
        },
      });
    });

    // Palabras que se encienden con el dedo.
    // Se parte hasta que carga la tipografia: asi las palabras miden lo que deben.
    document.fonts.ready.then(() => document.querySelectorAll('.problema h2, .resena--grande p').forEach((texto) => {
      const partes = SplitText.create(texto, { type: 'words', aria: 'none' });
      gsap.from(partes.words, { color: '#85868f', ease: 'none', stagger: 0.1, scrollTrigger: { trigger: texto, start: 'top 84%', end: 'bottom 48%', scrub: 0.4 } });
    }));

    // La conversacion entra de cada lado.
    gsap.utils.toArray('.globo, .recado').forEach((globo) => {
      const lado = globo.classList.contains('globo--claudia') || globo.classList.contains('recado') ? -1 : 1;
      gsap.from(globo, { x: 54 * lado, scale: 0.9, opacity: 0.68, ease: 'power2.out', scrollTrigger: dedo(globo) });
    });

    // Tarjetas con giro 3D.

    gsap.utils.toArray('.servicio').forEach((tarjeta) => {
      gsap.from(tarjeta, { y: 72, rotationX: -18, scale: 0.92, opacity: 0.85, transformOrigin: 'center top', ease: 'power2.out', scrollTrigger: dedo(tarjeta, 'top 100%', 'top 66%') });
    });

    gsap.utils.toArray('.giros__lista li, .pasos li').forEach((fila, i) => {
      gsap.from(fila, { x: i % 2 ? 42 : -42, opacity: 0.68, ease: 'power2.out', scrollTrigger: dedo(fila, 'top 98%', 'top 74%') });
    });

    gsap.utils.toArray('.grupo, .acordeon details, .creativos__lista li').forEach((fila) => {
      gsap.from(fila, { y: 26, opacity: 0.68, ease: 'power2.out', scrollTrigger: dedo(fila, 'top 98%', 'top 82%') });
    });

    if (document.querySelector('.cierre')) gsap.fromTo('.cierre h2', { scale: 1.16 }, { scale: 1, ease: 'none', transformOrigin: 'left center', scrollTrigger: dedo('.cierre', 'top 100%', 'top 45%') });
  });
})();

(function () {
  const nav = document.querySelector('[data-nav]');
  const hero = document.querySelector('.hero');
  if (!nav) return;
  function marcarActiva() {}

  function revisar() {
    nav.classList.toggle('nav--solida', scrollY > 40);
    marcarActiva();
  }
  addEventListener('scroll', revisar, { passive: true });
  revisar();
  const menu = nav.querySelector('.nav__menu');
  menu.addEventListener('toggle', () => {
    document.documentElement.classList.toggle('menu-abierto', menu.open);
    menu.querySelector('summary').setAttribute('aria-label', menu.open ? 'Cerrar menú' : 'Abrir menú');
    if (window.NS && NS.lenis) NS.lenis[menu.open ? 'stop' : 'start']();
  });
  menu.querySelectorAll('.nav__panel a').forEach((liga) => {
    liga.addEventListener('click', () => {
      menu.open = false;
      document.documentElement.classList.remove('menu-abierto');
      if (window.NS && NS.lenis) NS.lenis.start();
    });
  });
  addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') menu.open = false;
  });
})();
