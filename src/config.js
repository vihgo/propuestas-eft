// Configuración leída desde variables de entorno (en Railway: pestaña "Variables").
const secciones = (process.env.SECCIONES || '001D,007D')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

let fechaLimite = null;
if (process.env.FECHA_LIMITE) {
  // Formato esperado: 2026-12-20T23:59 (hora de Chile)
  const f = new Date(process.env.FECHA_LIMITE + (process.env.FECHA_LIMITE.length <= 16 ? ':00-03:00' : ''));
  if (!isNaN(f)) fechaLimite = f;
}

module.exports = {
  puerto: process.env.PORT || 3000,
  produccion: process.env.NODE_ENV === 'production',
  // En Railway se puede usar DATABASE_URL, MYSQL_URL o MARIADB_URL (formato mysql://usuario:clave@host:puerto/base)
  databaseUrl: process.env.DATABASE_URL || process.env.MYSQL_URL || process.env.MARIADB_URL,
  databaseSsl: process.env.DATABASE_SSL === 'true',
  adminPassword: process.env.ADMIN_PASSWORD,
  sessionSecret: process.env.SESSION_SECRET,
  titulo: process.env.TITULO || 'Propuestas de proyecto · Examen Transversal',
  docente: process.env.DOCENTE || 'Docente',
  secciones,
  fechaLimite,

  // Correo a los equipos (Railway Free/Hobby no permite SMTP: se usa HTTPS con Google Apps Script, Resend o Brevo)
  correo: {
    proveedor: (process.env.CORREO_PROVEEDOR
      || (process.env.CORREO_APPS_SCRIPT_URL ? 'appsscript'
        : process.env.RESEND_API_KEY ? 'resend' : process.env.BREVO_API_KEY ? 'brevo' : '')).toLowerCase(),
    appsScriptUrl: process.env.CORREO_APPS_SCRIPT_URL || '',
    appsScriptToken: process.env.CORREO_APPS_SCRIPT_TOKEN || '',
    resendKey: process.env.RESEND_API_KEY,
    brevoKey: process.env.BREVO_API_KEY,
    resendUrl: process.env.RESEND_API_URL || 'https://api.resend.com/emails',
    brevoUrl: process.env.BREVO_API_URL || 'https://api.brevo.com/v3/smtp/email',
    remitente: process.env.CORREO_REMITENTE || '',          // Ej: Propuestas EFT <propuestas@tudominio.cl> (con Apps Script basta el nombre)
    responderA: process.env.CORREO_RESPONDER_A || '',        // Ej: tu correo de docente
    eventos: (process.env.CORREO_EVENTOS || 'envio,reenvio,aprobada,observada,rechazada').split(',').map(s => s.trim()).filter(Boolean),
    carpeta: process.env.CORREO_CARPETA || 'correos-de-prueba', // solo para CORREO_PROVEEDOR=archivo
  },
  // Dirección pública para los enlaces de los correos. En Railway se toma sola del dominio del servicio.
  urlPublica: (process.env.URL_PUBLICA
    || (process.env.RAILWAY_PUBLIC_DOMAIN ? 'https://' + process.env.RAILWAY_PUBLIC_DOMAIN : '')).replace(/\/+$/, ''),
};
