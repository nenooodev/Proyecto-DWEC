import { describe, expect, it } from 'vitest';
import { esMomentoDeRecordar } from '../js/recordatorio.js';

const FICHA = {
  disponibilidad: false,
  recordatorioActivo: true,
  horarioHabitual: {
    dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'],
    desde: '08:00',
    hasta: '14:30',
  },
};

describe('esMomentoDeRecordar', () => {
  it('martes laborable en tramo y sin check-in: toca recordar', () => {
    // Martes 17 de noviembre de 2026, 09:00
    expect(
      esMomentoDeRecordar(new Date(2026, 10, 17, 9, 0), FICHA),
    ).toBe(true);
  });

  it('antes del tramo no toca', () => {
    expect(
      esMomentoDeRecordar(new Date(2026, 10, 17, 7, 59), FICHA),
    ).toBe(false);
  });

  it('justo a la hora de fin todavía toca, un minuto después no', () => {
    expect(
      esMomentoDeRecordar(new Date(2026, 10, 17, 14, 30), FICHA),
    ).toBe(true);
    expect(
      esMomentoDeRecordar(new Date(2026, 10, 17, 14, 31), FICHA),
    ).toBe(false);
  });

  it('con check-in ya hecho no toca', () => {
    expect(
      esMomentoDeRecordar(new Date(2026, 10, 17, 9, 0), {
        ...FICHA,
        disponibilidad: true,
      }),
    ).toBe(false);
  });

  it('en domingo no laborable no toca', () => {
    expect(
      esMomentoDeRecordar(new Date(2026, 10, 15, 9, 0), FICHA),
    ).toBe(false);
  });

  it('con el recordatorio apagado no toca', () => {
    expect(
      esMomentoDeRecordar(new Date(2026, 10, 17, 9, 0), {
        ...FICHA,
        recordatorioActivo: false,
      }),
    ).toBe(false);
  });

  it('sin horario habitual no toca', () => {
    expect(
      esMomentoDeRecordar(new Date(2026, 10, 17, 9, 0), {
        disponibilidad: false,
        recordatorioActivo: true,
      }),
    ).toBe(false);
  });
});
