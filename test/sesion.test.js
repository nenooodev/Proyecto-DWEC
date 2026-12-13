// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const montarCabecera = () => {
  document.body.innerHTML = `
    <header class="cabecera-perfil">
      <span class="cabecera-perfil__avatar" aria-hidden="true">IN</span>
      <div class="cabecera-perfil__info">
        <p class="cabecera-perfil__nombre">Hola</p>
        <p class="cabecera-perfil__rol">Sin rol</p>
      </div>
    </header>`;
};

describe('sesión', () => {
  beforeEach(() => {
    vi.resetModules();
    sessionStorage.clear();
    localStorage.clear();
    montarCabecera();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    sessionStorage.clear();
    localStorage.clear();
  });

  it('sin usuario no aparece la cabecera de invitado ni la modal de acceso', async () => {
    await import('../js/sesion.js');

    expect(document.querySelector('.modal-sesion')).toBeNull();
    expect(document.body.textContent).not.toContain('Invitado');
  });

  it('en la shell SPA sin sesión redirige al hash de login', async () => {
    document.body.insertAdjacentHTML('beforeend', '<div id="vista"></div>');

    await import('../js/sesion.js');

    expect(window.location.hash).toBe('#/login');
  });

  it('con sesión de PTIS pinta nombre, rol y botón Salir', async () => {
    sessionStorage.setItem(
      'usuario',
      JSON.stringify({ usuario: 'javier', rol: 'PTIS' }),
    );

    await import('../js/sesion.js');

    expect(
      document.querySelector('.cabecera-perfil__nombre').textContent,
    ).toBe('Hola, javier');
    expect(document.querySelector('.cabecera-perfil__rol').textContent).toBe(
      'PTIS',
    );
    expect(
      document.querySelector('[data-accion-sesion="cerrar"]').textContent,
    ).toBe('Salir');
  });

  it('con JSON inválido en sessionStorage no lanza ni abre la modal', async () => {
    sessionStorage.setItem('usuario', '{roto');

    await import('../js/sesion.js');

    expect(document.querySelector('.modal-sesion')).toBeNull();
  });

  it('con la sesión solo en localStorage también pinta la cabecera', async () => {
    localStorage.setItem(
      'usuario',
      JSON.stringify({ usuario: 'marta', rol: 'alumno' }),
    );

    await import('../js/sesion.js');

    expect(
      document.querySelector('.cabecera-perfil__nombre').textContent,
    ).toBe('Hola, marta');
  });

  it('Salir borra la sesión guardada en ambos almacenamientos', async () => {
    sessionStorage.setItem(
      'usuario',
      JSON.stringify({ usuario: 'anaa', rol: 'alumno' }),
    );
    localStorage.setItem(
      'usuario',
      JSON.stringify({ usuario: 'anaa', rol: 'alumno' }),
    );
    await import('../js/sesion.js');

    document.querySelector('[data-accion-sesion="cerrar"]').click();

    expect(sessionStorage.getItem('usuario')).toBeNull();
    expect(localStorage.getItem('usuario')).toBeNull();
  });
});
