const CLAVE_USUARIO = 'usuario';
const PAGINA_LOGIN = 'index.html';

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

const esPaginaLogin = () => nombrePagina() === 'login.html';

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
  aplicarRestriccionSesion();
});

aplicarRestriccionSesion();
