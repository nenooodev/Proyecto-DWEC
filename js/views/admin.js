const iconoVolver = new URL('../../assets/icons/volver.svg', import.meta.url).href;

import { actualizar, borrar, crear, obtenerTodos } from '../almacen.js';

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

  const botonEnviar = document.createElement('button');
  botonEnviar.type = 'submit';
  botonEnviar.className = 'boton boton--primario';
  botonEnviar.textContent = 'Añadir PTIS';

  formulario.append(campoNombre, campoCentro, campoDisponibilidad, botonEnviar);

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

    const datos = {
      nombre,
      centro,
      disponibilidad: entradaDisponibilidad.checked,
    };

    try {
      if (editandoId === null) {
        await crear('ptis', {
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

    editandoId = null;
    botonEnviar.textContent = 'Añadir PTIS';
    formulario.reset();
    entradaCentro.value = centroFijo ?? '';
    entradaDisponibilidad.checked = true;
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

  await cargar();

  return elemento;
};
