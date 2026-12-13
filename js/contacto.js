import { borrar, crear, obtenerTodos } from './almacen.js';
import {
  aplicarEstado,
  configurarContador,
  esCampoValidable,
  limpiar,
  validarTocados,
  validarYMostrar,
} from './formularios.js';

export const COLECCION_MENSAJES = 'mensajes';

const COOKIE_NOMBRE_CAMPO = 'contacto_nombre';
const COOKIE_CORREO_CAMPO = 'contacto_correo';
const SEGUNDOS_DE_CADUCIDAD = 7 * 24 * 60 * 60;

const leerCookie = (nombre) => {
  const cookie = document.cookie
    .split('; ')
    .find((parte) => parte.startsWith(`${nombre}=`));

  return cookie ? decodeURIComponent(cookie.split('=').slice(1).join('=')) : '';
};

const guardarRecordatorio = (nombre, correo) => {
  const caducidad = new Date(Date.now() + SEGUNDOS_DE_CADUCIDAD * 1000).toUTCString();

  document.cookie = `${COOKIE_NOMBRE_CAMPO}=${encodeURIComponent(nombre)}; expires=${caducidad}; path=/`;
  document.cookie = `${COOKIE_CORREO_CAMPO}=${encodeURIComponent(correo)}; expires=${caducidad}; path=/`;
};

const aplicarRecordatorio = (formulario) => {
  const nombre = leerCookie(COOKIE_NOMBRE_CAMPO);
  const correo = leerCookie(COOKIE_CORREO_CAMPO);

  if (nombre) {
    formulario.elements.nombre.value = nombre;
  }

  if (correo) {
    formulario.elements.correo.value = correo;
  }
};

export const formatearFecha = (valor) => {
  const fecha = new Date(valor);

  return Number.isNaN(fecha.getTime())
    ? ''
    : fecha.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
};

export const crearFichaContacto = (contacto) => {
  const item = document.createElement('li');
  item.className = 'contacto-ficha';
  item.dataset.id = contacto.id;

  const cabecera = document.createElement('div');
  cabecera.className = 'contacto-ficha__cabecera';

  const nombre = document.createElement('p');
  nombre.className = 'contacto-ficha__nombre';
  nombre.textContent = contacto.nombre;

  const fecha = document.createElement('time');
  fecha.className = 'contacto-ficha__fecha';
  fecha.dateTime = contacto.fecha ?? '';
  fecha.textContent = formatearFecha(contacto.fecha);

  cabecera.append(nombre, fecha);

  const datos = document.createElement('div');
  datos.className = 'contacto-ficha__datos';

  const correo = document.createElement('p');
  correo.textContent = `Correo: ${contacto.correo}`;
  datos.append(correo);

  if (contacto.telefono) {
    const telefono = document.createElement('p');
    telefono.textContent = `Teléfono: ${contacto.telefono}`;
    datos.append(telefono);
  }

  if (contacto.prefiereLlamada) {
    const preferencia = document.createElement('p');
    preferencia.className = 'contacto-ficha__preferencia';
    preferencia.textContent = 'Prefiere que le llamen';
    datos.append(preferencia);
  }

  const motivo = document.createElement('p');
  motivo.className = 'contacto-ficha__motivo';
  motivo.textContent = contacto.motivo;

  const acciones = document.createElement('div');
  acciones.className = 'contacto-ficha__acciones';

  const botonEliminar = document.createElement('button');
  botonEliminar.type = 'button';
  botonEliminar.className = 'boton boton--peligro boton--compacto';
  botonEliminar.dataset.accion = 'eliminar';
  botonEliminar.textContent = 'Eliminar';

  acciones.append(botonEliminar);
  item.append(cabecera, datos, motivo, acciones);

  return item;
};

export const cargarContactos = async (raiz = document) => {
  const lista = raiz.querySelector('#lista-contactos');

  if (!lista) return;

  const cargando = true;
  try {
    if (cargando) {
      const cargaMsg = document.createElement('p');
      cargaMsg.textContent = 'Cargando...';
      cargaMsg.classList = 'estado-carga';
      lista.append(cargaMsg);
    }

    const mensajes = await obtenerTodos(COLECCION_MENSAJES);

    while (lista.firstChild) {
      lista.firstChild.remove();
    }

    const vacio = raiz.querySelector('#contactos-vacio');
    const fragmento = document.createDocumentFragment();

    mensajes.forEach((contacto) => fragmento.append(crearFichaContacto(contacto)));
    lista.append(fragmento);

    if (vacio) {
      vacio.hidden = mensajes.length > 0;
    }
  } finally {
    raiz.querySelector('.estado-carga')?.remove();
  }
};

export const configurarMensajes = (raiz) => {
  const listaContactos = raiz.querySelector('#lista-contactos');

  if (!listaContactos) {
    return;
  }

  listaContactos.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('button[data-accion]');

    if (!boton) {
      return;
    }

    const ficha = boton.closest('.contacto-ficha');
    const id = ficha ? Number(ficha.dataset.id) : NaN;

    if (Number.isNaN(id)) {
      return;
    }

    if (boton.dataset.accion === 'eliminar') {
      const confirmado = window.confirm('¿Eliminar este mensaje de contacto?');

      if (!confirmado) {
        return;
      }

      try {
        const cargaMsg = document.createElement('p');
        cargaMsg.textContent = 'Cargando...';
        cargaMsg.classList = 'estado-carga';
        listaContactos.append(cargaMsg);

        await borrar(COLECCION_MENSAJES, id);
      } catch (error) {
        if (raiz.querySelector('.aviso-error--servidor')) {
          return;
        }
        const errorMsg = document.createElement('p');
        errorMsg.classList = 'aviso-error--servidor';
        errorMsg.textContent = error;
        listaContactos.append(errorMsg);
        setTimeout(
          () => raiz.querySelector('.aviso-error--servidor')?.remove(),
          5000,
        );
      } finally {
        raiz.querySelector('.estado-carga')?.remove();
      }

      await cargarContactos(raiz);
    }
  });
};

export const configurarContacto = (formulario) => {
  const mensajeExito = formulario.querySelector('#contacto-exito');
  const campos = [...formulario.elements].filter(esCampoValidable);
  const { telefono } = formulario.elements;
  const prefieroLlamada = formulario.elements.prefiero_llamada;
  const { mensaje } = formulario.elements;
  const actualizarContador = mensaje ? configurarContador(mensaje) : () => {};

  const actualizarTelefonoObligatorio = () => {
    telefono.required = prefieroLlamada.checked;
  };

  actualizarTelefonoObligatorio();

  prefieroLlamada.addEventListener('change', () => {
    actualizarTelefonoObligatorio();
    telefono.dataset.tocado = 'true';
    validarYMostrar(telefono);
  });

  campos.forEach((campo) => {
    campo.dataset.tocado = 'false';
    aplicarEstado(campo, null);

    campo.addEventListener('blur', () => {
      campo.dataset.tocado = 'true';
      validarTocados(campos);
    });

    campo.addEventListener('input', () => {
      if (campo.dataset.tocado === 'true') {
        validarTocados(campos);
      }
    });
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    mensajeExito.hidden = true;

    const errores = campos.filter((campo) => {
      campo.dataset.tocado = 'true';
      return validarYMostrar(campo) !== null;
    });

    if (errores.length > 0) {
      errores[0].focus();
      return;
    }

    const datos = new FormData(formulario);

    const cargando = true;
    try {
      if (cargando) {
        const cargaMsg = document.createElement('p');
        cargaMsg.textContent = 'Cargando...';
        cargaMsg.classList = 'estado-carga';
        formulario.append(cargaMsg);
      }
      await crear(COLECCION_MENSAJES, {
        nombre: datos.get('nombre').trim(),
        correo: datos.get('correo').trim().toLowerCase(),
        telefono: datos.get('telefono').trim() || null,
        prefiereLlamada: prefieroLlamada.checked,
        tipoMotivo: datos.get('tipo_motivo').trim(),
        motivo: datos.get('mensaje').trim(),
        fecha: new Date().toISOString(),
      });

      guardarRecordatorio(
        datos.get('nombre').trim(),
        datos.get('correo').trim().toLowerCase(),
      );

      formulario.reset();
      actualizarTelefonoObligatorio();
      actualizarContador();
      limpiar(campos);
      mensajeExito.textContent =
        'Hemos recibido tu motivo de contacto. Te responderemos lo antes posible.';
      mensajeExito.hidden = false;
    } catch (error) {
      if (formulario.querySelector('.aviso-error--servidor')) {
        return;
      }
      const errorMsg = document.createElement('p');
      errorMsg.classList = 'aviso-error--servidor';
      errorMsg.textContent = error;
      formulario.append(errorMsg);
      setTimeout(
        () => formulario.querySelector('.aviso-error--servidor')?.remove(),
        5000,
      );
    } finally {
      formulario.querySelector('.estado-carga')?.remove();
    }
  });

  formulario.addEventListener('input', () => {
    mensajeExito.hidden = true;
  });

  aplicarRecordatorio(formulario);
};
