// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

describe('botón ojo de la contraseña', () => {
  it('alterna visibilidad y aria-pressed', async () => {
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

    const boton = document.querySelector('.campo__boton-ojo');
    const { contrasena } = formulario.elements;

    boton.click();
    expect(contrasena.type).toBe('text');
    expect(boton.getAttribute('aria-pressed')).toBe('true');

    boton.click();
    expect(contrasena.type).toBe('password');
    expect(boton.getAttribute('aria-pressed')).toBe('false');
  });
});
