/* Diagrama de clases UML que se construye con los datos del formulario.
   Se usa en el formulario (en vivo), en la vista de la propuesta y en el panel docente. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const FAMILIA = 'Roboto, "Segoe UI", system-ui, Arial, sans-serif';
  const FUENTE = '13px ' + FAMILIA;
  const ALTO_LINEA = 18;
  const PAD = 10;
  const COLORES = {
    padre: '#0061a4', hija: '#146c2e', interfaz: '#6750a4', asociada: '#535f70', pendiente: '#73777f',
  };

  const ctx = document.createElement('canvas').getContext('2d');
  function ancho(texto, negrita, cursiva) {
    ctx.font = (cursiva ? 'italic ' : '') + (negrita ? 'bold ' : '') + FUENTE;
    return ctx.measureText(texto).width;
  }

  function lineas(texto) {
    if (!texto) return [];
    let partes = texto.split(/\r?\n/);
    if (partes.length === 1 && texto.includes(',')) partes = texto.split(',');
    return partes.map(s => s.trim()).filter(Boolean).slice(0, 12);
  }
  const atributo = s => (/^[-+#~]/.test(s) ? s : '- ' + s);
  function metodo(s) {
    s = (s || '').trim();
    if (!s) return '';
    if (!/\(.*\)/.test(s)) s += '()';
    return /^[-+#~]/.test(s) ? s : '+ ' + s;
  }
  const corto = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

  function el(tag, attrs, padre) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (padre) padre.appendChild(e);
    return e;
  }
  function texto(g, x, y, contenido, opts) {
    opts = opts || {};
    const t = el('text', { x, y, 'font-size': 13, 'font-family': FAMILIA, fill: opts.color || '#191c20' }, g);
    if (opts.negrita) t.setAttribute('font-weight', 'bold');
    if (opts.cursiva) t.setAttribute('font-style', 'italic');
    if (opts.centro) t.setAttribute('text-anchor', 'middle');
    t.textContent = contenido;
    return t;
  }

  /** Mide y prepara una caja de clase. */
  function caja(c) {
    c.atributos = c.atributos || [];
    c.metodos = c.metodos || [];
    const cab = (c.estereotipo ? [c.estereotipo] : []).concat([c.nombre]);
    const w = Math.max(
      140,
      ...cab.map(s => ancho(s, true)),
      ...c.atributos.map(s => ancho(s)),
      ...c.metodos.map(s => ancho(s, false, c.metodoCursiva) + (c.metodoCursiva ? 14 : 4)),
      c.vacioMetodos ? ancho(c.vacioMetodos) + 6 : 0
    ) + PAD * 2;
    const hCab = cab.length * ALTO_LINEA + PAD;
    const hAtr = c.sinAtributos ? 0 : Math.max(1, c.atributos.length) * ALTO_LINEA + PAD;
    const hMet = Math.max(1, c.metodos.length) * ALTO_LINEA + PAD;
    return Object.assign(c, { cab, w: Math.min(w, 320), hCab, hAtr, hMet, h: hCab + hAtr + hMet });
  }

  function pintarCaja(svg, c) {
    const g = el('g', {}, svg);
    const color = c.pendiente ? COLORES.pendiente : c.color;
    el('rect', { x: c.x, y: c.y, width: c.w, height: c.h, rx: 8, fill: '#fff', stroke: color, 'stroke-width': 1.6, 'stroke-dasharray': (c.pendiente || c.recordatorio) ? '5 4' : '' }, g);
    el('rect', { x: c.x, y: c.y, width: c.w, height: c.hCab, rx: 8, fill: color, opacity: c.pendiente ? 0.15 : 0.12 }, g);
    let y = c.y + PAD / 2 + 13;
    c.cab.forEach((s, i) => {
      const esNombre = i === c.cab.length - 1;
      texto(g, c.x + c.w / 2, y, corto(s, 40), { centro: true, negrita: esNombre, cursiva: esNombre && c.abstracta, color: c.pendiente ? COLORES.pendiente : (esNombre ? '#191c20' : '#43474e') });
      y += ALTO_LINEA;
    });
    let yLinea = c.y + c.hCab;
    if (!c.sinAtributos) {
      el('line', { x1: c.x, y1: yLinea, x2: c.x + c.w, y2: yLinea, stroke: color, 'stroke-width': 1 }, g);
      y = yLinea + PAD / 2 + 13;
      if (!c.atributos.length) texto(g, c.x + PAD, y, '(atributos)', { color: COLORES.pendiente, cursiva: true });
      c.atributos.forEach(s => { texto(g, c.x + PAD, y, corto(s, 44)); y += ALTO_LINEA; });
      yLinea += c.hAtr;
    }
    el('line', { x1: c.x, y1: yLinea, x2: c.x + c.w, y2: yLinea, stroke: color, 'stroke-width': 1 }, g);
    y = yLinea + PAD / 2 + 13;
    if (!c.metodos.length) texto(g, c.x + PAD, y, c.vacioMetodos || '(métodos)', { color: COLORES.pendiente, cursiva: true });
    c.metodos.forEach(s => { texto(g, c.x + PAD, y, corto(s, 44), { cursiva: c.metodoCursiva }); y += ALTO_LINEA; });
  }

  function triangulo(svg, x, y, haciaArriba, color) {
    const d = haciaArriba ? `M${x},${y} L${x - 8},${y + 13} L${x + 8},${y + 13} Z` : `M${x},${y} L${x - 8},${y - 13} L${x + 8},${y - 13} Z`;
    el('path', { d, fill: '#fff', stroke: color || '#43474e', 'stroke-width': 1.5 }, svg);
  }

  /** Dibuja el diagrama en el contenedor a partir del modelo. Devuelve la lista de verificación. */
  function dibujar(contenedor, m) {
    m = m || {};
    const met = metodo(m.metodo_polimorfico);

    const padre = caja({
      tipo: 'padre', color: COLORES.padre, estereotipo: '«abstract»', abstracta: true,
      nombre: m.entidad_principal || 'ClasePadre', pendiente: !m.entidad_principal,
      atributos: lineas(m.atributos_comunes).map(atributo),
      metodos: met ? [met + ' {abstract}'] : [], metodoCursiva: true,
    });

    let tipos = (m.tipos || []).filter((t, i) => i < 2 || t.nombre || t.atributos);
    while (tipos.length < 2) tipos.push({ nombre: '', atributos: '' });
    const hijas = tipos.map((t, i) => caja({
      tipo: 'hija', color: COLORES.hija, nombre: t.nombre || 'ClaseHija' + (i + 1), pendiente: !t.nombre,
      atributos: lineas(t.atributos).map(atributo), metodos: met ? [met] : [],
    }));

    // La interfaz no se define en la propuesta: se dibuja como recordatorio.
    const interfaz = caja({
      tipo: 'interfaz', color: COLORES.interfaz, estereotipo: '«interface»', sinAtributos: true, recordatorio: true,
      nombre: 'Interfaz', metodos: [], vacioMetodos: '(se define al desarrollar)',
    });

    const asociada = m.rel_nombre ? caja({
      tipo: 'asociada', color: COLORES.asociada, nombre: m.rel_nombre,
      atributos: lineas(m.rel_atributos).map(atributo), metodos: [],
    }) : null;

    // ------------------------------------------------------------ posiciones
    const SEP_X = 40;
    const SEP_Y = 70;
    const anchoHijas = hijas.reduce((a, h) => a + h.w, 0) + SEP_X * (hijas.length - 1);
    const GAP_ASOC = 170;
    const anchoFila1 = padre.w + (asociada ? GAP_ASOC + asociada.w : 0);
    const W = Math.max(anchoHijas, anchoFila1, interfaz.w) + 40;
    const cx = W / 2;

    let y = 20;
    interfaz.y = y;
    y += interfaz.h + SEP_Y;
    padre.x = (asociada ? cx - (asociada.w + GAP_ASOC) / 2 : cx) - padre.w / 2;
    padre.y = y;
    if (asociada) {
      asociada.x = padre.x + padre.w + GAP_ASOC;
      asociada.y = y + Math.max(0, (padre.h - asociada.h) / 2);
    }
    interfaz.x = padre.x + padre.w / 2 - interfaz.w / 2;
    y += Math.max(padre.h, asociada ? asociada.h : 0) + SEP_Y;
    let x = cx - anchoHijas / 2;
    hijas.forEach(h => { h.x = x; h.y = y; x += h.w + SEP_X; });
    const altoHijas = Math.max(...hijas.map(h => h.h));
    y += altoHijas;
    const H = y + 20;

    // ---------------------------------------------------------------- dibujo
    contenedor.innerHTML = '';
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': 'Diagrama de clases' }, contenedor);
    svg.style.maxHeight = '640px';

    // Herencia: árbol desde las hijas hacia la clase padre
    const pX = padre.x + padre.w / 2;
    const pYb = padre.y + padre.h;
    const bus = pYb + SEP_Y / 2;
    const gris = { stroke: '#43474e', 'stroke-width': 1.5, fill: 'none' };
    el('line', Object.assign({ x1: pX, y1: pYb + 13, x2: pX, y2: bus }, gris), svg);
    const xs = hijas.map(h => h.x + h.w / 2);
    el('line', Object.assign({ x1: Math.min(pX, ...xs), y1: bus, x2: Math.max(pX, ...xs), y2: bus }, gris), svg);
    hijas.forEach(h => el('line', Object.assign({ x1: h.x + h.w / 2, y1: bus, x2: h.x + h.w / 2, y2: h.y }, gris), svg));
    triangulo(svg, pX, pYb, true);

    // Realización de la interfaz (línea discontinua): una de las clases la implementará
    const disc = { stroke: COLORES.interfaz, 'stroke-width': 1.5, 'stroke-dasharray': '6 4', fill: 'none' };
    el('line', Object.assign({ x1: pX, y1: padre.y, x2: pX, y2: interfaz.y + interfaz.h + 13 }, disc), svg);
    triangulo(svg, pX, interfaz.y + interfaz.h, true, COLORES.interfaz);
    const yEt = (interfaz.y + interfaz.h + padre.y) / 2 - 2;
    ['una de tus clases', 'la implementará'].forEach((t, i) =>
      texto(svg, pX + 12, yEt + i * 13, t, { color: COLORES.interfaz, cursiva: true }).setAttribute('font-size', 11));

    // Asociación
    if (asociada) {
      const yA = padre.y + Math.min(padre.h, asociada.h) / 2 + 10;
      el('line', { x1: padre.x + padre.w, y1: yA, x2: asociada.x, y2: yA, stroke: COLORES.asociada, 'stroke-width': 1.5 }, svg);
      if (m.relacion) {
        const etiqueta = corto(m.relacion, 28);
        texto(svg, padre.x + padre.w + GAP_ASOC / 2, yA - 8, etiqueta, { centro: true, color: '#43474e' }).setAttribute('font-size', 11);
      }
    }

    [padre, ...hijas, interfaz].concat(asociada ? [asociada] : []).forEach(c => pintarCaja(svg, c));

    // Lista de verificación
    const hijasListas = hijas.filter(h => !h.pendiente && h.atributos.length).length;
    return [
      { ok: !!m.entidad_principal && padre.atributos.length > 0, texto: 'Clase padre abstracta con sus atributos' },
      { ok: !!met, texto: 'Método que redefinirán las clases hijas' },
      { ok: hijasListas >= 2, texto: 'Al menos dos clases hijas con atributos propios (' + hijasListas + ')' },
    ];
  }

  function pintarLista(lista, items) {
    if (!lista) return;
    lista.innerHTML = '';
    items.forEach(i => {
      const li = document.createElement('li');
      li.className = i.ok ? 'ok' : '';
      li.textContent = i.texto;
      lista.appendChild(li);
    });
  }

  /** Lee el modelo desde los campos del formulario. */
  function leerFormulario(form) {
    const v = n => (form.elements[n] ? form.elements[n].value : '');
    const m = { tipos: [] };
    ['entidad_principal', 'atributos_comunes', 'metodo_polimorfico', 'rel_nombre', 'rel_atributos', 'relacion']
      .forEach(k => { m[k] = v(k).trim(); });
    for (let i = 0; i < 4; i++) m.tipos.push({ nombre: v(`tipos[${i}][nombre]`).trim(), atributos: v(`tipos[${i}][atributos]`).trim() });
    return m;
  }

  function iniciar() {
    document.querySelectorAll('[data-diagrama]').forEach(cont => {
      const lista = document.querySelector(cont.dataset.lista || '#lista-diagrama');
      const formId = cont.dataset.formulario;
      if (formId) {
        const form = document.getElementById(formId);
        const actualizar = () => pintarLista(lista, dibujar(cont, leerFormulario(form)));
        let espera;
        form.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(actualizar, 120); });
        actualizar();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(actualizar);
      } else {
        const datos = document.getElementById(cont.dataset.modelo);
        const pintar = () => pintarLista(lista, dibujar(cont, JSON.parse(datos.textContent)));
        pintar();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(pintar);
      }
    });
  }

  // Botón para ampliar el diagrama a pantalla completa
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ampliar]');
    if (!b) return;
    const panel = b.closest('.tarjeta');
    const abierto = panel.classList.toggle('ampliado');
    b.textContent = abierto ? 'Cerrar' : 'Ampliar';
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.ampliado').forEach(p => {
      p.classList.remove('ampliado');
      const b = p.querySelector('[data-ampliar]');
      if (b) b.textContent = 'Ampliar';
    });
  });

  window.DiagramaClases = { dibujar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
