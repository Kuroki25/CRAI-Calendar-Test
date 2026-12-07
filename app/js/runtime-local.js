/*
 * CRAI Reserva · Entorno local
 * ----------------------------
 * La plataforma se publicó sobre el entorno de artefactos de Claude, que le entrega
 * cuatro servicios mediante window.claude.use(nombre): base de datos ("db"), usuario ("user"),
 * archivos ("assets") y descargas ("downloads").
 *
 * Este archivo implementa esos mismos cuatro servicios dentro del navegador para que el
 * proyecto se pueda abrir y probar sin conexión, con los datos guardados en localStorage.
 *
 * NO es un servidor: cada navegador tiene sus propios datos, no hay inicio de sesión real
 * ni se envían correos. Para el despliegue institucional ver docs/despliegue.md
 * (PostgreSQL + autenticación institucional + servicio de correo).
 */
(function () {
  'use strict';
  const CONF = Object.assign({ modo: 'plataforma', clave: 'crai-local' }, window.CRAI_LOCAL || {});
  const KDB = CONF.clave + '-db', KAS = CONF.clave + '-archivos', KROL = CONF.clave + '-rol';
  const leer = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (_) { return d } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { console.warn('No se pudo guardar en el navegador', e) } };
  const clon = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));

  /* ---------- almacenamiento ---------- */
  const docs = new Map(Object.entries(leer(KDB, {})));
  if (!docs.size && Array.isArray(window.CRAI_SEED)) for (const d of window.CRAI_SEED) docs.set(d.collection + '/' + d.doc_id, clon(d.data));
  const leases = new Map(), oyentes = new Set(); let n = 0, tGuardar = null;
  const persistir = () => { clearTimeout(tGuardar); tGuardar = setTimeout(() => guardar(KDB, Object.fromEntries(docs)), 150) };
  const avisar = () => { persistir(); for (const f of oyentes) setTimeout(f, 0) };
  persistir();

  const fusionar = (a, b) => {
    const o = { ...a };
    for (const k in b) {
      const v = b[k];
      if (v && typeof v === 'object' && v.__delete__ === true) { delete o[k]; continue }
      if (v && typeof v === 'object' && !Array.isArray(v) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) o[k] = fusionar(o[k], v);
      else o[k] = clon(v);
    }
    return o;
  };
  const snapDoc = p => { const d = docs.get(p); return { id: p.split('/').pop(), exists: !!d, data: () => clon(d), metadata: { fromCache: false, hasPendingWrites: false } } };
  const cmp = (a, op, b) => ({ '==': a === b, '!=': a !== b, '<': a < b, '<=': a <= b, '>': a > b, '>=': a >= b, 'in': Array.isArray(b) && b.includes(a), 'array-contains': Array.isArray(a) && a.includes(b) })[op] ?? true;

  const docRef = p => ({
    id: p.split('/').pop(), path: p,
    async get() { return snapDoc(p) },
    async set(d) { docs.set(p, clon(d)); avisar() },
    async update(d) { const c = docs.get(p); if (!c) throw { code: 'not_found', message: 'El documento no existe' }; docs.set(p, fusionar(c, d)); avisar() },
    async delete() { docs.delete(p); avisar() },
    async acquire({ holder, ttlMs }) {
      const l = leases.get(p), ahora = Date.now();
      if (l && l.exp > ahora && l.holder !== holder) return { acquired: false, expiresAt: new Date(l.exp).toISOString() };
      const exp = ahora + Math.max(1000, ttlMs || 30000); leases.set(p, { holder, exp });
      return { acquired: true, expiresAt: new Date(exp).toISOString(), async release() { leases.delete(p) } };
    },
    onSnapshot(next) { const f = () => next(snapDoc(p)); oyentes.add(f); setTimeout(f, 0); return () => oyentes.delete(f) },
    collection(c) { return colRef(p + '/' + c) }
  });
  const colRef = (cp, F = [], O = null, L = null) => {
    const q = {
      path: cp,
      where(f, op, v) { return colRef(cp, [...F, [f, op, v]], O, L) },
      orderBy(f, d = 'asc') { return colRef(cp, F, [f, d], L) },
      limit(k) { return colRef(cp, F, O, k) },
      _run() {
        const s = cp.split('/').length;
        let a = [...docs.keys()].filter(p => p.startsWith(cp + '/') && p.split('/').length === s + 1).map(snapDoc);
        for (const [f, op, v] of F) a = a.filter(x => cmp((x.data() || {})[f], op, v));
        if (O) a.sort((x, y) => { const m = x.data()[O[0]], k = y.data()[O[0]]; return (m > k ? 1 : m < k ? -1 : 0) * (O[1] === 'desc' ? -1 : 1) });
        if (L) a = a.slice(0, L);
        return { docs: a, size: a.length, empty: !a.length, docChanges: () => [], metadata: { fromCache: false } };
      },
      async get() { return q._run() },
      onSnapshot(next) { const f = () => next(q._run()); oyentes.add(f); setTimeout(f, 0); return () => oyentes.delete(f) },
      doc(id) { return docRef(cp + '/' + (id || ('local' + Date.now().toString(36) + (++n)))) },
      async add(d) { const r = q.doc(); await r.set(d); return r }
    };
    return q;
  };
  const db = { doc: docRef, collection: p => colRef(p) };

  /* ---------- usuario ---------- */
  const rol = () => leer(KROL, CONF.modo === 'demo' ? 'admin' : 'admin');
  const user = {
    async id() { return rol() === 'admin' ? 'local-administrador' : 'local-usuario' },
    async isOwner() { return rol() === 'admin' },
    async canEdit() { return rol() === 'admin' },
    async can() { return true },
    async profiles() { return {} },
    async search() { return [] }
  };

  /* ---------- archivos ---------- */
  const archivos = leer(KAS, {});
  const urlDe = id => archivos[id] || (window.CRAI_ASSETS || {})[id] || null;
  const assets = {
    async upload(file) {
      if (file.size > 3 * 1024 * 1024) throw new Error('En el entorno local los archivos deben pesar menos de 3 MB.');
      const url = await new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = mal; r.readAsDataURL(file) });
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
      archivos[id] = url; guardar(KAS, archivos); return { id, url: '/_blob/' + id };
    }
  };
  // Las imágenes del catálogo usan rutas "/_blob/<id>"; aquí se traducen al archivo local.
  const fijarImg = img => { const m = /\/_blob\/([0-9a-z-]+)/i.exec(img.getAttribute('src') || ''); if (m) { const u = urlDe(m[1]); if (u) img.src = u } };
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'attributes') fijarImg(m.target); else m.addedNodes.forEach(nd => { if (nd.nodeType !== 1) return; if (nd.tagName === 'IMG') fijarImg(nd); nd.querySelectorAll && nd.querySelectorAll('img[src*="/_blob/"]').forEach(fijarImg) }) } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

  /* ---------- descargas ---------- */
  const downloads = {
    async save({ filename, data, mimeType }) {
      const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType || 'application/octet-stream' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename || 'descarga';
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 500); return { saved: true };
    }
  };

  window.CRAI_RT = { use: async nombre => ({ db, user, assets, downloads })[nombre] || null };

  /* ---------- barra del entorno local ---------- */
  window.CRAI_LOCAL_API = {
    rol, cambiarRol(r) { guardar(KROL, r); location.reload() },
    reiniciar() { if (!confirm('Se borrarán los datos guardados en este navegador y se cargará de nuevo el catálogo inicial.')) return; localStorage.removeItem(KDB); localStorage.removeItem(KAS); location.reload() },
    exportar() { downloads.save({ filename: 'crai-datos-locales.json', data: JSON.stringify(Object.fromEntries(docs), null, 2), mimeType: 'application/json' }) }
  };
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('div');
    b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Entorno local');
    b.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:25;display:flex;flex-wrap:wrap;gap:6px;align-items:center;max-width:calc(100% - 24px);padding:8px 10px;border-radius:10px;background:#1f1a1c;color:#fff;font:13px/1.3 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25)';
    const bt = (t, f, act) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.onclick = f; x.style.cssText = `border:1px solid #6b5b61;border-radius:6px;padding:5px 9px;cursor:pointer;font:inherit;background:${act ? '#7B1C34' : 'transparent'};color:#fff`; return x };
    const t = document.createElement('span'); t.textContent = 'Datos de ejemplo'; t.style.fontWeight = '700';
    b.append(t);
    if (CONF.modo !== 'demo') { b.append(bt('Administración', () => CRAI_LOCAL_API.cambiarRol('admin'), rol() === 'admin'), bt('Usuario', () => CRAI_LOCAL_API.cambiarRol('usuario'), rol() !== 'admin')) }
    b.append(bt('Reiniciar datos', CRAI_LOCAL_API.reiniciar));
    document.body.appendChild(b);
  });

  /* ---------- demo: genera reservas, encuestas y casos de ejemplo la primera vez ---------- */
  if (CONF.modo === 'demo') {
    const listo = () => { try { return typeof S !== 'undefined' && S.col && (S.col.recursos || []).length && S.col.encuestas && typeof demoGenerar === 'function' && S.loaded && S.loaded.cfg } catch (_) { return false } };
    const iniciar = () => {
      if (!listo()) return setTimeout(iniciar, 300);
      if ([...docs.keys()].some(k => k.startsWith('reservas/'))) return;
      const cat = { recursos: S.col.recursos.map(r => ({ ...r })), categorias: S.col.categorias, encuestas: S.col.encuestas, motivos: cfg().motivos || [], correoCRAI: xcfg().correoCRAI };
      for (const d of demoGenerar(cat, hoy(), nowMin())) { const x = { ...d.data }; delete x.id; docs.set(d.path, x) }
      avisar();
    };
    setTimeout(iniciar, 300);
  }
})();
