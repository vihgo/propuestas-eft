// Contenido de la guía para completar la propuesta.
// Es la única fuente: de aquí salen la página /guia de la plataforma y el manual en Word.
// Caso de ejemplo: Biblioteca Comunal (no se puede usar como proyecto).

const advertencia = {
  titulo: 'El caso de ejemplo no se puede usar como proyecto',
  texto: 'La biblioteca comunal sirve solo para mostrar qué tipo de respuesta se espera. Tu equipo debe proponer un negocio propio. Las propuestas que usen la biblioteca, o una copia de este ejemplo con otros nombres, serán rechazadas.',
};

const introduccion = 'Esta guía explica qué información necesitas para responder cada pregunta del formulario de propuesta. Para cada pregunta encontrarás qué se pide, por qué se pide, un ejemplo insuficiente y uno adecuado, y los errores más frecuentes. Los ejemplos usan un caso ficticio: la Biblioteca Comunal.';

// Cómo se usa la plataforma, de principio a fin
const pasos = [
  { titulo: 'Reúnete con tu compañero', texto: 'La propuesta es del equipo. Antes de entrar, acuerden el negocio y revisen juntos esta guía y la página «Qué se evaluará».' },
  { titulo: 'Entra a la plataforma', texto: 'Un solo integrante completa el formulario en nombre del equipo. En la portada presiona «Completar el formulario». No necesitas crear una cuenta.' },
  { titulo: 'Completa las secciones', texto: 'Responde con tus palabras. Mientras completas el modelo de clases, a la derecha se dibuja el diagrama: úsalo para revisar que todo calce. Si un campo queda mal, se marca en rojo al salir de él.' },
  { titulo: 'Acepta las condiciones y envía', texto: 'Al final marca la casilla que indica que la propuesta es el diseño básico del programa. El botón «Enviar propuesta» se activa cuando no quedan campos pendientes.' },
  { titulo: 'Guarda tu código', texto: 'Al enviar, la plataforma muestra un código de revisión, por ejemplo K7QM-2XPA. También llega por correo a ambos integrantes. Con ese código consultas y corriges la propuesta.' },
  { titulo: 'Espera la revisión', texto: 'El docente revisa la propuesta y les avisa por correo. Para consultar el estado, escribe el código en la portada, en «Consultar una propuesta».' },
];

const estados = [
  { estado: 'En revisión', clase: 'pendiente', significa: 'La propuesta llegó y espera la revisión del docente.', queHacer: 'Esperar. Si notas un error, puedes corregirla con tu código.' },
  { estado: 'Con observaciones', clase: 'observada', significa: 'Va bien encaminada, pero hay que ajustar algo.', queHacer: 'Lee el comentario, presiona «Corregir propuesta», haz los cambios y reenvía. Vuelve a quedar en revisión.' },
  { estado: 'Rechazada', clase: 'rechazada', significa: 'El caso o el modelo no permiten cumplir lo que pide el examen.', queHacer: 'Lee el comentario y replantea la propuesta. Se corrige y reenvía con el mismo código.' },
  { estado: 'Aprobada', clase: 'aprobada', significa: 'La propuesta cumple lo necesario para comenzar.', queHacer: 'Llega un ticket de aprobación por correo. Ya pueden comenzar el desarrollo; la propuesta ya no se puede editar.' },
];

// Sección por sección. Cada pregunta trae un ejemplo insuficiente, uno adecuado y la diferencia entre ambos.
const secciones = [
  {
    id: 'integrantes',
    titulo: 'Integrantes del equipo',
    queTePide: 'El nombre completo y el correo institucional de los dos integrantes.',
    porQue: 'Con estos datos el docente identifica al equipo, y a esos correos llegan los avisos de la revisión y el ticket de aprobación.',
    preguntas: [
      {
        pregunta: 'Correo institucional',
        insuficiente: 'ana.perez@gmail.com',
        adecuado: 'ana.perez@duocuc.cl',
        diferencia: 'Solo se aceptan correos que terminen en @duocuc.cl, y cada integrante debe usar el suyo.',
      },
    ],
    errores: ['Usar un correo personal.', 'Escribir el mismo correo para los dos integrantes.'],
  },
  {
    id: 'proyecto',
    numero: 1,
    titulo: 'El proyecto',
    queTePide: 'El negocio que elegiste, la necesidad que resolverá la aplicación y quién la usará.',
    porQue: 'El docente revisa que el caso permita demostrar todo lo que pide la rúbrica: una jerarquía de clases, una tabla con filtro, una segunda ventana y validaciones. Un caso demasiado simple no alcanza.',
    preguntas: [
      {
        pregunta: 'Describe el negocio',
        insuficiente: 'Una biblioteca.',
        adecuado: 'La Biblioteca Comunal presta libros, revistas y audiolibros a los vecinos inscritos como socios. Lleva un registro de su colección (título, año y datos propios de cada tipo de material) y de los préstamos de cada socio.',
        diferencia: 'La respuesta adecuada dice a qué se dedica el negocio y, sobre todo, qué información maneja. De esa información saldrán las clases y sus atributos.',
      },
      {
        pregunta: '¿Qué necesidad resolverá la aplicación?',
        insuficiente: 'Gestionar los datos de la biblioteca.',
        adecuado: 'Los préstamos se anotan a mano en un cuaderno. La encargada no sabe qué materiales están atrasados, le cuesta saber si un título está disponible y calcula las multas a mano, con errores.',
        diferencia: '«Gestionar datos» sirve para cualquier negocio. La respuesta adecuada describe un problema concreto que la aplicación va a resolver.',
      },
      {
        pregunta: '¿Quién usará la aplicación?',
        insuficiente: 'Los usuarios.',
        adecuado: 'La encargada de préstamos: registra materiales, busca títulos y revisa qué está atrasado.',
        diferencia: 'Nombra el cargo o rol de una persona real y lo que hará con la aplicación. Eso ayuda a definir las ventanas y las acciones.',
      },
    ],
    errores: [
      'Elegir un negocio sin un elemento principal que tenga distintos tipos.',
      'Describir el negocio sin decir qué información registra.',
      'Repetir la misma idea en «negocio» y en «necesidad».',
    ],
  },
  {
    id: 'modelo',
    numero: 2,
    titulo: 'Modelo de clases',
    queTePide: 'La clase padre con sus atributos, el método que cada clase hija redefinirá y entre dos y cuatro clases hijas con sus atributos propios.',
    porQue: 'Es la base de la evaluación EA1 y de la defensa individual: herencia, clase abstracta y polimorfismo. El diagrama que se dibuja mientras escribes te muestra si el modelo tiene sentido.',
    nota: 'La clase padre siempre es abstracta: representa el concepto general y nunca se crean objetos de ella, solo de sus clases hijas.',
    preguntas: [
      {
        pregunta: 'Nombre de la clase padre',
        insuficiente: 'Biblioteca',
        adecuado: 'Material',
        diferencia: '«Biblioteca» es el negocio, no lo que se registra. La clase padre es el elemento principal que maneja el negocio y que se presenta en distintos tipos: libros, revistas y audiolibros son materiales.',
      },
      {
        pregunta: 'Atributos comunes de la clase padre',
        insuficiente: 'datos del material',
        adecuado: 'codigo: String\ntitulo: String\nanio: int\ndisponible: boolean',
        diferencia: 'Un atributo por línea, con su tipo de dato. Solo van los que comparten todas las clases hijas; lo propio de cada tipo va en la clase hija.',
      },
      {
        pregunta: 'Método que cada clase hija redefinirá',
        insuficiente: 'mostrarDatos()',
        adecuado: 'calcularMulta(diasAtraso)',
        diferencia: '«mostrarDatos()» solo imprime información y no cambia el comportamiento. El método redefinido debe producir un resultado distinto según el tipo, que el usuario pueda ver.',
      },
      {
        pregunta: 'Clases hijas: qué hace distinto en el método redefinido',
        insuficiente: 'Libro: «lo calcula a su manera». Revista: «lo calcula a su manera».',
        adecuado: 'Libro: cobra $300 por cada día de atraso.\nRevista: cobra $150 por día, porque su plazo de préstamo es más corto.\nAudiolibro: cobra $500 por día, porque el equipo de audio es más caro.',
        diferencia: 'Debe quedar claro qué resultado distinto da el método en cada clase hija. Ese es el polimorfismo que tendrás que explicar en la defensa.',
      },
    ],
    interfaz: {
      titulo: 'La interfaz no se define ahora',
      texto: 'El formulario solo te recuerda que el programa tendrá al menos una interfaz que alguna clase implementará. La definirás al desarrollar. En la biblioteca, por ejemplo, podría existir una interfaz Prestable que implementan Libro y Audiolibro, pero no Revista, porque las revistas solo se leen en sala. Así una capacidad común queda expresada sin depender de la herencia.',
    },
    errores: [
      'Usar el nombre del negocio como clase padre.',
      'Poner atributos propios de un tipo (por ejemplo, autor) en la clase padre.',
      'Clases hijas que no se diferencian en nada.',
      'Un método redefinido cuyo resultado es igual en todas las clases hijas.',
    ],
  },
  {
    id: 'registro',
    numero: 3,
    titulo: 'Registro opcional',
    queTePide: 'Si tu modelo tiene otra clase que se relaciona con la clase padre, su nombre, sus atributos y cómo se relaciona. Esta sección no es obligatoria.',
    porQue: 'La rúbrica valora que las clases colaboren entre sí. Registrar la clase asociada muestra esa relación en el diagrama.',
    preguntas: [
      {
        pregunta: '¿Cómo se relaciona con la clase padre?',
        insuficiente: 'Están relacionados.',
        adecuado: 'Un socio puede tener muchos materiales prestados.',
        diferencia: 'Indica quién se relaciona con quién y cuántos. Eso define la relación en el diagrama y, más adelante, en la base de datos.',
      },
    ],
    errores: ['Registrar como clase asociada una de las clases hijas.', 'Escribir el nombre de la clase asociada sin indicar la relación.'],
  },
  {
    id: 'interfaz',
    numero: 4,
    titulo: 'Interfaz gráfica',
    queTePide: 'Lo que verá y podrá hacer el usuario: la tabla principal, el filtro, la segunda ventana y las validaciones.',
    porQue: 'Corresponde a la evaluación EA2: tabla con filtro dinámico, ventana secundaria y validaciones con mensajes claros.',
    nota: 'El filtro funciona mientras el usuario escribe, sin botón «Buscar»: cada letra reduce las filas que muestra la tabla. Si el campo queda vacío, vuelven a aparecer todas.',
    preguntas: [
      {
        pregunta: 'Columnas de la tabla principal',
        insuficiente: 'Todos los datos.',
        adecuado: 'Código, título, tipo de material, año y si está disponible.',
        diferencia: 'Nombra columnas concretas. No hace falta mostrar todos los atributos, sino los que ayudan al usuario a encontrar y reconocer cada registro.',
      },
      {
        pregunta: '¿Por qué campos de la tabla se podrá filtrar?',
        insuficiente: 'Por todo.',
        adecuado: 'Por título y por código.',
        diferencia: 'Elige los campos por los que el usuario realmente buscaría. La encargada busca un material por su título o por el código de la etiqueta.',
      },
      {
        pregunta: '¿Qué permitirá realizar la segunda ventana?',
        insuficiente: 'Agregar.',
        adecuado: 'Registrar un material nuevo o editar uno existente. Al guardar, la ventana se cierra y la tabla principal muestra el cambio.',
        diferencia: 'Explica qué hará el usuario en esa ventana y qué pasa con la ventana principal al terminar.',
      },
      {
        pregunta: 'Validaciones que aplicarán a los datos ingresados',
        insuficiente: 'Se validarán los datos.',
        adecuado: 'El título no puede quedar vacío.\nEl año debe ser un número entre 1450 y el año actual («Ingresa un año válido»).\nEl código no puede repetirse («Ya existe un material con ese código»).',
        diferencia: 'Cada validación dice qué dato se rechaza y con qué mensaje se le avisa al usuario.',
      },
    ],
    errores: ['Proponer un filtro con botón «Buscar».', 'Una segunda ventana que solo muestra un mensaje.', 'Validaciones sin el mensaje que verá el usuario.'],
  },
  {
    id: 'extra',
    numero: 5,
    titulo: 'Comentarios',
    queTePide: 'Cualquier cosa que el docente deba saber y que no cupo en las otras preguntas. Es opcional.',
    porQue: 'Sirve para aclarar dudas o ideas adicionales antes de que el docente revise.',
    preguntas: [
      {
        pregunta: 'Algo más que el docente deba saber',
        insuficiente: 'Nada.',
        adecuado: 'Nos gustaría que la tabla marque en rojo los materiales atrasados. ¿Es adecuado agregarlo?',
        diferencia: 'Si no tienes nada que agregar, deja el campo vacío. Si tienes una idea o una duda, este es el lugar.',
      },
    ],
    errores: [],
  },
  {
    id: 'enviar',
    titulo: 'Antes de enviar',
    queTePide: 'Aceptar que la propuesta es el diseño básico del programa.',
    porQue: 'La propuesta no determina el resultado final. El proyecto puede crecer durante el desarrollo, y la nota se obtiene con la rúbrica al evaluar el programa entregado y la defensa.',
    preguntas: [],
    errores: ['Buscar el botón «Enviar» sin marcar la casilla: se activa solo cuando está marcada y no quedan campos pendientes.'],
  },
];

// Propuesta completa de ejemplo (misma forma que los datos del formulario)
const ejemplo = {
  integrantes: [
    { nombre: 'Ana Pérez Rojas', correo: 'ana.perez@duocuc.cl' },
    { nombre: 'Luis Soto Muñoz', correo: 'luis.soto@duocuc.cl' },
  ],
  nombre_proyecto: 'BiblioComunal',
  seccion: 'La sección de tu curso',
  descripcion: 'La Biblioteca Comunal presta libros, revistas y audiolibros a los vecinos inscritos como socios. Lleva un registro de su colección (título, año y datos propios de cada tipo de material) y de los préstamos de cada socio.',
  problema: 'Los préstamos se anotan a mano en un cuaderno. La encargada no sabe qué materiales están atrasados, le cuesta saber si un título está disponible y calcula las multas a mano, con errores.',
  usuarios: 'La encargada de préstamos: registra materiales, busca títulos y revisa qué está atrasado.',
  entidad_principal: 'Material',
  atributos_comunes: 'codigo: String\ntitulo: String\nanio: int\ndisponible: boolean',
  metodo_polimorfico: 'calcularMulta(diasAtraso)',
  tipos: [
    { nombre: 'Libro', atributos: 'autor: String\npaginas: int', comportamiento: 'Cobra $300 por cada día de atraso.' },
    { nombre: 'Revista', atributos: 'numeroEdicion: int\nmes: String', comportamiento: 'Cobra $150 por día, porque su plazo de préstamo es más corto.' },
    { nombre: 'Audiolibro', atributos: 'narrador: String\nduracionMinutos: int', comportamiento: 'Cobra $500 por día, porque el equipo de audio es más caro.' },
  ],
  rel_nombre: 'Socio',
  rel_atributos: 'rut: String\nnombre: String\ntelefono: String',
  relacion: 'Un socio puede tener muchos materiales prestados',
  columnas_tabla: 'Código, título, tipo de material, año y si está disponible.',
  criterio_filtro: 'Por título y por código.',
  segunda_ventana: 'Registrar un material nuevo o editar uno existente. Al guardar, la ventana se cierra y la tabla principal muestra el cambio.',
  validaciones: 'El título no puede quedar vacío.\nEl año debe ser un número entre 1450 y el año actual («Ingresa un año válido»).\nEl código no puede repetirse («Ya existe un material con ese código»).',
  comentarios: 'Nos gustaría que la tabla marque en rojo los materiales atrasados. ¿Es adecuado agregarlo?',
};

module.exports = { advertencia, introduccion, pasos, estados, secciones, ejemplo };
