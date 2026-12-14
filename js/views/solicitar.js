const iconoVolver = new URL(
  '../../assets/icons/volver.svg',
  import.meta.url,
).href;
import { crear } from '../almacen.js';
import {
  UBICACIONES_GENERICAS,
  miAulaDe,
  resolverUbicacion,
} from '../ubicaciones.js';

const CASOS = [
  'Ir al baño',
  'Ayuda con ropa',
  'Ayuda en desplazamiento',
  'Subir a ATECA',
];

const dosDigitos = (numero) => String(numero).padStart(2, '0');

const crearParrafoError = (id) => {
  const parrafo = document.createElement('p');
  parrafo.className = 'campo__error';
  parrafo.id = id;
  parrafo.hidden = true;
  return parrafo;
};

export const crearVistaSolicitar = async (usuario) => {
  const elemento = document.createElement('div');
  elemento.className = 'solicitar';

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
  titulo.textContent = 'Solicitar asistencia';

  barra.append(volver, titulo);

  const tarjeta = document.createElement('section');
  tarjeta.className = 'solicitar__tarjeta';
  tarjeta.setAttribute('aria-labelledby', 'solicitud-titulo');

  const tituloTarjeta = document.createElement('h2');
  tituloTarjeta.className = 'soporte__titulo-tarjeta';
  tituloTarjeta.id = 'solicitud-titulo';
  tituloTarjeta.textContent = '¿Qué necesitas?';

  const formulario = document.createElement('form');
  formulario.className = 'solicitar__formulario';
  formulario.id = 'formulario-solicitud';
  formulario.noValidate = true;

  const errorGeneral = document.createElement('p');
  errorGeneral.className = 'aviso-error';
  errorGeneral.id = 'solicitud-error';
  errorGeneral.setAttribute('role', 'alert');
  errorGeneral.hidden = true;

  const campoCaso = document.createElement('div');
  campoCaso.className = 'campo';

  const etiquetaCaso = document.createElement('label');
  etiquetaCaso.className = 'campo__etiqueta';
  etiquetaCaso.htmlFor = 'caso';
  etiquetaCaso.textContent = 'Caso general';

  const selectorCaso = document.createElement('select');
  selectorCaso.className = 'campo__entrada';
  selectorCaso.id = 'caso';
  selectorCaso.name = 'caso';
  selectorCaso.setAttribute('aria-describedby', 'error-caso');
  selectorCaso.setAttribute('aria-invalid', 'false');
  selectorCaso.required = true;

  const opcionVaciaCaso = document.createElement('option');
  opcionVaciaCaso.value = '';
  opcionVaciaCaso.textContent = 'Selecciona un caso';
  selectorCaso.append(opcionVaciaCaso);

  for (const caso of CASOS) {
    const opcion = document.createElement('option');
    opcion.value = caso;
    opcion.textContent = caso;
    selectorCaso.append(opcion);
  }

  const errorCaso = crearParrafoError('error-caso');
  campoCaso.append(etiquetaCaso, selectorCaso, errorCaso);

  const campoUbicacion = document.createElement('div');
  campoUbicacion.className = 'campo';

  const etiquetaUbicacion = document.createElement('label');
  etiquetaUbicacion.className = 'campo__etiqueta';
  etiquetaUbicacion.htmlFor = 'ubicacion-solicitud';
  etiquetaUbicacion.textContent = 'Ubicación';

  const selectorUbicacion = document.createElement('select');
  selectorUbicacion.className = 'campo__entrada';
  selectorUbicacion.id = 'ubicacion-solicitud';
  selectorUbicacion.name = 'ubicacion';
  selectorUbicacion.setAttribute(
    'aria-describedby',
    'error-ubicacion-solicitud',
  );
  selectorUbicacion.setAttribute('aria-invalid', 'false');

  const opcionDefecto = document.createElement('option');
  opcionDefecto.value = '';
  opcionDefecto.textContent = usuario.ubicacionUsual
    ? `Mi ubicación usual (${usuario.ubicacionUsual})`
    : 'Selecciona una ubicación';
  selectorUbicacion.append(opcionDefecto);

  const miAula = miAulaDe(usuario);

  if (miAula) {
    const opcionMiAula = document.createElement('option');
    opcionMiAula.value = 'Mi aula';
    opcionMiAula.textContent = `Mi aula (${miAula})`;
    selectorUbicacion.append(opcionMiAula);
  }

  for (const ubicacion of UBICACIONES_GENERICAS) {
    const opcion = document.createElement('option');
    opcion.value = ubicacion;
    opcion.textContent = ubicacion;
    selectorUbicacion.append(opcion);
  }

  const errorUbicacion = crearParrafoError('error-ubicacion-solicitud');
  campoUbicacion.append(etiquetaUbicacion, selectorUbicacion, errorUbicacion);

  const campoObservacion = document.createElement('div');
  campoObservacion.className = 'campo';

  const etiquetaObservacion = document.createElement('label');
  etiquetaObservacion.className = 'campo__etiqueta';
  etiquetaObservacion.htmlFor = 'observacion';
  etiquetaObservacion.textContent = 'Observación (opcional)';

  const areaObservacion = document.createElement('textarea');
  areaObservacion.className = 'campo__entrada campo__entrada--area';
  areaObservacion.id = 'observacion';
  areaObservacion.name = 'observacion';
  areaObservacion.rows = 3;
  areaObservacion.maxLength = 500;
  areaObservacion.placeholder =
    'Añade cualquier detalle que necesite saber el PTIS…';

  campoObservacion.append(etiquetaObservacion, areaObservacion);

  const botonEnviar = document.createElement('button');
  botonEnviar.type = 'submit';
  botonEnviar.className = 'boton boton--primario';
  botonEnviar.textContent = 'Enviar solicitud';

  const mensajeExito = document.createElement('p');
  mensajeExito.className = 'aviso-exito';
  mensajeExito.id = 'solicitud-exito';
  mensajeExito.setAttribute('role', 'status');
  mensajeExito.hidden = true;
  mensajeExito.textContent =
    'Solicitud enviada. Un PTIS del centro la recibirá enseguida.';

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    errorGeneral.hidden = true;
    errorGeneral.textContent = '';
    mensajeExito.hidden = true;
    errorCaso.hidden = true;
    errorUbicacion.hidden = true;

    const localizacion = resolverUbicacion(
      selectorUbicacion.value,
      usuario,
    );

    let valido = true;

    if (!selectorCaso.value) {
      errorCaso.textContent = 'Selecciona un caso general.';
      errorCaso.hidden = false;
      selectorCaso.setAttribute('aria-invalid', 'true');
      valido = false;
    }

    if (!localizacion) {
      errorUbicacion.textContent =
        'Selecciona una ubicación o configura tu ubicación usual en el perfil.';
      errorUbicacion.hidden = false;
      selectorUbicacion.setAttribute('aria-invalid', 'true');
      valido = false;
    }

    if (!valido) {
      return;
    }

    const ahora = new Date();

    try {
      await crear('solicitudes', {
        titulo: selectorCaso.value,
        observacion: areaObservacion.value.trim(),
        alumno: {
          nombre: usuario.nombre ?? usuario.usuario,
          foto: 'http://imagen.png',
        },
        alumnoId: usuario.id,
        localizacion,
        hora: `${dosDigitos(ahora.getHours())}:${dosDigitos(ahora.getMinutes())}`,
        urgente: false,
        estado: 'pendiente',
        fecha: ahora.toISOString(),
      });
      formulario.reset();
      mensajeExito.hidden = false;
    } catch {
      errorGeneral.textContent =
        'No se pudo enviar la solicitud. Inténtalo de nuevo más tarde.';
      errorGeneral.hidden = false;
    }
  });

  formulario.append(
    errorGeneral,
    campoCaso,
    campoUbicacion,
    campoObservacion,
    botonEnviar,
    mensajeExito,
  );
  tarjeta.append(tituloTarjeta, formulario);
  elemento.append(barra, tarjeta);

  return elemento;
};
