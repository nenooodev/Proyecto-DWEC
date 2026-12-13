const obtenerIniciales = (usuario) =>
  usuario
    .split(' ')
    .filter(Boolean)
    .map((palabra) => palabra[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const crearVistaPerfil = (usuario) => {
  const elemento = document.createElement('div');
  elemento.className = 'perfil';

  const avatar = document.createElement('span');
  avatar.className = 'perfil__avatar';
  avatar.ariaHidden = 'true';
  avatar.textContent = obtenerIniciales(usuario.usuario);

  const nombre = document.createElement('h1');
  nombre.className = 'perfil__nombre';
  nombre.textContent = usuario.usuario;

  const rol = document.createElement('p');
  rol.className = 'perfil__rol';
  rol.textContent = usuario.rol === 'PTIS' ? 'PTIS' : 'Alumno';

  const lista = document.createElement('dl');
  lista.className = 'perfil__datos';

  const filas = [
    ['Usuario', usuario.usuario],
    ['Correo', usuario.correo ?? 'Sin correo'],
    ['Rol', usuario.rol === 'PTIS' ? 'PTIS' : 'Alumno'],
  ];

  for (const [etiqueta, valor] of filas) {
    const dt = document.createElement('dt');
    dt.textContent = etiqueta;

    const dd = document.createElement('dd');
    dd.textContent = valor;

    lista.append(dt, dd);
  }

  const cerrarSesion = document.createElement('button');
  cerrarSesion.type = 'button';
  cerrarSesion.className = 'boton boton--secundario perfil__cerrar';
  cerrarSesion.dataset.accionSesion = 'cerrar';
  cerrarSesion.textContent = 'Cerrar sesión';

  elemento.append(avatar, nombre, rol, lista, cerrarSesion);

  return elemento;
};
