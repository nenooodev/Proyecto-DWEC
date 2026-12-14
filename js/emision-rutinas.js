import { actualizar, crear, obtenerTodos } from './almacen.js';
import { miAulaDe } from './ubicaciones.js';

const DIAS_SEMANA = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

const dosDigitos = (numero) => String(numero).padStart(2, '0');

export const esMomentoDeEmitir = (ahora, rutina) => {
  if (!rutina.activa) {
    return false;
  }

  if (!rutina.dias.includes(DIAS_SEMANA[ahora.getDay()])) {
    return false;
  }

  const horaActual = `${dosDigitos(ahora.getHours())}:${dosDigitos(ahora.getMinutes())}`;

  if (horaActual !== rutina.hora.padStart(5, '0')) {
    return false;
  }

  return rutina.ultimaEmision?.slice(0, 10) !== ahora.toISOString().slice(0, 10);
};

export const comprobarYEmitirRutinas = async (ahora, usuario) => {
  const ptisId = usuario.ptisId ?? usuario.id;

  let todas;

  try {
    todas = await obtenerTodos('rutinas');
  } catch {
    return 0;
  }

  let emitidas = 0;

  for (const rutina of todas.filter((item) => item.ptisId === ptisId)) {
    if (!esMomentoDeEmitir(ahora, rutina)) {
      continue;
    }

    try {
      await crear('solicitudes', {
        titulo: rutina.titulo,
        observacion: rutina.descripcion,
        alumno: { nombre: rutina.alumno, foto: 'http://imagen.png' },
        alumnoId: null,
        localizacion: miAulaDe(usuario) ?? 'Centro',
        hora: `${dosDigitos(ahora.getHours())}:${dosDigitos(ahora.getMinutes())}`,
        urgente: false,
        estado: 'pendiente',
        fecha: ahora.toISOString(),
      });
      await actualizar('rutinas', rutina.id, {
        ultimaEmision: ahora.toISOString(),
      });
      emitidas += 1;
    } catch {
      // Una rutina que falla no bloquea la comprobación del resto.
    }
  }

  return emitidas;
};
