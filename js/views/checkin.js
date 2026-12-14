import { actualizar, obtenerUno } from '../almacen.js';
import { esMomentoDeRecordar } from '../recordatorio.js';

const obtenerIniciales = (usuario) =>
  usuario
    .split(' ')
    .filter(Boolean)
    .map((palabra) => palabra[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const crearVistaCheckin = async (usuario) => {
  let ptisItem = null;

  try {
    ptisItem = await obtenerUno('ptis', usuario.ptisId ?? usuario.id);
  } catch {
    ptisItem = null;
  }

  if (ptisItem?.disponibilidad) {
    return { redireccion: '#/inicio-ptis' };
  }

  const elemento = document.createElement('div');
  elemento.className = 'checkin';

  const fechaTexto = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const fecha = document.createElement('p');
  fecha.className = 'checkin__fecha';
  fecha.textContent = fechaTexto[0].toUpperCase() + fechaTexto.slice(1);

  const nombreVisible = usuario.nombre ?? usuario.usuario;

  const avatar = document.createElement('span');
  avatar.className = 'checkin__avatar';
  avatar.ariaHidden = 'true';
  avatar.textContent = obtenerIniciales(nombreVisible);

  const nombre = document.createElement('h1');
  nombre.className = 'checkin__nombre';
  nombre.textContent = nombreVisible;

  const rol = document.createElement('p');
  rol.className = 'checkin__rol';
  rol.textContent = 'PTIS';

  const estado = document.createElement('span');
  estado.className = 'estado estado--fuera';
  estado.textContent = 'Fuera del centro';

  const tarjeta = document.createElement('section');
  tarjeta.className = 'checkin__tarjeta';
  tarjeta.setAttribute('aria-labelledby', 'checkin-titulo');

  const titulo = document.createElement('h2');
  titulo.className = 'checkin__titulo';
  titulo.id = 'checkin-titulo';
  titulo.textContent = 'No estás en el centro';

  const texto = document.createElement('p');
  texto.className = 'checkin__texto';
  texto.textContent = 'Haz check-in para empezar a recibir solicitudes.';

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'checkin__boton';
  boton.disabled = ptisItem === null;

  const iconoBoton = document.createElement('span');
  iconoBoton.className = 'checkin__boton-icono';
  iconoBoton.ariaHidden = 'true';
  iconoBoton.textContent = '✓';

  const textoBoton = document.createElement('span');
  textoBoton.textContent = 'Check-in';

  boton.append(iconoBoton, textoBoton);

  const nota = document.createElement('p');
  nota.className = 'checkin__nota';
  nota.textContent = 'Tu disponibilidad se activará al instante.';

  tarjeta.append(titulo, texto, boton, nota);

  const error = document.createElement('p');
  error.className = 'checkin__error';
  error.id = 'checkin-error';
  error.setAttribute('role', 'alert');
  error.hidden = ptisItem !== null;

  if (!ptisItem) {
    error.textContent = 'No se pudo cargar tu jornada.';
  }

  if (ptisItem) {
    boton.addEventListener('click', async () => {
      boton.disabled = true;
      error.hidden = true;

      try {
        await actualizar('ptis', ptisItem.id, { disponibilidad: true });
        window.location.hash = '#/inicio-ptis';
      } catch {
        error.textContent =
          'No se pudo hacer check-in. Inténtalo de nuevo más tarde.';
        error.hidden = false;
        boton.disabled = false;
      }
    });
  }

  const aviso = document.createElement('p');
  aviso.className = 'checkin__recordatorio';
  aviso.id = 'checkin-aviso';
  aviso.setAttribute('role', 'alert');
  aviso.hidden = true;

  elemento.append(fecha, avatar, nombre, rol, estado, tarjeta, aviso, error);

  let yaNotificado = false;

  const pintarAviso = () => {
    const toca = esMomentoDeRecordar(new Date(), ptisItem);
    aviso.hidden = !toca;

    if (!toca) {
      yaNotificado = false;
      return;
    }

    aviso.textContent = 'Aún no has hecho check-in en tu horario habitual.';

    if (!yaNotificado) {
      yaNotificado = true;

      try {
        if (globalThis.Notification?.permission === 'granted') {
          new Notification('Recordatorio de check-in', {
            body: 'Aún no has hecho check-in en tu horario habitual.',
            tag: 'recordatorio-checkin',
          });
        }
      } catch {
        // Sin notificaciones disponibles, el aviso en pantalla sigue visible.
      }
    }
  };

  pintarAviso();
  const intervalo = setInterval(pintarAviso, 60000);

  return {
    elemento,
    desmontar: () => {
      clearInterval(intervalo);
    },
  };
};
