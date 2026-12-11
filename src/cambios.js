// Comparación entre dos versiones de una propuesta.
// Se usa en el panel docente para ver qué cambió el equipo después de una observación o un rechazo.

const form = require('./formulario');

const CAMPOS_HIJA = [
  ['nombre', 'Nombre'],
  ['atributos', 'Atributos propios'],
  ['comportamiento', 'Qué hace distinto en el método redefinido'],
];

const limpiar = v => String(v == null ? '' : v).replace(/\r\n?/g, '\n').trim();

/**
 * Lista ordenada de todas las respuestas de una propuesta con su sección y etiqueta,
 * en el mismo orden en que aparecen en el formulario.
 */
function aplanar(datos) {
  const d = datos || {};
  const filas = [];
  const integrantes = d.integrantes || [];
  for (let i = 0; i < form.INTEGRANTES; i++) {
    const m = integrantes[i] || {};
    filas.push({ seccion: 'Integrantes', clave: `integrantes.${i}.nombre`, etiqueta: `Integrante ${i + 1} · nombre`, valor: limpiar(m.nombre) });
    filas.push({ seccion: 'Integrantes', clave: `integrantes.${i}.correo`, etiqueta: `Integrante ${i + 1} · correo`, valor: limpiar(m.correo) });
  }
  form.SECCIONES.forEach((s, n) => {
    const seccion = `${n + 1}. ${s.titulo}`;
    s.campos.forEach(c => {
      if (!c.k) return;
      if (c.tipo === 'tipos') {
        const tipos = d.tipos || [];
        for (let j = 0; j < form.MAX_TIPOS; j++) {
          const t = tipos[j] || {};
          CAMPOS_HIJA.forEach(([k, et]) => filas.push({
            seccion, clave: `tipos.${j}.${k}`, etiqueta: `Clase hija ${j + 1} · ${et}`, valor: limpiar(t[k]),
          }));
        }
        return;
      }
      filas.push({ seccion, clave: c.k, etiqueta: c.label.replace(/\s*\(opcional\)$/, ''), valor: limpiar(d[c.k]) });
    });
  });
  return filas;
}

/** Divide un texto en palabras, espacios y signos, para comparar a nivel de palabra. */
function fichas(texto) {
  return texto.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) || [];
}

/**
 * Compara dos textos palabra a palabra (subsecuencia común más larga).
 * Devuelve { antes: [{texto, quitado}], ahora: [{texto, agregado}] }.
 */
function compararTexto(a, b) {
  const x = fichas(a);
  const y = fichas(b);
  // Textos muy largos: se marcan completos para no gastar memoria (los campos tienen como máximo ~1.200 caracteres)
  if (x.length * y.length > 400000) {
    return { antes: [{ texto: a, quitado: true }], ahora: [{ texto: b, agregado: true }] };
  }
  const n = x.length, m = y.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    }
  }
  const antes = [], ahora = [];
  const empujar = (lista, texto, marca) => {
    const ult = lista[lista.length - 1];
    if (ult && !!ult.marca === !!marca) ult.texto += texto; else lista.push({ texto, marca });
  };
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) { empujar(antes, x[i], false); empujar(ahora, y[j], false); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) { empujar(antes, x[i], true); i++; }
    else { empujar(ahora, y[j], true); j++; }
  }
  while (i < n) empujar(antes, x[i++], true);
  while (j < m) empujar(ahora, y[j++], true);
  // Un espacio sin marca entre dos partes marcadas se une a ellas, para resaltar frases completas.
  // Un espacio marcado entre dos partes iguales no aporta: se deja sin marca.
  const normalizar = lista => {
    const r = [];
    lista.forEach((p, k) => {
      const blanco = p.texto.trim() === '';
      let marca = p.marca;
      if (blanco && !p.marca && lista[k - 1] && lista[k + 1] && lista[k - 1].marca && lista[k + 1].marca) marca = true;
      if (blanco && p.marca && !(lista[k - 1] && lista[k - 1].marca) && !(lista[k + 1] && lista[k + 1].marca)) marca = false;
      const ult = r[r.length - 1];
      if (ult && ult.marca === marca) ult.texto += p.texto; else r.push({ texto: p.texto, marca });
    });
    return r;
  };
  // Si el texto se reescribió casi por completo, las coincidencias sueltas («de», «y») solo confunden:
  // se muestra como reemplazado entero.
  const letras = t => t.replace(/[\s\p{P}]/gu, '').length;
  const comun = antes.filter(p => !p.marca).reduce((suma, p) => suma + letras(p.texto), 0);
  if (comun < 0.4 * Math.max(letras(a), letras(b))) {
    return { antes: [{ texto: a, quitado: true }], ahora: [{ texto: b, agregado: true }] };
  }
  return {
    antes: normalizar(antes).map(p => ({ texto: p.texto, quitado: p.marca })),
    ahora: normalizar(ahora).map(p => ({ texto: p.texto, agregado: p.marca })),
  };
}

/**
 * Cambios entre dos versiones de los datos de una propuesta.
 * Devuelve { secciones: [{ titulo, cambios: [...] }], total, sinCambios }.
 * Cada cambio: { etiqueta, tipo: 'modificado' | 'agregado' | 'eliminado', antes, ahora, partes }.
 */
function compararVersiones(datosAntes, datosAhora) {
  const a = aplanar(datosAntes);
  const b = new Map(aplanar(datosAhora).map(f => [f.clave, f]));
  const secciones = [];
  let total = 0;
  a.forEach(fa => {
    const fb = b.get(fa.clave);
    if (!fb || fa.valor === fb.valor) return;
    const tipo = !fa.valor ? 'agregado' : !fb.valor ? 'eliminado' : 'modificado';
    const cambio = { etiqueta: fa.etiqueta, tipo, antes: fa.valor, ahora: fb.valor, partes: tipo === 'modificado' ? compararTexto(fa.valor, fb.valor) : null };
    let s = secciones[secciones.length - 1];
    if (!s || s.titulo !== fa.seccion) { s = { titulo: fa.seccion, cambios: [] }; secciones.push(s); }
    s.cambios.push(cambio);
    total += 1;
  });
  // Una clase hija agregada o eliminada completa se muestra como un solo cambio
  secciones.forEach(s => {
    const resultado = [];
    for (let k = 0; k < s.cambios.length; k++) {
      const c = s.cambios[k];
      const m = c.etiqueta.match(/^Clase hija (\d+) · Nombre$/);
      const grupo = m ? s.cambios.slice(k, k + CAMPOS_HIJA.length) : [];
      const completo = grupo.length === CAMPOS_HIJA.length && c.tipo !== 'modificado'
        && grupo.every((g, i) => g.tipo === c.tipo && g.etiqueta === `Clase hija ${m[1]} · ${CAMPOS_HIJA[i][1]}`);
      if (!completo) { resultado.push(c); continue; }
      const valores = grupo.map((g, i) => `${CAMPOS_HIJA[i][1]}: ${c.tipo === 'agregado' ? g.ahora : g.antes}`).join('\n');
      resultado.push({
        etiqueta: `Clase hija ${m[1]}`, tipo: c.tipo, partes: null,
        antes: c.tipo === 'eliminado' ? valores : '', ahora: c.tipo === 'agregado' ? valores : '',
      });
      total -= CAMPOS_HIJA.length - 1;
      k += CAMPOS_HIJA.length - 1;
    }
    s.cambios = resultado;
  });
  return { secciones, total, sinCambios: total === 0 };
}

module.exports = { aplanar, compararTexto, compararVersiones };
