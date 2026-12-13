const iconoAlerta = new URL('../../assets/icons/alerta.svg', import.meta.url).href;
const iconoAsistencia = new URL('../../assets/icons/asistencia.svg', import.meta.url).href;
const iconoHorario = new URL('../../assets/icons/horario.svg', import.meta.url).href;
const iconoRutinas = new URL('../../assets/icons/rutinas.svg', import.meta.url).href;
const iconoSolicitudes = new URL('../../assets/icons/solicitudes.svg', import.meta.url).href;
const iconoUsuarios = new URL('../../assets/icons/usuarios.svg', import.meta.url).href;

const crearIcono = (src) => {
  const contenedor = document.createElement('span');
  contenedor.className = 'acceso__icono';
  contenedor.ariaHidden = 'true';

  const imagen = document.createElement('img');
  imagen.src = src;
  imagen.alt = '';

  contenedor.append(imagen);
  return contenedor;
};

const crearAccesoPrincipal = ({ href, icono, titulo, texto }) => {
  const enlace = document.createElement('a');
  enlace.className = 'acceso acceso--principal acceso--ancho';
  enlace.href = href;

  const contenido = document.createElement('div');
  contenido.className = 'acceso__contenido';

  const parrafoTitulo = document.createElement('p');
  parrafoTitulo.className = 'acceso__titulo';
  parrafoTitulo.textContent = titulo;

  const parrafoTexto = document.createElement('p');
  parrafoTexto.className = 'acceso__texto';
  parrafoTexto.textContent = texto;

  contenido.append(parrafoTitulo, parrafoTexto);
  enlace.append(crearIcono(icono), contenido);
  return enlace;
};

const crearAccesoOpcion = ({ clase, href, icono, titulo }) => {
  const enlace = document.createElement('a');
  enlace.className = clase;
  enlace.href = href;

  const parrafoTitulo = document.createElement('p');
  parrafoTitulo.className = 'acceso__titulo';
  parrafoTitulo.textContent = titulo;

  enlace.append(crearIcono(icono), parrafoTitulo);
  return enlace;
};

const obtenerIniciales = (usuario) =>
  usuario
    .split(' ')
    .filter(Boolean)
    .map((palabra) => palabra[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const crearCabeceraPerfil = (usuario, modificador = '') => {
  const cabecera = document.createElement('div');
  cabecera.className = modificador
    ? `cabecera-perfil ${modificador}`
    : 'cabecera-perfil';

  const avatar = document.createElement('span');
  avatar.className = 'cabecera-perfil__avatar';
  avatar.ariaHidden = 'true';
  avatar.textContent = obtenerIniciales(usuario.usuario);

  const info = document.createElement('div');
  info.className = 'cabecera-perfil__info';

  const nombre = document.createElement('p');
  nombre.className = 'cabecera-perfil__nombre';
  nombre.textContent = `Hola, ${usuario.usuario}`;

  const rol = document.createElement('p');
  rol.className = 'cabecera-perfil__rol';
  rol.textContent = usuario.rol === 'PTIS' ? 'PTIS' : 'Alumno';

  info.append(nombre, rol);
  cabecera.append(avatar, info);

  return cabecera;
};

export const crearVistaInicioAlumno = (usuario) => {
  const elemento = document.createElement('div');

  const contenido = document.createElement('div');
  contenido.className = 'inicio';

  const titulo = document.createElement('h1');
  titulo.className = 'inicio__titulo';
  titulo.textContent = '¿En qué podemos ayudarte hoy?';

  const acciones = document.createElement('nav');
  acciones.className = 'acciones acciones--inicio';
  acciones.setAttribute('aria-label', 'Acciones principales');

  acciones.append(
    crearAccesoPrincipal({
      href: '#/solicitar',
      icono: iconoAsistencia,
      titulo: 'Solicitar asistencia',
      texto: 'Te acompañamos en el centro',
    }),
    crearAccesoOpcion({
      clase: 'acceso acceso--consulta',
      href: '#/ptis',
      icono: iconoUsuarios,
      titulo: 'Consultar PTIS',
    }),
    crearAccesoOpcion({
      clase: 'acceso acceso--urgente',
      href: '#/urgente',
      icono: iconoAlerta,
      titulo: 'Asistencia urgente',
    }),
  );

  contenido.append(titulo, acciones);
  elemento.append(crearCabeceraPerfil(usuario), contenido);
  return elemento;
};

export const crearVistaInicioPtis = (usuario) => {
  const elemento = document.createElement('div');

  const contenido = document.createElement('div');
  contenido.className = 'inicio-ptis';

  const titulo = document.createElement('h1');
  titulo.className = 'inicio-ptis__titulo';
  titulo.textContent = 'Tu día en el centro';

  const acciones = document.createElement('nav');
  acciones.className = 'acciones acciones--ptis';
  acciones.setAttribute('aria-label', 'Acciones del PTIS');

  acciones.append(
    crearAccesoPrincipal({
      href: '#/solicitudes',
      icono: iconoSolicitudes,
      titulo: 'Solicitudes recibidas',
      texto: 'Revisa las peticiones del alumnado',
    }),
    crearAccesoOpcion({
      clase: 'acceso acceso--opcion',
      href: '#/horario',
      icono: iconoHorario,
      titulo: 'Horario',
    }),
    crearAccesoOpcion({
      clase: 'acceso acceso--opcion',
      href: '#/rutinas',
      icono: iconoRutinas,
      titulo: 'Rutinas',
    }),
  );

  contenido.append(titulo, acciones);
  elemento.append(
    crearCabeceraPerfil(usuario, 'cabecera-perfil--ptis'),
    contenido,
  );
  return elemento;
};

export const crearVistaNoEncontrada = () => {
  const elemento = document.createElement('div');

  const titulo = document.createElement('h1');
  titulo.className = 'inicio__titulo';
  titulo.textContent = 'Página no encontrada';

  const texto = document.createElement('p');
  texto.textContent = 'Esta vista todavía no existe.';

  const enlace = document.createElement('a');
  enlace.href = '#/';
  enlace.textContent = 'Volver al inicio';

  elemento.append(titulo, texto, enlace);
  return elemento;
};
