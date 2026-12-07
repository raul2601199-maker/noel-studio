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
// Píxel de Meta (Noel Studio Web): cuenta visitas y clics a WhatsApp o teléfono
// para que los anuncios aprendan a quién mostrarse.
// 7-dic (auditoria): el script de Meta pesa ~210 KB y ponia una cookie de terceros al abrir.
// Ahora carga con la primera señal de una persona real (scroll, toque, mouse o tecla), como hacen
// las paginas rapidas; la visita se cuenta igual, solo unos instantes despues.
(function () {
  var EVENTOS = ['scroll', 'pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel'];
  var listo = false;
  function arrancar() {
    if (listo) return;
    listo = true;
    EVENTOS.forEach(function (e) { removeEventListener(e, arrancar, true); });
    nsPixelMeta();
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
