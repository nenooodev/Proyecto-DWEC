const CLAVE_USUARIO = 'usuario';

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

const aplicarRestriccionSesion = () => {
  if (obtenerUsuario() || window.location.hash === '#/login') {
    return;
  }

  window.location.hash = '#/login';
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
