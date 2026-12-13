const DIAS_SEMANA = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

const minutosDe = (hora) => {
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
};

export const esMomentoDeRecordar = (ahora, ptisItem) => {
  if (!ptisItem?.recordatorioActivo || ptisItem.disponibilidad) {
    return false;
  }

  const habitual = ptisItem.horarioHabitual;

  if (!habitual) {
    return false;
  }

  if (!habitual.dias.includes(DIAS_SEMANA[ahora.getDay()])) {
    return false;
  }

  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();

  return (
    minutosAhora >= minutosDe(habitual.desde) &&
    minutosAhora <= minutosDe(habitual.hasta)
  );
};
