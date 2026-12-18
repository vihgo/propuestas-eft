const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

const config = require('./config');
const { pool, inicializar, conDatos } = require('./db');
const form = require('./formulario');
const correo = require('./correo');
const guia = require('./guia');
const cambios = require('./cambios');

if (!config.databaseUrl) {
  console.error('Falta la variable DATABASE_URL (mysql://usuario:clave@host:puerto/base).');
  process.exit(1);
}
if (!config.adminPassword || !config.sessionSecret) {
  console.error('Faltan las variables ADMIN_PASSWORD y/o SESSION_SECRET.');
  process.exit(1);
}

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);   // Railway entrega las peticiones a través de un proxy HTTPS

// El pre-informe puede traer capturas de la interfaz: solo esa ruta acepta formularios grandes.
app.use('/admin/evaluacion', express.urlencoded({ extended: true, limit: '12mb', parameterLimit: 5000 }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: '1h' }));
app.locals.version = Date.now().toString(36);   // cambia en cada despliegue: evita estilos y scripts en caché
app.use((req, res, next) => {
  res.locals.rutaActual = req.path;
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('Referrer-Policy', 'same-origin');
  next();
});
app.use(session({
  store: new MySQLStore({ createDatabaseTable: true, schema: { tableName: 'sesion' } }, pool),
  name: 'eft.sid',
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: config.produccion, maxAge: 8 * 60 * 60 * 1000 },
}));

// ------------------------------------------------------------------ utilidades
const ESTADOS = {
  pendiente: { texto: 'En revisión', clase: 'pendiente' },
  aprobada: { texto: 'Aprobada', clase: 'aprobada' },
  observada: { texto: 'Con observaciones', clase: 'observada' },
  rechazada: { texto: 'Rechazada', clase: 'rechazada' },
};
const EVENTOS = {
  envio: 'Propuesta enviada por el equipo',
  reenvio: 'Propuesta corregida y reenviada por el equipo',
  aprobada: 'Aprobada por el docente',
  observada: 'Observaciones del docente',
  rechazada: 'Rechazada por el docente',
};

app.locals.config = config;
app.locals.ESTADOS = ESTADOS;
app.locals.EVENTOS = EVENTOS;
app.locals.form = form;
app.locals.correoActivo = () => correo.estadoConfiguracion().activo;
app.locals.fecha = d => new Date(d).toLocaleString('es-CL', { timeZone: 'America/Santiago', dateStyle: 'medium', timeStyle: 'short' });

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function nuevoCodigo() {
  const bytes = crypto.randomBytes(8);
  let c = '';
  for (let i = 0; i < 8; i++) c += ALFABETO[bytes[i] % ALFABETO.length];
  return c.slice(0, 4) + '-' + c.slice(4);
}

const plazoCerrado = () => config.fechaLimite && new Date() > config.fechaLimite;
const puedeEditar = p => p.estado !== 'aprobada' && (!plazoCerrado() || ['observada', 'rechazada'].includes(p.estado));

function resumenEquipo(datos) {
  return {
    integrantes: datos.integrantes.map(i => i.nombre).join(' · '),
    correos: datos.integrantes.map(i => i.correo).join(','),
  };
}

const enrutar = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const urlBase = req => `${req.protocol}://${req.get('host')}`;

const TEXTO_CORREO = {
  enviado: r => ({ tipo: 'exito', texto: `Se envió un correo al equipo (${r.para.join(', ')}).` }),
  omitido: r => ({ tipo: 'info', texto: `No se envió correo al equipo: ${r.detalle}` }),
  error: r => ({ tipo: 'error', texto: `No se pudo enviar el correo al equipo. ${r.detalle}` }),
};
const avisoCorreo = r => (r ? TEXTO_CORREO[r.resultado](r) : null);

async function buscarPorCodigo(codigo) {
  const [rows] = await pool.execute('SELECT * FROM propuesta WHERE codigo = ?', [String(codigo || '').toUpperCase().trim()]);
  return conDatos(rows[0]);
}

async function buscarPorId(id) {
  const [rows] = await pool.execute('SELECT * FROM propuesta WHERE id = ?', [id]);
  return conDatos(rows[0]);
}

/**
 * Si el equipo respondió a tu última observación o rechazo, devuelve ese comentario y los cambios
 * entre la versión que revisaste y la versión actual. Si no hay nada pendiente de revisar, devuelve null.
 */
async function respuestaAObservacion(p) {
  const [revisiones] = await pool.execute(
    `SELECT tipo, comentario, version, fecha FROM evento
     WHERE propuesta_id = ? AND tipo IN ('aprobada', 'observada', 'rechazada')
     ORDER BY fecha DESC, id DESC LIMIT 1`, [p.id]);
  const r = revisiones[0];
  if (!r || r.tipo === 'aprobada' || p.version <= r.version) return null;
  const [copias] = await pool.execute(
    `SELECT datos FROM evento WHERE propuesta_id = ? AND tipo IN ('envio', 'reenvio') AND version = ?
     ORDER BY id DESC LIMIT 1`, [p.id, r.version]);
  if (!copias[0] || !copias[0].datos) return null;
  const antes = typeof copias[0].datos === 'string' ? JSON.parse(copias[0].datos) : copias[0].datos;
  const [envio] = await pool.execute(
    `SELECT fecha FROM evento WHERE propuesta_id = ? AND tipo = 'reenvio' AND version = ? ORDER BY id DESC LIMIT 1`, [p.id, p.version]);
  return {
    decision: r.tipo, comentario: r.comentario, versionRevisada: r.version, fechaRevision: r.fecha,
    versionActual: p.version, fechaRespuesta: envio[0] ? envio[0].fecha : p.actualizado,
    ...cambios.compararVersiones(antes, p.datos),
  };
}

async function eventosDe(id) {
  const [rows] = await pool.execute('SELECT id, tipo, comentario, version, fecha FROM evento WHERE propuesta_id = ? ORDER BY fecha DESC, id DESC', [id]);
  return rows;
}

// =============================================================== ESTUDIANTES

app.get('/', (req, res) => {
  res.render('inicio', { error: null, plazoCerrado: plazoCerrado() });
});

app.get('/rubrica', (req, res) => res.render('rubrica'));
app.get('/guia', (req, res) => res.render('guia', { guia }));

app.post('/consultar', enrutar(async (req, res) => {
  const p = await buscarPorCodigo(req.body.codigo);
  if (!p) return res.status(404).render('inicio', { error: 'No encontramos una propuesta con ese código.', plazoCerrado: plazoCerrado() });
  res.redirect('/propuesta/' + p.codigo);
}));

app.get('/propuesta/nueva', (req, res) => {
  if (plazoCerrado()) return res.render('cerrado');
  res.render('formulario', { datos: form.vacio(), errores: {}, accion: '/propuesta', propuesta: null });
});

app.post('/propuesta', enrutar(async (req, res) => {
  if (plazoCerrado()) return res.render('cerrado');
  const { datos, errores } = form.validar(req.body);
  if (Object.keys(errores).length) {
    return res.status(422).render('formulario', { datos, errores, accion: '/propuesta', propuesta: null });
  }
  const r = resumenEquipo(datos);
  const json = JSON.stringify(datos);
  let id = null;
  const con = await pool.getConnection();
  try {
    await con.beginTransaction();
    let codigo = null;
    for (let intento = 0; intento < 5 && !id; intento++) {
      codigo = nuevoCodigo();
      try {
        const [ins] = await con.execute(
          `INSERT INTO propuesta (codigo, seccion, nombre_proyecto, integrantes, correos, datos, creado, actualizado)
           VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
          [codigo, datos.seccion, datos.nombre_proyecto, r.integrantes, r.correos, json]);
        id = ins.insertId;
      } catch (e) {
        if (e.code !== 'ER_DUP_ENTRY') throw e;   // código repetido: se genera otro
      }
    }
    await con.execute('INSERT INTO evento (propuesta_id, tipo, version, datos, fecha) VALUES (?, ?, 1, ?, UTC_TIMESTAMP())', [id, 'envio', json]);
    await con.commit();
  } catch (e) {
    await con.rollback();
    throw e;
  } finally {
    con.release();
  }
  const nueva = await buscarPorId(id);
  const envioCorreo = await correo.notificar('envio', { p: nueva, base: urlBase(req) });
  res.redirect('/propuesta/' + nueva.codigo + '?nuevo=1' + (envioCorreo && envioCorreo.resultado === 'enviado' ? '&correo=1' : ''));
}));

app.get('/propuesta/:codigo', enrutar(async (req, res) => {
  const p = await buscarPorCodigo(req.params.codigo);
  if (!p) return res.status(404).render('error', { mensaje: 'No encontramos una propuesta con ese código.' });
  const eventos = await eventosDe(p.id);
  res.render('propuesta', { p, eventos, nuevo: req.query.nuevo === '1', correoEnviado: req.query.correo === '1', editable: puedeEditar(p), enlace: `${config.urlPublica || urlBase(req)}/propuesta/${p.codigo}` });
}));

app.get('/propuesta/:codigo/editar', enrutar(async (req, res) => {
  const p = await buscarPorCodigo(req.params.codigo);
  if (!p) return res.status(404).render('error', { mensaje: 'No encontramos una propuesta con ese código.' });
  if (!puedeEditar(p)) return res.redirect('/propuesta/' + p.codigo);
  const datos = { ...form.vacio(), ...p.datos };
  while (datos.tipos.length < form.MAX_TIPOS) datos.tipos.push({ nombre: '', atributos: '', comportamiento: '' });
  res.render('formulario', { datos, errores: {}, accion: `/propuesta/${p.codigo}`, propuesta: p });
}));

app.post('/propuesta/:codigo', enrutar(async (req, res) => {
  const p = await buscarPorCodigo(req.params.codigo);
  if (!p) return res.status(404).render('error', { mensaje: 'No encontramos una propuesta con ese código.' });
  if (!puedeEditar(p)) return res.redirect('/propuesta/' + p.codigo);
  const { datos, errores } = form.validar(req.body);
  if (Object.keys(errores).length) {
    return res.status(422).render('formulario', { datos, errores, accion: `/propuesta/${p.codigo}`, propuesta: p });
  }
  const r = resumenEquipo(datos);
  const json = JSON.stringify(datos);
  const con = await pool.getConnection();
  try {
    await con.beginTransaction();
    await con.execute(
      `UPDATE propuesta SET seccion = ?, nombre_proyecto = ?, integrantes = ?, correos = ?, datos = ?,
              estado = 'pendiente', version = version + 1, actualizado = UTC_TIMESTAMP()
       WHERE id = ?`,
      [datos.seccion, datos.nombre_proyecto, r.integrantes, r.correos, json, p.id]);
    await con.execute(
      `INSERT INTO evento (propuesta_id, tipo, version, datos, fecha)
       SELECT id, 'reenvio', version, ?, UTC_TIMESTAMP() FROM propuesta WHERE id = ?`, [json, p.id]);
    await con.commit();
  } catch (e) {
    await con.rollback();
    throw e;
  } finally {
    con.release();
  }
  await correo.notificar('reenvio', { p: await buscarPorId(p.id), base: urlBase(req) });
  res.redirect('/propuesta/' + p.codigo);
}));

// ==================================================================== DOCENTE

const intentos = new Map();   // límite simple de intentos de ingreso por IP

function soloDocente(req, res, next) {
  if (req.session && req.session.docente) return next();
  res.redirect('/admin/login');
}
function verificarCsrf(req, res, next) {
  if (req.body && req.body._csrf && req.body._csrf === req.session.csrf) return next();
  res.status(403).render('error', { mensaje: 'La sesión expiró. Vuelve a cargar la página e inténtalo de nuevo.' });
}

app.get('/admin/login', (req, res) => {
  if (req.session.docente) return res.redirect('/admin');
  res.render('admin/login', { error: null });
});

app.post('/admin/login', (req, res) => {
  const ip = req.ip;
  const reg = intentos.get(ip) || { n: 0, hasta: 0 };
  if (reg.hasta > Date.now()) {
    return res.status(429).render('admin/login', { error: 'Demasiados intentos. Espera unos minutos.' });
  }
  const dada = Buffer.from(String(req.body.password || ''));
  const real = Buffer.from(config.adminPassword);
  const ok = dada.length === real.length && crypto.timingSafeEqual(dada, real);
  if (!ok) {
    reg.n += 1;
    if (reg.n >= 5) { reg.n = 0; reg.hasta = Date.now() + 10 * 60 * 1000; }
    intentos.set(ip, reg);
    return res.status(401).render('admin/login', { error: 'Contraseña incorrecta.' });
  }
  intentos.delete(ip);
  req.session.regenerate(err => {
    if (err) return res.status(500).render('error', { mensaje: 'No fue posible iniciar sesión.' });
    req.session.docente = true;
    req.session.csrf = crypto.randomBytes(24).toString('hex');
    res.redirect('/admin');
  });
});

app.post('/admin/logout', soloDocente, verificarCsrf, (req, res) => {
  req.session.destroy(() => res.redirect('/admin/login'));
});

app.get('/admin', soloDocente, enrutar(async (req, res) => {
  const filtros = {
    seccion: config.secciones.includes(req.query.seccion) ? req.query.seccion : '',
    estado: ESTADOS[req.query.estado] ? req.query.estado : '',
    q: String(req.query.q || '').trim().slice(0, 80),
  };
  const cond = [];
  const params = [];
  if (filtros.seccion) { cond.push('seccion = ?'); params.push(filtros.seccion); }
  if (filtros.estado) { cond.push('estado = ?'); params.push(filtros.estado); }
  if (filtros.q) {
    const patron = '%' + filtros.q + '%';
    cond.push('(nombre_proyecto LIKE ? OR integrantes LIKE ? OR correos LIKE ? OR codigo LIKE ?)');
    params.push(patron, patron, patron, patron);
  }
  const where = cond.length ? 'WHERE ' + cond.join(' AND ') : '';
  const [rows] = await pool.execute(
    `SELECT p.id, p.codigo, p.seccion, p.nombre_proyecto, p.integrantes, p.estado, p.version, p.creado, p.actualizado,
            o.version AS version_observada
     FROM propuesta p
     LEFT JOIN (SELECT propuesta_id, MAX(version) AS version FROM evento
                WHERE tipo IN ('observada', 'rechazada') GROUP BY propuesta_id) o ON o.propuesta_id = p.id
     ${where}
     ORDER BY CASE estado WHEN 'pendiente' THEN 0 WHEN 'observada' THEN 1 WHEN 'rechazada' THEN 2 ELSE 3 END,
              (estado = 'pendiente' AND o.version IS NOT NULL AND p.version > o.version) DESC,
              actualizado DESC`, params);
  const [conteo] = await pool.execute('SELECT estado, COUNT(*) AS n FROM propuesta GROUP BY estado');
  const totales = { total: 0, pendiente: 0, aprobada: 0, observada: 0, rechazada: 0 };
  conteo.forEach(c => { totales[c.estado] = Number(c.n); totales.total += Number(c.n); });
  res.render('admin/lista', { propuestas: rows, filtros, totales, csrf: req.session.csrf });
}));

app.get('/admin/propuesta/:id', soloDocente, enrutar(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const p = await buscarPorId(id);
  if (!p) return res.status(404).render('error', { mensaje: 'La propuesta no existe.' });
  const eventos = await eventosDe(id);
  // Otros proyectos donde aparece alguno de los correos de este equipo
  const correos = p.datos.integrantes.map(i => i.correo);
  const [cruces] = await pool.execute(
    `SELECT id, codigo, nombre_proyecto, estado FROM propuesta
     WHERE id <> ? AND (${correos.map(() => 'FIND_IN_SET(?, correos) > 0').join(' OR ')})`, [id, ...correos]);
  const notificaciones = await correo.notificacionesDe(id);
  const respuesta = await respuestaAObservacion(p);
  const aviso = req.session.aviso || null;
  delete req.session.aviso;
  res.render('admin/detalle', { p, eventos, cruces, notificaciones, respuesta, aviso, csrf: req.session.csrf, error: null });
}));

app.post('/admin/propuesta/:id/revision', soloDocente, verificarCsrf, enrutar(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const decision = req.body.decision;
  const comentario = String(req.body.comentario || '').trim().slice(0, 4000);
  if (!['aprobada', 'observada', 'rechazada'].includes(decision)) return res.redirect('/admin/propuesta/' + id);
  const p = await buscarPorId(id);
  if (!p) return res.status(404).render('error', { mensaje: 'La propuesta no existe.' });
  if (decision !== 'aprobada' && !comentario) {
    const eventos = await eventosDe(id);
    const notificaciones = await correo.notificacionesDe(id);
    const respuesta = await respuestaAObservacion(p);
    return res.status(422).render('admin/detalle', { p, eventos, cruces: [], notificaciones, respuesta, aviso: null, csrf: req.session.csrf, error: 'Para dejar observaciones o rechazar debes escribir un comentario para el equipo.' });
  }
  const con = await pool.getConnection();
  try {
    await con.beginTransaction();
    await con.execute('UPDATE propuesta SET estado = ?, actualizado = UTC_TIMESTAMP() WHERE id = ?', [decision, id]);
    await con.execute('INSERT INTO evento (propuesta_id, tipo, comentario, version, fecha) VALUES (?, ?, ?, ?, UTC_TIMESTAMP())', [id, decision, comentario || null, p.version]);
    await con.commit();
  } catch (e) {
    await con.rollback();
    throw e;
  } finally {
    con.release();
  }
  const r = await correo.notificar(decision, { p: await buscarPorId(id), comentario: comentario || null, base: urlBase(req) });
  req.session.aviso = avisoCorreo(r);
  res.redirect('/admin/propuesta/' + id + '#historial');
}));

// Vuelve a enviar al equipo el correo del estado actual (por ejemplo, si el primero falló).
app.post('/admin/propuesta/:id/reenviar-correo', soloDocente, verificarCsrf, enrutar(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const p = await buscarPorId(id);
  if (!p) return res.status(404).render('error', { mensaje: 'La propuesta no existe.' });
  const tipo = p.estado === 'pendiente' ? (p.version > 1 ? 'reenvio' : 'envio') : p.estado;
  const [ult] = await pool.execute(
    'SELECT comentario, fecha FROM evento WHERE propuesta_id = ? AND tipo = ? ORDER BY fecha DESC, id DESC LIMIT 1', [id, tipo]);
  const r = await correo.notificar(tipo, { p, comentario: ult[0] ? ult[0].comentario : null, fecha: ult[0] ? ult[0].fecha : new Date(), base: urlBase(req) });
  req.session.aviso = avisoCorreo(r) || { tipo: 'info', texto: 'El aviso por correo para este estado está desactivado (CORREO_EVENTOS).' };
  res.redirect('/admin/propuesta/' + id + '#correos');
}));

app.post('/admin/propuesta/:id/eliminar', soloDocente, verificarCsrf, enrutar(async (req, res) => {
  await pool.execute('DELETE FROM propuesta WHERE id = ?', [parseInt(req.params.id, 10)]);
  res.redirect('/admin');
}));

app.get('/admin/exportar.csv', soloDocente, enrutar(async (req, res) => {
  const [filas] = await pool.execute('SELECT * FROM propuesta ORDER BY seccion, nombre_proyecto');
  const rows = filas.map(conDatos);
  // Último comentario del docente en cada propuesta
  const [ult] = await pool.execute(
    `SELECT e.propuesta_id, e.comentario FROM evento e
     WHERE e.id = (SELECT MAX(e2.id) FROM evento e2
                   WHERE e2.propuesta_id = e.propuesta_id AND e2.tipo IN ('aprobada', 'observada', 'rechazada'))`);
  const comentarios = new Map(ult.map(u => [u.propuesta_id, u.comentario || '']));
  const celda = v => '"' + String(v == null ? '' : v).replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"';
  const cab = ['Código', 'Sección', 'Proyecto', 'Estado', 'Versión', 'Integrante 1', 'Correo 1', 'Integrante 2', 'Correo 2', 'Clase padre', 'Método redefinido', 'Clases hijas', 'Clase asociada', 'Último comentario', 'Enviada', 'Actualizada'];
  const lineas = [cab.map(celda).join(';')];
  rows.forEach(p => {
    const d = p.datos;
    const [a, b] = d.integrantes;
    lineas.push([p.codigo, p.seccion, p.nombre_proyecto, ESTADOS[p.estado].texto, p.version,
      a.nombre, a.correo, b.nombre, b.correo, d.entidad_principal, d.metodo_polimorfico,
      form.tiposCompletos(d).map(t => t.nombre).join(', '), d.rel_nombre, comentarios.get(p.id) || '',
      app.locals.fecha(p.creado), app.locals.fecha(p.actualizado)].map(celda).join(';'));
  });
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', 'attachment; filename="propuestas_eft.csv"');
  res.send('﻿' + lineas.join('\r\n'));
}));

// Evaluación del Examen Transversal (encargo, defensa, nota y correo)
require('./rutas-evaluacion')(app, { pool, buscarPorId, soloDocente, verificarCsrf, enrutar, config });

// ===================================================================== ERRORES

app.use((req, res) => res.status(404).render('error', { mensaje: 'La página no existe.' }));
app.use((err, req, res, next) => {   // eslint-disable-line no-unused-vars
  console.error(err);
  res.status(500).render('error', { mensaje: 'Ocurrió un error inesperado. Inténtalo nuevamente en unos minutos.' });
});

inicializar()
  .then(() => app.listen(config.puerto, () => console.log(`Plataforma de propuestas escuchando en el puerto ${config.puerto}`)))
  .catch(err => {
    console.error('No fue posible preparar la base de datos:', err.message);
    process.exit(1);
  });
