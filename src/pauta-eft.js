// Pauta oficial del Examen Transversal DSY1102 (Instrucciones y Pauta EFT, versión estudiante).
// Generada desde el PDF: no editar los textos a mano sin revisar la pauta.
// niveles[0..4] = descripción para 100%, 80%, 60%, 30% y 0%.

module.exports = [
 {
  "codigo": "1.1.1",
  "nombre": "Paradigma orientado a objetos",
  "grupo": "EA1",
  "peso": 3,
  "descripcion": "Identifica y aplica el paradigma orientado a objetos en el diseño de la solución, utilizando clases con tipificación estática en todos los atributos y métodos, reflejando en el código las características que lo diferencian de otros paradigmas de programación.",
  "niveles": [
   "El código aplica el paradigma OOP con tipificación estática en todos los atributos y métodos; la solución usa exclusivamente clases como unidad de organización; el ciclo de compilación se respeta y no hay construcciones procedurales fuera de clases.",
   "El proyecto aplica el paradigma OOP en su mayor parte, con una inconsistencia menor: algún atributo sin tipificación explicita o alguna lógica que podría encapsularse mejor en una clase apropiada.",
   "El proyecto usa clases, pero mezcla construcciones que debilitan el paradigma: lógica dispersa fuera de clases o atributos sin encapsulamiento que acercan el código a un estilo procedural.",
   "La estructura evidencia confusión con el paradigma: clases vacías, lógica principal fuera de clases o ausencia de tipificación estática en la mayoría de los elementos.",
   "El código no aplica el paradigma orientado a objetos; la solución es procedural o no compila."
  ]
 },
 {
  "codigo": "1.2.1",
  "nombre": "Estructuras de control y métodos",
  "grupo": "EA1",
  "peso": 2,
  "descripcion": "Implementa estructuras de control condicionales y cíclicas para representar la lógica del caso de negocio elegido, organizando el comportamiento en métodos con parámetros tipados, tipo de retorno declarado y sobrecarga para modularizar el código de la solución.",
  "niveles": [
   "Las estructuras condicionales y cíclicas resuelven correctamente la lógica del caso; los métodos tienen firma completa con parámetros tipados y tipo de retorno declarado; existe al menos un caso de sobrecarga de método funcional.",
   "Las estructuras de control y los métodos están correctamente implementados, con una omisión: la sobrecarga no está presente o un método retorna un tipo genérico en lugar del tipo especifico.",
   "Las estructuras de control están implementadas pero la lógica no está modularizada en métodos: bloques repetidos en lugar de extraerse a métodos, o parámetros sin tipificación.",
   "Los métodos existen, pero no están correctamente definidos: faltan parámetros esenciales, tipos de retorno incorrectos o la lógica de control está incompleta para el caso.",
   "No se implementan estructuras de control ni métodos organizados; la lógica está ausente o el código no compila."
  ]
 },
 {
  "codigo": "1.3.1",
  "nombre": "Encapsulamiento y colaboración",
  "grupo": "EA1",
  "peso": 4,
  "descripcion": "Construye las clases del modelo con atributos privados tipados, constructores parametrizados y métodos de acceso, aplicando encapsulamiento y definiendo la colaboración entre objetos mediante referencias entre clases para modelar las entidades del caso de negocio elegido.",
  "niveles": [
   "Todas las clases del modelo tienen atributos privados tipados, constructores parametrizados y métodos de acceso completos; la colaboración entre objetos esta implementada mediante referencias entre clases del modelo.",
   "El encapsulamiento esta correctamente aplicado en la mayoría de las clases, con una omisión: algún atributo accesible directamente o falta el constructor parametrizado en una clase secundaria.",
   "Las clases existen, pero el encapsulamiento es parcial: algunos atributos son públicos, faltan métodos de acceso para varios atributos o la colaboración entre objetos no está implementada.",
   "Las clases tienen atributos sin encapsulamiento: atributos públicos, sin constructores o sin métodos de acceso, evidenciando aplicación básica sin criterio de diseño.",
   "No existen clases con encapsulamiento; las entidades se modelan sin modificadores de acceso o el código no compila."
  ]
 },
 {
  "codigo": "1.5.1",
  "nombre": "Polimorfismo y excepciones",
  "grupo": "EA1",
  "peso": 2,
  "descripcion": "Aplica polimorfismo mediante la redefinición de métodos en clases derivadas con comportamiento diferenciado observable, y captura excepciones especificas en los puntos donde pueden generarse para gestionar los errores esperados durante la ejecución del sistema.",
  "niveles": [
   "Al menos un método se redefine en una clase derivada con comportamiento diferenciado observable; el sistema captura excepciones especificas en los puntos donde pueden generarse y gestiona el error con mensaje o acción apropiada.",
   "El polimorfismo y el manejo de excepciones están implementados, con una omisión: solo se captura la excepción base genérica o la redefinición del método no produce comportamiento diferenciado observable.",
   "El polimorfismo existe, pero no se demuestra sobre colecciones de distintos subtipos; el manejo de excepciones está presente solo en algunos puntos, dejando otros sin protección.",
   "La redefinición de métodos existe sin diferencia de comportamiento respecto a la clase padre; el manejo de excepciones captura todos los errores con un bloque genérico sin distinción.",
   "No existe redefinición de métodos polimórfica ni manejo de excepciones; el sistema no demuestra uso de estas características o el código no compila."
  ]
 },
 {
  "codigo": "1.6.1",
  "nombre": "Colecciones",
  "grupo": "EA1",
  "peso": 3,
  "descripcion": "Emplea colecciones tipadas para almacenar, iterar y gestionar el conjunto de entidades del modelo, seleccionando la estructura de colección adecuada según los requisitos funcionales de la solución y aprovechando las operaciones de la API de la colección.",
  "niveles": [
   "El modelo utiliza colecciones tipadas para almacenar objetos del modelo; se usan operaciones de la API de la colección para agregar, recorrer y eliminar; la estructura de colección elegida es adecuada para los requisitos funcionales del caso.",
   "Las colecciones tipadas están correctamente implementadas, con una observación: la elección no es la óptima para el caso o el recorrido se realiza con índice cuando un iterador serio más apropiado.",
   "Se usan colecciones tipadas solo para almacenamiento; las operaciones de recorrido y eliminación se implementan manualmente en lugar de usar las operaciones de la API de la colección.",
   "Se intentan usar colecciones, pero sin parametrización de tipo o con tipo crudo, perdiendo la seguridad de tipo en tiempo de compilación.",
   "No se usan colecciones tipadas; las entidades se almacenan en arreglos sin tipo o no se gestiona ningún conjunto de entidades en el modelo."
  ]
 },
 {
  "codigo": "2.1.1",
  "nombre": "Configuración del proyecto",
  "grupo": "EA2",
  "peso": 2,
  "descripcion": "Configura el proyecto declarando las dependencias del framework de interfaz gráfica en el gestor de dependencias, el descriptor de modulo con las directivas de apertura y exportación requeridas, e implementando la clase de inicio que carga y muestra correctamente la vista principal.",
  "niveles": [
   "El descriptor de dependencias incluye las bibliotecas del framework de interfaz gráfica; el descriptor de modulo declara todos los opens y exports requeridos; la clase de inicio carga y muestra correctamente la vista principal al ejecutar el proyecto.",
   "El proyecto está configurado y ejecuta, con una omisión menor: falta un opens o exports en el módulo o la clase de inicio carga la vista con un ajuste que no impide la funcionalidad.",
   "El proyecto compila, pero la configuración es incompleta: faltan directivas de modulo que generan advertencias en ejecución o la clase de inicio no es la requerida por el framework.",
   "El proyecto tiene la dependencia declarada pero no compila o no ejecuta correctamente por errores en el descriptor de modulo o en la clase de inicio.",
   "No existe configuración del framework de interfaz gráfica; el proyecto no tiene las dependencias declaradas ni el descriptor de modulo configurado."
  ]
 },
 {
  "codigo": "2.2.1",
  "nombre": "Diseño de vistas",
  "grupo": "EA2",
  "peso": 2,
  "descripcion": "Diseña las vistas de la aplicación con la herramienta de diseño visual del framework, vinculando cada componente interactivo con el atributo del controlador mediante la anotación de inyección y apuntando a la clase controladora correcta.",
  "niveles": [
   "Las vistas están diseñadas con la herramienta visual del framework; todos los componentes interactivos tienen identificador de inyección; la referencia al controlador apunta a la clase correcta; los atributos del controlador anotados corresponden a componentes existentes en la vista.",
   "El diseño de vistas está correcto, con una omisión: algún componente secundario no tiene identificador de inyección o la referencia al controlador genera una advertencia que no impide la carga de la vista.",
   "Las vistas se cargan, pero el vínculo entre componentes y controlador es parcial: atributos anotados que no corresponden a componentes existentes o identificadores de inyección ausentes en componentes que el controlador accede.",
   "Las vistas están diseñadas, pero no cargan correctamente por errores de vinculación: la referencia al controlador es incorrecta o los atributos no corresponden a los componentes definidos.",
   "No existen archivos de diseño de vistas o las vistas no cargan; el proyecto no tiene interfaz gráfica funcional."
  ]
 },
 {
  "codigo": "2.3.1",
  "nombre": "Eventos del controlador",
  "grupo": "EA2",
  "peso": 2,
  "descripcion": "Implementa en el controlador el método de inicialización que configura el estado inicial de la vista, los manejadores de eventos para cada acción del usuario y la lógica de actualización del estado de los componentes de la interfaz ante cada interacción.",
  "niveles": [
   "El controlador implementa el método de inicialización que configura el estado inicial de la vista; cada acción del usuario tiene su manejador registrado correctamente; el estado de los componentes se actualiza apropiadamente tras cada evento.",
   "El controlador funciona correctamente, con una omisión: el método de inicialización no configura algún componente secundario o un manejador de evento no reutiliza código auxiliar que podría extraerse.",
   "El controlador tiene el método de inicialización y algunos manejadores, pero la lógica de actualización es incompleta: algunos componentes no se actualizan tras las operaciones o el estado queda inconsistente en algunos flujos.",
   "El controlador existe, pero la lógica de inicialización o los manejadores tienen errores que impiden la interacción correcta: eventos que no se registran o que generan excepciones al dispararse.",
   "No existe controlador funcional; la interfaz no responde a las acciones del usuario o el controlador no está vinculado a las vistas."
  ]
 },
 {
  "codigo": "2.5.1",
  "nombre": "Tabla con filtro dinámico",
  "grupo": "EA2",
  "peso": 2,
  "descripcion": "Gestiona la presentación de datos en el componente tabular mediante una colección observable, configura las columnas para mostrar los atributos correspondientes e implementa filtrado dinámico a partir del criterio ingresado por el usuario en tiempo real, actualizando la vista sin requerir confirmación.",
  "niveles": [
   "El componente tabular está respaldado por una colección observable; las columnas están configuradas para mostrar los atributos de los objetos del modelo; el filtrado dinámico actualiza la vista con cada cambio en el campo de búsqueda sin requerir confirmación.",
   "La colección observable y las columnas están correctamente implementadas, con una omisión: el filtrado requiere pulsar un botón en lugar de ser dinámico en tiempo real, o filtra solo por un atributo cuando debería filtrar por más.",
   "El componente tabular muestra datos desde la colección observable, pero el filtrado no está implementado o no actualiza el componente correctamente.",
   "El componente tabular muestra datos, pero no está respaldado por una colección observable: usa lista no observable o los datos se insertan directamente en las filas sin pasar por el modelo de datos del componente.",
   "El componente tabular no muestra datos del modelo o no existe en la interfaz; la presentación de datos no está implementada."
  ]
 },
 {
  "codigo": "2.6.1",
  "nombre": "Ventana secundaria y validaciones",
  "grupo": "EA2",
  "peso": 2,
  "descripcion": "Implementa la apertura y cierre de vistas secundarias transfiriendo datos entre controladores, y valida los datos ingresados en los formularios antes de procesarlos, rechazando entradas invalidas con mensajes descriptivos al usuario.",
  "niveles": [
   "Las vistas secundarias se abren y cierran correctamente transfiriendo datos al controlador principal; las validaciones rechazan entradas vacías o con formato incorrecto antes de procesarlas y muestran mensajes descriptivos al usuario.",
   "La navegación y la validación funcionan, con una omisión: la transferencia de datos entre controladores usa una solución alternativa o la validación no cubre todos los campos requeridos.",
   "La navegación entre vistas funciona, pero la validación es parcial: algunos campos no se validan o los mensajes de error son genéricos sin indicar que debe corregir el usuario.",
   "Las vistas secundarias se abren, pero la transferencia de datos entre controladores es incorrecta o la validación no rechaza entradas invalidas, permitiendo procesar datos incorrectos.",
   "No existe navegación a vistas secundarias o no se abren correctamente; la validación de formularios está ausente."
  ]
 },
 {
  "codigo": "2.7.1",
  "nombre": "Patrón DAO / Repository",
  "grupo": "EA2",
  "peso": 2,
  "descripcion": "Implementa el patrón DAO/Repository con una interfaz que define el contrato de acceso a datos, una clase Repository que centraliza las operaciones sobre la colección y una implementación concreta del DAO, siendo el controlador el único que interactúa con el Repository.",
  "niveles": [
   "Existe una interfaz DAO con métodos que definen el contrato; una clase Repository que usa la interfaz para operar sobre la colección; una implementación concreta del DAO inyectada al Repository; el controlador interactúa solo con el Repository.",
   "El patrón DAO/Repository esta implementado correctamente, con una observación: el Repository expone algún método que no pertenece al patrón o el controlador accede directamente al DAO en algún caso puntual.",
   "Existe la interfaz y la implementación DAO, pero el Repository está ausente, o el controlador mezcla responsabilidades accediendo directamente al DAO en lugar de pasar por el Repository.",
   "Existe una clase con nombre DAO, pero no implementa una interfaz; el patrón está incompleto y la separación entre interfaz e implementación no está establecida.",
   "No existe implementación del patrón DAO/Repository; el acceso a datos se realiza directamente desde el controlador sin capa de abstracción."
  ]
 },
 {
  "codigo": "2.8.1",
  "nombre": "Integración de la aplicación",
  "grupo": "EA2",
  "peso": 2,
  "descripcion": "Integra todos los componentes de la aplicación de forma que la vista, el controlador, el modelo y la capa de persistencia interactúan correctamente, ejecutando el flujo completo desde la acción del usuario hasta la respuesta visual sin errores.",
  "niveles": [
   "El programa ejecuta completamente sin errores: las acciones del usuario en la vista producen respuestas correctas a través del controlador, el modelo y la capa de persistencia; todos los flujos principales están integrados y funcionan correctamente.",
   "La integración es correcta para los flujos principales, con una omisión: algún flujo secundario tiene una imprecisión que no afecta la funcionalidad principal ni impide la evaluación.",
   "La mayoría de los componentes están integrados pero algún flujo no funciona completamente: una operación desde la interfaz no se refleja en la capa de persistencia o la vista no se actualiza tras ciertas operaciones.",
   "El programa ejecuta, pero con errores en la integración: algunas operaciones generan excepciones no controladas o la comunicación entre ciertas capas falla en flujos básicos.",
   "El programa no ejecuta o la integración es tan deficiente que no es posible evaluar ningún flujo de usuario completo."
  ]
 },
 {
  "codigo": "3.1.1",
  "nombre": "Conector de base de datos",
  "grupo": "EA3",
  "peso": 1,
  "descripcion": "Declara la dependencia de la biblioteca de conectividad en el gestor de dependencias del proyecto, incorporando el controlador del sistema gestor seleccionado de forma que quede disponible en el classpath y el proyecto compile correctamente.",
  "niveles": [
   "La dependencia de la biblioteca de conectividad está declarada en el gestor de dependencias con el controlador del SGBD; el proyecto compila sin errores con la biblioteca disponible en el classpath.",
   "La dependencia está declarada y el proyecto compila, con una observación: falta la declaración del controlador del SGBD especifico o hay una advertencia de versión que no impide la compilación.",
   "La dependencia esta parcialmente declarada: solo se incluye la biblioteca base sin el controlador del SGBD o la declaración tiene errores que generan advertencias en compilación.",
   "Se intenta incorporar la biblioteca de forma manual sin gestor de dependencias, o la declaración es incorrecta y el proyecto no compila.",
   "No existe declaración de la biblioteca de conectividad; el proyecto no puede establecer conexión con ningún sistema gestor de base de datos."
  ]
 },
 {
  "codigo": "3.2.1",
  "nombre": "Esquema de base de datos",
  "grupo": "EA3",
  "peso": 2,
  "descripcion": "Diseña el esquema de la base de datos relacional del caso de negocio definiendo las tablas, sus atributos con tipos de datos apropiados, claves primarias, claves foráneas y relaciones entre entidades, aplicando criterios de normalización que garanticen la integridad y coherencia de los datos persistidos.",
  "niveles": [
   "El esquema relacional refleja fielmente todas las entidades del modelo OOP; cada tabla tiene clave primaria definida; las relaciones entre entidades se implementan con claves foráneas correctas; los atributos tienen tipos de datos apropiados; el esquema esta normalizado sin redundancias ni dependencias funcionales parciales.",
   "El esquema relacional esta correctamente diseñado, con una omisión menor: alguna relación entre tablas no está implementada con clave foránea, un atributo tiene un tipo de dato no optimo, o el esquema presenta una dependencia funcional menor que no afecta el funcionamiento general.",
   "El esquema relacional tiene las tablas principales del caso de negocio, pero presenta problemas de diseño: relaciones entre entidades no modeladas con claves foráneas, atributos redundantes o ausencia de clave primaria en alguna tabla secundaria.",
   "El esquema relacional existe, pero no refleja adecuadamente el modelo de negocio: faltan tablas para algunas entidades, las relaciones entre tablas no están definidas o el esquema carece de normalización con datos repetidos entre tablas.",
   "No existe esquema relacional definido o el esquema no representa las entidades del caso de negocio; la base de datos no puede soportar las operaciones CRUD requeridas."
  ]
 },
 {
  "codigo": "3.2.2",
  "nombre": "Clase de conexión",
  "grupo": "EA3",
  "peso": 2,
  "descripcion": "Implementa una clase dedicada a la gestión de la conexión que centraliza los parámetros de configuración, expone métodos para obtener y cerrar la conexión, y garantiza la liberación de los recursos de base de datos al finalizar cada operación.",
  "niveles": [
   "Existe una clase centralizada con los parámetros de conexión como constantes o atributos; expone método para obtener la conexión y método para cerrarla; los recursos se cierran correctamente en todos los flujos de ejecución mediante bloque de recursos o bloque finally.",
   "La clase de gestión existe y funciona, con una omisión: el cierre de recursos no está garantizado en todos los flujos o las credenciales están distribuidas en más de un lugar del proyecto.",
   "La conexión se establece correctamente pero no existe clase centralizada: los parámetros están distribuidos en múltiples clases o el cierre de recursos no está implementado.",
   "Se intenta configurar la conexión, pero los parámetros son incorrectos o la conexión falla en ejecución; la clase existe con la estructura básica pero no logra conectarse al sistema gestor.",
   "No existe implementación de conexión a base de datos; la aplicación no intenta establecer comunicación con ningún sistema gestor."
  ]
 },
 {
  "codigo": "3.3.1",
  "nombre": "Operaciones con la base de datos",
  "grupo": "EA3",
  "peso": 3,
  "descripcion": "Implementa las operaciones de consulta, inserción y eliminación sobre la base de datos relacional utilizando sentencias parametrizadas, mapeando los resultados a objetos del modelo y verificando las filas afectadas en las operaciones de escritura.",
  "niveles": [
   "Los métodos de consulta, inserción y eliminación utilizan sentencias preparadas con marcadores de posición; los parámetros se asignan con el tipo correcto; el conjunto de resultados se mapea completamente a objetos del modelo; las operaciones de escritura verifican las filas afectadas.",
   "Las tres operaciones están implementadas con sentencias preparadas, con una omisión: la verificación de filas afectadas está ausente en una operación o un atributo secundario no se incluye en el mapeo.",
   "Al menos dos operaciones utilizan sentencias preparadas correctamente; la tercera usa concatenación directa de valores o no está implementada; el mapeo de resultados es parcial.",
   "Los métodos de acceso a datos existen, pero tienen errores en ejecución: sintaxis SQL incorrecta, índices de parámetros que no coinciden o mapeado incorrecto de tipos que genera excepciones.",
   "No existen operaciones CRUD sobre base de datos; la persistencia de datos no utiliza el sistema gestor de base de datos."
  ]
 },
 {
  "codigo": "3.4.1",
  "nombre": "Implementación del DAO",
  "grupo": "EA3",
  "peso": 2,
  "descripcion": "Implementa la clase concreta del DAO con conectividad a base de datos relacional, respetando la interfaz DAO y el contrato del Repository, de forma que la lógica de negocio sea completamente independiente de la implementación de persistencia.",
  "niveles": [
   "La clase concreta del DAO implementa todos los métodos de la interfaz DAO con acceso a base de datos; el Repository opera con la interfaz sin referencia directa a la implementación concreta; el controlador y la lógica de negocio no requieren cambios por usar la implementación de base de datos.",
   "El DAO concreto con base de datos esta implementado correctamente, con una observación: el Repository contiene una referencia directa a la implementación concreta en lugar de a la interfaz, o un método de la interfaz usa la base de datos de forma incompleta.",
   "La clase DAO para base de datos existe e implementa la mayoría de los métodos, pero no implementa todos los del contrato de la interfaz o las capas superiores requieren algún ajuste para operar con la nueva implementación.",
   "Se crea una clase DAO para base de datos, pero no implementa la interfaz DAO correctamente: métodos con firmas distintas al contrato o la clase no es usada por el Repository.",
   "No existe implementación del DAO con base de datos; el acceso a datos no está conectado al sistema gestor de base de datos."
  ]
 },
 {
  "codigo": "3.6.1",
  "nombre": "Repositorio Git del equipo",
  "grupo": "EA3",
  "peso": 2,
  "descripcion": "Gestiona el proyecto en un repositorio público con commits frecuentes y descriptivos que evidencian el avance incremental, aplica un flujo de ramas con al menos una rama fusionada a la principal, y evidencia la participación activa de todos los integrantes mediante commits desde sus cuentas, entregando el repositorio con URL valida, archivo de exclusión configurado y ZIP con el historial completo.",
  "niveles": [
   "El historial de commits tiene al menos 10 commits distribuidos a lo largo del periodo con mensajes descriptivos del cambio realizado; existe al menos una rama adicional a la principal fusionada con proceso de integración visible; los tres integrantes tienen commits desde sus cuentas con distribución activa; el repositorio es accesible con URL valida, archivo de exclusión configurado y ZIP con el historial completo.",
   "El historial de commits, el flujo de ramas y la participación del equipo están correctamente implementados, con una observación menor: algunos mensajes de commits son genéricos, la distribución de commits es asimétrica, o el archivo de exclusión omite algunas carpetas que deberían excluirse.",
   "El repositorio tiene commits y al menos una rama adicional, pero con deficiencias: número de commits inferior a 6, código concentrado en pocas sesiones, la fusión de ramas incompleta, o solo dos integrantes con commits significativos.",
   "El repositorio tiene menos de 4 commits significativos o el trabajo se subió en un único commit al final; solo tiene la rama principal sin trabajo paralelo en ramas; o solo uno de los tres integrantes tiene commits.",
   "El repositorio no existe, no es accesible públicamente, o no contiene historia de commits que evidencie el proceso de desarrollo colaborativo del equipo."
  ]
 },
 {
  "codigo": "0.1.1",
  "nombre": "Exposición",
  "grupo": "defensa",
  "peso": 5,
  "descripcion": "Expone el aspecto asignado sin leer desde apuntes, con lenguaje técnico apropiado, estructura clara y dentro del tiempo disponible, demostrando preparación y dominio propio del material presentado.",
  "niveles": [
   "Expone sin leer en ningún momento, usando terminología técnica correcta y precisa; la presentación tiene introducción, desarrollo y cierre; maneja el tiempo correctamente; el discurso fluye con naturalidad y seguridad.",
   "Expone con mínimo apoyo en notas puntuales (no lectura extendida), terminología técnica adecuada y estructura clara; puede haber alguna imprecisión terminológica menor o un leve desequilibrio en el tiempo.",
   "Recurre a notas con frecuencia o lee fragmentos de texto; la estructura es identificable pero poco fluida; usa terminología básica con imprecisiones o términos coloquiales en lugar de técnicos.",
   "Lee la mayoría del tiempo o la presentación no tiene estructura reconocible; el lenguaje técnico es escaso o incorrecto; el tiempo no se gestiona adecuadamente.",
   "No presenta, lee íntegramente sin demostrar comprensión del material, o la presentación no corresponde al aspecto asignado por el docente."
  ]
 },
 {
  "codigo": "1.4.1",
  "nombre": "Diseño orientado a objetos (EA1)",
  "grupo": "defensa",
  "peso": 15,
  "descripcion": "Demuestra comprensión del diseño orientado a objetos del proyecto describiendo la jerarquía de clases, el rol de las clases abstractas, las interfaces implementadas y la aplicación de polimorfismo, mediante su exposición o en respuesta a las preguntas del docente.",
  "niveles": [
   "Describe con precisión la jerarquía de clases del proyecto (clases base, abstractas y derivadas), explica el rol de cada interfaz, identifica donde se aplica el polimorfismo y justifica las decisiones de diseño del modelo; responde correctamente todas las preguntas del docente.",
   "Describe correctamente la jerarquía e interfaces del proyecto con alguna imprecisión menor; puede explicar el polimorfismo, pero con menos detalle; responde bien la mayoría de las preguntas del docente.",
   "Describe los elementos básicos del diseño OOP, pero sin profundidad: no explica el rol de las clases abstractas, las interfaces o el polimorfismo con precisión; responde parcialmente las preguntas del docente.",
   "Identifica algunas clases del modelo, pero no puede describir la jerarquía, el uso de interfaces o el polimorfismo del proyecto; responde con dificultad las preguntas del docente.",
   "No puede describir el diseño OOP del proyecto ni responder las preguntas del docente; la respuesta no demuestra comprensión del paradigma aplicado."
  ]
 },
 {
  "codigo": "2.4.1",
  "nombre": "Arquitectura MVC (EA2)",
  "grupo": "defensa",
  "peso": 15,
  "descripcion": "Demuestra comprensión de la arquitectura MVC del proyecto explicando la separación de responsabilidades entre la vista, el controlador y el modelo, la gestión de eventos y la comunicación entre capas, mediante su exposición o en respuesta a las preguntas del docente.",
  "niveles": [
   "Explica con precisión la responsabilidad de cada capa del proyecto, como fluye la información entre vista, controlador y modelo, como se registran y responden los eventos, y por qué la separación de capas es importante; responde correctamente todas las preguntas del docente.",
   "Explica correctamente la arquitectura MVC y la comunicación entre capas con alguna imprecisión menor en algún componente; responde bien la mayoría de las preguntas del docente sobre la arquitectura.",
   "Describe la arquitectura MVC en términos generales sin profundidad técnica: identifica las capas, pero no puede explicar correctamente como se comunican o como se gestionan los eventos en el proyecto; responde parcialmente las preguntas del docente.",
   "Identifica que el proyecto usa MVC, pero no puede describir con precisión el rol de cada capa ni el flujo de datos del proyecto específico; responde con dificultad las preguntas del docente.",
   "No puede explicar la arquitectura del proyecto ni responder las preguntas del docente; la respuesta no demuestra comprensión de la separación MVC aplicada."
  ]
 },
 {
  "codigo": "3.5.1",
  "nombre": "Integración interfaz y base de datos (EA3)",
  "grupo": "defensa",
  "peso": 12,
  "descripcion": "Demuestra comprensión de la integración entre la interfaz gráfica y la base de datos del proyecto, describiendo el flujo completo desde la acción del usuario hasta la persistencia y como los resultados se reflejan en la vista, mediante su exposición o en respuesta a las preguntas del docente.",
  "niveles": [
   "Describe con precisión el flujo completo de una operación desde la interfaz: acción del usuario - controlador - modelo/repositorio - DAO - base de datos - actualización de la colección observable - reflejo en la vista; responde correctamente todas las preguntas del docente.",
   "Describe correctamente el flujo de integración con alguna omisión en un paso del ciclo; puede explicar la mayoría de las responsabilidades de cada capa; responde bien la mayoría de las preguntas del docente.",
   "Describe el flujo de integración en términos generales, pero no puede detallar el rol de componentes específicos como el Repository, el DAO o la colección observable en el ciclo; responde parcialmente las preguntas del docente.",
   "Identifica que hay integración entre la interfaz y la base de datos, pero no puede describir el flujo de datos ni los componentes involucrados del proyecto; responde con dificultad las preguntas del docente.",
   "No puede describir la integración del proyecto ni responder las preguntas del docente; la respuesta no demuestra comprensión de como la GUI y la base de datos se conectan en el sistema."
  ]
 },
 {
  "codigo": "3.6.2",
  "nombre": "Participación en Git",
  "grupo": "defensa",
  "peso": 13,
  "descripcion": "Gestiona el proyecto en un repositorio público con commits frecuentes y descriptivos que evidencian el avance incremental, aplica un flujo de ramas con al menos una rama fusionada a la principal, y evidencia la participación activa y equitativa dentro del proyecto.",
  "niveles": [
   "Demuestra participación activa y equitativa en el repositorio: sus commits están distribuidos a lo largo del periodo de desarrollo con mensajes descriptivos que identifican el cambio realizado; tiene commits en al menos dos momentos distintos del proyecto; describe correctamente el flujo de ramas aplicado, identifica la rama en la que trabajó y explica cómo se realizó la fusión con la rama principal al ser consultado por el docente",
   "Tiene commits propios distribuidos en el repositorio con mensajes mayormente descriptivos; puede explicar el flujo de ramas del proyecto con alguna imprecisión menor; su participación es visible, aunque levemente inferior a la de otros integrantes sin comprometer la evidencia de trabajo real",
   "Tiene al menos un commit propio en el repositorio, pero su participación es claramente inferior a la de los demás integrantes; los mensajes de sus commits son genéricos o no permiten identificar qué cambio realizó; puede identificar la rama principal pero no explica el flujo de fusión con precisión",
   "Tiene uno o dos commits propios concentrados en una sola sesión, lo que no evidencia participación distribuida a lo largo del desarrollo; no puede explicar el flujo de ramas ni su rol individual en el control de versiones al ser consultado por el docente",
   "No tiene commits propios en el repositorio o todos los commits del proyecto están realizados desde la cuenta de otro integrante; no puede demostrar participación individual en el control de versiones del proyecto"
  ]
 }
];
