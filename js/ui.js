const iconoRelojTenue = new URL('../assets/icons/reloj-tenue.svg', import.meta.url).href;
const iconoSeparador = new URL('../assets/icons/separador.svg', import.meta.url).href;
import { obtenerTodos } from './almacen.js';
const obtenerIniciales = (nombreCompleto) => {
  const palabras = nombreCompleto.trim().split(/\s+/).filter(Boolean);

  if (palabras.length === 1) {
    return palabras[0].slice(0, 2).toUpperCase();
  }

  return `${palabras[0][0]}${palabras[1][0]}`.toUpperCase();
};

const cargarResumenPTIS = (PTIS, raiz = document) => {
  const resumen = raiz.querySelector('.centro__resumen');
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
  enlace.href = `#/solicitudes/${solicitud.id}`;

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
  iconoReloj.src = iconoRelojTenue;
  iconoReloj.alt = '';

  const hora = document.createElement('time');
  hora.dateTime = solicitud.hora;
  hora.textContent = solicitud.hora;

  const separador = document.createElement('img');
  separador.src = iconoSeparador;
  separador.alt = '';

  meta.append(iconoReloj, hora, separador, solicitud.localizacion);

  detalle.append(nombre, motivo, meta);
  enlace.append(avatar, detalle);
  item.append(enlace);

  return item;
};

export const cargarSolicitudes = async (raiz = document) => {
  const lista = raiz.querySelector('.solicitudes__lista');

  if (!lista) {
    return;
  }

  const cargando = true;
  try {
    if (cargando) {
      const cargaMsg = document.createElement('p');
      cargaMsg.textContent = 'Cargando...';
      cargaMsg.classList = 'estado-carga';
      lista.append(cargaMsg);
    }

    const solicitudes = (await obtenerTodos('solicitudes')).filter(
      (solicitud) => solicitud.estado !== 'resuelta',
    );

    lista.replaceChildren();
    const fragmento = document.createDocumentFragment();

    solicitudes.forEach((solicitud) => {
      fragmento.append(crearFichaSolicitud(solicitud));
    });

    lista.append(fragmento);

    const haySolicitudes = solicitudes.length > 0;
    const resumen = raiz.querySelector('.solicitudes__resumen');
    if (resumen) {
      resumen.hidden = !haySolicitudes;
    }
    const urgente = raiz.querySelector('.solicitud-urgente');
    if (urgente) {
      urgente.hidden = !haySolicitudes;
    }
    const otras = raiz.querySelector('.solicitudes__otras');
    if (otras) {
      otras.hidden = !haySolicitudes;
    }
    const vacio = raiz.querySelector('#solicitudes-vacio');
    if (vacio) {
      vacio.hidden = haySolicitudes;
    }
  } finally {
    raiz.querySelector('.estado-carga')?.remove();
  }
};

const crearFichaPtis = (ptisItem) => {
  const item = document.createElement('li');
  item.dataset.id = ptisItem.id;
  item.className = 'ficha-ptis';

  const enlace = document.createElement('a');
  enlace.href = `#/ptis/${ptisItem.id}`;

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

  const centro = document.createElement('p');
  centro.className = 'ficha-ptis__centro';
  centro.textContent = ptisItem.centro ?? '';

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
    ptisItem.disponibilidad ? 'En el centro' : 'Fuera',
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

  if (ptisItem.centro) {
    datos.append(centro);
  }
  persona.append(avatar, datos);
  enlace.append(persona, acciones);
  item.append(enlace);

  return item;
};

export const cargarPtis = async (parametros = null, raiz = document) => {
  const lista = raiz.querySelector('.lista-ptis');

  if (!lista) {
    return undefined;
  }

  let resultado;

  try {
    const cargaMsg = document.createElement('p');
    cargaMsg.textContent = 'Cargando...';
    cargaMsg.classList = 'estado-carga';
    lista.append(cargaMsg);

    const listaPtis = Array.isArray(parametros)
      ? parametros
      : await obtenerTodos('ptis', parametros);

    cargarResumenPTIS(listaPtis, raiz);
    lista.replaceChildren();

    const fragmento = document.createDocumentFragment();
    listaPtis.forEach((ptisItem) => {
      fragmento.append(crearFichaPtis(ptisItem));
    });

    lista.append(fragmento);

    resultado = listaPtis;
  } finally {
    document.querySelector('.estado-carga')?.remove();
  }

  return resultado;
};

cargarSolicitudes();
cargarPtis();

const cargarURL = async (coleccion, parametros) => {
  const url = `${window.location.pathname}?${parametros}`;
  window.history.replaceState({}, '', url);
  return obtenerTodos(coleccion, parametros);
};
const procesarBusqueda = async (e) => {
  const buscador = e.target.closest('#buscador-ptis');
  if (!buscador) {
    return null;
  }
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

  if (!filtro) {
    return null;
  }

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

