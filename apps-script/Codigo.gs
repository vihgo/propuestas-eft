/**
 * Servicio de correo de la Plataforma de propuestas · Examen Transversal DSY1102
 *
 * La plataforma (en Railway) llama a este script y el script envía el correo desde
 * la cuenta de Google de quien lo publicó, con MailApp.
 *
 * Configuración (ver README, sección "Correos con Google Apps Script"):
 *   1. Configuración del proyecto → Propiedades del script → agregar TOKEN con la clave secreta.
 *   2. Ejecutar una vez la función probar() para autorizar el envío de correos.
 *   3. Implementar → Nueva implementación → Aplicación web
 *        Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario
 *   4. Copiar la URL de la aplicación web (termina en /exec) en la variable CORREO_APPS_SCRIPT_URL de Railway.
 */

// Solo se aceptan destinatarios de este dominio (protección adicional si la clave se filtrara).
const DOMINIO_PERMITIDO = 'duocuc.cl';
const MAX_DESTINATARIOS = 10;

function doPost(e) {
  try {
    const datos = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token) return responder({ ok: false, error: 'Falta la propiedad TOKEN en la configuración del script.' });
    if (datos.token !== token) return responder({ ok: false, error: 'Clave incorrecta: revisa CORREO_APPS_SCRIPT_TOKEN.' });

    const para = (datos.para || []).map(function (c) { return String(c).trim().toLowerCase(); }).filter(String);
    if (!para.length) return responder({ ok: false, error: 'No hay destinatarios.' });
    if (para.length > MAX_DESTINATARIOS) return responder({ ok: false, error: 'Demasiados destinatarios.' });
    const ajenos = para.filter(function (c) { return !/^[^\s@]+@[^\s@]+$/.test(c) || c.split('@')[1] !== DOMINIO_PERMITIDO; });
    if (ajenos.length) return responder({ ok: false, error: 'Destinatarios fuera de @' + DOMINIO_PERMITIDO + ': ' + ajenos.join(', ') });

    if (MailApp.getRemainingDailyQuota() < para.length) {
      return responder({ ok: false, error: 'Se alcanzó el límite diario de envíos de la cuenta de Google. Se renueva en 24 horas.' });
    }

    const opciones = {
      to: para.join(','),
      subject: String(datos.asunto || 'Plataforma de propuestas').slice(0, 250),
      htmlBody: String(datos.html || ''),
      body: String(datos.texto || ''),
      name: String(datos.nombre || 'Propuestas EFT').slice(0, 80),
    };
    if (datos.responderA) opciones.replyTo = String(datos.responderA);
    MailApp.sendEmail(opciones);

    return responder({ ok: true, restante: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return responder({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/** Permite comprobar desde el navegador que la aplicación web está publicada. */
function doGet() {
  return ContentService.createTextOutput('Servicio de correo de la plataforma de propuestas: activo.');
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Ejecútala una vez desde el editor (botón ▶ Ejecutar) para autorizar el envío de correos.
 * Te envía un correo de prueba a ti mismo e informa en el registro cuántos envíos quedan hoy.
 */
function probar() {
  const yo = Session.getActiveUser().getEmail();
  MailApp.sendEmail(yo, 'Prueba · Plataforma de propuestas', 'Si recibes este correo, el script quedó autorizado para enviar.');
  const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
  Logger.log('Correo de prueba enviado a ' + yo + '. Envíos restantes hoy: ' + MailApp.getRemainingDailyQuota());
  Logger.log(token ? 'La propiedad TOKEN está configurada.' : 'ATENCIÓN: falta configurar la propiedad TOKEN.');
}
