//  ──────── Noel Studio · by Raúl · Chihuahua, MX ────────
// "La misma noche, dos finales": cada fila aparece al entrar a la pantalla
// (primero lo que se pierde, luego lo que atiende el agente). Sin movimiento si se pide menos animación.
(function () {
  'use strict';
  const noche = document.querySelector('[data-noche]');
  if (!noche || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  noche.classList.add('js-noche');
  const mirar = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('es-visible');
      mirar.unobserve(entrada.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  noche.querySelectorAll('[data-noche-fila]').forEach((fila) => mirar.observe(fila));
})();
