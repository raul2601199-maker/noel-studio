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
// Escena fija 1: la conversacion avanza con el scroll.
(function () {
  if (!window.NS) return;
  NS.escenas.llamada = function (seccion) {
    // 7-dic: consola de llamada. Avanza turno por turno; cada accion del agente aparece justo despues
    // de su respuesta y al final llega la comanda. Solo subida + opacidad (nada de escalar = texto nitido).
    const piezas = seccion.querySelectorAll('.turno p, .accion, .comanda');
    const linea = gsap.timeline({ scrollTrigger: { trigger: seccion, start: 'top top', end: '+=200%', scrub: 0.6, pin: true, anticipatePin: 1 } });
    piezas.forEach((pieza, i) => {
      linea.from(pieza, { y: 22, autoAlpha: 0, duration: 0.6, ease: 'power3.out' }, i * 0.8 + 0.2);
    });
  };
})();
