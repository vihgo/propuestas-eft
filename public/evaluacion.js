// Evaluación del Examen Transversal: descripciones de nivel, totales en vivo y reglas de la defensa.
(function () {
  'use strict';
  var fmt = function (x) { return (Math.round(x * 10) / 10).toLocaleString('es-CL', { maximumFractionDigits: 1 }); };
  var NIVELES = [[100, 'Muy buen desempeño'], [80, 'Buen desempeño'], [60, 'Desempeño aceptable'], [30, 'Desempeño incipiente'], [0, 'Desempeño no logrado']];

  // ---------------------------------------------------------------- importar pre-informe desde archivo
  document.querySelectorAll('input[type=file][data-destino]').forEach(function (input) {
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var destino = document.getElementById(input.dataset.destino);
      var nombre = input.parentNode.querySelector('.archivo-nombre');
      var lector = new FileReader();
      lector.onload = function () {
        destino.value = lector.result;
        if (nombre) nombre.textContent = f.name + ' · listo para importar';
      };
      lector.readAsText(f, 'utf-8');
    });
  });

  // Reevaluar el encargo descarta lo registrado: se confirma antes de enviar
  document.querySelectorAll('.form-importar').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      var m = f.querySelector('input[name=modo]:checked');
      if (m && m.value === 'reevaluar' && !window.confirm('Se descartarán los niveles, comentarios y la condición mínima que registraste en el encargo, y se aplicarán los del nuevo pre-informe. La defensa no cambia. ¿Continuar?')) e.preventDefault();
    });
  });

  // ---------------------------------------------------------------- selector de nivel
  /** Logro elegido en un selector (número entre 0 y 100) o null. */
  function logroDe(bloque) {
    var r = bloque.querySelector('input[type=radio]:checked');
    if (!r) return null;
    if (r.value !== 'otro') return Number(r.value);
    var v = parseFloat(String(bloque.querySelector('.nivel-otro input').value).replace(',', '.'));
    return isFinite(v) && v >= 0 && v <= 100 ? v : null;
  }

  function describir(bloque) {
    var salida = bloque.querySelector('.nivel-descripcion');
    var r = bloque.querySelector('input[type=radio]:checked');
    bloque.classList.toggle('con-otro', !!r && r.value === 'otro');
    var logro = logroDe(bloque);
    if (logro == null) {
      salida.innerHTML = '<span class="tenue">' + (r && r.value === 'otro' ? 'Escribe el porcentaje de logro.' : 'Selecciona un nivel para ver su descripción en la pauta.') + '</span>';
      return;
    }
    var k = 0;
    while (k < NIVELES.length - 1 && logro < NIVELES[k][0]) k++;
    var radios = bloque.querySelectorAll('input[type=radio][data-desc]');
    var desc = radios[k] ? radios[k].dataset.desc : '';
    var libre = r.value === 'otro';
    salida.innerHTML = '';
    var fuerte = document.createElement('strong');
    fuerte.textContent = NIVELES[k][1] + (libre ? ' (valor libre: ' + fmt(logro) + '%)' : '') + '. ';
    salida.appendChild(fuerte);
    salida.appendChild(document.createTextNode(desc));
  }

  var bloques = Array.prototype.slice.call(document.querySelectorAll('.nivel-logro'));
  bloques.forEach(function (b) {
    describir(b);
    b.addEventListener('change', function () { describir(b); recalcular(); });
    b.querySelector('.nivel-otro input').addEventListener('input', function () {
      var otro = b.querySelector('input[value=otro]');
      if (otro && !otro.checked) otro.checked = true;
      describir(b);
      recalcular();
    });
  });

  // ---------------------------------------------------------------- encargo
  var formEncargo = document.getElementById('form-encargo');
  function recalcularEncargo() {
    var total = 0, evaluados = 0, n = 0;
    formEncargo.querySelectorAll('.nivel-logro').forEach(function (b) {
      n++;
      var l = logroDe(b);
      if (l != null) { evaluados++; total += Number(b.dataset.peso) * l / 100; }
    });
    var cond = formEncargo.querySelector('input[name=condicion]:checked');
    var noCumple = cond && cond.value === 'no_cumple';
    var maximo = Number(formEncargo.querySelector('.resumen-ev').dataset.total);
    var poner = function (k, v) { var el = formEncargo.querySelector('[data-salida=' + k + ']'); if (el) el.textContent = v; };
    poner('porcentaje', noCumple ? '—' : fmt(total / maximo * 100));
    poner('puntos', fmt(noCumple ? 0 : total));
    poner('evaluados', noCumple ? n : evaluados);
    var barra = formEncargo.querySelector('[data-salida=barra]');
    if (barra) barra.style.width = Math.round((noCumple ? n : evaluados) / n * 100) + '%';
    var aviso = formEncargo.querySelector('.aviso-no-cumple');
    if (aviso) aviso.hidden = !noCumple;
    formEncargo.classList.toggle('no-cumple', !!noCumple);
  }

  // ---------------------------------------------------------------- defensa
  var formDefensa = document.getElementById('form-defensa');

  function estudiantes() { return formDefensa ? Array.prototype.slice.call(formDefensa.querySelectorAll('.estudiante')) : []; }

  function aplicarAspecto(sec) {
    var a = sec.querySelector('.aspecto input:checked');
    var aspecto = a ? a.value : '';
    var todos = aspecto === 'TODOS';
    sec.querySelectorAll('.bloque-aspecto').forEach(function (b) {
      var expuesto = todos || (aspecto && b.dataset.aspecto === aspecto);
      b.classList.toggle('es-expuesto', !!expuesto);
      b.classList.toggle('es-todos', todos);
      b.classList.toggle('con-pregunta', !!aspecto && !expuesto);
    });
    sec.classList.toggle('ausente', sec.querySelector('.marca-ausente').checked);
    sec.classList.toggle('excluido', sec.querySelector('.marca-excluir').checked);
  }

  function preguntaElegida(b) {
    var r = b.querySelector('.preguntas input[type=radio]:checked');
    if (!r) return false;
    if (r.value !== 'otra') return true;
    return !!b.querySelector('.pregunta-otra textarea').value.trim();
  }

  function recalcularDefensa() {
    var secs = estudiantes();
    secs.forEach(function (sec) {
      var n = sec.dataset.n;
      var ausente = sec.querySelector('.marca-ausente').checked;
      var a = sec.querySelector('.aspecto input:checked');
      var total = 0, completo = !!a || ausente;
      sec.querySelectorAll('.nivel-logro').forEach(function (b) {
        var l = logroDe(b);
        if (l == null) completo = false; else total += Number(b.dataset.peso) * l / 100;
      });
      if (a && a.value !== 'TODOS') {
        sec.querySelectorAll('.bloque-aspecto').forEach(function (b) {
          if (b.dataset.aspecto !== a.value && !preguntaElegida(b)) completo = false;
        });
      }
      if (ausente) { total = 0; completo = true; }
      var excluido = sec.querySelector('.marca-excluir').checked;
      var pct = document.querySelector('[data-salida="pct-' + n + '"]');
      if (pct) pct.textContent = excluido ? 'Excluido' : fmt(total / 60 * 100) + '%';
      var chip = sec.querySelector('[data-salida="estado-' + n + '"]');
      if (chip) {
        chip.textContent = excluido ? 'Excluido' : completo ? 'Completa' : 'Pendiente';
        chip.className = 'chip-ind ' + (completo && !excluido ? 'chip-ind-listo' : 'chip-ind-pendiente');
      }
      var tab = document.getElementById('tab-estudiante-' + n);
      if (tab) {
        // Mientras tenga errores del último guardado, el selector lo sigue avisando
        if (!tab.classList.contains('con-error')) {
          tab.querySelector('[data-salida="sel-' + n + '"]').textContent = excluido ? 'Excluido' : ausente ? 'No se presentó'
            : completo ? 'Completa · ' + fmt(total / 60 * 100) + '%' : 'Pendiente';
        }
        tab.classList.toggle('es-completo', completo && !excluido);
        tab.classList.toggle('es-excluido', excluido);
      }
    });
    // Marca las preguntas que ya usaste con otro integrante para no repetirlas
    secs.forEach(function (sec) {
      sec.querySelectorAll('.pregunta-opcion[data-indice]').forEach(function (op) {
        var indicador = op.closest('.bloque-aspecto').dataset.aspecto;
        var con = secs.filter(function (otro) {
          // Solo cuenta quien usa el mismo pre-informe (grupo o entrega individual)
          if (otro === sec || otro.dataset.fuente !== sec.dataset.fuente) return false;
          var b = otro.querySelector('.bloque-aspecto[data-aspecto="' + indicador + '"]');
          var r = b && b.querySelector('.preguntas input[type=radio]:checked');
          return r && r.value === op.dataset.indice;
        }).map(function (otro) { return otro.dataset.nombre; });
        op.querySelector('[data-usada]').textContent = con.length ? 'Ya la usaste con ' + con.join(' y ') : '';
        op.classList.toggle('usada', con.length > 0);
      });
    });
  }

  if (formDefensa) {
    estudiantes().forEach(function (sec) {
      aplicarAspecto(sec);
      sec.addEventListener('change', function (e) {
        var tab = document.getElementById('tab-estudiante-' + sec.dataset.n);
        if (tab) tab.classList.remove('con-error');
        if (e.target.closest('.aspecto') || e.target.classList.contains('marca-ausente') || e.target.classList.contains('marca-excluir')) aplicarAspecto(sec);
        if (e.target.closest('.pregunta-otra') && e.target.type === 'radio') {
          var t = e.target.closest('.pregunta-otra').querySelector('textarea');
          if (t) t.focus();
        }
        recalcular();
      });
      sec.querySelectorAll('.pregunta-otra textarea').forEach(function (t) {
        t.addEventListener('input', function () {
          var r = t.closest('.pregunta-otra').querySelector('input[type=radio]');
          if (t.value.trim() && !r.checked) r.checked = true;
          recalcular();
        });
      });
    });
  }

  // ---------------------------------------------------------------- un estudiante a la vez
  if (formDefensa && formDefensa.querySelector('.selector-estudiantes')) {
    var selector = formDefensa.querySelector('.selector-estudiantes');
    var tabs = Array.prototype.slice.call(selector.querySelectorAll('[role=tab]'));
    var campoActual = document.getElementById('estudiante-actual');
    var barra = document.querySelector('.barra');

    function seleccionar(n, opciones) {
      opciones = opciones || {};
      n = Math.max(0, Math.min(tabs.length - 1, n));
      estudiantes().forEach(function (sec) { sec.classList.toggle('activo', Number(sec.dataset.n) === n); });
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', String(k === n));
        t.tabIndex = k === n ? 0 : -1;
      });
      formDefensa.querySelectorAll('.resumen-estudiantes li').forEach(function (li) { li.classList.toggle('activa', Number(li.dataset.fila) === n); });
      campoActual.value = n;
      try {
        var u = new URL(location.href);
        u.searchParams.set('e', n);
        u.hash = '';
        history.replaceState(null, '', u);
      } catch (e) { /* sin History API: no pasa nada */ }
      if (opciones.enfocar) tabs[n].focus();
      // Si bajaste en la ficha anterior, vuelve al inicio del estudiante elegido
      var tope = (barra ? barra.offsetHeight : 0) + 8;
      var y = selector.parentNode.getBoundingClientRect().top;
      if (opciones.desplazar !== false && y < tope) window.scrollBy({ top: y - tope, behavior: 'auto' });
    }

    formDefensa.classList.add('un-estudiante');
    selector.hidden = false;
    var inicial = Number(formDefensa.dataset.actual) || 0;
    var m = /^#estudiante-(\d+)$/.exec(location.hash);
    if (m) inicial = Number(m[1]);
    seleccionar(inicial, { desplazar: false });

    formDefensa.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ir]');
      if (!b) return;
      e.preventDefault();
      seleccionar(Number(b.dataset.ir), { enfocar: b.getAttribute('role') === 'tab' });
    });
    selector.addEventListener('keydown', function (e) {
      var k = tabs.indexOf(document.activeElement);
      if (k < 0) return;
      var destino = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (destino == null) return;
      e.preventDefault();
      seleccionar((destino + tabs.length) % tabs.length, { enfocar: true });
    });
  }

  function recalcular() {
    if (formEncargo) recalcularEncargo();
    if (formDefensa) recalcularDefensa();
  }
  if (formEncargo) formEncargo.addEventListener('change', function (e) { if (e.target.name === 'condicion') recalcular(); });
  recalcular();

  // ---------------------------------------------------------------- aviso de cambios sin guardar
  [formEncargo, formDefensa].forEach(function (f) {
    if (!f) return;
    var sucio = false, enviando = false;
    f.addEventListener('input', function () { sucio = true; });
    f.addEventListener('change', function () { sucio = true; });
    f.addEventListener('submit', function () { enviando = true; });
    window.addEventListener('beforeunload', function (e) {
      if (sucio && !enviando) { e.preventDefault(); e.returnValue = ''; }
    });
  });
})();

// Visor de capturas de la interfaz
(function () {
  var visor = document.querySelector('.visor');
  if (!visor || typeof visor.showModal !== 'function') return;
  var enlaces = Array.prototype.slice.call(document.querySelectorAll('.galeria-enlace'));
  var actual = 0;
  function mostrar(k) {
    actual = (k + enlaces.length) % enlaces.length;
    var a = enlaces[actual];
    visor.querySelector('img').src = a.href;
    visor.querySelector('img').alt = a.querySelector('img').alt;
    visor.querySelector('.visor-texto').textContent = a.parentNode.querySelector('figcaption').textContent.trim();
    if (!visor.open) visor.showModal();
  }
  enlaces.forEach(function (a, k) {
    a.addEventListener('click', function (e) { e.preventDefault(); mostrar(k); });
  });
  visor.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-cerrar') || e.target === visor) visor.close();
    var m = e.target.getAttribute('data-mover');
    if (m) mostrar(actual + Number(m));
  });
  visor.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') mostrar(actual + 1);
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
  });
})();
