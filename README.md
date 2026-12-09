# Plataforma de propuestas · Examen Transversal DSY1102

Aplicación web para que los equipos envíen la definición de su proyecto y el docente la revise.

- **Equipos:** revisan qué se evaluará (página `/rubrica`) y completan un formulario con los integrantes, el caso de negocio, el modelo de clases y la interfaz gráfica, y aceptan que la propuesta es el diseño básico y no determina el resultado final. Mientras escriben, ven su **diagrama de clases** completándose en vivo. Al enviar reciben un **código** y un enlace para consultar el estado, leer las observaciones y corregir la propuesta. No necesitan cuenta.
- **Docente:** entra a `/admin` con una contraseña, ve los equipos y proyectos con contadores por estado, filtra por sección o estado, abre cada propuesta y la **aprueba**, **rechaza** o deja **con observaciones**. Cada decisión queda en un historial y el equipo la ve con su código. Puede descargar todo en CSV para Excel.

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

Abre `http://localhost:3000` (formulario de equipos) y `http://localhost:3000/admin` (panel, con la clave de `ADMIN_PASSWORD`). Para detenerla: Ctrl + C. Las tablas `propuesta`, `evento` y `sesion` se crean solas al iniciar.

## Estructura

```
src/server.js        rutas de equipos y del panel docente
src/formulario.js    preguntas del formulario y sus validaciones
public/diagrama.js   diagrama de clases que se dibuja con las respuestas
src/db.js            pool de conexiones MariaDB y creación de tablas (propuesta, evento)
src/config.js        lectura de variables de entorno
src/views/           páginas (EJS)
public/estilos.css   estilos
```

## Seguridad y datos

- El panel docente se protege con `ADMIN_PASSWORD`; tras 5 intentos fallidos se bloquea por 10 minutos.
- El código de cada propuesta funciona como su llave: quien lo tenga puede verla y corregirla mientras no esté aprobada.
- Se guardan nombre y correo institucional (solo se aceptan correos @duocuc.cl) de los integrantes. Elimina el proyecto de Railway cuando ya no lo necesites.
