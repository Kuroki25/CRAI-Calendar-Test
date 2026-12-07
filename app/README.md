# Prototipo desplegable

Copia de trabajo del prototipo de CRAI Reserva, preparada para servirse como sitio
estático y publicarse en GitHub Pages. Es **el mismo prototipo**, no una aplicación
nueva: los 31 archivos de interfaz son copia bit a bit de
[`../references/original-prototype/prototipo-unificado/`](../references/original-prototype/prototipo-unificado),
que es de solo lectura.

Lo único propio de esta carpeta es `js/pages-adaptacion.js`, `plataforma.html`,
`verificar-publicacion.sh`, `MANIFIESTO.txt` y este archivo.

## Qué se publica

| Archivo | Modo | Datos | Almacenamiento |
|---|---|---|---|
| `index.html` | demo | Reservas, casos y respuestas **ficticias**, generadas al abrir | `crai-prototipo-unificado-*` |
| `plataforma.html` | plataforma | Solo el catálogo real; sin reservas de ejemplo | `crai-pages-plataforma-*` |

Los dos modos usan claves de `localStorage` distintas y **no se mezclan** (BR-045).
Cada navegador tiene sus propios datos: nada se comparte entre personas.

## Verlo en local

```bash
cd app
python -m http.server 8765 --bind 127.0.0.1
```

Luego abre <http://127.0.0.1:8765/>. También funciona por `file://`, abriendo
`index.html`, pero conviene servirlo por HTTP: es como se comportará publicado.

## Publicarlo en GitHub Pages

1. Crea el repositorio en GitHub y agrégalo como remoto.
2. En **Settings → Pages → Build and deployment**, elige **Source: GitHub Actions**.
3. Empuja la rama `main`. El flujo [`../.github/workflows/pages.yml`](../.github/workflows/pages.yml)
   publica **solo esta carpeta**: `docs/`, `specs/` y `references/` no quedan expuestos.
4. La URL aparece en el resumen de la ejecución y en Settings → Pages. Tendrá la forma
   `https://<usuario>.github.io/<repositorio>/`.

Antes de publicar, el flujo ejecuta `verificar-publicacion.sh`. Si falla, **no publica**.

### Antes de hacerlo público

GitHub Pages es público: cualquiera con la URL ve el sitio. Dos hallazgos abiertos
pesan sobre esa decisión y conviene leerlos primero:

- **SEC-06 y Q-019:** hay datos personales reales en la base de la versión publicada
  en el entorno de artefactos. **No están en esta carpeta** y no se publican aquí.
- **SEC-09:** un nombre propio real está escrito a mano en dos archivos de
  `references/`. **Tampoco están en esta carpeta.**

`verificar-publicacion.sh` comprueba las dos cosas en cada publicación.

## Comprobar que se puede publicar

```bash
bash app/verificar-publicacion.sh
```

Seis comprobaciones: manifiesto de archivos, correos autorizados, ausencia de datos de
personas en la semilla, ausencia de credenciales, presencia de los archivos de identidad
y ausencia de rutas absolutas que romperían bajo un subdirectorio.

Si agregas un archivo a `app/`, decláralo en `MANIFIESTO.txt`. Es deliberado: obliga a
mirar lo que se va a publicar.

## Límites, para no afirmar de más

Esto es un prototipo, no la plataforma institucional:

- **No hay autenticación institucional.** El rol se elige con la barra «PROTOTIPO».
- **No hay servidor ni base compartida.** Todo vive en el `localStorage` del navegador:
  dos personas con la misma URL **no** ven las mismas reservas, y no se puede probar el
  cruce de dos usuarios sobre la misma franja (`001/TC-020`).
- **No se envía ningún correo.** Quedan en cola (ADR-008).
- **Ninguna regla se valida en el servidor** (SEC-01, SEC-02, TD-006). Es adecuado para
  evaluar la experiencia, no para operar.
- Los avisos y temporizadores dependen de la página abierta (R-03).
- El stack de producción **sigue sin decidirse** (ADR-006). Publicar aquí no lo decide:
  ver ADR-013.

## Dependencias externas

Las cuatro bibliotecas y la tipografía se cargan de CDN con versión exacta, como en el
prototipo original (ADR-007): qrcodejs 1.0.0, SheetJS 0.18.5, jsPDF 2.5.1, AutoTable
3.8.2 y Hanken Grotesk desde Google Fonts.

Se verificó que **la aplicación carga y funciona con esas cinco peticiones bloqueadas**:
se pierden el QR, la exportación a Excel y el PDF, y la tipografía cae al respaldo
`system-ui`. No tienen SRI (**SEC-05**); empaquetarlas en local es **Q-049**.
