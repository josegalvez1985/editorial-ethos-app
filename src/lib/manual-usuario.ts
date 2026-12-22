/**
 * El contenido del Manual del usuario (pantalla `/manual`).
 *
 * La clave es la ruta de la pantalla. La pantalla del manual recorre el menú
 * del usuario y muestra solo la entrada de las rutas que él ve. Una ruta sin
 * entrada acá no aparece en el manual.
 *
 * Está redactado para quien usa el sistema (secretaría, coordinación,
 * tesorería): sin nombres técnicos, y con los botones tal como se ven.
 */

export type EntradaManual = {
  titulo: string;
  /** Para qué sirve la pantalla. */
  paraQue: string;
  /** Cómo se usa, en pasos cortos. */
  pasos: string[];
  /** Consejos y avisos. */
  consejos?: string[];
};

/** Un catálogo simple de un nombre: alta, modificación y baja. */
function catalogo(
  titulo: string,
  paraQue: string,
  uso: string,
  extra: string[] = [],
): EntradaManual {
  return {
    titulo,
    paraQue,
    pasos: [
      "Use el buscador de arriba para encontrar lo que necesita.",
      `Toque el botón de nuevo para agregar ${uso}.`,
      "Toque una tarjeta para modificarla; ahí mismo está el botón para eliminarla.",
    ],
    consejos: [
      "Lo que ya está en uso en otra pantalla no se puede eliminar; el sistema se lo avisa.",
      ...extra,
    ],
  };
}

/** Un reporte de solo lectura con filtros, tabla y botón Excel. */
function reporte(
  titulo: string,
  paraQue: string,
  filtros: string,
  extra: string[] = [],
): EntradaManual {
  return {
    titulo,
    paraQue,
    pasos: [
      `Elija los filtros: ${filtros}.`,
      "Mire el resumen de arriba y la tabla de abajo; se actualizan solos al cambiar un filtro.",
      "Para ordenar, toque el título de una columna; también puede filtrar por columna.",
      "Toque Excel para bajar todo lo que está filtrado.",
    ],
    consejos: [
      "Con Restablecer o Limpiar filtros vuelve a ver todo.",
      "Cada filtro indica cuántos resultados quedan con las otras opciones elegidas.",
      ...extra,
    ],
  };
}

export const MANUAL: Record<string, EntradaManual> = {
  "/home": {
    titulo: "Inicio",
    paraQue:
      "Un resumen de la actividad de los facilitadores, con gráficos para ver cómo va el año.",
    pasos: [
      "Elija el Año, el Mes y la Semana (o todas) y si el índice se desarrolló o no.",
      "Mire los gráficos: Actividad por día, Ubicación y Puntualidad.",
      "En Actividad, toque una barra para ver los facilitadores e instituciones de ese día.",
    ],
    consejos: [
      "Arriba aparece la tarjeta de cumpleaños cuando algún facilitador activo cumple años hoy. Con la X se oculta hasta mañana.",
      "En Actividad, una alerta en ámbar avisa cuando hay más intervenciones no desarrolladas que desarrolladas.",
    ],
  },

  /* ------------------------------ Núcleo de Datos ------------------------------ */

  "/paises": catalogo("Países", "El catálogo de países.", "un país"),
  "/nacionalidades": catalogo(
    "Nacionalidades",
    "El catálogo de nacionalidades.",
    "una nacionalidad",
  ),
  "/departamentos": catalogo(
    "Departamentos",
    "Los departamentos de cada país.",
    "un departamento",
    ["Se ven agrupados por país y se pueden filtrar por país."],
  ),
  "/ciudades": catalogo("Ciudades", "Las ciudades de cada departamento.", "una ciudad", [
    "Se ven agrupadas por departamento; el país lo toma del departamento que elija.",
  ]),
  "/barrios": catalogo("Barrios", "Los barrios de cada ciudad.", "un barrio", [
    "Se ven agrupados por ciudad; el departamento y el país los toma de la ciudad.",
  ]),
  "/sucursales": catalogo(
    "Sucursales",
    "Las sucursales a las que se envían y en las que se cuentan los manuales.",
    "una sucursal",
  ),
  "/materias": catalogo(
    "Materias",
    "El catálogo de materias de los pre-horarios y postulaciones.",
    "una materia",
  ),
  "/enfasis": catalogo(
    "Énfasis",
    "El catálogo de énfasis de los pre-horarios y postulaciones.",
    "un énfasis",
  ),
  "/areas-evaluacion": catalogo(
    "Áreas de Evaluación",
    "Las áreas en las que se evalúa a los facilitadores.",
    "un área",
    ["Un área que ya tiene ítems o evaluaciones no se puede eliminar."],
  ),

  "/facilitadores": {
    titulo: "Facilitadores",
    paraQue:
      "La ficha completa de cada facilitador: datos personales, ubicación, banco, estudios y más.",
    pasos: [
      "Use el buscador y la pastilla Activos / Inactivos para encontrar al facilitador.",
      "Toque su tarjeta para abrir la ficha, con todas sus secciones en una sola pantalla.",
      "Cambie lo que necesite y toque Guardar: un solo Guardar graba toda la ficha.",
      "Para anotar los días y horas en que no puede, toque el botón de Horarios bloqueados de su tarjeta.",
    ],
    consejos: [
      "Horarios bloqueados: se cargan por año lectivo, de lunes a viernes, con una o varias franjas por día. Puede usar Copiar los de otro año.",
      "La foto carnet se sube, reemplaza o quita arriba de Datos personales; se guarda junto con la ficha.",
      "Si el facilitador tiene un día u hora bloqueado, el sistema frena que se le cargue un pre-horario en ese momento.",
    ],
  },

  "/instituciones": {
    titulo: "Instituciones",
    paraQue:
      "Los datos de cada institución, sus autoridades, su horario, sus pre-horarios y sus postulaciones.",
    pasos: [
      "Busque la institución en el listado; cada una muestra cómo va el año (horario, pre-horarios confirmados, postulaciones). Use Limpiar filtros para empezar de nuevo.",
      "Toque una institución para abrir su ficha, que tiene pestañas: Datos, Autoridades, Horario, Pre-horarios y Postulaciones.",
      "En Autoridades cargue directores y coordinadores; si la persona no existe, puede darla de alta ahí mismo.",
      "En Horario cargue el horario por año; puede copiar el del año anterior.",
      "En Pre-horarios y Postulaciones cargue las filas; desde ahí se pueden sacar el Formulario N° 1 (PDF, imagen y Excel), el Form. 3 del facilitador y el Acuerdo Específico de Cooperación en PDF.",
    ],
    consejos: [
      "En la pestaña Datos, el botón para asignar el facilitador a los pre-horarios lo carga de una vez.",
      "En Pre-horarios la vista Planilla muestra el Formulario N° 1 tal como se imprime.",
    ],
  },

  "/docentes": {
    titulo: "Docentes",
    paraQue: "Los docentes que figuran en los pre-horarios.",
    pasos: [
      "Elija Activos o Inactivos y busque por nombre, CI o teléfono.",
      "Toque el botón de nuevo para agregar un docente, o toque uno para modificarlo.",
      "En el diálogo se ve dónde está el docente: institución y ciudad del año actual, y un botón para ver los años anteriores.",
    ],
    consejos: [
      "El sistema avisa si la CI o el nombre ya existen.",
      "Un docente que está en uso no se borra: se marca como inactivo.",
      "Desde el diálogo puede ir directo a la ficha de la institución.",
    ],
  },

  "/indices": {
    titulo: "Índices",
    paraQue: "Los índices de cada manual, agrupados y en orden.",
    pasos: [
      "Elija el manual en las pastillas o use el buscador.",
      "Toque el botón de nuevo: el sistema propone el número siguiente.",
      "Con Agregar y seguir puede cargar un índice entero, uno tras otro.",
      "El botón Manuales abre un panel con un interruptor por manual: inactivarlo inactiva todos sus índices.",
    ],
    consejos: [
      "No se puede repetir un número dentro del mismo manual.",
      "Un índice que está en uso no se borra ni se cambia de manual.",
    ],
  },

  "/horarios-instituciones": {
    titulo: "Horarios de Instituciones",
    paraQue: "El horario de cada institución, turno por turno, y cuáles todavía no lo tienen.",
    pasos: [
      "Elija el año y, si quiere, el turno; use el buscador para encontrar una institución.",
      "Toque la pastilla Sin horario para ver las instituciones activas que faltan cargar.",
      "Toque una institución para abrir su horario completo y modificarlo.",
    ],
    consejos: [
      "En Sin horario, el sistema avisa si la institución tiene el horario de otro año para copiarlo.",
    ],
  },

  "/directores": {
    titulo: "Directores",
    paraQue: "Las personas que son directores y en qué institución dirige hoy cada una.",
    pasos: [
      "Elija Todos, Activos o Sin institución y busque por nombre, CI, teléfono o institución.",
      "Toque el botón de nuevo para agregar un director, o toque uno para modificarlo.",
      "En el diálogo se ve en qué institución figura; desde ahí puede ir a la pestaña Autoridades de la institución.",
    ],
    consejos: [
      "El sistema frena una CI repetida.",
      "Un director que figura en alguna institución no se puede borrar.",
    ],
  },

  "/coordinadores": {
    titulo: "Coordinadores",
    paraQue: "Las personas que son coordinadores y en qué institución coordina hoy cada una.",
    pasos: [
      "Elija Todos, Activos o Sin institución y busque por nombre, CI, teléfono o institución.",
      "Toque el botón de nuevo para agregar un coordinador, o toque uno para modificarlo.",
      "En el diálogo se ve en qué institución figura.",
    ],
    consejos: [
      "El sistema frena una CI repetida.",
      "Un coordinador que figura en alguna institución no se puede borrar.",
    ],
  },

  "/instituciones-directores": {
    titulo: "Instituciones y Directores",
    paraQue: "Quién dirige cada institución: una tarjeta por institución con sus directores.",
    pasos: [
      "Elija la pastilla Vigentes, Sin director o Todas; también puede filtrar por período y por nivel.",
      "Use el buscador para encontrar una institución o un director.",
      "Para agregar o modificar, abra el diálogo y elija la institución y el director.",
    ],
    consejos: [
      "Sin director muestra las instituciones activas que hoy no tienen, con el último director que tuvieron.",
      "Cada tarjeta muestra cargo, nivel, turno, período y el teléfono para llamar.",
    ],
  },

  "/instituciones-coordinadores": {
    titulo: "Instituciones y Coordinadores",
    paraQue:
      "Quién coordina en cada institución: una tarjeta por institución con sus coordinadores.",
    pasos: [
      "Elija la pastilla Vigentes, Sin coordinador o Todas; también puede filtrar por período.",
      "Use el buscador para encontrar una institución o un coordinador.",
      "Para agregar o modificar, abra el diálogo y elija la institución y el coordinador.",
    ],
    consejos: [
      "Sin coordinador muestra las instituciones activas que hoy no tienen.",
      "Es la misma pantalla que Instituciones y Directores, pero para coordinadores (con tipo en lugar de cargo).",
    ],
  },

  "/anios-lectivos": {
    titulo: "Años Lectivos",
    paraQue: "Los años lectivos, con sus fechas y cuál es el vigente.",
    pasos: [
      "Mire las tarjetas: cada una muestra el año, la descripción, las fechas y la marca Vigente.",
      "Toque el botón de nuevo para agregar un año: el sistema propone el siguiente con las fechas un año después.",
      "Para cambiar el año vigente, abra el año y use el interruptor Año vigente.",
      "Desde el diálogo de cada año puede editar el texto del Proceso de postulación.",
    ],
    consejos: [
      "Cuando el año vigente cambia, las instituciones y los facilitadores quedan inactivos. Se reactivan cuando se confirma un pre-horario del año nuevo; las autoridades se activan aparte, desde la pestaña Autoridades.",
      "El sistema avisa antes de cambiar el año vigente y, al guardar, dice cuántas instituciones y facilitadores se inactivaron.",
      "Un año con datos no se borra ni cambia de número, y el vigente no se borra.",
      "El Proceso de postulación se escribe con un editor con barra de formato y vista previa; avisa si cierra sin guardar.",
    ],
  },

  "/feriados": {
    titulo: "Feriados Nacionales",
    paraQue: "Los feriados nacionales de cada año.",
    pasos: [
      "Arriba ve el próximo feriado y cuánto falta.",
      "Elija el año en las pastillas; los feriados se muestran agrupados por mes.",
      "Toque el botón de nuevo para agregar un feriado, o toque uno para modificarlo.",
      "Para ahorrar tiempo, toque Copiar los del año anterior: copia el mismo día y mes y saltea los que ya están.",
    ],
    consejos: ["Un mismo día no se puede cargar dos veces."],
  },

  "/periodos-postulacion": {
    titulo: "Períodos de Postulación",
    paraQue: "Desde cuándo y hasta cuándo se puede postular en cada año lectivo.",
    pasos: [
      "Mire las tarjetas: cada una dice el año, el inicio y el fin, y cómo está hoy (abierta, abre en N días, cerrada).",
      "Toque Nuevo período: elige el año entre los que todavía no tienen y propone las fechas del año anterior un año después.",
      "Toque un período para modificar sus fechas o activar la habilitación extraordinaria.",
    ],
    consejos: [
      "La postulación está abierta si hoy cae entre el inicio y el fin, o si tiene la habilitación extraordinaria activada.",
      "La habilitación extraordinaria pide un motivo.",
      "Hay un solo período por año.",
    ],
  },

  "/postulantes": {
    titulo: "Postulantes",
    paraQue:
      "Las postulaciones de facilitadores que llegan por el formulario: revisarlas, aprobarlas o rechazarlas.",
    pasos: [
      "Elija el año lectivo (arranca en el vigente) y el estado: Pendientes, Aprobadas, Rechazadas o Todas.",
      "Busque por nombre, CI, correo o teléfono. Toque Excel para bajar el listado.",
      "Toque una tarjeta para abrir la ficha: puede llamar, escribir por WhatsApp o por correo, y revisar los datos en pestañas (incluidos los documentos).",
      "Toque Aprobar para pasarlo a Facilitadores, o Rechazar (pide el motivo). Volver a pendiente deshace la decisión.",
      "Si corrige algo, toque Guardar.",
    ],
    consejos: [
      "Cada tarjeta indica si es nuevo o ya fue facilitador y cuántos documentos tiene de los que le corresponden.",
      "En Documentos puede Ver, Descargar, Reemplazar y Quitar; lo reemplazado o quitado se borra al guardar.",
      "En Datos, el domicilio se ve en un mapa y se corrige tocándolo.",
      "Eliminar borra la postulación y sus archivos. Las postulaciones no se dan de alta desde aquí: llegan por el formulario.",
    ],
  },

  "/etapas": {
    titulo: "Etapas",
    paraQue: "Las etapas de cada año, con su inicio y su fin.",
    pasos: [
      "Mire la etapa en curso arriba, con cuánto falta, y la línea de tiempo del año con el día de hoy.",
      "Toque el botón de nuevo para agregar una etapa: propone la siguiente con el mismo largo.",
      "Toque una etapa para modificarla.",
    ],
    consejos: [
      "El sistema avisa de las etapas que se pisan.",
      "Una etapa que está en uso no se borra.",
    ],
  },

  "/items-evaluacion": {
    titulo: "Evaluaciones (ítems)",
    paraQue: "Los ítems que se califican en las evaluaciones de facilitadores, agrupados por área.",
    pasos: [
      "Elija el área en las pastillas o use el buscador.",
      "Toque el botón de nuevo para agregar un ítem; con Agregar y seguir carga varios de corrido.",
      "Toque un ítem para modificarlo.",
    ],
    consejos: [
      "Cada ítem dice en cuántas evaluaciones se usó; uno en uso no se borra ni cambia de área.",
    ],
  },

  "/escalas-evaluacion": {
    titulo: "Escalas de Evaluaciones",
    paraQue: "Qué calificación (Deficiente, Aceptable…) corresponde según los ítems marcados.",
    pasos: [
      "Mire la escala dividida en tramos sobre una barra de 0 al máximo.",
      "Toque Editar tramos para cambiar los topes y los textos de todos a la vez.",
      "También puede modificar una fila suelta tocándola.",
    ],
    consejos: [
      "El sistema avisa si faltan números en la escala.",
      "Una fila usada en evaluaciones no se borra ni cambia de número.",
    ],
  },

  "/postulaciones": {
    titulo: "Postulaciones",
    paraQue: "Las postulaciones de cada institución, año por año, en una grilla.",
    pasos: [
      "Elija los filtros en cadena: Año, Departamento, Ciudades, Barrios, Institución y Turno.",
      "La grilla carga recién cuando elige una institución.",
      "Toque el lápiz de una fila para abrir su edición completa.",
      "Con Generar se crean 8 filas nuevas; con Imprimir sale el PDF; con Eliminar se borran las del año elegido.",
    ],
    consejos: [
      "Eliminar solo borra las del año elegido, y saltea las que tienen intervenciones o evaluaciones.",
      "Limpiar Filtros vuelve a empezar.",
    ],
  },

  /* -------------------------------- Operaciones -------------------------------- */

  "/evaluaciones": {
    titulo: "Evaluaciones de facilitadores",
    paraQue:
      "Evaluar a los facilitadores: la calificación de cada uno y el cierre de la evaluación.",
    pasos: [
      "Busque por facilitador, institución o evaluador, y use los filtros para acotar.",
      "Toque la tarjeta de una evaluación para abrirla, o el botón de nueva para crear una.",
      "Complete los ítems de cada área y toque Guardar.",
      "Cuando termine, ciérrela; una evaluación cerrada puede reabrirse para editarla.",
    ],
    consejos: [
      "Si no hay cambios, el sistema se lo avisa al guardar.",
      "También puede eliminar una evaluación desde su pantalla.",
    ],
  },

  "/intervenciones": {
    titulo: "Intervenciones",
    paraQue: "Cargar a mano las intervenciones que quedaron sin registrar.",
    pasos: [
      "Busque por facilitador, institución o manual.",
      "Toque el botón de nueva intervención para cargar una, o toque una existente para modificarla.",
      "Complete los datos y toque Guardar.",
    ],
    consejos: ["Use esta pantalla solo para lo que no se registró de forma normal."],
  },

  "/inventario": {
    titulo: "Inventario de manuales",
    paraQue: "El conteo físico de manuales por sucursal.",
    pasos: [
      "Elija la sucursal y empiece un conteo.",
      "Cargue la cantidad contada de cada manual.",
      "Al cerrar el conteo, las existencias se actualizan.",
    ],
    consejos: [
      "El conteo en curso se puede descartar.",
      "El último cierre se puede revertir si hubo un error.",
    ],
  },

  "/transferencias": {
    titulo: "Transferencias de manuales",
    paraQue: "Registrar el envío de manuales entre sucursales.",
    pasos: [
      "Toque el botón de nueva transferencia y elija las sucursales de origen y destino.",
      "Cargue cada línea: manual, cantidad y a qué facilitador e institución van (son obligatorios).",
      "Guarde. Cuando la sucursal destino recibe, marque la transferencia como recibida: se mueven las existencias.",
      "Abra una transferencia para sacar su PDF o su Excel, con las firmas de quien entrega y quien recibe.",
    ],
    consejos: [
      "La cantidad se sugiere según lo que el facilitador postuló en esa institución; puede cambiarla.",
      "Una transferencia recibida se puede revertir (vuelve a pendiente) o eliminar, y las existencias se devuelven.",
      "El PDF se abre en una pestaña nueva; el Excel tiene el mismo formato que el PDF.",
    ],
  },

  "/envios-graficas": {
    titulo: "Envíos de Gráficas",
    paraQue: "Lo que cada gráfica mandó a cada sucursal, por manual.",
    pasos: [
      "En el listado, filtre por año, sucursal y gráfica, o use el buscador (también busca en los comentarios).",
      "Toque el botón de nuevo envío: elija la gráfica, la fecha y agregue una tarjeta por destino.",
      "En cada destino elija la ciudad, la sucursal y las cantidades de cada manual; puede agregar un comentario.",
      "Guarde; el pie de la pantalla le dice qué falta completar.",
      "Abra un envío para sacar su comprobante en PDF o en Excel.",
    ],
    consejos: [
      "Cada destino sugiere las cantidades según las postulaciones activas del año de las instituciones de esa ciudad; no pisa lo que usted ya escribió.",
      "El comprobante incluye el armado de paquetes de 100, 50 y 25, y lo que queda suelto.",
      "El PDF y el Excel salen por envío, no para todo el listado.",
    ],
  },

  "/mapa-intervenciones": {
    titulo: "Intervenciones en el Mapa",
    paraQue: "Ver en un mapa dónde marcó cada facilitador, día por día.",
    pasos: [
      "Elija el período (Hoy, Esta semana…), el facilitador y la institución.",
      "Mire el resumen: avisa las marcaciones que quedaron lejos de la institución (más de 1 km).",
      "Toque un pin del mapa o un día de la línea de tiempo para ir a esa marcación.",
    ],
    consejos: ["Los pines están numerados por hora y se ve el recorrido de cada día."],
  },

  /* ----------------------------- Reportes y Consultas ---------------------------- */

  "/consulta-alumnos-grado": reporte(
    "Cantidad de Alumnos por Grado",
    "Cuántos alumnos hay en cada grado, por institución, facilitador y año.",
    "Año, Facilitador, Departamento, Ciudad, Barrio e Institución",
    ["El total de cada grado está al pie de la tabla."],
  ),
  "/consulta-cantidad-manuales": reporte(
    "Cantidad de Manuales",
    "Cuántos manuales de cada tipo van a cada institución y facilitador.",
    "Año, Institución y Facilitador",
    ["El total de cada manual está al pie de la tabla."],
  ),
  "/intervenciones-no-realizadas": reporte(
    "Intervenciones no realizadas",
    "Las marcaciones cuyo índice no se desarrolló, y por qué.",
    "Año, Mes, Fecha, Motivo, Institución y Facilitador",
  ),
  "/consulta-facilitadores": reporte(
    "Consulta de Facilitadores",
    "Los facilitadores con sus datos personales y si están activos. Solo para consultar: para modificar, vaya a Facilitadores.",
    "Activo (Sí o No) y el buscador",
    ["El nombre de cada facilitador abre su ficha."],
  ),
  "/consulta-instituciones": reporte(
    "Consulta de Instituciones",
    "Las instituciones con su ubicación, su facilitador y su estado. Solo para consultar: para modificar, vaya a Instituciones.",
    "Estado (activa o inactiva) y el buscador",
    ["El nombre de cada institución abre su ficha."],
  ),
  "/auditoria-intervenciones": reporte(
    "Auditoría de Intervenciones",
    "Quién insertó, modificó o borró cada intervención, y cuándo.",
    "Período (arranca con este mes), Usuario y Operación (Insertó, Actualizó o Borró)",
    ["La fecha de auditoría está en hora de Paraguay."],
  ),
  "/consulta-postulaciones": reporte(
    "Consulta de postulaciones",
    "Quién cubre cada postulación activa, por año, ciudad, institución y facilitador.",
    "Año, Ciudad, Institución, Facilitador y si tiene facilitador",
    [
      "Arriba ve el resumen: postulaciones, instituciones, con y sin facilitador y el porcentaje cubierto.",
      "El nombre de la institución abre la edición de la postulación.",
    ],
  ),
  "/consulta-instituciones-facilitadores": reporte(
    "Instituciones y Facilitadores",
    "Qué facilitadores van a cada institución, por año y ubicación.",
    "Año, Departamento, Ciudad, Barrio, Institución y Facilitador",
  ),
  "/monitoreo-facilitadores": reporte(
    "Monitoreo de Facilitadores",
    "Las evaluaciones de los facilitadores, ítem por ítem, con su calificación.",
    "Año, Facilitador e Institución",
    ["El nombre del facilitador abre su evaluación."],
  ),
  "/historial-inventarios": reporte(
    "Historial de Inventarios de Manuales",
    "Todos los conteos de manuales de cada sucursal.",
    "Sucursal y Manual",
    ["Para ver el historial con gráfico y PDF, vaya a Consulta de inventarios."],
  ),
  "/consulta-intervenciones": {
    titulo: "Intervenciones Realizadas",
    paraQue: "Cada marcación de los facilitadores, con su horario y la diferencia de minutos.",
    pasos: [
      "Elija Año, Mes (entra con el mes en curso), Fecha, Facilitador, Institución y si desarrolló.",
      "Toque Todos los meses o Todas las fechas para ampliar la búsqueda.",
      "Toque el lápiz de una fila para abrir la intervención.",
      "Para ordenar, toque el título de una columna; también puede filtrar por columna. Toque Excel para bajar todo lo filtrado.",
    ],
    consejos: [
      "Dif. Min. en rojo significa que llegó tarde; en azul, que llegó antes.",
      "El enlace de cada fila abre el mapa con el lugar de la marcación.",
      "Restablecer vuelve a los filtros de entrada.",
    ],
  },
  "/resumen-intervenciones": {
    titulo: "Resumen de Intervenciones",
    paraQue: "Las intervenciones de un período y lo que se le paga a cada facilitador.",
    pasos: [
      "Elija el período (Este mes, Mes anterior, semanas u otro), la Institución, los Facilitadores y si se desarrolló.",
      "Escriba el Sueldo por intervención si es distinto del que aparece.",
      "Mire Total Intervenciones y Total Salario, y la tabla con el detalle.",
      "Toque Excel para bajar todo lo filtrado.",
    ],
    consejos: [
      "Se cuenta una intervención por clase y día.",
      "Limpiar vuelve a los filtros de entrada.",
      "La lupa de cada fila abre las postulaciones de la clase y el historial del día.",
    ],
  },
  "/totales-facilitador": {
    titulo: "Totales por Facilitador",
    paraQue:
      "Cuántas intervenciones hizo cada facilitador en cada institución en un período, y el total a pagar; también las facturas.",
    pasos: [
      "Elija el período, los Facilitadores (o Todos), si se desarrolló y el Sueldo por intervención.",
      "Mire los tres totales de arriba y la tabla: Facilitador, Institución, Cantidad, Total y Detalle.",
      "Toque Detalle para ver las marcaciones de cada fila.",
      "Active Ocultar institución para ver una sola fila por facilitador, con todas sus instituciones sumadas.",
      "Toque el botón Facturas para ver, cargar, modificar o borrar las facturas de los facilitadores.",
      "Toque Excel para bajar todo lo filtrado.",
    ],
    consejos: [
      "La columna Factura dice qué facturas tocan el período; Sin factura lleva directo a cargarla.",
      "Al cargar una factura, el sistema avisa si el número está repetido o si el período se pisa con otra.",
      "La foto de la factura se achica sola antes de subir; también puede subir un PDF (hasta 3 MB).",
      "Cada factura muestra si coincide con lo que da hoy el reporte.",
      "Quien entra a esta pantalla puede ver, cargar, modificar y borrar facturas.",
    ],
  },
  "/pagos-facilitadores": {
    titulo: "Pagos a Facilitadores",
    paraQue:
      "El reporte de Tesorería: las facturas emitidas en un período con los datos bancarios de cada facilitador.",
    pasos: [
      "Elija el período (se filtra por la fecha de la factura) y, si quiere, un facilitador.",
      "Mire los totales: Facturas, Facilitadores, Intervenciones y Total a pagar.",
      "Revise la tabla: cada fila muestra la factura y la cuenta bancaria.",
      "Toque Excel o PDF para bajar la planilla de Tesorería.",
    ],
    consejos: [
      "Los facilitadores con intervenciones y sin factura aparecen con la pastilla Sin factura y el monto calculado (cantidad por sueldo por intervención, que puede cambiar).",
      "Un facilitador sin banco o sin número de cuenta se marca en ámbar, con un aviso arriba.",
      "El Excel trae las columnas confirm y NRO OP vacías para que Tesorería las complete.",
      "Estos datos no se guardan en el dispositivo.",
    ],
  },
  "/agendas": {
    titulo: "Agendas",
    paraQue: "El horario semanal de los facilitadores.",
    pasos: [
      "Elija los filtros (día, turno, facilitador, institución, ciudad…) o escriba en el buscador.",
      "Mire la lista de horarios resultante.",
      "Toque Excel para bajar todo lo filtrado.",
    ],
  },
  "/reporte-diario-facilitador": {
    titulo: "Reporte diario del facilitador",
    paraQue:
      "La planilla oficial (Formulario N° 2) de un facilitador en una institución durante un período.",
    pasos: [
      "Elija el Facilitador y la Institución; se filtran entre sí.",
      "Elija el período: entra con el mes en curso. Use Este mes, Mes anterior, el selector de Mes o las fechas desde y hasta.",
      "Si quiere, toque Buscar etapa para llenar las fechas con las de una etapa.",
      "Revise la vista previa y descargue en PDF, imagen o Excel; los tres tienen el mismo formato.",
    ],
    consejos: [
      "La vista previa es la misma imagen que se descarga.",
      "El sistema avisa si una clase tiene más de 4 intervenciones en el período o si una postulación no tiene horario.",
      "La línea roja de la etapa y las recuperaciones se pueden editar.",
    ],
  },
  "/agenda-semanal-facilitador": {
    titulo: "Agenda semanal del facilitador",
    paraQue: "La semana de un facilitador en un año lectivo (Formulario N° 3), por turno.",
    pasos: [
      "Elija el año lectivo en las pastillas.",
      "Busque y elija al facilitador.",
      "Revise la vista previa y descargue en PDF, imagen o Excel; los tres tienen el mismo formato.",
    ],
    consejos: [
      "Los horarios bloqueados del facilitador salen en rojo.",
      "El sistema avisa de las postulaciones de la noche o sin horario, que no salen en la agenda.",
    ],
  },
  "/consulta-inventarios": {
    titulo: "Consulta de inventarios",
    paraQue: "El último conteo de cada manual en cada sucursal, y el historial de conteos.",
    pasos: [
      "Elija la vista con las pastillas: Último conteo o Historial.",
      "En Último conteo filtre por Sucursal y Manual, o use el buscador; la cantidad total está al pie.",
      "En Historial elija el período y la sucursal: ve los conteos pendientes y cerrados y un gráfico comparativo.",
      "Toque Excel para bajar lo filtrado; el Historial también tiene PDF.",
    ],
  },
  "/consulta-transferencias": {
    titulo: "Consulta de transferencias",
    paraQue: "Los envíos entre sucursales, por ruta, manual y facilitador.",
    pasos: [
      "Elija los filtros (ruta, manual, facilitador…) para acotar los envíos.",
      "Mire el detalle de cada transferencia.",
      "Toque PDF o Excel para bajar el reporte; el Excel trae una fila por cada línea, con facilitador e institución.",
    ],
  },

  /* ------------------------------- Administrador ------------------------------- */

  "/usuarios": {
    titulo: "Usuarios",
    paraQue: "Las cuentas de usuario, con su estado y cuántas páginas puede usar cada una.",
    pasos: [
      "Busque por nombre, usuario o correo.",
      "Mire el estado de cada cuenta y cuántas páginas tiene asignadas.",
      "Toque una cuenta para abrir su ficha y use el botón Activar usuario o Bloquear usuario.",
    ],
    consejos: [
      "Bloquear pide un segundo toque para confirmar, y el aviso trae Deshacer.",
      "Para dar o quitar páginas a un usuario, use Roles de páginas.",
    ],
  },
  "/auditoria": {
    titulo: "Auditoría",
    paraQue: "Saber qué tablas guardan historial y quién cambió qué.",
    pasos: [
      "Busque la tabla con el buscador y elíjala.",
      "Use los filtros (buscar en cualquier campo, usuario, operación, un registro puntual) para acotar los movimientos.",
      "Toque un movimiento para ver su historial.",
    ],
  },
  "/permisos": {
    titulo: "Roles de páginas",
    paraQue: "Definir qué páginas puede usar cada usuario y qué puede hacer en ellas.",
    pasos: [
      "Busque y elija al usuario.",
      "Agregue una página o toque una de las que ya tiene para modificar lo que puede hacer en ella (consultar, insertar, actualizar, borrar).",
      "Toque Guardar cambios.",
    ],
    consejos: [
      "Los botones de cada pantalla siguen estos permisos: sin permiso de insertar no aparece el botón de nuevo.",
      "Si una página nueva no aparece en el menú de alguien, revise acá que tenga el permiso de consultar.",
    ],
  },
  "/paginas": {
    titulo: "Crear páginas",
    paraQue: "Dar de alta las páginas que aparecen en el menú.",
    pasos: [
      "Busque por nombre, ruta, menú o número para ver las que ya existen.",
      "Toque Nueva página y complete el menú principal, el nombre y la ruta.",
      "Toque Crear página. Después dé los permisos en Roles de páginas: sin permisos, la página no le aparece a nadie.",
    ],
    consejos: [
      "La ruta debe ser de una pantalla que ya existe en el sitio; el sistema avisa si no la reconoce.",
    ],
  },

  /* --------------------------------- Sistema ---------------------------------- */

  "/account": {
    titulo: "Mi cuenta",
    paraQue: "Su sesión y cómo se ve el sitio.",
    pasos: [
      "En Apariencia elija el tema (Claro u Oscuro) y el color del sitio.",
      "Para salir, toque Cerrar sesión.",
    ],
    consejos: ["El tema y el color quedan guardados en este dispositivo."],
  },
  "/manual": {
    titulo: "Manual del usuario",
    paraQue: "Esta pantalla: explica cómo se usa cada pantalla a la que usted tiene acceso.",
    pasos: [
      "Escriba en el buscador lo que necesita; busca por nombre y por contenido.",
      "Toque una pantalla para ver para qué sirve y cómo se usa.",
      "Toque Abrir pantalla para ir directo a ella.",
    ],
    consejos: ["Solo se muestran las pantallas que su usuario puede usar."],
  },
};
