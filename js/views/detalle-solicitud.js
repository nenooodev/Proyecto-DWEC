import { actualizar } from '../almacen.js';

const iconoMotivo = new URL('../../assets/icons/motivo.svg', import.meta.url).href;
const iconoReloj = new URL('../../assets/icons/reloj.svg', import.meta.url).href;
const iconoUbicacion = new URL('../../assets/icons/ubicacion.svg', import.meta.url).href;
const iconoVolver = new URL('../../assets/icons/volver.svg', import.meta.url).href;

const obtenerIniciales = (nombre) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .map((palabra) => palabra[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const crearTarjetaDato = (etiqueta, claseDato) => {
  const tarjeta = document.createElement('div');
  tarjeta.className = 'tarjeta-dato';

  const dt = document.createElement('dt');
  dt.className = 'tarjeta-dato__etiqueta';
  dt.textContent = etiqueta;

  const dd = document.createElement('dd');
  if (claseDato) {
    dd.className = claseDato;
  }

  tarjeta.append(dt, dd);
  return { tarjeta, dd };
};

export const crearVistaDetalleSolicitud = (solicitud) => {
  const elemento = document.createElement('div');
  elemento.className = 'detalle-solicitud';

  const barra = document.createElement('div');
  barra.className = 'detalle-solicitud__barra';

  const volver = document.createElement('a');
  volver.className = 'barra-superior__volver';
  volver.href = '#/solicitudes';
  volver.setAttribute('aria-label', 'Volver a las solicitudes recibidas');

  const iconoVolverImg = document.createElement('img');
  iconoVolverImg.src = iconoVolver;
  iconoVolverImg.alt = '';

  volver.append(iconoVolverImg);
  barra.append(volver);

  const perfil = document.createElement('section');
  perfil.className = 'detalle-solicitud__perfil';
  perfil.setAttribute('aria-labelledby', 'nombre-solicitante');

  const avatar = document.createElement('span');
  avatar.className = 'detalle-solicitud__avatar';
  avatar.ariaHidden = 'true';
  avatar.textContent = obtenerIniciales(solicitud.alumno.nombre);

  const datos = document.createElement('div');
  datos.className = 'detalle-solicitud__datos';

  const nombre = document.createElement('h1');
  nombre.className = 'detalle-solicitud__nombre';
  nombre.id = 'nombre-solicitante';
  nombre.textContent = solicitud.alumno.nombre;

  datos.append(nombre);
  perfil.append(avatar, datos);

  const recibida = document.createElement('p');
  recibida.className = 'detalle-solicitud__recibida';

  const iconoRelojImg = document.createElement('img');
  iconoRelojImg.src = iconoReloj;
  iconoRelojImg.alt = '';

  const textoRecibida = document.createElement('span');
  const tiempo = document.createElement('time');
  tiempo.dateTime = solicitud.hora;
  tiempo.textContent = solicitud.hora;
  textoRecibida.append(' Recibida a las ', tiempo);

  recibida.append(iconoRelojImg, textoRecibida);

  const tarjetas = document.createElement('dl');
  tarjetas.className = 'detalle-solicitud__tarjetas';

  const tarjetaMotivo = crearTarjetaDato('Motivo', 'tarjeta-dato__motivo');

  const iconoMotivoSpan = document.createElement('span');
  iconoMotivoSpan.className = 'tarjeta-dato__icono';
  iconoMotivoSpan.ariaHidden = 'true';

  const iconoMotivoImg = document.createElement('img');
  iconoMotivoImg.src = iconoMotivo;
  iconoMotivoImg.alt = '';

  iconoMotivoSpan.append(iconoMotivoImg);

  const textosMotivo = document.createElement('div');
  textosMotivo.className = 'tarjeta-dato__textos';

  const tituloMotivo = document.createElement('p');
  tituloMotivo.className = 'tarjeta-dato__titulo';
  tituloMotivo.textContent = solicitud.titulo;

  textosMotivo.append(tituloMotivo);
  tarjetaMotivo.dd.append(iconoMotivoSpan, textosMotivo);
  tarjetas.append(tarjetaMotivo.tarjeta);

  const tarjetaObservacion = crearTarjetaDato(
    'Observación',
    'tarjeta-dato__parrafo',
  );
  tarjetaObservacion.dd.textContent =
    solicitud.observacion || 'Sin observación.';
  tarjetas.append(tarjetaObservacion.tarjeta);

  const tarjetaUbicacion = crearTarjetaDato('Ubicación', null);

  const lugar = document.createElement('p');
  lugar.className = 'tarjeta-dato__lugar';

  const iconoUbicacionImg = document.createElement('img');
  iconoUbicacionImg.src = iconoUbicacion;
  iconoUbicacionImg.alt = '';

  lugar.append(iconoUbicacionImg, solicitud.localizacion);
  tarjetaUbicacion.dd.append(lugar);
  tarjetas.append(tarjetaUbicacion.tarjeta);

  elemento.append(barra, perfil, recibida, tarjetas);

  if (solicitud.estado === 'resuelta') {
    const resuelta = document.createElement('p');
    resuelta.className = 'detalle-solicitud__resuelta';
    resuelta.textContent = 'Solicitud resuelta.';
    elemento.append(resuelta);
  } else {
    const acciones = document.createElement('div');
    acciones.className = 'acciones-detalle';
    acciones.setAttribute('role', 'group');
    acciones.setAttribute('aria-label', 'Acciones de la solicitud');

    const error = document.createElement('p');
    error.className = 'aviso-error';
    error.id = 'solicitud-error';
    error.setAttribute('role', 'alert');
    error.hidden = true;

    const botonResolver = document.createElement('button');
    botonResolver.type = 'button';
    botonResolver.id = 'resolver-solicitud';
    botonResolver.className =
      'acciones-detalle__boton acciones-detalle__boton--primario';
    botonResolver.textContent = 'Marcar como resuelta';

    botonResolver.addEventListener('click', async () => {
      botonResolver.disabled = true;
      error.hidden = true;

      try {
        await actualizar('solicitudes', solicitud.id, {
          estado: 'resuelta',
        });
        window.location.hash = '#/solicitudes';
      } catch {
        error.textContent =
          'No se pudo marcar como resuelta. Inténtalo de nuevo más tarde.';
        error.hidden = false;
        botonResolver.disabled = false;
      }
    });

    acciones.append(botonResolver);
    elemento.append(acciones, error);
  }

  return elemento;
};
