import { actualizar } from '../almacen.js';
import {
  diaVisible,
  dosDigitos,
  isoFecha,
  textoFecha,
  tramosDe,
} from '../detalle-ptis.js';

const iconoVolverUrl = new URL(
  '../../assets/icons/volver.svg',
  import.meta.url,
).href;

const minutosDe = (hora) => {
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
};

const normalizarHora = (hora) => {
  const [horas, minutos] = hora.split(':');
  return `${Number(horas)}:${minutos}`;
};

export const crearVistaHorario = (ptisItem, rutinasVisibles = []) => {
  const elemento = document.createElement('div');
  elemento.className = 'horario-editor';

  const clonHorario = (horario) => JSON.parse(JSON.stringify(horario));

  let borrador = clonHorario(ptisItem.horario);
  const dias = Object.keys(ptisItem.horario);
  const visibleInicial = diaVisible(ptisItem.horario, new Date());
  let diaSeleccionado = visibleInicial.dia ?? dias[0];
  let modoEdicion = false;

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
  tituloBarra.textContent = 'Horario';

  const botonLapiz = document.createElement('button');
  botonLapiz.type = 'button';
  botonLapiz.className = 'editor-horario__lapiz';
  botonLapiz.setAttribute('aria-label', 'Editar tramos');

  const lapiz = document.createElement('span');
  lapiz.ariaHidden = 'true';
  lapiz.textContent = '✎';

  botonLapiz.append(lapiz);

  barra.append(volver, tituloBarra, botonLapiz);

  const tarjeta = document.createElement('div');
  tarjeta.className = 'horario';

  const cabeceraHorario = document.createElement('div');
  cabeceraHorario.className = 'horario__cabecera';

  const tituloHorario = document.createElement('h2');
  tituloHorario.className = 'horario__titulo';
  tituloHorario.textContent = 'Mi horario';

  const chipHoy = document.createElement('span');
  chipHoy.className = 'horario__chip';
  chipHoy.textContent = 'Hoy';

  cabeceraHorario.append(tituloHorario, chipHoy);

  const parrafoFecha = document.createElement('p');
  parrafoFecha.className = 'horario__fecha';

  const tiempoFecha = document.createElement('time');
  parrafoFecha.append(tiempoFecha);

  const semana = document.createElement('ol');
  semana.className = 'semana';
  semana.setAttribute('aria-label', 'Días laborables');

  const listaTramos = document.createElement('ol');
  listaTramos.className = 'tramos';
  listaTramos.setAttribute('aria-label', 'Tramos del día');

  const error = document.createElement('p');
  error.className = 'aviso-error';
  error.id = 'horario-error';
  error.setAttribute('role', 'alert');
  error.hidden = true;

  const exito = document.createElement('p');
  exito.className = 'aviso-exito';
  exito.id = 'horario-exito';
  exito.setAttribute('role', 'status');
  exito.hidden = true;
  exito.textContent = 'Horario guardado.';

  const acciones = document.createElement('div');
  acciones.className = 'editor-horario__acciones';

  const botonEditar = document.createElement('button');
  botonEditar.type = 'button';
  botonEditar.id = 'editar-tramos';
  botonEditar.className = 'boton boton--secundario';
  botonEditar.textContent = 'Editar tramos';

  const botonGuardar = document.createElement('button');
  botonGuardar.type = 'submit';
  botonGuardar.id = 'guardar-horario';
  botonGuardar.className = 'boton boton--primario';
  botonGuardar.textContent = 'Guardar cambios';

  const botonCancelar = document.createElement('button');
  botonCancelar.type = 'button';
  botonCancelar.id = 'cancelar-edicion';
  botonCancelar.className = 'boton boton--secundario';
  botonCancelar.textContent = 'Cancelar';

  acciones.append(botonEditar, botonGuardar, botonCancelar);

  const formularioAnadir = document.createElement('div');
  formularioAnadir.className = 'editor-horario__anadir';

  const entradaNuevaHora = document.createElement('input');
  entradaNuevaHora.type = 'time';
  entradaNuevaHora.id = 'nueva-hora';
  entradaNuevaHora.className = 'campo__entrada';
  entradaNuevaHora.setAttribute('aria-label', 'Hora del tramo nuevo');

  const botonAnadir = document.createElement('button');
  botonAnadir.type = 'button';
  botonAnadir.id = 'anadir-tramo';
  botonAnadir.className = 'boton boton--secundario';
  botonAnadir.textContent = 'Añadir tramo';

  formularioAnadir.append(entradaNuevaHora, botonAnadir);

  const formulario = document.createElement('form');
  formulario.className = 'solicitar__formulario';
  formulario.id = 'formulario-horario';
  formulario.noValidate = true;
  formulario.append(listaTramos, formularioAnadir, acciones, error, exito);

  tarjeta.append(cabeceraHorario, parrafoFecha, semana, formulario);

  const vistaPrevia = document.createElement('a');
  vistaPrevia.className = 'editor-horario__preview';
  vistaPrevia.href = `#/ptis/${ptisItem.id}`;

  const textosPrevia = document.createElement('span');
  textosPrevia.className = 'editor-horario__preview-textos';

  const tituloPrevia = document.createElement('span');
  tituloPrevia.textContent = 'Vista previa del alumnado';

  const subtituloPrevia = document.createElement('span');
  subtituloPrevia.textContent = 'Así verán estos tramos tus alumnos';

  textosPrevia.append(tituloPrevia, subtituloPrevia);
  vistaPrevia.append(textosPrevia);

  elemento.append(barra, tarjeta, vistaPrevia);

  const recogerDiaActual = () => {
    if (!modoEdicion) {
      return;
    }

    const dia = borrador[diaSeleccionado] ?? {};

    for (const entrada of listaTramos.querySelectorAll('[data-hora]')) {
      const { hora } = entrada.dataset;
      const valor = entrada.value.trim();

      if (valor) {
        dia[hora] = valor;
      } else {
        delete dia[hora];
      }
    }

    borrador[diaSeleccionado] = dia;
  };

  const pintar = () => {
    const visible = diaVisible(borrador, new Date());
    const esHoySeleccionado =
      diaSeleccionado === visible.dia && visible.esHoy;

    chipHoy.hidden = !esHoySeleccionado;

    const fechaDelDia = new Date();
    const diferenciaDias =
      ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'].indexOf(
        diaSeleccionado,
      ) - fechaDelDia.getDay();
    fechaDelDia.setDate(fechaDelDia.getDate() + diferenciaDias);
    tiempoFecha.dateTime = isoFecha(fechaDelDia);
    tiempoFecha.textContent = textoFecha(fechaDelDia);

    semana.replaceChildren();

    for (const dia of dias) {
      const elementoDia = document.createElement('li');
      elementoDia.className =
        dia === diaSeleccionado
          ? 'semana__dia semana__dia--activo'
          : 'semana__dia';

      const botonDia = document.createElement('button');
      botonDia.type = 'button';
      botonDia.className = 'semana__dia-boton';
      botonDia.dataset.dia = dia;
      botonDia.textContent = dia[0] === 'M' && dia !== 'Martes' ? 'X' : dia[0];

      if (dia === diaSeleccionado) {
        botonDia.setAttribute('aria-current', 'date');
      }

      botonDia.addEventListener('click', () => {
        recogerDiaActual();
        diaSeleccionado = dia;
        pintar();
      });

      elementoDia.append(botonDia);
      semana.append(elementoDia);
    }

    listaTramos.replaceChildren();
    const tramos = tramosDe(borrador[diaSeleccionado] ?? {});
    const ahora = new Date();
    const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
    let indiceActual = -1;

    tramos.forEach((tramo, indice) => {
      if (minutosDe(tramo.hora) <= minutosAhora) {
        indiceActual = indice;
      }
    });

    if (tramos.length === 0) {
      const vacio = document.createElement('p');
      vacio.className = 'horario__vacio';
      vacio.textContent = 'Sin tramos este día.';
      listaTramos.append(vacio);
    }

    for (const [indice, tramo] of tramos.entries()) {
      if (modoEdicion) {
        const fila = document.createElement('li');
        fila.className = 'editor-horario__fila-tramo';

        const horaTexto = document.createElement('span');
        horaTexto.className = 'editor-horario__editando-hora';
        horaTexto.textContent = tramo.hora;

        const entradaLugar = document.createElement('input');
        entradaLugar.className = 'campo__entrada editor-horario__celda';
        entradaLugar.type = 'text';
        entradaLugar.value = tramo.lugar;
        entradaLugar.dataset.hora = tramo.hora;
        entradaLugar.dataset.lugarHora = tramo.hora;
        entradaLugar.setAttribute('aria-label', `Lugar a las ${tramo.hora}`);

        const botonQuitar = document.createElement('button');
        botonQuitar.type = 'button';
        botonQuitar.className = 'boton boton--secundario editor-horario__quitar';
        botonQuitar.dataset.quitarHora = tramo.hora;
        botonQuitar.textContent = 'Quitar';

        botonQuitar.addEventListener('click', () => {
          recogerDiaActual();
          delete borrador[diaSeleccionado][tramo.hora];
          pintar();
        });

        fila.append(horaTexto, entradaLugar, botonQuitar);
        listaTramos.append(fila);
      } else {
        const elementoTramo = document.createElement('li');
        const esActual = indice === indiceActual && esHoySeleccionado;
        elementoTramo.className = esActual ? 'tramo tramo--actual' : 'tramo';

        if (esActual) {
          elementoTramo.setAttribute('aria-current', 'time');
        }

        const horaDiv = document.createElement('div');
        horaDiv.className = 'tramo__hora';

        const tiempoTramo = document.createElement('time');
        tiempoTramo.className = 'tramo__hora-inicio';
        const [horas, minutos] = tramo.hora.split(':');
        tiempoTramo.dateTime = `${dosDigitos(horas)}:${dosDigitos(minutos)}`;
        tiempoTramo.textContent = tramo.hora;

        const siguiente = tramos[indice + 1];
        const duracion = siguiente
          ? minutosDe(siguiente.hora) - minutosDe(tramo.hora)
          : 60;

        const duracionSpan = document.createElement('span');
        duracionSpan.className = 'tramo__duracion';
        duracionSpan.textContent = `${duracion} min`;

        horaDiv.append(tiempoTramo, duracionSpan);

        const actividad = document.createElement('div');
        actividad.className = 'tramo__actividad';

        const lugar = document.createElement('p');
        lugar.className = 'tramo__lugar';
        lugar.textContent = tramo.lugar;

        if (esActual) {
          const ahoraSpan = document.createElement('span');
          ahoraSpan.className = 'tramo__ahora';
          ahoraSpan.textContent = 'Ahora';
          lugar.append(ahoraSpan);
        }

        const rutinaDelTramo = rutinasVisibles.find(
          (rutina) =>
            minutosDe(rutina.hora) === minutosDe(tramo.hora) &&
            rutina.dias?.includes(diaSeleccionado),
        );

        if (rutinaDelTramo) {
          const insigniaRutina = document.createElement('span');
          insigniaRutina.className = 'tramo__rutina';
          insigniaRutina.textContent = 'Rutina';
          lugar.append(insigniaRutina);
        }

        actividad.append(lugar);
        elementoTramo.append(horaDiv, actividad);
        listaTramos.append(elementoTramo);
      }
    }

    botonEditar.hidden = modoEdicion;
    botonLapiz.hidden = modoEdicion;
    botonGuardar.hidden = !modoEdicion;
    botonCancelar.hidden = !modoEdicion;
    formularioAnadir.hidden = !modoEdicion;
  };

  const activarEdicion = () => {
    modoEdicion = true;
    pintar();
  };

  botonEditar.addEventListener('click', activarEdicion);
  botonLapiz.addEventListener('click', activarEdicion);

  botonCancelar.addEventListener('click', () => {
    borrador = clonHorario(ptisItem.horario);
    modoEdicion = false;
    error.hidden = true;
    pintar();
  });

  botonAnadir.addEventListener('click', () => {
    const horaCruda = entradaNuevaHora.value;
    error.hidden = true;

    if (!horaCruda) {
      return;
    }

    recogerDiaActual();
    const hora = normalizarHora(horaCruda);

    if (borrador[diaSeleccionado][hora] !== undefined) {
      error.textContent = 'Esa hora ya existe en el día.';
      error.hidden = false;
      return;
    }

    borrador[diaSeleccionado][hora] = '';
    entradaNuevaHora.value = '';
    pintar();
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    recogerDiaActual();
    error.hidden = true;
    exito.hidden = true;
    botonGuardar.disabled = true;

    try {
      await actualizar('ptis', ptisItem.id, { horario: borrador });
      modoEdicion = false;
      pintar();
      exito.hidden = false;
    } catch {
      error.textContent =
        'No se pudo guardar el horario. Inténtalo de nuevo más tarde.';
      error.hidden = false;
    } finally {
      botonGuardar.disabled = false;
    }
  });

  pintar();

  return elemento;
};
