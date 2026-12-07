/* CRAI Reserva · adaptación para alojamiento estático (GitHub Pages y file://).
 *
 * Pertenece a la capa del runtime local, igual que runtime-local.js: no contiene
 * reglas de negocio ni interfaz nueva. Se carga al final y extiende por envoltura
 * (ADR-005); no modifica base.js, modulos.js ni unificado.js.
 *
 * Resuelve dos cosas, ambas registradas como hallazgos:
 *
 * 1. TD-016: los adjuntos se pintan como <a href="/_blob/<id>">, pero runtime-local.js
 *    solo traduce <img src>. Con una ruta absoluta, el navegador va a la raíz del
 *    dominio (https://usuario.github.io/_blob/... en vez de /<repo>/...) o al disco
 *    por file://, y el enlace falla. Aquí se intercepta el clic y se abre el archivo
 *    guardado. Se lee la misma clave de almacenamiento que runtime-local.js administra;
 *    no se accede a datos de negocio.
 *
 * 2. La barra del entorno local rotula «Datos de ejemplo» también en modo plataforma,
 *    que lleva el catálogo real (Q-058). Publicar una URL con ese rótulo afirmaría algo
 *    falso, así que el texto se ajusta al modo. El rótulo «PROTOTIPO» del encabezado no
 *    se toca: es correcto en los dos modos.
 */
"use strict";
(function () {
  var CONF = Object.assign({ modo: 'plataforma', clave: 'crai-local' }, window.CRAI_LOCAL || {});

  /* ---------- 1. adjuntos /_blob/<id> ---------- */

  function mapaArchivos() {
    try {
      var v = localStorage.getItem(CONF.clave + '-archivos');
      return v ? JSON.parse(v) : {};
    } catch (_) { return {} }
  }

  function urlDe(id) {
    return mapaArchivos()[id] || (window.CRAI_ASSETS || {})[id] || null;
  }

  function idDe(href) {
    var m = /\/_blob\/([0-9a-z-]+)/i.exec(href || '');
    return m ? m[1] : null;
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest('a[href*="/_blob/"]');
    if (!a) return;
    var id = idDe(a.getAttribute('href'));
    if (!id) return;
    ev.preventDefault();
    var url = urlDe(id);
    if (!url) {
      if (typeof toast === 'function') toast('El archivo adjunto no está guardado en este navegador.');
      return;
    }
    // Un data: URL no se puede abrir en una pestaña nueva en varios navegadores:
    // se descarga con el nombre que indique el enlace.
    var tmp = document.createElement('a');
    tmp.href = url;
    tmp.download = (a.getAttribute('download') || a.textContent || 'adjunto').trim();
    document.body.appendChild(tmp);
    tmp.click();
    tmp.remove();
  });

  /* ---------- 2. rótulo honesto de la barra del entorno local ---------- */

  function rotular() {
    var barra = document.querySelector('[aria-label="Entorno local"]');
    if (!barra) return false;
    var span = barra.querySelector('span');
    if (!span) return false;
    span.textContent = CONF.modo === 'demo'
      ? 'Datos de ejemplo ficticios'
      : 'Catálogo real · datos de este navegador';
    return true;
  }

  document.addEventListener('DOMContentLoaded', function () {
    // runtime-local.js crea la barra en su propio DOMContentLoaded; puede ir después.
    if (rotular()) return;
    var intentos = 0;
    var t = setInterval(function () {
      if (rotular() || ++intentos > 20) clearInterval(t);
    }, 100);
  });

  /* ---------- aviso en consola, útil al probar el despliegue ---------- */
  console.info('[CRAI] modo: ' + CONF.modo + ' · almacenamiento: ' + CONF.clave +
    ' · adaptación estática activa');
})();
