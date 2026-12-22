//  ──────── Noel Solutions · by Raúl · Chihuahua, MX ────────
// "La misma noche, dos finales": cada fila aparece al entrar a la pantalla
// (primero lo que se pierde, luego lo que atiende el agente). Sin movimiento si se pide menos animación.
// 8-dic v2: "Mismo dia, dos finales". Un switch cambia el resultado de las mismas 4 llamadas.
// Al entrar a la vista se ve 1.6 s "Sin agente" y cambia solo a "Con agente de IA" (si la persona no lo ha tocado).
(function () {
  const dia = document.querySelector('[data-dia]');
  if (!dia) return;
  const botones = [...dia.querySelectorAll('[data-dia-modo]')];
  const cuenta = dia.querySelector('[data-dia-cuenta]');
  let tocado = false, animando = null;
  function contar(hasta) {
    cancelAnimationFrame(animando);
    const desde = Number(cuenta.textContent) || 0, t0 = performance.now();
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / 700);
      cuenta.textContent = Math.round(desde + (hasta - desde) * k);
      if (k < 1) animando = requestAnimationFrame(paso);
    };
    animando = requestAnimationFrame(paso);
  }
  function poner(modo) {
    dia.dataset.modo = modo;
    botones.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.diaModo === modo)));
    contar(modo === 'con' ? 4 : 0);
  }
  botones.forEach((b) => b.addEventListener('click', () => { tocado = true; poner(b.dataset.diaModo); }));
  const mirar = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting) return;
    mirar.disconnect();
    setTimeout(() => { if (!tocado) poner('con'); }, 1600);
  }, { threshold: 0.45 });
  mirar.observe(dia);
})();
