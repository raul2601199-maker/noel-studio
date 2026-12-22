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
// Píxel de Meta (Noel Solutions Web): cuenta visitas y clics a WhatsApp o teléfono
// para que los anuncios aprendan a quién mostrarse.
// 7-dic (auditoria): el script de Meta pesa ~210 KB y ponia una cookie de terceros al abrir.
// Ahora carga con la primera señal de una persona real (scroll, toque, mouse o tecla), como hacen
// las paginas rapidas; la visita se cuenta igual, solo unos instantes despues.
// 8-dic: las visitas de Raul no cuentan. Abrir una vez noelstudioweb.com/?yo=1 en cada aparato (?yo=0 lo quita).
try {
  var nsYo = /[?&]yo=([01])/.exec(location.search);
  if (nsYo) nsYo[1] === '1' ? localStorage.setItem('ns_yo', '1') : localStorage.removeItem('ns_yo');
} catch (e) {}
(function () {
  try { if (localStorage.getItem('ns_yo') === '1') return; } catch (e) {}
  var EVENTOS = ['scroll', 'pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel'];
  var listo = false;
  // Ojo (7-dic, "se traba al hacer scroll"): la primera interaccion casi siempre ES el scroll, y cargar
  // Meta justo ahi daba un tiron. Ahora espera a que la persona deje de mover la pagina 1.2 s y a que
  // el navegador este desocupado; la visita se cuenta igual.
  var espera = null;
  function cargarCuandoQuieto() {
    clearTimeout(espera);
    espera = setTimeout(function () {
      if (listo) return;
      listo = true;
      EVENTOS.forEach(function (e) { removeEventListener(e, arrancar, true); });
      (window.requestIdleCallback || function (f) { setTimeout(f, 1); })(nsPixelMeta, { timeout: 3000 });
    }, 1200);
  }
  function arrancar(e) {
    if (listo) return;
    // Un clic a WhatsApp o telefono no puede esperar: ahi se carga al momento.
    if (e && e.type === 'pointerdown') {
      listo = true;
      EVENTOS.forEach(function (ev) { removeEventListener(ev, arrancar, true); });
      nsPixelMeta();
      return;
    }
    cargarCuandoQuieto();
  }
  EVENTOS.forEach(function (e) { addEventListener(e, arrancar, { capture: true, passive: true }); });
})();
function nsPixelMeta() {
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
}
