const iconoVolver = new URL('../../assets/icons/volver.svg', import.meta.url).href;
import { cargarContactos, configurarMensajes } from '../contacto.js';

export const crearVistaMensajes = async () => {
  const elemento = document.createElement('div');
  elemento.className = 'contactos';

  const barra = document.createElement('header');
  barra.className = 'barra-superior';

  const volver = document.createElement('a');
  volver.className = 'barra-superior__volver';
  volver.href = '#/contacto';
  volver.setAttribute('aria-label', 'Volver al formulario de contacto');

  const iconoVolverImg = document.createElement('img');
  iconoVolverImg.src = iconoVolver;
  iconoVolverImg.alt = '';

  volver.append(iconoVolverImg);

  const titulo = document.createElement('h1');
  titulo.className = 'barra-superior__titulo';
  titulo.textContent = 'Mensajes de contacto';

  barra.append(volver, titulo);

  const tituloLista = document.createElement('h2');
  tituloLista.className = 'contactos__titulo';
  tituloLista.textContent = 'Mensajes recibidos';

  const lista = document.createElement('ul');
  lista.className = 'contactos__lista';
  lista.id = 'lista-contactos';

  const vacio = document.createElement('p');
  vacio.className = 'contactos__vacio';
  vacio.id = 'contactos-vacio';
  vacio.hidden = true;
  vacio.textContent = 'Todavía no se ha enviado ningún mensaje de contacto.';

  elemento.append(barra, tituloLista, lista, vacio);

  configurarMensajes(elemento);
  await cargarContactos(elemento);

  return elemento;
};
