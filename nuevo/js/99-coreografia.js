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
// Regla unica: el contenido llega desde lejos y pasa junto a la camara.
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
  // 7-dic: ya no corre en cada cuadro (medía todas las secciones 60 veces por segundo); el tunel
  // solo se ve en el inicio y siempre con su luz plena.
  revisarMundo();

  NS.mm.add(NS.escritorio, () => {
    const limpiar = [];
    secciones.forEach((seccion, i) => {
      // Secciones con data-fijo (demos largas) no se encogen ni se desvanecen.
      if (seccion.hasAttribute('data-fijo') || document.body.hasAttribute('data-sin-desvanecer')) return;
      const capas = [...seccion.children];
      const ultimo = i === secciones.length - 1;
      // 7-dic (nitidez): ya no se encogen/agrandan las secciones al hacer scroll (dejaban el texto
      // escalado = borroso). La transicion entre zonas ahora es la hoja que sube.
      const escena = NS.escenas[seccion.dataset.escena];
      if (escena) {
        const quitar = escena(seccion);
        if (quitar) limpiar.push(quitar);
      }
    });
    gsap.to('.barra-avance', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });
    ScrollTrigger.sort();
    return () => limpiar.forEach((quitar) => quitar());
  });
})();
