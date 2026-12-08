import { obtenerTodos } from './almacen.js';
let ptis = [];
const obtenerIniciales = (nombreCompleto) => {
  const [nombre, primerApellido] = nombreCompleto.trim().split(/\s+/);

  return `${nombre[0]}${primerApellido[0]}`.toUpperCase();
};

const cargarResumenPTIS = (PTIS) => {
  const resumen = document.querySelector('.centro__resumen');
  if (PTIS.length === 0) {
    resumen.textContent = 'No hay PTIS';
  } else {
    const disponibles = PTIS.filter((it) => it.disponibilidad === true).length;
    resumen.textContent = `${PTIS.length} profesionales - ${disponibles} en el centro`;
  }
};

const crearFichaSolicitud = (solicitud) => {
  const item = document.createElement('li');
  item.dataset.id = solicitud.id;

  const enlace = document.createElement('a');
  enlace.className = 'ficha-solicitud';

  const avatar = document.createElement('span');
  avatar.className = 'ficha-solicitud__avatar';
  avatar.ariaHidden = 'true';
  avatar.textContent = obtenerIniciales(solicitud.alumno.nombre);

  const detalle = document.createElement('div');
  detalle.className = 'ficha-solicitud__detalle';

  const nombre = document.createElement('p');
  nombre.className = 'ficha-solicitud__nombre';
  nombre.textContent = solicitud.alumno.nombre;

  const motivo = document.createElement('p');
  motivo.className = 'ficha-solicitud__motivo';
  motivo.textContent = solicitud.titulo;

  const meta = document.createElement('p');
  meta.className = 'ficha-solicitud__meta';

  const iconoReloj = document.createElement('img');
  iconoReloj.src = 'assets/icons/reloj-tenue.svg';
  iconoReloj.alt = '';

  const hora = document.createElement('time');
  hora.dateTime = solicitud.hora;
  hora.textContent = solicitud.hora;

  const separador = document.createElement('img');
  separador.src = 'assets/icons/separador.svg';
  separador.alt = '';

  meta.append(iconoReloj, hora, separador, solicitud.localizacion);

  detalle.append(nombre, motivo, meta);
  enlace.append(avatar, detalle);
  item.append(enlace);

  return item;
};

const cargarSolicitudes = async () => {
  const lista = document.querySelector('.solicitudes__lista');

  if (!lista) return;

  const cargando = true;
  try {
    if (cargando) {
      const cargaMsg = document.createElement('p');
      cargaMsg.textContent = 'Cargando...';
      cargaMsg.classList = 'loading';
      lista.append(cargaMsg);
    }

    const solicitudes = await obtenerTodos('solicitudes');

    lista.innerHTML = '';
    const fragmento = document.createDocumentFragment();

    solicitudes.forEach((solicitud) => {
      fragmento.append(crearFichaSolicitud(solicitud));
    });

    lista.append(fragmento);

    const haySolicitudes = solicitudes.length > 0;
    document.querySelector('.solicitudes__resumen').hidden = !haySolicitudes;
    document.querySelector('.solicitud-urgente').hidden = !haySolicitudes;
    document.querySelector('.solicitudes__otras').hidden = !haySolicitudes;
    document.querySelector('#solicitudes-vacio').hidden = haySolicitudes;
  } finally {
    document.querySelector('.loading')?.remove();
  }
};

const crearFichaPtis = (ptisItem) => {
  const item = document.createElement('li');
  item.dataset.id = ptisItem.id;
  item.className = 'ficha-ptis';

  const enlace = document.createElement('a');

  const persona = document.createElement('div');
  persona.className = 'ficha-ptis__persona';

  const avatar = document.createElement('span');
  avatar.className = 'ficha-ptis__avatar';
  avatar.ariaHidden = 'true';
  avatar.textContent = obtenerIniciales(ptisItem.nombre);

  const datos = document.createElement('div');
  datos.className = 'ficha-ptis__datos';

  const nombre = document.createElement('p');
  nombre.className = 'ficha-ptis__nombre';
  nombre.textContent = ptisItem.nombre;

  const acciones = document.createElement('div');
  acciones.className = 'ficha-ptis__acciones';

  const estado = document.createElement('span');
  estado.className = ptisItem.disponibilidad
    ? 'estado estado--dentro'
    : 'estado estado--fuera';

  const iconoEstado = document.createElement('img');
  iconoEstado.src = ptisItem.disponibilidad
    ? 'assets/icons/punto-verde.svg'
    : 'assets/icons/punto-gris.svg';
  iconoEstado.alt = '';

  estado.append(
    iconoEstado,
    ptisItem.disponibilidad ? 'En el centro' : 'Fuera del centro',
  );

  const flecha = document.createElement('span');
  flecha.className = 'ficha-ptis__flecha';
  flecha.ariaHidden = 'true';

  const iconoFlecha = document.createElement('img');
  iconoFlecha.src = 'assets/icons/flecha-derecha.svg';
  iconoFlecha.alt = '';

  flecha.append(iconoFlecha);
  acciones.append(estado, flecha);
  datos.append(nombre);
  persona.append(avatar, datos);
  enlace.append(persona, acciones);
  item.append(enlace);

  return item;
};

const cargarPtis = async (parametros = null) => {
  const lista = document.querySelector('.lista-ptis');

  if (!lista) return;

  try {
    const cargaMsg = document.createElement('p');
    cargaMsg.textContent = 'Cargando...';
    cargaMsg.classList = 'loading';
    lista.append(cargaMsg);

    const listaPtis = Array.isArray(parametros)
      ? parametros
      : await obtenerTodos('ptis', parametros);

    ptis = listaPtis;
    cargarResumenPTIS(listaPtis);
    lista.replaceChildren();

    const fragmento = document.createDocumentFragment();
    listaPtis.forEach((ptisItem) => {
      fragmento.append(crearFichaPtis(ptisItem));
    });

    lista.append(fragmento);
  } finally {
    document.querySelector('.loading')?.remove();
  }
};

const ID_TITULO_HORARIO = 'titulo-horario';

const obtenerDiaActual = (dias) => dias[new Date().getDay()];

const crearHorario = (ptisItem) => {
  const horario = document.createElement('table');
  horario.className = 'tabla-horario';

  const leyenda = document.createElement('caption');
  leyenda.className = 'visualmente-oculto';
  leyenda.textContent = `Horario semanal de ${ptisItem.nombre}`;
  horario.append(leyenda);

  const horarioHead = document.createElement('thead');
  horarioHead.className = 'tabla-horario__cabecera';

  const horarioBody = document.createElement('tbody');
  horarioBody.className = 'tabla-horario__cuerpo';

  const dias = Object.keys(ptisItem.horario);
  const diaActual = obtenerDiaActual(dias);
  const filaHead = document.createElement('tr');
  filaHead.className = 'tabla-horario__fila';

  const esquina = document.createElement('th');
  esquina.className = 'tabla-horario__esquina';
  filaHead.append(esquina);

  dias.forEach((dia) => {
    const celdaDia = document.createElement('th');
    celdaDia.className = 'tabla-horario__dia';
    celdaDia.textContent = dia;

    if (dia === diaActual) celdaDia.classList.add('tabla-horario__dia--hoy');

    filaHead.append(celdaDia);
  });

  horarioHead.append(filaHead);
  horario.append(horarioHead);

  const horas = Object.keys(ptisItem.horario[dias[0]]);
  horas.forEach((hora) => {
    const fila = document.createElement('tr');
    fila.className = 'tabla-horario__fila';
    const celdaHora = document.createElement('th');
    celdaHora.className = 'tabla-horario__hora';
    celdaHora.textContent = hora;
    fila.append(celdaHora);

    dias.forEach((dia) => {
      const celda = document.createElement('td');
      celda.className = 'tabla-horario__celda';
      celda.textContent = ptisItem.horario[dia][hora];
      fila.append(celda);
    });

    horarioBody.append(fila);
  });

  horario.append(horarioBody);
  return horario;
};

const crearBotonCerrar = () => {
  const boton = document.createElement('button');
  boton.className = 'modal__cerrar';
  boton.type = 'button';
  boton.dataset.accion = 'cerrar';
  boton.setAttribute('aria-label', 'Cerrar horario');

  const icono = document.createElement('img');
  icono.className = 'modal__icono-cerrar';
  icono.src = 'assets/icons/cerrar.svg';
  icono.alt = '';

  boton.append(icono);

  return boton;
};

const crearModal = (ptisItem) => {
  const modal = document.createElement('article');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', ID_TITULO_HORARIO);

  const fondo = document.createElement('div');
  fondo.className = 'modal__fondo';
  fondo.dataset.accion = 'cerrar';

  const caja = document.createElement('div');
  caja.className = 'modal__caja modal__caja--horario';

  const cabecera = document.createElement('header');
  cabecera.className = 'modal__cabecera';

  const titulo = document.createElement('h2');
  titulo.className = 'modal__titulo';
  titulo.id = ID_TITULO_HORARIO;
  titulo.textContent = `Horario de ${ptisItem.nombre}`;

  const cuerpo = document.createElement('div');
  cuerpo.className = 'modal__cuerpo';
  cuerpo.append(crearHorario(ptisItem));

  cabecera.append(titulo, crearBotonCerrar());
  caja.append(cabecera, cuerpo);
  modal.append(fondo, caja);

  return modal;
};

let modalHorario = null;

const cerrarHorario = () => {
  if (!modalHorario) return;

  modalHorario.remove();
  modalHorario = null;
};

const mostrarHorario = (ficha) => {
  const ptisItem = ptis.find((it) => String(it.id) === ficha.dataset.id);

  if (!ptisItem) return;

  cerrarHorario();
  modalHorario = crearModal(ptisItem);
  document.body.append(modalHorario);
};

cargarSolicitudes();
cargarPtis();

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-accion="cerrar"]')) {
    cerrarHorario();
    return;
  }

  const ficha = e.target.closest('.ficha-ptis');

  if (!ficha) return;

  mostrarHorario(ficha);
});

const cargarURL = async (coleccion, parametros) => {
  const url = `${window.location.pathname}?${parametros}`;
  window.history.replaceState({}, '', url);
  return obtenerTodos(coleccion, parametros);
};
const procesarBusqueda = async (e) => {
  const buscador = e.target.closest('#buscador-ptis');
  if (!buscador) return;
  const filtroDisponibles = document.querySelector('#filtro-disponibles');
  const filtroNombreAsc = document.querySelector('#filtro-nombre-asc');
  const filtroNombreDesc = document.querySelector('#filtro-nombre-desc');
  const parametros = new URLSearchParams();

  const valor = e.target.value.trim().toLocaleLowerCase().normalize('NFD');
  if (valor) parametros.set('q', valor);
  if (filtroDisponibles.ariaPressed === 'true') parametros.set('available', 'true');
  if (filtroNombreAsc.ariaPressed === 'true') parametros.set('orden', 'AZ');
  if (filtroNombreDesc.ariaPressed === 'true') parametros.set('orden', 'ZA');
  return cargarURL('ptis', parametros);
};
const cargarFiltro = async (e) => {
  const filtro = e.target.closest(
    '#filtro-disponibles, #filtro-nombre-asc, #filtro-nombre-desc',
  );

  if (!filtro) return;

  const filtroDisponibles = document.querySelector('#filtro-disponibles');
  const filtroNombreAsc = document.querySelector('#filtro-nombre-asc');
  const filtroNombreDesc = document.querySelector('#filtro-nombre-desc');

  const parametros = new URLSearchParams();

  if (filtroNombreAsc.ariaPressed === 'true') parametros.set('orden', 'AZ');
  if (filtroNombreDesc.ariaPressed === 'true') parametros.set('orden', 'ZA');

  if (e.target.closest('#filtro-disponibles')) {
    filtroDisponibles.ariaPressed = `${String(filtroDisponibles.getAttribute('aria-pressed') !== 'true')}`;
    if (filtroDisponibles.ariaPressed === 'true') parametros.set('available', 'true');
  } else if (e.target.closest('#filtro-nombre-asc')) {
    filtroNombreAsc.ariaPressed = `${String(filtroNombreAsc.getAttribute('aria-pressed') !== 'true')}`;
    filtroNombreDesc.ariaPressed = 'false';
    parametros.set('orden', 'AZ');
  } else if (e.target.closest('#filtro-nombre-desc')) {
    filtroNombreDesc.ariaPressed = `${String(filtroNombreDesc.getAttribute('aria-pressed') !== 'true')}`;
    filtroNombreAsc.ariaPressed = 'false';
    parametros.set('orden', 'ZA');
  }
  if (filtroDisponibles.ariaPressed === 'true') parametros.set('available', 'true');
  return cargarURL('ptis', parametros);
};
document.addEventListener('input', async (e) => cargarPtis(await procesarBusqueda(e)));
document.addEventListener('click', async (e) => {
  const parametros = await cargarFiltro(e);
  if (parametros) cargarPtis(parametros);
});

const RUTA_AYUDA = 'ayuda.txt';

const configurarAyuda = () => {
  const dialogo = document.getElementById('dialogo-ayuda');
  const texto = document.getElementById('texto-ayuda');

  if (!dialogo || !texto) return;

  const cargarTextoAyuda = async () => {
    try {
      const respuesta = await fetch(RUTA_AYUDA);

      if (!respuesta.ok) {
        throw new Error(`No se pudo cargar la ayuda (${respuesta.status})`);
      }

      texto.textContent = await respuesta.text();
    } catch (error) {
      console.error(error);
      texto.textContent =
        'No se ha podido cargar la explicación. Inténtalo de nuevo más tarde.';
    }
  };

  document.addEventListener('click', (evento) => {
    if (evento.target.closest('[data-accion="abrir-ayuda"]')) {
      dialogo.showModal();
      return;
    }

    if (evento.target.closest('[data-accion="cerrar-ayuda"]')) {
      dialogo.close();
    }
  });

  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) {
      dialogo.close();
    }
  });

  cargarTextoAyuda();
};

configurarAyuda();
