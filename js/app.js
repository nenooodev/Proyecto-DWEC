import { obtenerTodos, obtenerUno } from './almacen.js';
import { emitirPitido } from './aviso-sonoro.js';
import { comprobarYEmitirRutinas } from './emision-rutinas.js';
import { crearVistaDetalle, crearVistaError } from './detalle-ptis.js';
import { crearRouter } from './router.js';
import { obtenerUsuario } from './sesion.js';
import {
  crearVistaInicioAlumno,
  crearVistaInicioPtis,
  crearVistaNoEncontrada,
} from './views/inicio.js';
import { crearVistaAdmin } from './views/admin.js';
import { crearVistaCheckin } from './views/checkin.js';
import { crearVistaContacto } from './views/contacto.js';
import { crearVistaDetalleSolicitud } from './views/detalle-solicitud.js';
import { crearVistaHorario } from './views/horario.js';
import { crearVistaLogin } from './views/login.js';
import { crearVistaMensajes } from './views/mensajes.js';
import { crearVistaPerfil } from './views/perfil.js';
import { crearVistaListaPtis } from './views/ptis.js';
import { crearVistaRutinas } from './views/rutinas.js';
import { crearVistaSolicitar } from './views/solicitar.js';
import { crearVistaUrgente } from './views/urgente.js';
import { crearVistaSolicitudes } from './views/solicitudes.js';

const contenedor = document.querySelector('#vista');
const pie = document.querySelector('.app__footer');
const navAlumno = document.querySelector('#nav-alumno');
const navPtis = document.querySelector('#nav-ptis');
const navCheckin = document.querySelector('#nav-checkin');
const panelUrgente = document.querySelector('#panel-urgente');
const textoPanelUrgente = panelUrgente.querySelector(
  '.panel-urgente__texto',
);

let intervaloPanel = null;
let intervaloRutinas = null;
let urgentesConocidas = null;
let panelActivo = false;

const actualizarPanel = async () => {
  let solicitudes;

  try {
    solicitudes = await obtenerTodos('solicitudes');
  } catch {
    return;
  }

  if (!panelActivo) {
    return;
  }

  const pendientesUrgentes = solicitudes.filter(
    (solicitud) => solicitud.urgente && solicitud.estado !== 'resuelta',
  );
  const ids = new Set(pendientesUrgentes.map((solicitud) => solicitud.id));

  if (
    urgentesConocidas !== null &&
    [...ids].some((id) => !urgentesConocidas.has(id))
  ) {
    emitirPitido();
  }

  urgentesConocidas = ids;
  panelUrgente.hidden = pendientesUrgentes.length === 0;
  textoPanelUrgente.textContent =
    pendientesUrgentes.length === 1
      ? '1 solicitud urgente'
      : `${pendientesUrgentes.length} solicitudes urgentes`;
};

const sincronizarPanel = (usuario, ruta) => {
  if (usuario?.rol !== 'PTIS' || ruta?.nombre === 'checkin') {
    panelActivo = false;
    if (intervaloPanel !== null) {
      clearInterval(intervaloPanel);
      intervaloPanel = null;
    }
    if (intervaloRutinas !== null) {
      clearInterval(intervaloRutinas);
      intervaloRutinas = null;
    }
    urgentesConocidas = null;
    panelUrgente.hidden = true;
    return;
  }

  panelActivo = true;

  if (intervaloPanel === null) {
    actualizarPanel();
    intervaloPanel = setInterval(actualizarPanel, 10000);
    comprobarYEmitirRutinas(new Date(), usuario);
    intervaloRutinas = setInterval(() => {
      comprobarYEmitirRutinas(new Date(), usuario);
    }, 60000);
  }
};

panelUrgente.addEventListener('click', () => {
  window.location.hash = '#/solicitudes';
});

const actualizarNavs = (ruta, usuario) => {
  const esCheckin = ruta?.nombre === 'checkin';
  navCheckin.hidden = !esCheckin;
  navAlumno.hidden = esCheckin || usuario?.rol === 'PTIS';
  navPtis.hidden = esCheckin || usuario?.rol !== 'PTIS';
};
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
  marcarNav(ruta?.nombre);

  if (!ruta) {
    navCheckin.hidden = true;
    return { elemento: crearVistaNoEncontrada() };
  }

  if (ruta.nombre === 'login') {
    pie.hidden = true;
    sincronizarPanel(null);
    return { elemento: crearVistaLogin() };
  }

  pie.hidden = false;

  const usuario = obtenerUsuario();

  actualizarNavs(ruta, usuario);
  sincronizarPanel(usuario, ruta);

  if (!usuario) {
    return { redireccion: '#/login' };
  }

  if (usuario.rol === 'PTIS' && ruta.nombre === 'inicio') {
    return { redireccion: '#/inicio-ptis' };
  }

  if (usuario.rol !== 'PTIS' && ruta.nombre === 'inicio-ptis') {
    return { redireccion: '#/' };
  }

  if (
    (ruta.nombre === 'solicitudes' ||
      ruta.nombre === 'detalle-solicitud') &&
    usuario.rol !== 'PTIS'
  ) {
    return { redireccion: '#/' };
  }

  if (
    (ruta.nombre === 'solicitar' || ruta.nombre === 'urgente') &&
    usuario.rol === 'PTIS'
  ) {
    return { redireccion: '#/inicio-ptis' };
  }

  if (ruta.nombre === 'checkin' && usuario.rol !== 'PTIS') {
    return { redireccion: '#/' };
  }

  const esAdmin =
    usuario.rol === 'admin' || usuario.rol === 'admin-centro';

  if (ruta.nombre === 'admin' && !esAdmin) {
    return { redireccion: '#/' };
  }

  if (ruta.nombre === 'mensajes' && usuario.rol !== 'admin') {
    return { redireccion: '#/' };
  }

  if (ruta.nombre === 'horario' && usuario.rol !== 'PTIS') {
    return { redireccion: '#/' };
  }

  if (ruta.nombre === 'rutinas' && usuario.rol !== 'PTIS') {
    return { redireccion: '#/' };
  }

  if (ruta.nombre === 'inicio') {
    return { elemento: crearVistaInicioAlumno(usuario) };
  }

  if (ruta.nombre === 'inicio-ptis') {
    return crearVistaInicioPtis(usuario);
  }

  if (ruta.nombre === 'checkin') {
    return crearVistaCheckin(usuario);
  }

  if (ruta.nombre === 'lista-ptis') {
    return crearVistaListaPtis(usuario);
  }

  if (ruta.nombre === 'solicitudes') {
    return crearVistaSolicitudes();
  }

  if (ruta.nombre === 'detalle-solicitud') {
    try {
      const solicitud = await obtenerUno('solicitudes', ruta.params.id);
      return { elemento: crearVistaDetalleSolicitud(solicitud) };
    } catch {
      return {
        elemento: crearVistaError(
          'No se pudo cargar esta solicitud.',
          '#/solicitudes',
          'Volver a las solicitudes',
        ),
      };
    }
  }

  if (ruta.nombre === 'contacto') {
    return { elemento: crearVistaContacto(usuario) };
  }

  if (ruta.nombre === 'mensajes') {
    return { elemento: await crearVistaMensajes() };
  }

  if (ruta.nombre === 'admin') {
    return { elemento: await crearVistaAdmin(usuario) };
  }

  if (ruta.nombre === 'perfil') {
    return { elemento: await crearVistaPerfil(usuario) };
  }

  if (ruta.nombre === 'solicitar') {
    return { elemento: await crearVistaSolicitar(usuario) };
  }

  if (ruta.nombre === 'urgente') {
    return crearVistaUrgente(usuario);
  }

  if (ruta.nombre === 'rutinas') {
    return { elemento: await crearVistaRutinas(usuario) };
  }

  if (ruta.nombre === 'horario') {
    try {
      const ptisItem = await obtenerUno(
        'ptis',
        usuario.ptisId ?? usuario.id,
      );
      let rutinasVisibles = [];

      try {
        const todas = await obtenerTodos('rutinas');
        rutinasVisibles = todas.filter(
          (rutina) => rutina.ptisId === ptisItem.id && rutina.visible,
        );
      } catch {
        rutinasVisibles = [];
      }

      return { elemento: crearVistaHorario(ptisItem, rutinasVisibles) };
    } catch {
      return {
        elemento: crearVistaError(
          'No se pudo cargar tu horario.',
          '#/inicio-ptis',
          'Volver al inicio',
        ),
      };
    }
  }

  try {
    const ptisItem = await obtenerUno('ptis', ruta.params.id);
    let rutinasVisibles = [];

    try {
      const todas = await obtenerTodos('rutinas');
      rutinasVisibles = todas.filter(
        (rutina) => rutina.ptisId === ptisItem.id && rutina.visible,
      );
    } catch {
      rutinasVisibles = [];
    }

    return { elemento: crearVistaDetalle(ptisItem, new Date(), rutinasVisibles) };
  } catch {
    return { elemento: crearVistaError() };
  }
};

crearRouter({ contenedor, renderizar });
