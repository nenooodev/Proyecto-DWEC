export const crearVistaPerfil = (usuario) => {
  const elemento = document.createElement('div');
  elemento.className = 'perfil';

  const titulo = document.createElement('h1');
  titulo.textContent = 'Perfil';

  const lista = document.createElement('dl');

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

  elemento.append(titulo, lista);
  return elemento;
};
