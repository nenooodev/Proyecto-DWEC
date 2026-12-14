import { actualizar, borrar, crear, obtenerTodos } from '../almacen.js';

const iconoVolverUrl = new URL(
  '../../assets/icons/volver.svg',
  import.meta.url,
).href;

const DIAS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

const obtenerIniciales = (nombre) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .map((palabra) => palabra[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const crearParrafoError = (id) => {
  const parrafo = document.createElement('p');
  parrafo.className = 'campo__error';
  parrafo.id = id;
  parrafo.hidden = true;
  return parrafo;
};

const crearCampoTexto = ({
  id,
  etiqueta,
  tipo = 'text',
  placeholder,
  required = false,
  textarea = false,
}) => {
  const campo = document.createElement('div');
  campo.className = 'campo';

  const label = document.createElement('label');
  label.className = 'campo__etiqueta';
  label.htmlFor = id;
  label.textContent = etiqueta;

  const entrada = document.createElement(
    textarea ? 'textarea' : 'input',
  );
  entrada.className = textarea
    ? 'campo__entrada campo__entrada--area'
    : 'campo__entrada';
  entrada.id = id;
  entrada.name = id.replace('rutina-', '');
  entrada.placeholder = placeholder;
  entrada.required = required;

  if (!textarea) {
    entrada.type = tipo;
  } else {
    entrada.rows = 2;
    entrada.maxLength = 500;
  }

  campo.append(label, entrada, crearParrafoError(`error-${id}`));
  return { campo, entrada };
};

export const crearVistaRutinas = async (usuario) => {
  const ptisId = usuario.ptisId ?? usuario.id;

  const elemento = document.createElement('div');
  elemento.className = 'rutinas';

  const barra = document.createElement('header');
  barra.className = 'barra-superior';

  const volver = document.createElement('a');
  volver.className = 'barra-superior__volver';
  volver.href = '#/inicio-ptis';
  volver.setAttribute('aria-label', 'Volver al inicio del PTIS');

  const iconoVolverImg = document.createElement('img');
  iconoVolverImg.src = iconoVolverUrl;
  iconoVolverImg.alt = '';

  volver.append(iconoVolverImg);

  const tituloBarra = document.createElement('h1');
  tituloBarra.className = 'barra-superior__titulo';
  tituloBarra.textContent = 'Rutinas';

  const botonCrear = document.createElement('button');
  botonCrear.type = 'button';
  botonCrear.id = 'rutinas-crear';
  botonCrear.className = 'editor-horario__lapiz';
  botonCrear.setAttribute('aria-label', 'Crear rutina');
  botonCrear.textContent = '+';

  barra.append(volver, tituloBarra, botonCrear);

  const contenido = document.createElement('div');
  contenido.className = 'rutinas__contenido';

  const titulo = document.createElement('h2');
  titulo.className = 'rutinas__titulo';
  titulo.textContent = 'Rutinas del aula';

  const resumen = document.createElement('p');
  resumen.className = 'rutinas__resumen';
  resumen.id = 'rutinas-resumen';

  const filtros = document.createElement('div');
  filtros.className = 'filtros';
  filtros.setAttribute('role', 'group');
  filtros.setAttribute('aria-label', 'Filtrar rutinas');

  let filtro = 'todas';
  const listaRutinas = [];

  for (const [valor, texto] of [
    ['todas', 'Todas'],
    ['visibles', 'Visibles'],
    ['ocultas', 'Ocultas'],
  ]) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'filtros__boton';
    boton.dataset.filtro = valor;
    boton.setAttribute('aria-pressed', String(valor === filtro));
    boton.textContent = texto;
    boton.addEventListener('click', () => {
      filtro = valor;
      pintarRutinas();
    });
    filtros.append(boton);
    listaRutinas.push(boton);
  }

  const errorLista = document.createElement('p');
  errorLista.className = 'aviso-error';
  errorLista.id = 'rutinas-error';
  errorLista.setAttribute('role', 'alert');
  errorLista.hidden = true;

  const lista = document.createElement('ul');
  lista.className = 'rutinas__lista';

  const vacio = document.createElement('p');
  vacio.className = 'rutinas__vacio';
  vacio.id = 'rutinas-vacio';
  vacio.hidden = true;
  vacio.textContent = 'No tienes rutinas todavía.';

  const formulario = document.createElement('form');
  formulario.className = 'solicitar__tarjeta rutinas__formulario';
  formulario.id = 'formulario-rutina';
  formulario.noValidate = true;
  formulario.hidden = true;

  const tituloFormulario = document.createElement('h2');
  tituloFormulario.className = 'soporte__titulo-tarjeta';
  tituloFormulario.textContent = 'Nueva rutina';

  const campoTitulo = crearCampoTexto({
    id: 'rutina-titulo',
    etiqueta: 'Título',
    placeholder: 'Subir a ATECA',
    required: true,
  });

  const campoAlumno = crearCampoTexto({
    id: 'rutina-alumno',
    etiqueta: 'Alumno o caso implicado',
    placeholder: 'Juan Pérez Lara',
    required: true,
  });

  const campoDescripcion = crearCampoTexto({
    id: 'rutina-descripcion',
    etiqueta: 'Descripción',
    placeholder: 'Acompañar en el ascensor',
    textarea: true,
  });

  const grupoDias = document.createElement('fieldset');
  grupoDias.className = 'perfil__dias';

  const leyendaDias = document.createElement('legend');
  leyendaDias.className = 'campo__etiqueta';
  leyendaDias.textContent = 'Días de la semana';
  grupoDias.append(leyendaDias);

  for (const dia of DIAS) {
    const casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.name = 'dias';
    casilla.value = dia;
    casilla.id = `dia-${dia.toLowerCase()}`;

    const etiqueta = document.createElement('label');
    etiqueta.htmlFor = casilla.id;
    etiqueta.textContent = dia;

    const opcion = document.createElement('span');
    opcion.className = 'perfil__dia';
    opcion.append(casilla, etiqueta);
    grupoDias.append(opcion);
  }

  const campoHora = crearCampoTexto({
    id: 'rutina-hora',
    etiqueta: 'Hora',
    tipo: 'time',
    required: true,
  });

  const crearCasilla = (id, nombre, etiqueta, marcado) => {
    const contenedor = document.createElement('div');
    contenedor.className = 'login__recordar';

    const casilla = document.createElement('input');
    casilla.className = 'login__casilla';
    casilla.id = id;
    casilla.name = nombre;
    casilla.type = 'checkbox';
    casilla.checked = marcado;

    const label = document.createElement('label');
    label.className = 'login__recordar-texto';
    label.htmlFor = id;
    label.textContent = etiqueta;

    contenedor.append(casilla, label);
    return contenedor;
  };

  const casillaVisible = crearCasilla(
    'rutina-visible',
    'visible',
    'Visible en el horario del alumnado',
    true,
  );
  const casillaActiva = crearCasilla(
    'rutina-activa',
    'activa',
    'Rutina activa',
    true,
  );

  const errorFormulario = crearParrafoError('error-rutina');
  errorFormulario.id = 'rutina-error';

  const botonGuardar = document.createElement('button');
  botonGuardar.type = 'submit';
  botonGuardar.id = 'rutina-guardar';
  botonGuardar.className = 'boton boton--primario';
  botonGuardar.textContent = 'Crear rutina';

  const botonCancelarEdicion = document.createElement('button');
  botonCancelarEdicion.type = 'button';
  botonCancelarEdicion.id = 'rutina-cancelar';
  botonCancelarEdicion.className = 'boton boton--secundario';
  botonCancelarEdicion.textContent = 'Cancelar';

  const accionesFormulario = document.createElement('div');
  accionesFormulario.className = 'editor-horario__acciones';
  accionesFormulario.append(botonGuardar, botonCancelarEdicion);

  formulario.append(
    tituloFormulario,
    campoTitulo.campo,
    campoAlumno.campo,
    campoDescripcion.campo,
    grupoDias,
    campoHora.campo,
    casillaVisible,
    casillaActiva,
    errorFormulario,
    accionesFormulario,
  );

  const nota = document.createElement('p');
  nota.className = 'rutinas__nota';
  nota.textContent =
    'Las rutinas activas se añaden solas al horario del alumno.';

  contenido.append(
    titulo,
    resumen,
    filtros,
    errorLista,
    lista,
    vacio,
    formulario,
    nota,
  );
  elemento.append(barra, contenido);

  let rutinas = [];
  let editandoId = null;

  function pintarRutinas() {
    const activas = rutinas.filter((rutina) => rutina.activa).length;
    resumen.textContent = `${rutinas.length} ${rutinas.length === 1 ? 'rutina' : 'rutinas'} · ${activas} ${activas === 1 ? 'activa' : 'activas'}`;

    for (const boton of listaRutinas) {
      boton.setAttribute(
        'aria-pressed',
        String(boton.dataset.filtro === filtro),
      );
    }

    let visibles = rutinas;

    if (filtro === 'visibles') {
      visibles = rutinas.filter((rutina) => rutina.visible);
    } else if (filtro === 'ocultas') {
      visibles = rutinas.filter((rutina) => !rutina.visible);
    }

    lista.replaceChildren();

    for (const rutina of visibles) {
      const item = document.createElement('li');
      item.className = 'ficha-solicitud rutina-ficha';
      item.dataset.id = rutina.id;

      const avatar = document.createElement('span');
      avatar.className = 'ficha-solicitud__avatar';
      avatar.ariaHidden = 'true';
      avatar.textContent = obtenerIniciales(rutina.alumno);

      const detalle = document.createElement('div');
      detalle.className = 'ficha-solicitud__detalle';

      const nombreRutina = document.createElement('p');
      nombreRutina.className = 'ficha-solicitud__nombre';
      nombreRutina.textContent = rutina.titulo;

      const meta = document.createElement('p');
      meta.className = 'ficha-solicitud__motivo';
      meta.textContent = `${rutina.dias.join(', ')} · ${rutina.hora}`;

      const alumno = document.createElement('p');
      alumno.className = 'rutina-ficha__alumno';
      alumno.textContent = rutina.alumno;

      const insignias = document.createElement('p');
      insignias.className = 'rutina-ficha__insignias';

      const insigniaVisible = document.createElement('span');
      insigniaVisible.className = rutina.visible
        ? 'estado estado--dentro'
        : 'estado estado--fuera';
      insigniaVisible.textContent = rutina.visible ? 'Visible' : 'Oculta';

      const insigniaActiva = document.createElement('span');
      insigniaActiva.className = rutina.activa
        ? 'estado estado--dentro'
        : 'estado estado--fuera';
      insigniaActiva.textContent = rutina.activa ? 'Activa' : 'Inactiva';

      insignias.append(insigniaVisible, insigniaActiva);
      detalle.append(nombreRutina, meta, alumno, insignias);

      const interruptor = document.createElement('input');
      interruptor.type = 'checkbox';
      interruptor.className = 'rutina-ficha__interruptor';
      interruptor.checked = rutina.activa;
      interruptor.setAttribute(
        'aria-label',
        `Rutina activa: ${rutina.titulo}`,
      );
      interruptor.addEventListener('change', async () => {
        errorLista.hidden = true;

        try {
          await actualizar('rutinas', rutina.id, {
            activa: interruptor.checked,
          });
          await cargarRutinas();
        } catch {
          interruptor.checked = !interruptor.checked;
          errorLista.textContent =
            'No se pudo actualizar la rutina. Inténtalo de nuevo más tarde.';
          errorLista.hidden = false;
        }
      });

      const accionesFicha = document.createElement('div');
      accionesFicha.className = 'rutina-ficha__acciones';

      const botonEditar = document.createElement('button');
      botonEditar.type = 'button';
      botonEditar.className = 'boton boton--secundario boton--compacto';
      botonEditar.dataset.editar = rutina.id;
      botonEditar.textContent = 'Editar';

      const botonEliminar = document.createElement('button');
      botonEliminar.type = 'button';
      botonEliminar.className = 'boton boton--peligro boton--compacto';
      botonEliminar.dataset.eliminar = rutina.id;
      botonEliminar.textContent = 'Eliminar';

      accionesFicha.append(botonEditar, botonEliminar);

      item.append(avatar, detalle, interruptor, accionesFicha);
      lista.append(item);
    }

    vacio.hidden = visibles.length > 0;
  }
;

  async function cargarRutinas() {
    try {
      const todas = await obtenerTodos('rutinas');
      rutinas = todas.filter((rutina) => rutina.ptisId === ptisId);
      errorLista.hidden = true;
    } catch {
      rutinas = [];
      errorLista.textContent = 'No se pudieron cargar las rutinas.';
      errorLista.hidden = false;
    }

    pintarRutinas();
  }
;

  const abrirFormulario = (rutina = null) => {
    editandoId = rutina?.id ?? null;
    tituloFormulario.textContent = rutina ? 'Editar rutina' : 'Nueva rutina';
    botonGuardar.textContent = rutina ? 'Guardar cambios' : 'Crear rutina';

    campoTitulo.entrada.value = rutina?.titulo ?? '';
    campoAlumno.entrada.value = rutina?.alumno ?? '';
    campoDescripcion.entrada.value = rutina?.descripcion ?? '';
    campoHora.entrada.value = rutina?.hora ?? '';

    for (const casilla of formulario.querySelectorAll(
      'input[name="dias"]',
    )) {
      casilla.checked = rutina?.dias.includes(casilla.value) ?? false;
    }

    formulario.elements.visible.checked = rutina?.visible ?? true;
    formulario.elements.activa.checked = rutina?.activa ?? true;
    errorFormulario.hidden = true;
    formulario.hidden = false;
  };

  botonCrear.addEventListener('click', () => {
    abrirFormulario();
  });

  botonCancelarEdicion.addEventListener('click', () => {
    editandoId = null;
    formulario.hidden = true;
  });

  lista.addEventListener('click', async (evento) => {
    const botonEditar = evento.target.closest('[data-editar]');
    const botonEliminar = evento.target.closest('[data-eliminar]');

    if (botonEditar) {
      abrirFormulario(
        rutinas.find((rutina) => rutina.id === Number(botonEditar.dataset.editar)),
      );
      return;
    }

    if (botonEliminar) {
      const rutina = rutinas.find(
        (item) => item.id === Number(botonEliminar.dataset.eliminar),
      );

      if (!window.confirm(`¿Eliminar la rutina "${rutina.titulo}"?`)) {
        return;
      }

      try {
        await borrar('rutinas', rutina.id);
        await cargarRutinas();
      } catch {
        errorLista.textContent =
          'No se pudo eliminar la rutina. Inténtalo de nuevo más tarde.';
        errorLista.hidden = false;
      }
    }
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    errorFormulario.hidden = true;
    errorFormulario.textContent = '';

    const tituloValor = campoTitulo.entrada.value.trim();
    const alumnoValor = campoAlumno.entrada.value.trim();
    const horaValor = campoHora.entrada.value;
    const dias = [
      ...formulario.querySelectorAll('input[name="dias"]:checked'),
    ].map((casilla) => casilla.value);

    if (!tituloValor || !alumnoValor || dias.length === 0 || !horaValor) {
      errorFormulario.textContent =
        'Completa el título, el alumno, al menos un día y la hora.';
      errorFormulario.hidden = false;
      return;
    }

    const cuerpo = {
      ptisId,
      titulo: tituloValor,
      descripcion: campoDescripcion.entrada.value.trim(),
      alumno: alumnoValor,
      dias,
      hora: horaValor,
      visible: formulario.elements.visible.checked,
      activa: formulario.elements.activa.checked,
    };

    try {
      if (editandoId !== null) {
        await actualizar('rutinas', editandoId, cuerpo);
      } else {
        await crear('rutinas', cuerpo);
      }

      editandoId = null;
      formulario.hidden = true;
      await cargarRutinas();
    } catch {
      errorFormulario.textContent =
        'No se pudo guardar la rutina. Inténtalo de nuevo más tarde.';
      errorFormulario.hidden = false;
    }
  });

  await cargarRutinas();

  return elemento;
};
