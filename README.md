# Plataforma de propuestas · Examen Transversal DSY1102

Aplicación web para que los equipos envíen la definición de su proyecto y el docente la revise.

- **Equipos:** revisan qué se evaluará (página `/rubrica`) y completan un formulario con los integrantes, el caso de negocio, el modelo de clases y la interfaz gráfica, y aceptan que la propuesta es el diseño básico y no determina el resultado final. Mientras escriben, ven su **diagrama de clases** completándose en vivo. Al enviar reciben un **código** y un enlace para consultar el estado, leer las observaciones y corregir la propuesta. No necesitan cuenta.
- **Docente:** entra a `/admin` con una contraseña, ve los equipos y proyectos con contadores por estado, filtra por sección o estado, abre cada propuesta y la **aprueba**, **rechaza** o deja **con observaciones**. Cada decisión queda en un historial y el equipo la ve con su código. Puede descargar todo en CSV para Excel.
- **Correos:** si se configura un proveedor, el equipo recibe un correo al enviar o corregir su propuesta y cada vez que el docente la revisa. Al aprobarla, el correo es un **ticket de aprobación** con el código de revisión.

Tecnología: Node.js 20.6+, Express, EJS y **MariaDB** (también funciona con MySQL 8).

---

## Publicar en Railway (paso a paso)

1. **Sube esta carpeta a GitHub.** Crea un repositorio (puede ser privado) y sube todo el contenido de `propuestas-eft`. No subas `node_modules` (ya está en `.gitignore`).
2. **Crea el proyecto.** En [railway.com](https://railway.com) entra con tu cuenta de GitHub → **New Project** → **Deploy from GitHub repo** → elige el repositorio. Railway detecta que es una aplicación Node y la construye sola.
3. **Agrega la base de datos.** Dentro del proyecto: **+ New** → **Database** → **MySQL** (servicio nativo de Railway, compatible con esta aplicación). Si prefieres MariaDB, en **+ New** → **Template** busca *MariaDB*. La aplicación funciona igual con ambos.
4. **Configura las variables.** Abre el servicio de la aplicación → pestaña **Variables** y agrega:

   | Variable | Valor |
   |---|---|
   | `DATABASE_URL` | Referencia a la URL de conexión de la base creada: `${{MySQL.MYSQL_URL}}` para MySQL. Con la plantilla de MariaDB, elige la variable de URL que ofrezca ese servicio (comienza con `mysql://` o `mariadb://`; si comienza con `mariadb://`, cámbiala por `mysql://`). |
   | `ADMIN_PASSWORD` | La contraseña con la que entrarás al panel |
   | `SESSION_SECRET` | Un texto largo y aleatorio (por ejemplo, 40 caracteres cualquiera) |
   | `SECCIONES` | Secciones separadas por coma. Si no se define, se usa `001D,007D` |
   | `NODE_ENV` | `production` |
   | `FECHA_LIMITE` | *(opcional)* Después de esta fecha no se aceptan propuestas nuevas. Ej: `2026-12-20T23:59` (hora de Chile) |
   | `TITULO` | *(opcional)* Título que aparece en la parte superior |
   | `DATABASE_SSL` | `true` si usas el MySQL de Railway (MySQL 8 exige conexión cifrada para iniciar sesión) |
   | Variables de correo | *(opcional)* Ver la sección **Correos a los equipos** |

   Si el servicio de base de datos tiene otro nombre, usa ese nombre en la referencia. Railway sugiere las variables disponibles al escribir `${{`.
5. **Publica la URL.** En el servicio de la aplicación → **Settings** → **Networking** → **Generate Domain**. Railway entrega una dirección del tipo `https://algo.up.railway.app`.
6. **Prueba.** Abre la dirección: verás la portada para los equipos. El panel docente está en `https://.../admin`.

Las tablas se crean solas la primera vez que arranca la aplicación.

> Railway cobra según el uso de cada servicio. Revisa el plan de tu cuenta antes de publicar y, al terminar el semestre, puedes descargar el CSV y eliminar el proyecto.

---

## Qué compartir con los estudiantes

Solo la dirección pública (sin `/admin`). Recomienda que **un integrante** envíe la propuesta por el equipo y que **guarden el código** que aparece al final. Si lo pierden, puedes verlo en el panel junto al nombre del proyecto.

## Flujo de estados

```
Equipo envía ──► En revisión ──► Aprobada            (el equipo ya no puede editar)
                     │
                     ├──► Con observaciones ──► el equipo corrige ──► En revisión (versión 2, 3...)
                     └──► Rechazada        ──► el equipo corrige ──► En revisión
```

Para dejar observaciones o rechazar, el comentario es obligatorio. Si el panel detecta que un correo aparece en más de una propuesta, lo avisa en el detalle.

## Correos a los equipos

Cuando la propuesta cambia de estado se escribe a los correos de ambos integrantes:

| Momento | Correo |
|---|---|
| El equipo envía la propuesta | «Recibimos su propuesta», con el código de revisión |
| El equipo corrige y reenvía | «Recibimos la propuesta corregida» |
| El docente la aprueba | **Ticket de aprobación** con el código de revisión, versión aprobada y fecha |
| El docente deja observaciones | «Su propuesta tiene observaciones», con el comentario |
| El docente la rechaza | «Su propuesta no fue aprobada», con el comentario |

Railway no permite SMTP en los planes Free, Trial y Hobby, por eso los correos salen por HTTPS. Hay tres opciones; la recomendada es **Google Apps Script**, que envía desde tu propia cuenta institucional de Google.

### Correos con Google Apps Script (recomendado)

El script `apps-script/Codigo.gs` se publica en tu cuenta de Google como aplicación web. La plataforma le entrega cada correo junto con una clave secreta y el script lo envía desde tu cuenta. Solo acepta destinatarios `@duocuc.cl`. Límite de Google: 1.500 destinatarios al día en cuentas de Google Workspace (cada correo cuenta a los dos integrantes).

1. Entra a [script.google.com](https://script.google.com) con tu cuenta institucional → **Nuevo proyecto**. Ponle un nombre, por ejemplo *Correo propuestas EFT*.
2. Borra el contenido de `Código.gs` y pega el contenido de `apps-script/Codigo.gs`. Guarda.
3. **Configuración del proyecto** (ícono de engranaje) → **Propiedades del script** → **Agregar propiedad**: nombre `TOKEN`, valor: la clave secreta (la misma de `CORREO_APPS_SCRIPT_TOKEN`). Guarda.
4. Vuelve al editor, elige la función `probar` y presiona **Ejecutar**. Google pedirá autorizar el envío de correos: acepta con tu cuenta. Te llegará un correo de prueba.
5. **Implementar** → **Nueva implementación** → tipo **Aplicación web**. *Ejecutar como:* **Yo**. *Quién tiene acceso:* **Cualquier usuario**. **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).
6. En Railway, variables del servicio:

   | Variable | Valor |
   |---|---|
   | `CORREO_APPS_SCRIPT_URL` | La URL de la aplicación web |
   | `CORREO_APPS_SCRIPT_TOKEN` | La misma clave secreta del paso 3 |
   | `CORREO_REMITENTE` | *(opcional)* Nombre visible, por ejemplo `Propuestas EFT` |
   | `CORREO_RESPONDER_A` | *(opcional)* Correo al que llegarán las respuestas de los alumnos |

Si cambias el código del script, publica una nueva versión en **Implementar → Gestionar implementaciones → Editar → Nueva versión**: así la URL no cambia. Si tu organización no permite el acceso **Cualquier usuario**, el panel mostrará un error de respuesta no válida; en ese caso hay que usar Resend o Brevo.

### Correos con Resend o Brevo

Variables en Railway:

| Variable | Valor |
|---|---|
| `RESEND_API_KEY` *o* `BREVO_API_KEY` | La clave de la API del proveedor elegido |
| `CORREO_REMITENTE` | Remitente, por ejemplo `Propuestas EFT <propuestas@tudominio.cl>`. Debe estar verificado en el proveedor |
| `CORREO_RESPONDER_A` | *(opcional)* Tu correo, para que las respuestas de los alumnos te lleguen a ti |
| `CORREO_EVENTOS` | *(opcional, cualquier opción)* Qué avisos enviar. Por defecto: `envio,reenvio,aprobada,observada,rechazada` |
| `URL_PUBLICA` | *(opcional, cualquier opción)* Dirección para los enlaces del correo. En Railway se detecta sola |

- **Resend** exige verificar un dominio propio para escribir a cualquier destinatario; sin dominio solo envía a tu propio correo.
- **Brevo** permite verificar solo una dirección de remitente (sin dominio). Con remitentes de correo gratuito o institucional, algunos mensajes pueden llegar a spam: un dominio verificado mejora la entrega.

Un fallo del correo nunca impide guardar la propuesta ni la revisión. En el detalle de cada propuesta, la tarjeta **Correos al equipo** muestra cada envío (enviado, no enviado o error con su motivo) y permite **reenviar** el correo del estado actual.

Para ver los correos en tu computador sin enviarlos, agrega `CORREO_PROVEEDOR=archivo` a tu `.env`: se guardan como HTML en la carpeta `correos-de-prueba`.

## Cambiar las preguntas

Todas las preguntas están en `src/formulario.js`. Cada campo tiene su texto (`label`), ayuda, largo máximo y si es obligatorio. Al modificar ese archivo y subir el cambio a GitHub, Railway vuelve a publicar la aplicación. Las respuestas ya enviadas se conservan.

## Probar en tu computador

Requiere Node.js 20.6 o superior y MariaDB (o MySQL) en ejecución, por ejemplo el de XAMPP o el del laboratorio.

1. Crea la base de datos (una sola vez), desde HeidiSQL, phpMyAdmin, Workbench o la consola:
   ```
   CREATE DATABASE propuestas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. En la carpeta del proyecto: `npm install`
3. Copia la configuración de ejemplo: `copy .env.example .env` y en `.env` reemplaza `usuario:clave` por tu usuario y contraseña de MariaDB. Si el usuario `root` no tiene contraseña, escribe `mysql://root@localhost:3306/propuestas`. No agregues `NODE_ENV=production`: en local impediría iniciar sesión en el panel.
4. Inicia la aplicación: `npm run local`

Abre `http://localhost:3000` (formulario de equipos) y `http://localhost:3000/admin` (panel, con la clave de `ADMIN_PASSWORD`). Para detenerla: Ctrl + C. Las tablas `propuesta`, `evento`, `notificacion` y `sesion` se crean solas al iniciar.

## Estructura

```
src/server.js        rutas de equipos y del panel docente
src/formulario.js    preguntas del formulario y sus validaciones
public/diagrama.js   diagrama de clases que se dibuja con las respuestas
src/db.js            pool de conexiones MariaDB y creación de tablas (propuesta, evento, notificacion)
src/correo.js        envío de correos (Apps Script, Resend, Brevo o archivo) y registro de cada envío
apps-script/Codigo.gs  script de Google que envía los correos desde la cuenta del docente
src/plantillas-correo.js  HTML de los correos (ticket de aprobación incluido)
src/config.js        lectura de variables de entorno
src/views/           páginas (EJS)
public/estilos.css   estilos
```

## Seguridad y datos

- El panel docente se protege con `ADMIN_PASSWORD`; tras 5 intentos fallidos se bloquea por 10 minutos.
- El código de cada propuesta funciona como su llave: quien lo tenga puede verla y corregirla mientras no esté aprobada.
- Se guardan nombre y correo institucional (solo se aceptan correos @duocuc.cl) de los integrantes. Elimina el proyecto de Railway cuando ya no lo necesites.

## Evaluación del Examen Transversal

Menú del docente → **Evaluación**. Solo aparecen las propuestas aprobadas. Cada proyecto tiene tres pestañas:

1. **Encargo grupal (40%)**: se importa el pre-informe (`preinforme-CODIGO.json`) y se confirma o ajusta el nivel de cada uno de los 18 indicadores de la pauta (100, 80, 60, 30, 0% u otro porcentaje con comentario). Los indicadores marcados «Requiere tu criterio» quedan sin nivel hasta que el docente lo elige. Si la aplicación no compila o no se conecta a la base de datos, se marca «No cumple la condición» y la nota es 1,0. El pre-informe se puede volver a cargar en cualquier momento («Volver a cargar el pre-informe»): conservando la evaluación ya hecha, o reevaluando el encargo desde cero con los niveles del nuevo archivo (la defensa no cambia).
2. **Defensa individual (60%)**: por estudiante, el aspecto sorteado (EA1, EA2 o EA3) se evalúa en su exposición y los otros dos con una pregunta, elegida entre las propuestas del pre-informe o escrita por el docente. También se evalúan la exposición (IE 0.1.1) y la participación en Git (IE 3.6.2). Un selector en la parte superior muestra un estudiante a la vez, con su estado; «Guardar y seguir» registra la defensa y abre al siguiente.

**Integrante que se separó del grupo.** Al final de la pestaña Encargo, «¿Un integrante se separó del grupo y entregó su propio proyecto?» le crea un encargo individual: su propio pre-informe (con el campo `"integrante": "<correo>"`), sus niveles y su retroalimentación. Su nota y su correo usan ese encargo; el encargo del grupo y la evaluación de los demás no cambian. En la defensa, sus preguntas salen de su pre-informe. «Volver al encargo del grupo» deshace la separación. La plataforma rechaza importar un pre-informe individual en el encargo del grupo.
3. **Nota y correo**: nota de 1,0 a 7,0 con 60% de exigencia, vista previa y envío de un correo individual con el desglose por indicador, la descripción del nivel en la pauta y los comentarios. En la lista se pueden descargar todas las notas en CSV.

La pauta está en `src/pauta-eft.js` (generada desde el PDF oficial) y los cálculos en `src/evaluacion.js`.

### Formato del pre-informe

```json
{
  "formato": "preinforme-eft", "version": 1, "codigo": "ABCD-1234", "proyecto": "Nombre", "fecha": "2026-12-18",
  "repositorio": "https://github.com/...",
  "condicion": { "compila": true, "conecta_bd": true, "detalle": "Cómo se probó" },
  "resumen": "Texto breve", "fortalezas": ["..."], "mejoras": ["..."],
  "alcance": { "realizado": ["Pruebas hechas"], "no_realizado": ["Lo que no se probó"] },
  "indicadores": [ { "codigo": "1.1.1", "nivel": 80, "evidencia": "...", "requiere_docente": false, "motivo": "",
                     "confianza": "alta | media | baja", "verificacion": "Cómo se verificó el nivel sugerido" } ],
  "git": { "commits": 14, "ramas": ["main", "dev"], "fusiones": 1, "detalle": "...",
           "autores": [ { "nombre": "...", "correo": "...", "commits": 9, "primer": "2026-12-01", "ultimo": "2026-12-15" } ] },
  "preguntas": [ { "indicador": "1.4.1", "pregunta": "...", "respuesta_esperada": "..." } ]
}
```

La **confianza** indica qué tan segura es cada sugerencia: *alta* = verificada ejecutando el proyecto o con una medición objetiva (compilación, prueba CRUD, historial de Git, revisión automática); *media* = basada en la lectura del código sin probarla en la interfaz, o en un límite entre dos niveles de la pauta; *baja* = faltó información y el nivel es provisional. La pestaña Encargo lista los indicadores de confianza media o baja en «Revisa con más atención».
