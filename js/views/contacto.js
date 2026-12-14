const iconoAsistencia = new URL('../../assets/icons/asistencia.svg', import.meta.url).href;
const iconoSolicitudes = new URL('../../assets/icons/solicitudes.svg', import.meta.url).href;
const iconoVolver = new URL('../../assets/icons/volver.svg', import.meta.url).href;
import { configurarContacto } from '../contacto.js';

const crearParrafoError = (id) => {
  const parrafo = document.createElement('p');
  parrafo.className = 'campo__error';
  parrafo.id = id;
  parrafo.hidden = true;
  return parrafo;
};

const crearCampo = ({
  id,
  etiqueta,
  tipo = 'text',
  placeholder,
  autocomplete,
  maxlength,
  required = false,
}) => {
  const campo = document.createElement('div');
  campo.className = 'campo';

  const label = document.createElement('label');
  label.className = 'campo__etiqueta';
  label.htmlFor = id;
  label.textContent = etiqueta;

  const entrada = document.createElement('input');
  entrada.className = 'campo__entrada';
  entrada.id = id;
  entrada.name = id;
  entrada.type = tipo;
  entrada.placeholder = placeholder;
  entrada.autocomplete = autocomplete;
  entrada.maxLength = maxlength;
  entrada.setAttribute('aria-describedby', `error-${id}`);
  entrada.setAttribute('aria-invalid', 'false');
  entrada.required = required;

  campo.append(label, entrada, crearParrafoError(`error-${id}`));
  return campo;
};

export const crearVistaContacto = (usuario = null) => {
  const elemento = document.createElement('div');
  elemento.className = 'soporte';

  const cabecera = document.createElement('header');
  cabecera.className = 'soporte__cabecera';

  const titulo = document.createElement('h1');
  titulo.className = 'soporte__titulo';
  titulo.textContent = '¿Necesitas ayuda?';

  const texto = document.createElement('p');
  texto.className = 'soporte__texto';
  texto.textContent = 'Escríbenos y te responderemos lo antes posible.';

  cabecera.append(titulo, texto);

  const tarjeta = document.createElement('section');
  tarjeta.className = 'soporte__tarjeta';
  tarjeta.setAttribute('aria-labelledby', 'contacto-titulo');

  const encabezado = document.createElement('div');
  encabezado.className = 'soporte__encabezado';

  const icono = document.createElement('span');
  icono.className = 'soporte__icono';
  icono.ariaHidden = 'true';

  const iconoImg = document.createElement('img');
  iconoImg.src = iconoAsistencia;
  iconoImg.alt = '';

  icono.append(iconoImg);

  const tituloTarjeta = document.createElement('h2');
  tituloTarjeta.className = 'soporte__titulo-tarjeta';
  tituloTarjeta.id = 'contacto-titulo';
  tituloTarjeta.textContent = 'Contacta con el equipo';

  encabezado.append(icono, tituloTarjeta);

  const formulario = document.createElement('form');
  formulario.className = 'soporte__formulario';
  formulario.action = '#';
  formulario.method = 'post';
  formulario.id = 'formulario-contacto';
  formulario.noValidate = true;

  const preferencia = document.createElement('div');
  preferencia.className = 'soporte__preferencia';

  const casilla = document.createElement('input');
  casilla.className = 'soporte__preferencia-casilla';
  casilla.id = 'prefiero-llamada';
  casilla.name = 'prefiero_llamada';
  casilla.type = 'checkbox';

  const etiquetaPreferencia = document.createElement('label');
  etiquetaPreferencia.className = 'soporte__preferencia-texto';
  etiquetaPreferencia.htmlFor = 'prefiero-llamada';
  etiquetaPreferencia.textContent = 'Prefiero que me llaméis';

  preferencia.append(casilla, etiquetaPreferencia);

  const campoMotivo = document.createElement('div');
  campoMotivo.className = 'campo';

  const etiquetaMotivo = document.createElement('label');
  etiquetaMotivo.className = 'campo__etiqueta';
  etiquetaMotivo.htmlFor = 'tipo-motivo';
  etiquetaMotivo.textContent = 'Motivo del mensaje';

  const selectorMotivo = document.createElement('select');
  selectorMotivo.className = 'campo__entrada campo__entrada--select';
  selectorMotivo.id = 'tipo-motivo';
  selectorMotivo.name = 'tipo_motivo';
  selectorMotivo.setAttribute('aria-describedby', 'error-tipo-motivo');
  selectorMotivo.setAttribute('aria-invalid', 'false');
  selectorMotivo.required = true;

  for (const [valor, textoOpcion] of [
    ['', 'Selecciona un motivo'],
    ['Reportar problema app', 'Reportar problema app'],
    ['Propuesta de mejora', 'Propuesta de mejora'],
  ]) {
    const opcion = document.createElement('option');
    opcion.value = valor;
    opcion.textContent = textoOpcion;
    selectorMotivo.append(opcion);
  }

  campoMotivo.append(
    etiquetaMotivo,
    selectorMotivo,
    crearParrafoError('error-tipo-motivo'),
  );

  const campoMensaje = document.createElement('div');
  campoMensaje.className = 'campo';

  const cabeceraCampo = document.createElement('div');
  cabeceraCampo.className = 'campo__cabecera';

  const etiquetaMensaje = document.createElement('label');
  etiquetaMensaje.className = 'campo__etiqueta';
  etiquetaMensaje.htmlFor = 'mensaje';
  etiquetaMensaje.textContent = 'Motivo de contacto';

  const contador = document.createElement('span');
  contador.className = 'campo__contador';
  contador.id = 'contador-mensaje';
  contador.textContent = '0/500';

  cabeceraCampo.append(etiquetaMensaje, contador);

  const areaMensaje = document.createElement('textarea');
  areaMensaje.className = 'campo__entrada campo__entrada--area';
  areaMensaje.id = 'mensaje';
  areaMensaje.name = 'mensaje';
  areaMensaje.rows = 3;
  areaMensaje.minLength = 20;
  areaMensaje.maxLength = 500;
  areaMensaje.placeholder = 'Cuéntanos el motivo de tu consulta...';
  areaMensaje.dataset.contador = 'contador-mensaje';
  areaMensaje.setAttribute(
    'aria-describedby',
    'error-mensaje contador-mensaje',
  );
  areaMensaje.setAttribute('aria-invalid', 'false');
  areaMensaje.required = true;

  campoMensaje.append(
    cabeceraCampo,
    areaMensaje,
    crearParrafoError('error-mensaje'),
  );

  const botonEnviar = document.createElement('button');
  botonEnviar.className = 'boton boton--primario';
  botonEnviar.type = 'submit';
  botonEnviar.textContent = 'Enviar mensaje';

  const mensajeExito = document.createElement('p');
  mensajeExito.className = 'aviso-exito';
  mensajeExito.id = 'contacto-exito';
  mensajeExito.setAttribute('role', 'status');
  mensajeExito.hidden = true;

  formulario.append(
    crearCampo({
      id: 'nombre',
      etiqueta: 'Nombre completo',
      placeholder: 'Marta Sánchez',
      autocomplete: 'name',
      maxlength: 80,
      required: true,
    }),
    crearCampo({
      id: 'correo',
      etiqueta: 'Correo electrónico',
      tipo: 'email',
      placeholder: 'marta@correo.com',
      autocomplete: 'email',
      maxlength: 254,
      required: true,
    }),
    crearCampo({
      id: 'telefono',
      etiqueta: 'Teléfono',
      tipo: 'tel',
      placeholder: '612345678',
      autocomplete: 'tel',
      maxlength: 13,
    }),
    preferencia,
    campoMotivo,
    campoMensaje,
    botonEnviar,
    mensajeExito,
  );

  tarjeta.append(encabezado, formulario);

  const enlaces = document.createElement('div');
  enlaces.className = 'soporte__enlaces';

  const enlaceMensajes = document.createElement('a');
  enlaceMensajes.className = 'soporte__volver';
  enlaceMensajes.href = '#/mensajes';

  const iconoMensajes = document.createElement('img');
  iconoMensajes.src = iconoSolicitudes;
  iconoMensajes.alt = '';

  enlaceMensajes.append(iconoMensajes, 'Ver mensajes enviados');

  const enlaceInicio = document.createElement('a');
  enlaceInicio.className = 'soporte__volver';
  enlaceInicio.href = '#/';

  const iconoVolverImg = document.createElement('img');
  iconoVolverImg.src = iconoVolver;
  iconoVolverImg.alt = '';

  enlaceInicio.append(iconoVolverImg, 'Volver al inicio');

  if (usuario?.rol === 'admin') {
    enlaces.append(enlaceMensajes);
  }

  enlaces.append(enlaceInicio);

  elemento.append(cabecera, tarjeta, enlaces);

  configurarContacto(formulario);

  return elemento;
};
