# Decisiones del proyecto

2026-12-13 · Trozo 0 · Telemetría
Solo se desactiva la de `modern-web-guidance` (`--telemetry=false` + `.mwgrc` con `"telemetry": false`). El plugin de Langfuse de `.opencode/opencode.json` se mantiene tal cual.
Ayuda de la IA: verificó el mecanismo de opt-out en el README del repo.

2026-12-13 · Recorrido · Orden de trozos aprobado
0 Setup (5 skills, pnpm, Parcel) → 1a invitado fuera → 1b usuarios fuera / login iPasen → 2 detalle PTIS dinámico sin modal → 3 CSS variables/BEM/rem según Figma → 4 `AGENTS.md` → 5+ backlog SPA.
Ayuda de la IA: desglosó cada trozo con ficheros afectados, dependencias y caso de error comprobable.

2026-12-13 · Trozo 2 · Horario en fin de semana
Eligió mostrar «Sin horario hoy» sin día activo ni tramos el sábado/domingo, en vez de enseñar el último día laborable. Entre semana, el día actual sí sale relleno de verde con la letra blanca.
Ayuda de la IA: verificó la regla `.semana__dia--activo` en la CSS y fijó el comportamiento con un test en rojo.

2026-12-13 · Trozo 3 · CSS con variables, BEM y rem
La CSS usa tokens en `:root` (escalas `--texto-*` y `--espacio-*` además de los colores existentes), todas las medidas en `rem` (622 valores `px` convertidos, quedan 0) y hooks BEM (`estado-carga`, `aviso-error--servidor`). El rojo se mantiene en urgencias y en errores de validación.
Ayuda de la IA: ejecutó la conversión ÷16 y verificó con capturas antes/después de hash idéntico que no hay cambio visual.

2026-12-13 · Trozo 4 · AGENTS.md como instrucción del proyecto
Eligió crear `AGENTS.md` como contrato para futuras sesiones: método DAWFS obligatorio, TDD con Vitest y webapp-testing, seguridad con `security-best-practices`, comandos pnpm/Parcel, arquitectura y decisiones del MVP. Se adelantó su creación al Trozo 0.
Ayuda de la IA: redactó el texto breve y verificó cada comando contra los scripts reales tras la migración a pnpm.

2026-12-13 · Trozo 5a · Shell SPA y router por hash
Se eligió una shell única con router por hash (`#/login`, `#/ptis`, `#/ptis/:id`) y guardas de sesión/rol en el router, migrando login, lista y detalle PTIS como primeras vistas.
Ayuda de la IA: separó el router genérico (con limpieza de vista) de las guardas de `app.js` y lo fijó con tests en rojo.

2026-12-13 · Trozo 5b · Migración de vistas y retirada de Ayuda
Se migraron solicitudes, detalle de solicitud, contacto, mensajes y perfil a la shell, se borraron las páginas legacy y se quitó la Ayuda (sin ruta, sin enlace en el nav y sin `ayuda.txt`).
Ayuda de la IA: verificó la alcanzabilidad ruta a ruta en el navegador y dejó el test de `#/ayuda` nula en la suite.

2026-12-13 · Corrección · Contacto y Mensajes requieren sesión
Eligió quitar el acceso público a Contacto/Mensajes: una persona sin sesión no puede hablar con soporte, así que ambas rutas exigen login como el resto de la app.
Ayuda de la IA: detectó en el E2E que la excepción pública contradecía esa regla y la revirtió con test en rojo.

2026-12-13 · Corrección · Nav diferenciada por rol
La navegación inferior sigue el Figma (capturas 08/09): alumnado Inicio/PTIS/Contacto/Perfil y PTIS Inicio/Solicitudes/Horario/Perfil, conmutadas por rol en la shell.
Ayuda de la IA: contrastó el diseño con capturas descargadas del canvas `8:2` y con el nav legacy del inicio PTIS.

2026-12-13 · Corrección · Login según Figma y Contacto también para PTIS
Eligió alinear el login con el frame 01 (decoraciones circulares en las esquinas y «Bienvenido de nuevo.»), cambiar el icono de Contacto del alumnado por el trazo ligero `nav-ayuda` y añadir Contacto también a la navegación inferior del PTIS.
Ayuda de la IA: midió en el navegador el alto real del contenedor del login y contrastó las capturas 01/08/09 del canvas `8:2`.

2026-12-13 · Corrección · Cabecera solo en el home y salir desde el perfil
Eligió que la cabecera de bienvenida (`Hola, …`) solo aparezca en las pantallas de inicio de cada rol, como en el Figma (frames 02/08), y que el botón «Cerrar sesión» viva en el perfil (frames 06/13), no en una cabecera global de la shell.
Ayuda de la IA: verificó las capturas 02/06/13/14 del canvas `8:2` y fijó el comportamiento con tests en rojo.

2026-12-13 · Fase 2 · Funcionalidades del MVP y Trozo 6a
Eligió abrir una fase nueva en `ESTADO.md` (Fase 2) para las funcionalidades del MVP, separada del refactor (Fase 0) y la migración SPA (Fase 1). El Trozo 6a amplía el seed de solicitudes con `urgente`, `estado`, `fecha` ISO y `alumnoId` (null en el seed legacy sin usuario vinculado; las creadas desde la app llevarán el id de la sesión).
Ayuda de la IA: reestructuró `ESTADO.md` por fases, migró el seed con script y fijó el shape con `test/modelo-datos.test.js` en rojo.

2026-12-13 · Trozo 6b · Ubicación usual en el perfil del alumnado
Eligió guardar la ubicación usual en el registro `usuarios` mediante `PATCH` y refrescar la copia de la sesión en el almacenamiento activo, para usarla como valor por defecto al solicitar asistencia.
Ayuda de la IA: fijó el comportamiento con tests en rojo (guardado, error de API sin tocar la sesión y perfil PTIS sin formulario) y lo verificó con un PATCH real en el navegador.

2026-12-13 · Trozo 6c · Solicitar asistencia con select de aulas
Tras revisar el repo `boraita/ipasen_mcp` (API pública de Séneca con credenciales reales: no hay endpoint de aulas/espacios del centro, solo calendario, becas, tablón y servicios), eligió un select de aulas alimentado por una colección `aulas` del seed para la ubicación usual (6b) y la de cada solicitud, evitando ubicaciones libres erróneas. La solicitud se crea con el `alumnoId` numérico de la sesión, `urgente: false` y `estado: 'pendiente'`.
Ayuda de la IA: investigó el repo palmo a palmo, fijó el body y los fallbacks con tests en rojo, y cazó en el E2E un crash real de `obtenerIniciales` con nombres de una palabra, corregido en el mismo trozo.

2026-12-13 · Trozo 6d · Urgencia con cuenta atrás de 5 segundos
Eligió el modal del frame 05 de Figma: al abrirlo arranca una cuenta atrás de 5 segundos con «Enviar ahora» y «Cancelar»; si nadie toca nada, se envía sola con `urgente: true` usando la ubicación resuelta del alumnado. El temporizador se limpia al desmontar la vista para no enviar nada desde una pantalla ya cerrada.
Ayuda de la IA: reprodujo el diseño con capturas del canvas `8:2`, fijó cancelar/enviar/autoenvío/limpieza con timers falsos y detectó en el navegador dos iconos SVG rotos por usar `import` directo en vez de `new URL()`.

2026-12-13 · Corrección 6d · Pitido y vibración en la cuenta atrás urgente
Eligió que la cuenta atrás emita un pitido (`AudioContext`, 880 Hz) y una vibración (`navigator.vibrate(200)`) cada segundo, para evitar envíos por despiste mientras la modal está abierta y dejar claro que se está enviando una alerta urgente. El pitido se crea tras el gesto de abrir la modal, sin sonidos si el entorno no lo soporta.
Ayuda de la IA: lo fijó con tests en rojo usando un `AudioContext` falso y verificó en el navegador que pitidos/vibraciones paran al cancelar y que no se crea ninguna solicitud.

2026-12-13 · Trozo 8 · Bandeja en vivo con polling y panel persistente
Eligió sondear la API cada 10 segundos mientras la bandeja o la sesión PTIS están activas, con un panel rojo persistente en la shell (conteo de urgentes pendientes, clicable a la bandeja) y un único pitido al llegar una urgencia nueva; el panel se oculta en la pantalla de check-in, coherente con no dar acceso a lo que pasa en el centro a quien está fuera. Marcar como resuelta hace `PATCH estado:'resuelta'` y la lista filtra las resueltas.
Ayuda de la IA: fijó polling, limpieza, resolución y la guarda del panel con tests en rojo, y cazó en el E2E una carrera real (un `actualizarPanel` en vuelo repintaba el panel ya ocultado en `#/checkin`), corregida con la bandera `panelActivo`.

2026-12-14 · Corrección · Contacto solo desde el perfil
Eligió quitar «Contacto» de todas las barras de navegación (alumnado, PTIS y la reducida de check-in) y dejar el acceso a soporte como una sección propia del perfil («Soporte → Contacta con soporte»), para que la navegación principal quede en las acciones del día a día.
Ayuda de la IA: verificó en el navegador las tres navs sin Contacto y el enlace desde el perfil hasta el formulario.

2026-12-13 · Trozo 9 · Horario editable con el detalle del alumnado como lectura
Eligió editar el mismo objeto `horario` que lee el detalle del alumnado (sin estructura nueva): la vista `#/horario` muestra los tramos del día en tarjetas como el Figma (frame 11) y el modo edición permite cambiar lugares, añadir/quitar horas del día y guardar con un solo `PATCH`; la tarjeta «Vista previa del alumnado» enlaza a su propio detalle público.
Ayuda de la IA: reutilizó los helpers del detalle exportándolos, fijó guardar/añadir/quitar/error con tests en rojo y verificó la edición contra la API real en el navegador.

2026-12-13 · Trozo 7a · Check-in/out sobre `disponibilidad`
Eligió que el estado de presencia del PTIS sea el campo `disponibilidad` de su ficha, conmutado con un `PATCH` desde el botón del inicio: la lista del alumnado ya lo lee, así que no hace falta ninguna estructura nueva de jornada.
Ayuda de la IA: fijó el pintado por estado, el body del PATCH y los errores con tests en rojo, y verificó el ciclo completo en el navegador (check-out visible como «Fuera del centro» para el alumnado y check-in de vuelta).

2026-12-13 · Trozo 7a · Pantalla de check-in previa al inicio
Eligió que un PTIS sin check-in no vea su inicio: al entrar se le muestra la pantalla completa de check-in del frame 07 de Figma (`#/checkin`, fondo oscuro «No estás en el centro» con botón redondo), y solo tras hacer check-in pasa al inicio. En sentido contrario, quien ya está dentro y entra en `#/checkin` rebota al inicio.
Ayuda de la IA: contrastó el frame 07 descargado del canvas `8:2`, fijó las redirecciones cruzadas con tests en rojo y verificó el ciclo fuera→dentro en el navegador.

2026-12-13 · Trozo 7b · Recordatorio con aviso en pantalla y notificación push
Eligió que el recordatorio de check-in sea una notificación del navegador (`Notification API`, con permiso pedido al guardar el horario con el recordatorio activo), además del aviso visible en la pantalla de check-in —donde está el PTIS sin check-in, no en el inicio, al que no llega hasta hacer check-in—. Solo salta una vez por momento (tag `recordatorio-checkin`) y se reevalúa cada minuto mientras la pantalla está montada.
Ayuda de la IA: fijó el helper puro, el permiso y la notificación única con tests en rojo, y lo verificó en el navegador con la API de notificaciones instrumentada.

2026-12-13 · Corrección 7b · Footer reducido en la pantalla de check-in
Eligió que la pantalla de check-in muestre solo Contacto, Horario, Rutinas y Perfil en el footer: el PTIS sin check-in puede ajustar su horario/recordatorio desde el perfil sin llegar a la bandeja de solicitudes, que queda para cuando está dentro.
Ayuda de la IA: auditó las referencias a los HTML legacy antes de borrarlos y verificó en el navegador la conmutación de navs en ambos estados.

2026-12-14 · Corrección · Identidad del PTIS por `ptisId` explícito
El seed tenía al usuario `javier` con id 2 y al PTIS Javier Ruiz Molina con id 3 (la 2 es María López Serrano), así que el check-in, el horario habitual y el editor operaban sobre la ficha equivocada. Se eligió enlazarlos con un `ptisId` explícito en el usuario (3) y leer/escribir siempre por ese enlace, con el horario habitual migrado a la ficha correcta.
Ayuda de la IA: lo cazó comparando la API con el fichero durante el diagnóstico del detalle del alumnado, lo fijó con tests en rojo (modelo, `ptisId`, duración y contador) y verificó en el navegador que el check-in de Javier ya no toca a María.

2026-12-14 · Trozo 10 · Rutinas con emisión programada con la app abierta
Eligió que las rutinas se emitan solas al llegar su día y hora mientras la app del PTIS está abierta (sondeo cada minuto en sesión PTIS), creando la solicitud asociada y guardando `ultimaEmision` para no duplicar envíos el mismo día; las visibles se marcan con insignia «Rutina» en el horario que ve el alumnado. Sin backend, no hay emisión con la app cerrada.
Ayuda de la IA: fijó CRUD, filtros y la regla de emisión con tests en rojo, y verificó en el navegador la emisión real de una rutina creada para el minuto siguiente.

2026-12-14 · Trozo 11a · Spike de la API de iPasén: viable solo vía proxy
Tras revisar `boraita/ipasen_mcp`, la conexión real exige un proxy en servidor: login OAuth (`security/oauth/token`, scope `PASENDROID`) con reto 2FA y token rotado por cabecera `token-renew`, guardando el token solo en servidor (cookie `HttpOnly`); el navegador nunca ve credenciales ni token. El dato aprovechable es el grupo/curso por alumno (`generales/home`); no hay endpoint de aulas, y falta confirmar si las cuentas de PTIS pueden entrar por este flujo. El 11b queda bloqueado hasta disponer de una cuenta iPasén de prueba.
Ayuda de la IA: leyó el flujo de login/token y el fake de tests del repo, y lo documentó en `docs/ipasen-spike.md` sin tocar código de la app.

2026-12-14 · Trozo 11b · Proxy de iPasén con fallback al login simulado
Eligió que el login intente primero el proxy (`POST /api/ipasen/login` en `:4000`, con reto 2FA por `prompt` y sesión por cookie `HttpOnly` del proxy): si el proxy responde, la sesión lleva el grupo real (`curso+unit`); si no está levantado o rechaza, se cae al login simulado del seed sin romper el modo demo. El token de Séneca vive solo en la memoria del proxy y rota con cada `token-renew`.
Ayuda de la IA: fijó el contrato con tests de integración contra un upstream falso estilo Séneca y cazó en el navegador dos fallos que el unit no veía: el arranque ignoraba `IPASEN_API_BASE_URL` (pegaba a la API real) y faltaban las cabeceras CORS para el preflight desde `:1234`.

2026-12-14 · Corrección 11b · El login contrasta seed primero y proxy después, con error visible
Eligió que el inicio de sesión contraste primero los usuarios demo del seed y, si no están, pregunte al proxy de iPasén mostrando su error concreto (credenciales rechazadas, proxy apagado) en vez de caer en silencio al genérico. El proxy carga el `.env` local al arrancar y loguea solo el status/detalle upstream, sin secretos.
Ayuda de la IA: diagnosticó las tres capas (proxy apagado en `:4000`, `.env` no cargado por el proceso y fallback silencioso) y lo fijó con tests en rojo de ambos errores.

2026-12-14 · Corrección 11b · Sin validar el formato de la contraseña de acceso
Eligió eliminar la regla de formato heredada del registro (mínimo 8, mayúscula y número) en el login: las cuentas de iPasén ya existen con sus propias contraseñas y lo que toca es contrastarlas, no juzgarlas; en el formulario solo se exige que no esté vacía. El validador `validarContrasena` se retira por muerto.
Ayuda de la IA: fijó el comportamiento con tests en rojo (contraseña corta aceptada, vacía con su error de campo) y lo verificó en el navegador.

2026-12-14 · Corrección 10 · Rutinas visibles para el alumnado
Eligió que las rutinas visibles del PTIS se vean también en su detalle público: una sección «Rutinas» bajo el horario con título, días/hora y alumno, además de la insignia en el tramo que coincide en hora **y** día.
Ayuda de la IA: reprodujo que solo existía la insignia por hora, fijó la sección y la insignia consciente del día con tests en rojo y lo verificó como alumna en el navegador.

2026-12-14 · Corrección · Disponibilidad en fila en la lista de PTIS
Eligió alinear las tarjetas de «Consultar PTIS» con el frame 03 de Figma: avatar, nombre y pastilla de disponibilidad en una sola fila (con «Fuera» abreviado en la pastilla), en vez de la disponibilidad debajo del nombre a la izquierda.
Ayuda de la IA: contrastó la captura actual con la del canvas `8:2`, midió la alineación en el navegador y lo dejó en una sola fila con `flex` en el enlace de la ficha.

2026-12-13 · Plan · Integración con iPasén como fase del MVP
Eligió reflejar en `ESTADO.md` la integración real con iPasén como fase propia dentro del MVP, antes del cierre: la API pública de Séneca exige credenciales y 2FA reales, así que cualquier conexión pasa por un proxy backend que guarde el token en servidor y exponga solo los datos necesarios (p. ej. grupo/curso del alumno), sin credenciales en el navegador.
Ayuda de la IA: comprobó en el repo `boraita/ipasen_mcp` que no hay endpoint de aulas y que `school_info` sí expone curso y grupo por alumno.

2026-12-13 · Corrección 6c · Ubicaciones «Mi aula» + genéricas
Eligió sustituir la colección `aulas` del seed por un select cerrado: «Mi aula» (resuelta al guardar como `Aula {grupo}` desde el `unit`/`course` que iPasén sí expone por alumno) más Biblioteca, Sala de usos múltiples, Gimnasio y Salón de actos, para no tener que mantener un listado de espacios en la app.
Ayuda de la IA: verificó en el repo que no hay endpoint de aulas, creó el helper `resolverUbicacion` con tests en rojo y lo verificó con un POST real resuelto a «Aula 2ºDAW».

2026-12-14 · Corrección 11b · Regex de usuario en cliente y lectura de grupo robusta
Eligió un control mínimo en cliente para el usuario (7 letras minúsculas seguidas de 3 o 4 números) porque las cuentas de iPasén ya existen: la contraseña no se juzga por formato, pero el campo de usuario sí se acota antes de consultar a nadie. A raíz del error «no se pudo leer tu grupo», el proxy guarda el `access_token` del cuerpo del login (no el `token-renew` de cabecera, que es el de la siguiente llamada), reintenta el grupo una vez tras un 401 reutilizando el token 2FA de confianza y busca la inscripción curso/unidad recorriendo la respuesta de `generales/home`.
Ayuda de la IA: fijó ambos comportamientos con tests en rojo (usuario fuera de formato sin consultar; grupo con el token del body), cazó que el lint completo fallaba desde el 11b porque el proxy `.mjs` no tenía globals de Node en ESLint, y lo verificó en el navegador contra un upstream falso.

2026-12-14 · Trozo 13 · Nombre visible en la cabecera y centro en la lista PTIS
Eligió que la cabecera salude con el nombre de la persona («Hola, Ana…») y no con su usuario de acceso, que la solicitud guardada lleve ese nombre (para que en solicitudes se vea a la persona, no su cuenta) y que la lista de PTIS muestre el nombre del centro desde los datos: en la cabecera desde la sesión del alumno si viene de iPasén o desde los PTIS, y bajo el nombre de cada PTIS en su tarjeta. Como es alumno y no tiene cuenta PTIS, el nombre del proxy se intenta sacar del nodo del hijo en `generales/home`; si la API no lo trae, se cae al usuario sin romper nada.
Ayuda de la IA: fijó el comportamiento con tests en rojo en las cuatro cabeceras, la creación de solicitudes y la lista; el E2E cazó que al añadir `nombre` al seed la búsqueda de login por `match` dejaba de encontrar usuarios demo, y lo corrigió con un test en `almacen.js` que compara contra `usuario` además de contra `nombre`.

2026-12-14 · Trozo 14 · «Centro desconocido» de reserva y nombre desde info-session
Eligió que, cuando ni la sesión ni los PTIS traen centro, la reserva sea «Centro desconocido» y no un centro fijo. Al seguir sin verse su nombre con la cuenta real de alumno, el proxy busca el nombre también en `generales/info-session` (`fullname`) cuando `generales/home` no lo trae — el endpoint que el repo de referencia usa para los datos de los hijos — y loguea solo los nombres de campos de ambas respuestas, sin valores, para poder diagnosticar cuentas de alumno donde Séneca no rellena `sons`.
Ayuda de la IA: contrastó en `boraita/ipasen_mcp` que `info-session` expone `fullname`/`simpleName`/`unity` y que `home` solo garantiza `simpleName` en cuentas de familia, y fijó el fallback con tests en rojo contra un upstream falso.

2026-12-14 · Trozo 14 · El nombre del alumno viene en el nodo de sesión de `home`
Eligió diagnosticar con la terminal del proxy en vez de adivinar: el log de campos mostró que en su cuenta real de alumno `home.session[0]` trae `fullname`, `simpleName` y `enrollment`, y `sons` viene vacío (Séneca no le mete como hijo de nadie). El proxy lee el nombre del nodo de sesión solo cuando no hay hijos; si los hay, sigue prefiriendo al hijo que coincide con la matrícula, para no mostrar el nombre del titular en cuentas de familia.
Ayuda de la IA: fijó el caso con un upstream falso en forma de alumno (sin `sons` en `home` ni en `info-session`) en rojo, lo implementó y lo verificó en el navegador con ese mismo upstream en forma de alumno.

2026-12-14 · Trozo 16 · Admin global, admin por centro y registro de PTIS desde la app
Eligió que los PTIS se mantengan desde un panel de la propia app en vez de tocar el `db.json` a mano, con dos niveles: un admin global que ve todos los centros y lleva el soporte (`#/mensajes` solo para él) y un admin por centro que solo ve y toca los PTIS de su centro, con el centro fijo al crear. El saludo de la cabecera pasa a mostrar solo el nombre de pila; el nombre completo se mantiene en el perfil y en la solicitud guardada.
Ayuda de la IA: fijó el alcance por rol con tests en rojo (panel, CRUD con la API simulada y guardas), confirmó en el navegador que el admin de centro crea con su centro fijo y que alumno y admin de centro rebotan donde no deben, y dejó el horario editable como estaba (desde el perfil PTIS), fuera del panel.

2026-12-14 · Trozo 17 · Designar admins de centro y cuentas PTIS desde el panel
Eligió cerrar el alcance añadiendo delegación: cada centro podrá tener su profesor designado como admin de centro —el global crea su cuenta con ese rol y centro—, y ese admin crea al registrar un PTIS su cuenta de acceso enlazada por `ptisId`, para que el PTIS pueda entrar, hacer check-in y ver su horario sin tocar el seed a mano. La validación de formato y duplicados ocurre antes de crear la ficha; si la cuenta falla después, se avisa del fallo parcial.
Ayuda de la IA: fijó el alcance por rol con tests en rojo (designación solo global, cuenta enlazada, duplicado sin crear, fallo parcial avisado) y verificó la cadena completa en el navegador: global designa admin, el admin crea PTIS con cuenta y esa cuenta entra en su inicio PTIS.

2026-12-14 · Trozo 18 · Cuenta PTIS obligatoria y soporte solo visible al global
Eligió que no tenga sentido registrar un PTIS sin cuenta de acceso: el alta exige siempre el usuario (con formato y duplicado comprobados antes de crear la ficha), y el enlace «Ver mensajes enviados» de la pantalla de contacto solo se renderiza para el admin global, en vez de mostrárselo a todo el mundo aunque la ruta rebote. Para las cuentas admin demo se generan contraseñas fuertes que no se guardan en el repo, porque el login simulado no las contrasta ni las almacena por diseño.
Ayuda de la IA: fijó ambos cambios con tests en rojo (sin cuenta no se crea nada; enlace ausente salvo rol admin), verificó en el navegador la ocultación por rol y el error previo a la creación, y generó las contraseñas de los dos admins con un generador criptográfico local.

2026-12-14 · Trozo 19 · Cierre del MVP: README a la realidad y verificación final
Eligió cerrar el MVP reescribiendo el README a lo que el proyecto es hoy (comandos pnpm, cuentas demo, arquitectura SPA por hash con mapa de rutas y roles, flujos clave, proxy iPasén con `.env` ignorado y limitaciones conocidas), limpiando `js/sesion.js` de los restos de la MPA (`login.html`) y dejando constancia en `ESTADO.md` de las fases 5 y 6 cerradas con los trozos de hoy.
Ayuda de la IA: hizo el barrido de referencias muertas, revisó el foco visible y ejecutó la verificación completa (152 tests, lint sin errores, build OK) más un E2E de humo con los tres roles —alumna que solicita, PTIS que entra en su inicio, admin que abre el panel— borrando después los datos de prueba para dejar `db.json` limpio.
