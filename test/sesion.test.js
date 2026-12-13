// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const montarCabecera = () => {
  document.body.innerHTML = '';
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

  it('con sesión no crea ningún botón de cerrar sesión por su cuenta', async () => {
    sessionStorage.setItem(
      'usuario',
      JSON.stringify({ usuario: 'javier', rol: 'PTIS' }),
    );

    await import('../js/sesion.js');

    expect(document.querySelector('[data-accion-sesion="cerrar"]')).toBeNull();
  });

  it('con JSON inválido en sessionStorage no lanza ni abre la modal', async () => {
    sessionStorage.setItem('usuario', '{roto');

    await import('../js/sesion.js');

    expect(document.querySelector('.modal-sesion')).toBeNull();
  });

  it('Cerrar sesión borra la sesión guardada en ambos almacenamientos', async () => {
    sessionStorage.setItem(
      'usuario',
      JSON.stringify({ usuario: 'anaa', rol: 'alumno' }),
    );
    localStorage.setItem(
      'usuario',
      JSON.stringify({ usuario: 'anaa', rol: 'alumno' }),
    );
    document.body.insertAdjacentHTML(
      'beforeend',
      '<button type="button" data-accion-sesion="cerrar">Cerrar sesión</button>',
    );
    await import('../js/sesion.js');

    document.querySelector('[data-accion-sesion="cerrar"]').click();

    expect(sessionStorage.getItem('usuario')).toBeNull();
    expect(localStorage.getItem('usuario')).toBeNull();
  });
});
