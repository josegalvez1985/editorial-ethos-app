# Juventud con Valores

> El repositorio, el `applicationId` del APK (`com.editorialethos.app`) y varias rutas
> internas todavía dicen **editorial-ethos**: es el nombre con el que nació el proyecto. La
> marca cambió el 04/08/2026; el identificador de la app **no se puede cambiar** sin que
> Android la trate como una app distinta y deje de instalarse encima de la que ya está en
> los teléfonos. Ver [`APK.md`](APK.md).

Sistema de gestión sobre Oracle APEX/ORDS: un sitio web que también se instala en Android.

| Carpeta | Qué es | Dónde termina |
| --- | --- | --- |
| [`backend/`](backend/) | Oracle: un script por módulo, con su paquete PL/SQL y sus endpoints ORDS | se corre a mano en APEX |
| raíz (`src/`) | Sitio web — TanStack Start + Vite + React Query | <https://www.ethospy.online/>, en GitHub Pages |
| [`android/`](android/) | APK de Capacitor: una cáscara que abre el sitio publicado | APK que se reparte a mano |
| [`mobile/`](mobile/) | App Expo / React Native de una etapa anterior | **ya no se compila** |
| [`.claude/`](.claude/) y [`CLAUDE.md`](CLAUDE.md) | Agentes, skills y reglas para Claude Code | no se publica: ver *4. Claude Code* |

**Hay un solo frontend vivo: el sitio.** El APK no tiene pantallas propias —su WebView carga el
sitio— y `mobile/` quedó con login, inicio y cuenta. Un cambio de UI se hace una sola vez, en
`src/`.

## 1. Backend (obligatorio, primero)

Nada funciona sin esto. Hay un script por módulo, todos idempotentes; el orden y el detalle de
cada uno están en [`backend/README.md`](backend/README.md).

1. APEX → SQL Workshop → SQL Scripts → sube y corre [`backend/auth.sql`](backend/auth.sql):
   login, token y el módulo ORDS `ethos`. Después, el script de cada módulo.
2. Copia la **URL base** que imprime `auth.sql` al final.
3. Ponla en `.env` (desarrollo) y en el `VITE_API_URL` de
   [`deploy.yml`](.github/workflows/deploy.yml) (producción).

Login: `POST auth/login`, `POST auth/logout`, `GET auth/me`. Token opaco de **6 horas** que
viaja en `Authorization: Bearer`.

> **Un `.sql` no se aplica solo, y un push publica enseguida.** Si un cambio toca el backend y
> el front, primero se corre el script en APEX y después se pushea: al revés, la pantalla nueva
> queda llamando a un endpoint que todavía no existe.

## 2. Sitio web

```bash
cp .env.example .env
npm install
npm run dev
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción (SSR, con proxy) |
| `npm run build:static` | Build estático para GitHub Pages — ver [`DESPLIEGUE.md`](DESPLIEGUE.md) |
| `npm run preview` | Sirve el build |
| `npm run lint` | ESLint |
| `npm run apk` | APK de Android — una cáscara que carga este sitio, ver [`APK.md`](APK.md) |

**En producción el sitio se sirve en <https://www.ethospy.online/> desde GitHub Pages** (el
`github.io` responde un `301` hacia el dominio). Cada push a `main` lo publica en unos dos
minutos: ver [`DESPLIEGUE.md`](DESPLIEGUE.md).

Cómo llega el navegador a Oracle depende de dónde corre el sitio:

| Dónde | Cómo llega a ORDS |
| --- | --- |
| `npm run dev` (y el build SSR) | Por el proxy [`src/routes/api/ords.$.ts`](src/routes/api/ords.$.ts): el navegador va a `/api/ords/...`, mismo origen, sin CORS |
| Producción (Pages) y el APK | **Directo a ORDS.** Pages es estático y el proxy no corre, así que depende del CORS abierto de ORDS |

## Módulos y menú

**El menú sale de la base** desde el 08/10/2026, salvo las partes fijas que van en el código.
Así queda, de arriba abajo:

| Parte | Quién la ve | De dónde sale |
| --- | --- | --- |
| **Inicio** | cualquiera con sesión | fijo, en el código |
| Núcleo de Datos, Operaciones, Reportes y Consultas, Administrador | quien tenga `PUEDE_CONSULTAR = 'S'` en `ROLES_PAGINAS` | la tabla `MENU_PAGINAS` |
| **Roles de páginas**, al principio de **Administrador** | quien tenga su página (la 2) con `PUEDE_CONSULTAR = 'S'` en `ROLES_PAGINAS` | el ítem, en el código; el permiso, de la base |
| **Crear páginas**, después de Roles de páginas | **solo JOSEG** | fija, en el código y en el paquete (`administra`) |
| **Manual del usuario**, en **Sistema** (22/12/2026) | cualquiera con sesión; adentro, solo las pantallas de su menú | fijo, en el código; el texto, en `src/lib/manual-usuario.ts` |
| **Mi cuenta**, en **Sistema** | cualquiera con sesión | fijo, en el código |

Hasta el 08/10/2026 las dos de administración tenían su propio grupo, **Administración**, justo
después de Inicio. Se juntaron con **Administrador**, el de la base: eran dos menús con casi el
mismo nombre y para lo mismo. El grupo se encuentra por nombre (sin importar tildes ni
mayúsculas); si algún día la base no tiene ningún menú Administrador, el sitio lo crea igual para
las dos fijas.

- **`MENU_PAGINAS`** dice qué pantallas hay, en qué menú principal van y con qué nombre.
- **`ROLES_PAGINAS`**, la misma tabla de permisos de APEX (`APP_ID` 40587), dice quién ve
  cada una.
- **Cada pantalla es una página** con su número, el mismo en las dos tablas. Una página nueva
  toma **el último número de `MENU_PAGINAS` más 1**, lo pone el sistema y no cambia nunca.
- **Crear una página no da permisos**, ni a quien la crea: se guarda solo en el menú y no le
  aparece a nadie hasta que el administrador se los da en **Roles de páginas** (desde el
  08/10/2026; antes quien la creaba quedaba con todos).
- **Roles de páginas se controla como en APEX** (desde el 08/10/2026; antes era fija para JOSEG y
  EDGARO): es la página 2 y la ve quien la tiene habilitada en `ROLES_PAGINAS`. Cada botón
  sigue su bandera —insertar, actualizar, borrar—, y el backend lo controla igual. El menú no
  la repite con el nombre de APEX (Roles de Usuarios): la muestra como Roles de páginas.
- **Crear páginas no depende de ningún rol**: quién la ve está en el paquete.

| Pantalla | Ruta | Quién | Para qué |
| --- | --- | --- | --- |
| **Roles de páginas** | `/permisos` | quien tenga la página 2 en `ROLES_PAGINAS` | Dar y quitar permisos a cada usuario (`ROLES_PAGINAS`), y copiarle los de otro. Buscador de usuarios y, desde el 12/10/2026, de las páginas de cada usuario (por nombre o número). Es la página 2 de APEX; sus modales 3 (Crear Rol) y 19 (Copiar Roles) son diálogos de esta misma pantalla, con los permisos de la 2 |
| **Crear páginas** | `/paginas` | solo JOSEG | Alta, modificación y baja de las páginas del menú (`MENU_PAGINAS`), con un buscador por nombre, ruta, menú principal o número |

**Si nadie tiene la página 2 habilitada, nadie puede dar permisos desde el sitio**: hay que
cargarlo en APEX. `roles_paginas.sql` lista al final quién la tiene y avisa si no hay nadie.
Cambiar quién usa Crear páginas es cambiar la función `administra` en
[`backend/roles_paginas.sql`](backend/roles_paginas.sql) y volver a correr el script.

### Sumar un módulo

1. Su pantalla en `src/routes/`.
2. Su descripción en `PANTALLAS`, en [`src/lib/navegacion.ts`](src/lib/navegacion.ts). **El
   ícono no se toca**: ya está en `ICONOS_MENU` y la pantalla usa ese mismo (ver *Cómo se ve el
   menú*).
3. Su fila en **Administrador → Crear páginas**: menú principal, nombre y ruta. El número lo
   pone el sistema (el último del menú más 1) y la página queda **sin permisos**.
4. Los permisos en **Administrador → Roles de páginas**, también los de quien la creó. Al
   crearla, el aviso trae un botón **Dar permisos** que lleva ahí.
5. **Su entrada en el Manual del usuario** (desde el 22/12/2026): un objeto con su ruta en
   [`src/lib/manual-usuario.ts`](src/lib/manual-usuario.ts) (para qué sirve, pasos y consejos),
   escrito para el usuario final: sin nombres de tablas, SQL, APEX ni fechas de commit, y con
   los botones como se ven en pantalla. Sin entrada, la pantalla no aparece en el manual. Lo
   mismo **cuando cambia cómo se usa una pantalla** que ya está: se corrige su entrada.

### Pasar una página de APEX al sitio

Las reglas acordadas desde el 08/10/2026. Valen para cada página que se recrea:

1. **Un script y un paquete por tabla** (`backend/<tabla>.sql`, `PKG_<TABLA>_ETHOS`), con su
   `src/lib/<tabla>.ts`. Nada de backends genéricos para varias tablas.
2. **Los modales de APEX no son páginas ni entradas del menú.** Son diálogos o secciones de la
   pantalla principal y usan los permisos de esa página. Ejemplos: Roles de páginas (2, 3 y
   19), Usuarios (67 y 68), Facilitadores (14, 15 y 63 a 66), Instituciones (16, 21, 33, 35,
   38, 43, 46 y 60).
3. **La página ya existe en `MENU_PAGINAS`** con su número de APEX y su ruta (ver
   [`backend/menu_paginas.sql`](backend/menu_paginas.sql)). No se crea otra: la pantalla usa esa
   ruta, y los permisos que ya tenía en `ROLES_PAGINAS` valen al publicarla.
4. **El ícono no se toca.** Ya está en `ICONOS_MENU`; la pantalla usa ese mismo. Solo se agrega
   la descripción en `PANTALLAS` (ver *Cómo se ve el menú*).
5. **Diseño moderno, no copia de APEX:**
   - listados en tarjetas, con buscador sin tildes ni mayúsculas;
   - filtros en pastillas que **bajan de línea** (`flex-wrap`), nunca una fila con scroll
     horizontal;
   - tablas de un nombre (Países, Nacionalidades, Materias, Énfasis) o con un "padre" (Departamentos, Ciudades,
     Barrios): `<CatalogoNombre>`, alta y edición en un diálogo;
   - fichas grandes (Facilitadores): una pantalla con secciones, las listas hijas adentro y un
     solo **Guardar** fijo al pie;
   - fichas con listas que son tablas aparte y tienen su propia página en APEX
     (Instituciones: autoridades, horario): **pestañas**; Datos con su Guardar al pie y cada
     lista guardada fila por fila en un diálogo. Las piezas de las fichas están en
     `components/ficha-ui.tsx`;
   - las listas de valores cortas como pastillas de un toque; campos y botones `rounded-xl`;
   - botones según los permisos de la página: sin insertar no hay "Nuevo", y así;
   - **todo reporte con detalle lleva el botón Excel** (desde el 12/10/2026): ver *Reportes:
     siempre con Excel*;
   - **y su tabla de detalle se ordena y se filtra por columna**, como el menú de columna de
     APEX (desde el 12/10/2026): ver *Reportes: orden y filtro por columna*;
   - **con marcos verticales entre columnas** (desde el 12/10/2026): ver *Reportes: marcos
     verticales en el detalle*.
6. **Ubicación en cascada:** se elige el nivel más bajo (ciudad, barrio) y el resto se deriva en
   el backend, para que país, departamento y ciudad no se contradigan.
7. **Documentar al terminar:** una fila en *Los módulos de hoy*, su entrada en el Manual del
   usuario (ver *Sumar un módulo*, paso 5), una en la tabla de scripts de
   [`backend/README.md`](backend/README.md) y una sección ahí con sus endpoints y decisiones.
   Las trampas de Oracle y ORDS que ya aparecieron están en
   [`backend/README.md`](backend/README.md) → *Pasar una página de APEX: el backend*.

### Una pantalla nueva que no viene de APEX

La primera fue **Envíos de Gráficas** (`/envios-graficas`, 13/10/2026): Jose pasó el DDL de
una tabla nueva y se armó back y front. Lo que cambia respecto de una página de APEX:

1. **El script crea la tabla si no existe**, tal cual vino el DDL, con su `_JN` y
   `SEQ_AUDITORIA`; si ya existe, no la toca. El trigger `_JNTRG` que viene con el export se
   reescribe con el usuario de la app (ver [`backend/README.md`](backend/README.md) → *Pasar
   una página de APEX: el backend*). Modelo: [`backend/envios_graficas.sql`](backend/envios_graficas.sql).
2. **No está en `MENU_PAGINAS`:** se da de alta en **Crear páginas** (menú principal, nombre y
   ruta; el número lo pone el sistema) y se le dan permisos en **Roles de páginas**. Hasta
   entonces el `GET` anda y guardar o borrar responden 403 **diciendo eso**, no un "sin
   permiso" a secas.
3. **El ícono no existe todavía:** se **propone** uno y se agrega a `ICONOS_MENU` **solo con el
   sí**, como **línea nueva al final**, con un comentario de la fecha y el pedido. Tiene que
   decir de qué trata la pantalla (Envíos de Gráficas es *envío de manuales al interior*:
   `Van`, no la imprenta) y **no repetir uno del menú** (`Truck` ya es Transferencias). Los
   íconos que ya están no se tocan nunca.
4. Lo demás, igual que una página de APEX: un script y un paquete por tabla, diseño moderno,
   reportes con Excel, documentar al terminar.
5. **Si cambia la forma de los datos** (una tabla que pasa a cabecera y detalle, un campo que
   se renombra), **subir `CACHE_BUSTER`** en [`src/lib/query-persist.ts`](src/lib/query-persist.ts).
   La caché de react-query se guarda en el navegador y, sin eso, la pantalla nueva recibe la
   lista con la forma vieja y revienta (pasó con Envíos de Gráficas el 13/10/2026).

**Combos de otras tablas en el formulario** (departamentos, ciudades, sucursales): el `GET` de
la pantalla los trae **livianos** (id y nombre), en vez de llamar a los listados de sus
pantallas, que cuentan los usos de cada fila. Y si la tabla no tiene fecha propia, "cargado el
… por …" sale de su bitácora `_JN`.

### Una tabla que comparte otra app

Desde el 24/11/2026 la base tiene objetos que **usa también otra app** (el formulario de
postulación): la tabla `PERIODOS_POSTULACION` y la columna `ANIOS_LECTIVOS.PROCESO_POSTULACION`.
Lo pidió Jose: el sitio las edita, pero **no puede pisar nada de lo que esa app usa**.

Desde el mismo día también `POSTULANTES_FACILITADORES` (Postulantes): esa ni siquiera se crea
si falta, porque su estructura es de la otra app.

1. **El script nunca le hace DDL.** La crea solo si no existe (instalación nueva); si está, ni
   un `ALTER`, ni constraints, ni triggers, ni comentarios. Lo único nuevo es lo nuestro: el
   paquete y las rutas del módulo `ethos`.
2. **Verificación previa antes de correrlo**, en el encabezado del `.sql` y solo de lectura:
   que el paquete y las rutas no existan para otra cosa, y qué triggers, tablas hijas y
   objetos de la otra app cuelgan de la tabla (sus triggers saltan también con lo que guarda el
   sitio).
3. **No se borran ni se "limpian" datos que la otra app puede mostrar** (por ejemplo, el motivo
   de una habilitación extraordinaria que se apaga queda como está).
4. **El formato lo decide la otra app:** `PROCESO_POSTULACION` va en **Markdown** porque así lo
   muestra ella (Jose, 24/11/2026). Ante la duda, se le pregunta a Jose antes de elegir.
5. **Un año con período no se borra:** la FK de `PERIODOS_POSTULACION` lo frena y Años Lectivos
   lo dice con un 409.

### Cómo se ve el menú

Desde el 08/10/2026, en la sidebar de escritorio y en la hoja **Menú** del celular:

- **Cada página y cada menú principal tiene un ícono distinto.** Los de las páginas, las del sitio
  y las de APEX que todavía no tiene, están en una sola lista, `ICONOS_MENU`; los de los menús
  principales, en `ICONOS_GRUPO` (todo en
  [`src/lib/navegacion.ts`](src/lib/navegacion.ts)). Una página o un menú nuevos, sin ícono
  asignado, reciben uno por palabra clave del nombre o uno libre de reserva: nunca el de otra.
- **Los menús principales se pliegan.** Arrancan cerrados, salvo el de la pantalla actual, que
  se abre solo al navegar. Lo abierto se recuerda en `localStorage` (`ethos-menu-abiertos`) y
  es lo mismo en la sidebar y en el celular. Inicio va siempre a la vista.
- Con la sidebar angosta (76px) cada menú principal se ve como su ícono sobre un recuadro
  tenue, y se despliega igual.
- Cuando una página de APEX se programa en el sitio, solo se suma su descripción en
  `PANTALLAS`, que es también la lista de rutas que existen: Crear páginas avisa con ella si
  una ruta no la tiene el sitio.

> **Los íconos del menú NO se cambian** (pedido el 08/10/2026). `ICONOS_MENU` **no se edita al
> programar una pantalla**: la pantalla usa el ícono que ya tiene ahí (por ejemplo, el `icon` de `<CatalogoNombre>`). No se "mejora" ni se reemplaza por otro
> que parezca más acorde: los usuarios reconocen cada página por su ícono. Cambiar uno es
> solo a pedido explícito. La única vez que la lista se edita es para **sumar** el de una
> pantalla nueva que no tenía, con el sí de Jose: ver *Una pantalla nueva que no viene de APEX*.

**El menú no es la seguridad.** Ocultar un módulo no impide llamar a su endpoint con el token.
Hoy solo los endpoints de menú, permisos y Usuarios controlan `ROLES_PAGINAS`; los demás piden solo
sesión. Ver [`backend/README.md`](backend/README.md) → *Menú y permisos*.

### Los módulos de hoy

| Menú principal | Módulo | Ruta | Backend |
| --- | --- | --- | --- |
| — | **Inicio**: arriba, **la tarjeta de cumpleaños** (14/10/2026, `components/cumpleanios.tsx`): los facilitadores activos que cumplen hoy, sacados de `fecha_nacimiento` de `GET facilitadores` (sin SQL propio); con su nombre y los años que cumple, una pastilla por cada uno si son varios, "Hoy es tu día" si el cumpleañero es quien entró, y una X que la oculta hasta mañana; los días sin cumpleaños no aparece. Después, filtros Año → Mes → **Semana** (o todas) → Desarrollo del índice, y los gráficos en este orden: **Actividad** (por día, tres barras: todas, desarrollados y no desarrollados, con una franja de fondo por día y una alerta en ámbar cuando los no desarrollados superan a los desarrollados; tocar una barra abre el día con sus facilitadores e instituciones), **Ubicación** y **Puntualidad** | `/home` | `intervenciones.sql` |
| Administrador | **Roles de páginas** (página 2 + modales 3 y 19) | `/permisos` | `roles_paginas.sql` |
| Administrador (fija) | **Crear páginas**, con un buscador por nombre, ruta, menú o número (12/10/2026) | `/paginas` | `menu_paginas.sql`, `roles_paginas.sql` |
| Núcleo de Datos | **Países**: alta, modificación y baja (solo si nada lo usa). Páginas 4 y 5 (modal) de APEX | `/paises` | `paises.sql` |
| Núcleo de Datos | **Nacionalidades**: alta, modificación y baja (solo si nada la usa). Páginas 12 y 13 (modal) de APEX | `/nacionalidades` | `nacionalidades.sql` |
| Núcleo de Datos | **Facilitadores**: listado con filtro activos/inactivos y la ficha completa (personales, ubicación, iglesia, herramientas, banco, nominado por, referencias, estudios y situación laboral) en una pantalla con un solo Guardar. Páginas 14, 15 y 63 a 66 (modales) de APEX. **Horarios bloqueados** (tabla nueva, 14/10/2026, no viene de APEX): un modal por facilitador, desde el botón al costado de su tarjeta (con cuántas franjas tiene en el año vigente) o desde su ficha; por año lectivo en pastillas, de lunes a viernes, varias franjas desde–hasta por día, "Copiar los de {año}" y **sin permisos propios**: quien entra a Facilitadores lo usa entero. **Foto carnet** (25/11/2026, `FOTO_CARNET`, aparte de la de perfil): arriba de Datos personales, **Subir, Reemplazar y Quitar**, en Cloudinary (carpeta `foto_carnet`), achicada en el navegador como las de facturas; tocarla la abre en grande. Se guarda con la ficha y la anterior se borra de Cloudinary al guardar (o al eliminar al facilitador). El listado la muestra en el círculo de cada tarjeta, en lugar de las iniciales | `/facilitadores` | `facilitadores.sql`, `facilitadores_dias_bloqueos.sql`, `cloudinary.sql` |
| Núcleo de Datos | **Departamentos**: los de cada país, filtrados y agrupados por país; alta, modificación y baja (solo si nada lo usa). Páginas 6 y 7 (modal) de APEX | `/departamentos` | `departamentos.sql` |
| Núcleo de Datos | **Ciudades**: las de cada departamento, filtradas y agrupadas por departamento; el país sale del departamento. Alta, modificación y baja (solo si nada la usa). Páginas 8 y 9 (modal) de APEX | `/ciudades` | `ciudades.sql` |
| Núcleo de Datos | **Barrios**: los de cada ciudad, filtrados y agrupados por ciudad; departamento y país salen de la ciudad. Alta, modificación y baja (solo si nada lo usa). Páginas 10 y 11 (modal) de APEX | `/barrios` | `barrios.sql` |
| Núcleo de Datos | **Instituciones**: listado con cómo va el año lectivo en cada una (horario, pre-horarios confirmados, postulaciones) y "Limpiar filtros", y la ficha con pestañas: **Datos** (con "asignar el facilitador a los pre-horarios"), **Autoridades** (directores y coordinadores, con alta de persona ahí mismo), **Horario** (por año, con "copiar el del año anterior"), **Pre-horarios** (con la vista Planilla en el formato del Formulario N° 1 y su PDF, imagen y Excel, y el Form. 3 del facilitador) y **Postulaciones** (grillas editables iguales a los IG de la 43 y la 38, con la lupa, todas las filas a la vista, los manuales en su color, los días agrupados en Desde/Hasta y las horas escritas con un clic, con "horarios de otro año", postulaciones por año y el Formulario N° 1 en **PDF, imagen y Excel**, y el **Form. 3** (agenda semanal) de su facilitador, y el **Acuerdo Específico de Cooperación** en PDF, 18/11/2026). Páginas 16, 21, 33, 35, 38, 43, 46 y 60 de APEX | `/instituciones` | `instituciones.sql`, `instituciones_directores.sql`, `instituciones_coordinadores.sql`, `horario_instituciones.sql`, `pre_horarios.sql`, `postulaciones.sql`, `directores.sql`, `coordinadores.sql` |
| Núcleo de Datos | **Docentes**: activos e inactivos en pastillas, buscador por nombre, CI o teléfono, aviso de CI o nombre repetido; uno en uso no se borra, se marca inactivo. El diálogo dice **dónde está**: institución y ciudad del año lectivo actual, con un botón para ver los años anteriores, y cada institución lleva a su ficha (19/10/2026). Páginas 41 y 42 (modal) de APEX | `/docentes` | `docentes.sql` |
| Núcleo de Datos | **Materias** y **Énfasis**: alta, modificación y baja (solo si nada los usa, contando pre-horarios y postulaciones). Páginas 17/18 y 26/27 (modales) de APEX | `/materias`, `/enfasis` | `materias.sql`, `enfasis.sql` |
| Núcleo de Datos | **Índices**: los de cada manual, agrupados y en orden, con pastillas por manual y buscador; el alta propone el número siguiente y "Agregar y seguir" carga un índice entero de corrido. No repite un número dentro del manual; uno en uso no se borra ni cambia de manual. Estado activo por índice, y el botón **Manuales** abre un panel con un interruptor por manual: inactivarlo inactiva todos sus índices y activarlo los activa a todos (los nuevos heredan el estado del manual). Páginas 28 y 29 (modal) de APEX | `/indices` | `indices.sql` |
| Núcleo de Datos | **Horarios de Instituciones**: una tarjeta por institución con cada turno (rango, bloques y total), por año, con filtro por turno, buscador y **"Sin horario"** (las activas que faltan, avisando si tienen el de otro año para copiar). Tocar una abre su horario completo, el mismo de la ficha. Páginas 31 y 32 (modal) de APEX | `/horarios-instituciones` | `horario_instituciones.sql`, `instituciones.sql` |
| Núcleo de Datos | **Directores**: las personas, con qué institución dirige hoy cada una; pastillas Todos / Activos / Sin institución, buscador por nombre, CI, teléfono o institución, y en el diálogo dónde figura (lleva a la pestaña Autoridades). CI repetida se frena; uno que figura en alguna institución no se borra. Páginas 34 y 35 (modal) de APEX | `/directores` | `directores.sql`, `instituciones_directores.sql` |
| Núcleo de Datos | **Instituciones y Directores**: una tarjeta por institución con sus directores (cargo, nivel, turno, período y teléfono para llamar); pastillas Vigentes / **Sin director** (las activas que hoy no tienen, con el último que tuvieron) / Todas, por período y por nivel, y buscador. Alta y edición en el mismo diálogo de la ficha, eligiendo la institución. Páginas 36 y 37 (modal) de APEX | `/instituciones-directores` | `instituciones_directores.sql`, `directores.sql`, `instituciones.sql` |
| Núcleo de Datos | **Instituciones y Coordinadores**: la misma pantalla que Instituciones y Directores, para `INSTITUCIONES_COORDNADORES` (tipo en lugar de cargo; pastilla **Sin coordinador**). Páginas 47 y 48 (modal) de APEX | `/instituciones-coordinadores` | `instituciones_coordinadores.sql`, `coordinadores.sql`, `instituciones.sql` |
| Núcleo de Datos | **Coordinadores**: la misma pantalla que Directores, para las personas de `COORDINADORES`. Páginas 45 y 46 (modal) de APEX | `/coordinadores` | `coordinadores.sql`, `instituciones_coordinadores.sql` |
| Núcleo de Datos | **Años Lectivos**: desde el 24/11/2026 **tan simple como Materias** (pedido de Jose): tarjetas en grilla con el año, la descripción, las fechas, qué datos tiene y la marca **Vigente**; alta y edición en un diálogo, y el vigente se cambia con su interruptor "Año vigente" (desactiva el anterior en la misma operación). El alta propone el año siguiente con las fechas un año después y avisa si se pisan. Con datos no se borra ni cambia de número; el vigente no se borra. **Cuando el vigente deja de serlo** (se crea uno nuevo como vigente, "Hacer vigente" otro o se le apaga "Año vigente"), el trigger `TRG_ANIOS_LECTIVOS_INACTIVAR` **inactiva todas las instituciones (`ESTADO = 'I'`) y todos los facilitadores (`ACTIVO = 'NO'`)**, también desde APEX (23/11/2026, pedido de Jose). **Se reactivan al confirmar un pre-horario** del año nuevo (`TRG_PRE_HORARIOS_REACTIVAR`, en `pre_horarios.sql`): su institución y su facilitador, **pero no las autoridades**, que se activan aparte desde la pestaña Autoridades. También se pueden activar a mano desde su ficha. El interruptor lo avisa antes y el aviso de guardado dice cuántas instituciones y facilitadores se inactivaron. Arrastra a las autoridades por `TRG_UPD_ESTADO_INSTITUCIONES` (ver [`backend/README.md`](backend/README.md) → *Al cambiar el año vigente*). **Proceso de postulación** (24/11/2026): `PROCESO_POSTULACION`, el texto que el postulante acepta en el formulario de **otra app que comparte la base**, en **Markdown** porque así lo muestra esa app. Se abre desde el diálogo de cada año; editor con barra de formato (título, negrita, cursiva, listas, enlace, nota, separador; Ctrl+B/I/S), vista previa al lado (pestañas en el celular), plantilla Etapas/Documentos/Requisitos o "Copiar el de {año}", y aviso al cerrar sin guardar. Se guarda aparte (`PUT anios-lectivos/:id/proceso`, texto crudo a CLOB): guardar el año no lo toca. Páginas 57 y 59 (modal) de APEX | `/anios-lectivos` | `anios_lectivos.sql` |
| Núcleo de Datos | **Postulantes** (24/11/2026, pantalla nueva, no de APEX): las postulaciones de facilitadores que llegan por el formulario JV26 y la app de facilitadores (**la tabla `POSTULANTES_FACILITADORES` es de esa otra app**: el sitio revisa, corrige y borra, no da de alta). **Listado** por año lectivo (arranca en el vigente) y por estado (**Pendientes**, Aprobadas, Rechazadas, Todas; arranca en Pendientes si hay), con buscador por nombre, CI, correo o teléfono y Excel; cada tarjeta con la foto, CI, ciudad, cuándo llegó, si es **nuevo** o **ya fue facilitador** y cuántos **documentos** tiene de los que le corresponden. **Ficha** con la foto, Llamar / WhatsApp / Correo, **Aprobar** (lo **pasa a Facilitadores**: lo crea, o actualiza el que ya era facilitador o tiene su cédula, y queda activo con sus estudios), **Rechazar** (pide el motivo) y **Volver a pendiente**, y los datos en pestañas: Datos (con el domicilio en un **mapa** que se corrige tocándolo), Estudios y trabajo (cada nivel con su título o constancia al lado), Disponibilidad (de lunes a viernes y turno), Iglesia, Banco y **Documentos**: los de Cloudinary (foto, cédula frente y dorso, títulos) con miniatura, **Ver, Descargar, Reemplazar y Quitar** —lo reemplazado o quitado se borra de Cloudinary al guardar— y los de OneDrive (CV, certificado de no agresor, antecedentes) como enlaces. Un solo Guardar. Eliminar borra la postulación y sus archivos de Cloudinary. Sus datos no se guardan en el navegador | `/postulantes` | `postulantes_facilitadores.sql`, `cloudinary.sql` |
| Núcleo de Datos | **Feriados Nacionales**: el próximo feriado arriba con cuánto falta; por año en pastillas y agrupados por mes, con día de la semana y fin de semana; **"Copiar los de {año anterior}"** (mismo día y mes, saltea los que ya están). Un día no se carga dos veces. Páginas 70 y 71 (modal) de APEX | `/feriados` | `feriados.sql` |
| Núcleo de Datos | **Períodos de Postulación** (24/11/2026, pantalla nueva, no de APEX), **tan simple como Materias**: una tarjeta por período con el año, inicio → fin y cómo está hoy (abierta, abre en N días, cerrada o abierta por **habilitación extraordinaria**, que pide motivo). "Nuevo período" elige el año entre los que no tienen (un período por año) y propone las fechas del año anterior un año después. **La postulación de un año está abierta** si hoy cae entre su inicio y su fin, **o** si tiene la habilitación extraordinaria activada (aunque esté fuera de fecha). **La tabla `PERIODOS_POSTULACION` es compartida con otra app** sobre la misma base: el sitio no le cambia la estructura ni borra el motivo al quitar la habilitación. Por ahora es solo configuración: no frena ninguna postulación | `/periodos-postulacion` | `periodos_postulacion.sql` |
| Núcleo de Datos | **Etapas**: numeradas por año ("2ª etapa 2026"), la en curso arriba con cuánto falta, una **línea de tiempo del año** con cada etapa y el día de hoy, y aviso de las que se pisan. El alta propone la siguiente con el mismo largo; en uso no se borra. Páginas 79 y 80 (modal) de APEX | `/etapas` | `etapas.sql` |
| Núcleo de Datos | **Áreas de Evaluación**: alta, modificación y baja (solo si ningún ítem ni evaluación la usa), con `<CatalogoNombre>`. Páginas 81 y 82 (modal) de APEX | `/areas-evaluacion` | `areas_evaluaciones.sql` |
| Núcleo de Datos | **Evaluaciones** (los ítems): agrupados por área con pastillas y buscador; cada uno dice en cuántas evaluaciones se usó (en uso no se borra ni cambia de área). "Agregar y seguir" para cargar varios de corrido. Páginas 83 y 84 (modal) de APEX | `/items-evaluacion` | `evaluaciones.sql` |
| Núcleo de Datos | **Escalas de Evaluaciones**: la escala por **tramos** (Deficiente, Aceptable…) sobre una barra de 0 al máximo; "Editar tramos" cambia topes y textos de todos a la vez; avisa si faltan números. Las filas sueltas, a mano como en APEX (una usada no se borra ni cambia de número). Páginas 85 y 86 (modal) de APEX | `/escalas-evaluacion` | `escalas_evaluaciones.sql` |
| Operaciones | **Postulaciones** (con el formato de APEX, a pedido): filtros Año / Departamento / Ciudades / Barrios / Institución / Turno encadenados, botones **Generar** (8 filas), **Eliminar** (solo el año elegido; saltea las que tienen intervenciones o evaluaciones), **Imprimir** (el PDF oficio apaisado de la 20) y Limpiar Filtros; la grilla con las columnas y colores del IG y el lápiz que abre el modal 22 con sus campos y colores. La grilla **carga recién con una institución elegida** (antes de eso solo se piden los años) y tiene la lupa y todas las filas a la vista, como las de la ficha. Páginas 20 y 22 (modal) de APEX | `/postulaciones` | `postulaciones.sql` |
| Reportes y Consultas | **Cantidad de Alumnos por Grado**: la suma de alumnos de cada grado (2° a 3M) de las postulaciones activas, por institución + facilitador + año. Filtros Año (el actual de entrada, o "Todos los años") / Facilitador (con "Sin facilitador") / Departamento / Ciudad / Barrio / Institución, cada opción con cuántas filas y alumnos quedan, buscador y Restablecer. Arriba el total de alumnos; abajo **el reporte de APEX** con sus columnas en orden, el total de cada grado al pie, la paginación arriba, orden y filtro por columna y **Excel**. Página 49 de APEX | `/consulta-alumnos-grado` | `postulaciones.sql` (sin SQL propio: usa `postulaciones/todas`) |
| Reportes y Consultas | **Cantidad de Manuales**: la suma de cada manual (Ser a Liderazgo) de las postulaciones activas, por institución + facilitador + año. Filtros Año (el actual de entrada, o "Todos los años"; APEX lo tenía fijo en 2026) / Institución / Facilitador (con "Sin facilitador"), con cuántas filas y manuales quedan, buscador y Restablecer. Arriba el total de manuales; abajo **el reporte de APEX** con el total de cada manual al pie, la paginación arriba, orden y filtro por columna y **Excel**. Página 50 de APEX | `/consulta-cantidad-manuales` | `postulaciones.sql` (sin SQL propio: usa `postulaciones/todas`) |
| Reportes y Consultas | **Intervenciones no realizadas**: las marcaciones con el índice no desarrollado. Facetas Año (el actual de entrada, o "Todos los años"), Mes, Fecha, Motivo Desarrollo, Institución y Facilitador, con cuántas quedan; buscador y Restablecer; un resumen (no realizadas, facilitadores, instituciones, motivo más frecuente); el reporte de APEX con sus 10 columnas (Facilitador, Institución, Fecha, Motivo, Observación, Manual, Índice, Turno, Grado, Sección), la última primero, 50 por página, orden y filtro por columna y **Excel**. Página 69 de APEX | `/intervenciones-no-realizadas` | `intervenciones.sql` (`intervenciones/no-realizadas`) |
| Reportes y Consultas | **Consulta de Facilitadores**: de solo lectura (para editar está Facilitadores). La faceta Activo (Sí/No con cuántos; sin dato cuenta como No, como en APEX), el buscador sobre sus datos y Restablecer; un resumen (facilitadores, activos, inactivos, edad promedio); el reporte de APEX con sus 10 columnas visibles (Nombre Completo, que abre la ficha, Nro CI, Nacionalidad, Fecha Nacimiento, Edad, Estado Civil, Con Quién Vive, Hijos, Teléfono, Observación), por nombre, orden y filtro por columna y **Excel**. Página 62 de APEX | `/consulta-facilitadores` | `facilitadores.sql` (sin SQL propio: usa `GET facilitadores`, que desde el 12/10/2026 trae esas columnas) |
| Reportes y Consultas | **Consulta de Instituciones**: de solo lectura (para editar está Instituciones). La faceta Estado (con cuántas; **sin estado cuenta como Inactiva**, como en APEX), el buscador y Restablecer; un resumen (instituciones, activas, inactivas, sin facilitador); el reporte de APEX con sus 8 columnas visibles (Institución, que abre la ficha, Departamento, Ciudad, Barrio, Dirección, Zona, Facilitador, Comentario), por nombre, orden y filtro por columna y **Excel**. Página 61 de APEX | `/consulta-instituciones` | `instituciones.sql` (sin SQL propio: usa `GET instituciones`, que desde el 12/10/2026 trae el comentario) |
| Reportes y Consultas | **Auditoría de Intervenciones**: la bitácora `INTERVENCIONES_JN`, quién insertó, modificó o borró cada intervención. Período con atajos (este mes de entrada), Usuario (con el nombre del facilitador) y Operación (Todos / Insertó / Actualizó / Borró, con cuántos), Limpiar Filtros, sin Consultar. El reporte con las 22 columnas de APEX en su orden, la operación en pastilla verde/azul/roja, los ids con su nombre, la **fecha de auditoría en hora de Paraguay** (APEX mostraba UTC), el mapa, la lupa, orden y filtro por columna y **Excel**. Página 58 de APEX | `/auditoria-intervenciones` | `auditoria_intervenciones.sql` |
| Reportes y Consultas | **Totales por Facilitador**: cuántas intervenciones hizo cada facilitador en cada institución en un período, y su total a razón del sueldo por intervención. Período con atajos, Facilitadores (con "Todos", que en APEX no andaba), Desarrollo Sí/No, Sueldo y Limpiar, sin Consultar; los tres totales con los colores de APEX; el reporte Facilitador / Institución / Cantidad / Total / Detalle (la 78, un diálogo con las marcaciones) con la suma al pie, orden y filtro por columna y **Excel**. **Ocultar institución** (27/10/2026): una fila por facilitador con todas sus instituciones sumadas, los mismos totales, el Excel sin esa columna y el Detalle con la institución de cada intervención. **Facturas** (04/11/2026, no vienen de APEX): la columna **Factura** dice qué facturas del facilitador tocan el período (verde, "· sin foto" si falta la foto) o **Sin factura · Ver facturas**; las dos abren la lista de todas las facturas del facilitador, donde se cargan, modifican y borran; se ordena y se filtra ("Sin factura") como las otras y sale en el Excel. El botón **Facturas** abre el diálogo con **todas las cargadas, agrupadas por facilitador** (o solo las del período): resumen (facturas, intervenciones, total facturado, sin foto), los facilitadores que todavía no facturaron (un toque carga la suya) y una tarjeta por factura con su foto, lo facturado y si **coincide con lo que da hoy el reporte**. El alta propone el período del reporte, la cantidad del facilitador (todas sus instituciones) y el sueldo de la pantalla; avisa antes de guardar si el número está repetido o el período se pisa con otra factura suya. **La foto o el PDF** se sube a Cloudinary al elegirlo (firmado por Oracle). **La foto se achica en el navegador antes de subir** (hasta 600 KB: prueba de 2000 px y JPEG 85 % para abajo y se queda con la más nítida que entra; de 3–8 MB queda en ~250–500 KB, legible con timbrado incluido); el PDF sube tal cual, hasta 3 MB y se ve en grande en el mismo diálogo. **Sin permisos propios**: quien llega a la página ve, carga, modifica y borra facturas; el backend pide solo sesión. Si el backend de facturas no responde, el reporte se ve igual, sin la columna. Página 55 de APEX | `/totales-facilitador` | `intervenciones.sql` (`intervenciones/resumen-periodo`, el mismo del Resumen, desde el 27/10/2026); las facturas, `facturas_facilitadores.sql` y `cloudinary.sql` |
| Reportes y Consultas | **Pagos a Facilitadores** (04/11/2026, no viene de APEX), el reporte de **Tesorería**: las facturas **emitidas** en un período (por **fecha de la factura**; entra con el mes anterior), una por fila, con el facilitador (CI, RUC, emisor), la factura (número, timbrado, fecha, período, intervenciones, sueldo, monto, observación, enlace a la foto) y sus **datos bancarios** (banco, sucursal, titular y su CI, tipo y número de cuenta). Filtro por facilitador y Limpiar; Facturas, Facilitadores, Intervenciones y **Total a pagar** de lo filtrado; la suma al pie; orden y filtro por columna, **Excel** y **PDF** **con el formato de la planilla de Tesorería** (30/11/2026, Jose; antes el PDF iba por facilitador): columnas MES, NR. FACTURA, FECHA EMISIÓN, CANT., BI-VOC. (el monto), NOMBRE COMPLETO, NOMBRE DE BANCO, CI TITULAR, TIPO CTA., NR. CTA. (como texto), FACTURA (VIRTUAL/FÍSICA, esta en rojo), FACT. ORIG (1 si es física), NOMBRE EMISOR y, solo en el Excel, confirm y NRO OP vacías para que las complete Tesorería; encabezados con los colores de la planilla, el banco sin pintar (lo marca Tesorería), MES del período, por nombre y con TOTAL al pie. El Excel es un `.xlsx` con autofiltro (`src/lib/planilla-pagos.ts`); el PDF, A4 apaisado (`src/lib/pdf-pagos-facilitadores.ts`). Las **por revisar** salen junto con las demás (decisión de Jose). **Sale aunque no haya facturas** (30/11/2026, Jose): quien tiene intervenciones desarrolladas en el período y ninguna factura aparece con la pastilla **Sin factura** y lo calculado, cantidad × **sueldo por intervención** (editable, 30.000 de entrada; la cantidad con la regla del Resumen de Intervenciones), con sus datos bancarios, en la tabla, los totales, el Excel y el PDF. Un facilitador **sin banco o sin número de cuenta** se marca en ámbar con un aviso arriba. **Con permiso de página en el backend** (`PUEDE_CONSULTAR`): trae cuentas bancarias. Por lo mismo la consulta **no se guarda en el navegador** (`META_PAGOS`). Ícono `Banknote`. Hay que darla de alta en **Crear páginas** (Reportes y Consultas, ruta `/pagos-facilitadores`) y darle permisos en **Roles de páginas** | `/pagos-facilitadores` | `facturas_facilitadores.sql` (`facturas-facilitadores/pagos`) |
| Reportes y Consultas | **Resumen de Intervenciones**: lo que se le paga a cada facilitador. Período con atajos (Este mes, Mes anterior, semanas, otro), Institución, Facilitadores (recortados por la institución), Desarrollo Sí/No, **Sueldo por intervención** (30.000 de entrada) y Limpiar, sin botón Consultar. **Total Intervenciones** y **Total Salario** con los colores de APEX. El reporte: una intervención por clase y día (la regla de APEX), las horas en sus colores, Dif. Min. azul/rojo, las postulaciones de la clase, la lupa que las abre (la 54) y el Historial del día (la 56) como diálogos, el mapa, orden y filtro por columna y **Excel**. Página 53 de APEX | `/resumen-intervenciones` | `intervenciones.sql` (`intervenciones/resumen-periodo`) |
| Reportes y Consultas | **Intervenciones Realizadas**: lo más parecida a APEX. Filtros Año, Mes (pastillas con su cuenta; entra con el mes en curso), Fecha, Facilitador, Institución y ¿Desarrollo?, cada uno con cuántas quedan, buscador, los botones verdes **"Todos los meses"** y **"Todas las fechas"** y Restablecer. El reporte con las columnas de APEX en su orden: el lápiz que abre la intervención (`/intervenciones/$id`, la 51 de APEX), Hora en amarillo, Hora Desde en verde, Hora Hasta en naranja, **Dif. Min.** en rojo (llegó tarde), azul (antes) o gris, con su total al pie, el link al mapa, 50 filas por página con la paginación arriba, la lupa, orden y filtro por columna y **Excel**. Página 52 de APEX | `/consulta-intervenciones` | `intervenciones.sql` (`intervenciones/realizadas`) |
| Operaciones | **Intervenciones en el Mapa**: período con atajos (Hoy, Esta semana…), facilitador (con cuántas marcaciones tiene) e institución, sin botón "Ver"; resumen con las marcaciones **lejos** de la institución (más de 1 km del punto que se deduce de sus marcaciones); mapa grande (Leaflet + OpenStreetMap) con pines numerados por hora, el recorrido de cada día y cada institución; línea de tiempo por día que vuela el mapa a cada marcación. Página 25 de APEX | `/mapa-intervenciones` | `intervenciones.sql` |
| Núcleo de Datos | **Sucursales**: alta, modificación y baja (solo si nada la usa) | `/sucursales` | `sucursales.sql` |
| Operaciones | **Evaluaciones** de facilitadores, con su calificación y su cierre | `/evaluaciones` | `evaluaciones_facilitadores.sql` |
| Operaciones | **Intervenciones**: carga manual de las que quedaron sin registrar | `/intervenciones` | `intervenciones_crud.sql` |
| Operaciones | **Inventario de manuales**: conteo físico por manual y sucursal; al cerrar, actualiza las existencias. El conteo en curso se descarta y el último cierre se revierte | `/inventario` | `inventarios.sql` |
| Operaciones | **Transferencias de manuales**: envío entre sucursales (cabecera y detalle), repartido por **facilitador e institución**: cada línea dice a qué facilitador y en qué institución van los manuales (obligatorios; las líneas viejas figuran como "Sin asignar"). Al recibir, mueve las existencias. Una recibida se revierte (vuelve a pendiente) o se elimina, devolviendo las existencias. **La cantidad se sugiere** (13/10/2026) con lo que el facilitador postuló en esa institución (postulaciones activas del año lectivo actual): la tarjeta nueva se llena sola y cada línea dice lo postulado; los manuales del catálogo se cruzan con las columnas de `POSTULACIONES` por el nombre. **Cada transferencia tiene su PDF y su Excel** (13/10/2026, en `/transferencias/$id`): el PDF con el logo se abre en una pestaña nueva, con los datos y el estado, el total por manual, el detalle por facilitador e institución y las firmas de quien entrega y quien recibe; el Excel es un `.xlsx` **con el mismo formato que el PDF** (logo, colores, celdas unidas, listo para imprimir en A4), armado con `exceljs`, que se carga recién al tocar el botón. Los dos salen de lo guardado | `/transferencias` | `transferencias.sql`; la sugerencia usa `postulaciones/todas` de `postulaciones.sql`, sin SQL propio |
| Operaciones | **Envíos de Gráficas** (pantalla nueva, 13/10/2026, no viene de APEX): **cabecera y detalle** como Transferencias. Cada envío es una gráfica y una fecha, con sus **destinos** (departamento, ciudad, sucursal y cuántos manuales de cada uno). Cada destino tiene además un **comentario** (`COMENTARIO`, hasta 2000). El listado: los totales de lo filtrado por manual (con sus colores); filtros en pastillas por año, sucursal y gráfica con cuántos envíos, buscador (también en los comentarios) y Restablecer; tarjetas con la fecha, los destinos y los manuales. **Sin PDF ni Excel generales** (13/10/2026: salen solo por envío). **Los paquetes:** cada cantidad se divide en paquetes de 100, 50 y 25 y lo que sobra va suelto (no se guarda, se calcula): en el formulario debajo de cada manual y por destino, y en el comprobante. El alta y la edición en su pantalla (`/envios-graficas/nuevo` y `/envios-graficas/$id`): la gráfica con las ya usadas como sugerencia, la fecha y una tarjeta por destino (la ciudad se busca sin elegir antes el departamento; el total en vivo); el pie fijo dice qué falta. **Cada destino sugiere sus cantidades**: la suma de cada manual en las postulaciones activas del año lectivo actual de las instituciones de esa ciudad (el criterio de Cantidad de Manuales), con el detalle por institución y un aviso si ese año ya se mandó algo a esa ciudad en otro envío; se cargan solas con los campos vacíos y nunca pisan lo escrito. Cada envío tiene su **comprobante en PDF y en Excel con el mismo formato** (en `/envios-graficas/$id`): por manual, destinos (cada uno con su comentario debajo), **armado de paquetes** por destino y manual, y una firma para la gráfica y una por sucursal | `/envios-graficas` | `envios_graficas.sql` (crea las tablas si faltan); la sugerencia usa `postulaciones/todas` de `postulaciones.sql`, sin SQL propio |
| Reportes y Consultas | **Agendas**: el horario semanal, con **Excel** de todo lo filtrado (junta las páginas del backend) | `/agendas` | `agendas.sql` |
| Reportes y Consultas | **Reporte diario del facilitador** (el Form. 2; pantalla nueva, 26/10/2026, no viene de APEX): para un facilitador en una institución y un rango de fechas, la planilla oficial con sus clases (una por postulación activa y día, las secciones juntas, por turno con subtotal) y las intervenciones del período en las columnas de la 1° a la 4° (índice, fecha, motivo si no se desarrolló, 1/0) con el TOTAL. **El período es normalmente un mes completo:** entra con el mes en curso (del 1 al último día), con "Este mes", "Mes anterior" y el selector de Mes; fechas desde/hasta para otros casos, **Buscar etapa** (llena las fechas desde `ETAPAS`), la línea roja de la etapa editable, Facilitador e Institución filtrados entre sí; la vista previa es la misma imagen que se descarga, y avisa si una clase tiene más de 4 intervenciones en el período o si una postulación no tiene horario. Sale en **PDF, imagen y Excel** con el mismo formato. Recuperaciones y título de las autoridades, en blanco. Ver *Reportes armados sobre `V_POSTULACIONES`* | `/reporte-diario-facilitador` | sin SQL propio: `postulaciones.sql`, `intervenciones_crud.sql` y `facilitadores.sql` |
| Reportes y Consultas | **Agenda semanal del facilitador** (el Form. 3; pantalla nueva, 26/10/2026, no viene de APEX): la semana de un facilitador en un año lectivo, con el formato de la planilla oficial: mañana y tarde, cada clase (curso/grado, nombre completo de la institución y Cant.) en su día y su hora, las postulaciones del mismo horario e institución juntas ("7° A+B", "8°&9°") contando 1, subtotales TM y TT y el TOTAL, y en rojo sus **horarios bloqueados** de ese año. Año lectivo en pastillas y facilitador con buscador; la vista previa es la misma imagen que se descarga, y avisa de las postulaciones de la noche o sin horario, que no salen. Sale en **PDF, imagen y Excel** con el mismo formato. Ver *Reportes armados sobre `V_POSTULACIONES`* | `/agenda-semanal-facilitador` | sin SQL propio: `postulaciones.sql` y `facilitadores_dias_bloqueos.sql` |
| Reportes y Consultas | **Consulta de inventarios**: dos vistas en pastillas (12/10/2026). **Último conteo** (la que abre, la página 76 de APEX): el último conteo de cada manual en cada sucursal, con las facetas Sucursal y Manual, buscador, Sucursal / Manual / Fecha / Cantidad Física con el total al pie, orden y filtro por columna y **Excel**; sin la columna Título de APEX, que repetía cada conteo una vez por índice del manual. **Historial**: los conteos pendientes y cerrados de un período por sucursal, gráfico comparativo entre inventarios, PDF con el logo y **Excel** | `/consulta-inventarios` | `inventarios.sql` (sin cambios: las dos vistas leen `inventarios/historial`) |
| Reportes y Consultas | **Monitoreo de Facilitadores**: las evaluaciones de los facilitadores ítem por ítem (una fila de `EVALUACIONES_FACILITADORES` por ítem). Año (el en curso de entrada, o "Todos los años"), las facetas Facilitador e Institución con cuántas filas, buscador y Restablecer; un resumen (filas, facilitadores, instituciones, sin cerrar); el reporte de APEX con sus 14 columnas (Nombre Apellido, que abre la evaluación, Institución, Ciudad, fechas, Evaluado Por, Área, Evaluación, Calificación y Escala Descripción de `ESCALAS_EVALUACIONES`, aspectos, Observación Admin, Cerrado), por fecha, 50 por página, orden y filtro por columna y **Excel**. Página 87 de APEX | `/monitoreo-facilitadores` | `evaluaciones_facilitadores.sql` y `escalas_evaluaciones.sql` (sin SQL propio) |
| Reportes y Consultas | **Historial de Inventarios de Manuales**: todos los conteos de cada sucursal (la página 77 de APEX), con las facetas Sucursal y Manual, buscador, Sucursal / Manual / Fecha / Cantidad Física con el total al pie, 50 por página, orden y filtro por columna y **Excel**; sin la columna Título de APEX (el mismo error que la 76). Es el mismo componente que el Último conteo de la 76 (`reporte-conteos.tsx`), en modo `todos`; un aviso lleva al Historial con gráfico y PDF de Consulta de inventarios | `/historial-inventarios` | `inventarios.sql` (sin cambios: `inventarios/historial`) |
| Reportes y Consultas | **Consulta de transferencias**: envíos entre sucursales por ruta, por manual y por facilitador (con filtro por facilitador), con el detalle de cada una, PDF y **Excel** (una fila por línea, con facilitador e institución) | `/consulta-transferencias` | `transferencias.sql` |
| Reportes y Consultas | **Consulta de postulaciones**: las activas de un año, combinables por ciudad, institución, facilitador y "¿tiene facilitador?" (cada opción dice cuántas quedan con los otros filtros), con buscador, Restablecer y la descarga para **Excel** (CSV con `;`). Arriba el resumen (postulaciones, instituciones, con y sin facilitador, con el % cubierto); abajo **el reporte de APEX** (a pedido, 12/10/2026): sus columnas en su orden, los manuales en sus colores, ordenado por turno y días, orden y filtro por columna, 50 filas por página y con la lupa. El nombre de la institución abre el modal 22 (el mismo de `/postulaciones`, en [`editor-postulacion.tsx`](src/components/editor-postulacion.tsx)). Página 24 de APEX | `/consulta-postulaciones` | `postulaciones.sql` (sin SQL propio: usa `postulaciones/todas`) |
| Reportes y Consultas | **Instituciones y Facilitadores**: qué facilitadores van a cada institución. Filtros Año (el actual de entrada, o "Todos los años") / Departamento / Ciudad / Barrio / Institución / Facilitador (con "Sin facilitador"), cada opción con cuántas instituciones quedan con los otros, buscador y Restablecer. Arriba un resumen; abajo **el reporte de APEX** (a pedido, 12/10/2026): los pares sin repetir institución + facilitador + año con sus seis columnas en el mismo orden, ordenado por institución y facilitador, orden y filtro por columna, 50 filas por página y **Excel**. Página 44 de APEX | `/consulta-instituciones-facilitadores` | `postulaciones.sql` (sin SQL propio: usa `postulaciones/todas`) |
| Administrador | **Usuarios**: las cuentas del workspace, con su estado y cuántas páginas tienen; activar y bloquear. Páginas 67 y 68 (modal) de APEX | `/usuarios` | `usuarios.sql`, `auth.sql` |
| Administrador | **Auditoría**: qué tablas tienen bitácora y quién cambió qué | `/auditoria` | `auditoria.sql` |
| — (botón flotante) | **Asistente con IA** — **desactivado desde el 14/12/2026** (oculto en el sitio y bloqueado en el backend con la clave `ACTIVO` de su configuración). (15/10/2026, no viene de APEX): el botón redondo con destellos de abajo a la derecha, en todas las pantallas (si tapa algo, **se arrastra** a otro lugar y ahí queda; desde el 22/10/2026), abre un chat (panel a la derecha en la computadora, que sigue abierto al navegar; hoja a pantalla completa en el celular). Se le pregunta **cómo se usa el sistema** (responde con esta documentación) o **sobre los datos** ("¿cuántas intervenciones hubo en mayo?", "¿qué instituciones no tienen facilitador?"): para eso escribe y corre consultas de solo lectura. El usuario ve solo la respuesta, nunca el SQL (15/10/2026, a pedido); el SQL queda en `IA_CONSULTAS`. Sabe qué pantalla está abierta ("¿cómo uso esta pantalla?"), recuerda la conversación hasta que se recarga o se sale, tiene sugerencias para empezar y un límite de preguntas por día. **No es una página del menú ni depende de Roles de páginas: lo ven todos los usuarios.** La IA corre en Oracle (Claude Haiku 5.5): ver [`backend/README.md`](backend/README.md) → *Asistente con IA* | — | `ia_asistente.sql` |
| Sistema | **Manual del usuario** (22/12/2026, pantalla nueva, no viene de APEX): para qué sirve y cómo se usa cada pantalla, con pasos y consejos, agrupado por menú y con buscador. **Cada usuario ve solo las pantallas de su menú** (las que le da Roles de páginas), más Inicio y Mi cuenta. Es fija como Mi cuenta: no se da de alta en Crear páginas ni depende de permisos. El contenido está en `src/lib/manual-usuario.ts`, un objeto por ruta: **una pantalla nueva o un cambio de uso hay que contarlo ahí también**. Ícono `LifeBuoy`. **Manuales en PDF** (hoja oficio) en [`public/manuales/`](public/manuales/), publicados con el sitio (`/manuales/<archivo>.pdf`): `manual-postulacion-facilitadores.pdf` (22/12/2026) cubre Años Lectivos, Períodos de Postulación y Postulantes, con capturas de **datos ficticios** (sitio local con el backend simulado; nunca capturas con datos reales: el PDF queda en el repo y se publica con el sitio) | `/manual` | — |
| Sistema | **Mi cuenta**: tema, color y cierre de sesión | `/account` | — |

Los menús principales y los nombres de esta tabla son los que cargó `menu_paginas.sql`. Si se
cambian desde **Crear páginas**, manda la base.

**Calificación de una evaluación:** no se guarda. Sale de contar los ítems marcados y buscar
ese número en `ESCALAS_EVALUACIONES` (0–15 Deficiente, 16–20 Aceptable, 21–24 Bueno, 25–28 Muy
Bueno, 29–32 Excelente). Los tramos están copiados en `src/lib/evaluaciones.ts` (`ESCALA`): **si
se cambia la tabla, hay que tocar ese archivo**. Ver [`backend/README.md`](backend/README.md) →
*`ESCALA` y la calificación*.

Los dos PDF comparten encabezado con logo, pie, tarjetas y estilo de tabla en
[`src/lib/pdf-base.ts`](src/lib/pdf-base.ts): un reporte nuevo arma solo su cuerpo. jsPDF se
descarga recién al tocar el botón, y el PDF se abre en una pestaña nueva (en el APK puede no
abrirse: la WebView no abre pestañas).

### Reportes: siempre con Excel

**Desde el 12/10/2026, todo reporte que tenga un detalle lleva un botón Excel**, como el link
"Excel" de los reportes de APEX. Vale para los de hoy y para cada página nueva:

| Reporte | Dónde va el botón | Qué baja |
| --- | --- | --- |
| Consulta de postulaciones | cabecera | el reporte de la 24, con sus columnas |
| Instituciones y Facilitadores | cabecera | los pares institución + facilitador + año |
| Agendas | cabecera | todas las agendas de los filtros (junta las páginas del backend) |
| Consulta de inventarios | cabecera (en Historial, al lado del PDF) | Último conteo: una fila por sucursal y manual; Historial: un conteo por fila |
| Historial de Inventarios de Manuales | cabecera | todos los conteos filtrados, con la cantidad del sistema y el estado |
| Monitoreo de Facilitadores | cabecera | los ítems evaluados filtrados, con las 14 columnas del reporte |
| Consulta de transferencias | cabecera, al lado del PDF | una línea de cada transferencia por fila (manual, facilitador e institución) |
| Intervenciones Realizadas | cabecera | las marcaciones del período, con el link al mapa |
| Cantidad de Alumnos por Grado | cabecera | la suma por grado de cada institución + facilitador + año |
| Cantidad de Manuales | cabecera | la suma de cada manual por institución + facilitador + año |
| Resumen de Intervenciones | cabecera | las intervenciones que cuentan para el pago, con el link al mapa |
| Totales por Facilitador | cabecera | facilitador + institución con su cantidad y su total |
| Pagos a Facilitadores | cabecera, al lado del PDF | la planilla de Tesorería (30/11/2026): una fila por factura y una por facilitador sin factura, con las columnas y los colores de la planilla que usaba Tesorería a mano |
| Auditoría de Intervenciones | cabecera | los movimientos de la bitácora, con el link al mapa |
| Consulta de Instituciones | cabecera | las columnas del reporte y el estado |
| Consulta de Facilitadores | cabecera | las columnas del reporte y si está activo |
| Intervenciones no realizadas | cabecera | las no desarrolladas filtradas, con el motivo |
| Un envío de gráficas (`/envios-graficas/$id`) | cabecera, al lado del PDF | **un `.xlsx` con el formato del PDF**: ver *Comprobante de un registro*. El listado no tiene Excel: va solo por envío (13/10/2026) |
| Una transferencia (`/transferencias/$id`) | cabecera, al lado del PDF | **un `.xlsx` con el formato del PDF**: ver *Comprobante de un registro* |

Las reglas, para no repetir lo que ya se resolvió:

- **Una sola pieza:** el botón es `<BotonExcel>`
  ([`boton-excel.tsx`](src/components/boton-excel.tsx)) y el archivo lo arma `descargarExcel`
  ([`src/lib/excel.ts`](src/lib/excel.ts)). La pantalla solo dice qué columnas lleva y qué filas.
  Ninguna pantalla arma su propio CSV.
- **Baja todo lo filtrado**, no solo la página ni lo que entra en pantalla. Si el reporte pagina
  en el backend, la pantalla junta las páginas antes, como `todasLasAgendas`
  ([`agendas.ts`](src/lib/agendas.ts)).
- **Las columnas del reporte, en su orden**, y con los títulos que se ven en pantalla. Si la
  pantalla agrupa (tarjetas por sucursal, por institución), el Excel va igual una fila por
  registro: es para filtrar y sumar en Excel.
- **Dónde va:** siempre en la cabecera, al lado del título, con borde y al lado del PDF si hay
  (el PDF sigue siendo el botón lleno). También en los reportes con el formato de APEX, aunque
  APEX lo ponía como link al pie (pedido el 12/10/2026).
- **Es un CSV con `;` y BOM**, no un `.xlsx`: Excel en español lo abre directo en columnas y con
  tildes, y no suma ninguna librería. Como los PDF, en el APK la descarga puede no andar. **La
  excepción** es el comprobante de un solo registro, que se pidió con el mismo formato que su
  PDF: ver *Comprobante de un registro* abajo.
- **Baja lo que se ve, en el orden en que se ve:** con el orden y los filtros por columna puestos
  (ver abajo). Las columnas del Excel salen de las mismas `ColumnaReporte` de la tabla.

### Comprobante de un registro: PDF y Excel con el mismo formato

Desde el 13/10/2026, **cada transferencia** tiene su PDF y su Excel en su pantalla
(`/transferencias/$id`), y el Excel **se ve igual que el PDF** (pedido de Jose). Es el modelo
para el reporte de un solo registro (un envío, una evaluación, un inventario):

| Pieza | Archivo | Qué hace |
| --- | --- | --- |
| PDF | [`pdf-transferencias.ts`](src/lib/pdf-transferencias.ts) → `generarPdfTransferencia` | solo el cuerpo; el encabezado con logo, el pie "Página X de Y", las tarjetas, las secciones y el estilo de tabla salen de [`pdf-base.ts`](src/lib/pdf-base.ts) |
| Excel | [`excel-transferencia.ts`](src/lib/excel-transferencia.ts) → `descargarExcelTransferencia` | solo el cuerpo; el libro A4 listo para imprimir, el encabezado con logo, las tarjetas, las secciones, las cabeceras navy, la fila de total y las firmas salen de [`excel-base.ts`](src/lib/excel-base.ts) |
| Botones | [`transferencias.$id.tsx`](src/routes/transferencias.$id.tsx) → `Reportes` | `<BotonExcel>` con borde y el PDF lleno, en la cabecera |

**Un envío de gráficas** (13/10/2026) es el segundo: [`pdf-envios-graficas.ts`](src/lib/pdf-envios-graficas.ts)
(`generarPdfEnvio`) y [`excel-envio-grafica.ts`](src/lib/excel-envio-grafica.ts)
(`descargarExcelEnvio`), con los botones en la cabecera de `/envios-graficas/$id`. Cabecera y
detalle: por manual (con sus colores), destinos (numerados, **cada uno con su comentario
debajo**), **armado de paquetes** (por destino y manual, con Nº y destino unidos sobre sus
manuales) y una firma para quien entrega y **una por cada sucursal que recibe**. Jose pidió que
salgan **solo por registro, no generales**: el listado no tiene PDF ni Excel. Si se cambia el
PDF, se cambia el Excel.

**El Excel con formato se arma con [`excel-base.ts`](src/lib/excel-base.ts)**: `nuevoLibro`
(A4, sin cuadrícula, pie con páginas; la columna A es el margen con el logo), `encabezado`,
`tarjetas`, `seccion`, `cabecera` (con columnas a la derecha y colores por columna, para los
manuales), `filaTotal`, `firmas` y `bajarLibro`. Los rangos se escriben como en Excel ("B5:E5").
Un comprobante nuevo arma solo su cuerpo, igual que con `pdf-base.ts`.

Las reglas:

- **El Excel con formato es un `.xlsx` de [`exceljs`](https://github.com/exceljs/exceljs)**, que
  se carga con `import()` recién al tocar el botón (como jsPDF): queda en su propio archivo y el
  resto del sitio no lo descarga. Para un reporte que es una lista para filtrar y sumar sigue
  siendo el CSV de `descargarExcel`.
- **Los colores, el logo y la hora salen de `pdf-base.ts`** (`NAVY`, `ROJO`, `GRIS`, `AMBAR`,
  `SUAVE`, `logoDataUrl`, `ahora`): si cambia la marca, cambian los dos.
- **La columna A del Excel es el margen** (angosta y vacía, ahí va el logo), como el margen del
  PDF. Las cantidades van como **número** con formato `#,##0`, para que se puedan sumar.
- **El PDF se abre en una pestaña nueva:** `abrirPdfEnPestana` **sin `await` antes** en el
  handler del clic, o el navegador lo bloquea como popup.
- **Sale de lo GUARDADO**, no de lo que se está editando en el formulario.
- **Lleva firmas** de quien entrega y quien recibe cuando el papel acompaña algo físico (los
  libros de una transferencia).
- **Solo por registro, cabecera y detalle** (13/10/2026): un comprobante es de UN registro. Un
  listado no lleva un PDF o un Excel "general" salvo que se pida (Envíos de Gráficas no lo tiene).
- **Lo que es de una fila del detalle va en esa fila, no al final** (13/10/2026): el comentario de
  un destino es una fila debajo de él, a lo ancho, con el mismo fondo (la cebra va por registro,
  no por fila). En el PDF es una celda con `colSpan`; en el Excel, una fila con las celdas unidas
  y alta según el largo del texto. No una sección "Comentarios" aparte.

**Probarlo sin entrar al sitio** (no hace falta usuario):

1. Un archivo de prueba en el scratchpad que importe el generador con datos de ejemplo y
   reemplace lo del navegador (`fetch` del logo leyendo `public/logo.png`, `FileReader`,
   `document`, `URL.createObjectURL`) para escribir el archivo a disco.
2. Empaquetarlo y correrlo con Node:
   `MSYS_NO_PATHCONV=1 npx esbuild prueba.ts --bundle --platform=node --format=esm --outfile=prueba.mjs --tsconfig=tsconfig.json --define:import.meta.env.BASE_URL='"/"'`
   (sin el `define` el logo no carga; en Git Bash sin `MSYS_NO_PATHCONV` los alias se rompen).
3. El PDF se mira directo. El `.xlsx`, con el Excel de la máquina: abrirlo por COM desde
   PowerShell y `ExportAsFixedFormat(0, "salida.pdf")` da exactamente lo que se imprimiría.

### Paquetes de 100, 50 y 25 (Envíos de Gráficas)

El esquema de trabajo de las gráficas (13/10/2026): los manuales van en **paquetes de 100, 50 y
25**, y lo que no completa uno de 25 va **suelto**. 380 → 3 de 100, 1 de 50, 1 de 25 y 5
sueltos. **No se guarda**: se calcula de cada cantidad con `dividir`, en
[`envios-graficas.ts`](src/lib/envios-graficas.ts) (con `PAQUETES`, `sumarDivisiones`,
`paquetesDe` y `textoDivision`).

- Se divide **cada cantidad por separado** (un manual para un destino, que es lo que se arma
  junto), y los totales son la suma de esas divisiones, no la división del total.
- Se ve en el formulario (debajo de cada manual, y los paquetes del destino), y en el
  comprobante PDF y Excel (la tabla "Armado de paquetes").
- Si cambia el esquema (otro tamaño de paquete), se toca solo `PAQUETES`.

### Cantidades sugeridas desde las postulaciones

Desde el 13/10/2026, dos pantallas **sugieren cuántos manuales mandar** con lo que se postuló:

| Pantalla | Qué suma | Función |
| --- | --- | --- |
| Envíos de Gráficas (cada destino) | las postulaciones de **las instituciones de la ciudad** del destino | `sumarSugerencia` en [`envios-graficas.ts`](src/lib/envios-graficas.ts) |
| Transferencias (cada tarjeta) | las postulaciones de **esa institución con ese facilitador** | `sugerirPorPostulaciones` en [`transferencias.ts`](src/lib/transferencias.ts) |

Las reglas, para la próxima que lo necesite:

- **Sin SQL nuevo:** usa `postulaciones/todas` (`listarTodasPostulaciones`) con sus filtros
  (`id_departamento` + `id_ciudad`, o `id_institucion`) y la **misma `queryKey`**
  (`keysPostulaciones.todas`), así comparte la caché con las pantallas de postulaciones. La suma
  va en el `select` de la consulta, **memorizado** (`useCallback` o una función del módulo): si
  cambia en cada render, el efecto que carga la sugerencia no para.
- **Mismo criterio que Cantidad de Manuales (la 50):** solo las **activas** (`ESTADO` distinto
  de 'Inactivo') y del **año lectivo actual** (`anio` vacío: lo decide el backend).
- **Se carga sola solo si no hay nada escrito** (o si sigue la sugerencia anterior sin tocar);
  **nunca pisa lo que escribió el usuario**: queda el botón "Usar sugerencia". Cada cantidad
  muestra lo postulado al lado.
- **Los nombres de los manuales:** en `POSTULACIONES` son 7 columnas fijas (`MANUALES` en
  [`postulaciones.ts`](src/lib/postulaciones.ts): Ser, Hacer, Tener, Carácter, Visión, Coraje,
  Liderazgo); en Transferencias e Inventario son el texto de `INDICES_MANUALES.MANUAL`, que usa
  **esos mismos siete nombres** (confirmado el 13/10/2026). Se cruzan por el nombre sin tildes
  ni mayúsculas con `manualesDelCatalogo`; si alguno no cruza, la pantalla lo avisa en vez de
  adivinar.
- **Avisa lo ya enviado** cuando se puede saber (Envíos de Gráficas: lo cargado a esa ciudad
  ese año), para no mandar dos veces.

### Reportes: orden y filtro por columna

**Desde el 12/10/2026, toda tabla de detalle de un reporte se ordena y se filtra por columna**,
como el menú de columna de los reportes de APEX. Tocar un encabezado abre su menú:

- **Ascendente / Descendente.** Tocar el orden que ya está lo saca y vuelve al orden del
  reporte. Los vacíos van al final en los dos sentidos (el `sort_null` L de APEX).
- **Los valores de la columna**, cada uno con cuántas filas tiene contando los otros filtros de
  columna (como las facetas), con buscador: se marcan los que se quieren ver y "Aplicar".

El encabezado ordenado lleva su flecha y el filtrado su embudo; sobre la tabla, chips con lo
puesto ("Orden: Fecha ↓", "Institución: X +2") que se quitan de a uno o con "Quitar todo".
Restablecer de la pantalla también los limpia.

| Reporte | Columnas |
| --- | --- |
| Consulta de postulaciones | las 34 del reporte de la 24 |
| Instituciones y Facilitadores | las 6 del reporte de la 44 |
| Intervenciones Realizadas | todas menos el lápiz y el mapa (el id ordena pero no filtra) |
| Cantidad de Alumnos por Grado | las 17 del reporte de la 49 (los grados ordenan como número) |
| Cantidad de Manuales | las 10 del reporte de la 50 (los manuales ordenan como número) |
| Resumen de Intervenciones | todas menos la lupa de postulaciones y el mapa; los totales y el salario cuentan lo que queda |
| Totales por Facilitador | las 4 del reporte (Detalle es un botón); los totales cuentan lo que queda |
| Auditoría de Intervenciones | las 21 de datos (ids y coordenadas ordenan pero no filtran) |
| Consulta de Instituciones | las 8 del reporte de la 61 |
| Consulta de Facilitadores | las 10 del reporte de la 62 (la edad ordena como número, la fecha como fecha) |
| Intervenciones no realizadas | las 10 del reporte de la 69 |
| Consulta de inventarios (Último conteo) | las 4 del reporte de la 76 |
| Historial de Inventarios de Manuales | las 4 del reporte de la 77 |
| Monitoreo de Facilitadores | las 14 del reporte de la 87 (las fechas ordenan como fecha) |

Las reglas:

- **Una sola pieza:** la lógica es `useTablaReporte` ([`tabla-reporte.ts`](src/lib/tabla-reporte.ts))
  y lo visual `<EncabezadoReporte>` y `<FiltrosColumnas>`
  ([`columna-reporte.tsx`](src/components/columna-reporte.tsx)). La pantalla describe sus
  columnas como `ColumnaReporte` —título, valor, y `orden` si el texto no ordena bien (una fecha
  `DD/MM/YYYY` va con `ordenFecha`, un número formateado con el número)— y pinta las celdas.
- **Va después de los filtros de la pantalla:** la pantalla decide qué filas llegan (año,
  facetas, buscador) y la tabla las ordena y las recorta por columna. La paginación, el resumen
  y el Excel salen de `tabla.visibles`.
- **El orden de entrada es el del reporte de APEX** (su `ORDER BY` o su
  `default_sort_column_sequence`): la pantalla ordena antes de pasar las filas.
- **`columnas` estable:** una constante del módulo, o un `useMemo` si dependen de algo que llega
  después (los nombres de los turnos en la 24).
- **Los links y los íconos** (el lápiz, el mapa) no son columnas de la tabla. Un id o un link se
  ordena pero no se filtra (`filtrable: false`).
- **Es un diálogo y no un desplegable**: la tabla se desplaza de costado dentro de su caja y un
  desplegable quedaría cortado; en el celular un diálogo se toca mejor.
- **Las tablas en tarjetas** (Agendas en el celular, Inventarios y Transferencias agrupados por
  sucursal o ruta) todavía no lo tienen: se suma a pedido.

### Reportes: marcos verticales en el detalle

**Desde el 12/10/2026, toda tabla de detalle de un reporte lleva marcos verticales entre
columnas**, además de las líneas entre filas: `border-r` en cada `<th>` y `<td>`, con
`last:border-r-0` en la última columna (la caja ya pone el borde de afuera), y también en la fila
de totales. Así se lee qué número es de qué columna en tablas anchas de números (grados,
manuales). Las planillas con lupa (24, 52 y las grillas de la ficha) ya los tenían.

### Reportes de pago: Resumen de Intervenciones (53) y Totales por Facilitador (55)

Comparten dos piezas: el período con atajos ([`selector-periodo.tsx`](src/components/selector-periodo.tsx),
con la lógica en [`periodos.ts`](src/lib/periodos.ts); también lo usa Auditoría de Intervenciones,
y cualquier reporte nuevo por fechas) y los tres totales con los colores de APEX
y el sueldo editable ([`totales-pago.tsx`](src/components/totales-pago.tsx), 30.000 de entrada).
Los dos consultan solos al cambiar un parámetro, sin el botón Consultar de APEX.

> **Cuentan igual desde el 27/10/2026.** Las dos leen `intervenciones/resumen-periodo`: **una
> intervención por clase y día** sobre la tabla `INTERVENCIONES`, la última de la misma
> institución, facilitador, turno, manual, índice y **hora de inicio de la clase** (la de su
> postulación, ese día de la semana). Varios cursos con el mismo tema **a la misma hora** son una
> intervención **unificada** y cuentan una; el mismo tema dado a 4º A a las 07:30 y a 4º B a las
> 09:40 son **dos** y se pagan las dos.
>
> Antes cada una copiaba la regla de su página de APEX. La 53 no miraba la hora de inicio y unía
> esas dos en una: el 15/09/2026 daba 3 para una facilitadora a la que la 55 le contaba 4. Además dejaba
> afuera las intervenciones sin manual o sin índice (`NULL = NULL` no coincide). La 55 contaba las
> marcaciones agrupadas de `V_HISTORIAL_INTERVENCIONES`, como la 52, y ahí una clase marcada dos
> veces contaba dos.

### Reportes armados sobre `V_POSTULACIONES`

Instituciones y Facilitadores (44), Alumnos por Grado (49) y Cantidad de Manuales (50) agrupan
en el navegador lo que trae `postulaciones/todas`, con **`usePostulacionesPorAnio`**
([`postulaciones.ts`](src/lib/postulaciones.ts)): el año lectivo actual de entrada, uno elegido,
o "Todos los años" (pide uno por año), y las opciones del filtro Año ya armadas. Un reporte nuevo
sobre la misma vista usa ese hook en lugar de repetir las consultas.

**El Formulario N° 1 de postulaciones es la excepción** (pestaña Postulaciones de una
institución): no usa ese encabezado, copia el formulario oficial que generaba APEX —bandas,
colores de los manuales, declaración y firma—. Se dibuja una sola vez en
[`src/lib/formulario-postulacion.ts`](src/lib/formulario-postulacion.ts) y sale en **PDF**
(oficio apaisado, paginado) y en **imagen PNG** del mismo dibujo, así no se desincronizan.
Desde el 26/10/2026 también en **Excel con el mismo formato** (`descargarFormularioExcel`, en
el mismo archivo), en las dos pestañas: las columnas de la tabla del PDF, bandas, colores,
subtotales, declaración y firma, en oficio apaisado. No sale del mismo dibujo —Excel necesita
una grilla y el PDF dibuja en posiciones libres—: **si cambia el diseño del PDF, hay que
cambiar también el Excel**.

**El Formulario N° 2 (Reporte diario del facilitador, 26/10/2026)** es una pantalla propia,
`/reporte-diario-facilitador`, en Reportes y Consultas. Copia la planilla que se llenaba en
Excel y se arma como **una grilla de celdas** en
[`src/lib/planilla-reporte-diario.ts`](src/lib/planilla-reporte-diario.ts), de la que salen el
PDF (oficio apaisado, una hoja), la imagen y el Excel: los tres no se pueden desincronizar. El
motor de la grilla y de las tres salidas es uno solo,
[`src/lib/planilla-celdas.ts`](src/lib/planilla-celdas.ts) (`nuevaPlanilla`, `planillaPdf`,
`planillaImagen`, `planillaExcel`), que comparten el Form. 2 y el Form. 3: un formulario nuevo
con el mismo estilo arma solo su grilla. Los datos y sus reglas, en
[`src/lib/reporte-diario-facilitador.ts`](src/lib/reporte-diario-facilitador.ts). No tiene SQL
propio: lee `postulaciones/formulario` (cabecera), `postulaciones/todas` (las clases),
`intervenciones-crud` (las intervenciones) y `GET facilitadores` (el teléfono), todos con solo
sesión. Las reglas acordadas con Jose:

- **Una fila por postulación activa** del facilitador en la institución (del año de la fecha
  desde) y por día con horario, en bloques por turno con su subtotal (TM, TT, TN). Las que solo
  cambian de sección (mismo turno, día, hora, grado y manual) son **una clase con un renglón por
  sección**.
- **Las columnas de la 1° a la 4°, el TOTAL y los 1/0 del pie** se llenan con las intervenciones
  del período (`CON_INTERVENCIONES = true` en `reporte-diario-facilitador.ts`; estuvieron en blanco
  unas horas el 26/10/2026, a pedido, y volvieron el mismo día). Con `false` salen en blanco y ni se
  piden las intervenciones. La regla:
- **Las intervenciones de la 1° a la 4°** son las de la clase en el rango, en orden de fecha,
  una por día (de varias el mismo día, la última). Si hay más de cuatro salen las primeras
  cuatro y la pantalla avisa. **1/0** = se desarrolló o no; si no, el motivo va en *FIRMA PROF. /
  \*JUSTIF.* **TOTAL** = las desarrolladas.
- **Recuperaciones y TÍTULO de las autoridades salen en blanco**: la base no distingue una
  recuperación, y ninguna tabla de autoridades tiene el título.
- **La línea de la etapa** se arma con las fechas ("ETAPA: 20 ABRIL - 13 MAYO"); **Buscar
  etapa** llena las fechas con una de `ETAPAS` ("3ª ETAPA: …") y también se puede escribir.
- **El período es normalmente un mes completo** (Jose, 26/10/2026): la pantalla entra con el mes
  en curso, del 1 al último día, y tiene "Este mes", "Mes anterior" y un selector de Mes; las
  fechas sueltas y Buscar etapa quedan para los casos especiales. Con una clase por semana, un mes
  son 4 o 5 intervenciones: si son 5, salen las primeras 4 y la pantalla avisa.
- Los archivos se llaman **"Form. 2 - Institución - Facilitador - 20-04-2026 al 13-05-2026"**.

**El Formulario N° 3 (Agenda semanal del facilitador, 26/10/2026)** es otra pantalla propia,
`/agenda-semanal-facilitador`, en Reportes y Consultas: la semana de un facilitador en un año
lectivo, con el mismo motor
([`planilla-agenda-semanal.ts`](src/lib/planilla-agenda-semanal.ts) arma la grilla;
[`agenda-semanal-facilitador.ts`](src/lib/agenda-semanal-facilitador.ts), los datos). No tiene
SQL propio ni consulta nada aparte: se arma en el navegador con `postulaciones/todas` del año y
`GET facilitadores-bloqueos`. Las reglas acordadas con Jose:

- **Parámetros: facilitador y año lectivo** (entra con el actual).
- **Solo MAÑANA y TARDE**, por el turno de la postulación (sin turno, por la hora: antes de las
  12:00, mañana). Las de la noche no salen y la pantalla dice cuántas.
- **Las filas salen de las clases:** las horas de inicio y de fin de todas sus clases del turno,
  en orden; cada clase va en la fila de su hora de inicio.
- **Una celda por institución, día y hora:** las postulaciones que coinciden se juntan ("7° A+B",
  "8°&9°", "7°,8°&9°") y cuentan **1** en Cant. TM, TT y TOTAL suman esas Cant.
- **Rojo = horario bloqueado** del facilitador ese año (el modal de Facilitadores): la fila cuya
  hora cae dentro de una franja.
- **Nombre IE completo** (la base no tiene uno corto): los largos salen con letra más chica.
- **"REUNIÓN DE FACILITADORES"** y lo que no está en la base se completa a mano.
- Los archivos se llaman **"Form. 3 - Facilitador - año"**.

**Para llevar los Form. 1, 2 y 3 a otra aplicación** React con la misma base y los mismos
endpoints: [`GUIA_FORMULARIOS.md`](GUIA_FORMULARIOS.md) (qué copiar, qué adaptar y cómo usarlos).

**El Form. 3 también sale desde la ficha de una institución** (26/10/2026), en las pestañas
**Pre-horarios** y **Postulaciones**, al lado del Form. 1: los mismos tres botones (PDF, imagen y
Excel), en [`form-3-institucion.tsx`](src/components/form-3-institucion.tsx). Lo acordado:

- **Es la agenda del facilitador**, entera (con sus otras instituciones). Si a la institución van
  varios, un diálogo pregunta de cuál; si va uno, sale directo.
- **Del año que muestra la pestaña** (27/10/2026): en Postulaciones, el año elegido —título y
  registros—; Pre-horarios no tiene selector y es siempre el año actual.
- **Cada pestaña, de su tabla:** Pre-horarios arma la agenda con los **pre-horarios** del
  facilitador (todos, confirmados o no, como su Form. 1), con `GET pre-horarios/facilitador`
  —**nuevo en `pre_horarios.sql`: correr el script antes de publicar**—; Postulaciones, con sus
  postulaciones activas (`postulaciones/todas`, como `/agenda-semanal-facilitador`).

**El Acuerdo Específico de Cooperación** (18/11/2026) sale en la pestaña **Postulaciones**, al
lado del Form. 3, **solo en PDF**: el modelo "7 MODELO ACUERDO IE" de la Editorial, en dos hojas
A4, en [`pdf-acuerdo.ts`](src/lib/pdf-acuerdo.ts). Sin SQL propio. Lo acordado:

- **El texto va tal cual el modelo**, con sus negritas, subrayados y erratas. Lo fijo de la
  Editorial (Santiago Monti y su C.I., Cecilia Rafael y su teléfono) está en `EDITORIAL`, arriba
  del archivo: si cambia quién firma, se cambia ahí.
- **Se completan** el nombre de la institución, el **director actual** (nombre, C.I. y teléfono)
  y el **año elegido** en la pestaña (año académico, marzo a octubre, vigencia y fecha de firma).
- **El director actual** sale de `GET instituciones-directores`: entre los **activos**, primero el
  del año del acuerdo con cargo de director (no vice), después cualquier activo. Sin ninguno
  activo, quedan las rayas para completar a mano, igual que la vigencia del Convenio Marco con
  el MEC (art. 3), que la base no tiene.
- La firma de la Editorial **no va impresa**: queda la raya, para firmar en papel.
- **Al cambiar el año vigente el director queda en rayas** (desde el 23/11/2026):
  `TRG_ANIOS_LECTIVOS_INACTIVAR` inactiva la institución y, con ella, todas sus autoridades.
  Lo mismo le pasa al **Form. 1**, que solo muestra autoridades activas, también el de años
  anteriores. **Confirmar un pre-horario reactiva la institución, pero no sus autoridades**: el
  director se activa aparte, en la pestaña **Autoridades**. Reactivar la institución a mano
  desde su ficha sí trae todas sus autoridades, también las de períodos viejos. Ver
  [`backend/README.md`](backend/README.md) → *Al cambiar el año vigente*.

En **Auditoría**, la vista *Movimientos* tiene un buscador que mira en todos los campos de
cada tabla, y tocar un movimiento abre la historia del registro con **todos sus campos** y los
modificados resaltados, con su valor de antes y de después. Lo puede abrir cualquier usuario
con sesión (decidido el 24/09/2026). Los detalles están en
[`backend/README.md`](backend/README.md) → *Auditoría*.

## Pantallas: todo el ancho, en columnas

Desde el 24/09/2026 **no hay tope de ancho**: el contenido usa todo lo que deja la sidebar
([`src/components/app-shell.tsx`](src/components/app-shell.tsx)). Antes se centraba en 1152px
en escritorio —y en 480px en tablet— y en un monitor grande quedaban franjas vacías a los
costados.

Sin tope, cada pantalla reparte su contenido en columnas en lugar de estirar una sola:

| Pantalla | Columnas |
| --- | --- |
| Listados de Evaluaciones e Intervenciones | 1, 2 desde `md`, 3 desde `2xl` |
| Planilla de Inventario de manuales | 1, 2 desde `md`, 3 desde `2xl` |
| Auditoría | hasta 4 tarjetas de tablas y los 6 filtros en una fila |
| Formularios de evaluación e intervención | 1, 2 desde `lg` |

**El celular y el APK se ven igual que antes**: todo está detrás de los breakpoints de tablet y
escritorio. Una pantalla nueva sigue el mismo criterio: grillas con `md:` / `lg:grid-cols-*`,
nunca un `max-w-*` que la encierre.

**Toda grilla lleva `grid-cols-1` de base** (`grid grid-cols-1 gap-3 md:grid-cols-2`). Sin eso,
en celular la única columna es `auto` y crece hasta el texto más largo que no corta: el
`truncate` no actúa y la página entera se corre de costado. Pasó en las 16 grillas del cambio
del 24/09/2026 y se arregló el 06/10/2026.

**Pre-horarios y Postulaciones son la excepción al diseño de tarjetas** (pestañas de una
institución): Jose pidió el 09/10/2026 que se vieran y funcionaran igual que los Interactive
Grid de APEX (páginas 43 y 38). Las dos usan
[`src/components/grilla-editable.tsx`](src/components/grilla-editable.tsx): una tabla con las
columnas de APEX que se edita en la celda, con Agregar fila, Eliminar, Duplicar y Guardar. En
celular se desplaza de costado dentro de su caja (la página no se corre). No usarla en otras
pantallas sin que se pida.

**Pre-horarios tiene además la vista Planilla** (22/10/2026, a pedido, y es la que abre
primero): la carga con el formato del Formulario N° 1, un bloque por turno con su subtotal,
la cantidad en la columna del grado, un toque en el manual y las horas en la columna del día
([`planilla-pre-horarios.tsx`](src/components/planilla-pre-horarios.tsx)). No cambia el backend:
cada fila sigue siendo un pre-horario (un grado, un manual, un día), así que esas columnas se
excluyen dentro de la fila. Las dos vistas comparten el estado de edición (`useEdicionGrilla`,
en `grilla-editable.tsx`), así que cambiar de vista no pierde lo que no se guardó. La pestaña
también imprime el Formulario N° 1 en PDF, imagen y Excel con los pre-horarios guardados
(`formularioConPreHorarios`, en `lib/pre-horarios.ts`). Las filas de cada turno van en orden ascendente
por día y hora, y una fila se reacomoda al dejarla (no mientras se escribe la hora).
Las listas de Materia y Docente tienen al principio **"+ Nueva materia…" / "+ Nuevo docente…"**
(a quien puede insertar en `/materias` o `/docentes`): un alta rápida que queda elegida en la
fila ([`alta-rapida-pre-horario.tsx`](src/components/alta-rapida-pre-horario.tsx)), con los mismos
endpoints. El PDF, la imagen y el Excel del formulario, de las dos pestañas, se llaman **"Form. 1 -
Institución - año"** (archivo y título del PDF, 22/10/2026).

**Las planillas con lupa** (09/10/2026): esa grilla y la de Postulaciones de Operaciones
([`postulaciones.index.tsx`](src/routes/postulaciones.index.tsx)) muestran todas las filas sin
barra propia (se baja con la página), con columnas compactas de ancho fijo (`table-fixed`) y una
lupa que achica columnas y letras juntas (CSS `zoom`; "Ajustar" la deja del ancho de la
pantalla). Si la planilla entra a lo ancho, el encabezado queda pegado bajo la cabecera de la
app; si no, solo se desplaza de costado. La lógica es una sola, en
[`src/lib/lupa.ts`](src/lib/lupa.ts) (`usePlanilla`, y las horas escritas a mano sin el reloj de
`<input type="time">`), y los botones en
[`lupa-planilla.tsx`](src/components/lupa-planilla.tsx). Las listas de la grilla son botones
hasta que se tocan: con un `<select>` por celda, Postulaciones tenía ~25.000 `<option>` y
tardaba 3 s en abrir.

En escritorio, el botón **Guardar** del formulario de evaluación es *sticky* dentro del
contenido y no *fixed*: fixed ocupaba toda la ventana y tapaba el pie de la sidebar.

**Un botón flotante (`fixed`) tapa el final de la lista** si la lista no le deja lugar. El de
**Nueva** en Evaluaciones tapaba "Cargar más" hasta el 08/10/2026: la lista ahora lleva
`pb-16 lg:pb-32`, la altura que ocupa el botón. Si se mueve o se agranda, hay que revisar esos
números ([`evaluaciones.index.tsx`](src/routes/evaluaciones.index.tsx)).

## Marca y temas

Los colores salen del logo (`public/logo.png`), **muestreados del PNG**, no estimados:

| Hex | Qué es | Dónde se usa |
| --- | --- | --- |
| `#27306a` | Navy de "VALORES" | **El primario**: botones, links, ítem activo |
| `#e41420` | Rojo de la franja | Acentos y `--destructive` |
| `#7095cc` | Azul del fondo | Anillos de foco, bordes, fondo del ícono |
| `#ffffff` | Blanco de "Juventud" | Texto sobre superficies de marca |

**El primario es el navy y no el rojo**, aunque en el logo el rojo ocupe más superficie: un
botón "Guardar" en rojo compite con los mensajes de error.

### El usuario elige dos cosas, no una

En **Mi cuenta** hay dos controles independientes que se combinan:

| Eje | Valores | Dónde vive |
| --- | --- | --- |
| Modo | claro / oscuro | clase `.dark` en `<html>` |
| Paleta | marca + 10 más | atributo `data-palette` en `<html>` |

Son **22 combinaciones**. Las paletas están en [`src/styles.css`](src/styles.css) y la
lista válida en [`src/lib/theme.tsx`](src/lib/theme.tsx) (`PALETAS`). Las dos preferencias
se guardan en `localStorage` (`ethos-theme`, `ethos-palette`) y **sobreviven al logout**:
son preferencias de interfaz, no datos de sesión.

**Una paleta solo cambia COLOR.** Ninguna toca `--font-*` ni `--radius`: la tipografía es
la misma en las once.

### Redondeo

Desde el 08/10/2026 `--radius` es **10px** (era 16px) y la escala sale de ahí, en
[`src/styles.css`](src/styles.css):

| Clase | Radio | Dónde |
| --- | --- | --- |
| `rounded-xl` | 12px | campos, selectores, buscadores y botones |
| `rounded-2xl` | 16px | tarjetas, diálogos y el botón flotante |
| `rounded-3xl` | 24px | la hoja inferior del celular |
| `rounded-lg` / `md` / `sm` | 10 / 8 / 6px | detalles chicos |
| `rounded-full` | redondo | **solo** pastillas de filtro, insignias, avatares y botones de ícono |

Con 16px, un campo de 48px de alto quedaba casi como una píldora (20px de radio). Un campo o un
botón nuevo va con `rounded-xl`, **nunca `rounded-full`**: eso es para pastillas y círculos.

### Dos trampas al tocar los colores

1. **`--on-brand` es blanco SIEMPRE**, en las once paletas y en los dos modos. Es el texto
   que va sobre `bg-hero-gradient` / `bg-navy-gradient`, que son oscuros en los dos temas.
   Usar `--primary-foreground` ahí es lo que dejaba el copyright del login ilegible en modo
   oscuro: en oscuro el primario es claro, así que su *foreground* es casi negro.
2. **Los colores de la barra de estado están duplicados** en `COLOR_BARRA`
   ([`src/lib/theme.tsx`](src/lib/theme.tsx)) porque `<meta name="theme-color">` no acepta
   `var(--background)`. Si cambiás un `--background` en el CSS, cambialo también ahí.

Para agregar una paleta: un bloque `[data-palette="x"]` y otro `.dark[data-palette="x"]` en
el CSS, el nombre en `PALETAS`, su fila en `COLOR_BARRA` y la muestra en
[`src/routes/account.tsx`](src/routes/account.tsx).

`mobile/src/theme/colors.ts` es **espejo** de la paleta de marca. Solo importa mantenerlo si
algún día se retoma `mobile/`, que hoy no se compila.

## 3. App Android

Es un APK de Capacitor que abre el sitio publicado. Cómo compilarlo, firmarlo y repartirlo está
en [`APK.md`](APK.md); casi nunca hace falta uno nuevo (ver más abajo).

`mobile/` (Expo) ya no se compila. Queda en el repo como referencia
—[`mobile/README.md`](mobile/README.md)—, pero "el APK" es el de Capacitor.

## Sesión y datos en el dispositivo

Vale igual en la web y en el APK, que es el mismo sitio:

- **El token sobrevive a recargar la página, no a cerrarla** (04/11/2026): vive en memoria y en
  el `sessionStorage` de la pestaña (clave `ethos-sesion-pestana`), así que un F5 en cualquier
  pantalla o formulario no manda al login. Cerrar la pestaña, el navegador o la app lo borra, y
  nunca va a `localStorage`. Abrir la app de cero pasa por el login.
- **Varias pestañas o ventanas comparten la sesión** (27/10/2026), sin escribirla en el disco:
  una pestaña nueva le pide el token a las que ya están abiertas por `BroadcastChannel` (ver
  *Sesión compartida entre pestañas* en [`src/lib/api.ts`](src/lib/api.ts)). Abrir un ítem en
  otra pestaña, o recargar una teniendo otra abierta, entra directo a esa pantalla; si no hay
  ninguna abierta, pasa por el login y después vuelve a la pantalla que se abrió. Entrar, salir o
  que venza el token pasa en todas a la vez. Distintos navegadores o equipos **no** la
  comparten, y como `auth.sql` da un solo token por usuario, entrar en uno cierra el otro.
- **La contraseña sí puede quedar guardada**, con el check "Recordar usuario y contraseña": en
  `localStorage` y **en texto plano** (sin Keystore no hay otro lugar donde ponerla). Es
  opt-in, el login lo advierte en pantalla, y con esa contraseña se rehace el login: nunca se
  revive la sesión.
- **La caché de consultas se guarda** en `localStorage` (`ethos-query-cache`, ver
  [`src/lib/query-persist.ts`](src/lib/query-persist.ts)) y se borra al cerrar sesión. **Las de
  Auditoría no**: llevan `meta: { persistir: false }`, porque la bitácora trae datos de todas
  las tablas. **Ni las de Pagos a Facilitadores ni las de Postulantes** (24/11/2026): traen
  cédulas y cuentas bancarias. **Tampoco el menú ni los permisos** (`META_PERMISOS`): un permiso quitado tiene
  que dejar de verse en el próximo arranque, no cuando venza la caché.
- **Una pantalla espera a tener `data`, no a que `isLoading` dé `false`** (25/11/2026).
  Mientras `PersistQueryClientProvider` restaura la caché, las consultas quedan pendientes
  **sin pedir**: `isLoading` es `false` y `data` todavía no existe. La ficha de Facilitadores
  decidía con `isLoading`, se montaba en ese instante con `opciones` undefined y reventaba
  (`Cannot read properties of undefined (reading 'estado_civil')`). Peor: se armaba con la
  ficha **vacía** en vez de la del facilitador, y como el formulario copia los datos a su estado
  al montarse, no se volvía a llenar. Pasó al subir `CACHE_BUSTER`, que deja a todos sin caché.
  El patrón: `error ? <Fallo/> : !datos ? <Cargando/> : <Formulario inicial={datos}/>`, sin
  `data!` ni `data ?? vacio()` para un registro que existe. Todavía lo tienen
  `instituciones.$id.tsx`, `postulaciones-institucion.tsx` y `autoridades-institucion.tsx`.
- **No hay biometría.** Se implementó en el APK y se quitó el 31/07/2026; ver
  [`APK.md`](APK.md) → *No hay acceso biométrico*. La app Expo de `mobile/` la tenía, pero ya
  no se compila.

## ¿Hay que repartir un APK nuevo? Casi nunca

**El APK no contiene la app: es una cáscara que carga <https://www.ethospy.online/> en su
WebView.** Cada vez que se abre, pide esa URL. Así que lo que publica GitHub Pages es lo que el
usuario ve, y `git push` alcanza para actualizar todos los teléfonos.

```
Celular → APK (WebView) → https://www.ethospy.online/ → la app web
                                     ↑
                       git push → Actions → deploy a Pages
```

**La regla de oro para no romperlo:** el sitio de Pages es la fuente de verdad. Antes de
compilar cualquier APK, abrí esa URL en el navegador del celular. **Si ahí funciona, el APK va a
funcionar** — porque el APK no es más que ese mismo sitio dentro de una WebView. Y si ahí no
funciona, compilar un APK no lo va a arreglar.

Esta es la tabla que responde la pregunta:

| Lo que cambiaste | ¿APK nuevo? |
| --- | --- |
| Una pantalla, una ruta, un ítem del menú | **No** — `git push` |
| Un formulario, una validación, un texto, un color | **No** — `git push` |
| Lógica de `src/lib/*.ts`, los gráficos, cómo se consulta la API | **No** — `git push` |
| Un `.sql` de `backend/` | **No** — se corre en APEX y listo, ni pasa por el APK |
| Instalar un plugin nativo de Capacitor | **Sí** |
| Ícono, splash, nombre visible de la app | **Sí** |
| Permisos del `AndroidManifest.xml` | **Sí** |
| `minSdkVersion` / `targetSdkVersion` | **Sí** |

**Regla de bolsillo:** si tocaste `android/`, `capacitor.config.ts`, o instalaste un paquete con
código nativo → APK. Si no → `git push`.

### Las dos condiciones

1. **Hay que hacer `git push` a `main`, y el workflow tiene que TERMINAR.** Un commit local no
   publica nada. Tarda ~2 min y se mira en la pestaña **Actions** del repo: si está en amarillo,
   el sitio todavía es el anterior.
2. **El teléfono tiene que tener la 2.0 o superior.** Es la primera versión con `server.url`;
   las anteriores empaquetaban la web adentro y no se actualizan solas. Hay que instalarles un
   APK a mano **una vez** y listo. Se mira en Ajustes → Aplicaciones → Juventud con Valores.

Nada más. No hay bundle que descargar, ni segundo arranque, ni caché que esperar: la WebView
pide la URL cada vez que se abre la app.

### Si pusheaste y el teléfono no cambia

| Chequeo | Dónde | Qué esperar |
| --- | --- | --- |
| ¿Terminó el workflow? | pestaña **Actions** del repo | tilde verde, no amarillo |
| ¿El sitio tiene el cambio? | <https://www.ethospy.online/> en el navegador **del celular** | el cambio a la vista |
| ¿La app es 2.0+? | Ajustes → Aplicaciones → Juventud con Valores | 2.0 o superior |

El primero que falle es la causa. **El segundo es el que más informa:** si el sitio en el
navegador del celular no muestra el cambio, el problema no es el APK y compilar uno nuevo no
sirve de nada.

### Historia: por qué ya no hay OTA

Hasta el 05/08/2026 el APK empaquetaba la web adentro y se actualizaba con
[`@capgo/capacitor-updater`](https://github.com/Cap-go/capacitor-updater): el workflow publicaba
un `.zip` y un `updates.json`, el teléfono los descargaba y los aplicaba al pasar a segundo
plano.

**No funcionó en la práctica.** El bundle se publicaba bien —verificado— pero los cambios no
llegaban al teléfono, y cada intento de diagnóstico costaba compilar y repartir un APK. El
mecanismo tenía demasiados pasos que fallaban en silencio: descargar, verificar checksum,
aplicar al ir a background, y un `resetWhenUpdate` que descartaba el bundle en cada instalación
—así que instalar un APK para probar **retrocedía** el contenido web—.

`server.url` no tiene ninguno de esos pasos. Se fueron el plugin, `src/lib/ota.ts`,
`scripts/build-ota.mjs`, el paso del workflow y `OTA.md`.

**El costo, que es real:** la app **ya no abre sin internet**. Antes los assets viajaban dentro
del APK; ahora sin conexión aparece la pantalla de error del navegador. Se acepta porque la app
es 100% online igual —cada consulta va a Oracle—, así que sin red no se podía usar de todos
modos. Si algún día molesta, la salida es un service worker con **network-first para el HTML**
(nunca cache-first: eso congela la app en la versión cacheada y rompe justo lo que este cambio
vino a arreglar).

El mecanismo actual está explicado en [`capacitor.config.ts`](capacitor.config.ts), y cómo
compilar en [`APK.md`](APK.md).

### Cuando sí toca compilar

`npm run apk` (ver [`APK.md`](APK.md)). **Antes hay que subir `versionCode`** en
`android/app/build.gradle`, o Android se niega a instalar encima. Hoy va en `15` / `"2.0"`.

> **En la PC actual todavía no se puede compilar** (verificado el 24/09/2026): faltan el JDK
> 21, el SDK de Android y, lo más delicado, la clave de firma. Ver [`APK.md`](APK.md) →
> *Requisitos*.

## 4. Claude Code: agentes y skills

Desde el 24/11/2026 el repo trae la configuración para trabajar con **Claude Code** con un
equipo de subagentes especializados. **No cambia nada del sitio, del backend ni del APK**: son
archivos que solo lee Claude Code, y no se publican.

| Archivo | Qué es |
| --- | --- |
| [`CLAUDE.md`](CLAUDE.md) | Las reglas del proyecto para Claude: qué no se hace sin pedido (push, correr SQL, tocar datos), qué agentes usar según el pedido, cómo validar y cómo entregar |
| [`.claude/agents/`](.claude/agents/) | 10 subagentes, uno por especialidad |
| [`.claude/skills/`](.claude/skills/) | 9 skills: los procedimientos de este repo, cada uno un resumen que apunta a la sección de esta guía o de [`backend/README.md`](backend/README.md) que lo explica |

La sesión principal de Claude **coordina**: lee el pedido, elige el mínimo equipo que lo cubre,
delega, junta los resultados y avisa qué se hizo. Un cambio chico lo hace sola, sin agentes.

### Los agentes

| Agente | Modelo | Puede editar | Cuándo |
| --- | --- | --- | --- |
| `ux-ui-designer` | sonnet | no | Antes de programar una pantalla nueva o un rediseño: diagnóstico, propuesta y criterios de aceptación |
| `frontend-developer` | sonnet | `src/` | Implementar pantallas y componentes |
| `backend-developer` | sonnet | `backend/*.sql` | Paquetes PL/SQL y endpoints ORDS. **Escribe** el `.sql`; lo corre Jose en APEX |
| `database-architect` | sonnet | no | Tablas, constraints, triggers, verificación previa y rollback. Entrega el script en su informe |
| `api-specialist` | sonnet | no | Que `backend/<tabla>.sql` y `src/lib/<tabla>.ts` digan lo mismo |
| `qa-engineer` | sonnet (haiku si es rutina) | no (corre comandos) | Validar, buscar regresiones, reproducir un error |
| `security-engineer` | opus | no (corre comandos) | Auditoría defensiva: token, permisos, SQL dinámico, IA, Cloudinary, secretos |
| `devops-engineer` | sonnet | configuración | Workflow de Pages, build, dominio. **No pushea** ni compila el APK |
| `code-reviewer` | sonnet (opus si es sensible) | no (corre comandos) | Revisar el diff antes de entregar |
| `technical-writer` | haiku | documentación | Esta guía y las demás, con lo ya verificado |

Los modelos van por **alias** (`opus`, `sonnet`, `haiku`) para que Claude Code use la versión
vigente. `fable` no está asignado a ninguno: se usa solo con una justificación explícita (un
rediseño muy amplio o una decisión de alto impacto).

**Consumo** (25/11/2026, a pedido de Jose): los subagentes salen del mismo límite de uso que la
sesión principal. Por eso solo `security-engineer` va en `opus`; el resto en `sonnet`, y
`technical-writer` en `haiku`. La sesión puede subir o bajar el modelo de una tarea puntual:
`opus` para el `code-reviewer` en un cambio grande o sensible, `haiku` para el `qa-engineer`
cuando solo corre las validaciones. Lo simple no se delega, dos agentes no investigan lo mismo
y cada uno devuelve un resumen, no los archivos que leyó. Las reglas completas están en
[`CLAUDE.md`](CLAUDE.md) → *Política de optimización de consumo*.

**Por qué no son los de la especificación genérica.** La especificación de la que salieron
pensaba en Node/NestJS, PostgreSQL, GraphQL y Docker. Acá no hay nada de eso, así que se
adaptaron al stack real: `backend-developer` escribe PL/SQL y ORDS, `database-architect` es de
Oracle, `devops-engineer` es GitHub Pages y `qa-engineer` sabe que no hay pruebas
automatizadas ni ambiente de prueba. Los nombres se mantuvieron para que coincidan con la
especificación.

### Los skills

| Skill | Para qué | En lugar de (los genéricos) |
| --- | --- | --- |
| `backend-ords` | Escribir o revisar `backend/*.sql` | nestjs, nodejs, postgresql, rest-api-design, database-migrations |
| `frontend-sitio` | Convenciones de `src/`: diseño, marca, responsive, accesibilidad | react, typescript, responsive-design, modern-ui-ux, accessibility-audit |
| `modulo-apex` | Pasar una página de APEX o crear una pantalla nueva, de punta a punta | legacy-modernization, requirements-analysis |
| `validar-cambios` | Qué se puede correr (type-check, ESLint, build) y qué no se puede verificar desde la PC | test-driven-development, unit/e2e-testing |
| `diagnosticar-error` | Ubicar la capa de un error antes de corregir | debugging-systematic |
| `seguridad-app` | El checklist de seguridad de este sistema | application-security, authentication-authorization, database-security, dependency-audit |
| `deploy-web` | Publicar en Pages, el orden con el SQL, verificar y volver atrás | ci-cd, github-workflows, deployment, production-readiness |
| `documentar-cambios` | Dónde y cómo se documenta cada cambio | technical-decision-records, documentation-engineering |
| `build-apk` | Compilar el APK (ya existía) | — |
| `analisis-requisitos` | Pasar un pedido nuevo o ambiguo a requisitos, criterios de aceptación y plan por agente (30/11/2026) | requirements-analysis (para APEX sigue `modulo-apex`) |
| `registrar-decision` | Dejar escrita una decisión de Jose y sincronizar README, `CLAUDE.md`, agentes y skills (30/11/2026) | — |

**No se crearon** skills de NestJS, GraphQL, PostgreSQL ni Docker: no hay ese código, y un
skill que habla de otro stack empuja a Claude a proponerlo. Tampoco de code-review,
security-review ni web-research: Claude Code ya los trae (`/code-review`, `/security-review`).

### Cómo se usa

- Se pide como siempre; Claude elige los agentes. También se puede nombrar uno: *"que el
  `code-reviewer` revise esto"*.
- Los agentes y skills se cargan **al abrir una sesión**: después de agregarlos o cambiarlos,
  abrir una sesión nueva de Claude Code. En una sesión, `/agents` muestra los agentes y
  `/tasks` los que están corriendo y con qué modelo.
- Los subagentes no ven la memoria personal de Claude, pero **sí `CLAUDE.md`**: una regla que
  tienen que respetar todos va ahí.

### Mantenerlos al día

- **Las skills resumen esta guía, no la reemplazan.** Si cambia una convención (una regla de
  diseño, una trampa de ORDS, cómo se publica), se actualiza acá **y** en la skill que la
  resume. Cada skill dice al principio qué secciones resume.
- Si un agente o skill no aparece, revisar su frontmatter: `name` y `description` son
  obligatorios y el YAML tiene que ser válido. **Ojo con `: ` dentro de la descripción**: en
  YAML abre un mapa nuevo y el archivo deja de ser válido (pasó el 24/11/2026 con siete de
  ellos; se reemplazó por `—`).
- Llevar el equipo a otro proyecto: ver [`GUIA_AGENTES_CLAUDE.md`](GUIA_AGENTES_CLAUDE.md).
