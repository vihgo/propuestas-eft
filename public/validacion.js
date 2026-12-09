/* Validación en vivo del formulario de propuesta.
   Aplica las mismas reglas que el servidor: los errores aparecen cuando el alumno sale de un campo
   (o mientras corrige uno ya marcado) y el botón de envío queda desactivado hasta que todo sea válido.
   El servidor vuelve a validar al recibir la propuesta. */
(function () {
  'use strict';
  const form = document.getElementById('form-propuesta');
  if (!form) return;

  const boton = document.getElementById('boton-enviar');
  const resumen = document.getElementById('resumen-validacion');
  const casilla = document.getElementById('acepta');
  const obligatorios = JSON.parse(form.dataset.obligatorios || '[]');
  const MIN_TIPOS = Number(form.dataset.minTipos || 2);
  const MAX_TIPOS = Number(form.dataset.maxTipos || 4);
  const INTEGRANTES = Number(form.dataset.integrantes || 2);
  const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const DOMINIO = (form.dataset.dominioCorreo || 'duocuc.cl').toLowerCase();
  const OBLIGATORIO = 'Este campo es obligatorio.';

  const valor = n => (form.elements[n] ? String(form.elements[n].value).trim() : '');
  const tocados = new Set();
  let condicionesTocadas = false;

  // Los campos que el servidor ya marcó con error se consideran revisados.
  form.querySelectorAll('.campo.con-error[data-campo]').forEach(c => tocados.add(c.dataset.campo));

  /** Devuelve { nombreDelCampo: mensaje } con todos los errores actuales. */
  function revisar() {
    const err = {};

    // Integrantes
    const correos = [];
    for (let i = 0; i < INTEGRANTES; i++) {
      const nombre = `integrantes[${i}][nombre]`;
      const correo = `integrantes[${i}][correo]`;
      if (!valor(nombre)) err[nombre] = 'Indica el nombre completo.';
      const c = valor(correo).toLowerCase();
      if (!c) err[correo] = 'Indica el correo institucional.';
      else if (!RE_CORREO.test(c)) err[correo] = `Indica un correo válido. Ej: nombre.apellido@${DOMINIO}`;
      else if (!c.endsWith('@' + DOMINIO)) err[correo] = `Usa el correo institucional, terminado en @${DOMINIO}.`;
      else if (correos.includes(c)) err[correo] = 'Cada integrante debe tener su propio correo.';
      correos.push(c);
    }

    // Campos obligatorios de las secciones
    obligatorios.forEach(n => { if (!valor(n)) err[n] = OBLIGATORIO; });

    // Clases hijas: las primeras son obligatorias; las opcionales, solo si se empezaron a llenar
    const nombres = [];
    for (let i = 0; i < MAX_TIPOS; i++) {
      const k = campo => `tipos[${i}][${campo}]`;
      const t = { nombre: valor(k('nombre')), atributos: valor(k('atributos')), comportamiento: valor(k('comportamiento')) };
      if (i < MIN_TIPOS || t.nombre || t.atributos || t.comportamiento) {
        if (!t.nombre) err[k('nombre')] = 'Indica el nombre de la clase.';
        if (!t.atributos) err[k('atributos')] = 'Indica sus atributos propios.';
        if (!t.comportamiento) err[k('comportamiento')] = 'Explica qué hace distinto.';
      }
      if (t.nombre) {
        const n = t.nombre.toLowerCase();
        if (nombres.includes(n)) err[k('nombre')] = 'Este nombre ya se usó en otra clase hija.';
        nombres.push(n);
      }
    }
    const padre = valor('entidad_principal').toLowerCase();
    if (padre && nombres.includes(padre)) err.entidad_principal = 'La clase padre y las clases hijas deben tener nombres distintos.';

    // Registro opcional
    if ((valor('rel_atributos') || valor('relacion')) && !valor('rel_nombre')) err.rel_nombre = 'Indica el nombre de la clase o deja el registro vacío.';
    if (valor('rel_nombre') && !valor('relacion')) err.relacion = 'Indica cómo se relaciona con la clase padre.';

    return err;
  }

  function pintar() {
    const err = revisar();

    form.querySelectorAll('.campo[data-campo]').forEach(c => {
      const n = c.dataset.campo;
      const mostrar = tocados.has(n) && err[n];
      c.classList.toggle('con-error', !!mostrar);
      const apoyo = c.querySelector('.campo__apoyo');
      if (apoyo) {
        apoyo.textContent = mostrar ? err[n] : (apoyo.dataset.ayuda || '');
        apoyo.classList.toggle('campo__apoyo--error', !!mostrar);
      }
      const control = form.elements[n];
      if (control && control.setAttribute) {
        if (mostrar) control.setAttribute('aria-invalid', 'true');
        else control.removeAttribute('aria-invalid');
      }
    });

    // Condiciones
    const seccionCond = document.getElementById('sec-condiciones');
    const errCond = seccionCond && seccionCond.querySelector('.campo__apoyo--error');
    if (casilla.checked && errCond) errCond.remove();
    if (seccionCond) seccionCond.classList.toggle('con-error', condicionesTocadas && !casilla.checked);

    // Botón y resumen
    const pendientes = Object.keys(err).length;
    boton.disabled = pendientes > 0 || !casilla.checked;
    if (!resumen) return;
    if (pendientes > 0) {
      resumen.innerHTML = '';
      resumen.append(pendientes === 1 ? 'Falta 1 campo por completar o corregir. ' : `Faltan ${pendientes} campos por completar o corregir. `);
      const ir = document.createElement('button');
      ir.type = 'button';
      ir.className = 'boton boton-texto boton-chico';
      ir.textContent = 'Ver pendientes';
      ir.addEventListener('click', mostrarPendientes);
      resumen.append(ir);
    } else if (!casilla.checked) {
      resumen.textContent = 'Acepta las condiciones para enviar la propuesta.';
    } else {
      resumen.textContent = '';
    }
  }

  /** Marca todos los campos como revisados y lleva al primero con error. */
  function mostrarPendientes() {
    const err = revisar();
    Object.keys(err).forEach(n => tocados.add(n));
    pintar();
    const primero = form.querySelector('.campo.con-error');
    if (!primero) return;
    const detalles = primero.closest('details');
    if (detalles) detalles.open = true;
    primero.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const control = primero.querySelector('input, textarea, select');
    if (control) setTimeout(() => control.focus({ preventScroll: true }), 350);
  }

  const nombreDe = e => (e.target && e.target.name) || '';

  // Al salir de un campo se valida; mientras se escribe en uno ya revisado, se revalida en vivo.
  form.addEventListener('focusout', e => {
    const n = nombreDe(e);
    if (!n || n === 'acepta') return;
    tocados.add(n);
    pintar();
  });
  form.addEventListener('input', pintar);
  form.addEventListener('change', e => {
    const n = nombreDe(e);
    if (n === 'acepta') condicionesTocadas = true;
    else if (n) tocados.add(n);
    pintar();
  });

  // Último resguardo: si algo quedó inválido, no se envía.
  form.addEventListener('submit', e => {
    if (Object.keys(revisar()).length || !casilla.checked) {
      e.preventDefault();
      condicionesTocadas = true;
      mostrarPendientes();
    }
  });

  pintar();
})();
