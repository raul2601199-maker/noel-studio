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
// Entrada unica de la pagina y circulo de llamada.
(function () {
  if (!window.NS) return;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const orbe = hero.querySelector('.orbe');

  function entrada() {
    // 7-dic (auditoria): en celular el texto se ve desde el primer instante (antes salia invisible
    // y Google media 5 s para "ver" la pagina). Solo el circulo hace una entrada suave, sin ocultarse.
    if (innerWidth < 861) {
      gsap.from(orbe, { scale: 0.86, duration: 1.2, ease: 'power2.out' });
      return;
    }
    SplitText.create(hero.querySelector('.hero__eslogan'), {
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
