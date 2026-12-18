// Rutas del docente para evaluar el Examen Transversal: encargo (con pre-informe), defensa y nota final.

const E = require('./evaluacion');
const correo = require('./correo');
const { correoNota } = require('./plantillas-correo');

module.exports = function rutasEvaluacion(app, { pool, buscarPorId, soloDocente, verificarCsrf, enrutar, config }) {
  const texto = (v, max) => String(v == null ? '' : v).replace(/\r\n/g, '\n').trim().slice(0, max);

  app.locals.E = E;

  /** Carga la propuesta aprobada y su evaluación, o responde con un error. */
  async function cargar(req, res) {
    const id = parseInt(req.params.id, 10);
    const p = Number.isFinite(id) ? await buscarPorId(id) : null;
    if (!p) {
      res.status(404).render('error', { mensaje: 'La propuesta no existe.' });
      return null;
    }
    if (p.estado !== 'aprobada') {
      res.status(409).render('error', { mensaje: 'Solo se pueden evaluar propuestas aprobadas.' });
      return null;
    }
    const ev = await E.leer(p);
    return { p, ev };
  }

  function tomarAviso(req) {
    const a = req.session.aviso || null;
    delete req.session.aviso;
    return a;
  }

  async function notasEnviadas(propuestaId) {
    const [rows] = await pool.execute(
      `SELECT destinatarios, asunto, resultado, detalle, fecha FROM notificacion
       WHERE propuesta_id = ? AND tipo = 'nota' ORDER BY fecha DESC, id DESC LIMIT 20`, [propuestaId]);
    return rows;
  }

  // ------------------------------------------------------------------ lista
  app.get('/admin/evaluacion', soloDocente, enrutar(async (req, res) => {
    const seccion = config.secciones.includes(req.query.seccion) ? req.query.seccion : '';
    const [filas] = await pool.execute(
      `SELECT * FROM propuesta WHERE estado = 'aprobada' ${seccion ? 'AND seccion = ?' : ''} ORDER BY seccion, nombre_proyecto`,
      seccion ? [seccion] : []);
    const propuestas = filas.map(f => ({ ...f, datos: typeof f.datos === 'string' ? JSON.parse(f.datos) : f.datos }));
    const evs = await E.leerVarias(propuestas);
    const [envios] = await pool.query(
      `SELECT propuesta_id, MAX(fecha) AS fecha FROM notificacion WHERE tipo = 'nota' AND resultado = 'enviado' GROUP BY propuesta_id`);
    const enviados = new Map(envios.map(x => [x.propuesta_id, x.fecha]));
    const filasVista = propuestas.map(p => {
      const ev = evs.get(p.id);
      const re = E.resumenEncargo(ev.encargo, ev.preinforme);
      const estudiantes = ev.activos.map(s => ({ ...s, r: E.resultadoEstudiante(ev, s.correo) }));
      const individuales = ev.activos.filter(s => s.separado).map(s => ({ s, re: E.resumenEncargo(ev.individuales[s.correo].encargo, ev.individuales[s.correo].preinforme), pre: Boolean(ev.individuales[s.correo].preinforme) }));
      return { p, ev, re, estudiantes, individuales, defensas: estudiantes.filter(s => s.r.defensa.completo).length, enviado: enviados.get(p.id) || null };
    });
    const resumen = {
      total: filasVista.length,
      preinforme: filasVista.filter(f => f.ev.preinforme).length,
      encargo: filasVista.filter(f => (f.re.completo || f.re.noCumple) && f.individuales.every(i => i.re.completo || i.re.noCumple)).length,
      defensa: filasVista.filter(f => f.estudiantes.length && f.defensas === f.estudiantes.length).length,
      enviadas: filasVista.filter(f => f.enviado).length,
    };
    res.render('admin/evaluacion-lista', { filas: filasVista, resumen, seccion, csrf: req.session.csrf });
  }));

  app.get('/admin/evaluacion/notas.csv', soloDocente, enrutar(async (req, res) => {
    const [filas] = await pool.execute(`SELECT * FROM propuesta WHERE estado = 'aprobada' ORDER BY seccion, nombre_proyecto`);
    const propuestas = filas.map(f => ({ ...f, datos: typeof f.datos === 'string' ? JSON.parse(f.datos) : f.datos }));
    const evs = await E.leerVarias(propuestas);
    const celda = v => '"' + String(v == null ? '' : v).replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"';
    const num = v => (v == null ? '' : String(Math.round(v * 10) / 10).replace('.', ','));
    const cab = ['Sección', 'Código', 'Proyecto', 'Estudiante', 'Correo', 'Encargo', 'Encargo (% logro)', 'Defensa (% logro)', 'Aspecto expuesto', 'Logro total (%)', 'Nota', 'Estado'];
    const lineas = [cab.map(celda).join(';')];
    propuestas.forEach(p => {
      const ev = evs.get(p.id);
      ev.activos.forEach(s => {
        const r = E.resultadoEstudiante(ev, s.correo);
        const est = ev.defensa.estudiantes[s.correo];
        lineas.push([p.seccion, p.codigo, p.nombre_proyecto, s.nombre, s.correo, r.individual ? 'Individual (se separó del grupo)' : 'Grupal',
          num(r.encargo.porcentaje), num(r.defensa.porcentaje), r.defensa.ausente ? 'No se presentó' : E.textoAspecto(est.aspecto, true),
          num(r.total), r.completo ? E.formatoNota(r.nota) : '', r.completo ? 'Completa' : 'Pendiente'].map(celda).join(';'));
      });
    });
    res.set('Content-Type', 'text/csv; charset=utf-8');
    res.set('Content-Disposition', 'attachment; filename="notas_examen_transversal.csv"');
    res.send('\uFEFF' + lineas.join('\r\n'));
  }));

  app.get('/admin/evaluacion/:id', soloDocente, (req, res) => res.redirect(`/admin/evaluacion/${parseInt(req.params.id, 10) || 0}/encargo`));

  // ------------------------------------------------------------------ encargo
  // El encargo puede ser el del grupo o el individual de un integrante que se separó del grupo
  // (rutas /individual/:n/...). Ambos usan la misma vista y las mismas reglas.
  const RUTA = '/admin/evaluacion/:id';
  const RUTA_IND = '/admin/evaluacion/:id/individual/:n';

  /** Contexto del encargo pedido: grupo o integrante separado. Responde 404 si no existe. */
  function contexto(x, req, res) {
    const base = `/admin/evaluacion/${x.p.id}`;
    if (req.params.n == null) {
      return { individual: false, base, pre: x.ev.preinforme, enc: x.ev.encargo, estudiantes: x.ev.enGrupo };
    }
    const n = parseInt(req.params.n, 10);
    const s = x.ev.estudiantes[n];
    const ind = s && x.ev.individuales[s.correo];
    if (!ind) {
      res.status(404).render('error', { mensaje: 'Ese integrante no tiene un encargo individual.' });
      return null;
    }
    return { individual: true, n, s, motivo: ind.motivo, base: `${base}/individual/${n}`, pre: ind.preinforme, enc: ind.encargo, estudiantes: [s] };
  }

  /** Guarda el pre-informe y/o el encargo en el lugar que corresponde al contexto. */
  async function guardarEncargo(x, ctx, { preinforme, encargo, defensa }) {
    const campos = {};
    if (ctx.individual) {
      const ind = x.ev.individuales[ctx.s.correo];
      if (preinforme !== undefined) ind.preinforme = preinforme;
      if (encargo !== undefined) ind.encargo = encargo;
      campos.individuales = x.ev.individuales;
    } else {
      if (preinforme !== undefined) campos.preinforme = preinforme;
      if (encargo !== undefined) campos.encargo = encargo;
    }
    if (defensa) campos.defensa = defensa;
    await E.guardar(x.p.id, campos);
  }

  function vistaEncargo(res, req, x, ctx, extra = {}) {
    res.render('admin/evaluacion-encargo', {
      p: x.p, ev: x.ev, ctx, re: E.resumenEncargo(x.ev.encargo, x.ev.preinforme), reCtx: E.resumenEncargo(ctx.enc, ctx.pre), tab: 'encargo',
      aviso: null, errores: {}, erroresPre: null, erroresSeparar: null, csrf: req.session.csrf, ...extra,
    });
  }

  app.get([`${RUTA}/encargo`, `${RUTA_IND}/encargo`], soloDocente, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const ctx = contexto(x, req, res);
    if (!ctx) return;
    vistaEncargo(res, req, x, ctx, { aviso: tomarAviso(req) });
  }));

  app.post([`${RUTA}/preinforme`, `${RUTA_IND}/preinforme`], soloDocente, verificarCsrf, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const ctx = contexto(x, req, res);
    if (!ctx) return;
    const { p, ev } = x;
    const contenido = String(req.body.contenido || '').trim();
    if (!contenido) return vistaEncargo(res.status(422), req, x, ctx, { erroresPre: ['Elige el archivo del pre-informe o pega su contenido.'] });
    const { preinforme, errores, avisos } = E.validarPreinforme(contenido, p);
    // Un pre-informe de entrega individual no debe quedar en el encargo del grupo, ni al revés
    if (!errores.length && preinforme.integrante && !ctx.individual) {
      const dueno = ev.estudiantes.find(s => s.correo === preinforme.integrante);
      errores.push(`Este pre-informe es de la entrega individual de ${dueno ? dueno.nombre : preinforme.integrante}. `
        + (dueno && dueno.separado ? 'Impórtalo en su encargo individual.' : 'Primero indica que ese integrante se separó del grupo (al final de esta página) y luego impórtalo en su encargo individual.'));
    }
    if (!errores.length && preinforme.integrante && ctx.individual && preinforme.integrante !== ctx.s.correo) {
      const otro = ev.estudiantes.find(s => s.correo === preinforme.integrante);
      if (otro) errores.push(`Este pre-informe es de otro integrante (${otro.nombre}), no de ${ctx.s.nombre}.`);
      // Correo distinto al de la propuesta (por ejemplo, el de su cuenta de GitHub): se acepta con aviso
      else avisos.push(`El pre-informe identifica a la estudiante o al estudiante como ${preinforme.integrante}; en la propuesta figura como ${ctx.s.correo}. Confirma que es la entrega de ${ctx.s.nombre}.`);
    }
    if (errores.length) return vistaEncargo(res.status(422), req, x, ctx, { erroresPre: errores });

    // El pre-informe sugiere; nunca reemplaza lo que ya evaluaste,
    // salvo que pidas reevaluar el encargo desde cero con el nuevo archivo.
    const reemplaza = !!ctx.pre;
    const reevaluar = reemplaza && req.body.modo === 'reevaluar';
    const enc = reevaluar ? E.vacioEncargo() : ctx.enc;
    let aplicados = 0;
    E.ENCARGO.forEach(i => {
      const s = preinforme.indicadores[i.codigo];
      const actual = enc.indicadores[i.codigo] || {};
      if (s && !s.requiere_docente && actual.logro == null) {
        enc.indicadores[i.codigo] = { ...actual, logro: s.nivel };
        aplicados += 1;
      }
    });
    if (enc.condicion == null && preinforme.condicion.compila && preinforme.condicion.conecta_bd) enc.condicion = 'cumple';
    if (!enc.comentario_general && (preinforme.fortalezas.length || preinforme.mejoras.length)) {
      const partes = [];
      if (preinforme.fortalezas.length) partes.push('Fortalezas:\n' + preinforme.fortalezas.map(f => '- ' + f).join('\n'));
      if (preinforme.mejoras.length) partes.push('Aspectos a mejorar:\n' + preinforme.mejoras.map(f => '- ' + f).join('\n'));
      enc.comentario_general = partes.join('\n\n');
    }
    // Las preguntas de la defensa que venían del pre-informe anterior se conservan como texto:
    // si el nuevo archivo trae otras preguntas, ya no apuntan al mismo índice.
    // Solo se tocan los estudiantes que usan este pre-informe.
    let defensa = null;
    if (reemplaza) {
      ctx.estudiantes.forEach(s => {
        const est = ev.defensa.estudiantes[s.correo];
        Object.entries((est && est.preguntas) || {}).forEach(([c, q]) => {
          const nueva = preinforme.preguntas[q.indice];
          if (q.origen === 'propuesta' && !(nueva && nueva.indicador === c && nueva.pregunta === q.texto)) {
            est.preguntas[c] = { texto: q.texto, origen: 'docente' };
            defensa = ev.defensa;
          }
        });
      });
    }
    await guardarEncargo(x, ctx, { preinforme, encargo: enc, defensa });
    const criterio = E.ENCARGO.filter(i => preinforme.indicadores[i.codigo] && preinforme.indicadores[i.codigo].requiere_docente).length;
    const detalles = [...avisos];
    if (reevaluar) {
      const [[envio]] = await pool.query(
        `SELECT MAX(fecha) AS fecha FROM notificacion WHERE propuesta_id = ? AND tipo = 'nota' AND resultado = 'enviado'`, [p.id]);
      if (envio && envio.fecha) detalles.push('La nota de este proyecto ya se había enviado por correo. Cuando termines de revisar el encargo, vuelve a enviarla desde la pestaña Nota.');
    }
    const cola = criterio ? ` y ${criterio} ${criterio === 1 ? 'indicador requiere' : 'indicadores requieren'} tu criterio.` : '.';
    req.session.aviso = {
      tipo: 'exito',
      texto: reevaluar
        ? `Pre-informe reemplazado y encargo reiniciado: se descartó tu evaluación anterior del encargo y se aplicaron ${aplicados} niveles sugeridos${cola} La defensa no cambió.`
        : reemplaza
          ? `Pre-informe reemplazado. Tu evaluación del encargo se mantuvo; se aplicaron ${aplicados} niveles sugeridos a indicadores que no tenían nivel${cola}`
          : `Pre-informe importado. Se aplicaron ${aplicados} niveles sugeridos${cola}`,
      detalles,
    };
    res.redirect(`${ctx.base}/encargo`);
  }));

  app.post([`${RUTA}/preinforme/quitar`, `${RUTA_IND}/preinforme/quitar`], soloDocente, verificarCsrf, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const ctx = contexto(x, req, res);
    if (!ctx) return;
    await guardarEncargo(x, ctx, { preinforme: null });
    req.session.aviso = { tipo: 'info', texto: 'Se quitó el pre-informe. Los niveles que ya estaban asignados se mantienen.' };
    res.redirect(`${ctx.base}/encargo`);
  }));

  app.post([`${RUTA}/encargo`, `${RUTA_IND}/encargo`], soloDocente, verificarCsrf, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const ctx = contexto(x, req, res);
    if (!ctx) return;
    const b = req.body;
    const enc = {
      condicion: ['cumple', 'no_cumple'].includes(b.condicion) ? b.condicion : null,
      condicion_detalle: texto(b.condicion_detalle, 2000),
      indicadores: {},
      comentario_general: texto(b.comentario_general, 4000),
    };
    const errores = {};
    const entrada = b.ind || {};
    E.ENCARGO.forEach(i => {
      const d = entrada[i.codigo] || {};
      const { logro, error, libre } = E.leerLogro(d);
      const comentario = texto(d.comentario, 1500);
      enc.indicadores[i.codigo] = { logro, comentario };
      if (error) errores[i.codigo] = error;
      else if (libre && !comentario) errores[i.codigo] = 'Si asignas un porcentaje distinto a los niveles de la pauta, explica el motivo en el comentario.';
      if (error) enc.indicadores[i.codigo].otro = d.otro;
    });
    if (enc.condicion === 'no_cumple' && !enc.condicion_detalle) {
      errores.condicion = ctx.individual ? 'Explica por qué no se cumple la condición: el estudiante lo leerá en el correo.' : 'Explica por qué no se cumple la condición: el equipo lo leerá en el correo.';
    }
    if (Object.keys(errores).length) {
      ctx.enc = enc;
      return vistaEncargo(res.status(422), req, x, ctx, { errores });
    }
    await guardarEncargo(x, ctx, { encargo: enc });
    const re = E.resumenEncargo(enc, ctx.pre);
    const quien = ctx.individual ? `de ${ctx.s.nombre.split(/\s+/)[0]}` : 'del grupo';
    req.session.aviso = {
      tipo: 'exito',
      texto: re.noCumple ? `Encargo ${quien} guardado: no cumple la condición de evaluación (nota mínima${ctx.individual ? '' : ' para el equipo'}).`
        : re.completo ? `Encargo ${quien} guardado y completo: ${E.formatoPct(re.porcentaje)}% de logro (${E.formatoPct(re.puntos)} de ${E.PESO_ENCARGO} puntos).`
          : `Encargo ${quien} guardado. Faltan ${re.pendientes.length} indicadores${re.sinCondicion ? ' y confirmar la condición de evaluación' : ''}.`,
    };
    res.redirect(`${ctx.base}/encargo`);
  }));

  // Imagen de una captura de la interfaz incluida en el pre-informe
  app.get([`${RUTA}/captura/:k`, `${RUTA_IND}/captura/:k`], soloDocente, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const ctx = contexto(x, req, res);
    if (!ctx) return;
    const c = ctx.pre && ctx.pre.capturas && ctx.pre.capturas[parseInt(req.params.k, 10)];
    if (!c) return res.status(404).render('error', { mensaje: 'La captura no existe.' });
    res.set('Content-Type', c.tipo);
    res.set('Cache-Control', 'private, max-age=3600');
    res.send(Buffer.from(c.datos, 'base64'));
  }));

  // ------------------------------------------------------------------ integrante separado del grupo
  // Su encargo se evalúa con su propia entrega (pre-informe y niveles propios); la defensa no cambia.
  app.post(`${RUTA}/separar`, soloDocente, verificarCsrf, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const { p, ev } = x;
    const n = parseInt(req.body.n, 10);
    const s = ev.estudiantes[n];
    const motivo = texto(req.body.motivo, 300);
    const errores = [];
    if (!s) errores.push('Elige el integrante que se separó del grupo.');
    else if (s.separado) errores.push(`${s.nombre} ya tiene un encargo individual.`);
    else if (ev.estudiantes.filter(t => !t.separado && t !== s).length === 0) errores.push('Debe quedar al menos un integrante con el encargo del grupo.');
    if (!motivo) errores.push('Escribe el motivo (por ejemplo, «se separó del grupo y entregó su propio proyecto»).');
    if (errores.length) return vistaEncargo(res.status(422), req, x, contexto(x, { params: {} }, res), { erroresSeparar: errores, separarValores: { n: req.body.n, motivo } });
    ev.individuales[s.correo] = { motivo, desde: new Date().toISOString(), preinforme: null, encargo: E.vacioEncargo() };
    const campos = { individuales: ev.individuales };
    const detalles = [];
    // Si estaba excluido de la evaluación, vuelve a incluirse: ahora se evalúa con su propia entrega
    const est = ev.defensa.estudiantes[s.correo];
    if (est && est.excluido) {
      est.excluido = false;
      campos.defensa = ev.defensa;
      detalles.push(`${s.nombre.split(/\s+/)[0]} estaba excluido de la evaluación: volvió a quedar incluido.`);
    }
    await E.guardar(p.id, campos);
    req.session.aviso = {
      tipo: 'exito',
      texto: `${s.nombre} ahora tiene un encargo individual. Importa aquí el pre-informe de su entrega. El encargo del grupo y la evaluación de ${ev.estudiantes.filter(t => t !== s && !t.separado).map(t => t.nombre.split(/\s+/)[0]).join(' y ')} no cambian.`,
      detalles,
    };
    res.redirect(`/admin/evaluacion/${p.id}/individual/${n}/encargo`);
  }));

  app.post(`${RUTA_IND}/quitar`, soloDocente, verificarCsrf, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const ctx = contexto(x, req, res);
    if (!ctx) return;
    delete x.ev.individuales[ctx.s.correo];
    await E.guardar(x.p.id, { individuales: x.ev.individuales });
    req.session.aviso = { tipo: 'info', texto: `Se quitó el encargo individual de ${ctx.s.nombre}: su nota vuelve a usar el encargo del grupo.` };
    res.redirect(`/admin/evaluacion/${x.p.id}/encargo`);
  }));

  // ------------------------------------------------------------------ defensa
  function vistaDefensa(res, req, { p, ev }, extra = {}) {
    res.render('admin/evaluacion-defensa', {
      p, ev, re: E.resumenEncargo(ev.encargo, ev.preinforme), tab: 'defensa',
      aviso: null, errores: {}, actual: 0, csrf: req.session.csrf, ...extra,
    });
  }

  /** Índice de estudiante pedido (?e= o campo del formulario), acotado al equipo. */
  const indiceEstudiante = (v, total) => {
    const n = Number.parseInt(v, 10);
    return Number.isInteger(n) && n >= 0 && n < total ? n : 0;
  };

  app.get('/admin/evaluacion/:id/defensa', soloDocente, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    vistaDefensa(res, req, x, { aviso: tomarAviso(req), actual: indiceEstudiante(req.query.e, x.ev.estudiantes.length) });
  }));

  app.post('/admin/evaluacion/:id/defensa', soloDocente, verificarCsrf, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const { p, ev } = x;
    const preguntasDe = correo => (E.encargoDe(ev, correo).preinforme || {}).preguntas || [];
    const entrada = req.body.est || {};
    const errores = {};
    const defensa = { estudiantes: { ...ev.defensa.estudiantes } };
    ev.estudiantes.forEach((s, n) => {
      const d = entrada[n] || {};
      const est = {
        excluido: d.excluir === '1',
        motivo_exclusion: texto(d.motivo_exclusion, 300),
        asistio: d.ausente !== '1',
        aspecto: E.aspectoValido(d.aspecto) ? d.aspecto : '',
        indicadores: {},
        preguntas: {},
        comentario: texto(d.comentario, 3000),
      };
      const ind = d.ind || {};
      E.DEFENSA.forEach(i => {
        const v = ind[i.codigo] || {};
        const { logro, error, libre } = E.leerLogro(v);
        const comentario = texto(v.comentario, 1500);
        est.indicadores[i.codigo] = { logro, comentario };
        if (est.excluido) return;   // un integrante excluido no se valida
        if (error) { errores[`${n}-${i.codigo}`] = error; est.indicadores[i.codigo].otro = v.otro; }
        else if (libre && !comentario) errores[`${n}-${i.codigo}`] = 'Si asignas un porcentaje distinto a los niveles de la pauta, explica el motivo en el comentario.';
      });
      const preg = d.preg || {};
      const preguntas = preguntasDe(s.correo);
      E.INDICADORES_ASPECTO.forEach(c => {
        const v = preg[c] || {};
        const sel = String(v.sel || '');
        if (sel === 'otra') {
          const t = texto(v.texto, 600);
          if (t) est.preguntas[c] = { texto: t, origen: 'docente' };
          else if (!est.excluido && est.aspecto && E.indicadoresConPregunta(est.aspecto).includes(c)) errores[`${n}-${c}-preg`] = 'Escribe la pregunta que hiciste.';
        } else if (sel !== '' && preguntas[Number(sel)] && preguntas[Number(sel)].indicador === c) {
          est.preguntas[c] = { texto: preguntas[Number(sel)].pregunta, origen: 'propuesta', indice: Number(sel) };
        }
      });
      // La pregunta del aspecto expuesto no se usa: ese indicador se evalúa en la exposición.
      if (E.ASPECTOS[est.aspecto]) delete est.preguntas[E.ASPECTOS[est.aspecto].indicador];
      defensa.estudiantes[s.correo] = est;
    });
    if (ev.estudiantes.every(s => defensa.estudiantes[s.correo].excluido)) {
      errores.todos = 'Debe quedar al menos un integrante en la evaluación.';
    }
    if (Object.keys(errores).length) {
      ev.defensa = defensa;
      ev.estudiantes.forEach(s => { s.excluido = defensa.estudiantes[s.correo].excluido; });
      // Abre el primer estudiante con errores para que se vean de inmediato
      const conError = ev.estudiantes.findIndex((s, n) => Object.keys(errores).some(k => k.startsWith(`${n}-`)));
      const actual = conError >= 0 ? conError : indiceEstudiante(req.body.actual, ev.estudiantes.length);
      return vistaDefensa(res.status(422), req, { p, ev }, { errores, actual });
    }
    await E.guardar(p.id, { defensa });
    ev.defensa = defensa;
    const estados = ev.estudiantes.map(s => {
      const r = E.resumenDefensa(defensa.estudiantes[s.correo]);
      const nombre = s.nombre.split(/\s+/)[0];
      if (r.excluido) return `${nombre}: excluido de la evaluación`;
      return r.completo ? `${nombre}: ${r.ausente ? 'no se presentó' : E.formatoPct(r.porcentaje) + '% de logro'}` : `${nombre}: faltan ${r.faltan.length} datos`;
    });
    req.session.aviso = { tipo: 'exito', texto: 'Defensa guardada. ' + estados.join(' · ') + '.' };
    const siguiente = indiceEstudiante(req.body.siguiente ?? req.body.actual, ev.estudiantes.length);
    res.redirect(`/admin/evaluacion/${p.id}/defensa?e=${siguiente}`);
  }));

  // ------------------------------------------------------------------ nota y correo
  app.get('/admin/evaluacion/:id/nota', soloDocente, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const { p, ev } = x;
    const estudiantes = ev.estudiantes.map(s => ({ ...s, r: E.resultadoEstudiante(ev, s.correo) }));
    res.render('admin/evaluacion-nota', {
      p, ev, re: E.resumenEncargo(ev.encargo, ev.preinforme), estudiantes, tab: 'nota',
      envios: await notasEnviadas(p.id), correoActivo: correo.estadoConfiguracion(),
      aviso: tomarAviso(req), csrf: req.session.csrf,
    });
  }));

  app.get('/admin/evaluacion/:id/nota/vista/:n', soloDocente, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const s = x.ev.estudiantes[parseInt(req.params.n, 10)];
    if (!s) return res.status(404).render('error', { mensaje: 'El estudiante no existe.' });
    const r = E.resultadoEstudiante(x.ev, s.correo);
    const c = correoNota({ p: x.p, estudiante: s, ev: x.ev, r, E });
    res.set('Cache-Control', 'no-store');
    res.send(c.html.replace('<body', `<body data-asunto="${c.asunto.replace(/"/g, '&quot;')}"`));
  }));

  app.post('/admin/evaluacion/:id/nota/enviar', soloDocente, verificarCsrf, enrutar(async (req, res) => {
    const x = await cargar(req, res);
    if (!x) return;
    const { p, ev } = x;
    const elegidos = req.body.n === 'todos' ? ev.estudiantes.map((s, i) => i).filter(i => !ev.estudiantes[i].excluido) : [parseInt(req.body.n, 10)].filter(i => ev.estudiantes[i]);
    const enviados = [];
    const problemas = [];
    for (const i of elegidos) {
      const s = ev.estudiantes[i];
      const r = E.resultadoEstudiante(ev, s.correo);
      const nombre = s.nombre.split(/\s+/)[0];
      if (s.excluido) { problemas.push(`${nombre}: está excluido de la evaluación`); continue; }
      if (!r.completo) { problemas.push(`${nombre}: la evaluación aún no está completa`); continue; }
      const c = correoNota({ p, estudiante: s, ev, r, E });
      const envio = await correo.enviar({ propuestaId: p.id, codigo: p.codigo, tipo: 'nota', para: [s.correo], asunto: c.asunto, html: c.html, texto: c.texto });
      if (envio.resultado === 'enviado') enviados.push(`${nombre} (${s.correo})`);
      else problemas.push(`${nombre}: ${envio.detalle}`);
    }
    req.session.aviso = {
      tipo: problemas.length ? (enviados.length ? 'aviso' : 'error') : 'exito',
      texto: (enviados.length ? `Se envió la nota a ${enviados.join(' y ')}.` : 'No se envió ningún correo.')
        + (problemas.length ? ' ' : ''),
      detalles: problemas,
    };
    res.redirect(`/admin/evaluacion/${p.id}/nota`);
  }));
};
