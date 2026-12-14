// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { crearRouter, resolverRuta } from '../js/router.js';

describe('resolverRuta', () => {
  it.each([
    ['', 'inicio', {}],
    ['#/', 'inicio', {}],
    ['#/login', 'login', {}],
    ['#/ptis', 'lista-ptis', {}],
    ['#/ptis/', 'lista-ptis', {}],
    ['#/ptis/6', 'detalle-ptis', { id: '6' }],
    ['#/inicio-ptis', 'inicio-ptis', {}],
    ['#/solicitudes', 'solicitudes', {}],
    ['#/solicitudes/5', 'detalle-solicitud', { id: '5' }],
    ['#/contacto', 'contacto', {}],
    ['#/mensajes', 'mensajes', {}],
    ['#/perfil', 'perfil', {}],
    ['#/solicitar', 'solicitar', {}],
    ['#/urgente', 'urgente', {}],
    ['#/checkin', 'checkin', {}],
    ['#/horario', 'horario', {}],
    ['#/rutinas', 'rutinas', {}],
    ['#/admin', 'admin', {}],
  ])('resuelve %s como %s', (hash, nombre, params) => {
    expect(resolverRuta(hash)).toEqual({ nombre, params });
  });

  it.each(['#/ruta-que-no-existe', '#/ptis/6/extra', '#/ayuda'])(
    'no resuelve %s',
    (hash) => {
      expect(resolverRuta(hash)).toBeNull();
    },
  );
});

describe('crearRouter', () => {
  let contenedor;
  let router;

  beforeEach(() => {
    document.body.innerHTML = '';
    contenedor = document.createElement('div');
    document.body.append(contenedor);
  });

  afterEach(() => {
    router?.detener();
    router = undefined;
    document.body.innerHTML = '';
    window.location.hash = '';
  });

  it('monta la vista de la ruta actual al arrancar', async () => {
    window.location.hash = '#/login';
    const elemento = document.createElement('p');
    elemento.textContent = 'Formulario de login';

    router = crearRouter({
      contenedor,
      renderizar: () => ({ elemento }),
    });
    await router.montar();

    expect(contenedor.textContent).toContain('Formulario de login');
  });

  it('desmonta la vista anterior al cambiar de ruta', async () => {
    window.location.hash = '#/login';
    const desmontar = vi.fn();
    let primera = true;

    router = crearRouter({
      contenedor,
      renderizar: () => {
        if (primera) {
          primera = false;
          const elemento = document.createElement('p');
          elemento.textContent = 'Primera vista';
          return { elemento, desmontar };
        }
        const elemento = document.createElement('p');
        elemento.textContent = 'Segunda vista';
        return { elemento };
      },
    });
    await router.montar();

    window.location.hash = '#/ptis';
    window.dispatchEvent(new Event('hashchange'));
    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain('Segunda vista');
    });

    expect(desmontar).toHaveBeenCalledTimes(1);
    expect(contenedor.textContent).not.toContain('Primera vista');
  });

  it('si la vista pide redirección cambia el hash y monta el destino', async () => {
    window.location.hash = '#/ptis';

    router = crearRouter({
      contenedor,
      renderizar: (ruta) => {
        if (ruta?.nombre !== 'login') {
          return { redireccion: '#/login' };
        }
        const elemento = document.createElement('p');
        elemento.textContent = 'Formulario de login';
        return { elemento };
      },
    });
    await router.montar();
    window.dispatchEvent(new Event('hashchange'));

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain('Formulario de login');
    });
    expect(window.location.hash).toBe('#/login');
  });
});
