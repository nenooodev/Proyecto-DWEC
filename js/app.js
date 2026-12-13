import { obtenerUno } from './almacen.js';
import { crearVistaDetalle, crearVistaError } from './detalle-ptis.js';
import { crearRouter } from './router.js';
import { actualizarCabecera, obtenerUsuario } from './sesion.js';
import {
  crearVistaInicioAlumno,
  crearVistaInicioPtis,
  crearVistaNoEncontrada,
} from './views/inicio.js';
import { crearVistaLogin } from './views/login.js';
import { crearVistaListaPtis } from './views/ptis.js';

const contenedor = document.querySelector('#vista');
const cabecera = document.querySelector('.cabecera-perfil');
const pie = document.querySelector('.app__footer');
const enlacesNav = document.querySelectorAll('.nav__enlace');

const marcarNav = (nombre) => {
  enlacesNav.forEach((enlace) => {
    const activo =
      enlace.dataset.ruta === nombre ||
      (nombre === 'detalle-ptis' && enlace.dataset.ruta === 'ptis');

    enlace.classList.toggle('nav__enlace--activo', activo);

    if (activo) {
      enlace.setAttribute('aria-current', 'page');
    } else {
      enlace.removeAttribute('aria-current');
    }
  });
};

const renderizar = async (ruta) => {
  actualizarCabecera();
  marcarNav(ruta?.nombre);

  if (!ruta) {
    return { elemento: crearVistaNoEncontrada() };
  }

  if (ruta.nombre === 'login') {
    cabecera.hidden = true;
    pie.hidden = true;
    return { elemento: crearVistaLogin() };
  }

  cabecera.hidden = false;
  pie.hidden = false;

  const usuario = obtenerUsuario();

  if (!usuario) {
    return { redireccion: '#/login' };
  }

  if (usuario.rol === 'PTIS' && ruta.nombre === 'inicio') {
    return { redireccion: '#/inicio-ptis' };
  }

  if (usuario.rol !== 'PTIS' && ruta.nombre === 'inicio-ptis') {
    return { redireccion: '#/' };
  }

  if (ruta.nombre === 'inicio') {
    return { elemento: crearVistaInicioAlumno() };
  }

  if (ruta.nombre === 'inicio-ptis') {
    return { elemento: crearVistaInicioPtis() };
  }

  if (ruta.nombre === 'lista-ptis') {
    return crearVistaListaPtis();
  }

  try {
    const ptisItem = await obtenerUno('ptis', ruta.params.id);
    return { elemento: crearVistaDetalle(ptisItem) };
  } catch {
    return { elemento: crearVistaError() };
  }
};

crearRouter({ contenedor, renderizar });
