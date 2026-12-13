import { obtenerUno } from './almacen.js';
import { crearVistaDetalle, crearVistaError } from './detalle-ptis.js';

const cargarDetalle = async () => {
  const contenedor = document.querySelector('#contenido');

  if (!contenedor) {
    return;
  }

  const id = new URLSearchParams(window.location.search).get('id');

  if (!id) {
    contenedor.replaceWith(crearVistaError());
    return;
  }

  try {
    const ptisItem = await obtenerUno('ptis', id);
    contenedor.replaceWith(crearVistaDetalle(ptisItem));
  } catch {
    contenedor.replaceWith(crearVistaError());
  }
};

cargarDetalle();
