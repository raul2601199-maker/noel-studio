//  ███╗   ██╗ ██████╗ ███████╗██╗
//  ████╗  ██║██╔═══██╗██╔════╝██║
//  ██╔██╗ ██║██║   ██║█████╗  ██║
//  ██║╚██╗██║██║   ██║██╔══╝  ██║
//  ██║ ╚████║╚██████╔╝███████╗███████╗
//  ╚═╝  ╚═══╝ ╚═════╝ ╚══════╝╚══════╝
//  ███████╗████████╗██╗   ██╗██████╗ ██╗ ██████╗
//  ██╔════╝╚══██╔══╝██║   ██║██╔══██╗██║██╔═══██╗
//  ███████╗   ██║   ██║   ██║██║  ██║██║██║   ██║
//  ╚════██║   ██║   ██║   ██║██║  ██║██║██║   ██║
//  ███████║   ██║   ╚██████╔╝██████╔╝██║╚██████╔╝
//  ╚══════╝   ╚═╝    ╚═════╝ ╚═════╝ ╚═╝ ╚═════╝
//  ──────── by Raúl · Chihuahua, MX ────────
// Fondo fijo: camino de circulos LED blancos sobre negro.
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
    // 7-dic: en celular a 1x (las luces son difusas, no se nota) = la mitad de pixeles que pintar.
    const escala = Math.min(devicePixelRatio || 1, movil ? 1 : 2);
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

  // 7-dic (Raul: "en el hero es muy bueno, pero pasando otras secciones abruma"): fuera del inicio
  // el tunel se CALMA: deja de girar y de avanzar con el scroll, baja su luz y se queda quieto.
  // calma = 0 en el inicio, 1 cuando ya se paso (sube suave en 0.7 pantallas).
  const calmaDe = () => Math.max(0, Math.min(1, (scrollY - alto * 0.45) / (alto * 0.7)));
  let calma = 0;

  function dibujar(tiempo) {
    fuerza += (metaFuerza - fuerza) * 0.05;
    velo += (metaVelo - velo) * 0.05;
    calma += (calmaDe() - calma) * 0.12;
    const luz = Math.min(1.15, fuerza + velocidad * 0.25) * (1 - calma * 0.72);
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
    ctx.rotate(Math.sin(pos * 0.009) * 0.14 * (1 - calma));
    ctx.globalCompositeOperation = 'lighter';

    const lejos = aros * SEPARACION;
    const primero = Math.floor(pos / SEPARACION) + 1;

    for (let i = aros - 1; i >= 0; i--) {
      const z = (primero + i) * SEPARACION;
      const profundidad = z - pos;
      const vista = visibilidad(profundidad, lejos);
      const corrida = Math.pow(0.5 + 0.5 * Math.sin(z * 0.2 - tiempo * 0.0042), 4) * (1 - calma) + 0.3 * calma;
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
      ctx.fillStyle = 'rgba(3,3,5,' + Math.min(0.85, velo + calma * 0.2) + ')';
      ctx.fillRect(0, 0, ancho, alto);
    }
    ctx.restore();
  }

  // 7-dic (auditoria): el tunel mide cuanto le cuesta cada cuadro; si el aparato es lento
  // (mas de 9 ms por cuadro en promedio) pasa a 30 cuadros por segundo y deja respirar al resto.
  let ultimo = 0, costo = 0, medidos = 0, lento = false, deriva = 0, antes = 0, quieto = 0;
  function ciclo(tiempo) {
    requestAnimationFrame(ciclo);
    if (document.hidden || (lento && tiempo - ultimo < 30)) return;
    // Ya calmado y sin cambios de luz: no se vuelve a pintar (cero trabajo mientras la gente lee).
    const objetivo = calmaDe();
    const asentado = objetivo === 1 && calma > 0.995 && Math.abs(metaFuerza - fuerza) < 0.004 && Math.abs(metaVelo - velo) < 0.004 && velocidad < 0.001;
    if (asentado && quieto > 2) { antes = tiempo; return; }
    quieto = asentado ? quieto + 1 : 0;
    const paso = antes ? Math.min(64, tiempo - antes) : 16;
    antes = tiempo;
    ultimo = tiempo;
    const t0 = performance.now();
    deriva += paso * 0.0016 * (1 - calma);
    const meta = Math.min(scrollY, alto * 1.15) * (ancho < 861 ? 0.09 : 0.055) + deriva;
    const nuevo = pos + (meta - pos) * 0.09;
    velocidad += (Math.max(0, nuevo - pos) - velocidad) * 0.12;
    pos = nuevo;
    dibujar(tiempo);
    if (medidos < 40) {
      costo += performance.now() - t0;
      if (++medidos === 40 && costo / 40 > 9) lento = true;
    }
  }

  // Primer cuadro al instante (el fondo nunca sale vacio) y el movimiento arranca con la primera
  // señal de la persona: asi la carga inicial queda libre para el texto y los botones.
  let andando = false;
  const SENALES = ['scroll', 'pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel'];
  function arrancar() {
    if (andando) return;
    andando = true;
    SENALES.forEach((e) => removeEventListener(e, arrancar, true));
    requestAnimationFrame(ciclo);
  }
  function cuadroQuieto() { if (!andando) dibujar(performance.now()); }

  ajustar();
  cuadroQuieto();
  addEventListener('load', () => { ajustar(); cuadroQuieto(); });
  document.fonts && document.fonts.ready.then(() => { ajustar(); cuadroQuieto(); });
  setTimeout(() => { ajustar(); cuadroQuieto(); }, 1600);
  document.documentElement.classList.add('viaje');
  // En telefono la barra del navegador cambia el alto; solo importa el ancho.
  addEventListener('resize', () => {
    if (innerWidth !== anchoAnterior) {
      anchoAnterior = innerWidth;
      ajustar();
      cuadroQuieto();
    }
  });
  anchoAnterior = innerWidth;
  SENALES.forEach((e) => addEventListener(e, arrancar, { capture: true, passive: true }));

  window.NSViaje = {
    mundo(nombre) {
      const mundo = MUNDOS[nombre];
      if (!mundo) return;
      metaFuerza = mundo.luz;
      metaVelo = mundo.velo;
    },
  };
})();
