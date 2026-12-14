# Spike: conexión con la API de iPasén/Séneca

Fecha: 2026-12-14. Referencia: repo `boraita/ipasen_mcp` (commit `b16298d`),
un servidor MCP no oficial en Python que habla con la misma API REST que la
app Android de iPasén (versión 12.10.1). Este documento es solo el resultado
de la investigación; no hay código de app en este trozo.

## Endpoints que usa el repo

Base: `https://seneca.juntadeandalucia.es/api/public/`

| Endpoint | Para qué |
|---|---|
| `POST security/oauth/token` | Login OAuth: form con `username`, `password`, `grant_type=password`, `scope=PASENDROID`, `client_id=ipasen`. Devuelve `access_token`. |
| `POST security/oauth/token` (2ª vez) | Si el primer intento devuelve un reto 2FA (`data.twoFactorAuthToken` + `sendTo`), se repite con `2FactorAuthToken` + `2FactorAuthCode` + `trustDevice=true`. Guardando el token 2FA de confianza, los siguientes logins no piden código. |
| Todas las GET autenticadas | Cabecera `Authorization: Bearer <token>`. El servidor **rota el token en la cabecera de respuesta `token-renew`**; hay que persistir el nuevo en cada respuesta. Un `401` limpia el token y re-loguea. |
| `GET generales/info-session` | Hijos vinculados a la cuenta (`sons[]` con sus `enrollment`). |
| `GET generales/home` | Por hijo: `denomination`, `center`, `phone_centro`, `web`, `course`, `unit`, `tutor`. De aquí salen **curso y grupo** (p. ej. `course: "3º"`, `unit: "3ºA"`). |
| `GET horarios/get-horario` (por `enrollment`) | Sesiones con día, sección, franja, asignatura y profesor. En lo que el repo consume **no aparece el aula**. |
| `centros/calendario-centro`, `centros/get-becas`, `centros/get-tablon-anuncios`, `centros/servicios-centro` | Datos del centro. El repo no usa ningún endpoint de aulas/espacios (`datos-centro` lo da por roto en servidor). |

Credenciales fuera del código: variables `IPASEN_USER` / `IPASEN_PASSWORD`
(o fichero `credentials.env` del repo) y estado de sesión en un fichero local
con permisos `0600`. La contraseña nunca se guarda junto al código.

## Qué sirve para Aula Asistencia

- **Grupo del alumno** (`course` + `unit`): es el dato que alimenta
  «Mi aula» sin mantener ninguna lista de espacios a mano.
- **Sesión real**: el usuario iPasén es una cuenta de familia/alumnado (el repo
  está pensado para consultar hijos). Falta por verificar si una cuenta de
  personal/PTIS puede entrar con este `scope=PASENDROID`; si no, el PTIS
  seguiría con login local/simulado y solo el alumnado usaría iPasén real.
- Sin endpoint de aulas: la precisión de espacios seguirá saliendo del seed
  o de texto libre, como hasta ahora.

## Diseño propuesto para el 11b (proxy)

Un proceso Node aparte (`server/ipasen-proxy.mjs`, solo `fetch` global, sin
dependencias nuevas) que sea el único que habla con Séneca:

- `POST /api/ipasen/login` {usuario, password} → si pide 2FA, responde
  `{twoFactorRequired: true, sentTo}` y guarda el reto solo en servidor;
  si entra, crea sesión y pone cookie `HttpOnly` con el token.
- `POST /api/ipasen/login/2fa` {code} → completa el reto iniciado.
- `GET /api/ipasen/grupo` → `generales/home` y devuelve `{curso, unidad, centro}`;
  persiste cada `token-renew` recibido.
- `POST /api/ipasen/logout` → borra la sesión del servidor y la cookie.

El navegador jamás ve el token ni la contraseña tras el login. El modo
simulado actual quedaría como defecto y el real solo se activaría con el
proxy configurado.

## Bloqueos y riesgos

- **Hace falta una cuenta iPasén real de prueba** (alumnado y, si existe
  acceso, PTIS) y su móvil para el primer código 2FA. Sin eso no hay E2E real.
- API no oficial: `client_id`/User-Agent imitan a la app Android y pueden
  romperse con una actualización de Séneca.
- La cookie `Secure` solo funciona en HTTPS (en `localhost` se omite en dev).
- El almacén de sesiones del proxy en memoria se pierde al reiniciar; el
  token 2FA de confianza puede persistirse en fichero `0600` como hace el repo.

## Conclusión

Viable vía proxy en servidor, y el dato útil inmediato es el grupo del
alumno. El 11b no debería empezar hasta disponer de credenciales de prueba
y confirmar si las cuentas de PTIS pueden entrar por este flujo.
