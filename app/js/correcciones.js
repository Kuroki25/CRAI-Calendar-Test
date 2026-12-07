/* CRAI Reserva · correcciones de defectos confirmados.
 *
 * Cada corrección de este archivo responde a un defecto verificado en el código y
 * registrado con su identificador. No agrega funcionalidad nueva ni cambia ninguna
 * regla de negocio: hace que la plataforma deje de afirmar cosas que no son ciertas.
 *
 * Se carga AL FINAL y extiende por envoltura (ADR-005): no modifica base.js,
 * modulos.js, unificado.js ni ningún otro archivo del prototipo original, que siguen
 * byte a byte iguales a references/ (024/AC-001).
 *
 *   C-01  Q-017, TD-014  xComentarios() declara el periodo y nunca lo usa.
 *   C-02  Q-011, TD-014  «0 caso(s) vencido(s)» con tiempos objetivo sin definir.
 *   C-03  SEC-10         El pie del PDF afirma que no hay datos personales.
 *   C-04  Q-028          Las solicitudes pendientes vencidas retienen la franja.
 *   C-05  TD-017         El logotipo de Configuración apunta fuera del sitio y da 404.
 *
 * Lo que NO se pudo corregir aquí está anotado al final, con el motivo.
 */
"use strict";
(function () {

  var hechas = [];

  /* ------------------------------------------------------------------ C-01
   * xComentarios() abre con «const d=S.x.d» y después recorre xResp() y xCasos()
   * completos, sin filtrar por el periodo. Resultado: la pestaña «Respuestas
   * abiertas» y las «Oportunidades de mejora» muestran comentarios de fuera del
   * periodo elegido, mientras los indicadores de la misma pantalla sí lo respetan.
   * El informe ejecutivo no se ve afectado porque filtra por su cuenta (y seguir
   * filtrando dos veces es inocuo).
   *
   * Se replica exactamente el criterio que ya usa el informe ejecutivo:
   * String(fecha).slice(0,10) entre desde y hasta, inclusive.
   */
  if (typeof xComentarios === "function") {
    var xc0 = xComentarios;
    xComentarios = function () {
      var todos = xc0.apply(this, arguments);
      var d = (typeof S !== "undefined" && S.x && S.x.d) || null;
      if (!d || !d.desde || !d.hasta || !Array.isArray(todos)) return todos;
      return todos.filter(function (x) {
        var f = String(x && x.fecha || "").slice(0, 10);
        return f && f >= d.desde && f <= d.hasta;
      });
    };
    hechas.push("C-01 comentarios filtrados por periodo");
  }

  /* ------------------------------------------------------------------ C-02
   * xVence() devuelve null cuando el nivel no tiene «horas», y en el catálogo los
   * tres niveles traen "horas": null, porque el CRAI todavía no ha definido sus
   * tiempos de respuesta (Q-011). Con eso xVencido es siempre falso y el panel
   * «Alertas de vencimiento» muestra «0 caso(s) vencido(s)»: literalmente cierto,
   * pero se lee como «ningún caso está atrasado», que es justo lo que nadie sabe.
   *
   * No se inventa un tiempo objetivo: se dice que no hay ninguno configurado.
   */
  function sinTiempoObjetivo() {
    try {
      var n = xcfg().niveles || [];
      return n.length > 0 && n.every(function (x) { return !(x && x.horas); });
    } catch (_) { return false; }
  }

  function corregirAlertas(el) {
    if (!sinTiempoObjetivo()) return;
    var raiz = el || document;
    var paneles = raiz.querySelectorAll ? raiz.querySelectorAll(".panel") : [];
    for (var i = 0; i < paneles.length; i++) {
      var h = paneles[i].querySelector("h2");
      if (!h || h.textContent.indexOf("Alertas de vencimiento") < 0) continue;
      var nota = paneles[i].querySelector("p.note");
      if (!nota) continue;
      nota.innerHTML = "No hay tiempos de respuesta configurados, así que la plataforma "
        + "no puede decir si un caso está vencido. Los tres niveles de escalamiento "
        + "tienen su tiempo objetivo sin definir (Q-011). Configúralos para que este "
        + "panel sirva.";
      nota.style.color = "var(--blk)";
      return;
    }
  }

  if (typeof xbCorreo === "function") {
    var xk0 = xbCorreo;
    xbCorreo = function (el) {
      var r = xk0.apply(this, arguments);
      try { corregirAlertas(el) } catch (_) {}
      return r;
    };
    hechas.push("C-02 alertas de vencimiento honestas");
  }

  /* ------------------------------------------------------------------ C-03
   * xPDF() escribe en el pie de TODAS las páginas de TODOS los informes
   * «Datos agregados, sin información personal». Varios informes incluyen
   * columnas de solicitante, correo o radicado, así que en esos casos el pie
   * afirma algo falso sobre un archivo que después circula por correo (SEC-10).
   *
   * El texto del pie está dentro de xPDF y no se puede cambiar por envoltura sin
   * modificar modulos.js, lo que rompería 024/AC-001. Lo que sí se puede hacer, y
   * se hace, es avisar en la vista previa ANTES de descargar, revisando las
   * columnas reales del informe elegido. Corregir el pie exige editar la base y
   * la aprobación de una persona: queda como SEC-10 y como T-026 de la spec 024.
   */
  var PERSONALES = ["solicitante", "correo", "radicado", "nombre", "documento", "teléfono", "telefono"];

  function columnasPersonales(rep) {
    var hit = {};
    (rep && rep.bloques || []).forEach(function (b) {
      ((b.tabla && b.tabla.cols) || []).forEach(function (c) {
        var k = String(c || "").toLowerCase();
        PERSONALES.forEach(function (p) { if (k.indexOf(p) >= 0) hit[c] = 1 });
      });
    });
    return Object.keys(hit);
  }

  function avisoPrivacidad(el) {
    var raiz = el || document;
    var panel = raiz.querySelector ? raiz.querySelector(".panel") : null;
    if (!panel || panel.querySelector(".crai-aviso-pd")) return;
    var rep;
    try { rep = xReporte(S.x.inf.tipo) } catch (_) { return }
    var cols = columnasPersonales(rep);
    var p = document.createElement("p");
    p.className = "note crai-aviso-pd";
    p.style.cssText = "margin-top:14px;padding:10px 12px;border-radius:8px;border:1px solid var(--line)";
    if (cols.length) {
      p.style.borderColor = "var(--blk)";
      p.innerHTML = "<b>Este informe no es del todo agregado</b><br>Incluye "
        + cols.map(function (c) { return "«" + esc(c) + "»" }).join(", ")
        + ": una columna que identifica casos uno por uno. No trae nombres ni correos, "
        + "pero con ese dato se llega al caso y a quien lo radicó. El pie del PDF dice "
        + "«Datos agregados, sin información personal», lo que aquí es impreciso "
        + "(SEC-10). Compártelo solo dentro del CRAI: Ley 1581 de 2012.";
    } else {
      p.innerHTML = "Este informe es agregado: ninguna de sus columnas identifica a una "
        + "persona ni a un caso concreto.";
    }
    panel.appendChild(p);
  }

  if (typeof xbInformes === "function") {
    var xi0 = xbInformes;
    xbInformes = function (el) {
      var r = xi0.apply(this, arguments);
      try { avisoPrivacidad(el) } catch (_) {}
      return r;
    };
    hechas.push("C-03 aviso de datos personales en informes");
  }

  /* ------------------------------------------------------------------ C-04
   * Una solicitud que nadie aprueba ni rechaza mantiene su franja marcada como
   * «pendiente» para siempre: la ocupación nunca se libera y el espacio queda
   * inutilizable aunque la fecha ya pasó (Q-028).
   *
   * Qué NO se hace, a propósito: liberarlas automáticamente. Eso cancelaría
   * solicitudes de personas y Q-028 sigue sin respuesta del CRAI; una corrección
   * no decide una regla de negocio. Lo que se hace es volverlas visibles, que es
   * lo que hoy falta: en la lista aparecen revueltas con las vigentes y nada
   * indica que están reteniendo una franja del pasado.
   */
  function minutosAhora() {
    var n = new Date();
    return { f: n.toISOString().slice(0, 10), m: n.getHours() * 60 + n.getMinutes() };
  }

  function vencida(x, ahora) {
    if (!x || x.estado !== "pendiente") return false;
    if (String(x.fecha) < ahora.f) return true;
    return String(x.fecha) === ahora.f && +x.fin <= ahora.m;
  }

  function marcarVencidas(el) {
    var raiz = el || document;
    if (!raiz.querySelector || raiz.querySelector(".crai-aviso-vencidas")) return;
    var ahora = minutosAhora(), viejas;
    try {
      viejas = allItems().filter(function (x) { return vencida(x, ahora) });
    } catch (_) { return }
    if (!viejas.length) return;

    var codigos = {};
    viejas.forEach(function (x) { codigos[x.codigo] = 1 });

    var filas = raiz.querySelectorAll("tbody tr");
    for (var i = 0; i < filas.length; i++) {
      var c1 = filas[i].querySelector("td");
      if (!c1) continue;
      if (!codigos[c1.textContent.trim()]) continue;
      filas[i].style.background = "color-mix(in srgb, var(--blk) 7%, transparent)";
      var b = document.createElement("span");
      /* .badge trae fondo --rojo, reservado para «Reservar espacio» y el foco:
       * se sustituye por --blk, el token de «bloqueado», que es lo que esto es. */
      b.className = "badge";
      b.style.cssText = "margin-left:6px;background:var(--blk)";
      b.textContent = "Franja retenida";
      b.title = "La fecha y hora de esta solicitud ya pasaron y sigue ocupando la franja.";
      c1.appendChild(b);
    }

    var p = document.createElement("p");
    p.className = "note crai-aviso-vencidas";
    p.style.cssText = "margin:0 0 12px;padding:10px 12px;border:1px solid var(--blk);border-radius:8px";
    p.innerHTML = "<b>" + viejas.length + " solicitud(es) sin resolver cuya fecha ya pasó</b><br>"
      + "Siguen ocupando su franja, así que ese espacio no se puede reservar en el "
      + "horario que retienen. Resuélvelas, aprobándolas o rechazándolas, para "
      + "liberar la franja. Que caduquen solas todavía no está decidido (Q-028).";
    raiz.insertBefore(p, raiz.firstChild);
  }

  if (typeof bSolicitudes === "function") {
    var bs0 = bSolicitudes;
    bSolicitudes = function (el) {
      var r = bs0.apply(this, arguments);
      try { marcarVencidas(el) } catch (_) {}
      return r;
    };
    hechas.push("C-04 solicitudes vencidas visibles");
  }

  /* ------------------------------------------------------------------ C-05
   * datos-catalogo.js declara el logotipo institucional como
   * "../recursos/imagenes/logo-uao-crai-color.png". Ese ".." sale de la carpeta
   * publicada, así que bajo un subdirectorio la petición se va a la raíz del
   * dominio y responde 404: el panel «Configuración» muestra el logotipo roto
   * (TD-017). Por file:// tampoco carga, salvo que exista el paquete completo.
   *
   * Comprobado el 2026-12-07: app/img/logo.png es **byte a byte** ese mismo
   * archivo (73 676 bytes, `cmp` sin diferencias), así que repuntarlo no cambia
   * la imagen que ve nadie, solo deja de pedirla donde no está. No se redibuja
   * ni se sustituye ningún logotipo.
   */
  try {
    var A = window.CRAI_ASSETS;
    if (A && typeof A["logo-uao-crai"] === "string" && A["logo-uao-crai"].indexOf("../") === 0) {
      A["logo-uao-crai"] = "img/logo.png";
      hechas.push("C-05 logotipo institucional servido desde img/");
    }
  } catch (_) {}

  /* ------------------------------------------------------------------
   * Defectos confirmados que NO se corrigen aquí, y por qué:
   *
   * TD-013  unificado.js y perfil-encuesta.js son IIFE: sus funciones internas no
   *         son globales y no se pueden envolver. Eso deja fuera previoMD(), que
   *         adivina la facultad a partir del programa y la guarda como si la
   *         hubiera dicho el usuario, y facCanon(). Corregirlo exige tocar esos
   *         archivos, con aprobación.
   * TD-015  bResumen() (base.js) interpola salasGrupales() (modulos.js) sin
   *         guarda. Es latente, no activo: modulos.js siempre carga. Una guarda
   *         tendría que ir dentro de base.js, antes de que este módulo exista.
   * SEC-10  El texto del pie del PDF está dentro de xPDF. Ver C-03.
   * TD-014  «Sin terminar» en la exportación de la encuesta general es inalcanzable
   *         porque el panel filtra r.completa antes de exportar. Cambiar qué se
   *         exporta es una decisión de producto, no un defecto de código.
   */
  if (hechas.length) console.info("[CRAI] correcciones activas: " + hechas.join(" · "));
})();
