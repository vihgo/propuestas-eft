// Envío de correos a los equipos cuando su propuesta cambia de estado.
// Railway (planes Free, Trial y Hobby) bloquea SMTP, por eso se usa HTTPS:
//   - Google Apps Script → CORREO_APPS_SCRIPT_URL y CORREO_APPS_SCRIPT_TOKEN (envía desde la cuenta de Google del docente;
//                          el script está en apps-script/Codigo.gs)
//   - Resend  → variable RESEND_API_KEY
//   - Brevo   → variable BREVO_API_KEY
//   - archivo → guarda el HTML en una carpeta (solo para probar en el computador)
// Un fallo del correo nunca impide guardar la propuesta ni la revisión: queda anotado en la tabla notificacion.

const fs = require('fs/promises');
const path = require('path');
const config = require('./config');
const { pool } = require('./db');
const { armarCorreo } = require('./plantillas-correo');

const cfg = config.correo;
const ESPERA_MS = 10000;

/** "Nombre <correo@dominio>" → { nombre, email } */
function partirRemitente(texto) {
  const m = String(texto || '').match(/^\s*"?([^"<]*?)"?\s*<\s*([^>\s]+)\s*>\s*$/);
  return m ? { nombre: m[1].trim(), email: m[2] } : { nombre: '', email: String(texto || '').trim() };
}

/** Indica si el envío está listo y, si no, por qué. */
function estadoConfiguracion() {
  const remitente = partirRemitente(cfg.remitente).email;
  switch (cfg.proveedor) {
    case '': return { activo: false, motivo: 'No hay un proveedor de correo configurado.' };
    case 'archivo': return { activo: true, proveedor: 'archivo' };
    case 'appsscript':
      if (!cfg.appsScriptUrl) return { activo: false, motivo: 'Falta la variable CORREO_APPS_SCRIPT_URL.' };
      if (!cfg.appsScriptToken) return { activo: false, motivo: 'Falta la variable CORREO_APPS_SCRIPT_TOKEN.' };
      return { activo: true, proveedor: 'appsscript' };
    case 'resend':
      if (!cfg.resendKey) return { activo: false, motivo: 'Falta la variable RESEND_API_KEY.' };
      if (!remitente) return { activo: false, motivo: 'Falta la variable CORREO_REMITENTE.' };
      return { activo: true, proveedor: 'resend' };
    case 'brevo':
      if (!cfg.brevoKey) return { activo: false, motivo: 'Falta la variable BREVO_API_KEY.' };
      if (!remitente) return { activo: false, motivo: 'Falta la variable CORREO_REMITENTE.' };
      return { activo: true, proveedor: 'brevo' };
    default: return { activo: false, motivo: `Proveedor de correo desconocido: ${cfg.proveedor}.` };
  }
}

async function leerError(respuesta) {
  const texto = await respuesta.text().catch(() => '');
  try {
    const j = JSON.parse(texto);
    return j.message || j.error || j.code || texto;
  } catch {
    return texto || respuesta.statusText;
  }
}

async function enviarResend({ para, asunto, html, texto }) {
  const r = await fetch(cfg.resendUrl, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: cfg.remitente, to: para, subject: asunto, html, text: texto,
      ...(cfg.responderA ? { reply_to: cfg.responderA } : {}),
    }),
    signal: AbortSignal.timeout(ESPERA_MS),
  });
  if (!r.ok) throw new Error(`Resend respondió ${r.status}: ${await leerError(r)}`);
  const j = await r.json().catch(() => ({}));
  return j.id ? `Resend · id ${j.id}` : 'Resend';
}

async function enviarBrevo({ para, asunto, html, texto }) {
  const remitente = partirRemitente(cfg.remitente);
  const r = await fetch(cfg.brevoUrl, {
    method: 'POST',
    headers: { 'api-key': cfg.brevoKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: remitente.nombre ? { name: remitente.nombre, email: remitente.email } : { email: remitente.email },
      to: para.map(email => ({ email })),
      subject: asunto, htmlContent: html, textContent: texto,
      ...(cfg.responderA ? { replyTo: { email: partirRemitente(cfg.responderA).email } } : {}),
    }),
    signal: AbortSignal.timeout(ESPERA_MS),
  });
  if (!r.ok) throw new Error(`Brevo respondió ${r.status}: ${await leerError(r)}`);
  const j = await r.json().catch(() => ({}));
  return j.messageId ? `Brevo · id ${j.messageId}` : 'Brevo';
}

/** Nombre visible del remitente: acepta "Nombre <correo>" o solo "Nombre". */
function nombreRemitente() {
  const r = partirRemitente(cfg.remitente);
  return r.nombre || (r.email && !r.email.includes('@') ? r.email : '') || 'Propuestas EFT';
}

// Google Apps Script: el script publicado como aplicación web recibe el correo y lo envía con MailApp.
// Google responde al POST con una redirección; fetch la sigue y lee la respuesta JSON del script.
async function enviarAppsScript({ para, asunto, html, texto }) {
  const r = await fetch(cfg.appsScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: cfg.appsScriptToken,
      para, asunto, html, texto,
      nombre: nombreRemitente(),
      responderA: cfg.responderA ? partirRemitente(cfg.responderA).email : '',
    }),
    redirect: 'follow',
    signal: AbortSignal.timeout(ESPERA_MS * 2),
  });
  const cuerpo = await r.text();
  let j;
  try {
    j = JSON.parse(cuerpo);
  } catch {
    throw new Error(`Apps Script no devolvió una respuesta válida (HTTP ${r.status}). Revisa que esté publicado como aplicación web con acceso "Cualquier usuario".`);
  }
  if (!j.ok) throw new Error(`Apps Script: ${j.error || 'error desconocido'}`);
  return typeof j.restante === 'number' ? `Apps Script · quedan ${j.restante} envíos hoy` : 'Apps Script';
}

async function guardarArchivo({ para, asunto, html }, { codigo, tipo }) {
  await fs.mkdir(cfg.carpeta, { recursive: true });
  const marca = new Date().toISOString().replace(/[:.]/g, '-');
  const ruta = path.join(cfg.carpeta, `${marca}-${codigo}-${tipo}.html`);
  await fs.writeFile(ruta, `<!-- Para: ${para.join(', ')} | Asunto: ${asunto} -->\n${html}`, 'utf8');
  return `Guardado en ${ruta}`;
}

async function registrar(propuestaId, tipo, para, asunto, resultado, detalle) {
  try {
    await pool.execute(
      `INSERT INTO notificacion (propuesta_id, tipo, destinatarios, asunto, resultado, detalle, fecha)
       VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())`,
      [propuestaId, tipo, para.join(', ').slice(0, 300), asunto.slice(0, 250), resultado, detalle ? String(detalle).slice(0, 500) : null]);
  } catch (e) {
    console.error('No se pudo registrar la notificación:', e.message);
  }
}

/**
 * Envía al equipo el correo que corresponde al evento. Nunca lanza errores.
 * @param {string} tipo  'envio' | 'reenvio' | 'aprobada' | 'observada' | 'rechazada'
 * @param {object} op    { p: propuesta con datos, comentario, base: URL del sitio, fecha }
 * @returns {Promise<{resultado: string, detalle: string, para: string[]} | null>} null si ese aviso está desactivado
 */
async function notificar(tipo, { p, comentario = null, base = '', fecha = new Date() }) {
  if (!cfg.eventos.includes(tipo)) return null;
  const para = [...new Set((p.datos.integrantes || []).map(i => String(i.correo || '').trim().toLowerCase()).filter(Boolean))];
  const raiz = config.urlPublica || base;
  const enlace = raiz ? `${raiz}/propuesta/${p.codigo}` : '';
  let correo;
  try {
    correo = armarCorreo(tipo, { p, comentario, enlace, fecha });
  } catch (e) {
    console.error('No se pudo armar el correo:', e);
    return { resultado: 'error', detalle: e.message, para };
  }

  const r = await enviar({ propuestaId: p.id, codigo: p.codigo, tipo, para, asunto: correo.asunto, html: correo.html, texto: correo.texto });
  return r;
}

/**
 * Envía un correo ya armado con el proveedor configurado y lo anota en la tabla notificacion. Nunca lanza errores.
 * @returns {Promise<{resultado: 'enviado'|'error'|'omitido', detalle: string, para: string[]}>}
 */
async function enviar({ propuestaId, codigo, tipo, para, asunto, html, texto }) {
  const estado = estadoConfiguracion();
  let resultado, detalle;
  if (!estado.activo) {
    resultado = 'omitido';
    detalle = estado.motivo;
  } else if (!para.length) {
    resultado = 'omitido';
    detalle = 'No hay correos de destino registrados.';
  } else {
    try {
      const datos = { para, asunto, html, texto };
      detalle = estado.proveedor === 'appsscript' ? await enviarAppsScript(datos)
        : estado.proveedor === 'resend' ? await enviarResend(datos)
        : estado.proveedor === 'brevo' ? await enviarBrevo(datos)
        : await guardarArchivo(datos, { codigo, tipo });
      resultado = 'enviado';
    } catch (e) {
      resultado = 'error';
      detalle = e.name === 'TimeoutError' ? 'El proveedor de correo no respondió a tiempo.'
        : e.message === 'fetch failed' ? 'No fue posible conectarse con el proveedor de correo.' : e.message;
      console.error(`Correo "${tipo}" de la propuesta ${codigo} no enviado:`, detalle);
    }
  }
  await registrar(propuestaId, tipo, para, asunto, resultado, detalle);
  return { resultado, detalle, para };
}

async function notificacionesDe(propuestaId) {
  const [rows] = await pool.execute(
    'SELECT tipo, destinatarios, asunto, resultado, detalle, fecha FROM notificacion WHERE propuesta_id = ? ORDER BY fecha DESC, id DESC LIMIT 20',
    [propuestaId]);
  return rows;
}

module.exports = { notificar, enviar, notificacionesDe, estadoConfiguracion, partirRemitente };
