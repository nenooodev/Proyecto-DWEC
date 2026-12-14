import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  comprobarYEmitirRutinas,
  esMomentoDeEmitir,
} from '../js/emision-rutinas.js';

const RUTINA = {
  id: 5,
  ptisId: 3,
  titulo: 'Subir a ATECA',
  descripcion: 'Acompañar a Juan Pérez Lara en el ascensor',
  alumno: 'Juan Pérez Lara',
  dias: ['Miércoles'],
  hora: '11:30',
  visible: true,
  activa: true,
  ultimaEmision: null,
};

const USUARIO = { id: 2, ptisId: 3, usuario: 'javier', rol: 'PTIS', grupo: '2ºDAW' };

// Miércoles 18 de noviembre de 2026, 11:30
const AHORA = new Date(2026, 10, 18, 11, 30);

describe('esMomentoDeEmitir', () => {
  it('toca el día y la hora exactos si está activa y no emitida hoy', () => {
    expect(esMomentoDeEmitir(AHORA, RUTINA)).toBe(true);
  });

  it('otro minuto no toca', () => {
    expect(
      esMomentoDeEmitir(new Date(2026, 10, 18, 11, 31), RUTINA),
    ).toBe(false);
  });

  it('otro día de la semana no toca', () => {
    expect(
      esMomentoDeEmitir(new Date(2026, 10, 17, 11, 30), RUTINA),
    ).toBe(false);
  });

  it('inactiva no toca', () => {
    expect(esMomentoDeEmitir(AHORA, { ...RUTINA, activa: false })).toBe(
      false,
    );
  });

  it('ya emitida hoy no vuelve a tocar', () => {
    expect(
      esMomentoDeEmitir(AHORA, {
        ...RUTINA,
        ultimaEmision: '2026-11-18T10:30:00.000Z',
      }),
    ).toBe(false);
  });
});

describe('comprobarYEmitirRutinas', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('emite la solicitud de la rutina debida y marca ultimaEmision', async () => {
    const llamadas = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        llamadas.push({ url: String(url), opciones });
        if (opciones?.method) {
          return { ok: true, json: async () => ({}) };
        }
        return { ok: true, json: async () => [{ ...RUTINA }] };
      }),
    );

    const emitidas = await comprobarYEmitirRutinas(AHORA, USUARIO);

    expect(emitidas).toBe(1);

    const post = llamadas.find(
      (llamada) => llamada.opciones?.method === 'POST',
    );
    expect(post.url).toBe('http://localhost:3000/solicitudes');
    const cuerpo = JSON.parse(post.opciones.body);
    expect(cuerpo.titulo).toBe('Subir a ATECA');
    expect(cuerpo.alumno.nombre).toBe('Juan Pérez Lara');
    expect(cuerpo.localizacion).toBe('Aula 2ºDAW');
    expect(cuerpo.urgente).toBe(false);
    expect(cuerpo.estado).toBe('pendiente');

    const parche = llamadas.find(
      (llamada) => llamada.opciones?.method === 'PATCH',
    );
    expect(parche.url).toBe('http://localhost:3000/rutinas/5');
    expect(JSON.parse(parche.opciones.body).ultimaEmision).toBe(
      AHORA.toISOString(),
    );
  });

  it('sin rutinas debidas no emite nada', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => [{ ...RUTINA, activa: false }],
      })),
    );

    const emitidas = await comprobarYEmitirRutinas(AHORA, USUARIO);

    expect(emitidas).toBe(0);
  });
});
