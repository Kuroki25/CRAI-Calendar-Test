#!/usr/bin/env bash
# Comprueba que la carpeta app/ se puede publicar en una URL pública.
#
# Se ejecuta en el flujo de GitHub Pages ANTES de publicar y también sirve en local:
#   bash app/verificar-publicacion.sh
#
# Existe porque GitHub Pages es público y el proyecto tiene dos hallazgos abiertos de
# datos personales: SEC-06 (datos reales en la base de la versión publicada) y SEC-09
# (un nombre propio escrito a mano en dos archivos de references/). Ninguno de los dos
# está en app/, y este guardarraíl impide que entren sin que alguien lo decida.
#
# El control es ESTRUCTURAL y no contiene nombres de personas: compara la lista de
# archivos publicados contra un manifiesto y revisa patrones. Agregar un archivo a app/
# obliga a actualizar el manifiesto, de modo que nadie publica algo sin verlo.

set -euo pipefail
cd "$(dirname "$0")/.."

APP=app
MANIFIESTO=app/MANIFIESTO.txt
fallos=0

err() { printf '  FALLA  %s\n' "$1"; fallos=$((fallos + 1)); }
ok()  { printf '  ok     %s\n' "$1"; }

echo "Verificando lo que se publicaría desde $APP/"
echo

# ---------- 1. manifiesto: nada se publica sin estar declarado ----------
if [ ! -f "$MANIFIESTO" ]; then
  err "no existe $MANIFIESTO"
else
  actual=$(mktemp); declarado=$(mktemp)
  (cd "$APP" && find . -type f ! -name '.nojekyll' | sed 's|^\./||' | LC_ALL=C sort) > "$actual"
  grep -vE '^\s*(#|$)' "$MANIFIESTO" | LC_ALL=C sort > "$declarado"
  if diff -q "$declarado" "$actual" >/dev/null; then
    ok "$(wc -l < "$actual" | tr -d ' ') archivos, todos declarados en el manifiesto"
  else
    err "la carpeta no coincide con el manifiesto:"
    diff "$declarado" "$actual" | sed 's/^/           /' || true
    echo "           Revisa cada archivo nuevo y actualiza $MANIFIESTO."
  fi
  rm -f "$actual" "$declarado"
fi

# ---------- 2. correos: solo el buzón institucional y el dominio de demostración ----------
correos=$(grep -rhoE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' "$APP" 2>/dev/null \
  | LC_ALL=C sort -u \
  | grep -vE '@demo\.uao\.edu\.co$' \
  | grep -vxF 'crai@uao.edu.co' || true)
if [ -n "$correos" ]; then
  err "correos no autorizados:"
  printf '           %s\n' $correos
else
  ok "correos: solo crai@uao.edu.co y el dominio demo.uao.edu.co"
fi

# ---------- 3. datos de personas en la semilla ----------
# El catálogo semilla solo debe traer catálogo. Si aparecen colecciones de personas
# o de actividad, son datos que no deben publicarse.
personales=$(grep -rhoE "'(usuarios|perfiles|reservas|ocupacion|casos|respuestas|roles)/[a-z0-9-]+'" \
  "$APP/js/datos-catalogo.js" 2>/dev/null | LC_ALL=C sort -u || true)
if [ -n "$personales" ]; then
  err "la semilla trae colecciones de personas o de actividad:"
  printf '           %s\n' $personales
else
  ok "la semilla no trae usuarios, reservas, casos ni respuestas"
fi

# ---------- 4. credenciales ----------
# El patrón exige contexto de asignación: «Secretaría General» es una dependencia
# real de la UAO y haría fallar un patrón que buscara «secret» a secas.
secretos=$(grep -rniE \
  "((api|access|secret|private)[_-]?(key|token)|client[_-]?secret|password|passwd|contrase(n|ñ)a)[\"']?\s*[:=]|authorization:\s*\S|bearer\s+[A-Za-z0-9._-]{12,}|BEGIN [A-Z ]*PRIVATE KEY|(postgres|postgresql|mysql|mongodb(\+srv)?)://[^ \"']" \
  "$APP" --exclude=verificar-publicacion.sh --exclude=MANIFIESTO.txt 2>/dev/null || true)
if [ -n "$secretos" ]; then
  err "posibles credenciales o cadenas de conexión:"
  printf '           %s\n' "$secretos" | cut -c1-140
else
  ok "sin credenciales ni cadenas de conexión"
fi

# ---------- 5. identidad: el logotipo y las ilustraciones originales están presentes ----------
faltan=""
for f in img/logo.png css/estilos.css css/unificado.css index.html plataforma.html; do
  [ -f "$APP/$f" ] || faltan="$faltan $f"
done
if [ -n "$faltan" ]; then
  err "faltan archivos necesarios:$faltan"
else
  ok "logotipo, hojas de estilo y puntos de entrada presentes"
fi

# ---------- 6. rutas que romperían bajo https://usuario.github.io/<repo>/ ----------
# Dos formas de romperse, y la segunda se nos escapó una vez (TD-017):
#   a) absolutas: "/img/x.png" se va a la raíz del dominio, no a la del repositorio.
#      Se exceptúa /_blob/, que js/pages-adaptacion.js resuelve en el cliente.
#   b) con "..": "../recursos/x.png" SALE de la carpeta publicada. Como solo se
#      publica app/, lo que haya fuera no existe en el sitio. Así quedó roto el
#      logotipo del panel «Configuración» en la primera publicación.
# Los archivos del prototipo original no se pueden editar, así que una ruta con ".."
# puede quedarse ahí y neutralizarse en tiempo de ejecución desde js/correcciones.js.
# Esto no se da por bueno a ciegas: se exige que exista el repunte que la anula.
absolutas=$(grep -rnoE '(src|href)="/[^"/][^"]*"' "$APP" --include=*.html --include=*.js --include=*.css 2>/dev/null \
  | grep -v '/_blob/' || true)
escapan=$(grep -rnoE '["'"'"'(]\.\./[^"'"'"')]*' "$APP" --include=*.html --include=*.js --include=*.css \
  --exclude=correcciones.js 2>/dev/null || true)

sin_neutralizar=""
if [ -n "$escapan" ]; then
  while IFS= read -r linea; do
    [ -z "$linea" ] && continue
    clave=$(printf '%s' "$linea" | grep -oE '[^/]+\.(png|jpg|jpeg|svg|gif|webp|css|js)' | tail -1)
    # ¿lo neutraliza correcciones.js reasignando CRAI_ASSETS a una ruta interna?
    if [ -n "$clave" ] && grep -q 'CRAI_ASSETS' "$APP/js/correcciones.js" 2>/dev/null \
       && grep -qE '= *"(img|css|js)/' "$APP/js/correcciones.js" 2>/dev/null; then
      continue
    fi
    sin_neutralizar="$sin_neutralizar$linea
"
  done <<EOF
$escapan
EOF
fi

if [ -n "$absolutas" ] || [ -n "$sin_neutralizar" ]; then
  [ -n "$absolutas" ] && { err "rutas absolutas que fallarían en un subdirectorio:"; printf '           %s\n' "$absolutas" | cut -c1-140; }
  [ -n "$sin_neutralizar" ] && { err "rutas con .. que salen de app/ y nadie neutraliza:"; printf '           %s\n' "$sin_neutralizar" | cut -c1-140; }
else
  if [ -n "$escapan" ]; then
    ok "sin rutas absolutas; las que llevan .. las repunta js/correcciones.js (TD-017)"
  else
    ok "ninguna ruta es absoluta ni sale de app/ (salvo /_blob/, que se resuelve en el cliente)"
  fi
fi

echo
if [ "$fallos" -gt 0 ]; then
  echo "NO SE PUBLICA: $fallos comprobación(es) fallaron."
  exit 1
fi
echo "Se puede publicar: las 6 comprobaciones pasaron."
