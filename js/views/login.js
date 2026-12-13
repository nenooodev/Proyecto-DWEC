import decoracionInferior from '../../assets/icons/decoracion-inferior.svg';
import decoracionSuperior from '../../assets/icons/decoracion-superior.svg';
import iconoOjo from '../../assets/icons/ojo-contrasena.svg';
import { configurarAcceso } from '../acceso.js';

const crearParrafoError = (id) => {
  const parrafo = document.createElement('p');
  parrafo.className = 'campo__error';
  parrafo.id = id;
  parrafo.hidden = true;
  return parrafo;
};

export const crearVistaLogin = () => {
  const elemento = document.createElement('div');
  elemento.className = 'login';

  const decoracionArriba = document.createElement('img');
  decoracionArriba.className =
    'login__decoracion login__decoracion--superior';
  decoracionArriba.src = decoracionSuperior;
  decoracionArriba.alt = '';
  decoracionArriba.ariaHidden = 'true';

  const decoracionAbajo = document.createElement('img');
  decoracionAbajo.className =
    'login__decoracion login__decoracion--inferior';
  decoracionAbajo.src = decoracionInferior;
  decoracionAbajo.alt = '';
  decoracionAbajo.ariaHidden = 'true';

  const cabecera = document.createElement('header');
  cabecera.className = 'login__cabecera';

  const titulo = document.createElement('h1');
  titulo.className = 'login__titulo';
  titulo.textContent = 'Inicia sesión';

  const texto = document.createElement('p');
  texto.className = 'login__texto';
  texto.textContent = 'Entra con tus credenciales de iPasen o iSéneca.';

  cabecera.append(titulo, texto);

  const tarjeta = document.createElement('section');
  tarjeta.className = 'login__tarjeta';
  tarjeta.setAttribute('aria-labelledby', 'acceso-titulo');

  const tituloTarjeta = document.createElement('h2');
  tituloTarjeta.className = 'login__titulo-tarjeta';
  tituloTarjeta.id = 'acceso-titulo';
  tituloTarjeta.textContent = 'Inicia sesión';

  const formulario = document.createElement('form');
  formulario.className = 'login__formulario';
  formulario.action = '#';
  formulario.method = 'post';
  formulario.id = 'formulario-acceso';
  formulario.noValidate = true;

  const mensajeError = document.createElement('p');
  mensajeError.className = 'aviso-error';
  mensajeError.id = 'acceso-error';
  mensajeError.setAttribute('role', 'alert');
  mensajeError.hidden = true;

  const campoUsuario = document.createElement('div');
  campoUsuario.className = 'campo';

  const etiquetaUsuario = document.createElement('label');
  etiquetaUsuario.className = 'campo__etiqueta';
  etiquetaUsuario.htmlFor = 'usuario';
  etiquetaUsuario.textContent = 'Usuario iPasen';

  const entradaUsuario = document.createElement('input');
  entradaUsuario.className = 'campo__entrada';
  entradaUsuario.id = 'usuario';
  entradaUsuario.name = 'usuario';
  entradaUsuario.type = 'text';
  entradaUsuario.placeholder = 'marta.sanchez';
  entradaUsuario.autocomplete = 'username';
  entradaUsuario.autocapitalize = 'none';
  entradaUsuario.spellcheck = false;
  entradaUsuario.enterKeyHint = 'next';
  entradaUsuario.minLength = 4;
  entradaUsuario.maxLength = 30;
  entradaUsuario.setAttribute('aria-describedby', 'error-usuario');
  entradaUsuario.setAttribute('aria-invalid', 'false');
  entradaUsuario.required = true;

  campoUsuario.append(
    etiquetaUsuario,
    entradaUsuario,
    crearParrafoError('error-usuario'),
  );

  const campoContrasena = document.createElement('div');
  campoContrasena.className = 'campo';

  const etiquetaContrasena = document.createElement('label');
  etiquetaContrasena.className = 'campo__etiqueta';
  etiquetaContrasena.htmlFor = 'contrasena';
  etiquetaContrasena.textContent = 'Contraseña';

  const caja = document.createElement('div');
  caja.className = 'campo__caja';

  const entradaContrasena = document.createElement('input');
  entradaContrasena.className = 'campo__entrada campo__entrada--icono';
  entradaContrasena.id = 'contrasena';
  entradaContrasena.name = 'contrasena';
  entradaContrasena.type = 'password';
  entradaContrasena.placeholder = '••••••••';
  entradaContrasena.autocomplete = 'current-password';
  entradaContrasena.enterKeyHint = 'done';
  entradaContrasena.minLength = 8;
  entradaContrasena.maxLength = 64;
  entradaContrasena.setAttribute('aria-describedby', 'error-contrasena');
  entradaContrasena.setAttribute('aria-invalid', 'false');
  entradaContrasena.required = true;

  const botonOjo = document.createElement('button');
  botonOjo.className = 'campo__boton-ojo';
  botonOjo.type = 'button';
  botonOjo.setAttribute('aria-label', 'Mostrar u ocultar contraseña');
  botonOjo.setAttribute('aria-pressed', 'false');

  const iconoOjoImg = document.createElement('img');
  iconoOjoImg.src = iconoOjo;
  iconoOjoImg.alt = '';

  botonOjo.append(iconoOjoImg);
  caja.append(entradaContrasena, botonOjo);
  campoContrasena.append(
    etiquetaContrasena,
    caja,
    crearParrafoError('error-contrasena'),
  );

  const recordar = document.createElement('div');
  recordar.className = 'login__recordar';

  const casilla = document.createElement('input');
  casilla.className = 'login__casilla';
  casilla.id = 'recordarme';
  casilla.name = 'recordarme';
  casilla.type = 'checkbox';

  const etiquetaRecordar = document.createElement('label');
  etiquetaRecordar.className = 'login__recordar-texto';
  etiquetaRecordar.htmlFor = 'recordarme';
  etiquetaRecordar.textContent = 'Recordarme en este dispositivo';

  recordar.append(casilla, etiquetaRecordar);

  const botonEnviar = document.createElement('button');
  botonEnviar.className = 'boton boton--primario';
  botonEnviar.type = 'submit';
  botonEnviar.textContent = 'Inicia sesión';

  formulario.append(
    mensajeError,
    campoUsuario,
    campoContrasena,
    recordar,
    botonEnviar,
  );
  tarjeta.append(tituloTarjeta, formulario);
  const enlaces = document.createElement('div');
  enlaces.className = 'login__enlaces';

  const enlaceContacto = document.createElement('a');
  enlaceContacto.className = 'login__volver';
  enlaceContacto.href = '#/contacto';
  enlaceContacto.textContent = 'Contacto con soporte';

  enlaces.append(enlaceContacto);
  elemento.append(decoracionArriba, decoracionAbajo, cabecera, tarjeta, enlaces);

  configurarAcceso(formulario);

  return elemento;
};
