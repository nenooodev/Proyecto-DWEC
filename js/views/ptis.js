const iconoBuscar = new URL('../../assets/icons/buscar.svg', import.meta.url).href;
const iconoVolver = new URL('../../assets/icons/volver.svg', import.meta.url).href;

const crearBotonFiltro = (id, texto) => {
  const boton = document.createElement('button');
  boton.className = 'filtros__boton';
  boton.type = 'button';
  boton.id = id;
  boton.setAttribute('aria-pressed', 'false');
  boton.textContent = texto;
  return boton;
};

export const crearVistaListaPtis = async (usuario = null) => {
  const elemento = document.createElement('div');
  elemento.className = 'ptis';

  const barra = document.createElement('header');
  barra.className = 'barra-superior';

  const volver = document.createElement('a');
  volver.className = 'barra-superior__volver';
  volver.href = '#/';
  volver.setAttribute('aria-label', 'Volver al inicio');

  const iconoVolverImg = document.createElement('img');
  iconoVolverImg.src = iconoVolver;
  iconoVolverImg.alt = '';

  volver.append(iconoVolverImg);

  const titulo = document.createElement('h1');
  titulo.className = 'barra-superior__titulo';
  titulo.textContent = 'PTIS en el centro';

  barra.append(volver, titulo);

  const centro = document.createElement('section');
  centro.className = 'centro';
  centro.setAttribute('aria-labelledby', 'nombre-centro');

  const nombreCentro = document.createElement('h2');
  nombreCentro.className = 'centro__nombre';
  nombreCentro.id = 'nombre-centro';
  nombreCentro.textContent = usuario?.centro ?? 'Centro desconocido';

  const resumen = document.createElement('p');
  resumen.className = 'centro__resumen';
  resumen.textContent = 'Cargando…';

  centro.append(nombreCentro, resumen);

  const buscador = document.createElement('form');
  buscador.className = 'buscador';
  buscador.setAttribute('role', 'search');
  buscador.action = '#/ptis';
  buscador.method = 'get';
  buscador.addEventListener('submit', (evento) => {
    evento.preventDefault();
  });

  const etiquetaBuscador = document.createElement('label');
  etiquetaBuscador.className = 'visualmente-oculto';
  etiquetaBuscador.htmlFor = 'buscador-ptis';
  etiquetaBuscador.textContent = 'Buscar PTIS por nombre';

  const iconoBuscarImg = document.createElement('img');
  iconoBuscarImg.className = 'buscador__icono';
  iconoBuscarImg.src = iconoBuscar;
  iconoBuscarImg.alt = '';

  const campoBuscador = document.createElement('input');
  campoBuscador.className = 'buscador__campo';
  campoBuscador.type = 'search';
  campoBuscador.id = 'buscador-ptis';
  campoBuscador.name = 'q';
  campoBuscador.placeholder = 'Buscar por nombre';
  campoBuscador.autocomplete = 'off';

  const botonBuscar = document.createElement('button');
  botonBuscar.className = 'visualmente-oculto';
  botonBuscar.type = 'submit';
  botonBuscar.textContent = 'Buscar';

  buscador.append(
    etiquetaBuscador,
    iconoBuscarImg,
    campoBuscador,
    botonBuscar,
  );

  const filtros = document.createElement('div');
  filtros.className = 'filtros';
  filtros.setAttribute('role', 'group');
  filtros.setAttribute('aria-label', 'Filtros del listado');
  filtros.append(
    crearBotonFiltro('filtro-nombre-desc', 'Z-A'),
    crearBotonFiltro('filtro-nombre-asc', 'A-Z'),
    crearBotonFiltro('filtro-disponibles', 'Disponibles'),
  );

  const lista = document.createElement('ul');
  lista.className = 'lista-ptis';

  elemento.append(barra, centro, buscador, filtros, lista);

  const { cargarPtis } = await import('../ui.js');
  const listaPtis = await cargarPtis(null, elemento);

  nombreCentro.textContent =
    usuario?.centro ??
    listaPtis?.find((ptisItem) => ptisItem.centro)?.centro ??
    'Centro desconocido';

  return { elemento };
};
