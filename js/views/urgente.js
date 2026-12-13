const iconoAlerta = new URL(
  '../../assets/icons/alerta.svg',
  import.meta.url,
).href;
const iconoVolver = new URL(
  '../../assets/icons/volver.svg',
  import.meta.url,
).href;
import { crear } from '../almacen.js';
import { resolverUbicacion } from '../ubicaciones.js';

const SEGUNDOS_CUENTA_ATRAS = 5;

const dosDigitos = (numero) => String(numero).padStart(2, '0');

export const crearVistaUrgente = (usuario) => {
  const elemento = document.createElement('div');
  elemento.className = 'urgente';

  const barra = document.createElement('header');
  barra.className = 'barra-superior';

  const volver = document.createElement('a');
  volver.className = 'barra-superior__volver';
  volver.href = '#/';
  volver.setAttribute('aria-label', 'Volver al inicio');

  const iconoVolverImg = document.createElement('img');
  iconoVolverImg.src = iconoVolver;
  iconoVolverImg.alt = '';

  volver.append(iconoVolverImg);

  const titulo = document.createElement('h1');
  titulo.className = 'barra-superior__titulo';
  titulo.textContent = 'Asistencia urgente';

  barra.append(volver, titulo);

  const tarjeta = document.createElement('section');
  tarjeta.className = 'solicitar__tarjeta';

  const textoTarjeta = document.createElement('p');
  textoTarjeta.textContent =
    'Si necesitas ayuda inmediata, se avisará a todos los PTIS que estén en el centro.';

  const botonAbrir = document.createElement('button');
  botonAbrir.type = 'button';
  botonAbrir.id = 'urgente-abrir';
  botonAbrir.className = 'boton boton--primario';
  botonAbrir.textContent = 'Enviar ayuda urgente';

  const error = document.createElement('p');
  error.className = 'aviso-error';
  error.id = 'urgente-error';
  error.setAttribute('role', 'alert');
  error.hidden = true;

  const exito = document.createElement('p');
  exito.className = 'aviso-exito';
  exito.id = 'urgente-exito';
  exito.setAttribute('role', 'status');
  exito.hidden = true;
  exito.textContent =
    'Ayuda urgente enviada. Un PTIS del centro la recibirá enseguida.';

  tarjeta.append(textoTarjeta, botonAbrir, error, exito);

  const dialogo = document.createElement('dialog');
  dialogo.className = 'modal-urgente';
  dialogo.id = 'urgente-dialogo';
  dialogo.setAttribute('aria-labelledby', 'urgente-titulo');

  const contenidoDialogo = document.createElement('div');
  contenidoDialogo.className = 'modal-urgente__contenido';

  const icono = document.createElement('span');
  icono.className = 'modal-urgente__icono';
  icono.ariaHidden = 'true';

  const iconoImg = document.createElement('img');
  iconoImg.src = iconoAlerta;
  iconoImg.alt = '';

  icono.append(iconoImg);

  const eyebrow = document.createElement('p');
  eyebrow.className = 'modal-urgente__eyebrow';
  eyebrow.textContent = 'ASISTENCIA URGENTE';

  const tituloDialogo = document.createElement('h2');
  tituloDialogo.className = 'modal-urgente__titulo';
  tituloDialogo.id = 'urgente-titulo';
  tituloDialogo.textContent = '¿Enviar una solicitud urgente?';

  const textoDialogo = document.createElement('p');
  textoDialogo.className = 'modal-urgente__texto';
  textoDialogo.textContent =
    'Se avisará al instante a todos los PTIS que estén en el centro. Úsalo solo si necesitas ayuda inmediata.';

  const cuenta = document.createElement('div');
  cuenta.className = 'modal-urgente__cuenta';

  const numeroCuenta = document.createElement('span');
  numeroCuenta.className = 'modal-urgente__numero';
  numeroCuenta.id = 'urgente-cuenta';
  numeroCuenta.textContent = String(SEGUNDOS_CUENTA_ATRAS);

  const textosCuenta = document.createElement('div');

  const textoEnvio = document.createElement('p');
  textoEnvio.className = 'modal-urgente__texto-cuenta';
  textoEnvio.textContent = 'Enviando automáticamente';

  const textoSegundos = document.createElement('p');
  textoSegundos.className = 'modal-urgente__texto';
  const segundosSpan = document.createElement('span');
  segundosSpan.id = 'urgente-segundos';
  segundosSpan.textContent = String(SEGUNDOS_CUENTA_ATRAS);
  textoSegundos.append('en ', segundosSpan, ' segundos');

  textosCuenta.append(textoEnvio, textoSegundos);
  cuenta.append(numeroCuenta, textosCuenta);

  const botonEnviar = document.createElement('button');
  botonEnviar.type = 'button';
  botonEnviar.id = 'urgente-enviar';
  botonEnviar.className = 'modal-urgente__enviar';
  botonEnviar.textContent = 'Enviar ahora';

  const botonCancelar = document.createElement('button');
  botonCancelar.type = 'button';
  botonCancelar.id = 'urgente-cancelar';
  botonCancelar.className = 'modal-urgente__cancelar';
  botonCancelar.textContent = 'Cancelar';

  contenidoDialogo.append(
    icono,
    eyebrow,
    tituloDialogo,
    textoDialogo,
    cuenta,
    botonEnviar,
    botonCancelar,
  );
  dialogo.append(contenidoDialogo);
  elemento.append(barra, tarjeta, dialogo);

  let intervalo = null;
  let segundos = SEGUNDOS_CUENTA_ATRAS;
  let contextoAudio = null;

  const emitirPitido = () => {
    try {
      contextoAudio ??= new AudioContext();
      const oscilador = contextoAudio.createOscillator();
      const ganancia = contextoAudio.createGain();
      oscilador.frequency.value = 880;
      oscilador.connect(ganancia);
      ganancia.connect(contextoAudio.destination);
      oscilador.start();
      oscilador.stop(contextoAudio.currentTime + 0.15);
    } catch {
      // Sin audio disponible, la cuenta atrás sigue igual.
    }
  };

  const emitirAviso = () => {
    emitirPitido();
    navigator.vibrate?.(200);
  };

  const detenerCuenta = () => {
    if (intervalo !== null) {
      clearInterval(intervalo);
      intervalo = null;
    }
  };

  const cerrarDialogo = () => {
    if (dialogo.open) {
      dialogo.close();
    }
  };

  const enviar = async () => {
    detenerCuenta();
    cerrarDialogo();

    const ahora = new Date();

    try {
      await crear('solicitudes', {
        titulo: 'Asistencia urgente',
        observacion: '',
        alumno: { nombre: usuario.usuario, foto: 'http://imagen.png' },
        alumnoId: usuario.id,
        localizacion: resolverUbicacion('', usuario),
        hora: `${dosDigitos(ahora.getHours())}:${dosDigitos(ahora.getMinutes())}`,
        urgente: true,
        estado: 'pendiente',
        fecha: ahora.toISOString(),
      });
      exito.hidden = false;
    } catch {
      error.textContent =
        'No se pudo enviar la ayuda urgente. Inténtalo de nuevo más tarde.';
      error.hidden = false;
    }
  };

  botonAbrir.addEventListener('click', () => {
    if (!resolverUbicacion('', usuario)) {
      error.textContent =
        'Configura tu ubicación usual en el perfil para enviar una ayuda urgente.';
      error.hidden = false;
      return;
    }

    error.hidden = true;
    exito.hidden = true;
    segundos = SEGUNDOS_CUENTA_ATRAS;
    numeroCuenta.textContent = String(segundos);
    segundosSpan.textContent = String(segundos);

    try {
      dialogo.showModal();
    } catch {
      // El diálogo ya estaba abierto o el entorno no lo soporta.
    }

    emitirAviso();
    detenerCuenta();
    intervalo = setInterval(() => {
      segundos -= 1;
      emitirAviso();
      numeroCuenta.textContent = String(Math.max(segundos, 0));
      segundosSpan.textContent = String(Math.max(segundos, 0));

      if (segundos <= 0) {
        enviar();
      }
    }, 1000);
  });

  botonEnviar.addEventListener('click', () => {
    enviar();
  });

  botonCancelar.addEventListener('click', () => {
    detenerCuenta();
    cerrarDialogo();
  });

  const desmontar = () => {
    detenerCuenta();
    cerrarDialogo();
  };

  return { elemento, desmontar };
};
