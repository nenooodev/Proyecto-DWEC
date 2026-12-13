const iconoVolver = new URL('../../assets/icons/volver.svg', import.meta.url).href;

export const crearVistaSolicitudes = async () => {
  const elemento = document.createElement('div');
  elemento.className = 'solicitudes';

  const barra = document.createElement('header');
  barra.className = 'barra-superior';

  const volver = document.createElement('a');
  volver.className = 'barra-superior__volver';
  volver.href = '#/inicio-ptis';
  volver.setAttribute('aria-label', 'Volver al inicio del PTIS');

  const iconoVolverImg = document.createElement('img');
  iconoVolverImg.src = iconoVolver;
  iconoVolverImg.alt = '';

  volver.append(iconoVolverImg);

  const titulo = document.createElement('h1');
  titulo.className = 'barra-superior__titulo';
  titulo.textContent = 'Solicitudes';

  barra.append(volver, titulo);

  const resumen = document.createElement('header');
  resumen.className = 'solicitudes__resumen';

  const tituloResumen = document.createElement('h2');
  tituloResumen.className = 'solicitudes__titulo';
  tituloResumen.textContent = 'Solicitudes recibidas';

  resumen.append(tituloResumen);

  const urgentes = document.createElement('div');
  urgentes.className = 'solicitudes__urgentes';

  const otras = document.createElement('section');
  otras.className = 'solicitudes__otras';
  otras.setAttribute('aria-labelledby', 'titulo-otras-solicitudes');

  const etiquetaOtras = document.createElement('h2');
  etiquetaOtras.className = 'solicitudes__etiqueta';
  etiquetaOtras.id = 'titulo-otras-solicitudes';
  etiquetaOtras.textContent = 'Otras solicitudes';

  const lista = document.createElement('ul');
  lista.className = 'solicitudes__lista';

  otras.append(etiquetaOtras, lista);

  const vacio = document.createElement('p');
  vacio.className = 'solicitudes__vacio';
  vacio.id = 'solicitudes-vacio';
  vacio.hidden = true;
  vacio.textContent = 'No tienes solicitudes pendientes.';

  elemento.append(barra, resumen, urgentes, otras, vacio);

  const { cargarSolicitudes } = await import('../ui.js');
  await cargarSolicitudes(elemento);

  const intervalo = setInterval(() => {
    cargarSolicitudes(elemento).catch(() => {});
  }, 10000);

  return {
    elemento,
    desmontar: () => {
      clearInterval(intervalo);
    },
  };
};
