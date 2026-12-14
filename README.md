# Aula Asistencia

SPA vanilla (ESM, sin framework) para gestionar la asistencia del alumnado que necesita acompañamiento de un PTIS en el centro: el alumnado consulta a los PTIS y les solicita ayuda, los PTIS hacen check-in, reciben solicitudes en vivo (incluida una alarma reforzada para las urgentes), configuran horario y rutinas, y la administración registra PTIS y cuentas desde un panel.

## Puesta en marcha

Requisitos: Node.js y pnpm (`packageManager` fija la versión en `package.json`).

```bash
pnpm install
pnpm run api          # json-server en http://localhost:3000 (db.json)
pnpm start            # Parcel en http://localhost:1234
pnpm test             # Vitest (suite en test/)
pnpm run lint         # ESLint
pnpm build            # build de producción a dist/
```

Sin el proxy de iPasén (abajo), la app funciona igual con las cuentas demo locales.

## Cuentas demo

El login busca primero el usuario en el seed local (`usuarios` de `db.json`, solo lectura) y después en iPasén vía proxy. En el seed la contraseña **no se contrasta** (solo se exige que no esté vacía) y nunca se guarda: cualquier contraseña sirve para estas cuentas.

| Usuario       | Rol           | Qué puede hacer                                  |
| ------------- | ------------- | ------------------------------------------------ |
| `alumnas123`  | Alumno        | Inicio, consultar PTIS, solicitar, urgente, perfil y soporte |
| `javierp123`  | PTIS          | Check-in, bandeja de solicitudes, horario, rutinas, perfil |
| `admince123`  | Admin de centro (`IES Rafael Alberti`) | Panel `#/admin` limitado a su centro |
| `admines123`  | Admin global  | Panel de todos los centros, designar admins de centro y soporte (`#/mensajes`) |

## Arquitectura

- Entrada única `index.html` (shell con las navs de alumno/PTIS/check-in y el panel urgente). Router por hash en `js/router.js` y vistas en `js/views/`, montadas por `js/app.js`, que también aplica las guardas por rol.
- `js/almacen.js` es la única capa de API contra json-server (GET/POST/PATCH/DELETE, comprobando `res.ok`, porque `fetch` no rechaza ante un HTTP 404/500).
- Sesión simulada en `sessionStorage` (o `localStorage` con «Recordarme»); la contraseña nunca se almacena.
- Colecciones de `db.json`: `ptis`, `solicitudes`, `usuarios`, `mensajes`, `rutinas`. Cada clave genera su ruta en json-server (`/ptis`, `/ptis/1`, …).
- CSS único en `css/estilos.css`: variables en `:root`, metodología BEM y medidas en `rem` (referencia Figma: frames 390×844, canvas `8:2`; el rojo se reserva a urgencias y errores).
- Tests en la carpeta raíz `test/` con Vitest; E2E en navegador con Parcel y json-server levantados.

## Mapa de rutas

| Ruta               | Vista                          | Quién              |
| ------------------ | ------------------------------ | ------------------ |
| `#/login`          | Login iPasen                   | Sin sesión         |
| `#/`               | Inicio (saludo con el nombre)  | Alumno y admins    |
| `#/ptis`           | Lista de PTIS del centro       | Alumno y admins    |
| `#/ptis/:id`       | Detalle y horario del PTIS     | Alumno y admins    |
| `#/solicitar`      | Solicitar asistencia           | Alumno y admins    |
| `#/urgente`        | Solicitud urgente (5 s)        | Alumno y admins    |
| `#/inicio-ptis`    | Inicio PTIS + contador         | PTIS               |
| `#/checkin`        | Pantalla previa sin check-in   | PTIS               |
| `#/solicitudes`    | Bandeja en vivo (polling 10 s) | PTIS               |
| `#/solicitudes/:id`| Detalle y resolución           | PTIS               |
| `#/horario`        | Horario editable               | PTIS               |
| `#/rutinas`        | Rutinas CRUD + emisión         | PTIS               |
| `#/contacto`       | Soporte (formulario)           | Cualquier sesión   |
| `#/mensajes`       | Mensajes de soporte recibidos  | Solo admin global  |
| `#/admin`          | Registro de PTIS y admins      | Admin global y admin de centro |
| `#/perfil`         | Perfil, ubicación/horario y cerrar sesión | Todos   |

## Flujos clave

- **Solicitudes:** el alumnado elige caso y ubicación («Mi aula» se resuelve al guardar desde su grupo, o una ubicación genérica; sin colección de aulas que mantener). La variante urgente abre una modal con cuenta atrás de 5 s, pitido y vibración por segundo, y autoenvío al llegar a 0.
- **PTIS:** sin check-in diario no ve inicio ni solicitudes: queda en `#/checkin` con nav reducida. La bandeja se refresca sola, las urgentes muestran un panel rojo persistente (con pitido solo al llegar una nueva) hasta resolverse, y el recordatorio de check-in avisa en pantalla (y con `Notification API` si se concede permiso) dentro de su horario habitual.
- **Rutinas:** el PTIS las crea (visibles u ocultas); las visibles se ven en el detalle público del PTIS, y las programadas se emiten como solicitud cuando la app está abierta en una sesión PTIS.
- **Administración:** el panel registra PTIS con su centro (el admin de centro lo tiene fijo) y **su cuenta de acceso obligatoria** enlazada por `ptisId`; el admin global además designa admins de centro y lleva el soporte.

## Integración iPasén (proxy)

Séneca no se puede llamar desde el navegador con el token expuesto, así que toda la integración real pasa por un proxy Node (`server/ipasen-proxy.mjs`, puerto 4000):

```bash
cp .env.example .env   # IPASEN_USER / IPASEN_PASSWORD de una cuenta de prueba (gitignoreado)
pnpm run api:ipasen
```

Flujo: el login prueba primero el seed local y, si el usuario no está, pide al proxy el login OAuth de Séneca (`security/oauth/token`); si exige 2FA, la app pide el código y se reenvía al proxy. El token vive solo en servidor (sesiones en memoria, cookie `HttpOnly`) y el proxy expone grupo/curso, centro y nombre (`GET /api/ipasen/grupo` desde `generales/home`, con reintento tras 401 y caída a `generales/info-session` o al nodo de sesión según el tipo de cuenta). Detalle del spike en [`docs/ipasen-spike.md`](docs/ipasen-spike.md). El flujo completo (login, 2FA, grupo, centro y nombre en la cabecera y en la lista de PTIS) está verificado con credenciales reales en `.env`.

## Limitaciones conocidas

- **Sin backend real:** los datos de la app (PTIS, solicitudes, rutinas, mensajes) viven en `db.json` servido por json-server en local; al desplegar habría que sustituirlo por una API/BD por centro (la frontera es `js/almacen.js`).
- **Sesión simulada:** el login contra el seed no verifica la contraseña y `sessionStorage` no es seguridad real; las guardas por rol son de navegación en cliente.
- **Cuentas PTIS/admin reales:** vía proxy el rol siempre es alumno (Séneca no expone un directorio de PTIS ni las cuentas de personal se distinguen en `home`); los roles PTIS y admin se mantienen como cuentas locales enlazadas a su ficha.
- **Solo con la app abierta:** la emisión de rutinas, el recordatorio de check-in y los avisos en vivo requieren la app abierta en una sesión con el rol correcto; no hay push real.
- **Emisión/recordatorio sin servidor:** son limitaciones del MVP, documentadas en `ESTADO.md` y `DECISIONES.md`.
