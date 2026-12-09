// Definición del formulario de propuesta.
// Para cambiar una pregunta basta con editar este archivo: la vista y la validación se construyen desde aquí.
const config = require('./config');

const MIN_TIPOS = 2;
const MAX_TIPOS = 4;
const INTEGRANTES = 2;

const SECCIONES = [
  {
    id: 'proyecto',
    titulo: 'El proyecto',
    ayuda: 'Presenta el caso que desarrollará el equipo: el negocio, la necesidad que resolverá la aplicación y quién la usará. Con esto el docente verifica que el caso permite cumplir lo que pide la rúbrica.',
    nota: {
      titulo: '¿Qué caso elegir?',
      texto: 'Puede ser un negocio real o inventado. Conviene que tenga un elemento principal que se presente en distintos tipos (por ejemplo, materiales de una biblioteca que pueden ser libros o revistas) y que el usuario necesite registrar, buscar, editar y eliminar esos datos.',
    },
    campos: [
      { k: 'nombre_proyecto', label: 'Nombre del proyecto', tipo: 'text', max: 80, req: true, placeholder: 'Ej: BiblioGestión', ayuda: 'Un nombre breve que identifique la aplicación del equipo.' },
      { k: 'seccion', label: 'Sección', tipo: 'seccion', req: true, ayuda: 'La sección del curso a la que pertenece el equipo.' },
      { k: 'descripcion', label: 'Describe el negocio', tipo: 'textarea', max: 1200, req: true, ayuda: 'Indica qué organización es, a qué se dedica y qué información maneja: qué registros lleva (por ejemplo, productos, clientes o préstamos) y qué datos guarda de cada uno.' },
      { k: 'problema', label: '¿Qué necesidad resolverá la aplicación?', tipo: 'textarea', max: 800, req: true, ayuda: 'Explica qué tarea del negocio se hará con la aplicación y por qué la necesitan. Por ejemplo: llevar el registro de préstamos que hoy se anota en un cuaderno y encontrarlos rápido.' },
      { k: 'usuarios', label: '¿Quién usará la aplicación?', tipo: 'text', max: 200, req: true, placeholder: 'Ej: el encargado de bodega', ayuda: 'Indica el cargo o rol de la persona que la usará en el día a día y qué hará con ella.' },
    ],
  },
  {
    id: 'modelo',
    titulo: 'Modelo de clases (EA1)',
    ayuda: 'A medida que completes esta sección, el diagrama de clases se irá dibujando.',
    nota: {
      titulo: 'Recuerda: la clase padre es abstracta',
      texto: 'Representa el concepto general de tu negocio y no se crean objetos directamente de ella: solo de sus clases hijas. Por eso debe declarar al menos un método que cada clase hija redefinirá con un comportamiento distinto.',
    },
    campos: [
      { k: 'entidad_principal', label: 'Nombre de la clase padre (abstracta)', tipo: 'text', max: 60, req: true, placeholder: 'Ej: Material', diagrama: true },
      { k: 'atributos_comunes', label: 'Atributos comunes de la clase padre', tipo: 'textarea', max: 600, req: true, filas: 4, ayuda: 'Uno por línea, con su tipo de dato. Ej: titulo: String', diagrama: true },
      { k: 'metodo_polimorfico', label: 'Método que cada clase hija redefinirá', tipo: 'text', max: 80, req: true, placeholder: 'Ej: calcularFechaDevolucion()', ayuda: 'Es el método abstracto de la clase padre: cada hija lo implementa a su manera.', diagrama: true },
      { k: 'tipos', label: 'Clases hijas', tipo: 'tipos', req: true },
      {
        tipo: 'recordatorio',
        titulo: 'Recuerda: tu programa debe incluir una interfaz',
        parrafos: [
          ['', 'No necesitas definirla ahora, pero tu diseño debe considerarla: el programa tendrá al menos una interfaz y una de tus clases deberá implementarla.'],
          ['¿Por qué?', 'Una interfaz es un contrato. Indica qué métodos debe tener una clase, pero no cómo se realizan. Así, clases distintas pueden comprometerse a cumplir una misma capacidad aunque no estén relacionadas por herencia.'],
          ['¿Para qué?', 'Permite que el resto del programa trabaje con lo que un objeto sabe hacer y no con su clase concreta. Separa el qué del cómo y facilita agregar o cambiar clases sin modificar el código que las usa.'],
          ['Al desarrollar', 'piensa qué capacidad común de tu negocio conviene expresar como interfaz; por ejemplo, algo que se puede prestar, calcular o validar.'],
        ],
      },
    ],
  },
  {
    id: 'registro',
    titulo: 'Registro opcional',
    ayuda: 'Si tu modelo incluye otra clase asociada a la clase padre (por ejemplo, un Socio que pide préstamos), puedes registrarla aquí. No es obligatorio.',
    campos: [
      { k: 'rel_nombre', label: 'Nombre de la clase asociada', tipo: 'text', max: 60, req: false, placeholder: 'Ej: Socio', diagrama: true },
      { k: 'rel_atributos', label: 'Atributos de la clase asociada', tipo: 'textarea', max: 400, req: false, filas: 3, ayuda: 'Uno por línea, con su tipo de dato.', diagrama: true },
      { k: 'relacion', label: '¿Cómo se relaciona con la clase padre?', tipo: 'text', max: 120, req: false, placeholder: 'Ej: un socio tiene muchos materiales prestados', diagrama: true },
    ],
  },
  {
    id: 'interfaz',
    titulo: 'Interfaz gráfica (EA2)',
    ayuda: 'Describe lo que verá y podrá hacer el usuario. No es necesario incluir diseños.',
    nota: {
      titulo: '¿Cómo debe funcionar el filtrado?',
      texto: 'Sobre la tabla habrá un campo de búsqueda. Cada vez que el usuario escribe o borra una letra, la tabla muestra solo las filas que coinciden con ese texto, sin presionar un botón "Buscar". Si el campo queda vacío, vuelven a aparecer todas las filas. Por ejemplo: al escribir "ana", la tabla muestra solo los registros cuyo nombre o RUT contienen "ana". Más abajo debes indicar por qué campos de la tabla se podrá filtrar.',
    },
    campos: [
      { k: 'columnas_tabla', label: 'Columnas de la tabla principal', tipo: 'textarea', max: 500, req: true, filas: 3 },
      { k: 'criterio_filtro', label: '¿Por qué campos de la tabla se podrá filtrar?', ayuda: 'Indica las columnas en las que se buscará lo que escriba el usuario.', tipo: 'text', max: 300, req: true, placeholder: 'Ej: título y nombre del socio' },
      { k: 'segunda_ventana', label: '¿Qué permitirá realizar la segunda ventana?', tipo: 'textarea', max: 600, req: true, filas: 3, ayuda: 'La aplicación tendrá una ventana secundaria que se abre desde la principal. Explica para qué la usará el usuario.' },
      { k: 'validaciones', label: 'Validaciones que aplicarán a los datos ingresados', tipo: 'textarea', max: 600, req: true, filas: 3, ayuda: 'Qué datos se rechazarán y con qué mensaje. Ej: el año debe ser un número entre 1900 y el año actual.' },
    ],
  },
  {
    id: 'extra',
    titulo: 'Comentarios',
    campos: [
      { k: 'comentarios', label: 'Algo más que el docente deba saber (opcional)', tipo: 'textarea', max: 800, req: false },
    ],
  },
];

// Solo se aceptan correos institucionales
const DOMINIO_CORREO = 'duocuc.cl';
const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const correoInstitucional = c => RE_CORREO.test(c) && c.endsWith('@' + DOMINIO_CORREO);

const limpiar = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max || 2000) : '');

/** Construye un objeto vacío para el formulario nuevo. */
function vacio() {
  const datos = { integrantes: [], tipos: [] };
  for (let i = 0; i < INTEGRANTES; i++) datos.integrantes.push({ nombre: '', correo: '' });
  for (let i = 0; i < MAX_TIPOS; i++) datos.tipos.push({ nombre: '', atributos: '', comportamiento: '' });
  SECCIONES.forEach(s => s.campos.forEach(c => { if (c.k && c.tipo !== 'tipos') datos[c.k] = ''; }));
  datos.acepta = '';
  return datos;
}

/** Normaliza los datos recibidos y devuelve { datos, errores }. */
function validar(body) {
  const errores = {};
  const datos = {};

  // Integrantes
  const integrantesIn = Array.isArray(body.integrantes) ? body.integrantes : Object.values(body.integrantes || {});
  datos.integrantes = [];
  for (let i = 0; i < INTEGRANTES; i++) {
    const it = integrantesIn[i] || {};
    const m = { nombre: limpiar(it.nombre, 100), correo: limpiar(it.correo, 120).toLowerCase() };
    if (!m.nombre) errores[`integrantes.${i}.nombre`] = 'Indica el nombre completo.';
    if (!m.correo) errores[`integrantes.${i}.correo`] = 'Indica el correo institucional.';
    else if (!RE_CORREO.test(m.correo)) errores[`integrantes.${i}.correo`] = 'Indica un correo válido.';
    else if (!correoInstitucional(m.correo)) errores[`integrantes.${i}.correo`] = `Usa el correo institucional, terminado en @${DOMINIO_CORREO}.`;
    datos.integrantes.push(m);
  }
  if (datos.integrantes[0].correo && datos.integrantes[0].correo === datos.integrantes[1].correo) {
    errores['integrantes.1.correo'] = 'Cada integrante debe tener su propio correo.';
  }

  // Campos simples
  SECCIONES.forEach(s => s.campos.forEach(c => {
    if (!c.k || c.tipo === 'tipos') return;
    const v = limpiar(body[c.k], c.max);
    datos[c.k] = v;
    if (c.req && !v) { errores[c.k] = 'Este campo es obligatorio.'; return; }
    if (c.tipo === 'seccion' && v && !config.secciones.includes(v)) errores[c.k] = 'Selecciona una sección de la lista.';
  }));

  // Registro opcional: si se completa algo, debe tener nombre y relación
  if ((datos.rel_atributos || datos.relacion) && !datos.rel_nombre) errores.rel_nombre = 'Indica el nombre de la clase o deja el registro vacío.';
  if (datos.rel_nombre && !datos.relacion) errores.relacion = 'Indica cómo se relaciona con la clase padre.';

  // Clases hijas
  const tiposIn = Array.isArray(body.tipos) ? body.tipos : Object.values(body.tipos || {});
  datos.tipos = [];
  for (let i = 0; i < MAX_TIPOS; i++) {
    const t = tiposIn[i] || {};
    datos.tipos.push({ nombre: limpiar(t.nombre, 60), atributos: limpiar(t.atributos, 500), comportamiento: limpiar(t.comportamiento, 500) });
  }
  datos.tipos.forEach((t, i) => {
    const algo = t.nombre || t.atributos || t.comportamiento;
    if (i < MIN_TIPOS || algo) {
      if (!t.nombre) errores[`tipos.${i}.nombre`] = 'Indica el nombre de la clase.';
      if (!t.atributos) errores[`tipos.${i}.atributos`] = 'Indica sus atributos propios.';
      if (!t.comportamiento) errores[`tipos.${i}.comportamiento`] = 'Explica qué hace distinto.';
    }
  });
  const nombres = datos.tipos.map(t => t.nombre.toLowerCase()).filter(Boolean);
  if (nombres.includes((datos.entidad_principal || '').toLowerCase())) errores.entidad_principal = 'La clase padre y las clases hijas deben tener nombres distintos.';
  nombres.forEach((n, i) => { if (nombres.indexOf(n) !== i) errores[`tipos.${i}.nombre`] = 'Este nombre ya se usó en otra clase hija.'; });

  // Aceptación de las condiciones de la propuesta
  datos.acepta = body.acepta === 'si' ? 'si' : '';
  if (!datos.acepta) errores.acepta = 'Debes aceptar las condiciones para enviar la propuesta.';

  return { datos, errores };
}

/** Clases hijas efectivamente completadas. */
const tiposCompletos = datos => (datos.tipos || []).filter(t => t.nombre);

/** Datos que necesita el diagrama de clases. */
function modeloDiagrama(datos) {
  const m = { tipos: (datos.tipos || []).map(t => ({ nombre: t.nombre || '', atributos: t.atributos || '' })) };
  ['entidad_principal', 'atributos_comunes', 'metodo_polimorfico', 'rel_nombre', 'rel_atributos', 'relacion']
    .forEach(k => { m[k] = datos[k] || ''; });
  return m;
}

module.exports = { SECCIONES, INTEGRANTES, DOMINIO_CORREO, MIN_TIPOS, MAX_TIPOS, vacio, validar, tiposCompletos, modeloDiagrama };
