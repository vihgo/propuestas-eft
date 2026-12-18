const mysql = require('mysql2/promise');
const config = require('./config');

// Pool de conexiones a MariaDB (también compatible con MySQL 8).
// Las fechas se guardan y se leen en UTC; la vista las muestra en hora de Chile.
const pool = mysql.createPool({
  uri: config.databaseUrl,
  timezone: 'Z',
  charset: 'utf8mb4',
  connectionLimit: 10,
  ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined,
});

const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS propuesta (
     id               INT           NOT NULL AUTO_INCREMENT,
     codigo           VARCHAR(12)   NOT NULL,
     seccion          VARCHAR(60)   NOT NULL,
     nombre_proyecto  VARCHAR(120)  NOT NULL,
     integrantes      VARCHAR(300)  NOT NULL,
     correos          VARCHAR(300)  NOT NULL,
     datos            LONGTEXT      NOT NULL,
     estado           VARCHAR(12)   NOT NULL DEFAULT 'pendiente',
     version          INT           NOT NULL DEFAULT 1,
     creado           DATETIME      NOT NULL,
     actualizado      DATETIME      NOT NULL,
     CONSTRAINT pk_propuesta PRIMARY KEY (id),
     CONSTRAINT uq_propuesta_codigo UNIQUE (codigo),
     CONSTRAINT ck_propuesta_datos CHECK (JSON_VALID(datos)),
     CONSTRAINT ck_propuesta_estado CHECK (estado IN ('pendiente', 'aprobada', 'observada', 'rechazada'))
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS evento (
     id            INT          NOT NULL AUTO_INCREMENT,
     propuesta_id  INT          NOT NULL,
     tipo          VARCHAR(12)  NOT NULL,
     comentario    TEXT         NULL,
     version       INT          NOT NULL,
     datos         LONGTEXT     NULL,
     fecha         DATETIME     NOT NULL,
     CONSTRAINT pk_evento PRIMARY KEY (id),
     CONSTRAINT fk_evento_propuesta FOREIGN KEY (propuesta_id) REFERENCES propuesta (id) ON DELETE CASCADE,
     CONSTRAINT ck_evento_tipo CHECK (tipo IN ('envio', 'reenvio', 'aprobada', 'observada', 'rechazada')),
     INDEX idx_evento_propuesta (propuesta_id)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  // Registro de los correos enviados a los equipos (o del motivo por el que no se enviaron)
  `CREATE TABLE IF NOT EXISTS notificacion (
     id             INT           NOT NULL AUTO_INCREMENT,
     propuesta_id   INT           NOT NULL,
     tipo           VARCHAR(12)   NOT NULL,
     destinatarios  VARCHAR(300)  NOT NULL,
     asunto         VARCHAR(250)  NOT NULL,
     resultado      VARCHAR(10)   NOT NULL,
     detalle        VARCHAR(500)  NULL,
     fecha          DATETIME      NOT NULL,
     CONSTRAINT pk_notificacion PRIMARY KEY (id),
     CONSTRAINT fk_notificacion_propuesta FOREIGN KEY (propuesta_id) REFERENCES propuesta (id) ON DELETE CASCADE,
     CONSTRAINT ck_notificacion_resultado CHECK (resultado IN ('enviado', 'error', 'omitido')),
     INDEX idx_notificacion_propuesta (propuesta_id)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  // Evaluación del Examen Transversal: pre-informe importado, encargo grupal y defensa de cada estudiante (JSON)
  `CREATE TABLE IF NOT EXISTS evaluacion (
     propuesta_id  INT       NOT NULL,
     preinforme    LONGTEXT  NULL,
     encargo       LONGTEXT  NULL,
     defensa       LONGTEXT  NULL,
     individuales  LONGTEXT  NULL,
     actualizado   DATETIME  NOT NULL,
     CONSTRAINT pk_evaluacion PRIMARY KEY (propuesta_id),
     CONSTRAINT fk_evaluacion_propuesta FOREIGN KEY (propuesta_id) REFERENCES propuesta (id) ON DELETE CASCADE
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

// Columnas agregadas después de la primera versión (bases ya creadas)
const MIGRACIONES = [
  { tabla: 'evaluacion', columna: 'individuales', sql: 'ALTER TABLE evaluacion ADD COLUMN individuales LONGTEXT NULL AFTER defensa' },
];

async function inicializar() {
  for (const sql of ESQUEMA) {
    await pool.query(sql);
  }
  for (const m of MIGRACIONES) {
    const [[fila]] = await pool.query(
      'SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
      [m.tabla, m.columna]);
    if (!fila.n) await pool.query(m.sql);
  }
}

/** La columna datos se guarda como texto JSON: se convierte a objeto al leer. */
function conDatos(fila) {
  if (fila && typeof fila.datos === 'string') fila.datos = JSON.parse(fila.datos);
  return fila;
}

module.exports = { pool, inicializar, conDatos };
