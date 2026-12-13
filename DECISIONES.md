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
