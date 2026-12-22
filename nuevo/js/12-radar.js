//  ███╗   ██╗ ██████╗ ███████╗██╗
//  ████╗  ██║██╔═══██╗██╔════╝██║
//  ██╔██╗ ██║██║   ██║█████╗  ██║
//  ██║╚██╗██║██║   ██║██╔══╝  ██║
//  ██║ ╚████║╚██████╔╝███████╗███████╗
//  ╚═╝  ╚═══╝ ╚═════╝ ╚══════╝╚══════╝
//  ███████╗ ██████╗ ██╗     ██╗   ██╗████████╗██╗ ██████╗ ███╗   ██╗███████╗
//  ██╔════╝██╔═══██╗██║     ██║   ██║╚══██╔══╝██║██╔═══██╗████╗  ██║██╔════╝
//  ███████╗██║   ██║██║     ██║   ██║   ██║   ██║██║   ██║██╔██╗ ██║███████╗
//  ╚════██║██║   ██║██║     ██║   ██║   ██║   ██║██║   ██║██║╚██╗██║╚════██║
//  ███████║╚██████╔╝███████╗╚██████╔╝   ██║   ██║╚██████╔╝██║ ╚████║███████║
//  ╚══════╝ ╚═════╝ ╚══════╝ ╚═════╝    ╚═╝   ╚═╝ ╚═════╝ ╚═╝  ╚═══╝╚══════╝
//  ──────── by Raúl · Chihuahua, MX ────────
// Radares de la hoja verde: cada uno vive FIJO en su lugar de la página (se va con el scroll)
// y ahí mismo sus aros nacen en el centro y crecen hacia afuera sin fin.
// Solo se dibujan los radares que están en pantalla y con la pestaña visible.
(function () {
  'use strict';

  const hoja = document.querySelector('.hoja');
  if (!hoja) return;

  const VERDE = '77, 255, 154';
  const AROS = 7;          // aros vivos por radar
  const VUELTA = 26000;    // ms que tarda un aro en ir del centro al borde (lento: ambiente, no distrae)
  const CADA = 1.45;       // un radar cada 1.45 pantallas de hoja
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let radares = [];        // { lienzo, ctx, lado, visible, fase }
  let corriendo = false;

  const mirar = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      const radar = radares.find((r) => r.lienzo === entrada.target);
      if (radar) radar.visible = entrada.isIntersecting;
    });
    arrancar();
  }, { rootMargin: '120px 0px' });

  // Coloca los radares a lo largo de la hoja, alternando derecha e izquierda.
  function colocar() {
    radares.forEach((r) => { mirar.unobserve(r.lienzo); r.lienzo.remove(); });
    radares = [];
    const movil = innerWidth < 861;
    const lado = Math.round(Math.min(Math.max(innerWidth, innerHeight) * (movil ? 1.1 : 0.95), 1100));
    const escala = Math.min(devicePixelRatio || 1, 1.5);
    const paso = innerHeight * CADA;
    const total = Math.max(1, Math.floor((hoja.offsetHeight - innerHeight * 0.3) / paso));
    for (let i = 0; i < total; i++) {
      const lienzo = document.createElement('canvas');
      lienzo.className = 'hoja__radar';
      lienzo.setAttribute('aria-hidden', 'true');
      const derecha = i % 2 === 0;
      const cx = innerWidth * (derecha ? 0.9 : 0.08);
      const cy = innerHeight * 0.45 + i * paso;
      lienzo.style.cssText = `width:${lado}px;height:${lado}px;left:${cx - lado / 2}px;top:${cy - lado / 2}px`;
      lienzo.width = lienzo.height = Math.round(lado * escala);
      const ctx = lienzo.getContext('2d');
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      hoja.prepend(lienzo);
      const radar = { lienzo, ctx, lado, visible: false, fase: i * 0.37 };
      radares.push(radar);
      dibujar(radar, performance.now());
      mirar.observe(lienzo);
    }
  }

  function dibujar(radar, tiempo) {
    const { ctx, lado, fase } = radar;
    const c = lado / 2;
    ctx.clearRect(0, 0, lado, lado);
    // Núcleo: un punto de luz suave donde nacen los aros.
    const nucleo = ctx.createRadialGradient(c, c, 0, c, c, 90);
    nucleo.addColorStop(0, `rgba(${VERDE}, .22)`);
    nucleo.addColorStop(1, `rgba(${VERDE}, 0)`);
    ctx.fillStyle = nucleo;
    ctx.fillRect(c - 90, c - 90, 180, 180);
    for (let i = 0; i < AROS; i++) {
      // Avance 0→1 de cada aro; desfasados para que siempre haya uno naciendo.
      const avance = ((tiempo / VUELTA) + i / AROS + fase) % 1;
      const radio = 18 + (c - 20) * avance;
      const entra = Math.min(1, avance / 0.08);
      const alfa = entra * Math.pow(1 - avance, 1.4) * 0.6;
      if (alfa < 0.004) continue;
      ctx.beginPath();
      ctx.arc(c, c, radio, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${VERDE}, ${alfa.toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function ciclo(tiempo) {
    const vivos = radares.filter((r) => r.visible);
    if (!vivos.length || document.hidden) { corriendo = false; return; }
    vivos.forEach((r) => dibujar(r, tiempo));
    requestAnimationFrame(ciclo);
  }

  function arrancar() {
    if (quieto || corriendo || document.hidden || !radares.some((r) => r.visible)) return;
    corriendo = true;
    requestAnimationFrame(ciclo);
  }
  document.addEventListener('visibilitychange', arrancar);

  // Se recolocan si cambia el ancho o la altura de la hoja (fuentes, imágenes, giro del celular).
  let medida = '';
  function revisar() {
    const nueva = innerWidth + 'x' + Math.round(hoja.offsetHeight / 200);
    if (nueva === medida) return;
    medida = nueva;
    colocar();
    arrancar();
  }
  new ResizeObserver(() => requestAnimationFrame(revisar)).observe(hoja);
  addEventListener('load', revisar);
  revisar();
})();
