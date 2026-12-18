// Evaluación del Examen Transversal: encargo grupal (40%) y defensa individual (60%).
// Se apoya en la pauta oficial (pauta-eft.js). Las notas usan escala 1,0 a 7,0 con 60% de exigencia.

const { pool } = require('./db');
const PAUTA = require('./pauta-eft');

const NIVELES = [
  { valor: 100, nombre: 'Muy buen desempeño' },
  { valor: 80, nombre: 'Buen desempeño' },
  { valor: 60, nombre: 'Desempeño aceptable' },
  { valor: 30, nombre: 'Desempeño incipiente' },
  { valor: 0, nombre: 'Desempeño no logrado' },
];
const VALORES_NIVEL = NIVELES.map(n => n.valor);

const GRUPOS = [
  { id: 'EA1', titulo: 'EA1 · Modelo orientado a objetos' },
  { id: 'EA2', titulo: 'EA2 · Interfaz gráfica y arquitectura' },
  { id: 'EA3', titulo: 'EA3 · Base de datos y trabajo colaborativo' },
];

// Aspecto que se sortea en la defensa y el indicador que lo evalúa.
const ASPECTOS = {
  EA1: { indicador: '1.4.1', nombre: 'Modelo orientado a objetos' },
  EA2: { indicador: '2.4.1', nombre: 'Interfaz gráfica y MVC' },
  EA3: { indicador: '3.5.1', nombre: 'Base de datos e integración' },
};
const INDICADORES_ASPECTO = Object.values(ASPECTOS).map(a => a.indicador);
// Opción para que el estudiante exponga los tres aspectos: los tres se evalúan en su exposición y las preguntas son opcionales.
const TODOS = 'TODOS';
const aspectoValido = a => Boolean(ASPECTOS[a]) || a === TODOS;
/** Indicadores de aspecto que se evalúan en la exposición del estudiante. */
const indicadoresExpuestos = a => (a === TODOS ? INDICADORES_ASPECTO.slice() : ASPECTOS[a] ? [ASPECTOS[a].indicador] : []);
function textoAspecto(a, corto) {
  if (a === TODOS) return corto ? 'EA1, EA2 y EA3' : 'los tres aspectos (EA1, EA2 y EA3)';
  return ASPECTOS[a] ? (corto ? a : `${a} · ${ASPECTOS[a].nombre}`) : '';
}

const porCodigo = Object.fromEntries(PAUTA.map(i => [i.codigo, i]));
const ENCARGO = PAUTA.filter(i => i.grupo !== 'defensa');
const DEFENSA = PAUTA.filter(i => i.grupo === 'defensa');
const PESO_ENCARGO = ENCARGO.reduce((s, i) => s + i.peso, 0);   // 40
const PESO_DEFENSA = DEFENSA.reduce((s, i) => s + i.peso, 0);   // 60
const EXIGENCIA = 60;

const redondear1 = x => Math.round(x * 10 + 1e-9) / 10;

/** Nota de 1,0 a 7,0 con 60% de exigencia (60% de logro = 4,0). */
function nota(porcentaje) {
  const p = Math.max(0, Math.min(100, porcentaje));
  const n = p < EXIGENCIA ? 1 + (3 * p) / EXIGENCIA : 4 + (3 * (p - EXIGENCIA)) / (100 - EXIGENCIA);
  return Math.max(1, Math.min(7, redondear1(n)));
}
const formatoNota = n => n.toFixed(1).replace('.', ',');
const formatoPct = p => (Math.round(p * 10) / 10).toLocaleString('es-CL', { maximumFractionDigits: 1 });

/** Nivel de la pauta que corresponde a un porcentaje (para un valor libre, el nivel inmediatamente inferior). */
function nivelDe(logro) {
  if (logro == null) return null;
  return NIVELES.find(n => logro >= n.valor) || NIVELES[NIVELES.length - 1];
}
function descripcionNivel(codigo, logro) {
  const ind = porCodigo[codigo];
  const n = nivelDe(logro);
  if (!ind || !n) return '';
  return ind.niveles[NIVELES.indexOf(n)];
}

/** Lee del formulario un nivel (100/80/60/30/0) o un porcentaje libre. Devuelve { logro, error }. */
function leerLogro(entrada = {}) {
  const sel = String(entrada.nivel || '');
  if (!sel) return { logro: null };
  if (sel === 'otro') {
    const txt = String(entrada.otro || '').replace(',', '.').trim();
    if (txt === '') return { logro: null, error: 'Escribe el porcentaje que quieres asignar.' };
    const v = Number(txt);
    if (!Number.isFinite(v) || v < 0 || v > 100) return { logro: null, error: 'El porcentaje debe estar entre 0 y 100.' };
    return { logro: Math.round(v * 10) / 10, libre: true };
  }
  const v = Number(sel);
  return VALORES_NIVEL.includes(v) ? { logro: v } : { logro: null };
}
const esLibre = logro => logro != null && !VALORES_NIVEL.includes(logro);

// ------------------------------------------------------------------ pre-informe
const MAX_CAPTURAS = 15;
const MAX_BYTES_CAPTURA = 600 * 1024;
// Qué tan segura es la sugerencia del pre-informe para cada indicador.
const CONFIANZAS = {
  alta: { texto: 'Confianza alta', ayuda: 'Verificado ejecutando el proyecto o con una medición objetiva (compilación, prueba CRUD, historial de Git, revisión automática).' },
  media: { texto: 'Confianza media', ayuda: 'Basado en la lectura del código, sin probarlo en la interfaz, o en un nivel que queda en el límite entre dos descripciones de la pauta.' },
  baja: { texto: 'Confianza baja', ayuda: 'Faltó información para evaluar (por ejemplo, sin historial de Git): el nivel es provisional.' },
};
const texto = (v, max) => String(v == null ? '' : v).replace(/\r\n/g, '\n').trim().slice(0, max);
const lista = (v, max, largo) => (Array.isArray(v) ? v : []).map(x => texto(x, largo)).filter(Boolean).slice(0, max);

/**
 * Valida el pre-informe (JSON) que genera Claude a partir del proyecto del equipo.
 * Devuelve { preinforme, errores, avisos }.
 */
function validarPreinforme(entrada, propuesta) {
  const errores = [];
  const avisos = [];
  let j = entrada;
  if (typeof entrada === 'string') {
    try {
      j = JSON.parse(entrada.replace(/^\uFEFF/, ''));
    } catch {
      return { errores: ['El archivo no es un JSON válido. Usa el archivo de pre-informe tal como se generó.'] };
    }
  }
  if (!j || typeof j !== 'object' || j.formato !== 'preinforme-eft') {
    return { errores: ['El archivo no es un pre-informe de la plataforma (falta "formato": "preinforme-eft").'] };
  }
  const codigo = texto(j.codigo, 12).toUpperCase();
  if (propuesta && codigo && codigo !== propuesta.codigo) {
    errores.push(`El pre-informe corresponde al código ${codigo}, pero esta propuesta es ${propuesta.codigo}.`);
  }
  // Entrega individual de un integrante que se separó del grupo (correo del estudiante)
  const integrante = texto(j.integrante, 160).toLowerCase();

  const indicadores = {};
  (Array.isArray(j.indicadores) ? j.indicadores : []).forEach(x => {
    const c = texto(x && x.codigo, 8);
    if (!porCodigo[c] || porCodigo[c].grupo === 'defensa') return;
    const nivel = Number(x.nivel);
    if (!Number.isFinite(nivel) || nivel < 0 || nivel > 100) {
      errores.push(`El indicador ${c} tiene un nivel no válido.`);
      return;
    }
    indicadores[c] = {
      nivel: Math.round(nivel * 10) / 10,
      evidencia: texto(x.evidencia, 2000),
      requiere_docente: Boolean(x.requiere_docente),
      motivo: texto(x.motivo, 1000),
      confianza: CONFIANZAS[x.confianza] ? x.confianza : '',
      verificacion: texto(x.verificacion, 800),
    };
  });
  const faltan = ENCARGO.filter(i => !indicadores[i.codigo]).map(i => i.codigo);
  if (faltan.length) avisos.push(`El pre-informe no sugiere nivel para: ${faltan.join(', ')}. Esos indicadores los evalúas tú.`);

  const preguntas = (Array.isArray(j.preguntas) ? j.preguntas : []).map(x => ({
    indicador: texto(x && x.indicador, 8),
    pregunta: texto(x && x.pregunta, 600),
    respuesta_esperada: texto(x && x.respuesta_esperada, 1200),
  })).filter(x => x.pregunta && porCodigo[x.indicador] && porCodigo[x.indicador].grupo === 'defensa').slice(0, 40);
  INDICADORES_ASPECTO.forEach(c => {
    if (!preguntas.some(p => p.indicador === c)) avisos.push(`No hay preguntas propuestas para ${porCodigo[c].nombre}.`);
  });

  // Capturas de la interfaz (imágenes en base64 dentro del pre-informe)
  const capturas = [];
  (Array.isArray(j.capturas) ? j.capturas : []).slice(0, MAX_CAPTURAS).forEach((x, k) => {
    const m = String((x && x.datos) || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/);
    if (!m) { avisos.push(`La captura ${k + 1} no es una imagen válida y se omitió.`); return; }
    const base64 = m[2].replace(/\s+/g, '');
    if (base64.length * 0.75 > MAX_BYTES_CAPTURA) { avisos.push(`La captura ${k + 1} supera ${MAX_BYTES_CAPTURA / 1024} KB y se omitió.`); return; }
    capturas.push({ titulo: texto(x.titulo, 120) || `Captura ${k + 1}`, descripcion: texto(x.descripcion, 600), tipo: m[1], datos: base64 });
  });

  const cond = j.condicion || {};
  const git = j.git || {};
  if (errores.length) return { errores, avisos };
  return {
    errores,
    avisos,
    preinforme: {
      codigo: codigo || (propuesta && propuesta.codigo),
      integrante,
      proyecto: texto(j.proyecto, 160),
      fecha: texto(j.fecha, 30),
      repositorio: texto(j.repositorio, 300),
      condicion: {
        compila: cond.compila !== false,
        conecta_bd: cond.conecta_bd !== false,
        detalle: texto(cond.detalle, 1500),
      },
      resumen: texto(j.resumen, 3000),
      alcance: {
        realizado: lista(j.alcance && j.alcance.realizado, 15, 400),
        no_realizado: lista(j.alcance && j.alcance.no_realizado, 15, 400),
      },
      fortalezas: lista(j.fortalezas, 10, 500),
      mejoras: lista(j.mejoras, 10, 500),
      indicadores,
      git: {
        commits: Number.isFinite(Number(git.commits)) ? Number(git.commits) : null,
        ramas: lista(git.ramas, 20, 80),
        fusiones: Number.isFinite(Number(git.fusiones)) ? Number(git.fusiones) : null,
        autores: (Array.isArray(git.autores) ? git.autores : []).slice(0, 10).map(a => ({
          nombre: texto(a && a.nombre, 120), correo: texto(a && a.correo, 160).toLowerCase(),
          commits: Number(a && a.commits) || 0, primer: texto(a && a.primer, 30), ultimo: texto(a && a.ultimo, 30),
        })),
        detalle: texto(git.detalle, 1500),
      },
      preguntas,
      capturas,
      importado: new Date().toISOString(),
    },
  };
}

// ------------------------------------------------------------------ cálculos
function vacioEncargo() {
  return { condicion: null, condicion_detalle: '', indicadores: {}, comentario_general: '' };
}
function vacioEstudiante() {
  return { asistio: true, excluido: false, motivo_exclusion: '', aspecto: '', indicadores: {}, preguntas: {}, comentario: '' };
}

/** Resumen del encargo: puntos sobre 40, indicadores evaluados y pendientes. */
function resumenEncargo(enc, pre) {
  const e = enc || vacioEncargo();
  if (e.condicion === 'no_cumple') {
    return { puntos: 0, porcentaje: 0, evaluados: ENCARGO.length, pendientes: [], completo: true, noCumple: true, criterio: [], atencion: [] };
  }
  let puntos = 0;
  const pendientes = [];
  ENCARGO.forEach(i => {
    const v = e.indicadores[i.codigo] && e.indicadores[i.codigo].logro;
    if (v == null) pendientes.push(i.codigo);
    else puntos += (i.peso * v) / 100;
  });
  const criterio = pre ? ENCARGO.filter(i => pre.indicadores[i.codigo] && pre.indicadores[i.codigo].requiere_docente
    && (e.indicadores[i.codigo] || {}).logro == null).map(i => i.codigo) : [];
  const atencion = pre ? ENCARGO.filter(i => pre.indicadores[i.codigo] && ['media', 'baja'].includes(pre.indicadores[i.codigo].confianza))
    .map(i => ({ codigo: i.codigo, confianza: pre.indicadores[i.codigo].confianza })) : [];
  return {
    atencion,
    puntos, porcentaje: (puntos / PESO_ENCARGO) * 100,
    evaluados: ENCARGO.length - pendientes.length, pendientes, criterio,
    completo: !pendientes.length && e.condicion === 'cumple', sinCondicion: e.condicion == null, noCumple: false,
  };
}

/** Indicadores que exigen una pregunta según el aspecto sorteado (ninguno si expone los tres). */
const indicadoresConPregunta = aspecto => (ASPECTOS[aspecto] ? INDICADORES_ASPECTO.filter(c => c !== ASPECTOS[aspecto].indicador) : []);

function resumenDefensa(est) {
  const e = est || vacioEstudiante();
  if (e.excluido) return { puntos: 0, porcentaje: 0, completo: true, ausente: false, excluido: true, faltan: [] };
  if (e.asistio === false) return { puntos: 0, porcentaje: 0, completo: true, ausente: true, faltan: [] };
  const faltan = [];
  if (!aspectoValido(e.aspecto)) faltan.push('el aspecto sorteado');
  let puntos = 0;
  DEFENSA.forEach(i => {
    const v = e.indicadores[i.codigo] && e.indicadores[i.codigo].logro;
    if (v == null) faltan.push(i.nombre);
    else puntos += (i.peso * v) / 100;
  });
  indicadoresConPregunta(e.aspecto).forEach(c => {
    if (!(e.preguntas[c] && e.preguntas[c].texto)) faltan.push(`la pregunta de ${porCodigo[c].nombre}`);
  });
  return { puntos, porcentaje: (puntos / PESO_DEFENSA) * 100, completo: !faltan.length, ausente: false, faltan };
}

/**
 * Encargo con el que se evalúa a un estudiante: el del grupo o, si se separó del grupo,
 * el de su entrega individual (con su propio pre-informe).
 */
function encargoDe(ev, correo) {
  const ind = ev.individuales && ev.individuales[correo];
  return ind
    ? { encargo: ind.encargo, preinforme: ind.preinforme, individual: true, motivo: ind.motivo }
    : { encargo: ev.encargo, preinforme: ev.preinforme, individual: false, motivo: '' };
}

/** Resultado final de un estudiante. */
function resultadoEstudiante(ev, correo) {
  const ctx = encargoDe(ev, correo);
  const re = resumenEncargo(ctx.encargo, ctx.preinforme);
  const rd = resumenDefensa(ev.defensa.estudiantes[correo]);
  const total = re.puntos + rd.puntos;
  return {
    individual: ctx.individual,
    encargo: re, defensa: rd, total,
    completo: re.completo && rd.completo,
    nota: re.noCumple ? 1 : nota(total),
  };
}

// ------------------------------------------------------------------ base de datos
const leerJson = v => (v == null ? null : typeof v === 'string' ? JSON.parse(v) : v);
const correoDe = i => String(i.correo || '').trim().toLowerCase();

/** Evaluación de una propuesta (con valores vacíos si aún no se ha evaluado). */
function armar(fila, p) {
  const ev = {
    preinforme: leerJson(fila && fila.preinforme),
    encargo: { ...vacioEncargo(), ...(leerJson(fila && fila.encargo) || {}) },
    defensa: leerJson(fila && fila.defensa) || { estudiantes: {} },
    actualizado: fila ? fila.actualizado : null,
  };
  // Un mismo correo registrado dos veces corresponde a un solo estudiante.
  const vistos = new Set();
  ev.estudiantes = p.datos.integrantes.map(i => ({ nombre: i.nombre, correo: correoDe(i) }))
    .filter(s => s.correo && !vistos.has(s.correo) && vistos.add(s.correo));
  ev.estudiantes.forEach(s => {
    ev.defensa.estudiantes[s.correo] = { ...vacioEstudiante(), ...(ev.defensa.estudiantes[s.correo] || {}) };
    s.excluido = Boolean(ev.defensa.estudiantes[s.correo].excluido);
  });
  // Integrantes que se separaron del grupo: su encargo se evalúa con su propia entrega
  const individuales = leerJson(fila && fila.individuales) || {};
  ev.individuales = {};
  ev.estudiantes.forEach(s => {
    const ind = individuales[s.correo];
    if (ind) {
      ev.individuales[s.correo] = {
        motivo: ind.motivo || '', desde: ind.desde || null, preinforme: ind.preinforme || null,
        encargo: { ...vacioEncargo(), ...(ind.encargo || {}) },
      };
    }
    s.separado = Boolean(ev.individuales[s.correo]);
  });
  // Estudiantes que reciben nota (los excluidos no se evalúan ni reciben correo)
  ev.activos = ev.estudiantes.filter(s => !s.excluido);
  // A quiénes se aplica el encargo del grupo
  ev.enGrupo = ev.activos.filter(s => !s.separado);
  return ev;
}

async function leer(p) {
  const [rows] = await pool.execute('SELECT * FROM evaluacion WHERE propuesta_id = ?', [p.id]);
  return armar(rows[0], p);
}

async function leerVarias(propuestas) {
  if (!propuestas.length) return new Map();
  const [rows] = await pool.query('SELECT * FROM evaluacion WHERE propuesta_id IN (?)', [propuestas.map(p => p.id)]);
  const filas = new Map(rows.map(r => [r.propuesta_id, r]));
  return new Map(propuestas.map(p => [p.id, armar(filas.get(p.id), p)]));
}

async function guardar(propuestaId, campos) {
  const cols = Object.keys(campos);
  const valores = cols.map(c => (campos[c] == null ? null : JSON.stringify(campos[c])));
  await pool.execute(
    `INSERT INTO evaluacion (propuesta_id, ${cols.join(', ')}, actualizado) VALUES (?, ${cols.map(() => '?').join(', ')}, UTC_TIMESTAMP())
     ON DUPLICATE KEY UPDATE ${cols.map(c => `${c} = VALUES(${c})`).join(', ')}, actualizado = UTC_TIMESTAMP()`,
    [propuestaId, ...valores]);
}

module.exports = {
  CONFIANZAS, PAUTA, NIVELES, GRUPOS, ASPECTOS, INDICADORES_ASPECTO, TODOS, aspectoValido, indicadoresExpuestos, textoAspecto, ENCARGO, DEFENSA, PESO_ENCARGO, PESO_DEFENSA, EXIGENCIA, porCodigo,
  nota, formatoNota, formatoPct, nivelDe, descripcionNivel, leerLogro, esLibre,
  validarPreinforme, resumenEncargo, resumenDefensa, resultadoEstudiante, encargoDe, indicadoresConPregunta,
  vacioEncargo, vacioEstudiante, leer, leerVarias, guardar, correoDe,
};
