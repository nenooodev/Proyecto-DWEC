import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const db = JSON.parse(readFileSync(new URL('../db.json', import.meta.url), 'utf8'));

describe('modelo de datos del seed', () => {
  it('expone las colecciones de la API', () => {
    for (const coleccion of [
      'ptis',
      'solicitudes',
      'usuarios',
      'mensajes',
      'aulas',
    ]) {
      expect(Array.isArray(db[coleccion]), coleccion).toBe(true);
      expect(db[coleccion].length).toBeGreaterThan(0);
    }
  });

  it('cada solicitud trae urgente, estado, fecha ISO y alumnoId', () => {
    for (const solicitud of db.solicitudes) {
      expect(typeof solicitud.urgente, `urgente #${solicitud.id}`).toBe(
        'boolean',
      );
      expect(['pendiente', 'resuelta'], `estado #${solicitud.id}`).toContain(
        solicitud.estado,
      );
      expect(
        Number.isNaN(Date.parse(solicitud.fecha)),
        `fecha #${solicitud.id}`,
      ).toBe(false);
      expect(solicitud.fecha).toContain(solicitud.hora);
      expect(
        solicitud.alumnoId === null || typeof solicitud.alumnoId === 'number',
        `alumnoId #${solicitud.id}`,
      ).toBe(true);
    }
  });

  it('el seed marca al menos una solicitud urgente y ninguna resuelta', () => {
    expect(db.solicitudes.some((solicitud) => solicitud.urgente)).toBe(true);
    expect(
      db.solicitudes.every((solicitud) => solicitud.estado === 'pendiente'),
    ).toBe(true);
  });
});
