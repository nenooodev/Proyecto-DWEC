// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { crearVistaDetalle } from '../js/detalle-ptis.js';

const PTIS = {
  id: 1,
  nombre: 'Alex Gómez Berna',
  foto: 'http://imagen.png',
  disponibilidad: true,
  horario: {
    Lunes: { '8:00': 'Aula 1ºA', '14:30': 'Aula 1ºA' },
    Martes: { '8:00': 'Aula 2ºB', '10:00': 'Aula PT', '11:30': 'ATECA' },
    Viernes: { '9:00': 'Biblioteca' },
  },
};

// Martes 17 de noviembre de 2026, 10:15
const AHORA = new Date(2026, 10, 17, 10, 15);

describe('detalle de PTIS', () => {
  it('pinta identidad, disponibilidad y jornada derivada del horario', () => {
    const vista = crearVistaDetalle(PTIS, AHORA);

    expect(vista.querySelector('#nombre-ptis').textContent).toBe(
      'Alex Gómez Berna',
    );
    expect(vista.querySelector('.detalle-ptis__avatar').textContent).toBe(
      'AG',
    );
    expect(vista.querySelector('.estado--dentro')).not.toBeNull();
    expect(vista.querySelector('.detalle-ptis__jornada').textContent).toBe(
      'L–V · 8:00 – 14:30',
    );
    expect(vista.querySelector('.tramo__duracion').textContent).toBe(
      '120 min',
    );
  });

  it('lista los tramos de hoy y marca el día y el tramo actuales', () => {
    const vista = crearVistaDetalle(PTIS, AHORA);

    expect(vista.querySelectorAll('.tramo').length).toBe(3);
    expect(vista.querySelector('.tramo__lugar').textContent).toContain(
      'Aula 2ºB',
    );
    expect(vista.querySelector('.semana__dia--activo')).not.toBeNull();
    expect(vista.querySelector('.horario__fecha time').getAttribute('datetime')).toBe(
      '2026-11-17',
    );
    expect(vista.querySelector('.horario__chip')).not.toBeNull();

    const actual = vista.querySelector('.tramo--actual');
    expect(actual.querySelector('.tramo__lugar').textContent).toContain(
      'Aula PT',
    );
    expect(actual.querySelector('.tramo__ahora').textContent).toBe('Ahora');
  });

  it('en fin de semana no hay día activo ni tramos: «Sin horario hoy»', () => {
    // Domingo 15 de noviembre de 2026
    const vista = crearVistaDetalle(PTIS, new Date(2026, 10, 15, 10, 0));

    expect(vista.querySelector('.semana__dia--activo')).toBeNull();
    expect(vista.querySelector('.horario__chip')).toBeNull();
    expect(vista.querySelector('.horario__fecha time').getAttribute('datetime')).toBe(
      '2026-11-15',
    );
    expect(vista.querySelectorAll('.tramo').length).toBe(0);
    expect(vista.querySelector('.horario__vacio').textContent).toBe(
      'Sin horario hoy.',
    );
  });

  it('un domingo laborable sí marca el día activo y lista sus tramos', () => {
    const ptis7Dias = {
      ...PTIS,
      horario: {
        ...PTIS.horario,
        Domingo: { '10:00': 'Aula 2ºDAW', '12:30': 'Aula PT' },
      },
    };

    const vista = crearVistaDetalle(ptis7Dias, new Date(2026, 10, 15, 11, 0));

    expect(vista.querySelector('.semana__dia--activo')).not.toBeNull();
    expect(vista.querySelector('.horario__chip')).not.toBeNull();
    expect(vista.querySelector('.horario__vacio')).toBeNull();
    expect(vista.querySelectorAll('.tramo').length).toBe(2);
    expect(vista.querySelector('.tramo--actual .tramo__lugar').textContent).toContain(
      'Aula 2ºDAW',
    );
  });

  it('con disponibilidad falsa marca el estado fuera del centro', () => {
    const vista = crearVistaDetalle(
      { ...PTIS, disponibilidad: false },
      AHORA,
    );

    expect(vista.querySelector('.estado--fuera').textContent).toContain(
      'Fuera del centro',
    );
  });

  it('una rutina visible a las 10:00 se marca con su insignia en ese tramo', () => {
    const vista = crearVistaDetalle(PTIS, AHORA, [
      {
        titulo: 'Subir a ATECA',
        alumno: 'Juan Pérez Lara',
        dias: ['Martes'],
        hora: '10:00',
        visible: true,
      },
    ]);

    const insignia = vista.querySelector('.tramo__rutina');
    expect(insignia.textContent).toBe('Rutina');
    expect(
      insignia.closest('.tramo').querySelector('.tramo__lugar').textContent,
    ).toContain('Aula PT');
    expect(vista.querySelector('.detalle-ptis__rutinas').textContent).toContain(
      'Subir a ATECA',
    );
    expect(vista.querySelector('.detalle-ptis__rutinas').textContent).toContain(
      'Juan Pérez Lara',
    );
  });

  it('una rutina visible de otro día no marca el tramo pero sí se lista', () => {
    const vista = crearVistaDetalle(PTIS, AHORA, [
      {
        titulo: 'Subir a ATECA',
        alumno: 'Juan Pérez Lara',
        dias: ['Miércoles'],
        hora: '10:00',
        visible: true,
      },
    ]);

    expect(vista.querySelector('.tramo__rutina')).toBeNull();
    expect(vista.querySelector('.detalle-ptis__rutinas').textContent).toContain(
      'Subir a ATECA',
    );
  });
});
