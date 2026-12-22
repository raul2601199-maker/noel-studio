/*
  ███╗   ██╗ ██████╗ ███████╗██╗        NOEL SOLUTIONS
  ──────── by Raúl · Chihuahua, MX ────────
*/
// La onda de voz de la tarjeta de llamadas solo corre cuando se ve.
(function () {
  const tarjeta = document.querySelector(".servicio--llamadas");
  if (!tarjeta || !("IntersectionObserver" in window)) return;
  const ver = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("en-pantalla", e.isIntersecting)));
  // 8-dic: tambien las mini escenas de los demas servicios (solo se mueven cuando se ven)
  document.querySelectorAll(".servicio").forEach((t) => ver.observe(t));
})();
