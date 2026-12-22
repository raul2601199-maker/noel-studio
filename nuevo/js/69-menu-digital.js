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
// Menú digital: el cliente arma su pedido en el celular y el pedido llega al
// panel de Noel Solutions (comandas, disponibilidad, resultados, agente, usuarios).
(function () {
  var raiz = document.querySelector('[data-menu-demo]');
  if (!raiz) return;
  var g = window.gsap;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anima = !!g && !quieto;
  var $ = function (s, c) { return (c || raiz).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || raiz).querySelectorAll(s)); };
  var pesos = function (n) { return '$' + Math.round(n).toLocaleString('es-MX'); };
  var hora = function (d) { return (d || new Date()).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); };
  function nodo(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var pantalla = $('.md__pantalla'), carrito = $('[data-md-carrito]'), wa = $('[data-md-wa]'), aviso = $('[data-md-aviso]');
  var pedido = {}, tocado = false, enviando = false, visible = false, pestana = 'pedidos', sinVer = 0;
  var folio = 1042, entregados = 27;
  var kpi = { ventas: 4870, pedidos: 31 };
  var vendidos = { 'Combo Cruji': 14, 'Tenders clásicos': 11, 'Tenders búfalo': 8, 'Agua de jamaica': 7 };
  var horas = [[12, 2], [13, 4], [14, 6], [15, 3], [16, 3], [17, 5], [18, 8]];

  // ---------- Avisos ----------
  function avisar(titulo, texto) {
    aviso.textContent = '';
    var d = nodo('div'); d.append(nodo('b', null, titulo), nodo('small', null, texto)); aviso.append(d);
    if (!anima) { aviso.style.opacity = 1; aviso.style.visibility = 'visible'; clearTimeout(avisar.t); avisar.t = setTimeout(function () { aviso.style.opacity = 0; aviso.style.visibility = 'hidden'; }, 3200); return; }
    g.killTweensOf(aviso);
    g.timeline().fromTo(aviso, { autoAlpha: 0, y: -16, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(1.6)' })
      .to(aviso, { autoAlpha: 0, y: -10, duration: .35, ease: 'power2.in' }, '+=2.8');
  }

  // ---------- Pestañas del panel ----------
  function abrir(tab) {
    if (tab === pestana) return;
    var antes = $('[data-pane="' + pestana + '"]'), despues = $('[data-pane="' + tab + '"]');
    pestana = tab;
    $$('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === tab)); });
    antes.hidden = true; despues.hidden = false;
    if (tab === 'pedidos') { sinVer = 0; globo(); trazar(); }
    if (anima) g.fromTo(despues, { y: 12, autoAlpha: .2 }, { y: 0, autoAlpha: 1, duration: .45, ease: 'power3.out', clearProps: 'all' });
    if (tab === 'resultados' && !$('[data-md-res]').hidden) { ventas(true); dona(); grafica(true); top(true); }
  }
  $$('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { tocado = true; abrir(b.dataset.tab); }); });
  function globo() { var gl = $('[data-md-globo]'); gl.hidden = !sinVer; gl.textContent = sinVer; }

  // ---------- Comandas ----------
  var CANAL = { web: ['canal--web', 'Menú en línea'], wa: ['canal--wa', 'WhatsApp'], tel: ['canal--tel', 'Agente de IA'], mano: ['canal--mano', 'A mano'] };
  function tiempo(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function comanda(d) {
    var t = nodo('article', 'md__ticket' + (d.tuyo ? ' tuyo' : ''));
    t.dataset.t0 = d.t0 || Date.now();
    t.dataset.total = d.total;
    var c = CANAL[d.canal];
    var h = nodo('header');
    var izq = nodo('div'); izq.append(nodo('b', 'md__folio', '#' + d.folio), nodo('span', 'canal ' + c[0], c[1]));
    h.append(izq, nodo('span', 'md__tiempo', '0:00'));
    var quien = nodo('p', 'md__quien'); quien.append(nodo('strong', null, d.cliente), nodo('span', 'md__tipo md__tipo--' + (d.tipo === 'Domicilio' ? 'dom' : 'rec'), d.tipo));
    var ul = nodo('ul', 'md__lineas');
    d.lineas.forEach(function (l) {
      var li = nodo('li'); li.append(nodo('b', null, l[0] + '×'), nodo('span', null, l[1]));
      if (l[2]) li.append(nodo('em', 'md__mod md__mod--' + (/^APARTE/.test(l[2]) ? 'aparte' : 'sin'), l[2]));
      ul.append(li);
    });
    t.append(h, quien, ul);
    if (d.cambios) t.append(nodo('p', 'md__cambios', 'CON CAMBIOS · ' + d.cambios));
    var f = nodo('footer'); f.append(nodo('strong', null, pesos(d.total)));
    var b = nodo('button', null, 'Empezar'); b.type = 'button'; f.append(b);
    t.append(f);
    b.addEventListener('click', function () { tocado = true; mover(t, t.parentNode.dataset.mdPila === 'nuevo' ? 'prep' : 'listo'); });
    pintarTiempo(t);
    return t;
  }
  function pintarTiempo(t) {
    var ms = Date.now() - Number(t.dataset.t0), m = ms / 60000;
    t.querySelector('.md__tiempo').textContent = tiempo(ms);
    t.classList.toggle('tarde', m >= 8 && m < 15);
    t.classList.toggle('urgente', m >= 15);
  }
  setInterval(function () { if (visible) $$('.md__ticket').forEach(pintarTiempo); }, 1000);

  function contar() {
    ['nuevo', 'prep', 'listo'].forEach(function (k) { $('[data-md-cuenta="' + k + '"]').textContent = $('[data-md-pila="' + k + '"]').children.length; });
    var por = $('[data-md-pila="nuevo"]').children.length + $('[data-md-pila="prep"]').children.length;
    $('[data-md-kpi="atender"]').textContent = por;
    $('[data-md-entregados]').textContent = entregados;
  }
  function mover(t, destino) {
    var pila = $('[data-md-pila="' + destino + '"]');
    var antes = t.getBoundingClientRect();
    pila.prepend(t);
    var b = t.querySelector('footer button');
    if (destino === 'prep') b.textContent = 'Listo';
    if (destino === 'listo') { t.dataset.t0 = Date.now(); b.textContent = t.classList.contains('pagado') ? 'Entregar' : 'Cobrar'; }
    var despues = t.getBoundingClientRect();
    if (anima && antes.width && despues.width) g.from(t, { x: antes.left - despues.left, y: antes.top - despues.top, duration: .6, ease: 'power3.inOut' });
    var listos = $('[data-md-pila="listo"]');
    while (listos.children.length > 3) { listos.lastElementChild.remove(); entregados++; }
    contar();
  }
  // En Listos: "Cobrar" pide el método y lo suma a la caja; luego "Entregar" la saca.
  raiz.addEventListener('click', function (e) {
    var b = e.target.closest('.md__columna[data-col="listo"] footer button');
    if (!b) return;
    e.stopImmediatePropagation();
    var t = b.closest('.md__ticket');
    if (b.dataset.metodo) {
      var total = Number(t.dataset.total);
      cobrar(b.dataset.metodo, total, 'Pedido ' + t.querySelector('.md__folio').textContent);
      marcarPagado(t, b.textContent, 'Entregar');
      return;
    }
    if (b.textContent === 'Cobrar') {
      tocado = true;
      var pie = t.querySelector('footer'); b.remove();
      var grupo = nodo('div', 'md__metodos');
      [['efectivo', 'Efectivo'], ['tarjeta', 'Tarjeta'], ['transferencia', 'Transf.']].forEach(function (m) { var x = nodo('button', null, m[1]); x.type = 'button'; x.dataset.metodo = m[0]; grupo.append(x); });
      pie.append(grupo);
      if (anima) g.from(grupo.children, { y: 8, autoAlpha: 0, duration: .3, stagger: .05 });
      return;
    }
    entregados++;
    if (anima) g.to(t, { x: 40, autoAlpha: 0, duration: .35, ease: 'power2.in', onComplete: function () { t.remove(); contar(); } });
    else { t.remove(); contar(); }
  }, true);

  function marcarPagado(t, metodo, siguiente) {
    t.classList.add('pagado');
    var f = t.querySelector('footer'); f.querySelectorAll('button, .md__metodos').forEach(function (x) { x.remove(); });
    var sello = nodo('em', 'md__pagado', 'PAGADO · ' + metodo); f.append(sello);
    var ent = nodo('button', null, siguiente); ent.type = 'button'; f.append(ent);
    if (siguiente === 'Empezar') ent.addEventListener('click', function () { mover(t, t.parentNode.dataset.mdPila === 'nuevo' ? 'prep' : 'listo'); });
    if (anima) g.from(sello, { scale: 1.6, autoAlpha: 0, duration: .4, ease: 'back.out(2)' });
  }

  // ---------- Captura de mostrador ----------
  var pos = $('[data-md-pos]'), posPedido = {};
  var posProd = pos.querySelector('[data-md-pos-prod]');
  $$('[data-md-lista] li').forEach(function (li) {
    var b = nodo('button', 'md__pos-prod'); b.type = 'button';
    var fig = li.querySelector('figure').cloneNode(true);
    b.append(fig, nodo('b', null, li.querySelector('strong').textContent), nodo('span', null, li.querySelector('em').textContent));
    b.dataset.id = li.dataset.id;
    b.addEventListener('click', function () {
      if (li.classList.contains('agotado')) { avisar('Agotado', li.querySelector('strong').textContent + ' no está disponible'); return; }
      var id = li.dataset.id;
      posPedido[id] = posPedido[id] || { n: 0, nombre: li.querySelector('strong').textContent, precio: Number(li.dataset.precio) };
      posPedido[id].n++;
      pintarPos();
      if (anima) g.fromTo(b, { scale: .94 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
    });
    posProd.append(b);
  });
  grupo('[data-md-pos-tipo]');
  function posTotal() { return Object.keys(posPedido).reduce(function (a, k) { return a + posPedido[k].n * posPedido[k].precio; }, 0); }
  function pintarPos() {
    var ul = pos.querySelector('[data-md-pos-lista]'); ul.textContent = '';
    var ks = Object.keys(posPedido);
    if (!ks.length) ul.append(nodo('li', 'vacio', 'Sin platillos todavía'));
    ks.forEach(function (k) {
      var p = posPedido[k], li = nodo('li'), quita = nodo('button', null, '−'); quita.type = 'button'; quita.setAttribute('aria-label', 'Quitar ' + p.nombre);
      quita.addEventListener('click', function () { p.n--; if (!p.n) delete posPedido[k]; pintarPos(); });
      li.append(nodo('b', null, p.n + '×'), nodo('span', null, p.nombre), nodo('strong', null, pesos(p.n * p.precio)), quita); ul.append(li);
    });
    pos.querySelector('[data-md-pos-total]').textContent = pesos(posTotal());
    pos.querySelector('[data-md-pos-cocina]').disabled = pos.querySelector('[data-md-pos-cobrar]').disabled = !ks.length;
  }
  function abrirPos() {
    posPedido = {}; pintarPos(); pos.querySelector('[data-md-pos-metodos]').hidden = true; pos.querySelector('[data-md-pos-acciones]').hidden = false;
    var casa = getComputedStyle(svg).display === 'none' ? document.body : $('[data-md-panel]');
    if (pos.parentNode !== casa) casa.append(pos);
    pos.hidden = false;
    if (anima) { g.fromTo(pos, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25 }); g.from(pos.querySelector('.md__pos-caja'), { y: 24, scale: .97, duration: .45, ease: 'expo.out' }); g.from(pos.querySelectorAll('.md__pos-prod'), { y: 12, autoAlpha: 0, duration: .35, stagger: .04, delay: .1 }); }
  }
  function cerrarPos() {
    if (anima) g.to(pos, { autoAlpha: 0, duration: .2, onComplete: function () { pos.hidden = true; g.set(pos, { clearProps: 'all' }); } });
    else pos.hidden = true;
  }
  pos.querySelector('[data-md-pos-cerrar]').addEventListener('click', cerrarPos);
  function mandarPos(metodo, etiqueta) {
    var lineas = Object.keys(posPedido).map(function (k) { return [posPedido[k].n, posPedido[k].nombre]; }), total = posTotal();
    var tipo = pos.querySelector('[data-md-pos-tipo] [aria-pressed="true"]').dataset.v;
    cerrarPos();
    var t = entra({ folio: ++folio, cliente: 'Mostrador', canal: 'mano', tipo: tipo, lineas: lineas, total: total });
    if (metodo) { cobrar(metodo, total, 'Pedido #' + folio); marcarPagado(t, etiqueta, 'Empezar'); }
  }
  pos.querySelector('[data-md-pos-cocina]').addEventListener('click', function () { mandarPos(); });
  pos.querySelector('[data-md-pos-cobrar]').addEventListener('click', function () {
    pos.querySelector('[data-md-pos-acciones]').hidden = true; pos.querySelector('[data-md-pos-metodos]').hidden = false;
    if (anima) g.from($pos.querySelector('[data-md-pos-metodos] button'), { y: 8, autoAlpha: 0, duration: .3, stagger: .05 });
  });
  $$('[data-pm]').forEach(function (b) { b.addEventListener('click', function () { mandarPos(b.dataset.pm, b.textContent); }); });

  // ---------- Caja ----------
  var caja = { efectivo: 2340, tarjeta: 1610, transferencia: 920, fondo: 500, retiros: 300, ingresos: 0 };
  var movs = $('[data-md-movs]');
  function mov(texto, monto, cuando) {
    var li = nodo('li', monto < 0 ? 'sale' : '');
    li.append(nodo('span', null, cuando || hora()), nodo('b', null, texto), nodo('strong', null, (monto < 0 ? '−' : '+') + pesos(Math.abs(monto))));
    movs.prepend(li);
    while (movs.children.length > 6) movs.lastElementChild.remove();
    if (anima && !cuando) g.from(li, { x: -16, autoAlpha: 0, duration: .4, ease: 'power3.out' });
  }
  function esperado() { return caja.fondo + caja.efectivo - caja.retiros + caja.ingresos; }
  function pintarCaja(an) {
    ['efectivo', 'tarjeta', 'transferencia'].forEach(function (k) {
      var el = $('[data-md-cobro="' + k + '"]');
      if (an && anima) { var o = { v: parseFloat(el.textContent.replace(/[^0-9.]/g, '')) || 0 }; g.to(o, { v: caja[k], duration: 1, onUpdate: function () { el.textContent = pesos(o.v); } }); }
      else el.textContent = pesos(caja[k]);
    });
    $('[data-md-esperado]').textContent = pesos(esperado());
  }
  function cobrar(metodo, total, texto) {
    caja[metodo] += total; pintarCaja(true);
    mov(texto + ' · ' + { efectivo: 'efectivo', tarjeta: 'tarjeta', transferencia: 'transferencia' }[metodo], total);
    avisar('Cobrado ' + pesos(total), 'En ' + metodo + ' · ya está en tu caja');
  }
  mov('Venta #1036 · tarjeta', 254, '1:52 p.m.'); mov('Retiro · proveedor de papas', -300, '12:40 p.m.'); mov('Venta #1031 · efectivo', 189, '12:15 p.m.'); mov('Apertura de caja · fondo', 500, '9:00 a.m.');
  pintarCaja(false);
  $$('[data-md-mov]').forEach(function (b) {
    b.addEventListener('click', function () {
      tocado = true;
      if (b.dataset.mdMov === 'retiro') { caja.retiros += 150; mov('Retiro · compra de hielo', -150); }
      else { caja.ingresos += 200; mov('Ingreso · cambio para la caja', 200); }
      pintarCaja(false);
    });
  });
  $('[data-md-arqueo]').addEventListener('click', function () {
    tocado = true;
    var caj = $('[data-md-arqueo-caja]'), esp = esperado();
    caj.hidden = false;
    $('[data-md-arq="esperado"]').textContent = pesos(esp);
    var cont = $('[data-md-arq="contado"]'), dif = $('[data-md-arq="dif"]');
    dif.textContent = '…'; dif.parentNode.classList.remove('cuadra');
    var cierra = function () {
      cont.textContent = pesos(esp); dif.textContent = '$0 · cuadra'; dif.parentNode.classList.add('cuadra');
      var tk = $('[data-md-ticket80]');
      tk.textContent = 'CRUJI. · CENTRO\nCORTE DE CAJA ' + hora() + '\n--------------------------\nFondo inicial        ' + pesos(caja.fondo) + '\nEfectivo           ' + pesos(caja.efectivo) + '\nTarjeta            ' + pesos(caja.tarjeta) + '\nTransferencia        ' + pesos(caja.transferencia) + '\nRetiros             −' + pesos(caja.retiros) + '\nIngresos            +' + pesos(caja.ingresos) + '\n--------------------------\nDebe haber         ' + pesos(esp) + '\nContado            ' + pesos(esp) + '\nDiferencia              $0\n\nCaja por Noel Solutions';
      tk.hidden = false;
      if (anima) g.fromTo(tk, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'steps(16)' });
    };
    if (!anima) { cierra(); return; }
    g.fromTo($$('.md__billetes i'), { y: -60, rotation: function () { return g.utils.random(-25, 25); }, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, stagger: .12, ease: 'bounce.out' });
    var o = { v: 0 };
    g.to(o, { v: esp, duration: 1.6, delay: .3, ease: 'power2.out', onUpdate: function () { cont.textContent = pesos(o.v); }, onComplete: cierra });
  });

  function pintarKpi(k, valor) {
    var el = $('[data-md-kpi="' + k + '"]'), dinero = k !== 'pedidos';
    if (!anima) { el.textContent = dinero ? pesos(valor) : valor; return; }
    var o = { v: parseFloat(el.textContent.replace(/[^0-9.]/g, '')) || 0 };
    g.to(o, { v: valor, duration: 1.2, ease: 'power2.out', onUpdate: function () { el.textContent = dinero ? pesos(o.v) : Math.round(o.v); } });
    el.classList.remove('sube'); void el.offsetWidth; el.classList.add('sube');
  }
  function registrar(d) {
    kpi.ventas += d.total; kpi.pedidos += 1;
    pintarKpi('ventas', kpi.ventas); pintarKpi('pedidos', kpi.pedidos); pintarKpi('ticket', kpi.ventas / kpi.pedidos);
    horas[horas.length - 1][1] += 1;
    d.lineas.forEach(function (l) { var n = l[1].replace(/ \+ papas| 5 pz| 1\/2 L/g, ''); vendidos[n] = (vendidos[n] || 0) + l[0]; });
    if (pestana === 'resultados' && !$('[data-md-res]').hidden) { grafica(false); top(false); if (periodo === 'hoy') ventas(false); }
  }
  function entra(d, desde) {
    if (pestana !== 'pedidos') { sinVer++; globo(); }
    var pila = $('[data-md-pila="nuevo"]');
    while (pila.children.length >= 3) mover(pila.lastElementChild, 'prep');
    var prep = $('[data-md-pila="prep"]');
    while (prep.children.length > 3) mover(prep.lastElementChild, 'listo');
    var t = comanda(d); pila.prepend(t); contar(); registrar(d);
    if (anima && pestana === 'pedidos') {
      t.classList.add('vuela', 'llega');
      if (desde) {
        var a = desde.getBoundingClientRect(), b = t.getBoundingClientRect();
        g.timeline({ onComplete: function () { t.classList.remove('vuela'); } })
          .from(t, { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height * .7 - b.top, scale: .45, rotation: -12, duration: .95, ease: 'expo.out' })
          .from($$('.md__lineas li', t), { x: -10, autoAlpha: 0, duration: .3, stagger: .06 }, '-=.35');
      } else {
        g.from(t, { y: -30, scale: .9, rotationX: -40, transformOrigin: '50% 0', duration: .7, ease: 'back.out(1.6)', onComplete: function () { t.classList.remove('vuela'); } });
      }
      setTimeout(function () { t.classList.remove('llega'); }, 4000);
    }
    avisar('Nuevo pedido #' + d.folio, CANAL[d.canal][1] + ' · ' + d.tipo + ' · ' + pesos(d.total));
    return t;
  }

  var EJEMPLOS = [
    { canal: 'wa', cliente: 'Mariana', tipo: 'Domicilio', lineas: [[2, 'Combo Cruji'], [1, 'Agua de jamaica']], total: 413 },
    { canal: 'tel', cliente: 'Jorge', tipo: 'Recoger', lineas: [[1, 'Tenders búfalo', 'APARTE salsa'], [1, 'Papas sazonadas']], total: 208, cambios: 'pidió papas grandes' },
    { canal: 'tel', cliente: 'Andrea', tipo: 'Domicilio', lineas: [[3, 'Tenders clásicos', 'SIN aderezo']], total: 417 },
    { canal: 'wa', cliente: 'Luis', tipo: 'Recoger', lineas: [[1, 'Burger Cruji + papas'], [2, 'Refresco']], total: 225 }
  ];
  var turno = 0, reloj = null;
  function llegaUno() {
    if (!visible || enviando || document.hidden) return;
    var e = EJEMPLOS[turno++ % EJEMPLOS.length];
    if (agotados[e.lineas[0][1]]) return;
    entra({ folio: ++folio, cliente: e.cliente, canal: e.canal, tipo: e.tipo, lineas: e.lineas, total: e.total, cambios: e.cambios });
  }

  // Comandas iniciales.
  var ahora = Date.now();
  [{ c: 'listo', d: { canal: 'tel', cliente: 'Sofía', tipo: 'Recoger', lineas: [[1, 'Combo Cruji', 'SIN cebolla']], total: 189, t0: ahora - 2 * 60000 } },
   { c: 'prep', d: { canal: 'wa', cliente: 'Paty', tipo: 'Domicilio', lineas: [[1, 'Burger Cruji + papas'], [1, 'Agua de jamaica']], total: 200, t0: ahora - 9 * 60000 } },
   { c: 'nuevo', d: { canal: 'tel', cliente: 'Ramón', tipo: 'Domicilio', lineas: [[2, 'Tenders búfalo', 'APARTE salsa extra']], total: 318, t0: ahora - 3 * 60000, cambios: 'agregó una jamaica' } }
  ].forEach(function (x, i) {
    x.d.folio = 1039 + i;
    var t = comanda(x.d);
    if (x.c === 'prep') t.querySelector('footer button').textContent = 'Listo';
    if (x.c === 'listo') t.querySelector('footer button').textContent = 'Cobrar';
    $('[data-md-pila="' + x.c + '"]').append(t);
  });
  contar();
  function marcarHora() { $('[data-md-reloj]').textContent = 'En línea · ' + hora(); }
  marcarHora(); setInterval(marcarHora, 30000);

  $('[data-md-nuevo]').addEventListener('click', function () { tocado = true; abrir('pedidos'); abrirPos(); });
  $('[data-md-imprimir]').addEventListener('click', function () { tocado = true; avisar('Comandas enviadas', 'A la impresora de cocina'); });

  // ---------- Disponibilidad (sincroniza con el celular) ----------
  var agotados = {};
  var dispo = $('[data-md-dispo]');
  $$('[data-md-lista] li').forEach(function (li) {
    var fila = nodo('li'), nombre = li.querySelector('strong').textContent;
    var sw = nodo('button', 'md__switch'); sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', 'true'); sw.setAttribute('aria-label', 'Disponible: ' + nombre);
    sw.append(nodo('i'));
    var txt = nodo('div'); txt.append(nodo('b', null, nombre), nodo('small', null, li.querySelector('em').textContent));
    var est = nodo('span', 'md__estado', 'Disponible');
    fila.append(txt, est, sw); dispo.append(fila);
    sw.addEventListener('click', function () {
      tocado = true;
      var si = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(si));
      est.textContent = si ? 'Disponible' : 'Agotado'; fila.classList.toggle('fuera', !si);
      li.classList.toggle('agotado', !si);
      li.querySelector('[data-mas]').disabled = !si;
      if (si) delete agotados[nombre]; else agotados[nombre] = true;
      if (!si && pedido[li.dataset.id]) { delete pedido[li.dataset.id]; li.classList.remove('lleva'); li.querySelector('output').textContent = 0; pintarCarrito(); }
      if (anima) g.fromTo(li, { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1, .4)' });
      avisar(nombre + (si ? ' disponible otra vez' : ' agotado'), si ? 'Ya se puede pedir en tu menú' : 'Tu menú y tu agente de IA ya no lo ofrecen');
    });
  });

  // ---------- Resultados con PIN ----------
  function grafica(an) {
    var max = Math.max.apply(null, horas.map(function (h) { return h[1]; }));
    var cont = $('[data-md-grafica]'); cont.textContent = '';
    horas.forEach(function (h, i) {
      var d = nodo('div', i === horas.length - 1 ? 'ahora' : ''), b = nodo('i');
      b.style.height = Math.max(4, h[1] / max * 82) + '%';
      d.append(nodo('em', null, h[1]), b, nodo('span', null, h[0])); cont.append(d);
    });
    if (an && anima) g.from($$('i', cont), { scaleY: .1, duration: .9, ease: 'power3.out', stagger: .05 });
  }
  function top(an) {
    var lista = Object.keys(vendidos).sort(function (a, b) { return vendidos[b] - vendidos[a]; }).slice(0, 4);
    var max = vendidos[lista[0]], ol = $('[data-md-top]'); ol.textContent = '';
    lista.forEach(function (n) {
      var li = nodo('li'), u = nodo('u'), i = nodo('i'); i.style.width = (vendidos[n] / max * 100) + '%'; u.append(i);
      li.append(nodo('b', null, n), nodo('span', null, vendidos[n] + ' pz'), u); ol.append(li);
    });
    if (an && anima) g.from($$('u i', ol), { scaleX: .1, duration: .8, ease: 'power3.out', stagger: .06 });
  }
  var PER = {
    hoy: { rango: 'hoy por hora', ejes: ['12', '13', '14', '15', '16', '17', '18'], v: [320, 610, 880, 540, 410, 690, 1420], antes: [280, 520, 760, 600, 380, 610, 1100], pedidos: null },
    semana: { rango: 'esta semana', ejes: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], v: [3900, 4200, 3700, 5100, 7400, 9800, 8600], antes: [3600, 3900, 3500, 4300, 6200, 8100, 7900], pedidos: 271 },
    mes: { rango: 'este mes por semana', ejes: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'], v: [31800, 36400, 39100, 42700], antes: [29500, 30200, 33800, 35100], pedidos: 958 }
  };
  var periodo = 'semana';
  function curva(vals, max, w, h) {
    var paso = w / (vals.length - 1);
    var pts = vals.map(function (v, i) { return [i * paso, h - 8 - (v / max) * (h - 24)]; });
    var d = 'M' + pts[0][0] + ',' + pts[0][1];
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], cx = (a[0] + b[0]) / 2; d += ' C' + cx + ',' + a[1] + ' ' + cx + ',' + b[1] + ' ' + b[0] + ',' + b[1]; }
    return d;
  }
  function ventas(an) {
    var p = PER[periodo];
    if (periodo === 'hoy') { p.v[p.v.length - 1] = Math.max(p.v[p.v.length - 1], kpi.ventas - p.v.slice(0, -1).reduce(function (a, b) { return a + b; }, 0)); }
    var total = p.v.reduce(function (a, b) { return a + b; }, 0), antes = p.antes.reduce(function (a, b) { return a + b; }, 0);
    var pedidos = periodo === 'hoy' ? kpi.pedidos : p.pedidos;
    var cambio = Math.round((total / antes - 1) * 100);
    var put = function (k, txt) { $('[data-md-v="' + k + '"]').textContent = txt; };
    put('rango', p.rango); put('cambio', (cambio >= 0 ? '+' : '') + cambio + '%');
    var tot = $('[data-md-v="total"]'), ped = $('[data-md-v="pedidos"]'), tic = $('[data-md-v="ticket"]');
    if (an && anima) { var o = { t: 0, p: 0 }; g.to(o, { t: total, p: pedidos, duration: 1.1, ease: 'power2.out', onUpdate: function () { tot.textContent = pesos(o.t); ped.textContent = Math.round(o.p); tic.textContent = pesos(o.p ? o.t / o.p : 0); } }); }
    else { tot.textContent = pesos(total); ped.textContent = pedidos; tic.textContent = pesos(total / pedidos); }
    var max = Math.max.apply(null, p.v.concat(p.antes)) * 1.08, svg = $('[data-md-linea]');
    var d = curva(p.v, max, 600, 170);
    svg.querySelector('.trazo').setAttribute('d', d);
    svg.querySelector('.area').setAttribute('d', d + ' L600,170 L0,170 Z');
    svg.querySelector('.antes').setAttribute('d', curva(p.antes, max, 600, 170));
    var ejes = $('[data-md-ejes]'); ejes.textContent = ''; p.ejes.forEach(function (e) { ejes.append(nodo('span', null, e)); });
    if (anima) {
      var tr = svg.querySelector('.trazo'), L = tr.getTotalLength();
      g.fromTo(tr, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' });
      g.fromTo(svg.querySelector('.area'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .8, delay: .5 });
    }
  }
  var CANALES = [['Agente de IA', 38, '#53bdeb'], ['WhatsApp', 24, '#25d366'], ['Menú en línea', 22, '#f5b919'], ['A mano', 16, '#9aa3a7']];
  function dona() {
    var svg = $('[data-md-dona]'), ley = $('[data-md-leyenda]'), ns = 'http://www.w3.org/2000/svg', acum = 0;
    svg.textContent = ''; ley.textContent = '';
    CANALES.forEach(function (c) {
      var ci = document.createElementNS(ns, 'circle');
      ci.setAttribute('cx', 21); ci.setAttribute('cy', 21); ci.setAttribute('r', 15.915); ci.setAttribute('fill', 'none'); ci.setAttribute('stroke', c[2]); ci.setAttribute('stroke-width', 6);
      ci.setAttribute('stroke-dasharray', c[1] + ' ' + (100 - c[1])); ci.setAttribute('stroke-dashoffset', 25 - acum);
      svg.append(ci); acum += c[1];
      var li = nodo('li'); li.style.setProperty('--c', c[2]); li.append(nodo('span', null, c[0]), nodo('b', null, c[1] + '%')); ley.append(li);
      if (anima) g.from(ci, { attr: { 'stroke-dasharray': '0 100' }, duration: 1, ease: 'power2.out' });
    });
  }
  $$('[data-per]').forEach(function (b) {
    b.addEventListener('click', function () {
      tocado = true; periodo = b.dataset.per;
      $$('[data-per]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      ventas(true);
    });
  });
  $('[data-md-pin-entrar]').addEventListener('click', function () {
    tocado = true;
    var puntos = $$('.md__pin-puntos i'), pin = $('[data-md-pin]'), res = $('[data-md-res]');
    var abre = function () { pin.hidden = true; res.hidden = false; ventas(true); dona(); grafica(true); top(true); if (anima) g.from($$('.md__res-datos > div', res), { y: 14, autoAlpha: 0, duration: .45, stagger: .04, ease: 'power3.out' }); };
    if (!anima) { puntos.forEach(function (p) { p.classList.add('lleno'); }); abre(); return; }
    puntos.forEach(function (p, i) { setTimeout(function () { p.classList.add('lleno'); g.fromTo(p, { scale: 1.6 }, { scale: 1, duration: .3 }); }, 150 + i * 180); });
    setTimeout(abre, 1000);
  });

  // ---------- Agente de IA ----------
  $$('[data-md-oir]').forEach(function (b) {
    b.addEventListener('click', function () {
      tocado = true;
      var li = b.closest('li');
      $$('.md__llamadas li.suena').forEach(function (o) { if (o !== li) o.classList.remove('suena'); });
      li.classList.toggle('suena');
      clearTimeout(li._t); li._t = setTimeout(function () { li.classList.remove('suena'); }, 5000);
    });
  });

  // ---------- Celular ----------
  function pintarCarrito() {
    var n = 0, suma = 0;
    Object.keys(pedido).forEach(function (k) { n += pedido[k].n; suma += pedido[k].n * pedido[k].precio; });
    carrito.disabled = n === 0;
    $('[data-md-n]').textContent = n;
    $('[data-md-texto]').textContent = n ? 'Pedir por WhatsApp' : 'Agrega algo del menú';
    $('[data-md-total]').textContent = n ? pesos(suma) : '';
    return suma;
  }
  function cambiarCantidad(li, paso) {
    if (li.classList.contains('agotado') && paso > 0) return;
    var id = li.dataset.id;
    pedido[id] = pedido[id] || { n: 0, precio: Number(li.dataset.precio), nombre: li.querySelector('strong').textContent };
    pedido[id].n = Math.max(0, pedido[id].n + paso);
    li.querySelector('output').textContent = pedido[id].n;
    li.classList.toggle('lleva', pedido[id].n > 0);
    if (!pedido[id].n) delete pedido[id];
    pintarCarrito();
    if (paso > 0 && anima) {
      g.fromTo(carrito, { scale: 1 }, { scale: 1.05, duration: .14, yoyo: true, repeat: 1, ease: 'power2.out' });
      g.fromTo(li.querySelector('figure'), { rotation: 0 }, { rotation: 8, duration: .12, yoyo: true, repeat: 1 });
    }
  }
  $$('[data-md-lista] li').forEach(function (li) {
    li.querySelector('[data-mas]').addEventListener('click', function (e) { if (e.isTrusted) tocado = true; cambiarCantidad(li, 1); });
    li.querySelector('[data-menos]').addEventListener('click', function () { tocado = true; cambiarCantidad(li, -1); });
  });
  $$('.md__chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      tocado = true;
      $$('.md__chips button').forEach(function (o) { o.classList.toggle('es', o === b); });
      var cat = b.dataset.cat, items = $$('[data-md-lista] li');
      items.forEach(function (li) { li.hidden = cat !== 'todo' && li.dataset.cat !== cat; });
      if (anima) g.from(items.filter(function (li) { return !li.hidden; }), { y: 14, duration: .4, ease: 'power3.out', stagger: .05 });
    });
  });
  function vista(modo) {
    var fn = function () {
      pantalla.dataset.vista = modo;
      $$('[data-modo]').forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.modo === modo)); });
    };
    if (document.startViewTransition && !quieto) document.startViewTransition(fn); else fn();
  }
  $$('[data-modo]').forEach(function (b) { b.addEventListener('click', function () { tocado = true; vista(b.dataset.modo); }); });

  // ---------- Cable ----------
  var ruta = $('[data-md-ruta]'), chispa = $('[data-md-chispa]'), svg = $('[data-md-cable]');
  function trazar() {
    var e = $('[data-md-escena]').getBoundingClientRect();
    var a = $('[data-md-cel]').getBoundingClientRect(), b = $('[data-md-pila="nuevo"]').getBoundingClientRect();
    if (!a.width || !b.width || getComputedStyle(svg).display === 'none') return;
    var x1 = a.right - e.left - 6, y1 = a.top - e.top + a.height * .82, x2 = b.left - e.left + 10, y2 = b.top - e.top + 18, mx = (x1 + x2) / 2;
    ruta.setAttribute('d', 'M' + x1 + ',' + y1 + ' C' + mx + ',' + y1 + ' ' + mx + ',' + y2 + ' ' + x2 + ',' + y2);
  }
  addEventListener('resize', trazar, { passive: true });
  function viajar(listo) {
    trazar();
    if (!anima || getComputedStyle(svg).display === 'none' || !ruta.getAttribute('d')) { listo(); return; }
    var largo = ruta.getTotalLength(), o = { p: 0 };
    g.set(chispa, { opacity: 1 });
    g.to(o, { p: 1, duration: .85, ease: 'power2.inOut', onUpdate: function () { var pt = ruta.getPointAtLength(o.p * largo); chispa.setAttribute('cx', pt.x); chispa.setAttribute('cy', pt.y); },
      onComplete: function () { g.to(chispa, { opacity: 0, duration: .2 }); listo(); } });
  }

  // ---------- Enviar ----------
  // ---------- Hoja con los datos del cliente ----------
  var hoja = $('[data-md-hoja]');
  function elegido(sel) { var b = $(sel + ' [aria-pressed="true"]'); return b ? b.dataset.v : ''; }
  function grupo(sel, fn) {
    $$(sel + ' button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$(sel + ' button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        if (fn) fn(b.dataset.v);
      });
    });
  }
  grupo('[data-md-tipo]', function (v) { $('[data-md-dir-l]').hidden = v !== 'Domicilio'; });
  grupo('[data-md-pago]');
  function abrirHoja() {
    if (carrito.disabled || enviando) return;
    $('[data-md-enviar-total]').textContent = pesos(pintarCarrito());
    hoja.hidden = false;
    if (anima) g.fromTo(hoja, { yPercent: 100 }, { yPercent: 0, duration: .45, ease: 'expo.out' });
  }
  function cerrarHoja(listo) {
    if (!anima) { hoja.hidden = true; if (listo) listo(); return; }
    g.to(hoja, { yPercent: 100, duration: .3, ease: 'power2.in', onComplete: function () { hoja.hidden = true; g.set(hoja, { yPercent: 0 }); if (listo) listo(); } });
  }
  carrito.addEventListener('click', function (e) { if (e.isTrusted) tocado = true; abrirHoja(); });
  $('[data-md-hoja-cerrar]').addEventListener('click', function () { cerrarHoja(); });
  $('[data-md-enviar]').addEventListener('click', function (e) { if (e.isTrusted) tocado = true; cerrarHoja(enviar); });

  function enviar() {
    if (enviando || carrito.disabled) return;
    enviando = true; abrir('pedidos');
    var suma = pintarCarrito(), lineas = [], texto = [];
    Object.keys(pedido).forEach(function (k) { var p = pedido[k]; lineas.push([p.n, p.nombre]); texto.push(p.n + ' × ' + p.nombre + '  ' + pesos(p.n * p.precio)); });
    var nombre = ($('[data-md-nombre]').value || '').trim() || 'Cliente', tipo = elegido('[data-md-tipo]') || 'Domicilio';
    var dir = ($('[data-md-dir]').value || '').trim(), pago = elegido('[data-md-pago]'), nota = ($('[data-md-nota]').value || '').trim();
    $('[data-md-burbuja]').textContent = '✦ Pedido nuevo · Cruji.\n\n👤 ' + nombre + '\n' + (tipo === 'Domicilio' ? '🛵 A domicilio: ' + (dir || 'sin dirección') : '🏪 Pasa a recoger') + '\n\n🍗 Pedido\n' + texto.join('\n') + '\n\n💵 Pago: ' + pago + (nota ? '\n📝 ' + nota : '') + '\n\nTotal: ' + pesos(suma);
    var ok = $('[data-md-ok]'); ok.style.visibility = 'hidden';
    wa.hidden = false;
    if (anima) { g.from(wa, { yPercent: 100, duration: .5, ease: 'expo.out' }); g.from('[data-md-burbuja]', { y: 20, scale: .9, transformOrigin: '100% 100%', duration: .45, delay: .25, ease: 'back.out(1.8)' }); }
    setTimeout(function () {
      viajar(function () {
        ok.style.visibility = 'visible';
        entra({ folio: ++folio, cliente: nombre, canal: 'web', tipo: tipo, lineas: lineas, total: suma, tuyo: true, cambios: nota || null }, $('[data-md-cel]'));
        if (window.fbq && tocado) fbq('trackCustom', 'DemoPedido', { value: suma, currency: 'MXN' }); // 8-dic: la demo automática no cuenta
        llegoAlPanel();
        setTimeout(function () {
          pedido = {};
          $$('[data-md-lista] li').forEach(function (li) { li.classList.remove('lleva'); li.querySelector('output').textContent = 0; });
          pintarCarrito();
          if (anima) g.to(wa, { yPercent: 100, duration: .45, ease: 'power3.in', onComplete: function () { wa.hidden = true; g.set(wa, { yPercent: 0 }); enviando = false; } });
          else { wa.hidden = true; enviando = false; }
        }, 3000);
      });
    }, 900);
  }

  // En celular el panel queda abajo: aviso flotante para ir a verlo.
  var pastilla = nodo('button', 'md__llego'); pastilla.type = 'button'; pastilla.hidden = true;
  pastilla.append(nodo('i'), nodo('span', null, 'Tu pedido llegó al panel'), nodo('b', null, 'Ver ↓'));
  document.body.append(pastilla);
  pastilla.addEventListener('click', function () {
    pastilla.hidden = true;
    $('[data-md-pila="nuevo"]').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' });
  });
  function llegoAlPanel() {
    if (getComputedStyle(svg).display !== 'none') return;
    var r = $('[data-md-panel]').getBoundingClientRect();
    if (r.top < innerHeight * .6 && r.bottom > 0) return;
    pastilla.hidden = false;
    if (anima) g.fromTo(pastilla, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, ease: 'back.out(1.7)' });
    clearTimeout(llegoAlPanel.t); llegoAlPanel.t = setTimeout(function () { pastilla.hidden = true; }, 7000);
  }

  // ---------- Entrada y demo sola ----------
  function demoSola() {
    if (tocado || enviando) return;
    [function () { $('[data-id="t1"] [data-mas]').click(); }, function () { $('[data-id="c1"] [data-mas]').click(); }, function () { $('[data-id="b1"] [data-mas]').click(); }, function () { carrito.click(); }, function () { $('[data-md-nombre]').value = 'Tú'; $('[data-md-dir]').value = 'Av. Universidad 2300, San Felipe'; }, function () { $('[data-md-enviar]').click(); }]
      .forEach(function (f, i) { setTimeout(function () { if (!tocado) f(); }, 700 + i * 750); });
  }
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible) { trazar(); if (!reloj) reloj = setInterval(llegaUno, 10000); }
    else { if (reloj) { clearInterval(reloj); reloj = null; } pastilla.hidden = true; } // 7-dic: al salir del demo el aviso se va (antes quedaba sobre el pie)
  }, { threshold: .2 }).observe($('[data-md-escena]'));

  if (anima && window.ScrollTrigger) {
    g.registerPlugin(ScrollTrigger);
    if (window.SplitText) {
      g.registerPlugin(SplitText);
      var st = new SplitText($('[data-md-titulo]'), { type: 'words', wordsClass: 'md-letra' });
      g.from(st.words, { yPercent: 60, rotation: 4, duration: .9, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: raiz, start: 'top 80%', once: true } });
    }
    g.timeline({ scrollTrigger: { trigger: $('[data-md-escena]'), start: 'top 75%', once: true, onEnter: function () { setTimeout(demoSola, 900); } } })
      .from('[data-md-cel]', { x: -40, rotationY: 22, rotationX: 6, duration: 1.1, ease: 'expo.out' })
      .from('[data-md-panel]', { x: 50, rotationY: -14, duration: 1.1, ease: 'expo.out' }, '<.1')
      .from($$('.md__kpis > div'), { y: 18, duration: .6, ease: 'power3.out', stagger: .07 }, '<.3')
      .from($$('.md__ticket'), { y: 16, scale: .96, duration: .5, ease: 'power3.out', stagger: .06 }, '<.1')
      .add(trazar);
  } else {
    trazar(); setTimeout(demoSola, 1200);
  }
})();
