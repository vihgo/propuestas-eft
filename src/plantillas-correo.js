// Plantillas de los correos que reciben los equipos.
// Se arman con tablas y estilos en línea porque los clientes de correo (Gmail, Outlook)
// no respetan hojas de estilo ni diseños modernos.

const C = {
  fondo: '#f2f3fa',
  tarjeta: '#ffffff',
  borde: '#e0e2e8',
  texto: '#191c20',
  tenue: '#43474e',
  primario: '#0061a4',
  amarillo: '#ffb800',
  amarilloSuave: '#fff4d6',
  oscuro: '#1d1b16',
  exito: '#146c2e', exitoSuave: '#b7f1b9',
  aviso: '#7c5800', avisoSuave: '#ffdea6',
  error: '#ba1a1a', errorSuave: '#ffdad6',
  info: '#101c2b', infoSuave: '#d7e3f7',
};
const FUENTE = "Roboto, 'Segoe UI', Arial, Helvetica, sans-serif";
const MONO = "'Roboto Mono', Consolas, 'Courier New', monospace";

const esc = v => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const conSaltos = v => esc(v).replace(/\r?\n/g, '<br>');

const fechaChile = d => new Date(d).toLocaleString('es-CL', {
  timeZone: 'America/Santiago', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

// ------------------------------------------------------------------ piezas comunes
function documento({ titulo, preencabezado, cuerpo }) {
  return `<!DOCTYPE html>
<html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">
<title>${esc(titulo)}</title>
</head>
<body style="margin:0;padding:0;background:${C.fondo};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.fondo};">${esc(preencabezado)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.fondo};">
<tr><td align="center" style="padding:28px 12px 36px;">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;font-family:${FUENTE};color:${C.texto};">
    <tr><td style="padding:0 4px 20px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="background:${C.amarillo};border-radius:10px;padding:6px 10px;text-align:center;font-family:${FUENTE};color:${C.oscuro};">
          <div style="font-size:18px;line-height:20px;">&#9749;</div>
          <div style="font-size:10px;line-height:12px;font-weight:700;letter-spacing:0.5px;">DSY1102</div>
        </td>
        <td style="padding-left:12px;font-size:15px;line-height:20px;color:${C.tenue};">Propuestas de proyecto<br><span style="color:${C.texto};">Examen Transversal</span></td>
      </tr></table>
    </td></tr>
    ${cuerpo}
    <tr><td style="padding:20px 8px 0;font-size:12px;line-height:18px;color:${C.tenue};text-align:center;">
      Correo automático de la plataforma de propuestas · DSY1102 Programación Orientada a Objetos · Duoc UC
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
}

const boton = (texto, url) => url ? `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 4px;"><tr>
    <td style="background:${C.primario};border-radius:20px;">
      <a href="${esc(url)}" style="display:inline-block;padding:11px 26px;font-family:${FUENTE};font-size:14px;font-weight:600;line-height:18px;color:#ffffff;text-decoration:none;border-radius:20px;">${esc(texto)}</a>
    </td>
  </tr></table>` : '';

const chip = (texto, fondo, color) =>
  `<span style="display:inline-block;background:${fondo};color:${color};border-radius:8px;padding:6px 12px;font-size:13px;line-height:16px;font-weight:600;">${esc(texto)}</span>`;

const cajaComentario = comentario => comentario ? `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:20px 0 0;"><tr>
    <td style="background:${C.fondo};border-left:4px solid ${C.primario};border-radius:8px;padding:14px 16px;">
      <div style="font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.5px;color:${C.tenue};text-transform:uppercase;">Comentario del docente</div>
      <div style="font-size:15px;line-height:22px;margin-top:6px;color:${C.texto};">${conSaltos(comentario)}</div>
    </td>
  </tr></table>` : '';

const filaDato = (etiqueta, valor) => `
  <tr>
    <td style="padding:7px 0;font-size:13px;line-height:18px;color:${C.tenue};width:42%;vertical-align:top;">${esc(etiqueta)}</td>
    <td style="padding:7px 0;font-size:14px;line-height:18px;color:${C.texto};font-weight:600;vertical-align:top;">${esc(valor)}</td>
  </tr>`;

const cajaCodigo = (codigo, grande) => `
  <div style="font-size:12px;line-height:16px;font-weight:700;letter-spacing:1px;color:${C.tenue};text-transform:uppercase;margin:0 0 8px;">Código de revisión</div>
  <div style="background:${C.amarilloSuave};border:2px solid ${C.amarillo};border-radius:12px;padding:${grande ? '16px' : '12px'} 12px;text-align:center;font-family:${MONO};font-size:${grande ? '32px' : '24px'};line-height:${grande ? '38px' : '30px'};letter-spacing:${grande ? '6px' : '4px'};font-weight:700;color:${C.oscuro};">${esc(codigo)}</div>`;

function tarjeta({ chipHtml, titulo, parrafos, comentario, codigo, botonTexto, enlace }) {
  return `
    <tr><td style="background:${C.tarjeta};border:1px solid ${C.borde};border-radius:16px;padding:28px;">
      ${chipHtml}
      <h1 style="margin:16px 0 8px;font-size:24px;line-height:30px;font-weight:600;color:${C.texto};font-family:${FUENTE};">${esc(titulo)}</h1>
      ${parrafos.map(t => `<p style="margin:0 0 12px;font-size:15px;line-height:22px;color:${C.tenue};">${t}</p>`).join('')}
      ${cajaComentario(comentario)}
      <div style="margin-top:22px;">${cajaCodigo(codigo, false)}</div>
      ${boton(botonTexto, enlace)}
    </td></tr>`;
}

// ------------------------------------------------------------------ ticket de aprobación
function ticketAprobacion({ p, comentario, enlace, fecha }) {
  const equipo = (p.datos.integrantes || []).map(i => i.nombre).join(' y ');
  const perforacion = `
      <tr>
        <td width="18" style="width:18px;background:${C.tarjeta};padding:0;font-size:0;line-height:0;">
          <div style="width:18px;height:36px;background:${C.fondo};border-radius:0 18px 18px 0;"></div>
        </td>
        <td style="background:${C.tarjeta};padding:0 6px;font-size:0;line-height:0;">
          <div style="border-top:2px dashed #c3c7cf;height:0;line-height:0;font-size:0;">&nbsp;</div>
        </td>
        <td width="18" style="width:18px;background:${C.tarjeta};padding:0;font-size:0;line-height:0;">
          <div style="width:18px;height:36px;background:${C.fondo};border-radius:18px 0 0 18px;"></div>
        </td>
      </tr>`;
  return `
    <tr><td>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;">
        <tr><td colspan="3" style="background:${C.oscuro};border-radius:16px 16px 0 0;padding:28px 28px 26px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="vertical-align:top;">
              <div style="font-size:12px;line-height:16px;font-weight:700;letter-spacing:2px;color:${C.amarillo};">TICKET DE APROBACIÓN</div>
              <div style="font-size:28px;line-height:34px;font-weight:700;color:#ffffff;margin-top:8px;font-family:${FUENTE};">Propuesta aprobada</div>
              <div style="font-size:16px;line-height:22px;color:#e0e2e8;margin-top:6px;">${esc(p.nombre_proyecto)}</div>
            </td>
            <td width="56" style="width:56px;vertical-align:top;text-align:right;">
              <div style="display:inline-block;width:52px;height:52px;line-height:52px;border-radius:26px;background:${C.amarillo};color:${C.oscuro};font-size:28px;font-weight:700;text-align:center;">&#10003;</div>
            </td>
          </tr></table>
        </td></tr>
        ${perforacion}
        <tr><td colspan="3" style="background:${C.tarjeta};border-radius:0 0 16px 16px;padding:10px 28px 28px;">
          ${cajaCodigo(p.codigo, true)}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;border-top:1px solid ${C.borde};">
            ${filaDato('Proyecto', p.nombre_proyecto)}
            ${filaDato('Sección', p.seccion)}
            ${filaDato('Equipo', equipo)}
            ${filaDato('Versión aprobada', 'Versión ' + p.version)}
            ${filaDato('Fecha de aprobación', fechaChile(fecha))}
          </table>
          ${cajaComentario(comentario)}
          ${boton('Ver mi propuesta', enlace)}
        </td></tr>
      </table>
    </td></tr>
    <tr><td style="padding:20px 8px 0;font-size:14px;line-height:21px;color:${C.tenue};">
      Ya pueden comenzar el desarrollo. La propuesta es el diseño básico del programa y no determina el resultado final:
      el proyecto puede crecer, y la nota se obtiene con la rúbrica al evaluar el programa entregado y la defensa.
      Conserven este correo; con el código pueden consultar su propuesta cuando lo necesiten.
    </td></tr>`;
}

// ------------------------------------------------------------------ armado por tipo de evento
/**
 * Devuelve { asunto, html, texto } para un evento de la propuesta.
 * tipo: 'envio' | 'reenvio' | 'aprobada' | 'observada' | 'rechazada'
 */
function armarCorreo(tipo, { p, comentario, enlace, fecha }) {
  const proyecto = p.nombre_proyecto;
  const lineasTexto = [];
  let asunto, html;

  if (tipo === 'aprobada') {
    asunto = `Propuesta aprobada · ${proyecto} · ${p.codigo}`;
    html = documento({ titulo: asunto, preencabezado: `Su propuesta «${proyecto}» fue aprobada. Código de revisión ${p.codigo}.`, cuerpo: ticketAprobacion({ p, comentario, enlace, fecha }) });
    lineasTexto.push('TICKET DE APROBACIÓN', '', `La propuesta «${proyecto}» fue aprobada.`, '',
      `Código de revisión: ${p.codigo}`, `Sección: ${p.seccion}`, `Versión aprobada: ${p.version}`, `Fecha de aprobación: ${fechaChile(fecha)}`);
  } else {
    const def = {
      envio: {
        asunto: `Recibimos su propuesta · ${proyecto} · ${p.codigo}`,
        chip: chip('En revisión', C.infoSuave, C.info),
        titulo: 'Recibimos su propuesta',
        parrafos: [`La propuesta <strong style="color:${C.texto};">${esc(proyecto)}</strong> quedó en revisión. Les avisaremos por este medio cuando el docente la revise.`,
          'Guarden el código de revisión: con él pueden consultar el estado de la propuesta en cualquier momento.'],
        boton: 'Ver la propuesta',
      },
      reenvio: {
        asunto: `Recibimos la corrección · ${proyecto} · ${p.codigo}`,
        chip: chip('En revisión', C.infoSuave, C.info),
        titulo: 'Recibimos la propuesta corregida',
        parrafos: [`La versión ${p.version} de <strong style="color:${C.texto};">${esc(proyecto)}</strong> quedó en revisión. Les avisaremos cuando el docente la revise.`],
        boton: 'Ver la propuesta',
      },
      observada: {
        asunto: `Su propuesta tiene observaciones · ${proyecto} · ${p.codigo}`,
        chip: chip('Con observaciones', C.avisoSuave, C.aviso),
        titulo: 'Su propuesta tiene observaciones',
        parrafos: [`El docente revisó <strong style="color:${C.texto};">${esc(proyecto)}</strong> y dejó observaciones. Corrijan lo indicado y vuelvan a enviarla desde la plataforma con el mismo código.`],
        boton: 'Corregir la propuesta',
      },
      rechazada: {
        asunto: `Su propuesta no fue aprobada · ${proyecto} · ${p.codigo}`,
        chip: chip('Rechazada', C.errorSuave, C.error),
        titulo: 'Su propuesta no fue aprobada',
        parrafos: [`El docente revisó <strong style="color:${C.texto};">${esc(proyecto)}</strong> y no la aprobó. Lean el comentario, ajusten la propuesta y envíenla nuevamente desde la plataforma con el mismo código.`],
        boton: 'Revisar la propuesta',
      },
    }[tipo];
    if (!def) throw new Error('Tipo de correo desconocido: ' + tipo);
    asunto = def.asunto;
    html = documento({
      titulo: asunto,
      preencabezado: `${def.titulo}. Código de revisión ${p.codigo}.`,
      cuerpo: tarjeta({ chipHtml: def.chip, titulo: def.titulo, parrafos: def.parrafos, comentario, codigo: p.codigo, botonTexto: def.boton, enlace }),
    });
    lineasTexto.push(def.titulo.toUpperCase(), '', def.parrafos.map(t => t.replace(/<[^>]+>/g, '')).join('\n\n'), '', `Código de revisión: ${p.codigo}`);
  }

  if (comentario) lineasTexto.push('', 'Comentario del docente:', comentario);
  if (enlace) lineasTexto.push('', `Ver la propuesta: ${enlace}`);
  lineasTexto.push('', '—', 'Correo automático de la plataforma de propuestas · DSY1102 · Duoc UC');
  return { asunto, html, texto: lineasTexto.join('\n') };
}

// ------------------------------------------------------------------ nota del Examen Transversal
/**
 * Correo individual con la nota final y la retroalimentación por indicador.
 * @param {object} o { p, estudiante: {nombre, correo}, ev (evaluación), r (resultado del estudiante), E (módulo evaluacion) }
 */
function correoNota({ p, estudiante, ev, r, E }) {
  const enc = E.encargoDe(ev, estudiante.correo).encargo;
  const tituloEnc = r.individual ? 'Encargo (entrega individual)' : 'Encargo grupal';
  const est = ev.defensa.estudiantes[estudiante.correo];
  const nombre = String(estudiante.nombre || '').split(/\s+/)[0];
  const notaTxt = E.formatoNota(r.nota);
  const aprobado = r.nota >= 4;
  const asunto = `Resultado Examen Transversal · ${p.nombre_proyecto} · nota ${notaTxt}`;
  const lineas = [];

  const filaResumen = (titulo, pct, puntos, max) => `
    <tr>
      <td style="padding:10px 0;border-top:1px solid ${C.borde};font-size:14px;line-height:20px;color:${C.texto};">${esc(titulo)}</td>
      <td style="padding:10px 0;border-top:1px solid ${C.borde};font-size:14px;line-height:20px;color:${C.texto};text-align:right;white-space:nowrap;"><strong>${esc(E.formatoPct(pct))}%</strong> de logro</td>
      <td style="padding:10px 0 10px 12px;border-top:1px solid ${C.borde};font-size:13px;line-height:20px;color:${C.tenue};text-align:right;white-space:nowrap;">${esc(E.formatoPct(puntos))} de ${max} pts</td>
    </tr>`;

  const chipNivel = logro => {
    const colores = logro >= 80 ? [C.exitoSuave, C.exito] : logro >= 60 ? [C.infoSuave, C.info] : logro >= 30 ? [C.avisoSuave, C.aviso] : [C.errorSuave, C.error];
    return `<span style="display:inline-block;background:${colores[0]};color:${colores[1]};border-radius:6px;padding:2px 8px;font-size:12px;line-height:18px;font-weight:700;white-space:nowrap;">${esc(E.formatoPct(logro))}%</span>`;
  };

  const filaIndicador = (ind, logro, extra, comentario) => `
    <tr><td style="padding:12px 0;border-top:1px solid ${C.borde};">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="font-size:14px;line-height:20px;color:${C.texto};font-weight:600;">${esc(ind.nombre)}
          <span style="font-weight:400;color:${C.tenue};font-size:12px;"> · IE ${esc(ind.codigo)} · ${ind.peso}%</span></td>
        <td style="text-align:right;vertical-align:top;padding-left:8px;">${chipNivel(logro)}</td>
      </tr></table>
      <div style="font-size:12px;line-height:16px;color:${C.tenue};margin-top:4px;font-weight:700;">${esc(E.nivelDe(logro).nombre)}${E.esLibre(logro) ? ' (ajuste del docente)' : ''}</div>
      ${extra ? `<div style="font-size:13px;line-height:19px;color:${C.texto};margin-top:4px;">${extra}</div>` : ''}
      <div style="font-size:13px;line-height:19px;color:${C.tenue};margin-top:4px;">${esc(E.descripcionNivel(ind.codigo, logro))}</div>
      ${comentario ? `<div style="font-size:13px;line-height:19px;color:${C.texto};margin-top:6px;background:${C.fondo};border-left:3px solid ${C.primario};border-radius:6px;padding:8px 10px;"><strong>Comentario del docente:</strong> ${conSaltos(comentario)}</div>` : ''}
    </td></tr>`;

  const seccion = (titulo, contenido) => `
    <tr><td style="background:${C.tarjeta};border:1px solid ${C.borde};border-radius:16px;padding:24px 24px 12px;">
      <h2 style="margin:0 0 6px;font-size:18px;line-height:24px;font-weight:600;color:${C.texto};font-family:${FUENTE};">${titulo}</h2>
      ${contenido}
    </td></tr>
    <tr><td style="height:14px;line-height:14px;font-size:0;">&nbsp;</td></tr>`;

  // ---- tarjeta principal
  let cuerpo = `
    <tr><td style="background:${C.tarjeta};border:1px solid ${C.borde};border-radius:16px;padding:28px;">
      ${chip('Examen Transversal', C.amarilloSuave, C.aviso)}
      <h1 style="margin:16px 0 8px;font-size:24px;line-height:30px;font-weight:600;color:${C.texto};font-family:${FUENTE};">Hola ${esc(nombre)}, este es tu resultado</h1>
      <p style="margin:0 0 18px;font-size:15px;line-height:22px;color:${C.tenue};">Proyecto <strong style="color:${C.texto};">${esc(p.nombre_proyecto)}</strong> · sección ${esc(p.seccion)} · código ${esc(p.codigo)}.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px;"><tr>
        <td style="background:${aprobado ? C.exitoSuave : C.errorSuave};border-radius:14px;padding:14px 22px;text-align:center;">
          <div style="font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.5px;color:${aprobado ? C.exito : C.error};text-transform:uppercase;">Nota final</div>
          <div style="font-size:40px;line-height:46px;font-weight:700;color:${aprobado ? C.exito : C.error};">${esc(notaTxt)}</div>
        </td>
        <td style="padding-left:18px;font-size:14px;line-height:21px;color:${C.tenue};">Logro total: <strong style="color:${C.texto};">${esc(E.formatoPct(r.total))}%</strong><br>Escala de 1,0 a 7,0 con ${E.EXIGENCIA}% de exigencia: un ${E.EXIGENCIA}% de logro equivale a un 4,0.</td>
      </tr></table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        ${filaResumen(`${tituloEnc} (${E.PESO_ENCARGO}% de la nota)`, r.encargo.porcentaje, r.encargo.puntos, E.PESO_ENCARGO)}
        ${filaResumen(`Defensa individual (${E.PESO_DEFENSA}% de la nota)`, r.defensa.porcentaje, r.defensa.puntos, E.PESO_DEFENSA)}
      </table>
      <p style="margin:14px 0 0;font-size:13px;line-height:19px;color:${C.tenue};">Cada indicador de la pauta tiene una ponderación. El porcentaje de logro que obtuviste en cada uno se multiplica por su ponderación, y la suma da tu logro total. Abajo verás el nivel alcanzado en cada indicador y qué significa ese nivel según la pauta.</p>
    </td></tr>
    <tr><td style="height:14px;line-height:14px;font-size:0;">&nbsp;</td></tr>`;
  lineas.push(`RESULTADO EXAMEN TRANSVERSAL`, '', `Proyecto: ${p.nombre_proyecto} (${p.codigo}) · sección ${p.seccion}`, `Nota final: ${notaTxt}`,
    `Logro total: ${E.formatoPct(r.total)}% (escala 1,0 a 7,0 con ${E.EXIGENCIA}% de exigencia)`,
    `${tituloEnc}: ${E.formatoPct(r.encargo.porcentaje)}% de logro (${E.formatoPct(r.encargo.puntos)} de ${E.PESO_ENCARGO} pts)`,
    `Defensa individual: ${E.formatoPct(r.defensa.porcentaje)}% de logro (${E.formatoPct(r.defensa.puntos)} de ${E.PESO_DEFENSA} pts)`);

  // ---- encargo
  if (r.encargo.noCumple) {
    cuerpo += seccion(tituloEnc, `
      <p style="margin:0 0 12px;font-size:14px;line-height:21px;color:${C.texto};">La aplicación no cumplió la condición de evaluación de la pauta: debe compilar y conectarse a la base de datos para evidenciar los indicadores. Según la pauta, en ese caso la evaluación no puede realizarse y corresponde la nota mínima.</p>
      ${enc.condicion_detalle ? `<p style="margin:0 0 12px;font-size:14px;line-height:21px;color:${C.tenue};">${conSaltos(enc.condicion_detalle)}</p>` : ''}`);
    lineas.push('', tituloEnc.toUpperCase(), 'La aplicación no cumplió la condición de evaluación (compilar y conectarse a la base de datos). Corresponde la nota mínima.');
    if (enc.condicion_detalle) lineas.push(enc.condicion_detalle);
  } else {
    let filas = '';
    lineas.push('', tituloEnc.toUpperCase());
    E.GRUPOS.forEach(g => {
      filas += `<tr><td style="padding:14px 0 2px;font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.5px;color:${C.primario};text-transform:uppercase;">${esc(g.titulo)}</td></tr>`;
      E.ENCARGO.filter(i => i.grupo === g.id).forEach(i => {
        const x = enc.indicadores[i.codigo] || {};
        filas += filaIndicador(i, x.logro, '', x.comentario);
        lineas.push(`- ${i.nombre} (IE ${i.codigo}, ${i.peso}%): ${E.formatoPct(x.logro)}% · ${E.nivelDe(x.logro).nombre}${x.comentario ? ' · ' + x.comentario : ''}`);
      });
    });
    cuerpo += seccion(`${tituloEnc} · ${esc(E.formatoPct(r.encargo.porcentaje))}% de logro`, `
      <p style="margin:0;font-size:13px;line-height:19px;color:${C.tenue};">Evaluación del programa, la base de datos y el repositorio. Es la misma para todo el equipo.</p>
      ${enc.comentario_general ? `<div style="margin:14px 0 4px;background:${C.fondo};border-left:4px solid ${C.primario};border-radius:8px;padding:12px 14px;"><div style="font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.5px;color:${C.tenue};text-transform:uppercase;">Retroalimentación del docente${r.individual ? '' : ' al equipo'}</div><div style="font-size:14px;line-height:21px;margin-top:6px;color:${C.texto};">${conSaltos(enc.comentario_general)}</div></div>` : ''}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${filas}</table>`);
    if (enc.comentario_general) lineas.push('', r.individual ? 'Retroalimentación del docente:' : 'Retroalimentación al equipo:', enc.comentario_general);
  }

  // ---- defensa
  lineas.push('', 'DEFENSA INDIVIDUAL');
  if (r.defensa.ausente) {
    cuerpo += seccion('Defensa individual', `<p style="margin:0 0 12px;font-size:14px;line-height:21px;color:${C.texto};">No te presentaste a la defensa, por lo que los indicadores individuales quedan como no logrados.</p>`);
    lineas.push('No se presentó a la defensa: los indicadores individuales quedan como no logrados.');
  } else {
    const todos = est.aspecto === E.TODOS;
    const expuestos = E.indicadoresExpuestos(est.aspecto);
    const conPregunta = E.INDICADORES_ASPECTO.filter(c => est.preguntas[c] && !(!todos && expuestos.includes(c)));
    let filas = '';
    E.DEFENSA.forEach(i => {
      const x = est.indicadores[i.codigo] || {};
      let extra = '';
      if (conPregunta.includes(i.codigo) && est.preguntas[i.codigo]) extra = `<em>Pregunta:</em> «${esc(est.preguntas[i.codigo].texto)}»`;
      else if (expuestos.includes(i.codigo)) extra = todos ? '<em>Evaluado en tu exposición.</em>' : '<em>Evaluado en tu exposición del aspecto sorteado.</em>';
      filas += filaIndicador(i, x.logro, extra, x.comentario);
      lineas.push(`- ${i.nombre} (IE ${i.codigo}, ${i.peso}%): ${E.formatoPct(x.logro)}% · ${E.nivelDe(x.logro).nombre}`
        + (conPregunta.includes(i.codigo) && est.preguntas[i.codigo] ? ` · Pregunta: ${est.preguntas[i.codigo].texto}` : '')
        + (x.comentario ? ` · ${x.comentario}` : ''));
    });
    cuerpo += seccion(`Defensa individual · ${esc(E.formatoPct(r.defensa.porcentaje))}% de logro`, `
      <p style="margin:0;font-size:13px;line-height:19px;color:${C.tenue};">${todos ? `Expusiste los tres aspectos del proyecto (<strong style="color:${C.texto};">EA1, EA2 y EA3</strong>) y cada uno se evaluó en tu exposición.`
        : `Aspecto que te tocó exponer: <strong style="color:${C.texto};">${esc(E.textoAspecto(est.aspecto) || '—')}</strong>. Los otros dos aspectos se evaluaron con una pregunta cada uno.`}</p>
      ${est.comentario ? `<div style="margin:14px 0 4px;background:${C.fondo};border-left:4px solid ${C.primario};border-radius:8px;padding:12px 14px;"><div style="font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.5px;color:${C.tenue};text-transform:uppercase;">Retroalimentación del docente</div><div style="font-size:14px;line-height:21px;margin-top:6px;color:${C.texto};">${conSaltos(est.comentario)}</div></div>` : ''}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${filas}</table>`);
    if (est.aspecto) lineas.splice(lineas.length - E.DEFENSA.length, 0, `Aspecto expuesto: ${E.textoAspecto(est.aspecto)}`);
    if (est.comentario) lineas.push('', 'Retroalimentación del docente:', est.comentario);
  }

  cuerpo += `<tr><td style="padding:4px 8px 0;font-size:13px;line-height:19px;color:${C.tenue};">Si tienes dudas sobre tu evaluación, responde a este correo o consúltalo con tu docente en la próxima clase.</td></tr>`;
  lineas.push('', '—', 'Correo automático de la plataforma de propuestas · DSY1102 · Duoc UC');
  const html = documento({ titulo: asunto, preencabezado: `Tu nota del Examen Transversal es ${notaTxt}.`, cuerpo });
  return { asunto, html, texto: lineas.join('\n') };
}

module.exports = { armarCorreo, correoNota };
