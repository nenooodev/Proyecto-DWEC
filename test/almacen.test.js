import { afterEach, describe, expect, it, vi } from 'vitest';
import { actualizar, borrar, obtenerTodos, obtenerUno } from '../js/almacen.js';

describe('obtenerUno', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('lee un recurso por su id', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ id: 1, nombre: 'Alex Gómez Berna' }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    const ptis = await obtenerUno('ptis', 1);

    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/ptis/1');
    expect(ptis.nombre).toBe('Alex Gómez Berna');
  });

  it('lanza un error con el status cuando la API responde 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 404 })),
    );

    await expect(obtenerUno('ptis', 999)).rejects.toThrow('404');
  });
});

describe('obtenerTodos con match de usuario', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('encuentra al usuario por su usuario aunque el registro tenga nombre', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => [
          {
            id: 1,
            usuario: 'alumnas123',
            nombre: 'Ana López García',
            rol: 'alumno',
          },
        ],
      })),
    );

    const parametros = new URLSearchParams();
    parametros.set('match', 'alumnas123');
    const encontrados = await obtenerTodos('usuarios', parametros);

    expect(encontrados).toHaveLength(1);
    expect(encontrados[0].usuario).toBe('alumnas123');
  });
});

describe('borrar y actualizar', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('borrar llama a la URL con el id y método DELETE', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ id: 3 }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    const respuesta = await borrar('mensajes', 3);

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/mensajes/3',
      { method: 'DELETE' },
    );
    expect(respuesta.id).toBe(3);
  });

  it('actualizar devuelve el JSON de la respuesta, no el dato enviado', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ id: 1, nombre: 'Sara Torres Navarro' }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    const respuesta = await actualizar('ptis', 1, {
      nombre: 'Sara Torres Navarro',
    });

    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/ptis/1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Sara Torres Navarro' }),
    });
    expect(respuesta).toEqual({ id: 1, nombre: 'Sara Torres Navarro' });
  });
});
