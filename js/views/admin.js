const iconoVolver = new URL('../../assets/icons/volver.svg', import.meta.url).href;

import { checkUsuario } from '../acceso.js';
import { actualizar, borrar, crear, obtenerTodos } from '../almacen.js';

const FORMATO_USUARIO = /^[a-z]{7}[0-9]{3,4}$/;
const MENSAJE_FORMATO =
  'El usuario debe tener 7 letras minúsculas seguidas de 3 o 4 números.';

export const crearVistaAdmin = async (usuario) => {
  const esGlobal = usuario.rol === 'admin';
  const centroFijo = esGlobal ? null : (usuario.centro ?? null);
  let editandoId = null;
  let visibles = [];

  const elemento = document.createElement('div');
  elemento.className = 'admin';

  const barra = document.createElement('header');
  barra.className = 'barra-superior';

  const volver = document.createElement('a');
  volver.className = 'barra-superior__volver';
  volver.href = '#/perfil';
  volver.setAttribute('aria-label', 'Volver al perfil');

  const iconoVolverImg = document.createElement('img');
  iconoVolverImg.src = iconoVolver;
  iconoVolverImg.alt = '';

  volver.append(iconoVolverImg);

  const titulo = document.createElement('h1');
  titulo.className = 'barra-superior__titulo';
  titulo.textContent = 'Registro de PTIS';

  barra.append(volver, titulo);

  const error = document.createElement('p');
  error.className = 'aviso-error';
  error.id = 'admin-error';
  error.setAttribute('role', 'alert');
  error.hidden = true;

  const mostrarError = (mensaje) => {
    error.textContent = mensaje;
    error.hidden = false;
  };

  const crearCampoTexto = (id, etiqueta) => {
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
    entrada.type = 'text';
    entrada.required = true;

    campo.append(label, entrada);
    return { campo, entrada };
  };

  const formulario = document.createElement('form');
  formulario.className = 'admin__formulario';
  formulario.id = 'formulario-admin-ptis';
  formulario.noValidate = true;

  const { campo: campoNombre, entrada: entradaNombre } = crearCampoTexto(
    'admin-nombre',
    'Nombre del PTIS',
  );
  const { campo: campoCentro, entrada: entradaCentro } = crearCampoTexto(
    'admin-centro',
    'Centro',
  );

  if (centroFijo) {
    entradaCentro.value = centroFijo;
    entradaCentro.disabled = true;
  }

  const campoDisponibilidad = document.createElement('div');
  campoDisponibilidad.className = 'campo';

  const entradaDisponibilidad = document.createElement('input');
  entradaDisponibilidad.id = 'admin-disponibilidad';
  entradaDisponibilidad.name = 'admin-disponibilidad';
  entradaDisponibilidad.type = 'checkbox';
  entradaDisponibilidad.checked = true;

  const etiquetaDisponibilidad = document.createElement('label');
  etiquetaDisponibilidad.className = 'campo__etiqueta';
  etiquetaDisponibilidad.htmlFor = 'admin-disponibilidad';
  etiquetaDisponibilidad.textContent = 'Disponible en el centro';

  campoDisponibilidad.append(entradaDisponibilidad, etiquetaDisponibilidad);

  const campoCrearCuenta = document.createElement('div');
  campoCrearCuenta.className = 'campo';

  const entradaCrearCuenta = document.createElement('input');
  entradaCrearCuenta.id = 'admin-crear-cuenta';
  entradaCrearCuenta.name = 'admin-crear-cuenta';
  entradaCrearCuenta.type = 'checkbox';

  const etiquetaCrearCuenta = document.createElement('label');
  etiquetaCrearCuenta.className = 'campo__etiqueta';
  etiquetaCrearCuenta.htmlFor = 'admin-crear-cuenta';
  etiquetaCrearCuenta.textContent = 'Crear cuenta de acceso para este PTIS';

  campoCrearCuenta.append(entradaCrearCuenta, etiquetaCrearCuenta);

  const { campo: campoCuentaUsuario, entrada: entradaCuentaUsuario } =
    crearCampoTexto('admin-cuenta-usuario', 'Usuario de la cuenta PTIS');
  entradaCuentaUsuario.disabled = true;

  entradaCrearCuenta.addEventListener('change', () => {
    entradaCuentaUsuario.disabled = !entradaCrearCuenta.checked;
  });

  const botonEnviar = document.createElement('button');
  botonEnviar.type = 'submit';
  botonEnviar.className = 'boton boton--primario';
  botonEnviar.textContent = 'Añadir PTIS';

  formulario.append(
    campoNombre,
    campoCentro,
    campoDisponibilidad,
    campoCrearCuenta,
    campoCuentaUsuario,
    botonEnviar,
  );

  const tituloLista = document.createElement('h2');
  tituloLista.className = 'admin__titulo-lista';
  tituloLista.textContent = esGlobal ? 'PTIS de todos los centros' : `PTIS de ${centroFijo ?? 'tu centro'}`;

  const lista = document.createElement('ul');
  lista.className = 'admin__lista';
  lista.id = 'admin-lista-ptis';

  elemento.append(barra, error, formulario, tituloLista, lista);

  const crearFila = (ptisItem) => {
    const fila = document.createElement('li');
    fila.className = 'admin__fila';

    const datos = document.createElement('p');
    datos.className = 'admin__datos';
    datos.textContent = `${ptisItem.nombre} — ${ptisItem.centro ?? 'Centro desconocido'} — ${ptisItem.disponibilidad ? 'Disponible' : 'No disponible'}`;

    const acciones = document.createElement('div');
    acciones.className = 'admin__acciones';

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.className = 'boton boton--secundario';
    botonEditar.dataset.accion = 'editar';
    botonEditar.dataset.id = String(ptisItem.id);
    botonEditar.textContent = 'Editar';

    const botonBorrar = document.createElement('button');
    botonBorrar.type = 'button';
    botonBorrar.className = 'boton boton--secundario';
    botonBorrar.dataset.accion = 'borrar';
    botonBorrar.dataset.id = String(ptisItem.id);
    botonBorrar.textContent = 'Borrar';

    acciones.append(botonEditar, botonBorrar);
    fila.append(datos, acciones);
    return fila;
  };

  const cargar = async () => {
    let todos;

    try {
      todos = await obtenerTodos('ptis');
    } catch {
      mostrarError('No se pudieron cargar los PTIS.');
      return;
    }

    visibles = centroFijo
      ? todos.filter((ptisItem) => ptisItem.centro === centroFijo)
      : todos;
    lista.replaceChildren(...visibles.map(crearFila));
  };

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    error.hidden = true;

    const nombre = entradaNombre.value.trim();
    const centro = centroFijo ?? entradaCentro.value.trim();

    if (!nombre) {
      mostrarError('Escribe el nombre del PTIS.');
      entradaNombre.focus();
      return;
    }

    if (!centro) {
      mostrarError('Escribe el centro del PTIS.');
      entradaCentro.focus();
      return;
    }

    const quiereCuenta =
      editandoId === null && entradaCrearCuenta.checked;
    let cuentaUsuario = '';

    if (quiereCuenta) {
      cuentaUsuario = entradaCuentaUsuario.value.trim();

      if (!FORMATO_USUARIO.test(cuentaUsuario)) {
        mostrarError(MENSAJE_FORMATO);
        entradaCuentaUsuario.focus();
        return;
      }

      let existentes;

      try {
        existentes = await checkUsuario(cuentaUsuario);
      } catch {
        mostrarError('No se pudo comprobar el usuario. Inténtalo de nuevo.');
        return;
      }

      if (existentes.length > 0) {
        mostrarError('Ese usuario ya existe.');
        entradaCuentaUsuario.focus();
        return;
      }
    }

    const datos = {
      nombre,
      centro,
      disponibilidad: entradaDisponibilidad.checked,
    };

    let ptisCreado = null;

    try {
      if (editandoId === null) {
        ptisCreado = await crear('ptis', {
          ...datos,
          foto: 'http://imagen.png',
          horario: {},
        });
      } else {
        await actualizar('ptis', editandoId, datos);
      }
    } catch {
      mostrarError('No se pudo guardar el PTIS. Inténtalo de nuevo.');
      return;
    }

    if (quiereCuenta) {
      try {
        await crear('usuarios', {
          usuario: cuentaUsuario,
          nombre,
          rol: 'PTIS',
          ptisId: ptisCreado.id,
        });
      } catch {
        mostrarError('El PTIS se creó, pero no se pudo crear su cuenta.');
        editandoId = null;
        botonEnviar.textContent = 'Añadir PTIS';
        entradaCrearCuenta.disabled = false;
        formulario.reset();
        entradaCentro.value = centroFijo ?? '';
        entradaDisponibilidad.checked = true;
        entradaCuentaUsuario.disabled = true;
        await cargar();
        return;
      }
    }

    editandoId = null;
    botonEnviar.textContent = 'Añadir PTIS';
    entradaCrearCuenta.disabled = false;
    formulario.reset();
    entradaCentro.value = centroFijo ?? '';
    entradaDisponibilidad.checked = true;
    entradaCuentaUsuario.disabled = true;
    await cargar();
  });

  lista.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('[data-accion]');

    if (!boton) {
      return;
    }

    const id = Number(boton.dataset.id);
    const ptisItem = visibles.find((item) => item.id === id);

    if (!ptisItem) {
      return;
    }

    if (boton.dataset.accion === 'editar') {
      editandoId = id;
      entradaNombre.value = ptisItem.nombre;

      if (!centroFijo) {
        entradaCentro.value = ptisItem.centro ?? '';
      }

      entradaDisponibilidad.checked = ptisItem.disponibilidad === true;
      entradaCrearCuenta.checked = false;
      entradaCrearCuenta.disabled = true;
      entradaCuentaUsuario.value = '';
      entradaCuentaUsuario.disabled = true;
      botonEnviar.textContent = 'Guardar cambios';
      entradaNombre.focus();
      return;
    }

    if (boton.dataset.accion === 'borrar') {
      if (!window.confirm(`¿Borrar a ${ptisItem.nombre}?`)) {
        return;
      }

      try {
        await borrar('ptis', id);
      } catch {
        mostrarError('No se pudo borrar el PTIS.');
        return;
      }

      await cargar();
    }
  });

  let cargarAdmins = async () => {};

  if (esGlobal) {
    const seccionAdmins = document.createElement('section');
    seccionAdmins.className = 'admin__seccion-admins';

    const tituloAdmins = document.createElement('h2');
    tituloAdmins.className = 'admin__titulo-lista';
    tituloAdmins.textContent = 'Admins de centro';

    const formularioAdmin = document.createElement('form');
    formularioAdmin.className = 'admin__formulario';
    formularioAdmin.id = 'formulario-admin-centro';
    formularioAdmin.noValidate = true;

    const { campo: campoAdminNombre, entrada: entradaAdminNombre } =
      crearCampoTexto('admin-centro-nombre', 'Nombre del profesor');
    const { campo: campoAdminUsuario, entrada: entradaAdminUsuario } =
      crearCampoTexto('admin-centro-usuario', 'Usuario (7 letras + 3-4 números)');
    const { campo: campoAdminCentro, entrada: entradaAdminCentro } =
      crearCampoTexto('admin-centro-centro', 'Centro que administra');

    const botonAdmin = document.createElement('button');
    botonAdmin.type = 'submit';
    botonAdmin.className = 'boton boton--primario';
    botonAdmin.textContent = 'Designar admin de centro';

    formularioAdmin.append(
      campoAdminNombre,
      campoAdminUsuario,
      campoAdminCentro,
      botonAdmin,
    );

    const listaAdmins = document.createElement('ul');
    listaAdmins.className = 'admin__lista';
    listaAdmins.id = 'admin-admins-lista';

    seccionAdmins.append(tituloAdmins, formularioAdmin, listaAdmins);
    elemento.append(seccionAdmins);

    cargarAdmins = async () => {
      let usuarios;

      try {
        usuarios = await obtenerTodos('usuarios');
      } catch {
        mostrarError('No se pudieron cargar los admins de centro.');
        return;
      }

      const adminsCentro = usuarios.filter(
        (usuarioItem) => usuarioItem.rol === 'admin-centro',
      );

      listaAdmins.replaceChildren(
        ...adminsCentro.map((usuarioItem) => {
          const fila = document.createElement('li');
          fila.className = 'admin__fila';

          const datosAdmin = document.createElement('p');
          datosAdmin.className = 'admin__datos';
          datosAdmin.textContent = `${usuarioItem.nombre} — ${usuarioItem.centro ?? 'Centro desconocido'} — ${usuarioItem.usuario}`;

          const botonBorrarAdmin = document.createElement('button');
          botonBorrarAdmin.type = 'button';
          botonBorrarAdmin.className = 'boton boton--secundario';
          botonBorrarAdmin.dataset.accionAdmin = 'borrar';
          botonBorrarAdmin.dataset.id = String(usuarioItem.id);
          botonBorrarAdmin.textContent = 'Borrar';

          fila.append(datosAdmin, botonBorrarAdmin);
          return fila;
        }),
      );
    };

    formularioAdmin.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      error.hidden = true;

      const nombreAdmin = entradaAdminNombre.value.trim();
      const usuarioAdmin = entradaAdminUsuario.value.trim();
      const centroAdmin = entradaAdminCentro.value.trim();

      if (!FORMATO_USUARIO.test(usuarioAdmin)) {
        mostrarError(MENSAJE_FORMATO);
        entradaAdminUsuario.focus();
        return;
      }

      if (!nombreAdmin || !centroAdmin) {
        mostrarError('Completa el nombre y el centro del admin.');
        return;
      }

      let existentes;

      try {
        existentes = await checkUsuario(usuarioAdmin);
      } catch {
        mostrarError('No se pudo comprobar el usuario. Inténtalo de nuevo.');
        return;
      }

      if (existentes.length > 0) {
        mostrarError('Ese usuario ya existe.');
        entradaAdminUsuario.focus();
        return;
      }

      try {
        await crear('usuarios', {
          usuario: usuarioAdmin,
          nombre: nombreAdmin,
          rol: 'admin-centro',
          centro: centroAdmin,
        });
      } catch {
        mostrarError('No se pudo guardar el admin de centro.');
        return;
      }

      formularioAdmin.reset();
      await cargarAdmins();
    });

    listaAdmins.addEventListener('click', async (evento) => {
      const boton = evento.target.closest('[data-accion-admin="borrar"]');

      if (!boton) {
        return;
      }

      if (!window.confirm('¿Borrar este admin de centro?')) {
        return;
      }

      try {
        await borrar('usuarios', Number(boton.dataset.id));
      } catch {
        mostrarError('No se pudo borrar el admin de centro.');
        return;
      }

      await cargarAdmins();
    });
  }

  await cargar();
  await cargarAdmins();

  return elemento;
};
