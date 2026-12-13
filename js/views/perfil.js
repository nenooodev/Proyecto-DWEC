import { actualizar } from '../almacen.js';
import {
  UBICACIONES_GENERICAS,
  miAulaDe,
  resolverUbicacion,
} from '../ubicaciones.js';

const obtenerIniciales = (usuario) =>
  usuario
    .split(' ')
    .filter(Boolean)
    .map((palabra) => palabra[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const refrescarSesion = (usuarioActualizado) => {
  for (const almacenamiento of [sessionStorage, localStorage]) {
    const guardado = almacenamiento.getItem('usuario');

    if (guardado) {
      almacenamiento.setItem('usuario', JSON.stringify(usuarioActualizado));
    }
  }
};

const crearFormularioUbicacion = async (usuario) => {
  const formulario = document.createElement('form');
  formulario.className = 'perfil__formulario';

  const etiqueta = document.createElement('label');
  etiqueta.className = 'campo__etiqueta';
  etiqueta.htmlFor = 'ubicacion-usual';
  etiqueta.textContent = 'Ubicación usual';

  const entrada = document.createElement('select');
  entrada.className = 'campo__entrada';
  entrada.id = 'ubicacion-usual';
  entrada.name = 'ubicacionUsual';

  const opcionVacia = document.createElement('option');
  opcionVacia.value = '';
  opcionVacia.textContent = 'Selecciona una ubicación';
  entrada.append(opcionVacia);

  const miAula = miAulaDe(usuario);

  if (miAula) {
    const opcionMiAula = document.createElement('option');
    opcionMiAula.value = 'Mi aula';
    opcionMiAula.textContent = `Mi aula (${miAula})`;
    entrada.append(opcionMiAula);
  }

  for (const ubicacion of UBICACIONES_GENERICAS) {
    const opcion = document.createElement('option');
    opcion.value = ubicacion;
    opcion.textContent = ubicacion;
    entrada.append(opcion);
  }

  entrada.value =
    usuario.ubicacionUsual === miAula
      ? 'Mi aula'
      : (usuario.ubicacionUsual ?? '');

  const error = document.createElement('p');
  error.className = 'campo__error';
  error.id = 'perfil-error';
  error.setAttribute('role', 'alert');
  error.hidden = true;

  const botonGuardar = document.createElement('button');
  botonGuardar.type = 'submit';
  botonGuardar.className = 'boton boton--primario';
  botonGuardar.textContent = 'Guardar ubicación';

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    error.hidden = true;
    error.textContent = '';

    try {
      const actualizado = await actualizar('usuarios', usuario.id, {
        ubicacionUsual: resolverUbicacion(entrada.value, usuario),
      });
      refrescarSesion(actualizado);
    } catch {
      error.textContent = 'No se pudo guardar la ubicación usual.';
      error.hidden = false;
    }
  });

  formulario.append(etiqueta, entrada, error, botonGuardar);
  return formulario;
};

export const crearVistaPerfil = async (usuario) => {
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

  elemento.append(avatar, nombre, rol, lista);

  if (usuario.rol !== 'PTIS') {
    elemento.append(await crearFormularioUbicacion(usuario));
  }

  elemento.append(cerrarSesion);

  return elemento;
};
