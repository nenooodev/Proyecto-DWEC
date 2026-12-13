# AGENTS.md — Aula Asistencia (Proyecto-DWEC)

## Método

Carga y aplica siempre la skill `metodo-dawfs` de `.opencode/skills/metodo-dawfs/SKILL.md`
antes de diseñar, implementar, dividir trabajo en issues o depurar en este proyecto.
Si no puedes cargarla, avisa al estudio y espera a que esté disponible antes de
continuar con esa tarea.

Habla en español, trabaja por trozos con **[PLAN]** aprobado y no edites nada sin él.
Registra en `DECISIONES.md` cada decisión con consecuencias al cerrar su trozo
(entrada breve: fecha, trozo, decisión de la persona y ayuda de la IA), sin esperar
a que nadie te lo recuerde.

## Estado del proyecto

`ESTADO.md` en la raíz refleja en qué fase está el proyecto respecto al MVP:
léelo al empezar cada sesión y actualízalo al cerrar o desviar un trozo.
El trabajo se organiza en fases: al empezar una línea de trabajo fuera de la
fase en curso, crea su fase nueva en `ESTADO.md` (objetivo y trozos previstos)
y cambia la «Fase actual» antes de planificar el primer trozo de la fase.

## Comandos (pnpm + Parcel)

- `pnpm install` — dependencias (fijadas en `packageManager`, lockfile único `pnpm-lock.yaml`)
- `pnpm run api` — `json-server --watch db.json` en `http://localhost:3000`
- `pnpm start` — Parcel (entrada `index.html`) en `http://localhost:1234`
- `pnpm test` — Vitest · `pnpm exec vitest run <fichero>` — un test suelto
- `pnpm run lint` — ESLint · `pnpm build` — build de producción a `dist/`

## TDD obligatorio

Cada feature sigue el ciclo de la skill `test-driven-development`
(rojo → verde → refactorizar), con test previo que falla:

- **Unitarios y lógica:** Vitest, apoyándote en la skill `vitest-skill`.
  Los tests viven en la carpeta raíz `test/`, nunca junto al código en `js/`.
- **E2E en navegador:** skill `webapp-testing`, con Parcel y json-server levantados.
- El caso de error de la issue se prueba siempre. Al cerrar un trozo:
  test afectado + suite + `pnpm run lint` + E2E afectado.

## Ramas y commits

- Ramas por hito (`hito<N>`, p. ej. `hito4`), trabajo por trozos verificados
  antes de commitear.
- Conventional Commits en español: `tipo(ámbito): descripción`
  (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`), un commit por
  trozo o unidad lógica, con la suite en verde.

## Seguridad

Para sesión, autenticación, datos de usuario o salida a HTML, carga antes la
skill `security-best-practices`. Reglas del proyecto: la contraseña nunca se
guarda en navegador ni en `db.json`; nada de `innerHTML` con datos sin escapar;
la sesión en `sessionStorage` es simulada y no es seguridad real.

## Arquitectura y decisiones del MVP

- SPA vanilla (ESM, sin framework) con entrada única `index.html`, router
  con rutas `#/...` y vistas en `js/views/`; CSS único en `css/estilos.css`.
- `js/almacen.js` es la única capa de API contra json-server; `fetch` no
  rechaza ante un HTTP 404/500, así que se comprueba `res.ok` ahí.
- Login simulado iPasen (usuario + contraseña, rol desde la colección
  `usuarios` de `db.json`, de solo lectura). Sin login de invitado, sin
  modal de acceso restringido y sin gestión ni registro de usuarios.
- Clic en un PTIS abre su detalle dinámico `#/ptis/:id` (`GET /ptis/:id`),
  no una modal de horario.
- CSS: variables en `:root`, metodología BEM y medidas en `rem`
  (salvo hairlines de `1px`); el rojo se reserva a las urgencias
  (referencia Figma: canvas `8:2`, frames 390×844).
- `modern-web-guidance`: telemetría desactivada en `.mwgrc`; no reactivarla.
