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
      'rutinas',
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
      expect(solicitud.hora).toMatch(/^\d{1,2}:\d{2}$/);
      expect(
        solicitud.alumnoId === null || typeof solicitud.alumnoId === 'number',
        `alumnoId #${solicitud.id}`,
      ).toBe(true);
    }
  });

  it('cada usuario PTIS enlaza a su ficha PTIS con ptisId', () => {
    const conPtisId = db.usuarios.filter((usuario) => usuario.rol === 'PTIS');
    expect(conPtisId.length).toBeGreaterThan(0);

    for (const usuario of conPtisId) {
      expect(
        db.ptis.some((ptis) => ptis.id === usuario.ptisId),
        `ptisId de ${usuario.usuario}`,
      ).toBe(true);
    }
  });

  it('cada rutina trae los campos del CRUD y enlaza a un PTIS real', () => {
    for (const rutina of db.rutinas) {
      expect(rutina.titulo, `titulo #${rutina.id}`).toBeTruthy();
      expect(rutina.alumno, `alumno #${rutina.id}`).toBeTruthy();
      expect(Array.isArray(rutina.dias), `dias #${rutina.id}`).toBe(true);
      expect(rutina.dias.length).toBeGreaterThan(0);
      expect(rutina.hora, `hora #${rutina.id}`).toMatch(/^\d{1,2}:\d{2}$/);
      expect(typeof rutina.visible, `visible #${rutina.id}`).toBe('boolean');
      expect(typeof rutina.activa, `activa #${rutina.id}`).toBe('boolean');
      expect(
        db.ptis.some((ptis) => ptis.id === rutina.ptisId),
        `ptisId #${rutina.id}`,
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
