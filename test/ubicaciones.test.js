import { describe, expect, it } from 'vitest';
import { resolverUbicacion } from '../js/ubicaciones.js';

describe('resolverUbicacion', () => {
  it('«Mi aula» se resuelve al aula del grupo del usuario', () => {
    expect(resolverUbicacion('Mi aula', { grupo: '2ºDAW' })).toBe(
      'Aula 2ºDAW',
    );
  });

  it('«Mi aula» sin grupo no resuelve a ninguna ubicación', () => {
    expect(resolverUbicacion('Mi aula', {})).toBe('');
  });

  it('una genérica pasa tal cual', () => {
    expect(resolverUbicacion('Biblioteca', { grupo: '2ºDAW' })).toBe(
      'Biblioteca',
    );
  });

  it('sin elección usa la ubicación usual guardada', () => {
    expect(
      resolverUbicacion('', { grupo: '2ºDAW', ubicacionUsual: 'Gimnasio' }),
    ).toBe('Gimnasio');
  });

  it('sin elección ni usual no resuelve ninguna ubicación', () => {
    expect(resolverUbicacion('', { grupo: '2ºDAW' })).toBe('');
  });
});
