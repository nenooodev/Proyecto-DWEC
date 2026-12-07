const CLAVE_USUARIO = 'usuario';
const PAGINA_INICIO = 'index.html';
const PAGINA_LOGIN = 'login.html';

const obtenerUsuario = () => {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_USUARIO));
  } catch {
    return null;
  }
};

const nombrePagina = () => {
  const pagina = window.location.pathname.split('/').pop();
  return pagina === '' ? PAGINA_INICIO : pagina;
};

const esPaginaPublica = () => {
  const pagina = nombrePagina();
  return pagina === PAGINA_INICIO || pagina === PAGINA_LOGIN;
};

const obtenerIniciales = (nombre) => {
  const iniciales = nombre
    .replace(/[^a-z0-9]/gi, '')
    .slice(0, 2)
    .toUpperCase();

  return iniciales || 'IN';
};

const crearBotonSesion = () => {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'cabecera-perfil__sesion';
  return boton;
};

const actualizarCabecera = () => {
  const cabecera = document.querySelector('.cabecera-perfil');

  if (!cabecera) return;

  const usuario = obtenerUsuario();
  const avatar = cabecera.querySelector('.cabecera-perfil__avatar');
  const nombre = cabecera.querySelector('.cabecera-perfil__nombre');
  const rol = cabecera.querySelector('.cabecera-perfil__rol');

  if (usuario) {
    avatar.textContent = obtenerIniciales(usuario.usuario);
    nombre.textContent = `Hola, ${usuario.usuario}`;
    rol.textContent = usuario.rol === 'PTIS' ? 'PTIS' : 'Alumno';
  } else {
    avatar.textContent = 'IN';
    nombre.textContent = 'Hola, Invitado';
    rol.textContent = 'Invitado';
  }

  let boton = cabecera.querySelector('.cabecera-perfil__sesion');

  if (!boton) {
    boton = crearBotonSesion();
    cabecera.append(boton);
  }

  boton.textContent = usuario ? 'Salir' : 'Entrar';
  boton.setAttribute('aria-label', usuario ? 'Cerrar sesión' : 'Iniciar sesión');
  boton.dataset.accionSesion = usuario ? 'cerrar' : 'iniciar';
};

const crearModalInvitado = () => {
  const dialogo = document.createElement('dialog');
  dialogo.className = 'modal-sesion';
  dialogo.setAttribute('aria-labelledby', 'modal-sesion-titulo');

  const contenido = document.createElement('div');
  contenido.className = 'modal-sesion__contenido';

  const titulo = document.createElement('h2');
  titulo.className = 'modal-sesion__titulo';
  titulo.id = 'modal-sesion-titulo';
  titulo.textContent = 'Acceso restringido';

  const texto = document.createElement('p');
  texto.className = 'modal-sesion__texto';
  texto.textContent =
    'Esta página solo está disponible para usuarios registrados. Inicia sesión para continuar.';

  const acciones = document.createElement('div');
  acciones.className = 'modal-sesion__acciones';

  const enlaceLogin = document.createElement('a');
  enlaceLogin.className = 'boton boton--primario';
  enlaceLogin.href = PAGINA_LOGIN;
  enlaceLogin.textContent = 'Iniciar sesión';

  const enlaceInicio = document.createElement('a');
  enlaceInicio.className = 'boton boton--secundario';
  enlaceInicio.href = PAGINA_INICIO;
  enlaceInicio.textContent = 'Volver al inicio';

  acciones.append(enlaceLogin, enlaceInicio);
  contenido.append(titulo, texto, acciones);
  dialogo.append(contenido);

  return dialogo;
};

const mostrarModalInvitado = () => {
  if (document.querySelector('.modal-sesion')) return;

  const dialogo = crearModalInvitado();
  document.body.append(dialogo);
  dialogo.showModal();
  dialogo.addEventListener('cancel', (evento) => evento.preventDefault());
};

const aplicarRestriccionInvitado = () => {
  if (obtenerUsuario() || esPaginaPublica()) return;

  mostrarModalInvitado();
};

document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion-sesion]');

  if (!boton) return;

  if (boton.dataset.accionSesion === 'iniciar') {
    window.location.href = PAGINA_LOGIN;
    return;
  }

  sessionStorage.removeItem(CLAVE_USUARIO);
  actualizarCabecera();
  aplicarRestriccionInvitado();
});

actualizarCabecera();
aplicarRestriccionInvitado();
