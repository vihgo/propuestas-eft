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
};
