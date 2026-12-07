# CRAI Reserva · prototipo para pruebas en vivo

Prototipo de la plataforma de reserva de espacios del CRAI-Biblioteca de la Universidad
Autónoma de Occidente. Este repositorio existe **solo para poder abrir el prototipo desde
una URL y probarlo**. No es la plataforma institucional.

## Qué es y qué no es

**Es** un sitio estático: HTML, CSS y JavaScript sin framework ni compilación. Todo
ocurre en tu navegador.

**No es** un sistema en producción. En concreto:

- **No hay autenticación.** Nadie inicia sesión. El selector de rol es parte del
  prototipo, no un control de acceso.
- **No hay base de datos compartida.** Cada visitante guarda sus datos en su propio
  navegador (`localStorage`). Si reservas algo, nadie más lo ve, y **no se puede probar
  qué pasa cuando dos personas reservan a la vez**.
- **No se envía ningún correo.** Las notificaciones se encolan y se muestran; no salen.
- **Las reglas se validan solo en el cliente**, así que no protegen nada. La validación
  en el servidor está especificada pero no implementada.
- **No hay ninguna integración conectada**: ni SSO, ni SMTP, ni base institucional.
- **La tecnología de producción no está decidida.** Que esto se aloje aquí no la decide.

## Cómo probarlo

| | |
|---|---|
| `index.html` | **Demo**: datos ficticios generados al abrir, para ver la plataforma en uso |
| `plataforma.html` | **Catálogo real**, sin reservas de ejemplo |

Los dos usan almacenamiento separado y no mezclan datos. Para empezar de cero, usa
«Reiniciar datos» en la barra superior o borra los datos del sitio en tu navegador.

Para servirlo en tu máquina:

```bash
cd app && python -m http.server 8765 --bind 127.0.0.1
```

y abre `http://127.0.0.1:8765/`.

## Datos

Todos los datos que verás son **ficticios**, generados por el propio prototipo y
rotulados como tales. No hay información personal real: ni nombres, ni correos, ni
documentos de personas.

Antes de cada publicación, `app/verificar-publicacion.sh` comprueba que siga siendo así y
**bloquea el despliegue** si encuentra archivos sin declarar, correos no autorizados,
datos de personas en la semilla, credenciales o rutas absolutas.

No introduzcas datos personales reales al probarlo: Ley 1581 de 2012.

## Qué se publica

El flujo de `.github/workflows/pages.yml` publica **únicamente la carpeta `app/`**.

La documentación de ingeniería, las especificaciones y los originales del CRAI viven en
otro repositorio y **no se exponen aquí**.

## Identidad

El logotipo, las ilustraciones, las fotografías y la tipografía son los originales de la
UAO y del CRAI. No se han redibujado ni recoloreado. Su uso está limitado a este
prototipo.
