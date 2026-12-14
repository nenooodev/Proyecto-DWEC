import { actualizar, obtenerUno } from '../almacen.js';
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

const crearFormularioHorario = async (usuario) => {
  let ptisItem;
  try {
    ptisItem = await obtenerUno('ptis', usuario.ptisId ?? usuario.id);
  } catch {
    ptisItem = null;
  }

  const habitual = ptisItem?.horarioHabitual ?? {
    dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'],
    desde: '08:00',
    hasta: '14:30',
  };

  const formulario = document.createElement('form');
  formulario.className = 'perfil__formulario';
  formulario.id = 'formulario-horario';
  formulario.noValidate = true;

  const grupoDias = document.createElement('fieldset');
  grupoDias.className = 'perfil__dias';

  const leyendaDias = document.createElement('legend');
  leyendaDias.className = 'campo__etiqueta';
  leyendaDias.textContent = 'Días laborables';
  grupoDias.append(leyendaDias);

  for (const dia of [
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
    'Domingo',
  ]) {
    const casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.name = 'dias';
    casilla.value = dia;
    casilla.id = `dia-${dia.toLowerCase()}`;
    casilla.checked = habitual.dias.includes(dia);

    const etiqueta = document.createElement('label');
    etiqueta.htmlFor = casilla.id;
    etiqueta.textContent = dia;

    const opcion = document.createElement('span');
    opcion.className = 'perfil__dia';
    opcion.append(casilla, etiqueta);
    grupoDias.append(opcion);
  }

  const crearCampoHora = (id, etiqueta, valor) => {
    const campo = document.createElement('div');
    campo.className = 'campo';

    const label = document.createElement('label');
    label.className = 'campo__etiqueta';
    label.htmlFor = id;
    label.textContent = etiqueta;

    const entrada = document.createElement('input');
    entrada.className = 'campo__entrada';
    entrada.id = id;
    entrada.name = id === 'horario-desde' ? 'desde' : 'hasta';
    entrada.type = 'time';
    entrada.value = valor;

    campo.append(label, entrada);
    return campo;
  };

  const campoDesde = crearCampoHora('horario-desde', 'Desde', habitual.desde);
  const campoHasta = crearCampoHora('horario-hasta', 'Hasta', habitual.hasta);

  const recordar = document.createElement('div');
  recordar.className = 'login__recordar';

  const casillaRecordatorio = document.createElement('input');
  casillaRecordatorio.className = 'login__casilla';
  casillaRecordatorio.id = 'recordatorio-activo';
  casillaRecordatorio.name = 'recordatorioActivo';
  casillaRecordatorio.type = 'checkbox';
  casillaRecordatorio.checked = ptisItem?.recordatorioActivo ?? true;

  const etiquetaRecordatorio = document.createElement('label');
  etiquetaRecordatorio.className = 'login__recordar-texto';
  etiquetaRecordatorio.htmlFor = 'recordatorio-activo';
  etiquetaRecordatorio.textContent = 'Recordarme si no hago check-in';

  recordar.append(casillaRecordatorio, etiquetaRecordatorio);

  const error = document.createElement('p');
  error.className = 'campo__error';
  error.id = 'horario-error';
  error.setAttribute('role', 'alert');
  error.hidden = true;

  const exito = document.createElement('p');
  exito.className = 'aviso-exito';
  exito.id = 'horario-exito';
  exito.setAttribute('role', 'status');
  exito.hidden = true;
  exito.textContent = 'Horario habitual guardado.';

  const botonGuardar = document.createElement('button');
  botonGuardar.type = 'submit';
  botonGuardar.className = 'boton boton--primario';
  botonGuardar.textContent = 'Guardar horario habitual';

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    error.hidden = true;
    error.textContent = '';
    exito.hidden = true;

    if (
      casillaRecordatorio.checked &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default'
    ) {
      try {
        await Notification.requestPermission();
      } catch {
        // Sin permiso, el recordatorio queda solo en pantalla.
      }
    }

    const dias = [
      ...formulario.querySelectorAll('input[name="dias"]:checked'),
    ].map((casilla) => casilla.value);

    try {
      await actualizar('ptis', ptisItem?.id ?? usuario.ptisId ?? usuario.id, {
        horarioHabitual: {
          dias,
          desde: formulario.elements.desde.value,
          hasta: formulario.elements.hasta.value,
        },
        recordatorioActivo: casillaRecordatorio.checked,
      });
      exito.hidden = false;
    } catch {
      error.textContent =
        'No se pudo guardar el horario habitual. Inténtalo de nuevo más tarde.';
      error.hidden = false;
    }
  });

  formulario.append(
    grupoDias,
    campoDesde,
    campoHasta,
    recordar,
    error,
    exito,
    botonGuardar,
  );

  return formulario;
};

export const crearVistaPerfil = async (usuario) => {
  const elemento = document.createElement('div');
  elemento.className = 'perfil';

  const nombreVisible = usuario.nombre ?? usuario.usuario;

  const avatar = document.createElement('span');
  avatar.className = 'perfil__avatar';
  avatar.ariaHidden = 'true';
  avatar.textContent = obtenerIniciales(nombreVisible);

  const nombre = document.createElement('h1');
  nombre.className = 'perfil__nombre';
  nombre.textContent = nombreVisible;

  const textoRol =
    usuario.rol === 'PTIS'
      ? 'PTIS'
      : usuario.rol === 'admin'
        ? 'Administrador'
        : usuario.rol === 'admin-centro'
          ? 'Admin del centro'
          : 'Alumno';

  const rol = document.createElement('p');
  rol.className = 'perfil__rol';
  rol.textContent = textoRol;

  const lista = document.createElement('dl');
  lista.className = 'perfil__datos';

  const filas = [
    ['Usuario', usuario.usuario],
    ['Correo', usuario.correo ?? 'Sin correo'],
    ['Rol', textoRol],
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
  } else {
    elemento.append(await crearFormularioHorario(usuario));
  }

  const seccionSoporte = document.createElement('section');
  seccionSoporte.className = 'perfil__soporte';
  seccionSoporte.setAttribute('aria-labelledby', 'soporte-titulo');

  const tituloSoporte = document.createElement('h2');
  tituloSoporte.className = 'perfil__soporte-titulo';
  tituloSoporte.id = 'soporte-titulo';
  tituloSoporte.textContent = 'Soporte';

  const enlaceSoporte = document.createElement('a');
  enlaceSoporte.className = 'perfil__soporte-enlace';
  enlaceSoporte.href = '#/contacto';
  enlaceSoporte.textContent = 'Contacta con soporte';

  seccionSoporte.append(tituloSoporte, enlaceSoporte);
  elemento.append(seccionSoporte);

  if (usuario.rol === 'admin' || usuario.rol === 'admin-centro') {
    const seccionAdmin = document.createElement('section');
    seccionAdmin.className = 'perfil__soporte';
    seccionAdmin.setAttribute('aria-labelledby', 'admin-titulo');

    const tituloAdmin = document.createElement('h2');
    tituloAdmin.className = 'perfil__soporte-titulo';
    tituloAdmin.id = 'admin-titulo';
    tituloAdmin.textContent = 'Administración';

    const enlaceAdmin = document.createElement('a');
    enlaceAdmin.className = 'perfil__soporte-enlace';
    enlaceAdmin.href = '#/admin';
    enlaceAdmin.setAttribute('aria-describedby', 'admin-titulo');
    enlaceAdmin.textContent = 'Registro de PTIS';

    seccionAdmin.append(tituloAdmin, enlaceAdmin);
    elemento.append(seccionAdmin);
  }

  elemento.append(cerrarSesion);

  return elemento;
};
