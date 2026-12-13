const CLAVE_USUARIO = 'usuario';
const PAGINA_LOGIN = 'login.html';

export const obtenerUsuario = () => {
  try {
    const guardado =
      sessionStorage.getItem(CLAVE_USUARIO) ??
      localStorage.getItem(CLAVE_USUARIO);

    return guardado ? JSON.parse(guardado) : null;
  } catch {
    return null;
  }
};

const nombrePagina = () => window.location.pathname.split('/').pop();

const esPaginaLogin = () => nombrePagina() === PAGINA_LOGIN;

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

export const actualizarCabecera = () => {
  const cabecera = document.querySelector('.cabecera-perfil');

  if (!cabecera) return;

  const usuario = obtenerUsuario();
  const avatar = cabecera.querySelector('.cabecera-perfil__avatar');
  const nombre = cabecera.querySelector('.cabecera-perfil__nombre');
  const rol = cabecera.querySelector('.cabecera-perfil__rol');

  let boton = cabecera.querySelector('.cabecera-perfil__sesion');

  if (!usuario) {
    boton?.remove();
    return;
  }

  avatar.textContent = obtenerIniciales(usuario.usuario);
  nombre.textContent = `Hola, ${usuario.usuario}`;
  rol.textContent = usuario.rol === 'PTIS' ? 'PTIS' : 'Alumno';

  if (!boton) {
    boton = crearBotonSesion();
    cabecera.append(boton);
  }

  boton.textContent = 'Salir';
  boton.setAttribute('aria-label', 'Cerrar sesión');
  boton.dataset.accionSesion = 'cerrar';
};

const aplicarRestriccionSesion = () => {
  if (
    obtenerUsuario() ||
    esPaginaLogin() ||
    window.location.hash === '#/login'
  ) {
    return;
  }

  if (document.querySelector('#vista')) {
    window.location.hash = '#/login';
    return;
  }

  window.location.href = PAGINA_LOGIN;
};

document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion-sesion]');

  if (!boton) {
    return;
  }

  sessionStorage.removeItem(CLAVE_USUARIO);
  localStorage.removeItem(CLAVE_USUARIO);
  actualizarCabecera();
  aplicarRestriccionSesion();
});

actualizarCabecera();
aplicarRestriccionSesion();
