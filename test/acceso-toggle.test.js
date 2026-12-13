// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

describe('toggle de contraseña', () => {
  it('configurar dos veces no duplica el listener del ojo', async () => {
    document.body.innerHTML = `
      <form id="formulario-acceso" novalidate>
        <p class="aviso-error" id="acceso-error" role="alert" hidden></p>
        <div class="campo">
          <label for="usuario">Usuario iPasen</label>
          <input id="usuario" name="usuario" type="text" required />
          <p class="campo__error" id="error-usuario" hidden></p>
        </div>
        <div class="campo">
          <label for="contrasena">Contraseña</label>
          <div class="campo__caja">
            <input id="contrasena" name="contrasena" type="password" />
            <button
              class="campo__boton-ojo"
              type="button"
              aria-label="Mostrar u ocultar contraseña"
              aria-pressed="false"
            ></button>
          </div>
          <p class="campo__error" id="error-contrasena" hidden></p>
        </div>
      </form>`;

    const formulario = document.querySelector('#formulario-acceso');
    const { configurarAcceso } = await import('../js/acceso.js');
    configurarAcceso(formulario);
    configurarAcceso(formulario);

    document.querySelector('.campo__boton-ojo').click();

    expect(formulario.elements.contrasena.type).toBe('text');
  });
});
