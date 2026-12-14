const iconoPuntoGris = new URL('../assets/icons/punto-gris.svg', import.meta.url).href;
const iconoPuntoVerde = new URL('../assets/icons/punto-verde.svg', import.meta.url).href;
const iconoPuntoVerdeGrande = new URL('../assets/icons/punto-verde-grande.svg', import.meta.url).href;
const iconoVolver = new URL('../assets/icons/volver.svg', import.meta.url).href;

const DIAS_SEMANA = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

const LETRA_DIA = { Miércoles: 'X' };

export const dosDigitos = (numero) => String(numero).padStart(2, '0');

const minutosDe = (hora) => {
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
};

const obtenerIniciales = (nombre) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .map((palabra) => palabra[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const isoFecha = (fecha) =>
  `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(
    fecha.getDate(),
  )}`;

export const textoFecha = (fecha) => {
  const texto = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(fecha);

  return texto[0].toUpperCase() + texto.slice(1);
};

export const diaVisible = (horario, ahora) => {
  const dia = DIAS_SEMANA[ahora.getDay()];

  return horario[dia]
    ? { dia, fecha: ahora, esHoy: true }
    : { dia: null, fecha: ahora, esHoy: false };
};

export const tramosDe = (horarioDia) =>
  Object.entries(horarioDia)
    .sort(([horaA], [horaB]) => minutosDe(horaA) - minutosDe(horaB))
    .map(([hora, lugar]) => ({ hora, lugar }));

const indiceTramoActual = (tramos, ahora) => {
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();

  return tramos.reduce((actual, tramo, indice) => {
    return minutosDe(tramo.hora) <= minutosAhora ? indice : actual;
  }, -1);
};

const jornadaDe = (horario) => {
  const dias = Object.keys(horario);
  const horas = Object.values(horario)
    .flatMap((horarioDia) => Object.keys(horarioDia))
    .sort((horaA, horaB) => minutosDe(horaA) - minutosDe(horaB));

  return `${dias[0][0]}–${dias[dias.length - 1][0]} · ${horas[0]} – ${horas[horas.length - 1]}`;
};

export const crearVistaDetalle = (
  ptisItem,
  ahora = new Date(),
  rutinasVisibles = [],
) => {
  const { dia, fecha, esHoy } = diaVisible(ptisItem.horario, ahora);
  const tramos = dia ? tramosDe(ptisItem.horario[dia]) : [];
  const indiceActual = indiceTramoActual(tramos, ahora);

  const vista = document.createElement('div');
  vista.className = 'app__main detalle-ptis';
  vista.id = 'contenido';

  const seccionPerfil = document.createElement('section');
  seccionPerfil.className = 'detalle-ptis__perfil';
  seccionPerfil.setAttribute('aria-labelledby', 'nombre-ptis');

  const identidad = document.createElement('div');
  identidad.className = 'detalle-ptis__identidad';

  const avatar = document.createElement('span');
  avatar.className = 'detalle-ptis__avatar';
  avatar.ariaHidden = 'true';
  avatar.textContent = obtenerIniciales(ptisItem.nombre);

  const datos = document.createElement('div');
  datos.className = 'detalle-ptis__datos';

  const nombre = document.createElement('h2');
  nombre.className = 'detalle-ptis__nombre';
  nombre.id = 'nombre-ptis';
  nombre.textContent = ptisItem.nombre;

  datos.append(nombre);
  identidad.append(avatar, datos);

  const disponibilidad = document.createElement('div');
  disponibilidad.className = 'detalle-ptis__disponibilidad';

  const estado = document.createElement('span');
  estado.className = ptisItem.disponibilidad
    ? 'estado estado--dentro'
    : 'estado estado--fuera';

  const iconoEstado = document.createElement('img');
  iconoEstado.src = ptisItem.disponibilidad
    ? iconoPuntoVerde
    : iconoPuntoGris;
  iconoEstado.alt = '';

  estado.append(
    iconoEstado,
    ptisItem.disponibilidad ? 'En el centro' : 'Fuera del centro',
  );

  const jornada = document.createElement('p');
  jornada.className = 'detalle-ptis__jornada';
  jornada.textContent = jornadaDe(ptisItem.horario);

  disponibilidad.append(estado, jornada);
  seccionPerfil.append(identidad, disponibilidad);

  const seccionHorario = document.createElement('section');
  seccionHorario.className = 'detalle-ptis__horario';
  seccionHorario.setAttribute('aria-labelledby', 'titulo-horario');

  const horario = document.createElement('div');
  horario.className = 'horario';

  const cabeceraHorario = document.createElement('div');
  cabeceraHorario.className = 'horario__cabecera';

  const tituloHorario = document.createElement('h2');
  tituloHorario.className = 'horario__titulo';
  tituloHorario.id = 'titulo-horario';
  tituloHorario.textContent = 'Horario';

  cabeceraHorario.append(tituloHorario);

  if (esHoy) {
    const chip = document.createElement('span');
    chip.className = 'horario__chip';

    const iconoChip = document.createElement('img');
    iconoChip.src = iconoPuntoVerdeGrande;
    iconoChip.alt = '';

    chip.append(iconoChip, 'Hoy');
    cabeceraHorario.append(chip);
  }

  const parrafoFecha = document.createElement('p');
  parrafoFecha.className = 'horario__fecha';

  const tiempo = document.createElement('time');
  tiempo.dateTime = isoFecha(fecha);
  tiempo.textContent = textoFecha(fecha);

  parrafoFecha.append(tiempo);

  const semana = document.createElement('ol');
  semana.className = 'semana';
  semana.setAttribute('aria-label', 'Días laborables del horario');

  Object.keys(ptisItem.horario).forEach((diaSemana) => {
    const elementoDia = document.createElement('li');
    elementoDia.className =
      diaSemana === dia && esHoy
        ? 'semana__dia semana__dia--activo'
        : 'semana__dia';

    if (diaSemana === dia && esHoy) {
      elementoDia.setAttribute('aria-current', 'date');
    }

    const letra = document.createElement('span');
    letra.className = 'semana__letra';
    letra.ariaHidden = 'true';
    letra.textContent = LETRA_DIA[diaSemana] ?? diaSemana[0];

    const oculta = document.createElement('span');
    oculta.className = 'visualmente-oculto';
    oculta.textContent = diaSemana === dia ? `${diaSemana}, ${textoFecha(fecha)}` : diaSemana;

    elementoDia.append(letra, oculta);
    semana.append(elementoDia);
  });

  const listaTramos = document.createElement('ol');
  listaTramos.className = 'tramos';
  listaTramos.setAttribute('aria-label', 'Tramos del día');

  tramos.forEach((tramo, indice) => {
    const esActual = indice === indiceActual;

    const elementoTramo = document.createElement('li');
    elementoTramo.className = esActual ? 'tramo tramo--actual' : 'tramo';

    if (esActual) {
      elementoTramo.setAttribute('aria-current', 'time');
    }

    const hora = document.createElement('div');
    hora.className = 'tramo__hora';

    const tiempoTramo = document.createElement('time');
    tiempoTramo.className = 'tramo__hora-inicio';
    const [horas, minutos] = tramo.hora.split(':');
    tiempoTramo.dateTime = `${dosDigitos(horas)}:${dosDigitos(minutos)}`;
    tiempoTramo.textContent = tramo.hora;

    const siguiente = tramos[indice + 1];
    const duracionSpan = document.createElement('span');
    duracionSpan.className = 'tramo__duracion';
    duracionSpan.textContent = `${
      siguiente ? minutosDe(siguiente.hora) - minutosDe(tramo.hora) : 60
    } min`;

    hora.append(tiempoTramo, duracionSpan);

    const actividad = document.createElement('div');
    actividad.className = 'tramo__actividad';

    const lugar = document.createElement('p');
    lugar.className = 'tramo__lugar';
    lugar.textContent = tramo.lugar;

    if (esActual) {
      const ahoraSpan = document.createElement('span');
      ahoraSpan.className = 'tramo__ahora';
      ahoraSpan.textContent = 'Ahora';
      lugar.append(ahoraSpan);
    }

    const rutinaDelTramo = rutinasVisibles.find(
      (rutina) =>
        minutosDe(rutina.hora) === minutosDe(tramo.hora) &&
        rutina.dias?.includes(dia),
    );

    if (rutinaDelTramo) {
      const insigniaRutina = document.createElement('span');
      insigniaRutina.className = 'tramo__rutina';
      insigniaRutina.textContent = 'Rutina';
      lugar.append(insigniaRutina);
    }

    actividad.append(lugar);
    elementoTramo.append(hora, actividad);
    listaTramos.append(elementoTramo);
  });

  if (tramos.length > 0) {
    horario.append(cabeceraHorario, parrafoFecha, semana, listaTramos);
  } else {
    const vacio = document.createElement('p');
    vacio.className = 'horario__vacio';
    vacio.textContent = 'Sin horario hoy.';
    horario.append(cabeceraHorario, parrafoFecha, semana, vacio);
  }
  seccionHorario.append(horario);
  const barra = document.createElement('header');
  barra.className = 'barra-superior';

  const volver = document.createElement('a');
  volver.className = 'barra-superior__volver';
  volver.href = '#/ptis';
  volver.setAttribute('aria-label', 'Volver al listado de PTIS');

  const iconoVolverImg = document.createElement('img');
  iconoVolverImg.src = iconoVolver;
  iconoVolverImg.alt = '';

  volver.append(iconoVolverImg);

  const tituloBarra = document.createElement('h1');
  tituloBarra.className = 'barra-superior__titulo';
  tituloBarra.textContent = 'Detalle de PTIS';

  barra.append(volver, tituloBarra);

  vista.append(barra, seccionPerfil, seccionHorario);

  if (rutinasVisibles.length > 0) {
    const seccionRutinas = document.createElement('section');
    seccionRutinas.className = 'detalle-ptis__rutinas';
    seccionRutinas.setAttribute('aria-labelledby', 'rutinas-titulo');

    const tituloRutinas = document.createElement('h2');
    tituloRutinas.className = 'detalle-ptis__rutinas-titulo';
    tituloRutinas.id = 'rutinas-titulo';
    tituloRutinas.textContent = 'Rutinas';

    const listaRutinas = document.createElement('ul');
    listaRutinas.className = 'detalle-ptis__rutinas-lista';

    for (const rutina of rutinasVisibles) {
      const item = document.createElement('li');
      item.className = 'detalle-ptis__rutina';

      const tituloRutina = document.createElement('p');
      tituloRutina.className = 'detalle-ptis__rutina-titulo';
      tituloRutina.textContent = rutina.titulo;

      const metaRutina = document.createElement('p');
      metaRutina.className = 'detalle-ptis__rutina-meta';
      metaRutina.textContent = `${rutina.dias.join(', ')} · ${rutina.hora} · ${rutina.alumno}`;

      item.append(tituloRutina, metaRutina);
      listaRutinas.append(item);
    }

    seccionRutinas.append(tituloRutinas, listaRutinas);
    vista.append(seccionRutinas);
  }

  return vista;
};

export const crearVistaError = (
  textoMensaje = 'No se pudo cargar el detalle de este PTIS.',
  href = '#/ptis',
  textoEnlace = 'Volver al listado de PTIS',
) => {
  const vista = document.createElement('div');
  vista.className = 'app__main detalle-ptis';
  vista.id = 'contenido';

  const mensaje = document.createElement('p');
  mensaje.textContent = textoMensaje;

  const enlace = document.createElement('a');
  enlace.href = href;
  enlace.textContent = textoEnlace;

  vista.append(mensaje, enlace);

  return vista;
};

