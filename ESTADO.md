# Estado del proyecto — Aula Asistencia

## Fase actual

**MVP cerrado: Fase 6 completa.** Fases 0 a 5 cerradas, sin bloqueos abiertos.
El login iPasén real está verificado de extremo a extremo (login, 2FA, grupo,
centro y nombre).

## Parada al cerrar la sesión (2026-12-14)

- Último trozo completado: **19 (cierre del MVP)** en `hito4`, pusheado.
  Suite: 152 tests en verde; lint sin errores (7 warnings); build OK.
  E2E de humo: login alumno/PTIS/admin, solicitud creada y borrada, panel admin.
- README reescrito a la realidad del MVP (comandos, cuentas demo, arquitectura,
  mapa de rutas, flujos, proxy iPasén, limitaciones); `js/sesion.js` sin restos
  de la MPA (`login.html` fuera).
- Siguiente paso: entrega del proyecto (defensa del cierre); sin trozos abiertos.
- Árbol de trabajo limpio y sin servidores levantados al cerrar la sesión.

## Fase 0 ✅ cerrada — Refactorización de hitos previos

| Trozo | Contenido | Estado |
|---|---|---|
| 0 | Setup: 5 skills (sin telemetría de `modern-web-guidance`), migración a pnpm, Parcel, `AGENTS.md` | ✅ Hecho (2026-12-13) |
| 1a | Quitar el login/moda de invitado en `js/sesion.js` + CSS muerta | ✅ Hecho (2026-12-13): 4 tests Vitest + E2E; sin sesión redirige a `login.html` |
| 1b | Quitar gestión de usuarios; login iPasen simplificado | ✅ Hecho (2026-12-13): 10 tests + E2E login; `usuarios` de `db.json` queda solo lectura |
| 2 | Clic en PTIS → detalle dinámico (hoy `detalle-ptis.html?id=:id`; `#/ptis/:id` llegará con el router SPA) | ✅ Hecho (2026-12-13): 16 tests + E2E; modal de horario eliminada |
| 2b | `almacen.js`: `borrar()` con id en URL y `actualizar()` devuelve el JSON real; seed con PTIS de 7 días (Sara Torres) | ✅ Hecho (2026-12-13): 19 tests + E2E |
| 3 | Refactor CSS: variables, BEM, `rem` (referencia Figma canvas `8:2`) | ✅ Hecho (2026-12-13): 622 `px`→`rem`, 0 `px`, capturas antes/después idénticas por hash |
| 4 | `AGENTS.md` | ✅ Creado en el Trozo 0; actualizar si cambia el flujo |

## Fase 1 ✅ cerrada — Migración a SPA

| Trozo | Contenido | Estado |
|---|---|---|
| 5a | Shell SPA + router por hash (login, inicio por rol, lista y detalle PTIS) | ✅ Hecho (2026-12-13): 33 tests + E2E sin recarga |
| 5b | Migrar solicitudes, detalle de solicitud, contacto, mensajes y perfil a la shell; fuera Ayuda y páginas legacy | ✅ Hecho (2026-12-13): 44 tests + E2E de alcanzabilidad completa |
| 5c | Correcciones: iconos SVG con `new URL()` de Parcel, nav por rol según Figma, Contacto/Mensajes con sesión, `DECISIONES.md` al día | ✅ Hecho (2026-12-13): 45 tests + E2E |
| 5d | Corrección: cabecera de bienvenida solo en los inicios (a todo el ancho) y «Cerrar sesión» en el perfil (Figma 02/06/08/13/14) | ✅ Hecho (2026-12-13): 46 tests + E2E |
| 5e | Corrección: círculos del login anclados a las esquinas (`#vista`/`login` a todo alto), icono ligero de Contacto y Contacto en la nav PTIS | ✅ Hecho (2026-12-13): 52 tests + E2E |

## Fase 2 ✅ cerrada — Solicitudes del alumnado

| Trozo | Contenido | Estado |
|---|---|---|
| 6a | Modelo de datos de solicitudes: `urgente`, `estado`, `fecha` ISO y `alumnoId` en el seed | ✅ Hecho (2026-12-13): 49 tests + shape verificado por API |
| 6b | Perfil del alumnado: ubicación usual editable (`PATCH /usuarios/:id`) con refresco de la sesión | ✅ Hecho (2026-12-13): 52 tests + E2E con PATCH real |
| 6c | Alumno solicita asistencia (`#/solicitar`): caso, ubicación con «Mi aula» resuelta + genéricas (sin colección `aulas` que mantener), `POST /solicitudes` | ✅ Hecho (2026-12-13): 64 tests + E2E alumna→PTIS |
| 6d | Solicitud urgente: modal con cuenta atrás (cancelar / enviar ahora / autoenvío), `urgente: true` | ✅ Hecho (2026-12-13): 70 tests + E2E con temporizador real |
| 6e | Corrección: pitido y vibración por segundo en la cuenta atrás urgente; aire inferior en el perfil | ✅ Hecho (2026-12-13): 71 tests + E2E con `AudioContext` instrumentado |

## Fase 3 ✅ cerrada — PTIS conectado

| Trozo | Contenido | Estado |
|---|---|---|
| 7a | Check-in/out diario del PTIS (`PATCH /ptis/:id` sobre `disponibilidad`), su reflejo en la lista del alumnado y pantalla previa `#/checkin` si no ha hecho check-in | ✅ Hecho (2026-12-13): 79 tests + E2E en ambos sentidos |
| 7b | Horario habitual del PTIS en su perfil y recordatorio de check-in (aviso en pantalla + notificación del navegador) en ese tramo | ✅ Hecho (2026-12-13): 89 tests + E2E con notificación instrumentada |
| 7c | Corrección: nav reducida en la pantalla de check-in (Contacto/Horario/Rutinas/Perfil, sin Solicitudes) y borrado del HTML legacy restante | ✅ Hecho (2026-12-13): E2E de conmutación de navs |
| 8 | Bandeja PTIS en vivo: polling 10s, marcar resuelta, panel rojo persistente (oculto en `#/checkin`) y pitido al llegar una urgente nueva | ✅ Hecho (2026-12-13): 92 tests + E2E en vivo |
| 8a | Corrección: Contacto fuera de las navs (alumnado, PTIS y check-in) y como sección «Soporte» del perfil | ✅ Hecho (2026-12-14): 97 tests + E2E de navs/perfil |
| 8b | Corrección: identidad PTIS por `ptisId` (el check-in/horario tocaba a María), duración en tarjetas del detalle y contador + banner en la tarjeta de Solicitudes | ✅ Hecho (2026-12-14): 99 tests + E2E de identidad |
| 8c | Corrección: disponibilidad «en fila» en las tarjetas de la lista PTIS (Figma 03), como en el diseño | ✅ Hecho (2026-12-14): E2E con medición de fila |

## Fase 4 ✅ cerrada — Horario y rutinas

| Trozo | Contenido | Estado |
|---|---|---|
| 9 | Horario editable del PTIS (misma fuente que ve el alumnado) | ✅ Hecho (2026-12-13): 97 tests + E2E editando un tramo real |
| 10 | Rutinas: CRUD, visibilidad en el horario del alumnado y emisión programada | ✅ Hecho (2026-12-14): 113 tests + E2E con emisión real |
| 10a | Corrección: sección «Rutinas» visible para el alumnado en el detalle del PTIS e insignia consciente del día | ✅ Hecho (2026-12-14): 114 tests + E2E como alumna |

## Fase 5 ✅ cerrada — Integración con iPasén (dentro del MVP)

| Trozo | Contenido | Estado |
|---|---|---|
| 11a | Spike iPasén: endpoints exactos, flujo de login/2FA y diseño del proxy (`docs/ipasen-spike.md`) | ✅ Hecho (2026-12-14) |
| 11b | Proxy backend hacia la API pública de Séneca/iPasén (login con credenciales y 2FA solo en servidor, token nunca en el navegador) para traer grupo/curso del alumnado; sustitución progresiva del seed `usuarios` | ✅ Hecho (2026-12-14): 121 tests + E2E contra upstream falso; el login contrasta primero el seed demo y después el proxy, mostrando su error si no hay ninguno de los dos; login real verificado con credenciales reales (login + 2FA + grupo/centro/nombre) |
| 11c | Corrección: la contraseña de acceso ya no exige formato (8+ mayúscula y número), solo no estar vacía — las cuentas iPasén son preexistentes | ✅ Hecho (2026-12-14): 122 tests + E2E con contraseña corta |
| 11d | Corrección: el usuario de acceso se valida en cliente con regex (7 letras minúsculas + 3-4 números) y el proxy lee el grupo con el `access_token` del login, con reintento tras 401 usando el token 2FA de confianza | ✅ Hecho (2026-12-14): 123 tests + E2E (rechazo sin consultar y login con grupo `2ºDAW`); seed renombrado a ese formato (`alumnas123`, `javierp123`) |
| 11e (trozo 13) | Tu nombre en la cabecera (saludo, avatar, perfil, check-in) y en la solicitud guardada, y el nombre del centro en la lista de PTIS (cabecera desde la sesión o los datos, y en cada tarjeta) | ✅ Hecho (2026-12-14): 132 tests + E2E (saludo «Hola, Ana López García», centro `IES Rafael Alberti`, solicitud con nombre real); el proxy extrae el nombre de `generales/home` si viene, con fallback al usuario |
| 11f (trozo 14) | Corrección: la reserva de centro cuando no hay datos es «Centro desconocido», y el proxy busca el nombre también en `generales/info-session` (`fullname`) cuando `home` no lo trae, con log de campos sin valores | ✅ Hecho (2026-12-14): 133 tests + E2E por proxy falso |
| 11g (trozo 14) | Corrección: en cuentas de alumno `sons` viene vacío y el nombre está en el nodo de sesión de `home` (`fullname`/`simpleName`); el proxy lo lee de ahí cuando no hay hijos, sin pisar el nombre del hijo en cuentas de familia | ✅ Hecho (2026-12-14): 134 tests + E2E con upstream en forma de alumno; confirmado con la respuesta real de Séneca del estudio |
| 16 | Panel de registro de PTIS (`#/admin`) con dos roles: admin global (todos los centros + soporte en `#/mensajes`, solo para él) y admin de centro (solo los PTIS de su centro, centro fijo al crear/editar); saludo de cabecera solo con el nombre de pila | ✅ Hecho (2026-12-14): 143 tests + E2E (crear/borrar con centro fijo, guardas por rol, soporte solo global); cuentas demo `admines123` y `admince123` |
| 17 | Delegación desde el panel: el admin global designa admins de centro (crea su cuenta `admin-centro`) y cualquier admin puede crear la cuenta de acceso al registrar un PTIS (usuario enlazado por `ptisId`, con validación de formato y duplicados antes de crear nada) | ✅ Hecho (2026-12-14): 151 tests + E2E completo (designar admin → crear PTIS con cuenta → login PTIS en `#/inicio-ptis`) |
| 18 | Correcciones: la cuenta PTIS es obligatoria al registrar un PTIS (sin usuario no se crea ni la ficha) y el enlace a mensajes de soporte solo se muestra al admin global; contraseñas fuertes generadas para ambos admins (no guardadas en el repo: el login simulado no las contrasta) | ✅ Hecho (2026-12-14): 152 tests + E2E (error sin cuenta, enlace oculto para alumna y visible para el global) |

## Fase 6 ✅ cerrada — Cierre del MVP

| Trozo | Contenido | Estado |
|---|---|---|
| 19 (antes 12) | README del hito reescrito a la realidad, barrido de referencias muertas (`login.html`/MPA en `sesion.js`), foco-visible revisado y verificación completa (tests, lint, build, E2E de humo alumno/PTIS/admin) | ✅ Hecho (2026-12-14): 152 tests + E2E de humo sin errores de consola |

Actualiza este fichero al cerrar o desviar cada trozo. Al empezar una línea de
trabajo fuera de la fase en curso, crea su fase nueva aquí antes de planificarla.
